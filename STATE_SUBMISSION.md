# AevumPay — submission handoff

## Delivered locally
- Replaced the static placeholder with a responsive agent-payment control room: live chain/network reads, wallet connection, local job/request hashing, owner offer publishing, direct tUSD8 approval/payment, offer readback, and real transaction/explorer feedback. Payment actions require a configured deployment address; no mock tx IDs or fake receipts are created.
- Extended Solidity tests to cover wrong signer and expired EIP-3009 authorization. The existing one-job replay guard and owner-only offer controls are exercised.
- Existing contracts retained; no deployment address or testnet transaction is claimed.

## Verification
- `forge test --match-contract AgentPayTest -vv`: **7 passed, 0 failed**.
- `forge test --fork-url https://rpc-test.qday.info -vv`: **8 passed, 0 failed** (7 unit tests + 1 live RPC fork check).
- `forge build --sizes`: passes; AgentPay runtime 3,054 bytes, registry 1,700 bytes. Foundry lint notes remain for event ordering and uint64 timestamp cast; these are not test failures.
- RPC returned chain ID **44005**, tUSD8 code present, token name `tUSD8`, decimals `6`.
- Burner public address from existing QDay state: `0x183471Dc171bdF8cd582c0F620CC16CD943E8892`. Aevum RPC balance: **0**. Faucet eligibility endpoint: `{"eligible":false,"via":null}`. No mainnet funding requested or used. Therefore no testnet deployment, state-changing app transaction, or transaction proof exists.

## Outstanding
- Parent owns DoraHacks Build creation; create exactly one after deciding how to disclose the deployment blocker. Registration exists; prior live page had no AevumPay Build.
- No verified source, real testnet payment receipt, hosted live app, or recorded demo video yet. No app build URL available.
- The control room is a local interface until a verified contract address is configured. Contract registry is a minimal prototype, not canonical ERC-8004. No independent originality determination is claimed.
- Existing burner is ineligible for gas relay; no mainnet funds were used. Do not deploy absent a permitted official gas route.

## Safe commands
```sh
cd contracts
forge test --match-contract AgentPayTest -vv
forge test --fork-url https://rpc-test.qday.info -vv
forge build --sizes
```

## Artifacts
- UI: `web/public/index.html`
- Contracts: `contracts/src/AgentPay.sol`, `contracts/script/Deploy.s.sol`
- Tests: `contracts/test/AgentPay.t.sol`
- Project docs: `README.md`
