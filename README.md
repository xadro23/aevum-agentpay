# AevumPay — job-bound agent payments on QDay Aevum

A custom control room for agents selling services in tUSD8. A buyer commits a job specification, reads an agent-owned offer, sets a spend ceiling, and pays directly or signs an expiring EIP-3009 authorization for a separate relayer. Each confirmed receipt binds the job, agent, payer, amount, and request hash.

**Status: deployed and exercised on Aevum LIVE TESTNET (chain 44005), with explorer-verified source for both contracts. Event submission is handled separately; not claimed here.**

- Live control room: https://xadro23.github.io/aevum-agentpay/
- Live demo video and receipts: https://xadro23.github.io/aevum-agentpay/demo.html
- AgentPay: [`0xB5013fF84e0Bc8516C88Ef0f16E6Bf268336ddAA`](https://explorer-test.qday.info/address/0xB5013fF84e0Bc8516C88Ef0f16E6Bf268336ddAA)
- Minimal registry: [`0xB88B08b3B5F4F8A329bFF7675Bc4e691D7553d9c`](https://explorer-test.qday.info/address/0xB88B08b3B5F4F8A329bFF7675Bc4e691D7553d9c)
- Two actual payments of **0.1 tUSD8 each**, direct and distinct-account EIP-3009 relay, plus real cancellation. All transaction hashes: [TXS.md](TXS.md).
- Deployed Solidity source commit: `9a497296aa29582b0b5fe75f1dace609f61bf54a`. Runtime bytecode, immutable configuration, owners, receipts and jobs checked via RPC: [`artifacts/live-verification.json`](artifacts/live-verification.json).
- Old local recordings remain separately labeled and are not live proof.

## What is different from the starter checkout

- Agent-owner-controlled service offers and payouts to the registered agent wallet rather than one fixed merchant.
- A payment authorization nonce commits `jobId + agentId + requestHash`; changing the agent or job specification invalidates the signed authorization.
- The control room checks the exact active offer against the buyer's spend ceiling and approves only the exact payment amount.
- Human-readable job commitments, separately relayed payments, token-level signed cancellation, and confirmed on-chain receipt readback.
- An isolated fork chain ID, explicit network labels, and a deployment guard that refuses mainnet before broadcasting.

These are concrete implementation differences, not a guarantee of uniqueness against other entrants' private work. Core stablecoin plumbing follows the official QDay starter pattern and uses ethers and OpenZeppelin; see licenses and source imports.

## Architecture and flow

```text
Agent owner -> prototype identity registry -> registered agent ID
Agent owner -> AgentPay.setOffer(agentId, price, active)
Buyer      -> requestHash + random jobId -> read offer and check spend ceiling
Buyer      -> exact approval -> AgentPay.pay(...)
       OR  -> expiring EIP-3009 signature -> separate relayer -> payWithAuthorization(...)
AgentPay   -> tUSD8 -> agent wallet (99.5%) + treasury (0.5%)
AgentPay   -> JobPaid event + jobs(jobId) receipt -> UI readback
Payer      -> signed tUSD8 cancellation -> authorization unusable
```

The registry is a **minimal agent-identity prototype**, not the canonical ERC-8004 deployment and not a full ERC-8004 implementation. Receipt events are not independent reputation scores; no automatic ERC-8004 feedback is submitted. Payment proves settlement, not successful off-chain service delivery.

## Verified results

Parent verification on 1 December 2026:

- Solidity with live-state RPC fork: **15 passed, 0 failed** — 9 unit and 6 real-tUSD8 fork tests.
- Browser-side policy tests: **3 passed, 0 failed**.
- `npm run build`: passes. `npm audit`: 0 reported vulnerabilities at this check.
- Shanghai opcode checks: see `artifacts/shanghai-check.json` and `scripts/check-shanghai.mjs`.
- Recorded Playwright exercise: agent registration, offer publication, direct payment, gasless payment from a separate relayer, replay rejection, cancellation, revoked-relay rejection, receipt readback, and mobile overflow checks. See `artifacts/ui-exercise.json`.
- The fork uses the real tUSD8 contract state, but **its transactions are local, not live testnet activity**. Local tests are not hackathon deployment proof.

## Demo and evidence

- Actual UI recording: [`artifacts/aevumpay-local-demo.mp4`](artifacts/aevumpay-local-demo.mp4), approximately 36 seconds, slowed for readability; LOCAL FORK ONLY.
- UI exercise output: [`artifacts/ui-exercise.json`](artifacts/ui-exercise.json).
- Screenshots: `artifacts/control-room-ready.png`, `artifacts/control-room-receipts.png`, `artifacts/control-room-mobile.png`.
- Test outputs: `artifacts/unit-tests.txt`, `artifacts/fork-tests.txt`.
- Live recording: [`artifacts/aevumpay-live-demo.mp4`](artifacts/aevumpay-live-demo.mp4), approximately 50 seconds, actual headless Playwright UI actions against chain 44005.
- Live UI report: [`artifacts/live-ui-exercise.json`](artifacts/live-ui-exercise.json); live screenshots use the `live-control-room-` prefix.
- Source verifier/API evidence: `artifacts/live-agentpay-explorer.json`, `artifacts/live-registry-explorer.json`.
- Standard compiler input: `artifacts/AgentPay-standard-input.json`; explorer source verification was independently confirmed for the deployed contracts.

## Run and reproduce

Requirements: Node.js 22+, npm, Foundry; an HTTPS connection to the Aevum RPC for fork tests.

```sh
npm ci
npm test
npm run build
forge test --root contracts --match-contract AgentPayTest -vv
forge test --root contracts --fork-url https://rpc-test.qday.info -vv
node scripts/check-shanghai.mjs
npm run serve
```

Open `http://127.0.0.1:8815`. It defaults to the verified live Aevum testnet contract in read-only mode; write actions require an injected test wallet. The local fork mode never inherits the live default address. Never put a private key into a URL, source file, browser form, or commit.

To reproduce the isolated local workflow:

```sh
# Terminal 1
anvil --fork-url https://rpc-test.qday.info --hardfork shanghai --chain-id 440050 --port 8555
# Terminal 2
node scripts/setup-fork.mjs
npm run serve
# Terminal 3
node scripts/exercise-ui.mjs
```

The setup and exercise scripts use public Anvil development accounts **only on chain 440050**. They are not testnet wallet credentials and must never be funded on any live network. The browser exercise requires the Playwright Chromium installation (`npx playwright install chromium`).

## Network and deployment gate

- Aevum testnet: **44005**, `https://rpc-test.qday.info`.
- Explorer: `https://explorer-test.qday.info`.
- tUSD8: `0x456569838f1d43009A91ebA4263147Afd7233483`, 6 decimals; EIP-712 name `tUSD8`, version `2`.
- Isolated local fork: **440050**, `http://127.0.0.1:8555`.
- Existing public test wallet: `0x183471Dc171bdF8cd582c0F620CC16CD943E8892`.

The participant funded the existing burner through the official Discord faucet (1 tQDAY + 5 tUSD8), then authorized the live demonstration. A separate dedicated agent/relay received only 0.005 test tQDAY for gas. The two live payments total 0.2 tUSD8 gross; the agent received 0.199 tUSD8 and the burner treasury received 0.001 tUSD8 in fees. No mainnet funds were used.

Although the official starter warned the verifier was unavailable, **both source-verification submissions succeeded** on 1 December 2026. `forge verify-check` returned `Pass - Verified` for both, and explorer API readback confirms `is_verified: true`, Solidity 0.8.24, Shanghai, optimizer enabled.

## Safety and known limitations

- Testnet prototype only; no security audit or production readiness claim.
- Spend ceilings and maximum signature duration are **client-side checks**, not contract-enforced delegated budgets. A different client can bypass these UI checks.
- A relayer still needs test gas. Gasless means the payer does not submit the payment transaction; it does not mean execution is free.
- Revocation is effective only once the token cancellation transaction confirms, and may lose a race with payment execution.
- Job IDs are global and should be random; receipts do not include dispute resolution, service execution, escrow, or refunds.
- Identity registry is minimal and not a complete ERC-8004 implementation.
- Existing Foundry lint warnings concern an event following an external call and a `uint64` timestamp cast; neither is a proof of security.

## Layout

```text
contracts/src/AgentPay.sol       settlement and job-bound authorization
contracts/src/IAgentRegistry.sol minimal identity interface
contracts/script/Deploy.s.sol   prototype registry and guarded deployer
contracts/test/                 unit and real-token fork tests
web/src/                        control-room application and policies
web/public/                     static deployable interface and bundle
scripts/                        build checks, server, local setup and UI exercise
artifacts/                      explicitly scoped local proof and recording
```

## License

MIT. See `LICENSE` and dependency licenses.
