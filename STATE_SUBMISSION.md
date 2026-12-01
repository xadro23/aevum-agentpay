# AevumPay — verified submission state

Updated 1 December 2026 after parent verification.

## Current status

**Built and locally exercised; not deployed to Aevum testnet; not submitted to DoraHacks.** No live testnet contract address, live payment hash, or event-submission receipt exists. Local fork payment hashes must never be presented as live testnet evidence.

## Completed

- Custom responsive control room: agent registration, owner offer creation/readback, random job and request commitments, exact-amount direct approval/payment, capped/expiring signed EIP-3009 payments, separate-account relay, token cancellation and receipt readback.
- Authorization nonce binds job ID, agent ID and request hash, with a regression test for substitution.
- Deployment script rejects networks other than Aevum testnet 44005 and isolated fork 440050 before broadcasting.
- Parent verification: `npm test` 3/3; `npm run build` pass; `npm audit --audit-level=high` 0 reported vulnerabilities; `forge test --root contracts --fork-url https://rpc-test.qday.info -vv` 15/15 (9 unit + 6 real-token fork); Shanghai checks pass for AgentPay and registry.
- `artifacts/ui-exercise.json` records genuine local-fork Playwright execution, direct/gasless payments, replay rejection, cancellation, revoked-relay rejection, mobile fit and no browser errors.
- `artifacts/aevumpay-local-demo.mp4` is an approximately 36-second actual UI recording explicitly labeled LOCAL FORK ONLY.
- README corrected: no canonical ERC-8004, automatic feedback, live deployment, source verification or submission claim.

## Deployment gate

Public test wallet: `0x183471Dc171bdF8cd582c0F620CC16CD943E8892`.
Last verification: 0 tQDAY; official web relay `eligible:false` (`artifacts/faucet-eligibility.json`).

Official alternative, documented in `qday-io/aevum-starter-kit` README: join `https://discord.gg/bYPhjmrSfK`, react in #verify, run `/faucet 0x183471Dc171bdF8cd582c0F620CC16CD943E8892` for 1 tQDAY + 5 tUSD8. No Ethereum mainnet funding is required. Parent opened the official invite in existing Brave; it shows Create Account rather than an authenticated Discord session. Do not invent credentials, identity, age, or a Discord account to clear this gate. No mainnet funds were used.

## Submission and duplicate prevention

Parent inspected registered user's live QDay event page and Build selector on 1 December: Submit Build visible; existing Builds TavernLedger, MeowGuard, Release Gate Minion, G2 Crypto Glance, RWA Terminal, xion. AevumPay was absent. No Build or submission was created by this work. Recheck before creating exactly one matching Build; never duplicate an existing project.

Event: https://dorahacks.io/hackathon/qday/detail
Deadline verified in live event: 11 December 2026 08:00 UTC.
Project repository: https://github.com/xadro23/aevum-agentpay

## Remaining acceptance criteria

1. Get official free testnet gas/tUSD8 via an authenticated participant Discord account.
2. Deploy prototype registry and AgentPay on chain 44005 using a dedicated test signer without exposing keys.
3. Capture real testnet registration, offer and direct/gasless payment receipts; verify code and state over RPC.
4. Attempt explorer source verification. Official starter currently says verifier unavailable; if still unavailable disclose and publish exact source commit/addresses instead of claiming verified.
5. Configure hosted interface with verified addresses and record a truthful live-testnet demo.
6. Create/update one DoraHacks Build, attach repository/demo/contacts, submit to QDay once, then reopen event manager/listing and save exact Build/event association proof.

## Known limitations

Client spend ceilings/expiry policies are not on-chain delegated budgets. Minimal identity registry is not complete ERC-8004. Revocation must confirm before payment executes. Payment receipt does not prove off-chain service completion. Prototype is not audited.
