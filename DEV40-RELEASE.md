# DEV40 — Commercial registry release

Live alias: https://chronicle-rpg-personal-preview.vercel.app/
Deployment: dpl_BmN4JsvvPNiUuUZPMgvz8Hdt7FYh
Previous deployment: dpl_ANSrNYB19ezfNk8c2jpqZroNjFWA
Runtime source commit: 7e7a9436dff187c9c2859e6566eb5ea1d5804ff9
The browser source was recovered from the exact prior deployment and verified against SHA1 63a71b9347e5d61ed47e2ff1e1ed7bbc73d1b30a before editing. The deployed API file was reused byte-for-byte (SHA1 17889eaaf4bb48fa15746f4d5d66ae975fa5316d); the older API in the Git branch is not the full live deployment baseline. Preserve this distinction for subsequent releases.

## Acceptance evidence
- 20/20 integrated assertions passed against actual Chapter 195 state: migration, idempotence, delegated spending, duplication, overdraft, authority, unknown balances, cash delta matching, incomplete manifests, explicit approval, freight settlement, double settlement, organization ownership, client/server replay, server verification, metadata normalization, narrator context, legacy campaign behavior.
- Full browser applyTurnPatch and server planCommit test produced two writes; repeat commit returned duplicate; planUndo restored the exact migrated baseline.
- Neon acceptance branch br-dawn-lab-bfylq9eu tested migration before production. Retained for inspection.
- Production CAS migrated only campaign king-d-kairo-one-piece-mx8rwd07 at Chapter 195, Day 309. Original digest 6994bb354167535f73891bc2ec6a25b1; migrated digest 4c3a6db186dc0ff568f2025ed86d1924.
- All other database records and all 195 campaign chapters preserved; personal treasury unchanged at 996713538600 berries.
- Live alias, HTML, new shared module and database readiness verified HTTP 200; portrait recency function preserved.

## Reconciliation
Confirmed expansion funding of 3000000, prior startup debits of 1736000 and 8000000 imported as historical transactions without repeating debits. Reported operating net 291000 remains testimony pending cash reconciliation; no speculative spendable operating balance. Crocodile's 15% net freight contract, individual approval, risk fee and incomplete first shipment are registered. Corrected the current budget/document custody and obsolete Day 292 quest deadline; historical prose unchanged.

## Boundaries
The commercial registry provides deterministic operations for evidence-backed transfers, organization/asset ownership, accounts, delegated spending, management, payroll, freight contracts and settlement, transport usage and capacity/report records. It does not automatically invent daily sales, payroll, fuel quantities or cash balances. Unstructured personal currency deltas are flagged, not assumed to be corporate transfers. Arlong historical reconciliation remains unresolved. Historical training omissions were not awarded speculative XP; future timed-training extraction instructions were tightened. No end-to-end iPhone rendering or actual post-release gameplay chapter has been exercised. The release is a commercial foundation, not a complete autonomous economy simulation.
