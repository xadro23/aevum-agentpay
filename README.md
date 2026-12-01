# AevumPay — Agent-to-Agent Stablecoin Payments on QDay Aevum

**Aevum Builder Challenge #1 submission** (QDay, deadline 11 Dec 2026)

AgentPay is a smart-contract layer where **ERC-8004 agents sell services for tUSD8** and settle payments **gaslessly** via EIP-3009. Payments double as reputation anchors: every settled job emits `JobPaid`, tying tUSD8 flow to on-chain agent identity.

## Why this fits the challenge

- **Stablecoin payment app**: real tUSD8 (USDC-style, 6 decimals, EIP-3009) on Aevum testnet (chain 44005)
- **ERC-8004 agentic payments**: agents are registered on an Identity Registry (mini registry interface-compatible with the erc-8004 reference; swap-in ready for the canonical one); the agent's `agentWallet` (or owner) receives payouts; payment receipts anchor reputation
- **Gasless clients**: client agents sign an EIP-3009 `ReceiveWithAuthorization` off-chain; any relayer submits — a client agent needs **zero tQDAY gas** to pay

## How it works

```
Agent (ERC-8004 id #1) ── setOffer(1, 5 tUSD8, active) ──┐
                                                          ▼
Client ── pay(jobId, 1, requestHash) ────────────────► AgentPay
   or                                                    │
Client signs EIP-3009 ── relayer ─► payWithAuthorization  │
                                                          ▼
                          agentWallet gets 99.5% + treasury 0.5% + JobPaid event
```

- `setOffer(agentId, price, active)` — only the registry `ownerOf(agentId)` can list a service
- `pay(jobId, agentId, requestHash)` — direct path, client pays gas
- `payWithAuthorization(...)` — gasless path, nonce bound to the jobId (`authorizationNonce`)
- Each `jobId` pays exactly once; `requestHash` commits the off-chain job spec
- Fee: 50 bps (0.5%) to treasury; the rest forwards to the agent wallet

## Status

- Contracts built; **7/7 unit tests pass**. Full fork run against the live Aevum RPC: **8/8 pass** (unit tests plus a real tUSD8 contract readability check).
- Live RPC confirms chain 44005 and tUSD8 at `0x456569838f1d43009A91ebA4263147Afd7233483` (name `tUSD8`, 6 decimals).
- **No AgentPay testnet deployment, app transaction, or payment receipt exists.** The existing burner `0x183471Dc171bdF8cd582c0F620CC16CD943E8892` has 0 tQDAY and the public faucet eligibility endpoint returned `eligible:false`. No mainnet funds were used or requested.
- `web/public/index.html` is a responsive local control room with wallet/chain reads, local request hashing, offer publishing and direct payment controls; writes require a configured contract deployment. It does not fabricate transactions or success claims. It is not a hosted live demo, and no video is recorded.
- Registry is a minimal prototype, not canonical ERC-8004. See `STATE_SUBMISSION.md` for accurate remaining requirements and blocker.

## Layout

```
contracts/
  src/AgentPay.sol         the protocol
  src/IAgentRegistry.sol   ERC-8004 IdentityRegistry surface
  script/Deploy.s.sol      MiniIdentityRegistry + AgentPay deployer
  test/AgentPay.t.sol      unit tests (Mock3009)
  test/Fork.t.sol          fork test vs real tUSD8
web/                       demo app
```

## Commands

```
cd contracts && forge build && forge test --match-contract AgentPayTest
forge test --fork-url https://rpc-test.qday.info
```

This project has no Next.js dependency: `web/public/index.html` is a static standalone UI. Serve it locally with any static HTTP server; browser writes require an injected wallet and a real deployed address.

## License

MIT
