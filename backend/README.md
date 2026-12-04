# Google Drive protocol 2 — STAGING ONLY

GitHub Pages website; no Vercel or ChatGPT connector. Do not deploy against the live workbook.

1. Create a disposable workbook with App_Campaigns, App_Characters, App_Turns, App_Portraits; each has row 1: key, json, updated_at.
2. Separate Apps Script project: Code.gs, Advanced Sheets v4 service (manifest supplied).
3. Set script properties CHRONICLE_SPREADSHEET_ID to disposable workbook ID and CHRONICLE_SECRET to a unique random secret of at least 32 characters. Never commit secrets.
4. Deploy as web app executing as owner, narrowest access compatible with test. All requests POST with required secret; this is single-owner authentication, not multi-user OAuth.
5. Use separate browser profile/origin for development; configure staging URL and secret. Verify new campaign, turns, duplicate retries, stale snapshots, interrupted requests, reload and actual rows in Sheets.

Protocol: ping, listCampaigns, getCampaign, listNpcs, listTurns, listPortraits, commitTurn. One batchUpdate for normal/opening commits, under script lock. Exact retry fingerprint. Old deployments remain sequential. No fallback after atomic error.

Limits: undo, deletion, manual edits, portrait writes, projections/journal and migration not implemented in protocol 2; explicitly rejected. Direct sheet edits/other scripts bypass lock. Client-calculated state is not server-authoritative. 49,000-character cell guard requires future archival. Real Apps Script, CORS, Safari and existing data not tested. No deployment, migration or AI key gateway yet. Run node tests/drive-protocol.cjs and node tests/foundation.cjs.
