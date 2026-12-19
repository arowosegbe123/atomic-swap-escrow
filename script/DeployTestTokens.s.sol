// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";

/// TESTNET ONLY. A plain token with a free faucet so anyone can get test coins. Never use on a real network.
contract TestToken {
    string public name;
    string public symbol;
    uint8 public immutable decimals;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(string memory n, string memory s, uint8 d) {
        name = n;
        symbol = s;
        decimals = d;
    }

    /// Anyone can call this to receive 10,000 test tokens.
    function faucet() external {
        uint256 a = 10_000 * 10 ** decimals;
        totalSupply += a;
        balanceOf[msg.sender] += a;
        emit Transfer(address(0), msg.sender, a);
    }

    function approve(address s, uint256 a) external returns (bool) {
        allowance[msg.sender][s] = a;
        emit Approval(msg.sender, s, a);
        return true;
    }

    function transfer(address to, uint256 a) external returns (bool) {
        _move(msg.sender, to, a);
        return true;
    }

    function transferFrom(address f, address t, uint256 a) external returns (bool) {
        uint256 al = allowance[f][msg.sender];
        require(al >= a, "allowance");
        if (al != type(uint256).max) allowance[f][msg.sender] = al - a;
        _move(f, t, a);
        return true;
    }

    function _move(address f, address t, uint256 a) internal {
        require(balanceOf[f] >= a, "balance");
        balanceOf[f] -= a;
        balanceOf[t] += a;
        emit Transfer(f, t, a);
    }
}

/// Usage: forge script script/DeployTestTokens.s.sol --rpc-url $RPC --private-key $PK --broadcast
/// Creates a test stablecoin (tUSD, 6 decimals) and a test token (tAXN, 18 decimals).
contract DeployTestTokens is Script {
    function run() external {
        vm.startBroadcast();
        TestToken usd = new TestToken("Test USD", "tUSD", 6);
        TestToken axn = new TestToken("Test Axion", "tAXN", 18);
        usd.faucet();
        axn.faucet();
        vm.stopBroadcast();
        console2.log("tUSD (use as the STABLECOINS value):", address(usd));
        console2.log("tAXN (the other token):", address(axn));
    }
}