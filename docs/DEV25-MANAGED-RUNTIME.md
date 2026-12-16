# DEV25 — Managed Chronicle Runtime
## Deployment
- Existing personal-preview alias: https://chronicle-rpg-personal-preview.vercel.app
- Verified READY deployment: dpl_2pv14gHriJSF5nCQjBvMmXBTfwbM
- Runtime source commit: 3738e87e8a9712aa00087664dcc063789f2ae99c
- Dedicated Neon project: cold-flower-41203778; branch br-round-sky-bfsjpez4; database chronicle.
- Restricted runtime role: chronicle_runtime. Database URL is a sensitive server-side Vercel environment variable, never browser configuration.
- Authentication: existing Vercel Authentication for all deployments; managed POST additionally requires exact same-origin and client marker. Do not disable deployment protection. Do not use public share links for gameplay.
- Browser storageMode=gdrive is mapped to managed same-origin /api/chronicle on this specific hosting project. Legacy credentials remain local, are not sent to the new server, and are not required for the managed connection.
- The source spreadsheet is preserved unchanged. It is no longer authoritative for this deployment. Do not use an older deployment or stale browser tab to write to the legacy service. Legacy Apps Script is not modified or deleted.

## Migration verification
All source payloads and timestamps were compared byte-for-byte to the target. Original JSON text is preserved rather than reserialized as JSONB, maintaining historical checksum order. The migration manifest is stored in chronicle_store.migration_manifest and is not writable by the runtime role.

| Table | Records | Source digest (ordered MD5) |
|---|---:|---|
| App_Campaigns | 2 | a527bdf3594b6f53ffab55cc5a403d0f |
| App_Characters | 39 | a51e78a89d42f3bc451877e3d6f83d85 |
| App_Portraits | 12 | 9793478733dfcf358a0fd63daa5c61ed |
| App_Turns | 195 | e71584acdcb72b829f8bddcedc43f9c8 |

Kairo: chapter 62, HP 298, cash 14,115,425. Akuma: chapter 133, HP 50,400, cash 4,726,000. 193 non-opening rollback snapshots validated. Both campaign histories are contiguous.

## Acceptance
The actual Node dispatcher was run against the restricted Neon role inside a single rolled-back database transaction. 24 checks passed, including complete paginated loads, original payloads, all undo snapshots, commit, duplicate retry, stale token rejection, undo, restoration readback, Arlong duplicate cash rejection, and the canonical captain guard. The deployed GET health endpoint returned HTTP 200 with managed-neon-dev25 and databaseReady=true. Unauthenticated HTTP requests to preview and stable alias returned 302 (Vercel protection). Browser end-to-end live narration was not run.

## Future deployments — no Apps Script
1. Make changes on an isolated GitHub development branch. Keep managed backend and browser validation compatible. New schema changes are tested in a dedicated Neon acceptance branch.
2. Run the managed acceptance suite against a disposable acceptance database where possible. The script requires an explicit opt-in and rolls back its entire transaction; no real gameplay.
3. Create a Vercel preview deployment from the reviewed index.html, api/chronicle.js, lib/chronicle-engine.js, package.json, and vercel.json. Use the same private project and verify the environment is correct. Do not embed credentials or source campaign records.
4. Verify readiness, health, authentication, and save/undo behavior. Assign the existing stable alias to the tested deployment only after acceptance. Verify alias and checkpoint again.
5. For a code-only rollback, deploy a version that still uses the managed Neon API. Never point a played campaign back to a stale spreadsheet as a routine rollback; reconcile any divergence explicitly.

## Scope boundary
DEV25 removes manual Google Apps Script deployment from the live game and installs DEV24's server-side world/cash validation. It does not claim to have implemented a comprehensive universal canon database, autonomous historical economy, freeform combat simulation, or autonomous world progression. All future systems can now use the centrally deployed runtime.
