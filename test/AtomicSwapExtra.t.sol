// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AtomicSwap} from "../contracts/AtomicSwap.sol";
import {AtomicSwapTest} from "./AtomicSwap.t.sol";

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
    function test_secondFeeWalletChangeReplacesFirst() public {
        swap.setFeeRecipient(address(0xA1));
        vm.warp(block.timestamp + 2 days);
        swap.setFeeRecipient(address(0xB2));
        vm.warp(block.timestamp + 2 days); // 4 days after the first, but only 2 after the second
        assertEq(swap.currentFeeRecipient(), feeWallet);
        vm.warp(block.timestamp + 1 days); // now 3 days after the second
        assertEq(swap.currentFeeRecipient(), address(0xB2));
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
}
