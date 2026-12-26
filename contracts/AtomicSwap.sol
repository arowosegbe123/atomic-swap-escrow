// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

interface IERC1271 {
    function isValidSignature(bytes32 hash, bytes calldata signature) external view returns (bytes4);
}

/**
 * @title AtomicSwap
 * @notice Non-custodial peer-to-peer ERC20 swaps using off-chain signed orders (AirSwap-style).
 *
 *  - The contract NEVER holds user funds. Tokens move directly maker -> taker, taker -> maker and
 *    maker/taker -> feeRecipient inside one transaction. If any leg fails, everything reverts.
 *  - Anyone can be the maker: the holder of a token selling it for a stablecoin, or the holder of a
 *    stablecoin buying a token. At least one side of every order must be a stablecoin accepted on
 *    this chain (the list is set in the constructor; the owner can only REMOVE entries, never add).
 *  - Fee: always taken in STABLECOIN, split between both sides. One side of every order is a stablecoin; call
 *    its amount S. The platform takes `feeBps` of S from EACH side (1% + 1% by default, hard cap 1% per side):
 *      * whoever GIVES the stablecoin pays S + fee on top
 *      * whoever RECEIVES the stablecoin gets S - fee
 *    The token side pays no fee and always sends/receives the exact token amount. Nobody needs a stablecoin
 *    they don't already handle in the trade, and the platform never collects random tokens.
 *    Fees round up (dust orders can't dodge them). If both tokens are stablecoins, the maker's token is the one used.
 *  - Notice: the maker signs `maxFeeBps`, so the fee can never exceed what they agreed to. Fee
 *    INCREASES and fee-wallet changes only take effect after FEE_DELAY (3 days) public notice.
 *  - Orders are filled completely, in one transaction (no partial fills).
 *  - Fee-on-transfer tokens are supported safely: the contract measures what each side ACTUALLY
 *    received and reverts if it is below the minimum that side agreed to (maker: `minReceive`, signed;
 *    taker: `minTakerReceive`, passed to swap()). Normal tokens: minimum = full amount.
 *  - Orders can be locked to one taker wallet (private OTC). That wallet can also REJECT the order, which closes it for good. Open orders can be copied by bots that
 *    watch the public mempool; lock valuable orders to a wallet.
 *  - Owner powers (none touch user funds): change the fee amount, schedule a fee-wallet change,
 *    remove a stablecoin, pause/unpause NEW swaps (cancel always works), rescue tokens sent here by mistake.
 */
contract AtomicSwap {
    // ───────────────────────── Types ─────────────────────────
    struct Order {
        uint256 nonce;        // unique per maker
        uint256 expiry;       // unix timestamp after which the order is invalid
        address maker;        // signer, gives makerToken
        address makerToken;
        uint256 makerAmount;  // amount the maker gives
        address taker;        // address(0) = anyone may fill
        address takerToken;
        uint256 takerAmount;  // amount the taker pays
        uint256 maxFeeBps;    // max fee maker accepts, signed
        uint256 minReceive;   // least takerToken the maker must actually receive (after any token transfer tax and, when takerToken is the stablecoin, after the fee share)
    }

    // ───────────────────────── Constants ─────────────────────────
    uint256 public constant BPS = 10_000;
    uint256 public constant MAX_FEE_BPS = 100; // hard cap: 1% per side (2% total)
    uint256 public constant FEE_DELAY = 3 days; // notice period before a fee increase / fee-wallet change applies
    uint256 private constant CANCELLED = type(uint256).max;
    uint256 private constant REJECTED = type(uint256).max - 1;

    bytes32 private constant EIP712_DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 public constant ORDER_TYPEHASH = keccak256(
        "Order(uint256 nonce,uint256 expiry,address maker,address makerToken,uint256 makerAmount,address taker,address takerToken,uint256 takerAmount,uint256 maxFeeBps,uint256 minReceive)"
    );
    bytes4 private constant ERC1271_MAGIC = 0x1626ba7e;
    bytes4 private constant BALANCE_OF = 0x70a08231;
    bytes4 private constant ALLOWANCE = 0xdd62ed3e;
    bytes4 private constant TRANSFER = 0xa9059cbb;
    uint256 private constant SECP256K1_HALF_N =
        0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    // ───────────────────────── State ─────────────────────────
    address public owner;
    address public pendingOwner;

    address public feeRecipient;
    address public pendingFeeRecipient;      // scheduled change
    uint256 public feeRecipientEffectiveAt;  // when it applies (0 = none)

    uint256 public feeBps;
    uint256 public pendingFeeBps;   // scheduled increase
    uint256 public feeEffectiveAt;  // when the scheduled increase applies (0 = none)

    bool public paused;             // blocks NEW swaps only; cancel() always works
    mapping(address => bool) public isStable; // accepted stablecoins on this chain

    /// maker => nonce => takerAmount once filled, CANCELLED if cancelled by the maker, REJECTED if rejected by the taker, 0 if open
    mapping(address => mapping(uint256 => uint256)) public filled;

    bytes32 private immutable _CACHED_DOMAIN_SEPARATOR;
    uint256 private immutable _CACHED_CHAIN_ID;

    uint256 private _lock = 1;

    // ───────────────────────── Events ─────────────────────────
    event Swap(
        address indexed maker,
        address indexed taker,
        uint256 indexed nonce,
        address makerToken,
        uint256 makerFill,
        address takerToken,
        uint256 takerFill,
        uint256 fee,
        address feeToken
    );
    event Cancel(address indexed maker, uint256 indexed nonce);
    event Reject(address indexed maker, address indexed taker, uint256 indexed nonce);
    event FeeUpdated(uint256 feeBps);
    event FeeChangeScheduled(uint256 newFeeBps, uint256 effectiveAt);
    event FeeRecipientChangeScheduled(address indexed to, uint256 effectiveAt);
    event StablecoinRemoved(address indexed token);
    event PausedSet(bool paused);
    event OwnershipTransferStarted(address indexed from, address indexed to);
    event OwnershipTransferred(address indexed from, address indexed to);

    // ───────────────────────── Errors ─────────────────────────
    error Expired();
    error OrderClosed();      // cancelled or already filled
    error NotTaker();
    error BadSignature();
    error FeeTooHigh();
    error FeeAboveMakerLimit();
    error TransferFailed();
    error Reentrancy();
    error NotOwner();
    error ZeroAddress();
    error InvalidOrder();
    error NoStablecoin();
    error ReceivedTooLittle();
    error SwapsPaused();

    modifier nonReentrant() {
        if (_lock != 1) revert Reentrancy();
        _lock = 2;
        _;
        _lock = 1;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address _feeRecipient, uint256 _feeBps, address[] memory stables) {
        if (_feeRecipient == address(0)) revert ZeroAddress();
        if (_feeBps > MAX_FEE_BPS) revert FeeTooHigh();
        if (stables.length == 0) revert NoStablecoin();
        for (uint256 i; i < stables.length; ++i) {
            if (stables[i] == address(0)) revert ZeroAddress();
            isStable[stables[i]] = true;
        }
        owner = msg.sender;
        feeRecipient = _feeRecipient;
        feeBps = _feeBps;
        _CACHED_CHAIN_ID = block.chainid;
        _CACHED_DOMAIN_SEPARATOR = _buildDomainSeparator();
    }

    // ───────────────────────── Core: swap ─────────────────────────

    /**
     * @notice Fill a maker's signed order completely. Caller is the taker.
     * @param minTakerReceive least makerToken the taker must actually receive. Normal tokens: o.makerAmount, or
     *        o.makerAmount minus the fee share when makerToken is the stablecoin. Lower it only for fee-on-transfer tokens.
     * @dev Taker must have approved `takerToken`, maker must have approved `makerToken`
     *      The side that GIVES the stablecoin also needs its fee on top: it approves amount + fee.
     */
    function swap(Order calldata o, bytes calldata signature, uint256 minTakerReceive) external nonReentrant {
        if (paused) revert SwapsPaused();
        if (block.timestamp > o.expiry) revert Expired();
        if (o.taker != address(0) && o.taker != msg.sender) revert NotTaker();
        if (o.maker == address(0) || o.makerAmount == 0 || o.takerAmount == 0 || o.takerAmount == CANCELLED || o.takerAmount == REJECTED
            || o.makerToken == o.takerToken || o.maker == msg.sender) revert InvalidOrder();

        if (filled[o.maker][o.nonce] != 0) revert OrderClosed(); // already filled or cancelled

        uint256 _feeBps = currentFee();
        if (_feeBps > o.maxFeeBps) revert FeeAboveMakerLimit();
        if (!isStable[o.makerToken] && !isStable[o.takerToken]) revert NoStablecoin();

        if (!_isValidSignature(o.maker, hashOrder(o), signature)) revert BadSignature();

        // effects before interactions
        filled[o.maker][o.nonce] = o.takerAmount; // marks the order as filled

        uint256 takerBefore = _balanceOf(o.makerToken, msg.sender);
        uint256 makerBefore = _balanceOf(o.takerToken, o.maker);

        address recipient = currentFeeRecipient();
        bool makerGivesStable = isStable[o.makerToken];
        uint256 base = makerGivesStable ? o.makerAmount : o.takerAmount; // the stablecoin amount S
        uint256 half = _fee(base, _feeBps);                              // each side's share, in stablecoin
        if (half >= base) revert InvalidOrder();

        // Atomic legs: any failure reverts the whole transaction.
        // No fee, no fee transfer: setting the fee to 0 keeps swaps working if the fee wallet is ever blacklisted.
        // The stablecoin giver pays S + half; the stablecoin receiver gets S - half; the platform gets 2 x half.
        if (makerGivesStable) {
            _safeTransferFrom(o.makerToken, o.maker, msg.sender, o.makerAmount - half);
            if (half != 0) _safeTransferFrom(o.makerToken, o.maker, recipient, 2 * half);
            _safeTransferFrom(o.takerToken, msg.sender, o.maker, o.takerAmount);
        } else {
            _safeTransferFrom(o.makerToken, o.maker, msg.sender, o.makerAmount);
            _safeTransferFrom(o.takerToken, msg.sender, o.maker, o.takerAmount - half);
            if (half != 0) _safeTransferFrom(o.takerToken, msg.sender, recipient, 2 * half);
        }

        // what each side ACTUALLY received must meet the minimum they agreed to (protects against token transfer taxes)
        if (_balanceOf(o.makerToken, msg.sender) - takerBefore < minTakerReceive) revert ReceivedTooLittle();
        if (_balanceOf(o.takerToken, o.maker) - makerBefore < o.minReceive) revert ReceivedTooLittle();

        emit Swap(o.maker, msg.sender, o.nonce, o.makerToken, o.makerAmount, o.takerToken, o.takerAmount, 2 * half, makerGivesStable ? o.makerToken : o.takerToken);
    }

    /// @notice Maker cancels open orders (by nonce) so they can never be filled. Already filled or cancelled nonces are left untouched.
    function cancel(uint256[] calldata nonces) external {
        for (uint256 i; i < nonces.length; ++i) {
            if (filled[msg.sender][nonces[i]] == 0) {
                filled[msg.sender][nonces[i]] = CANCELLED;
                emit Cancel(msg.sender, nonces[i]);
            }
        }
    }

    /**
     * @notice The wallet an order is locked to can reject it, so it can never be filled. Works even if the maker has not
     *         cancelled and the order has not expired. Needs the maker's signature so nobody can use this to close
     *         orders that were not made for them. Open orders (no locked wallet) cannot be rejected: just don't fill them.
     */
    function reject(Order calldata o, bytes calldata signature) external {
        if (o.taker == address(0) || o.taker != msg.sender) revert NotTaker();
        if (filled[o.maker][o.nonce] != 0) revert OrderClosed(); // already filled, cancelled or rejected
        if (!_isValidSignature(o.maker, hashOrder(o), signature)) revert BadSignature();
        filled[o.maker][o.nonce] = REJECTED;
        emit Reject(o.maker, msg.sender, o.nonce);
    }

    // ───────────────────────── Views ─────────────────────────

    function domainSeparator() public view returns (bytes32) {
        return block.chainid == _CACHED_CHAIN_ID ? _CACHED_DOMAIN_SEPARATOR : _buildDomainSeparator();
    }

    function hashOrder(Order calldata o) public view returns (bytes32) {
        bytes32 structHash = keccak256(
            abi.encode(
                ORDER_TYPEHASH,
                o.nonce, o.expiry, o.maker, o.makerToken, o.makerAmount,
                o.taker, o.takerToken, o.takerAmount, o.maxFeeBps, o.minReceive
            )
        );
        return keccak256(abi.encodePacked("\x19\x01", domainSeparator(), structHash));
    }

    /**
     * @notice Pre-flight check for frontends.
     * @return valid     true if the order could be filled right now: not paused, signature, expiry, fee limit, stablecoin,
     *                   not closed, and the maker currently holds and has approved enough of makerToken
     * @return remaining takerToken amount needed to fill (0 if cancelled or already filled)
     */
    function check(Order calldata o, bytes calldata signature) external view returns (bool valid, uint256 remaining) {
        remaining = filled[o.maker][o.nonce] == 0 ? o.takerAmount : 0;
        valid = remaining > 0
            && !paused
            && block.timestamp <= o.expiry
            && currentFee() <= o.maxFeeBps
            && (isStable[o.makerToken] || isStable[o.takerToken])
            && _isValidSignature(o.maker, hashOrder(o), signature)
            && _makerFunded(o);
    }

    /// @notice Order state without needing the signature: (filled amount, cancelled by maker?, rejected by taker?).
    function orderState(address maker, uint256 nonce) external view returns (uint256 filledAmount, bool cancelled, bool rejected) {
        uint256 done = filled[maker][nonce];
        cancelled = done == CANCELLED;
        rejected = done == REJECTED;
        filledAmount = (cancelled || rejected) ? 0 : done;
    }

    /// @notice Fee that applies right now (a scheduled increase counts once its notice period has passed).
    function currentFee() public view returns (uint256) {
        if (feeEffectiveAt != 0 && block.timestamp >= feeEffectiveAt) return pendingFeeBps;
        return feeBps;
    }

    /// @notice Fee wallet that applies right now (a scheduled change counts once its notice period has passed).
    function currentFeeRecipient() public view returns (address) {
        if (feeRecipientEffectiveAt != 0 && block.timestamp >= feeRecipientEffectiveAt) return pendingFeeRecipient;
        return feeRecipient;
    }

    // ───────────────────────── Admin (none of this can move user funds) ─────────────────────────

    /// @notice Decreases apply immediately. Increases are announced on-chain and apply after FEE_DELAY.
    function setFee(uint256 newBps) external onlyOwner {
        if (newBps > MAX_FEE_BPS) revert FeeTooHigh();
        uint256 cur = currentFee();
        feeBps = cur; // lock in any matured change
        pendingFeeBps = 0;
        feeEffectiveAt = 0;
        if (newBps <= cur) {
            feeBps = newBps;
            emit FeeUpdated(newBps);
        } else {
            pendingFeeBps = newBps;
            feeEffectiveAt = block.timestamp + FEE_DELAY;
            emit FeeChangeScheduled(newBps, feeEffectiveAt);
        }
    }

    /// @notice Schedule a new fee wallet. Applies after FEE_DELAY (e.g. if the old wallet gets blacklisted by a stablecoin issuer).
    function setFeeRecipient(address to) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        feeRecipient = currentFeeRecipient(); // lock in any matured change
        pendingFeeRecipient = to;
        feeRecipientEffectiveAt = block.timestamp + FEE_DELAY;
        emit FeeRecipientChangeScheduled(to, feeRecipientEffectiveAt);
    }

    /// @notice Remove a stablecoin (e.g. if it is compromised or depegs). Stablecoins can never be added after deployment.
    function removeStablecoin(address token) external onlyOwner {
        if (!isStable[token]) revert NoStablecoin();
        isStable[token] = false;
        emit StablecoinRemoved(token);
    }

    /// @notice Pause or unpause NEW swaps. Makers can always cancel.
    function setPaused(bool p) external onlyOwner {
        paused = p;
        emit PausedSet(p);
    }

    /// @notice Recover tokens sent to this contract by mistake. The contract holds no user funds in normal operation
    ///         (swaps move tokens directly between wallets), so anything here is stray. Sent to the fee wallet.
    function rescueTokens(address token, uint256 amount) external onlyOwner nonReentrant {
        _callToken(token, abi.encodeWithSelector(TRANSFER, currentFeeRecipient(), amount));
    }

    function transferOwnership(address to) external onlyOwner {
        pendingOwner = to;
        emit OwnershipTransferStarted(owner, to);
    }

    function acceptOwnership() external {
        if (msg.sender != pendingOwner) revert NotOwner();
        emit OwnershipTransferred(owner, msg.sender);
        owner = msg.sender;
        pendingOwner = address(0);
    }

    // ───────────────────────── Internals ─────────────────────────

    /// @dev Fee rounds UP so tiny orders can't dodge it. 0 only when bps is 0.
    function _fee(uint256 amount, uint256 bps) private pure returns (uint256) {
        return (amount * bps + BPS - 1) / BPS;
    }

    function _buildDomainSeparator() private view returns (bytes32) {
        return keccak256(
            abi.encode(EIP712_DOMAIN_TYPEHASH, keccak256("AtomicSwap"), keccak256("1"), block.chainid, address(this))
        );
    }

    /// @dev 1) plain ECDSA (EOAs, including EIP-7702 delegated EOAs)  2) ERC-1271 for smart-contract wallets.
    function _isValidSignature(address signer, bytes32 digest, bytes calldata sig) private view returns (bool) {
        if (sig.length == 65) {
            bytes32 r = bytes32(sig[0:32]);
            bytes32 s = bytes32(sig[32:64]);
            uint8 v = uint8(sig[64]);
            if (v < 27) v += 27;
            if (uint256(s) <= SECP256K1_HALF_N && (v == 27 || v == 28)) { // block malleable sigs
                address recovered = ecrecover(digest, v, r, s);
                if (recovered != address(0) && recovered == signer) return true;
            }
        }
        if (signer.code.length > 0) return _is1271(signer, digest, sig);
        return false;
    }

    function _is1271(address signer, bytes32 digest, bytes calldata sig) private view returns (bool) {
        bytes memory data = abi.encodeWithSelector(IERC1271.isValidSignature.selector, digest, sig);
        bool ok;
        uint256 size;
        bytes32 word;
        assembly ("memory-safe") {
            ok := staticcall(gas(), signer, add(data, 32), mload(data), 0, 32) // copy at most 32 bytes back
            size := returndatasize()
            word := mload(0)
        }
        return ok && size >= 32 && bytes4(word) == ERC1271_MAGIC;
    }

    /// @dev staticcall that copies back at most 32 bytes (a hostile token can't bloat our memory with return data).
    function _staticUint(address token, bytes memory data) private view returns (bool ok, uint256 v) {
        uint256 size;
        assembly ("memory-safe") {
            ok := staticcall(gas(), token, add(data, 32), mload(data), 0, 32)
            size := returndatasize()
            v := mload(0)
        }
        if (size < 32) ok = false;
    }

    function _balanceOf(address token, address a) private view returns (uint256) {
        (bool ok, uint256 v) = _staticUint(token, abi.encodeWithSelector(BALANCE_OF, a));
        if (!ok) revert TransferFailed();
        return v;
    }

    function _makerFunded(Order calldata o) private view returns (bool) {
        uint256 need = o.makerAmount;
        if (isStable[o.makerToken]) need += _fee(o.makerAmount, currentFee()); // stablecoin giver pays its share on top
        (bool a, uint256 bal) = _staticUint(o.makerToken, abi.encodeWithSelector(BALANCE_OF, o.maker));
        (bool b, uint256 allow) = _staticUint(o.makerToken, abi.encodeWithSelector(ALLOWANCE, o.maker, address(this)));
        return a && b && bal >= need && allow >= need;
    }

    /// @dev Calls a token function that should return true (or nothing, like USDT). Copies back at most 32 bytes.
    function _callToken(address token, bytes memory data) private {
        if (token.code.length == 0) revert TransferFailed();
        bool ok;
        uint256 size;
        uint256 ret;
        assembly ("memory-safe") {
            ok := call(gas(), token, 0, add(data, 32), mload(data), 0, 32)
            size := returndatasize()
            ret := mload(0)
        }
        if (!ok || (size != 0 && (size < 32 || ret != 1))) revert TransferFailed();
    }

    function _safeTransferFrom(address token, address from, address to, uint256 amount) private {
        _callToken(token, abi.encodeWithSelector(IERC20.transferFrom.selector, from, to, amount));
    }
}
