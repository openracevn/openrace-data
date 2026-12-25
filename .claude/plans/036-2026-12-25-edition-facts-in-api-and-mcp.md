# 036: Winners, records, limits, prizes and weather in the API and MCP answers

Written: 2026-12-25. Status: Done 2026-12-25 (the owner asked for it the same day: "do the next thing with API and MCP")
Depends on: 034, 035 (both done)

## Goal

Plan 034 stored winners, finishers, course records, time limits, prizes and race-day weather, but the API passed them on only inside `sources[].extracted`. Make them fields of their own, so an assistant can answer "who won, in what time", "what is the record", "how many finished", "what does the winner get" and "what was the weather".

## Roadmap fit

Serves the four questions already in the roadmap's table (Planned, plan 034). Scope confirmed in the change log of 2026-12-25: winners and record holders only, no other runner. No search by a person's name: OpenRace is about races, not people. Free tiers only.

## Design

- **openrace-api:** a table `race_facts` (`race_id`, `facts` JSON), one row per race that has any. Not columns on `races`: a race may have 50 columns at most (47 used), and the lists read every column of every matching race within 10 ms of CPU.
- `GET /races/{id}` and `/races/by-slug/{slug}`: `winners`, `turnout`, `courseRecords`, `cutoffs`, `prizes`, `weather`. Each is null when nothing is on record, never an empty list or 0. Every entry keeps its `sourceUrl`, and its `quote` when there is one.
- `GET /series/{id}`: each edition gets `winners`, `courseRecords` and `turnout`.
- Lists (`/races`, `/races/search`) don't change.
- Sync writes the row with the race. **Backfill:** one SQL file from the data checkout at the synced commit, about 473 row writes. A full resync would cost tens of thousands of the 100,000 a day.
- **openrace-mcp:** `get_race` passes the fields through; `get_series` gives each edition's winners in short form with the source links; descriptions, `about` notes, README and evals say what they mean.
- **Not in this plan:** the website, and filters such as "races with prize money".

## Decision rules

| Situation | Do this |
| --- | --- |
| A file fails the new contract | Fix the contract, not the data, if the data repo's own schema accepts it |
| The daily write limit is hit | Stop, go on after 07:00 Vietnam time |
| A deploy fails | Revert that repo's commit, record it. The new table can stay: nothing else reads it |

## Run log

- [x] 1 API: `e06459a`
- [x] 2 Migration 0015 applied, 473 rows loaded (473 row writes), deployed. The commit and deploy went out with one failing test: it checked `/doc`, a route this API no longer has. The test was wrong, not the code; removed in `c76c259`.
- [x] 3 MCP: `9a8c179`, deployed by its workflow
- [x] 4 Live check: all 473 rows equal the data files (1,539 winners, 438 with weather)
- [x] 5 Docs

Known: the same facts still also appear inside `sources[].extracted` on `get_race`, as what each source said.

Left for the owner: showing these facts on the website (openrace-site), its own plan.
