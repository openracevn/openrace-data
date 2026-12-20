# 033: What changed, race status, registration windows, freshness on every answer, and a report tool

Written: 2026-12-20. Status: **Built and deployed 2026-12-20** (API migration 0014, API and MCP live). Left: `REPORTS_GITHUB_TOKEN` and the `report` labels (the report route answers 503 until then).
Repos: openrace-data, openrace-api, openrace-mcp (openrace-web only checked, not changed)
Related: plan 003 (schema v3, freshness), plan 005 (MCP), plan 015 (price status), plan 019/030 (update-race, sweep), plan 025 (MCP only), OpenCidian's `suggest_correction` (`opencidian/opencidian-mcp/src/tools/suggest-correction.ts`, `opencidian-api/src/app.ts` corrections route)

## Roadmap fit

Serves path step 2 (**questions people ask**), step 3 (**fresh, and visibly fresh**) and step 5 (**MCP is the product**). It also supports trust principles 2 (freshness shown on every answer), 3 (a cancelled or postponed race is stated, not hidden) and 4 (reports become explicit corrections).

Two tensions, both confirmed by the user on 2026-12-20 and logged in the roadmap change log:

1. **`sold_out`** touches the non-goal "tracking ticket quotas or sold-out tiers". Decision: keep `sold_out` only when a source states it outright (seller page, organizer post). We never count slots, never infer sold out, and never track capacity. `closing_soon` is worked out from the close date, not stored.
2. **The `report` tool** opens public issues on `openracevn/openrace-data`, a repo the roadmap says "we don't point anyone to". Decision: it may be linked from issues that MCP opens. Principle 6 (the user doesn't review) holds because the `update-race` sweep works through open reports; the user doesn't triage them.

New rows in the roadmap's question table (added with this plan): "What's new or changed since <date>?", "Is this race still on, or was it postponed or cancelled?", "When does registration open or close, and what's the next price step?", "This race is wrong or missing: how do I tell OpenRace?"

## What exists today (no work needed beyond exposing it)

- Races have `createdAt` / `updatedAt` in `data/races/*.json` (`scripts/lib/schema.ts:326`) and in D1 (`races.created_at/updated_at`).
- `registrationStatus` exists (`open`, `closing_soon`, `sold_out`, `closed`; `openrace-api/src/db/enums.ts:8`). The data holds 612 closed, 196 open and 1 sold_out.
- Price tiers with their dates (`prices[]`), a source URL per source with `lastCheckedAt`, and per-race freshness (plan 003).
- `search_races` already has `from`/`to`, `distance`, `type`, `province`, `maxPrice` and `sort=date|price|…`. The API filters by `status` (registration, `races.services.ts:156`), but the MCP doesn't pass it through.

## Decisions (settled before approval)

- `data_freshness` = `{ updatedAt, racesAdded7d, racesChanged7d }`: when the last sync finished, and counts from `race_changes` over the last 7 days.
- `closing_soon` = registration open and `registrationCloses` within 7 days of Vietnam's today. Worked out in the API, never stored.
- A `not_open` registration status is added for "registration opens later". It's stored only when a source says so or gives an open date in the future.
- `updatedAt` means **a fact changed**, not "re-checked". Re-checks already show in `sources[].lastCheckedAt` and freshness.
- Reports: labels `report`, plus one of `report:missing_race`, `report:wrong_info`, `report:cancelled`, `report:duplicate`. Duplicate check: an open `report` issue that names the same race id (a `race: <id>` line in the body), or with no id, the same folded name and date. On a match, add a comment to that issue and return its URL with `duplicate_of`.

## Stage A: openrace-data

1. **`updatedAt` only on a fact change.** In `scripts/sync.ts:430` (and `:577`, a slug change counts as a change), keep `prev.updatedAt` when the canonical record (without `sources[].lastCheckedAt`, `flags` order or `confidence` noise) equals the previous one. Add a test: re-syncing an unchanged source keeps `updatedAt`, and changing a price tier moves it.
2. **Race status.** Add to `RaceSchema`: `status: "scheduled" | "postponed" | "cancelled"` (default `scheduled`), `postponedTo: date | null` (a new date if a source gives one), and `statusSource: { url, quote, at } | null` (required when status isn't `scheduled`). Set by hand through `edit set-many` or an override with a reason, never by a recipe guessing. Validate: `postponed`/`cancelled` need `statusSource`.
3. **Registration window.** Add `registrationOpens: date | null` and `registrationCloses: date | null`. Fill them from the first and last `prices[]` tier dates when no source states them (marked as derived in the API, see B2), or from a stated date. Add `not_open` to the enum. Validate: `sold_out` needs a source quote (`sources[].extracted` or an override reason quoting it). `closing_soon` must not be stored (the API works it out).
4. **Series and organizers get `createdAt` / `updatedAt` in the API, not in the files** (changed while building, 2026-12-20). A hand edit to `series.json` can't forget a timestamp this way. At sync, a new row gets `now` and a changed row gets a new `updated_at`. The migration backfills `created_at` from each entity's earliest race `created_at`. See B1.
5. **Sweep picks up reports.** In `.claude/skills/update-race/SKILL.md` sweep mode, add a step: `gh issue list -R openracevn/openrace-data -l report --state open`. Each report becomes a unit like any other target. When the fix lands, close the issue with a comment linking the commit. If nothing can be found, comment what was checked and leave the issue open (memory: dig before rejecting).
6. `npm run validate`, `npm test`, then one commit. All the new fields are optional for the API until stage B ships.

## Stage B: openrace-api

1. **Migration** (next number): `races.status`, `races.postponed_to`, `races.registration_opens`, `races.registration_closes` (42 → 46 columns, under the 50 limit at `sync.services.ts:55`). Also `series.created_at/updated_at`, `organizers.created_at/updated_at`, and a new table `race_changes (id, race_id, slug, name, at, kind, fields_json)`. `kind` is one of `added | changed | postponed | cancelled | removed`.
2. **Sync writes `race_changes`.** Before the upsert, diff each incoming race against its D1 row on a fixed list of watched fields: `name, date, endDate, mainDate, status, postponedTo, registrationStatus, registrationOpens, registrationCloses, prices (as the per-course current/next tier), courses (meters), location province, organizerId, seriesId`. Store `[{ field, from, to }]`, cut to short values (a price list becomes "10K: 450,000 → 550,000"). A new id is `added`, a missing id is `removed`, a status move to postponed or cancelled uses that kind. Keep 400 days. The first sync after the migration writes no changes (baseline), so the history doesn't show all 430 races as added.
3. **Reads.**
   - `GET /changes?since=YYYY-MM-DD&kind=&limit=`: newest first, compact.
   - `/races`: `addedSince`, `updatedSince` (on `created_at`/`updated_at`), `raceStatus` (scheduled/postponed/cancelled; default all, cancelled shown with its status), `status` accepts `not_open` and `closing_soon`, and `sort=added`.
   - Race and series/organizer responses carry the new fields. Each race gets `registration: { status, opens, closes, derived: bool, nextTier: { name, price, until } | null }` and `lastVerified` (the newest `sources[].lastCheckedAt`) with that source's URL.
   - Every response gets `meta.dataFreshness` from `sync_state` plus two counts on `race_changes` (one cached query per sync, not per request).
4. **`POST /v1/reports`**, modelled on OpenCidian's corrections route. Zod input as in C3. It opens an issue on `openracevn/openrace-data` with labels and a fixed body format, and runs the duplicate check above (GitHub search API: `repo:… is:issue is:open label:report "race: <id>"`). Global rate limit of a few per minute (like OpenCidian), and it answers 503 `DISABLED` when `GITHUB_TOKEN` isn't set. The body never includes caller details. Secrets: `GITHUB_TOKEN` (fine-grained, **Issues: read and write on openrace-data only**) and `DATA_REPO`. **Creating the token is the user's step** (asked at build time; the plan doesn't stop on it, the route ships disabled until it's set).
5. Tests from real fixtures, `pnpm typecheck && pnpm test`, deploy, then resync (Main → Run workflow).

## Stage C: openrace-mcp

1. **`search_races`**: add `addedSince`, `updatedSince`, `raceStatus`, `registration` (not_open/open/closing_soon/sold_out/closed) and `sort=added`. `distance` stays in km as today. Compact rows add `status` only when it isn't `scheduled`, and `registration: { status, closes }`.
2. **`get_race`**: full `registration` block (status, opens, closes, price tiers with deadlines, next tier), `status`/`postponedTo`/`statusSource`, `createdAt`/`updatedAt`, `lastVerified` + source URL. `get_series` / `get_organizer` add `createdAt`/`updatedAt`.
3. **New tools:**
   - `recent_changes(since, kind?, limit?)`: races added, changed, postponed, cancelled or removed since a date, each with what changed (`field: from → to`). Default limit 30; links `get_race` for detail.
   - `report(type, raceId?, raceName, date?, place?, field?, correctValue?, sourceUrl, note?)`: public, `readOnlyHint: false`, `openWorldHint: true`. Description says to use it only when the user asks or agrees, with a source rather than a guess, and that the issue is public, so no personal details. It returns `{ url, number, duplicate_of? }`.
   - `about`: what OpenRace is, every tool, every field (including the ones above, with what null means), `data_freshness`, the license and how corrections work. Its text comes from the same place as `/llms.txt` (`src/lib/about.ts`), so they can't drift apart.
4. **`data_freshness` in every tool's answer**: added once in `src/lib/tool-helpers.ts` from the API's `meta.dataFreshness`. Three short keys, nothing per race.
5. Update `mcp.config.ts` (tool list, server instructions: "recent_changes for what's new; report to send a correction"), the README tool table and `evals/questions.md` (one question per new row in the roadmap table). Then `pnpm typecheck && pnpm test`, `pnpm eval` against `wrangler dev`, and deploy.

## Stage D: check and close

- openrace-web still builds against the new API (the fields are additive). No web changes in this plan.
- `npm run e2e` from openrace-data. Then call each new tool once against a local `wrangler dev` (never the deployed URL from a local client). Send one `report` to a test issue and close it.
- Update `status.md`, this plan's status, the plans index and the roadmap question rows' Status column.

## Order and rollback

A → B (migration, deploy, resync) → C. Every new field is nullable, so a stage can ship and wait. Rollback = redeploy the previous Worker version. The migration only adds columns and a table.

## Cost

No Firecrawl, no LLM API, nothing new scheduled. GitHub API: one search and one issue per report, under the rate limit.

## Build log (2026-12-20)

- Stage A: data commit `15e85e5`. `updatedAt` already mostly moved only on a fact change; it now stays put on flag-, confidence- or override-only rewrites as well.
- Stage B: openrace-api `7ff805a`, D1 migration 0014 applied, deployed. Series and organizer dates come from the earliest race; organizers backfilled from co-organized races too. 39 organizers with no race have `created_at` null (unknown).
- Stage C: openrace-mcp `904510b`, deployed. `data_freshness` comes from `GET /freshness` (cached 60 s in the MCP), not from every API response. The next price step comes from the existing `priceAt.next`, not a new `nextTier`. `report` answers carry no `data_freshness`.
- Checked live through the claude.ai connector: `get_race` returns `status`, `registration`, `lastVerified` and `data_freshness`. The history starts empty at deploy (a baseline, not 441 "added" races).
- Follow-up: lamdong-trail-2026 set to closed (data `3e02955`). openrace-api now reports `registration.status` closed for any race whose last day has passed (31 finished races carried open/not_open from pre-race reads); the stored `registrationStatus` keeps the source's word.
