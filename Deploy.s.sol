// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {AtomicSwap} from "../contracts/AtomicSwap.sol";

/// Usage:
///   FEE_WALLET=0x... STABLECOINS=0xUSDC,0xUSDT FEE_BPS=100 \
///   forge script script/Deploy.s.sol --rpc-url $RPC --private-key $PK --broadcast
/// FEE_BPS is the fee PER SIDE in basis points (100 = 1%, hard cap 100).
contract Deploy is Script {
    function run() external {
        address feeWallet = vm.envAddress("FEE_WALLET");
        uint256 feeBps = vm.envOr("FEE_BPS", uint256(100));
        address[] memory stables = vm.envAddress("STABLECOINS", ",");

        vm.startBroadcast();
        AtomicSwap swap = new AtomicSwap(feeWallet, feeBps, stables);
        vm.stopBroadcast();

        console2.log("AtomicSwap deployed at", address(swap));
        console2.log("Put this address in web/index.html -> CHAINS[<chainId>].swap");
    }
}
