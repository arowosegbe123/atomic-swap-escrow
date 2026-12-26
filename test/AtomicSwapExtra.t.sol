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
}
