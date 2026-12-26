// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {AtomicSwap} from "../contracts/AtomicSwap.sol";

// ───────────────────────── Mocks ─────────────────────────

contract MockERC20 {
    string public name;
    uint8 public decimals;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    constructor(string memory n, uint8 d) {
        name = n;
        decimals = d;
    }

    function mint(address to, uint256 a) external { balanceOf[to] += a; }

    function approve(address s, uint256 a) external returns (bool) {
        allowance[msg.sender][s] = a;
        return true;
    }

    function transfer(address to, uint256 a) external returns (bool) {
        _move(msg.sender, to, a);
        return true;
    }

    function transferFrom(address f, address t, uint256 a) external virtual returns (bool) {
        uint256 al = allowance[f][msg.sender];
        require(al >= a, "allowance");
        allowance[f][msg.sender] = al - a;
        _move(f, t, a);
        return true;
    }

    function _move(address f, address t, uint256 a) internal virtual {
        require(balanceOf[f] >= a, "balance");
        balanceOf[f] -= a;
        balanceOf[t] += a;
    }
}

/// Takes a 5% cut on every transfer (the recipient gets 95%).
contract TaxToken is MockERC20 {
    constructor() MockERC20("TAX", 18) {}

    function _move(address f, address t, uint256 a) internal override {
        require(balanceOf[f] >= a, "balance");
        balanceOf[f] -= a;
        balanceOf[t] += (a * 95) / 100;
    }
}

/// USDT-style: approve / transfer / transferFrom return nothing.
contract NoReturnToken {
    uint8 public decimals = 6;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 a) external { balanceOf[to] += a; }
    function approve(address s, uint256 a) external { allowance[msg.sender][s] = a; }

    function transfer(address to, uint256 a) external {
        require(balanceOf[msg.sender] >= a, "balance");
        balanceOf[msg.sender] -= a;
        balanceOf[to] += a;
    }

    function transferFrom(address f, address t, uint256 a) external {
        require(allowance[f][msg.sender] >= a, "allowance");
        require(balanceOf[f] >= a, "balance");
        allowance[f][msg.sender] -= a;
        balanceOf[f] -= a;
        balanceOf[t] += a;
    }
}

/// Minimal ERC-1271 smart wallet.
contract MockWallet {
    bytes32 public okDigest;

    function allow(bytes32 d) external { okDigest = d; }

    function isValidSignature(bytes32 h, bytes calldata) external view returns (bytes4) {
        return h == okDigest ? bytes4(0x1626ba7e) : bytes4(0xffffffff);
    }

    function approveToken(address token, address spender, uint256 amount) external {
        MockERC20(token).approve(spender, amount);
    }
}

// ───────────────────────── Tests ─────────────────────────

contract AtomicSwapTest is Test {
    AtomicSwap swap;
    MockERC20 usdc;   // 6 decimals, the accepted stablecoin
    MockERC20 token;  // 18 decimals, any other token

    uint256 makerPk = 0xA11CE;
    uint256 takerPk = 0xB0B;
    address maker;
    address taker;
    address feeWallet = address(0xFEE);
    uint256 nonceCounter = 1;

    function setUp() public {
        maker = vm.addr(makerPk);
        taker = vm.addr(takerPk);
        usdc = new MockERC20("USDC", 6);
        token = new MockERC20("TKN", 18);
        address[] memory st = new address[](1);
        st[0] = address(usdc);
        swap = new AtomicSwap(feeWallet, 100, st); // 1% per side

        usdc.mint(maker, 1_000_000e6);
        usdc.mint(taker, 1_000_000e6);
        token.mint(maker, 1_000_000e18);
        token.mint(taker, 1_000_000e18);
        _approveAll(maker);
        _approveAll(taker);
    }

    function _approveAll(address who) internal {
        vm.startPrank(who);
        usdc.approve(address(swap), type(uint256).max);
        token.approve(address(swap), type(uint256).max);
        vm.stopPrank();
    }

    function _order(address mTok, uint256 mAmt, address tTok, uint256 tAmt, address lock, uint256 minRecv)
        internal
        returns (AtomicSwap.Order memory o)
    {
        o = AtomicSwap.Order({
            nonce: nonceCounter++,
            expiry: block.timestamp + 1 days,
            maker: maker,
            makerToken: mTok,
            makerAmount: mAmt,
            taker: lock,
            takerToken: tTok,
            takerAmount: tAmt,
            maxFeeBps: 100,
            minReceive: minRecv
        });
    }

    function _sign(uint256 pk, AtomicSwap.Order memory o) internal view returns (bytes memory) {
        bytes32 d = swap.hashOrder(o);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, d);
        return abi.encodePacked(r, s, v);
    }

    // ───────── fees and amounts ─────────

    /// Maker sells a token; the TAKER gives the stablecoin: taker pays 101, maker gets 99, platform gets 2.
    function test_takerGivesStable_makerSellsToken() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        uint256 mU = usdc.balanceOf(maker);
        uint256 tU = usdc.balanceOf(taker);
        uint256 mT = token.balanceOf(maker);
        uint256 tT = token.balanceOf(taker);

        vm.prank(taker);
        swap.swap(o, sig, 500e18);

        assertEq(usdc.balanceOf(maker), mU + 99e6);
        assertEq(usdc.balanceOf(taker), tU - 101e6);
        assertEq(usdc.balanceOf(feeWallet), 2e6);
        assertEq(token.balanceOf(maker), mT - 500e18);
        assertEq(token.balanceOf(taker), tT + 500e18);
        assertEq(usdc.balanceOf(address(swap)), 0);
        assertEq(token.balanceOf(address(swap)), 0);
    }

    /// Maker buys a token; the MAKER gives the stablecoin: maker pays 101, taker gets 99, platform gets 2.
    function test_makerGivesStable_makerBuysToken() public {
        AtomicSwap.Order memory o = _order(address(usdc), 100e6, address(token), 500e18, address(0), 500e18);
        bytes memory sig = _sign(makerPk, o);
        uint256 mU = usdc.balanceOf(maker);
        uint256 tU = usdc.balanceOf(taker);
        uint256 mT = token.balanceOf(maker);
        uint256 tT = token.balanceOf(taker);

        vm.prank(taker);
        swap.swap(o, sig, 99e6);

        assertEq(usdc.balanceOf(maker), mU - 101e6);
        assertEq(usdc.balanceOf(taker), tU + 99e6);
        assertEq(usdc.balanceOf(feeWallet), 2e6);
        assertEq(token.balanceOf(maker), mT + 500e18);
        assertEq(token.balanceOf(taker), tT - 500e18);
        assertEq(usdc.balanceOf(address(swap)), 0);
    }

    function test_feeRoundsUp() public {
        // stablecoin amount 101 units: 1% = 1.01 -> rounds up to 2 per side
        AtomicSwap.Order memory o = _order(address(token), 1e18, address(usdc), 101, address(0), 99);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.swap(o, sig, 1e18);
        assertEq(usdc.balanceOf(feeWallet), 4);
    }

    function test_dustOrderRejected() public {
        AtomicSwap.Order memory o = _order(address(token), 1e18, address(usdc), 1, address(0), 0);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.InvalidOrder.selector);
        swap.swap(o, sig, 0);
    }

    // ───────── order rules ─────────

    function test_cannotFillTwice() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.swap(o, sig, 500e18);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_expiredOrderReverts() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.warp(o.expiry + 1);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.Expired.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_lockedOrder_onlyThatWalletCanFill() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);

        vm.prank(address(0xBAD));
        vm.expectRevert(AtomicSwap.NotTaker.selector);
        swap.swap(o, sig, 500e18);

        vm.prank(taker);
        swap.swap(o, sig, 500e18);
        assertEq(token.balanceOf(taker), 1_000_000e18 + 500e18);
    }

    function test_badSignatureReverts() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(takerPk, o); // signed by the wrong key
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.BadSignature.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_tamperedOrderReverts() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        o.makerAmount = 1; // changed after signing
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.BadSignature.selector);
        swap.swap(o, sig, 0);
    }

    function test_makerCannotFillOwnOrder() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(maker);
        vm.expectRevert(AtomicSwap.InvalidOrder.selector);
        swap.swap(o, sig, 0);
    }

    function test_sameTokenBothSidesReverts() public {
        AtomicSwap.Order memory o = _order(address(usdc), 100e6, address(usdc), 100e6, address(0), 0);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.InvalidOrder.selector);
        swap.swap(o, sig, 0);
    }

    function test_needsOneStablecoin() public {
        MockERC20 other = new MockERC20("OTH", 18);
        other.mint(taker, 1000e18);
        vm.prank(taker);
        other.approve(address(swap), type(uint256).max);
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(other), 100e18, address(0), 100e18);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.NoStablecoin.selector);
        swap.swap(o, sig, 500e18);
    }

    // ───────── cancel / reject ─────────

    function test_makerCancel() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        uint256[] memory n = new uint256[](1);
        n[0] = o.nonce;
        vm.prank(maker);
        swap.cancel(n);
        (, bool cancelled,) = swap.orderState(maker, o.nonce);
        assertTrue(cancelled);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_othersCannotCancelMyOrder() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        uint256[] memory n = new uint256[](1);
        n[0] = o.nonce;
        vm.prank(taker);
        swap.cancel(n); // only touches the taker's own nonce space
        vm.prank(taker);
        swap.swap(o, sig, 500e18); // still fillable
    }

    function test_cancelAfterFillKeepsFilledState() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.swap(o, sig, 500e18);
        uint256[] memory n = new uint256[](1);
        n[0] = o.nonce;
        vm.prank(maker);
        swap.cancel(n);
        (uint256 f, bool c,) = swap.orderState(maker, o.nonce);
        assertEq(f, 100e6);
        assertFalse(c);
    }

    function test_lockedTakerCanReject() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.reject(o, sig);
        (uint256 f, bool c, bool r) = swap.orderState(maker, o.nonce);
        assertTrue(r);
        assertFalse(c);
        assertEq(f, 0);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_onlyTheLockedWalletCanReject() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(address(0xBAD));
        vm.expectRevert(AtomicSwap.NotTaker.selector);
        swap.reject(o, sig);
    }

    function test_openOrderCannotBeRejected() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.NotTaker.selector);
        swap.reject(o, sig);
    }

    function test_rejectNeedsMakersSignature() public {
        // a stranger invents an order naming themselves as taker and "from" the maker, with a junk signature
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory fake = _sign(takerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.BadSignature.selector);
        swap.reject(o, fake);
    }

    // ───────── fee admin ─────────

    function test_feeIncreaseNeedsNotice() public {
        address[] memory st = new address[](1);
        st[0] = address(usdc);
        AtomicSwap s2 = new AtomicSwap(feeWallet, 50, st);
        s2.setFee(100);
        assertEq(s2.currentFee(), 50); // not yet
        vm.warp(block.timestamp + 3 days);
        assertEq(s2.currentFee(), 100); // after the notice period
        s2.setFee(10);
        assertEq(s2.currentFee(), 10); // decreases are instant
    }

    function test_feeCap() public {
        vm.expectRevert(AtomicSwap.FeeTooHigh.selector);
        swap.setFee(101);
    }

    function test_orderInvalidIfFeeRisesAboveMakersLimit() public {
        address[] memory st = new address[](1);
        st[0] = address(usdc);
        AtomicSwap s2 = new AtomicSwap(feeWallet, 50, st);
        vm.startPrank(maker);
        token.approve(address(s2), type(uint256).max);
        vm.stopPrank();
        vm.startPrank(taker);
        usdc.approve(address(s2), type(uint256).max);
        vm.stopPrank();

        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 0);
        o.maxFeeBps = 50;

        s2.setFee(100);
        vm.warp(block.timestamp + 3 days); // fee is now 1%, above the maker's 0.5% limit
        o.expiry = block.timestamp + 1 days; // fresh expiry so only the fee limit can fail
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(makerPk, s2.hashOrder(o));
        bytes memory sig = abi.encodePacked(r, s, v);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.FeeAboveMakerLimit.selector);
        s2.swap(o, sig, 0);
    }

    function test_feeWalletChangeNeedsNotice() public {
        address newWallet = address(0xBEEF);
        swap.setFeeRecipient(newWallet);

        AtomicSwap.Order memory o1 = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory s1 = _sign(makerPk, o1);
        vm.prank(taker);
        swap.swap(o1, s1, 500e18);
        assertEq(usdc.balanceOf(feeWallet), 2e6); // old wallet still gets paid
        assertEq(usdc.balanceOf(newWallet), 0);

        vm.warp(block.timestamp + 3 days);
        AtomicSwap.Order memory o2 = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory s2 = _sign(makerPk, o2);
        vm.prank(taker);
        swap.swap(o2, s2, 500e18);
        assertEq(usdc.balanceOf(newWallet), 2e6);
    }

    function test_onlyOwnerFunctions() public {
        vm.startPrank(taker);
        vm.expectRevert(AtomicSwap.NotOwner.selector);
        swap.setFee(1);
        vm.expectRevert(AtomicSwap.NotOwner.selector);
        swap.setFeeRecipient(taker);
        vm.expectRevert(AtomicSwap.NotOwner.selector);
        swap.removeStablecoin(address(usdc));
        vm.expectRevert(AtomicSwap.NotOwner.selector);
        swap.setPaused(true);
        vm.expectRevert(AtomicSwap.NotOwner.selector);
        swap.rescueTokens(address(usdc), 1);
        vm.stopPrank();
    }

    function test_twoStepOwnership() public {
        swap.transferOwnership(taker);
        assertEq(swap.owner(), address(this)); // not yet
        vm.prank(taker);
        swap.acceptOwnership();
        assertEq(swap.owner(), taker);
    }

    function test_pauseBlocksSwapsButNotCancel() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        swap.setPaused(true);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.SwapsPaused.selector);
        swap.swap(o, sig, 500e18);

        uint256[] memory n = new uint256[](1);
        n[0] = o.nonce;
        vm.prank(maker);
        swap.cancel(n); // still works while paused

        swap.setPaused(false);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_removedStablecoinStopsWorking() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        swap.removeStablecoin(address(usdc));
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.NoStablecoin.selector);
        swap.swap(o, sig, 500e18);
    }

    function test_rescueStrayTokens() public {
        token.mint(address(swap), 5e18);
        swap.rescueTokens(address(token), 5e18);
        assertEq(token.balanceOf(feeWallet), 5e18);
        assertEq(token.balanceOf(address(swap)), 0);
    }

    // ───────── odd tokens and wallets ─────────

    function test_taxToken_strictMinimumReverts_thenLowerMinimumWorks() public {
        TaxToken tax = new TaxToken();
        tax.mint(maker, 1000e18);
        vm.prank(maker);
        tax.approve(address(swap), type(uint256).max);

        AtomicSwap.Order memory o = _order(address(tax), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);

        vm.prank(taker);
        vm.expectRevert(AtomicSwap.ReceivedTooLittle.selector);
        swap.swap(o, sig, 500e18); // taker wants the full amount, but the token takes 5%

        vm.prank(taker);
        swap.swap(o, sig, 475e18); // taker accepts 95%
        assertEq(tax.balanceOf(taker), 475e18);
    }

    function test_noReturnStablecoinWorks() public {
        NoReturnToken usdt = new NoReturnToken();
        address[] memory st = new address[](1);
        st[0] = address(usdt);
        AtomicSwap s2 = new AtomicSwap(feeWallet, 100, st);
        usdt.mint(taker, 1_000e6);
        vm.prank(taker);
        usdt.approve(address(s2), type(uint256).max);
        vm.prank(maker);
        token.approve(address(s2), type(uint256).max);

        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdt), 100e6, address(0), 99e6);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(makerPk, s2.hashOrder(o));
        vm.prank(taker);
        s2.swap(o, abi.encodePacked(r, s, v), 500e18);

        assertEq(usdt.balanceOf(maker), 99e6);
        assertEq(usdt.balanceOf(feeWallet), 2e6);
        assertEq(token.balanceOf(taker), 1_000_000e18 + 500e18);
    }

    function test_smartWalletMaker_erc1271() public {
        MockWallet w = new MockWallet();
        token.mint(address(w), 1000e18);
        w.approveToken(address(token), address(swap), type(uint256).max);

        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        o.maker = address(w);
        w.allow(swap.hashOrder(o));

        vm.prank(taker);
        swap.swap(o, hex"", 500e18);
        assertEq(usdc.balanceOf(address(w)), 99e6);
        assertEq(token.balanceOf(taker), 1_000_000e18 + 500e18);
    }

    // ───────── check() ─────────

    function test_checkReflectsBalanceApprovalAndPause() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);

        (bool valid, uint256 remaining) = swap.check(o, sig);
        assertTrue(valid);
        assertEq(remaining, 100e6);

        vm.prank(maker);
        token.approve(address(swap), 0); // maker revokes
        (valid,) = swap.check(o, sig);
        assertFalse(valid);

        vm.prank(maker);
        token.approve(address(swap), type(uint256).max);
        (valid,) = swap.check(o, sig);
        assertTrue(valid);

        swap.setPaused(true);
        (valid,) = swap.check(o, sig);
        assertFalse(valid);
    }

    function test_checkNeedsFeeApprovalWhenMakerGivesStable() public {
        AtomicSwap.Order memory o = _order(address(usdc), 100e6, address(token), 500e18, address(0), 500e18);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(maker);
        usdc.approve(address(swap), 100e6); // amount only, no room for the 1e6 fee share
        (bool valid,) = swap.check(o, sig);
        assertFalse(valid);
        vm.prank(maker);
        usdc.approve(address(swap), 101e6);
        (valid,) = swap.check(o, sig);
        assertTrue(valid);
    }
}
