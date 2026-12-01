# AevumPay — REAL Aevum testnet transactions

Network **44005**. Each transaction was read back with `receipt.status == 1`; none is a local-fork receipt.

| Action | Block | Transaction |
|---|---:|---|
| deploy registry | 4612396 | [`0x9e22f7026a5acf343610db119a978d7792ec36c441092d19d81048f8b6a5e028`](https://explorer-test.qday.info/tx/0x9e22f7026a5acf343610db119a978d7792ec36c441092d19d81048f8b6a5e028) |
| deploy contract | 4612400 | [`0xf3de33582fb3243718df117e9e30212554643f5ad2273cf85e12d14d646f7732`](https://explorer-test.qday.info/tx/0xf3de33582fb3243718df117e9e30212554643f5ad2273cf85e12d14d646f7732) |
| fund dedicated testnet relay 0.005 tQDAY | 4612470 | [`0xcd30944b2dcdf3ddd0381986b64cf8fc7c1944c974f88723a7801c306a8784d5`](https://explorer-test.qday.info/tx/0xcd30944b2dcdf3ddd0381986b64cf8fc7c1944c974f88723a7801c306a8784d5) |
| UI register | 4612478 | [`0x68872cfc6424517819ba40d36f5aa845b8e6f7bcc96bb3d01a97d8390cadedcf`](https://explorer-test.qday.info/tx/0x68872cfc6424517819ba40d36f5aa845b8e6f7bcc96bb3d01a97d8390cadedcf) |
| UI setOffer | 4612484 | [`0xd01c35c9b44744f9d8102e283c307f5f34dff7c4d454f1defa9bb4551b39fecd`](https://explorer-test.qday.info/tx/0xd01c35c9b44744f9d8102e283c307f5f34dff7c4d454f1defa9bb4551b39fecd) |
| UI approve | 4612492 | [`0x4c1a7316c76cbbe4bb99f9d29d1c4b4b3503857d01a010ed2db2a48ce9adad43`](https://explorer-test.qday.info/tx/0x4c1a7316c76cbbe4bb99f9d29d1c4b4b3503857d01a010ed2db2a48ce9adad43) |
| UI pay | 4612497 | [`0x19d752d5402ecbdcb60bb92646b2659b09d6d9f20d6473111898643b6ed41299`](https://explorer-test.qday.info/tx/0x19d752d5402ecbdcb60bb92646b2659b09d6d9f20d6473111898643b6ed41299) |
| UI payWithAuthorization | 4612506 | [`0x04173c7f306d85769d7dd9e4ef60cc170245400d09e7623e767da6e322e99382`](https://explorer-test.qday.info/tx/0x04173c7f306d85769d7dd9e4ef60cc170245400d09e7623e767da6e322e99382) |
| UI cancelAuthorization | 4612515 | [`0x44023580497a24ce7ec20d0e08733eff16bfea7d46294320df455ce59eaad9a7`](https://explorer-test.qday.info/tx/0x44023580497a24ce7ec20d0e08733eff16bfea7d46294320df455ce59eaad9a7) |

Two jobs each pay 100000 base units (0.1 tUSD8). Agent #1 owner/payout wallet: `0xD8612a7a1b3820300Bd02b24FA206F7ed4778442`, distinct from buyer. Each pays 99500 units to agent and 500 units to burner treasury. Replay and cancelled authorization execution rejected during estimation; no failed transaction hash is claimed.

Deployed Solidity source: `9a497296aa29582b0b5fe75f1dace609f61bf54a`. Both sources explorer-verified, compiled runtime/immutable and owner readback: [`artifacts/live-verification.json`](artifacts/live-verification.json).

Live demo: https://xadro23.github.io/aevum-agentpay/demo.html
