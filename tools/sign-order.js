// Maker-side: create & sign an order off-chain (ethers v6).  npm i ethers
const { ethers } = require("ethers");

async function signOrder(wallet, swapAddress, chainId, order) {
  const domain = { name: "AtomicSwap", version: "1", chainId, verifyingContract: swapAddress };
  const types = {
    Order: [
      { name: "nonce", type: "uint256" }, { name: "expiry", type: "uint256" },
      { name: "maker", type: "address" }, { name: "makerToken", type: "address" },
      { name: "makerAmount", type: "uint256" }, { name: "taker", type: "address" },
      { name: "takerToken", type: "address" }, { name: "takerAmount", type: "uint256" },
      { name: "maxFeeBps", type: "uint256" }, { name: "minReceive", type: "uint256" },
    ],
  };
  return wallet.signTypedData(domain, types, order);
}
// Taker: const sig = await signOrder(...); await swap.connect(taker).swap(order, sig, minTakerReceive); // minTakerReceive = order.makerAmount for normal tokens
module.exports = { signOrder };
