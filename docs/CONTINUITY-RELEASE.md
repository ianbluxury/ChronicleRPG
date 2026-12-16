# Continuity and growth — dev24 release candidate, knowledge regression addendum

## Verified implementation
- Strict continuity is opt-in and is enforced on browser draft validation and backend commit.
- `knownDenials` is an optional array of literal phrases on each registered fact. A matching quoted line must have exact speaker evidence. If the speaker already knows that fact through owner audience or prior verified communication, reject the draft. Uninformed actors may still have the mistaken belief.
- Old policies with no denial rules retain the original normalized shape. Both commit and settings require the backend ping capability `knowledgeRegressionGuard:true` when denial rules are enabled.
- Regression tests cover known actors, missing attribution, unaware actors, verified communication, and legitimate recollection of former misinformation.
- This is a deterministic literal-phrase guard, not a universal semantic contradiction detector. It requires curated fact registration and cannot guarantee a model's claim of speaker attribution or identify all paraphrases. Do not claim comprehensive autonomous epistemic simulation.

## Example owner configuration
Use settings on a disposable copy first; never enable on a live save before matching frontend/backend and acceptance.

```json
{
  "enabled": true,
  "facts": [
    {
      "id": "planet-destruction",
      "text": "Frieza destroyed Planet Vegeta. Vegeta and Raditz already explicitly acknowledged this before the current conversation.",
      "audience": ["pc", "vegeta", "raditz"],
      "mentions": ["Frieza destroyed Planet Vegeta", "blew my planet to gravel"],
      "forbidden": [],
      "knownDenials": [
        "my whole life i've been told a rock fell out of the sky",
        "i thought it was a meteor",
        "if you're not, then everything i have done since i was a boy has been done in the house of my father's murderer"
      ]
    }
  ]
}
```

Audience is a starting example, not a complete migration: audit witnessed disclosures and merge with other owner facts; do not grant uninformed characters knowledge. Historical recollections that explicitly acknowledge present knowledge remain valid; configure narrow denial phrases rather than the word "meteor". A lying character or nuanced belief change may require owner review and an appropriately refined policy.

## Deployment gates
1. Preserve the existing workbook and app deployment; use an isolated disposable workbook and matching frontend/backend from a single commit. See backend/README.md. No secrets in GitHub.
2. Deploy Apps Script with Advanced Sheets v4, script properties and the owner-only secret. Verify ping advertises protocol 2, atomicCommit, atomicUndo, continuityGuard, knowledgeRegressionGuard and powerGrowth.
3. Run synthetic and actual deployed acceptance: existing knowledge preserved; unauthorized disclosure rejected; attempted renewed ignorance blocked; legitimate disclosure accepted; interrupted/retried commit, repair, reload and undo; deterministic growth and mobile UI. No real provider or Apps Script acceptance is established by local tests alone.
4. Back up and copy the active campaign before migrating. Reconcile contradictions in the latest chapter using owner-authorized correction or undo; never silently rewrite prior chapters. Register existing facts with explicit actor audiences and reviewed denial phrases.
5. For existing manual growth history, seed from the verified current effective hours and baseline at migration time, not from an old example. For Akuma the last verified anchor is baseline 5,000,000, referenceGravity 10, maximumGravity 1000, H=14, base 6,182,000, Great Ape 61,820,000, credited turn 127. If further training occurred, reconcile first. Activate only once.
6. Verify unchanged unrelated state and exact rollback on the disposable copy before promoting a matching frontend/backend. Existing live gameplay remains unchanged until deployment and explicit migration.

Remaining architectural limitations: model-supplied prose and evidence are not independently semantic-verified; universal automatic fact extraction, belief revision, autonomous world simulation and live-save migration remain future work.

## Epistemic audit expansion (opt-in, development only)

Set "epistemicAudit": true on an enabled continuity policy. The matched backend must advertise "epistemicAudit": true in ping before settings or commits. Existing policies keep their original shape and behavior.

Example owner fact fields (in addition to existing text, audience, mentions, forbidden and knownDenials):

```json
{
  "epistemicAudit": true,
  "facts": [
    {
      "id": "planet-destruction",
      "text": "Frieza destroyed Planet Vegeta.",
      "audience": [
        "pc",
        "vegeta",
        "raditz"
      ],
      "mentions": [
        "Frieza destroyed Planet Vegeta"
      ],
      "forbidden": [],
      "denialPatterns": [
        [
          [
            "always",
            "all my life",
            "still believe",
            "never knew",
            "only knew"
          ],
          [
            "meteor",
            "asteroid",
            "space rock",
            "celestial object"
          ]
        ],
        [
          [
            "frieza"
          ],
          [
            "did not",
            "didn't",
            "never"
          ],
          [
            "destroy",
            "destroyed",
            "kill"
          ]
        ]
      ],
      "affirmationPatterns": [
        [
          [
            "frieza"
          ],
          [
            "destroyed",
            "annihilated",
            "obliterated"
          ],
          [
            "planet vegeta",
            "our world",
            "homeworld"
          ]
        ]
      ]
    }
  ]
}
```

Each pattern matches ALL groups, each group matches ANY of its literal token-bounded phrases. Patterns are not regexes or a semantic oracle. Narrow them to the relevant proposition; ambiguous mixtures of past misconceptions and present knowledge may require repair or owner review. Keep the original denial phrases as additional safeguards.

Every quoted line requires ordered speech evidence with zero-based quoteIndex and claims (empty for unrelated dialogue); non-dialogue knowledge/mental assertions require thoughts evidence with actorId, excerpt and claims. A claim names a factId and stance: knows, denies, ignorant, recalls, or questions. Known actors cannot deny or claim ignorance. Unknown actors cannot claim knowledge or recollection without prior verified acquisition. Compositional denial checks run independently of the reported claims. Explicitly review indirect speech, lies, sarcasm, ambiguous paraphrases, and any omitted claims; self-reported evidence is not independent semantic verification.

Previously verified actor knowledge is added to the canonical fact lookup and the relevant actor views without recency truncation. New directly observed propositions must have a stable ID and exact canonical text in non-dialogue evidence. Do not turn hearsay into verified knowledge; use subjective memory for unverified reports. Reuse IDs; conflicting canonical text fails closed for owner reconciliation. Verified grants are persisted through existing turn/undo machinery; the backend rejects a commit omitting a validated grant. No new sheet schema is introduced. Existing verified entries are not independently audited against old prose; reconcile historical records on a copy before enabling. The narrator still proposes extraction and claims; the validator cannot prove that every proposition was extracted, that evidence establishes real-world truth, or that attribution is semantically correct. There is no guarantee against every possible paraphrase.

Do not activate on Akuma's live save or promote to main until the matching Apps Script build, disposable migration, replay/correction of chapter 133, actual provider and deployed acceptance, and rollback gates above are satisfied. No live deployment is performed by this source change.

Acquisition hardening: an existing learned proposition can reach a new actor only through exact direct non-dialogue evidence or authorized communication containing the proposition's marker. Positive private markers are fail-closed for unaware speakers regardless of their reported stance. Time-qualify mutable observations; e.g. a gate was locked at a particular time, not permanently locked. This audit does not implement a belief revision or mutable-world-state engine.

## Independent narrative verification (experimental, opt-in)
Set independentVerification:true alongside enabled:true and epistemicAudit:true. Optional verificationModel selects a model ID on the already configured provider; by default the review uses a separate request to the narrator's provider/model. Bridge mode cannot be used. A second model is recommended for diversity, but no additional provider credentials are introduced. The same configured provider receives the draft, player action, actor roster and canonical facts, including private campaign knowledge for review. The reviewer does not receive narrator claim annotations or state patch. It must independently cover every paragraph, attribute dialogue, extract claims and acquisitions, and report contradictions. Compare independently extracted claims/acquisitions with the narrator patch and revalidate against stored facts. Malformed/failed review never commits. One automatic repair then a fresh review, or stop with the original move available for manual review; provider errors stop immediately. Manually edited drafts must receive a fresh review. Verified committed chapters require undo/replay rather than prose-only changes. Pending failed saves reuse the reviewed transaction; server checks receipt against exact draft fingerprint and previous revision.

The browser stores an unsigned review report and deterministic non-cryptographic draft fingerprint in the turn events. Backend validates the report, digest, revision and claims but cannot attest that a real independent provider generated the report; an untrusted client could forge it. The independent request is not a guaranteed semantic oracle, can omit claims, can false-positive, and may disagree about canonical wording. The additional requests cost provider quota and time. Review output repeats paragraphs for coverage; long chapters may hit model limits and fail closed. No live deployment/provider calls, migration, or live campaign corrections by this source change. Test on a disposable copy with actual provider, matching Apps Script ping independentVerification:true, latency/cost and undo/replay acceptance before activation.

## Belief evolution (opt-in; development)
Enable beliefEvolution:true with enabled:true, epistemicAudit:true, independentVerification:true; backend ping must advertise beliefEvolution:true. No migration of old beliefs is inferred. NPC subjective information is appended to the campaign beliefLedger, and current views are derived per actor. The narrator emits continuityEvidence.beliefEvents (empty when none); independent review extracts the same semantic events independently, and both browser and backend compare and validate them. report records exact attributed communication with shared scene; it does not mean acceptance. attitude explicitly changes a topic to believes, suspects, rejects or uncertain using non-dialogue mental evidence. resolve requires a prior topic, explicit comparison evidence and previously or newly verified knowledge. Resolved topics cannot revert; historical records are not removed. Direct ledger edits, replayed IDs and topic redefinitions are rejected. Existing canonical facts and privacy checks remain in effect; this is not permission for a knowledgeable NPC to lie or a mechanism for arbitrary belief revision. PC beliefs remain player-controlled. No autonomous remote propagation, evidence weighting, public misinformation networks or full lie modeling is implemented. Review is probabilistic and requires actual provider acceptance; exact evidence and comparison constraints can reject legitimate paraphrases. Ledger growth needs future archival; undo uses existing state snapshot. No live migration or deployment.

Additional checks: manual local/Drive settings cannot replace the ledger, opening cannot seed fabricated belief history, backend undo restores the prior state exactly, and later reports do not reopen resolved topics. This is a conservative subjective information layer; genuine reconsideration of resolved topics, deliberate deception, and automatic mapping of conflicting propositions to new verified facts require a later explicitly modeled extension.

## Persistent information propagation (opt-in; development)
Enable informationPropagation:true with beliefEvolution:true, independentVerification:true, epistemicAudit:true, enabled:true. informationChannels is an owner-managed list of up to 64 directional authorized contact/dispatch services: {id,fromId,toId,kind:"local"|"dispatch",fromLocation,toLocation,delayMinutes,factIds:[],reportTopics:[]}. IDs are stable; factIds must be owner-registered facts explicitly authorized for the channel; reportTopics are the sender's existing belief topic IDs. For local contacts endpoints must match. Both actors must be alive, out of the player's scenes/party, and have matching persisted location labels before dispatch. NPCs never transmit unacquired information. Exact clock advance is required; absent/uncertain endpoints defer delivery. Prior queued messages mature before new messages; dispatch time is the beginning of the confirmed interval, due time is determined by configured delay, delivery is recorded at the observed checkpoint. No same-turn cascading relays. A local contact requires both parties available at delivery; dispatch requires recipient availability. Revoked channels or changed authorization cancel pending messages; duplicates are suppressed. Each turn has a 64-event budget. A verified authorized fact delivery grants durable actor knowledge from the persistent informationLedger; a report delivery adds a subjective report to beliefLedger without assigning belief or knowledge. Private fact markers cannot be sent as rumor to unaware actors. No player deliveries or automatic narrative text are produced. The next chapter's actor views reflect delivered knowledge only; private activity is not shown in ordinary chapter events, but the browser/owner workbook and reviewer still have access to authoritative records (not a secure multi-user boundary). Backend recomputes exact ledger and receipt, manual settings cannot rewrite history, existing snapshots restore it on undo. No autonomous relationship-based channel discovery, geography/travel simulation, public/institutional broadcast or intelligence investigation is implied by this implementation; channels and delays are explicitly established by the owner and location labels are not continuously simulated. Existing campaigns unchanged; actual provider and Apps Script acceptance pending.

Additional propagation acceptance covers deterministic multi-hop ordering, actual delivery commit validation, due-time boundaries, deferred unknown locations, and reserved auto-generated belief topic IDs. A dispatch is processed only at a confirmed checkpoint; arrival time is not inferred precisely between checkpoints.

## Release scope: memory continuity only
Settings → Memory continuity → Enhanced memory continuity enables strict continuity, epistemic audit and independent review, retaining existing registered facts and reviewer selection. Optional belief and propagation systems remain off for a standard campaign; a campaign with those already enabled must explicitly choose advanced configuration rather than silently lose features. The default selection keeps current settings. Advanced JSON remains available for evidence-backed historical fact reconciliation. This is not an automatic historical migration. No new simulation mechanics are in scope. One review per valid chapter, at most one repair and re-review; no background AI calls are added. Complete staging acceptance with a matching backend before promoting or migrating Akuma.

Settings hotfix: the loaded storage adapter is retained through a campaign settings edit so its optimistic-concurrency baseline is not discarded. Connection changes do not write stale campaign settings into another database; they require reopening a campaign. A failed edit does not persist the proposed settings. No backend change required.

Routine scene compatibility hotfix: the enhanced memory frontend uses the already-supported implicit scene for redundant, valid same-location/same-roster partial scene excerpts in ordinary dialogue without fact claims or transfers, activities, or advanced simulation. No witness or knowledge is fabricated; genuine scene transitions and sensitive evidence retain all validation. Prompt and repair guidance specify complete coverage of evidence and the existing 1200-character excerpt cap. Backend unchanged. This addresses a reproduced synthetic variant of the Bors scene error, not a verified reconstruction of the user's uncommitted JSON draft.

## Lightweight memory release (supersedes default enhanced preset)
Normal/disabled-strict campaigns automatically use improved historical retrieval (up to eight older episodes, with reserved pinned milestones and recent scene topics across locations), relevant core memories in original wording within an 8,000-character additional budget per actor, and actor-specific registered/verified facts as narrator reference. No new storage schema, extra mandatory evidence, or routine reviewer calls. An exact owner-registered knownDenials phrase in clearly adjacent attributed dialogue by a knowledgeable actor can trigger one repair; repeated failure preserves the original move and does not commit. No broad semantic detection or automatic historic fact migration is claimed. All existing strict controls remain explicitly experimental. No backend change. Existing saves do not need activation if strict is disabled. Private history is narrator context, not proof of character knowledge; this lightweight mode does not provide strict enforcement of fog of war.
