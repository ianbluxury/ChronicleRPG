# Chronicle RPG — Master Ledger

## Baseline and safety
- Original Gemini source: 4b5457d68b8f7f48afc22b794d71229acc078e0c on main. Do not change main or live campaigns during development.
- Working branch: development/chronicle-2.0. Public repository: never commit API credentials, configured exports, private campaign records, or database secrets.
- Keep existing single-file mobile UI and data schema compatible until a migration is explicitly designed and tested on a disposable copy.

## Checkpoint 2.0.0-dev.1 — Foundation
- Add structural validation of opening and turn patches; reject invalid or missing state after the existing recovery attempt and restore the player move instead of committing prose-only turns.
- Block overlapping sends and guard sync/undo/retry during pending saves.
- Local preview commits campaign, changed NPCs and turn in one localStorage write; stale turn numbers and repeated IDs are checked; storage failure is reported.
- 14 targeted pure-function tests passed in isolated JavaScript against the same function definitions. Node regression harness included. Browser integration, existing campaign compatibility and remote transaction tests not yet run.
- No production deployment, Apps Script redeploy, database migration or campaign mutation performed.

## Known limits / next checkpoints
1. Isolated staging with synthetic campaigns; mobile Safari smoke test, invalid model reply/retry/undo cases and storage failure injection. Review validation limits against real provider response contracts.
2. Atomic remote commit endpoint: idempotency keys, campaign revision checks, transaction or durable recovery journal, safe mirror projections. Legacy remote saves remain sequential; opening creation and undo are not yet atomic. Concurrent tabs are not guaranteed safe by localStorage.
3. Security: server-side provider keys, authenticated campaign access, RLS with owner policies, sanitized exports, require secret on legacy Apps Script, remove hardcoded personal document reference in a coordinated migration. Do not run existing insecure sample SQL against live data.
4. Shared provider-neutral campaign protocol and connector, with validated state patches and read-only retrieval first.
5. Searchable immutable NPC event history, canon/fog-of-war tests, deterministic progression and world-clock subsystem.
6. Mobile UI redesign, accessibility, installable application and universal universe packs.

## Release gate
Never merge or publish without verified source, tests, disposable save integrity checks and user approval of migration/deployment. Record commit IDs and evidence after each checkpoint.
