# AevumPay — live deployment / submission state

Updated 1 December 2026. **Live testnet deployment and real UI demo complete; DoraHacks submission is the parent operator’s separate task.**

## Verified live result

- Network: Aevum testnet **44005**, https://rpc-test.qday.info. No mainnet use.
- Existing funded burner/buyer/treasury: `0x183471Dc171bdF8cd582c0F620CC16CD943E8892`.
- AgentPay: `0xB5013fF84e0Bc8516C88Ef0f16E6Bf268336ddAA`.
- Minimal registry: `0xB88B08b3B5F4F8A329bFF7675Bc4e691D7553d9c`.
- Dedicated agent owner/payout wallet/relayer: `0xD8612a7a1b3820300Bd02b24FA206F7ed4778442`; agent ID **1**, offer **100000 base units (0.1 tUSD8)**.
- Deployed contract source commit: `9a497296aa29582b0b5fe75f1dace609f61bf54a`; no Solidity changes in deployment publication.
- Both compiled runtime bytecodes match on-chain code (AgentPay immutable locations masked, immutable values separately checked). Registry agent owner/wallet, AgentPay token/registry/treasury, payment jobs, chain IDs and successful receipt statuses re-read over live RPC.
- Both contracts **explorer source verified**: forge `Pass - Verified` plus explorer API `is_verified: true`; compiler 0.8.24, Shanghai, optimizer enabled. The previous starter warning did not block verification.
- Actual UI exercise: registration, offer, exact approval/direct 0.1 tUSD8, EIP-3009 buyer signature and distinct-account relay 0.1 tUSD8, replay rejection, token cancellation and cancelled authorization rejection. Invalid payments rejected at gas estimation; no failed test transaction deliberately broadcast.
- Real remaining buyer tUSD8 after exercise: **4.801**; agent received **0.199**, protocol fee total **0.001** returned to burner treasury. Relay was funded only **0.005 test tQDAY**.
- Browser signer uses a bounded Playwright Node binding; mnemonic/private key never enters page JavaScript, screenshots, video or repo. No signer HTTP listener was opened. Existing signer environment variable did not match the burner and was not used.

## Evidence / hosting

- Control room: https://xadro23.github.io/aevum-agentpay/
- Live video/receipt page: https://xadro23.github.io/aevum-agentpay/demo.html
- Exact transactions: `TXS.md`; machine manifests `artifacts/live-deployment.json`, `artifacts/live-ui-exercise.json`, `artifacts/live-verification.json`.
- Video: `artifacts/aevumpay-live-demo.mp4` (actual live UI, about 50 seconds). Old `aevumpay-local-demo.mp4` remains LOCAL FORK ONLY.
- GitHub Pages main `/docs` successfully built commit `c1dd8135e3fa691cb06090e4e0dfba9458946bda` (Actions run 46686937800). Public control room passed an independent headless live-offer/default-address check; demo page and MP4 returned HTTP 200. The initial build before `/docs` existed failed, then the committed site built successfully.
- Tests re-run: 15 Solidity (9 unit + 6 real-token RPC fork), 3 browser policy tests; npm build and Shanghai opcode check pass.

## Submission — parent ownership

Event: https://dorahacks.io/hackathon/qday/detail
Deadline: 11 December 2026 08:00 UTC.
Repository: https://github.com/xadro23/aevum-agentpay

Parent owns authenticated Brave/DoraHacks. Prior selector lacked AevumPay; recheck before creating exactly one Build and associating it with QDay. This code worker did not create a Build or submit the entry. Do not claim submission until parent reads back the actual Build/event association.

## Limitations

Minimal registry is not canonical/full ERC-8004. Client ceilings are UI checks, not on-chain delegated budgets. Payment proves settlement, not successful service delivery. Gasless payer still relies on a gas-paying relayer. Revocation can race settlement. Testnet prototype is not production audited; no uniqueness guarantee.
