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