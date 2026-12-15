## v2.0.0-dev.23 candidate — Continuity guard (isolated branch)

- Baseline: dev.22 commit 6c861e8a0ee532ed798f3eabdc9c6b1594e445f4. Branch development/continuity-guard-dev23 only; no deployment, live migration, gameplay changes, or provider calls. Existing owner release gate remains mandatory.
- Per-campaign owner-managed continuity policy (Settings JSON: enabled, facts). Fact records have stable IDs, authoritative text, audience IDs (pc, public or canonical NPC IDs), literal mentions for private dialogue/memory checks, and literal forbidden contradictions. The narrator cannot change the registry. Existing campaigns remain in compatible mode unless the owner enables strict mode. Explicit permanent-correction pins are included in full and never lost to the usual memory excerpt budget.
- Strict prompt replay requires matching start/end location and shared participant IDs; removes historical state-patch replay, off-scene private memory hooks, global summary and active quest notes; separates registered actor views. Explicit scene excerpts support real encounters and authorized knowledge transfer. Unregistered dialogue, implicit speech, paraphrases, self-reported scene/speaker attribution and legacy memories remain model-dependent. This is not a complete semantic truth engine or a security isolation boundary.
- Evidence-anchored strict-mode memory and knowledge proposals, registered facts do not inherit legacy unverified knowledge automatically, witnessed disclosure updates verified records. Registered private facts cannot enter public-event/rumor text. Browser and matching Apps Script atomic commit planner enforce the guard. New strict mode requires the matching Drive backend or local storage; no Supabase extension. Manual latest prose edits are checked against the historical state and evidence; incompatible changes require undo and a corrected turn. A rejected draft can be edited without another provider call, with stale-state guard.
- Optional exact minute-of-day clock, persistent last confirmed anchor, unknown durations remain unknown, activity receipts with stable IDs and no repeated ID credit, exact claimed durations bounded by known elapsed time. Not an autonomous travel simulator, universal growth formula, or independent proof of a model's claimed duration. User-configured facts and source evidence remain necessary. No retroactive repair of historical saves.
- Reproducible tests/continuity-guard.cjs: 31 targeted tests passed in isolated JavaScript against the candidate browser engine and Apps Script source, including valid disclosure, unauthorized private dialogue, cross-location source evidence, correction pin retention, unknown/monotonic time, duplicate activity IDs, legacy compatibility and forged backend state rejection. Inline browser scripts and backend compile. Full Node/browser/provider/real Apps Script tests and long-campaign continuity acceptance remain required.
- Known pre-existing dev.22 Actions run 47387167726: engine regression succeeded; WebKit 375x500 story space 99px vs 110px requirement failed. Do not confuse this layout issue with continuity candidate validation. UI portrait CSS unchanged.
- Before release: test strict mode on a disposable campaign with an actual narrator; review false-positive/negative rates, multi-scene transfer, old save compatibility, rejected-draft UI and rollback; verify matching authenticated backend and browser; owner approval before deployment or save migration.

## v2.0.0-dev.22 — Portrait-first mobile UI
- Responds to real iPhone screenshot: oversized header/footer and small cast images. Mobile-only CSS enlarges regular portrait cards from 86×104 to responsive 112–148px wide with 1.30 height ratio; compact mode preserved. Smaller header, resource strip and three-row dock; input remains 16px and all controls remain accessible. Short viewport fallback reduces portrait height.
- Added Chromium/WebKit layout assertions for 390×844, 390×660, 320×568 and 375×500, control bounds and usable story space. Script syntax verified before commit; CI pending. No gameplay/storage/backend changes.
- Existing staging campaign confirmed one opening turn and Garmon NPC persisted in isolated workbook; UI deployment must remain authenticated. New deployment origin may require one-time re-entry of browser settings; existing Drive saves unaffected.

## Personal preview and staging workbook — 2026-12-04
- Combined dev.21 Actions run 47292698199 passed engine regression (225 cases) and Chromium/WebKit synthetic mobile smoke.
- Exact dev.21 HTML deployed to a dedicated Vercel project with authentication enabled for all deployments; READY confirmed. Original GitHub Pages main unchanged. No live AI or physical iPhone verification.
- New isolated native Google Sheets staging workbook created and verified with four App_* tabs, each 26 columns and A1:C1 key/json/updated_at. No real saves copied. Workbook ID intentionally omitted from public repository.
- Apps Script deployment remains blocked on owner authorization/configuration; Composio discovered project/version/deployment actions but Google Apps Script has no managed auth configuration. No web app or shared secret created yet. User's narrator is custom OpenAI-compatible OpenUncensored model; credentials never included in source.
- Next: configure separate Apps Script project with exact backend/Code.gs and manifest, bind only staging spreadsheet, set unique required secret, verify live endpoint and run a disposable narrated campaign.

# Chronicle RPG — Master Ledger

## Baseline and safety
- Original Gemini source: 4b5457d68b8f7f48afc22b794d71229acc078e0c on main. Do not change main or live campaigns during development.
- Working branch: development/chronicle-2.0. Public repository: never commit API credentials, configured exports, private campaign records, or database secrets.
- Keep existing single-file mobile UI and data schema compatible until a migration is explicitly designed and tested on a disposable copy.

## Product scope — owner clarification
- Chronicle RPG is a standalone GitHub Pages website with Google Drive/Apps Script storage. No Vercel or ChatGPT connector needed.
- Aincrad Story Player / Kami Kyo is separate; never merge its campaigns, infrastructure or development with Chronicle.

## Distribution requirement — personal edition only
- Full gameplay roadmap remains in scope. Final milestone is a stable personal-use build, not a public product or public release. No multiplayer, public signups, monetization, or public distribution.
- Existing GitHub Pages hosting is not an access-control boundary. Do not publish new builds to the live site until the owner approves an access/privacy approach; never place secrets or private saves in public source. Do not change repository visibility or disable existing hosting without an agreed continuity plan.
- Maintain GitHub version control, standalone browser play, and Google Drive data compatibility. Evaluate owner-authenticated hosting if actual private site access is required; no unnecessary infrastructure.
- Integration checkpoint: main has diverged from the development branch; reconcile upstream changes without discarding either side. Verify on disposable data before migration.

## Checkpoint 2.0.0-dev.21 — Reconcile latest live Gemini update
- Compared live main 2e04316a2d0f4dcc9928f0ea93e6bc542f2cbf88 with prior shared baseline 701e0afeea53f9d54527577c28c9570ba49e9a38 and integrated prose style selection (anime/light novel/classic novel) at creation and per-campaign settings, opening/turn voice prompts, mobile paragraph formatting, escaped inline Markdown and earned-XP guidance.
- Deliberately did not restore name-based automatic presence inference or forced cameos: explicit scene IDs remain authoritative, including an empty roster. All earlier safety and persistence changes retained. XP thresholds are narrator guidance, not new hard limits.
- Nine targeted tests passed and script compiled. Prior dev.20 Actions run 47286021289 passed 216 engine tests and both synthetic browser smoke tests. New checkpoint requires fresh CI. Main and live campaigns untouched.

## Checkpoint 2.0.0-dev.20 — Disposable narrator QA and setup cleanup
- Verified Actions run 47284810285: 210 engine regressions and Chromium/WebKit mobile viewport synthetic smoke passed. No physical iPhone or provider run.
- Added in-memory narrator QA via menu/settings, fictional campaign only; 1/5/10 moves plus opening, exact model, no fallback/retry, cost notice, cancellation and report. Stops on invalid state; flags mechanical invariants, no subjective story quality claim. Six mocked tests passed. No API calls made.
- Removed bundled personal sample and unused remote overwrite routine, outdated unsecured setup snippets and hardcoded document ID from current development HTML. Existing local saves untouched; unreadable stores fail closed. Historical public source/main may still contain old sample; no history rewrite or live changes.
- Actual provider run, staging Apps Script verification, migration and physical iPhone play remain.

## Checkpoint 2.0.0-dev.19 — Browser QA harness
- Added synthetic mobile-viewport Chromium/WebKit smoke harness for local-only fixture, journal, directory, relationship meters, history jump, rulebook, commit, reload and undo. No real AI, credentials, live saves or deployment; outgoing requests blocked in test.
- CI workflow on development branch only, read-only contents permission, no artifacts or deployment. First Actions run 47284675393: all 210 engine tests passed; Playwright install failed on ubuntu26.04-x64 before browser launch. Pinned ubuntu-24.04 and changed smoke harness to a loopback HTTP origin for consistent localStorage semantics. Browser success requires verified logs. Public repository CI logs contain synthetic data only.

## Checkpoint 2.0.0-dev.18 — Adventure journal and visual refinement
- Added journal overview from actual campaign data, chapter jumps, navigation shortcuts, portrait-backed NPC directory, signed relationship meters, and distinct Bleach/Dragon Ball/Star Wars themes. Refined card surfaces, story width and input dock. Corrected party KO ribbon to distinguish unconscious from dead.
- Six pure visual-data tests and script compilation passed. No actual browser rendering or visual inspection yet; this is not a verified premium visual overhaul. No public release or campaign modifications.

## Checkpoint 2.0.0-dev.17 — Setting reference rulebooks
- Added seven curated setting guides plus original-world fallback. Power limitations, institutions, relative arc anchors and selected character voices enter opening and turn prompts; menu exposes the reference. Explicit campaign divergence wins over baseline. Replaced forced canon cameo directive with era/location/agency-aware appearances.
- Sources listed per guide (publisher/official where available, One Piece community arc index). Guide text is original design guidance informed by general canon knowledge, not an exhaustive verified character/age/location database; exact lore and live narrator compliance still need checking. No campaign data included.
- 12 targeted tests and script compilation passed. No deployment or live AI calls.

## Checkpoint 2.0.0-dev.16 — Restore campaign copies
- Import version-1 campaign JSON into a new ID, never overwrite the original. Validate campaign identity, latest turn, contiguous available history, NPC IDs, rollback snapshots, unsafe object properties, and raster portrait data URLs. Preserve existing shared portraits. Local single-write restore and staged Drive single-batch restore, no legacy/Supabase restore.
- Restore preview and explicit confirmation in home/menu. Compact rollback works in local restore. Restrict portrait rendering to safe raster data URLs. 13 targeted tests passed; browser/backend compile.
- Cloud request limit 1.9M characters client-side, 2M server-side; larger restores still require migration tooling. Local browser quota applies. Imported historical state is trusted user backup, not independently authenticated. Actual cloud/mobile testing not performed. No live migration.

## Checkpoint 2.0.0-dev.15 — Compact cloud undo history
- Protocol-2 stores undo snapshots with an append-only chronicle prefix length/checksum rather than duplicating the full chronicle in every chapter. Reconstruct on undo with the current history; reject altered/truncated prefixes. Legacy full snapshots are still supported. Browser in-memory chapter copies also compact after successful commit; legacy/local persistence continues to receive full snapshots.
- Cloud commit planner guards append-only chronicle prefix, and manual edits cannot rewrite chronicle. This is a corruption checksum, not a cryptographic security feature. Old website builds cannot safely undo new compact cloud records; do not mix backend/client versions.
- 10 targeted tests passed. Repeated six synthetic stress runs: [{"world":"One Piece","turns":100,"maxRecordChars":8732,"totalTurnRecordChars":223580,"promptChars":19702},{"world":"Naruto","turns":100,"maxRecordChars":8741,"totalTurnRecordChars":224505,"promptChars":19753},{"world":"Fairy Tail","turns":100,"maxRecordChars":8741,"totalTurnRecordChars":224861,"promptChars":19705},{"world":"Hunter x Hunter","turns":100,"maxRecordChars":8760,"totalTurnRecordChars":226732,"promptChars":19637},{"world":"Bleach","turns":100,"maxRecordChars":8736,"totalTurnRecordChars":223938,"promptChars":19684},{"world":"One Piece","turns":1000,"maxRecordChars":77199,"totalTurnRecordChars":2726538,"promptChars":19930}]. Real Google service, actual AI and Safari remain unverified. NPC snapshots and all-history reads still scale with campaign size; further archival and backup restore remain.

## Checkpoint 2.0.0-dev.14 — Synthetic campaign stress
- Ran actual browser engine transitions, Drive commit planner, row serialization/readback, historical recall, prompt assembly and undo planning through five 100-turn campaigns and one 1,000-turn campaign (1,500 total chapters including openings). All six cases passed with synthetic patches; no external model or Google API called.
- Measured storage: [{"world":"One Piece","turns":100,"maxRecordChars":10840,"totalTurnRecordChars":577750,"promptChars":19702},{"world":"Naruto","turns":100,"maxRecordChars":10865,"totalTurnRecordChars":578675,"promptChars":19753},{"world":"Fairy Tail","turns":100,"maxRecordChars":10866,"totalTurnRecordChars":579031,"promptChars":19705},{"world":"Hunter x Hunter","turns":100,"maxRecordChars":10860,"totalTurnRecordChars":580902,"promptChars":19637},{"world":"Bleach","turns":100,"maxRecordChars":10857,"totalTurnRecordChars":578108,"promptChars":19684},{"world":"One Piece","turns":1000,"maxRecordChars":87050,"totalTurnRecordChars":40406874,"promptChars":19930}]. Full snapshots increase total storage quadratically; this is not proof of 1,000 realistic full-prose turns fitting within Google Sheets, Apps Script quotas or mobile browser memory. Production-scale archival/backup migration and live testing remain required.
- No deployment or live campaign changes. Source remains on development branch.

## Checkpoint 2.0.0-dev.13 — Mobile navigation and reading
- Responsive touch targets, iOS input zoom avoidance, resource HUD, reduced motion, visible keyboard focus, modal title accessibility. Added searchable character directory with party/scene/living filters.
- Story feed renders at most 24 committed chapters at once, with older/newer/latest navigation and archive jump into the correct historical window. Full history remains in state and exports; no truncation of persisted chapters.
- 10 pure navigation/filter tests passed and script compiles. Actual browser layout, scrolling and iPhone interaction not verified. No deployment; retain existing live site and campaigns.

## Checkpoint 2.0.0-dev.12 — Universe progression and canon continuity
- Seven setting-specific progression track sets plus custom fallback. Practice XP capped per in-game day; advancement requires explicit demonstrated milestone. No automatic lore power, bloodline or rank unlocks. These are game-design tracks, not comprehensive researched canon rulebooks.
- Added explicit origin, starting strength, optional exact level, continuity and era in character creation, persisted and injected in narrator context. Numeric age estimate increments each 365 campaign days (not exact birthdays).
- Canon timeline records planned anchors, occurred/diverged/averted resolution with cause/outcome, preserves prior baseline and final status. No invented hardcoded dates; optional day scheduling. World tray displays ledger. Opening state now also applies optional progression/techniques/canon data and filters invalid present IDs.
- 13 targeted synthetic tests passed and scripts compile. No production changes, no AI playthrough or real browser verification.

## Checkpoint 2.0.0-dev.11 — Scheduled NPC activity and directed relationships
- Added optional training/rest routines for future in-game days, maximum 30 days per plan. Advance only on committed day changes, process each day once, skip party/present/explicitly updated/dead/captured NPCs; no teleportation, real-time tasks or forced narrative outcomes. Rest restores health but does not erase injuries or change status. NPC routine records are included in snapshots/commits and profile UI.
- Directed NPC-to-NPC relationships with bounded changes, evidence reason and source. Scene updates require both in the prior/current scene; off-screen updates require explicit activity and matching location for both. No automatic reciprocal changes or knowledge transfer. Limited to 200 links per NPC and 12 recent links in prompt.
- Reserved form ID off blocked; form activation button checks next-turn expiry; prevents acquiring and recovering the same injury in one patch. Both validators updated. 16 targeted synthetic tests and both scripts compile.
- This is limited deterministic routine simulation, not independent AI agents; travel, factions, universe-specific progression, mobile overhaul, actual AI play and live backend verification remain.

## Checkpoint 2.0.0-dev.10 — Learned technique mastery, injuries and forms
- Optional persistent learned technique definitions with immutable resource costs, bounded bonuses, earned mastery and daily XP cap. Tactical selection uses learned technique, stamina/energy costs and mastery; ordinary narrative combat remains available.
- Structured protagonist injuries persist across turns, penalize tactical performance and require explicit recovery at/after earliest recovery day (or explicit treatment if no day). Tactical knockout no longer automatically sets NPC dead.
- Explicit FORM actions enable or revert learned transformations, enforce resource costs, prevent stacking, and expire by committed turn. Form effects apply to subsequent tactical checks. Narration may still conflict; no live AI verification.
- Ability tray, tactical modal and character profile expose new data. Both validators updated. 15 synthetic regression tests and script compilation passed. No production data or deployment changes.
- Remaining: full autonomous schedules, inter-NPC ties, mobile overhaul, real provider playthroughs and Apps Script deployment verification.

## Checkpoint 2.0.0-dev.9 — Optional tactical combat
- Added optional strike/guard/evade single-exchange resolution from stable campaign-local combat ratings, current HP/stamina, enemy health and d20. Strong power differences outweigh luck. Engine enforces PC health/stamina and target health changes before committing; the narrator receives the resolved exchange in its prompt. Freeform narrative combat remains available.
- Optional protagonist combat ratings are calibrated once from a valid patch; no silent estimates or resets for existing campaigns. Added tactical preparation modal and chapter result card. Initial rating calibration is model-dependent; expanded technique costs, growth, status effects, multi-opponent rounds and prose consistency testing remain outstanding.
- 11 targeted tests passed, both scripts compile. No actual AI calls, browser/device verification or live data changes. Supabase optional metadata persistence still unsupported.

## Checkpoint 2.0.0-dev.8 — Persistent NPC intelligence
- Optional NPC intelligence records: personality, ambitions, fears, independent activity and location, bounded trust/respect/affection/rivalry/suspicion deltas, independent skill training with daily caps, stable initial combat ratings. No changes to legacy NPCs unless a valid update arrives.
- Structured NPC knowledge ledger with explicit fact IDs and provenance: scene witness, documented own activity, or transfer from a present NPC with a matching prior fact. Duplicates and unsupported transfers rejected; generic legacy prose memories still depend on the narrator. No external AI call or background execution.
- Relevant intelligence injected into the narrator prompt; NPC profile UI displays social values, training and recorded knowledge. Both browser and staged backend validators accept and validate optional extensions.
- 12 targeted tests on extracted engine, browser/backend syntax passed. No real AI gameplay or migration. Combat ratings are initial profile data only, not a combat resolver. Existing Supabase adapter does not yet persist these optional fields; Drive/local are primary.

## Checkpoint 2.0.0-dev.7 — Consistent load and integrated regression
- Added protocol-2 getBundle and browser adapter negotiation; a single locked read loads campaign, NPCs, turns and portraits coherently rather than four independent remote calls. Legacy loads retain original behavior.
- 10 end-to-end tests ran the committed candidate's actual client and Apps Script request handler against in-memory simulated Google services: auth, opening, injected batch failure, exact retry, manual state edit, memory pins, prose edits, portraits, undo and scoped delete. Real Google API behavior, quota, CORS, mobile browser and AI responses remain unverified. No real campaign data used.
- All 76 earlier regression cases passed together before this checkpoint; new integration suite passed. Browser/backend syntax checks passed.
- No production deploy. Next integration gate is a disposable Apps Script spreadsheet deployment; this session has no direct Apps Script project/deployment connector. Remaining gameplay work includes richer autonomous world simulation, combat and universe rulebooks, UI overhaul and long-campaign live tests.

## Checkpoint 2.0.0-dev.6 — Staged manual edits and safer preferences
- Staged Drive API now handles campaign edits, NPC memory pinning, latest chapter prose edits, validated image data URLs, and confirmed campaign deletion with snapshot comparisons and single-batch writes. Browser adapter caches loaded state for comparisons; legacy compatibility remains. Real backend and CORS tests still required.
- Removed unsafe configured-HTML export and legacy seed-overwrite button from development UI. Preferences export uses a non-secret allowlist; API credentials still stored in browser settings until a separate secure gateway is implemented. Enabled user zoom for accessibility.
- 10 new mutation/security pure tests passed; browser/backend syntax passed. Previous full committed regression run passed 66/66 tests. No production deploy or campaign change. Existing source history remains public; no new user data or credentials added.

## Checkpoint 2.0.0-dev.5 — Storage and rollback
- Staged Drive protocol now splits large JSON rows across up to 23 cells (D:Z) with a manifest and integrity length check; legacy small rows readable, legacy backends cannot read chunk manifests. 26-column sheet required. Guarded ~1M-character row ceiling remains.
- Atomic undo on new Drive protocol and local mode restores campaign and touched NPC checkpoints, removes the last chapter in one batch/local write, checks stale campaign/NPC state and recognizes duplicate retries. Legacy Drive and Supabase undo are blocked rather than perform unsafe partial writes in this candidate.
- Added explicit absolute due-day input for manually created world clocks. 11 storage/undo tests passed, browser/backend syntax passed. Existing protocol oversize fixture adjusted to new limit; full suite rerun pending.
- No cloud deployment or migration. Staged backend still lacks direct mutation endpoints/mirrors and real Apps Script/Safari tests.

## Checkpoint 2.0.0-dev.4 — World and mechanics foundation
- Fixed automatic false scene presence: explicit end-of-scene roster, no name-based joining, off-screen updates do not imply presence, and broadcast memories require explicit witnesses who were in the prior or current scene. No backfill of historical false memories.
- Relationship changes are recorded in committed turn events and displayed in NPC relationship history. Scheduled world clocks use absolute dueDay and campaign time, signal due once, and await narrative resolution. Legacy quests without due dates retain behavior.
- Added Bleach, Dragon Ball and Star Wars starting rule presets; expanded narrator rules for off-screen action, power scaling and earned progression. These are rule prompts, not comprehensive canon databases or autonomous simulation.
- Stat delta display reflects actual clamped changes; inventory consumption cannot exceed ownership. 14 targeted engine tests passed; browser/backend syntax passed. Live browser/model/remote testing and other gameplay systems remain outstanding.

## Checkpoint 2.0.0-dev.3 — Reconciliation and episodic memory
- Reconciled upstream main 701e0afeea53f9d54527577c28c9570ba49e9a38: retained iPhone metadata, replaced basic recall with ranked whole-token recall across older chapters (bounded context, matching excerpts, turn IDs); did not adopt upstream blind sequential retries or re-extraction of committed chapters because they bypass transactional integrity. This is a deliberate conflict resolution; existing historical parse errors require a separate repair flow.
- Added per-NPC query-sensitive older memory recall with first/recent/core memories and bounded prompt selection. Original stored memories remain unmodified. Narrator receives explicit fog-of-war boundaries for historical excerpts; model compliance still needs tests.
- Added searchable in-app archive for chapters and NPC memories, direct jump to chapter, and campaign-only JSON backup (no settings/credentials exported by design). Restore/import not yet implemented.
- 15 targeted memory tests passed on actual extracted functions, including synthetic 1,000-turn recall. Main browser script syntax passed. No browser render, model response, remote integration or live campaign tests performed.
- Original main untouched; merge commit records both histories. No public release or deployment. Still need full backend mutation/archival, owner-only access plan, mobile verification, universe packs, living world and combat progression.

## Checkpoint 2.0.0-dev.2 — Drive staging
- Added isolated Apps Script candidate for one batchUpdate per normal/opening commit, with required POST secret, script lock, retry fingerprint, stale campaign/NPC snapshot and cell guards. Website negotiates protocol; legacy remote saves still sequential.
- Removed Drive secrets from GET URLs, used commit adapter for openings, disabled destructive background NPC-memory condensation pending archival.
- 12 pure protocol tests and browser script syntax check passed. Live Apps Script, CORS, Safari, data compatibility and browser behavior unverified. New backend supports read/open/commit only; undo, manual edits, deletion, portrait writes and projections not implemented. No production deployment or live data changes.
- See backend/README.md for disposable staging setup. Next: integration tests and full mutation support, secure provider gateway, memory and mobile UI.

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
4. Website-only provider-neutral narration and validated state patches; safe exports and portable backups. No ChatGPT integration.
5. Searchable immutable NPC event history, canon/fog-of-war tests, deterministic progression and world-clock subsystem.
6. Mobile UI redesign, accessibility, installable application and universal universe packs.

## Release gate
No public release. Never merge or deploy a personal-use build without verified source, tests, disposable save integrity checks, an agreed access/privacy approach and owner approval of migration/deployment. Record commit IDs and evidence after each checkpoint.
