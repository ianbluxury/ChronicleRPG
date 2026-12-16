# DEV33 — Chronicle stabilization audit

## Release scope
Repair the existing managed Chronicle runtime without moving either live campaign, changing the configured AI model or spending provider credits. The authoritative storage remains the managed Neon project; this release is not a wholesale port of the Azazel or Inevitability simulation databases.

## Baseline and reviewed references
- Chronicle DEV32 source: d7977ab950a33ae531a5e6128f97dae20a429bd1.
- Kairo: chapter 68, 14,115,425 berries. Akuma: chapter 133, 4,726,000. 201 committed turns, 39 characters, 12 portraits, 2 campaigns.
- DEV-SQUAD-HQ: Simulation-v2/Reliability290/Instant.md and README.md, Geography331/Narrator.md; Inevitability/Checkpoint15/Narrator.md and README.md. Their authoritative revision/snapshot, evidence, bounded routine sequence, commit receipt, and same-request retry patterns informed the repairs. No campaign-specific SQL or data copied.
- OpenUncensored API documentation https://openuncensored.com/docs: max_tokens is a sampling control; the model catalogue documents context length but not a guaranteed maximum output for every routed provider.

## Findings and repairs
| Area | Finding | Result |
|---|---|---|
| Provider requests | Hardcoded 8,192-token output ceiling in custom DeepSeek/other paths, including state repair; conflicting legacy marker vs JSON instructions | Remove application token ceilings; keep provider-native defaults; one consistent JSON envelope for chapters, state-only object for extraction; keep bridge compatibility. |
| Stream transport | Provider adapters processed chunks differently and Gemini dropped final buffered events; incomplete streams could lose text or trigger another model | Shared decoder, final and split SSE events, partial response preservation, explicit finish reason, usage/request receipt where supplied; reasoning excluded from narrative. No fallback after a provider accepts and returns an empty response. |
| Player agency and narration | NPCs answer before dialogue; compound routine actions unnecessarily interrupted | Explicit action-order, no redundant debate, natural routine completion instructions. Existing character voices remain. |
| Save reliability | An ambiguous transport failure or reload could reapply generated data with a different request ID | Persist prepared row, delta, exact narrative, snapshot and turn ID in the existing draft; same payload retry once for managed transient transport failure; on reload replay exact prepared transaction, not generation; validate server receipt. |
| Rejected drafts | Prior failures need safe archive and no automatic repeated generation | Preserve DEV32 archival, local parsing, recovery guards; do not retry aborted, filtered, incomplete or truncated text as a new paid generation. |
| Engine application | Exceptions after validation could leave saving flag set | Catch application errors and preserve draft instead of stranding the UI. |
| NPC routines and legacy adapter testing | Old fixtures failed because strict routines are opt-in, cash baselines lacked money, and extracted adapter lacked hosting detection | Test fixtures now exercise actual documented modes, with no weakening of engine checks. |
| Regression coverage | CI only tracked two older branches | Development branch workflow includes future development branches. |

## Verification
- 27 non-browser suites, 461 checks or stress cases in isolated JavaScript harnesses, with mocked filesystem/transport. Stress cases cover 1,500 synthetic turns over five universes. The harness is not a live browser or provider integration.
- 16 new stabilization cases: actual generated request format, no app cap, opening contract, split/final SSE, provider interruption/length, provider receipt, exact pending save retry, reload and no provider calls.
- Read-only Neon checkpoint copies passed actual managed planner commit, duplicate, stale request and exact Undo restoration for both campaigns; no database gameplay mutations.
- Browser-smoke suite and live paid-provider generation not executed here. No provider charges incurred. Actual provider limits/defaults, semantic dialogue fidelity and real financial discoveries still depend on the selected provider and evidence. A genuinely incomplete response cannot be invented or committed. The pending-draft storage remains browser-local and subject to quota/device availability. Existing lightweight mode is not a fully autonomous world simulation; comprehensive function-by-function formal verification and feature parity with the other RPGs are not certified.
