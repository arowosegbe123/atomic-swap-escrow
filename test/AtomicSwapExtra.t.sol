// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AtomicSwap} from "../contracts/AtomicSwap.sol";
import {AtomicSwapTest, MockERC20} from "./AtomicSwap.t.sol";

/// Stablecoin that blocks any transfer to or from a blacklisted wallet, even a transfer of 0.
contract BlacklistStable is MockERC20 {
    mapping(address => bool) public blocked;

    constructor() MockERC20("BLK", 6) {}

    function setBlocked(address a, bool b) external { blocked[a] = b; }

    function _move(address f, address t, uint256 a) internal override {
        require(!blocked[f] && !blocked[t], "blacklisted");
        super._move(f, t, a);
    }
}

/// Reports failure by returning false instead of reverting. Moves nothing.
contract FalseReturnToken is MockERC20 {
    constructor() MockERC20("FALSE", 18) {}

    function transferFrom(address, address, uint256) external pure override returns (bool) { return false; }
}

/// Hostile token: in the middle of its own transfer it tries to fill a second, fully funded order.
contract ReentrantToken is MockERC20 {
    AtomicSwap private target;
    AtomicSwap.Order private second;
    bytes private secondSig;
    bool private armed;
    bool public attempted;
    bytes4 public blockedWith; // error the second swap failed with (0 = it went through)

    constructor() MockERC20("EVIL", 18) {}

    function arm(AtomicSwap s, AtomicSwap.Order calldata o, bytes calldata sig) external {
        (target, second, secondSig, armed) = (s, o, sig, true);
        MockERC20(o.takerToken).approve(address(s), type(uint256).max);
    }

    function _move(address f, address t, uint256 a) internal override {
        super._move(f, t, a);
        if (!armed) return;
        armed = false;
        attempted = true;
        try target.swap(second, secondSig, 0) {} catch (bytes memory err) { blockedWith = bytes4(err); }
    }
}

/// Extra edge cases: expiry boundary, reject corner cases, fee-wallet change corner cases.
/// Inherits the main suite's setup and helpers (so the main tests run again here too, which is harmless).
contract AtomicSwapExtraTest is AtomicSwapTest {
    // An order is still valid exactly at its expiry time and dies one second later.
    function test_fillsAtExactExpiry() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.warp(o.expiry);
        vm.prank(taker);
        swap.swap(o, sig, 500e18);
        assertEq(token.balanceOf(taker), 1_000_000e18 + 500e18);
    }

    // Rejecting after expiry is allowed: it just records the order as rejected. The order is dead either way.
    function test_rejectAfterExpiryStillCloses() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.warp(o.expiry + 1);
        vm.prank(taker);
        swap.reject(o, sig);
        (, , bool rejected) = swap.orderState(maker, o.nonce);
        assertTrue(rejected);
    }

    function test_cannotRejectCancelledOrder() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        uint256[] memory ns = new uint256[](1);
        ns[0] = o.nonce;
        vm.prank(maker);
        swap.cancel(ns);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.reject(o, sig);
    }

    function test_cannotRejectFilledOrder() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.swap(o, sig, 500e18);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.reject(o, sig);
    }

    function test_cannotRejectTwice() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, taker, 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        swap.reject(o, sig);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.OrderClosed.selector);
        swap.reject(o, sig);
    }

    // A second scheduled fee-wallet change replaces the first one and restarts the 3-day notice.
    // Times are read with vm.getBlockTimestamp(): the compiler may reuse block.timestamp between vm.warp calls.
    function test_secondFeeWalletChangeReplacesFirst() public {
        uint256 t0 = vm.getBlockTimestamp();
        swap.setFeeRecipient(address(0xA1));
        emit log_named_uint("first change applies at", swap.feeRecipientEffectiveAt());
        vm.warp(t0 + 2 days);
        emit log_named_uint("time before second change", vm.getBlockTimestamp());
        swap.setFeeRecipient(address(0xB2)); // the notice restarts here, so 0xB2 applies 3 days later
        emit log_named_uint("second change applies at", swap.feeRecipientEffectiveAt());
        vm.warp(t0 + 4 days); // 4 days after the first change, but only 2 after the second
        emit log_named_uint("time at first check", vm.getBlockTimestamp());
        assertEq(swap.currentFeeRecipient(), feeWallet, "at 4 days it should still be the old wallet");
        vm.warp(t0 + 5 days);
        assertEq(swap.currentFeeRecipient(), address(0xB2), "at 5 days it should be the new wallet");
    }

    function test_feeWalletCannotBeZero() public {
        vm.expectRevert(AtomicSwap.ZeroAddress.selector);
        swap.setFeeRecipient(address(0));
    }

    // A pending fee increase is cancelled by setting a lower fee.
    function test_lowerFeeCancelsPendingIncrease() public {
        address[] memory st = new address[](1);
        st[0] = address(usdc);
        AtomicSwap s2 = new AtomicSwap(feeWallet, 50, st);
        s2.setFee(100);
        s2.setFee(20);
        vm.warp(block.timestamp + 3 days);
        assertEq(s2.currentFee(), 20);
    }

    /// If the fee wallet is blacklisted, setting the fee to 0 must unblock swaps at once, in both directions.
    function test_zeroFeeUnblocksSwapsWhenFeeWalletBlacklisted() public {
        BlacklistStable b = new BlacklistStable();
        address[] memory st = new address[](1);
        st[0] = address(b);
        swap = new AtomicSwap(feeWallet, 100, st);
        address[2] memory who = [maker, taker];
        for (uint256 i; i < 2; ++i) {
            b.mint(who[i], 1_000e6);
            vm.prank(who[i]);
            b.approve(address(swap), type(uint256).max);
            _approveAll(who[i]);
        }
        b.setBlocked(feeWallet, true);

        AtomicSwap.Order memory sell = _order(address(token), 500e18, address(b), 100e6, address(0), 99e6);
        AtomicSwap.Order memory buy = _order(address(b), 100e6, address(token), 500e18, address(0), 500e18);
        bytes memory s1 = _sign(makerPk, sell);
        bytes memory s2 = _sign(makerPk, buy);

        vm.prank(taker);
        vm.expectRevert(AtomicSwap.TransferFailed.selector);
        swap.swap(sell, s1, 500e18);

        swap.setFee(0);
        vm.prank(taker);
        swap.swap(sell, s1, 500e18);
        assertEq(b.balanceOf(maker), 1_100e6);
        vm.prank(taker);
        swap.swap(buy, s2, 100e6);
        assertEq(b.balanceOf(maker), 1_000e6);
    }

    // ───────── safety rules: each test fails if its rule is ever removed from the contract ─────────

    /// Failed transfer: the token says "false", so the taker's payment must not go through either.
    function test_tokenReturningFalseStopsSwap() public {
        FalseReturnToken bad = new FalseReturnToken();
        bad.mint(maker, 500e18);
        AtomicSwap.Order memory o = _order(address(bad), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        uint256 before = usdc.balanceOf(taker);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.TransferFailed.selector);
        swap.swap(o, sig, 0); // even if the taker sets no minimum
        assertEq(usdc.balanceOf(taker), before);
    }

    /// Zero amount: nobody can give nothing, on either side.
    function test_zeroAmountsRejected() public {
        AtomicSwap.Order memory givesNothing = _order(address(token), 0, address(usdc), 100e6, address(0), 0);
        AtomicSwap.Order memory asksNothing = _order(address(usdc), 100e6, address(token), 0, address(0), 0);
        bytes memory s1 = _sign(makerPk, givesNothing);
        bytes memory s2 = _sign(makerPk, asksNothing);
        vm.startPrank(taker);
        vm.expectRevert(AtomicSwap.InvalidOrder.selector);
        swap.swap(givesNothing, s1, 0);
        vm.expectRevert(AtomicSwap.InvalidOrder.selector);
        swap.swap(asksNothing, s2, 0);
        vm.stopPrank();
    }

    /// Fake token address: a call to an address with no contract "succeeds", so it must be refused explicitly.
    function test_addressWithNoTokenRejected() public {
        address nothing = address(0xDEAD);
        AtomicSwap.Order memory o = _order(nothing, 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes memory sig = _sign(makerPk, o);
        vm.prank(taker);
        vm.expectRevert(AtomicSwap.TransferFailed.selector);
        swap.swap(o, sig, 0);

        // same rule where no balance check comes first
        vm.expectRevert(AtomicSwap.TransferFailed.selector);
        swap.rescueTokens(nothing, 1);
    }

    /// Reentrancy: a hostile token cannot start a second swap in the middle of the first.
    function test_hostileTokenCannotSwapInsideSwap() public {
        ReentrantToken evil = new ReentrantToken();
        evil.mint(maker, 500e18);
        usdc.mint(address(evil), 1_000e6); // the second swap is funded, so only the lock can stop it
        vm.prank(maker);
        evil.approve(address(swap), type(uint256).max);

        AtomicSwap.Order memory first = _order(address(evil), 500e18, address(usdc), 100e6, address(0), 99e6);
        AtomicSwap.Order memory second = _order(address(token), 1e18, address(usdc), 10e6, address(0), 0);
        bytes memory s1 = _sign(makerPk, first);
        evil.arm(swap, second, _sign(makerPk, second));

        vm.prank(taker);
        swap.swap(first, s1, 500e18);
        assertTrue(evil.attempted());
        assertEq(evil.blockedWith(), AtomicSwap.Reentrancy.selector);
        (uint256 done,,) = swap.orderState(maker, second.nonce);
        assertEq(done, 0, "second order must still be open");
    }

    /// Altered signature: the mirrored copy of a real signature (same signer, high s) is refused; the original works.
    function test_mirroredSignatureRejected() public {
        AtomicSwap.Order memory o = _order(address(token), 500e18, address(usdc), 100e6, address(0), 99e6);
        bytes32 digest = swap.hashOrder(o);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(makerPk, digest);
        uint256 n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141; // secp256k1 order
        bytes32 s2 = bytes32(n - uint256(s));
        uint8 v2 = v == 27 ? 28 : 27;
        assertEq(ecrecover(digest, v2, r, s2), maker, "the copy does recover to the maker");

        vm.startPrank(taker);
        vm.expectRevert(AtomicSwap.BadSignature.selector);
        swap.swap(o, abi.encodePacked(r, s2, v2), 500e18);
        swap.swap(o, abi.encodePacked(r, s, v), 500e18);
        vm.stopPrank();
    }
}
