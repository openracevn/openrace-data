# 035: A race type for stair races

Written: 2026-12-25. Status: **Done 2026-12-25** (approved the same day).
Depends on: none
Related: [034-progress.md](034-progress.md) ("Left for the owner"), plan 006 (race type lists are copied by hand in each repo).

## Goal

Races run up a tower's stairs get their own type, `stair_run`, and their course is stored by floors. Then HCMC Skyrun 2025 stops showing as a trail run, and Sedona Skyrun's winners and records can be stored.

## Roadmap fit

Serves path step 1, **trusted data**: a wrong type is a wrong fact. It also serves the roadmap question "How many trail races a year?", which now counts four stair races as trail or city trail. No principle, constraint or non-goal is touched. Free: no paid reads.

## Races it changes

| Race | Type now | Course after |
| --- | --- | --- |
| `sedona-skyrun-2024` | `city_trail` | 42 floors |
| `sedona-skyrun-2025` | `city_trail` | 42 floors |
| `sedona-sky-run-2026` | `city_trail` | 42 floors |
| `hcmc-skyrun-2025` | `trail_run` | 51 floors |

## Owner decisions (2026-12-25)

- Add a stair type, and write this plan first.
- Plan approved, run right away.

## How it is stored

- `RACE_TYPES` gets `stair_run`: a race up the stairs of a building. `city_trail` stays for races through a city's streets, parks and alleys; its description loses the word "stairs".
- A course label may be a number of floors: `42 floors`. `meters` is `null`: the pages state the tower's height (195 m), which is not a running distance.
- Nothing is a parent or component of `stair_run`, so a `trail_run` filter no longer returns these races.
- The schema version stays 3: a new value is a compatible change.

## How to run (end to end, new session)

Start phrase: "run plan 035". It runs every step without asking.

- Work on `main` in each repo, one commit per step, files staged by path. Push each repo when its checks pass.
- Order matters: the API and the MCP server learn the value first, then the data changes.

**Pre-flight, the only place it may stop:** uncommitted changes in a file listed below, or a failing check before any change.

## Steps

1. **openrace-api:** add `stair_run` to `RACE_TYPES` in `src/db/enums.ts` and to the list in `README.md`; test that `?type=stair_run` is accepted and that a course with `meters: null` and the label `42 floors` syncs. `npm run typecheck && npm test`, commit, push, deploy.
2. **openrace-mcp:** add it to the type list in `src/tools/search-races.ts`. Checks, commit, push (its workflow deploys on push; wait for it to pass).
3. **openrace-site:** add the labels in `src/lib/strings.ts` ("Chạy cầu thang" / "Stair race"), and show a floors label as "42 tầng" / "42 floors". `raceKind` puts it under "other". Typecheck, commit, push, deploy.
4. **openrace-data, code:** `scripts/lib/schema.ts` (`RACE_TYPES`, the `city_trail` comment, `isDistance` and `normalizeDistance` keep `/^\d{1,3} floors$/`, `courseMeters` returns `null` for it), the type descriptions in `scripts/lib/extraction.ts`, `npm run schema`, and tests for the label, the metres and a stair race's winners. Also the type lists in the `update-race` skill's reference files.
5. **openrace-data, races:** set `types` and `courses` on the four races, then add Sedona's winners and records from `.agent-read-archive/2026-12-25-p034-04-sedona/work/held-not-storable.json`, with `195m` replaced by `42 floors`. Check each value against its saved page first. `npm run flush`.
6. **Check the live answers:** the API returns the four races for `type=stair_run`, and none of them for `type=trail_run`.
7. Update plan 034's "Left for the owner", the plans index and this file's status.

## Decision rules

| Situation | Do this |
| --- | --- |
| A page gives another floor count | Keep the count of the organizer's page, note the other |
| A held winner doesn't match its saved page | Leave it out, record it |
| A deploy fails | Stop before the data change, revert that repo's commit, record it |
| openrace-web | Leave it: archived |
| Another stair race turns up in the data | Same treatment, list it in the run log |

## Run log

- [x] 1 API: `372abde`, deployed
- [x] 2 MCP: `50cad29`, deployed by its workflow
- [x] 3 Site: `a13f30a`, built by Cloudflare. It shows the four races' new data after its next daily rebuild.
- [x] 4 Data, code: `5974d70`
- [x] 5 Data, races: `8cef827`. Sedona: 5 winners and 3 course records, each matched to its saved page. The 2024 report names its winner in Japanese, so that entry has no quote.
- [x] 6 Live check: `type=stair_run` returns the four races; a search for "skyrun" with `trail_run` or `city_trail` returns none.
- [x] 7 Docs

Left for the owner: the API passes winners and course records on only inside each source's facts, not as fields of their own (all races, not just these).
