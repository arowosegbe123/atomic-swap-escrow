# OneMinutesDex

A non-custodial, AirSwap-style atomic swap for any EVM chain.
The maker signs an order off-chain and shares a link. The taker fills it in one transaction.
The contract never holds funds. Both transfers happen, or neither does.

> **Status: not audited.** Do not use with real funds until the tests pass in CI
> and an independent audit is done.

## Layout
| Path | What |
|---|---|
| `contracts/AtomicSwap.sol` | The swap contract |
| `test/AtomicSwap.t.sol` | Foundry test suite |
| `script/Deploy.s.sol` | Deployment script |
| `web/index.html` | Static page (create, share and fill orders; no server) |
| `web/app.js` | The page's code and network settings (`CHAINS`) |
| `web/ethers-6.13.4.umd.min.js` | Official ethers library, hosted here so no outside script can run |
| `tools/sign-order.js` | Example order signer (ethers v6) |
| `.github/workflows/cl.yml` | CI: builds, tests, checks the page script |

## Quick start
```bash
curl -L https://foundry.paradigm.xyz | bash && foundryup
git clone --depth 1 https://github.com/foundry-rs/forge-std lib/forge-std
forge build
forge test -vvv
```

## Rules
- **Fee:** currently 0.5% of the stablecoin amount from each side, always in stablecoin (1% total).
  - The stablecoin giver pays the amount plus 0.5%.
  - The stablecoin receiver gets the amount minus 0.5%.
  - The token side pays no fee. Fees round up. Per-side cap is 1% (`MAX_FEE_BPS = 100`).
- **Stablecoin rule:** one side of every order must be a stablecoin from the list fixed at deployment (per chain).
- **Orders are all-or-nothing.** No partial fills.
- **Who can fill:** anyone with the link, or one wallet chosen by the maker. A locked wallet can also `reject` the order.
- **Maker protections:** signed max fee, 3-day notice for fee increases, expiry, `cancel`.
- **Taxed tokens:** swap reverts if a side would receive less than its signed minimum.
- **Owner can:** change the fee (max 1% per side; increases take effect after 3 days), schedule a new
  fee wallet (3 days), remove a stablecoin (never add), pause new swaps, rescue stray tokens.
  **The owner cannot touch user funds.** Use a multisig as owner and fee wallet.

## Deploy
```bash
export FEE_WALLET=0xYourMultisig
export FEE_BPS=100
export STABLECOINS=0xUSDC,0xUSDT     # this chain's stablecoins, fixed forever
forge script script/Deploy.s.sol --rpc-url $RPC_URL --private-key $KEY --broadcast
```
Then put the printed address in `web/app.js` under `CHAINS[<chainId>].swap`
and host the whole `web/` folder on any static host (GitHub Pages, Netlify, Vercel).
Check the token addresses in `CHAINS` against a block explorer before launch.

## Testnet first
```bash
# 1. create two free test tokens (tUSD stablecoin + tAXN) on the testnet
forge script script/DeployTestTokens.s.sol --rpc-url $RPC_URL --private-key $KEY --broadcast
# 2. deploy AtomicSwap with the tUSD address as the only stablecoin
export STABLECOINS=<tUSD address>; export FEE_WALLET=<test wallet>; export FEE_BPS=100
forge script script/Deploy.s.sol --rpc-url $RPC_URL --private-key $KEY --broadcast
```
Anyone can call `faucet()` on a test token to get 10,000 coins. Testnet only.

## Token labels
| Label | Meaning |
|---|---|
| ✓ Verified | You added this exact address to `t` in `CHAINS` (`web/app.js`) |
| Listed on CoinGecko / CoinMarketCap / CoinGecko + CMC | They track this exact address on this network. Not a guarantee |
| Not verified | Neither. If its symbol matches a CoinGecko token, the page warns that it may be a copy |
| ⛔ Possible fake | Uses the name of a verified token, and CoinGecko does not list the address. A CoinMarketCap listing alone does not unblock it |

The CoinGecko lists are read live by the visitor's browser. No API key is needed and no copy is stored here.
CoinMarketCap is asked about one address at a time, when a visitor opens a token. Its no-key service has a shared limit, so the CMC label can be missing at busy times.

## Limits
- Native coins (ETH, BNB) must be wrapped first. Rebasing tokens are not supported.
- Scam tokens cannot be blocked by a contract. The page warns and asks users to confirm addresses.
- Revoking an approval does not cancel an order. The page asks whether to keep or cancel older open orders, and approves enough for all the ones you keep. It only knows orders made in that browser.