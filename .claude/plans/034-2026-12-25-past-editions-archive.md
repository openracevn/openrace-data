# 034: Fill the past-race archive, batch by batch

Status: **approved 2026-12-25, not started.** Nothing is read, staged or committed until the owner says to start.

- **"run plan 034"** the first time does batch 1 only, then stops for a review with the owner.
- After the review, **"run plan 034"** runs batches 2 to 17 one after another, for hours if it can, until every batch is done or a stop rule applies. The same words carry on after a stop.

## Roadmap fit

Serves path step 1, **trusted data**, and path step 4, **stats from the data**, which needs the backfill. It answers three questions in the roadmap's table: how many times a race has been held, how big it is, and (later) how many trail races a year and of which distances.

- **Principle 1 (every fact traces to a source):** each value is stored with the page it came from. A value with no page stays `null`.
- **Principle 3 (honest about uncertainty):** sources that disagree become a flag, not a silent pick.
- **Constraints:** free (the weather service's terms are checked first). Claude's own search and page reads through the `update-race` skill; no Firecrawl, no LLM API, nothing scheduled.
- **Tension, resolved:** winners, finishing times and finisher counts were non-goals. The owner confirmed on 2026-12-25 that OpenRace should collect as much about a race as it can; the roadmap's non-goals, question table and change log are updated with this plan.

## Why

Old results don't change, so a past edition filled once needs little upkeep. `npm run gaps` on 2026-12-25, with 430 races on record, 400 of them past:

| Gap | Now |
| --- | --- |
| Past races with no participant count | 312 of 400 |
| Races with no courses | 249 of 430 (248 of them past) |
| Races in a series with no edition number | 123 of 244 |
| Editions known to exist but not on record | 148 of 392 |
| Past races with no prices (some may have been free) | 295 of 400 |

**The 148 overstates the work.** 58 of them are one series, Tiền Phong Marathon, whose 67th edition is on record next to 9 races. Its early editions predate the web and probably can't be sourced, so nobody searches for them one by one: the series gets one look for a published list of past editions, and the rest is logged as a dead end.

## The batches

The run covers all 78 series and the 178 past races that belong to no series. Upcoming races stay with the daily schedules.

| Batches | What | Order |
| --- | --- | --- |
| 1 | The 10 series below | Tests the method on a mix of road and trail, big and small organizers |
| 2 to 8 | The other 68 series, 10 at a time (8 in the last) | Most gaps first |
| 9 to 17 | The 178 past races in no series, 20 at a time (18 in the last) | Newest first, while their pages are still online |

A race that turns out to belong to a series is moved to it. Races found on the way join the current batch if they are in its series, else the last batch. Races already searched for a participant count (`.claude/docs/participants-backfill-log.md`) are not searched for it again, only for the other facts.

**Batch 1.** "Missing editions" is the highest edition number known, less the races on record. The last two columns count past races only.

| Series | On record | Missing editions | No participants | No courses |
| --- | --- | --- | --- | --- |
| `vpbank-hanoi-international-marathon` | 4 | 3 | 2 | 0 |
| `danang-international-marathon` | 11 | 3 | 2 | 0 |
| `trang-an-marathon` | 3 | 3 | 3 | 2 |
| `vnexpress-marathon-ha-noi` | 1 | 5 | 1 | 0 |
| `ultra-trail-cao-bang` | 2 | 3 | 2 | 1 |
| `giai-marathon-ca-mau-cup-petrovietnam` | 2 | 4 | 2 | 1 |
| `dalat-ultra-trail` | 4 | unknown | 3 | 3 |
| `vietnam-trail-marathon` | 8 | 1 | 1 | 5 |
| `can-tho-heritage-marathon` | 3 | unknown | 3 | 2 |
| `vietnam-international-half-marathon` | 3 | unknown | 3 | 3 |
| **Total** | **41** | **22 or more** | **22** | **17** |

An organizer's edition number can count a year that was cancelled or held online. Such an edition is logged as "not held", not added as a race.

## What gets collected

**Part A: fields the schema already has**

- missing editions, as new races: name, date, place, organizer;
- `edition`, `courses` with `elevationGain`, and `participants` (registered, paid or attended; never finishers only);
- `prices`, when a page still shows them. Not chased beyond the pages already open.

**Part B: new, optional fields**

| Fact | Kept as |
| --- | --- |
| Winners | per distance, men and women (or overall, or team): name, finishing time, nationality when stated |
| Starters and finishers | counts per edition, and per distance when stated; separate from `participants` |
| Course record | per distance: time, holder, year, as the source states it |
| Cut-off time | per distance |
| Prize money | per distance and place, as the organizer states it |
| Weather on race day | temperature, humidity, rain and wind over the race hours, marked as coming from a weather service |

Every Part B value carries its `sourceUrl`, and a verbatim quote where the page has a sentence to quote. Unknown is `null` or absent, never 0. Names and shapes are settled in step 2.

The fields are additive and consumers already ignore unknown fields, so `SCHEMA_VERSION` stays 3. The API, MCP server and website don't show them until a follow-up plan in those repos, once batch 1 shows how much was found.

**People:** only winners (and a course record's holder) are named, as published by the organizer or press. No other runner's name or time is stored, and no names from children's races. A winner who asks to be removed is removed.

## Sources, in order

The order in the `update-race` skill (section 3) stays the rule. For past editions it comes down to:

1. The organizer's own site: history pages, then older versions in the Wayback Machine.
2. Ticket sellers' old race pages: iRace, ActiUp, 5BIB, also through Wayback.
3. Newspapers: race recaps, mostly for participant counts and edition numbers.
4. Timing companies' public result pages: winners, times, and starter and finisher counts. Saved pages stay in `.agent-read/`, which git ignores; full result lists never enter the repo.
5. A historical weather service, from the race's `geo` point, date and start time. Check first that its terms allow storing and republishing under CC BY 4.0. No point, or only province precision: no weather.

**How pages are read:** plain requests first (`curl`, `WebFetch`), as in the `update-race` skill. Chrome is allowed when it's easier, mostly for result pages and price tables that only load with JavaScript. Save the page's text or a screenshot under `.agent-read/<unit>/` like any other page. Chrome is not a way around a login, a CAPTCHA or a site that refuses automated reading.

Before reading a site for the first time, check its `robots.txt` and terms. If they forbid automated reading, skip it and log why.

## Rules

- Every fact keeps its source URL. Participant counts, and any value that decides between two sources, also keep a verbatim quote.
- Not found stays `null`, and the attempt goes in `attempts.json` so nobody searches it twice. Participant misses also go in the participants log.
- No edition number by arithmetic, no count from a search summary alone unless stored as `low` confidence.
- Winners: gun or chip time as the source says, not converted. Two sources with different winners or times become a flag.
- Facebook is a link, never a source.

## Steps

**Once, before batch 1**

1. Work where the sources are reachable: a cloud session with a restricted network blocks Wayback, the ticket sellers and the newspapers. The machine must stay awake for the run.
2. Add the Part B fields: `scripts/lib/schema.ts` (optional fields), merging in `reconcile.ts`, a way to stage them through `flush`, checks in `validate`, tests, `npm run schema`. Done first, so each page is read once for everything.
3. Write `.claude/plans/034-progress.md`: every batch with its units, and a status for each (to do, done, dead end). This file, not the session's memory, says what comes next.

**For each batch**

1. `git pull`, `npm run -s validate`, claim the batch's units.
2. Work the units with `update-race`, Parts A and B together, at most 4 workers at once. One request at a time per site, with a pause between requests.
3. `npm run flush -- --dry-run`, then one `flush`: one commit per batch.
4. Check: `npm run validate`, Main is green, and 10 random filled values (20 in batch 1), some from Part B, compared with their saved pages. A misread is fixed and its cause noted before the next batch.
5. Update `034-progress.md` with the numbers below, commit and push it. After batch 1, stop for the review; after any later batch, start the next one.

**Recorded per batch:** gaps found, not found and not held, for each column and each Part B fact; the sources that worked; plain requests or Chrome; the time taken; misreads.

## The review after batch 1

Batch 1 tests the process, not only the data. The session writes a "Batch 1 review" section in `034-progress.md` and shows it to the owner:

- **Found:** for each column and each Part B fact, the share of gaps filled, and what is worth chasing in the rest;
- **Accuracy:** the 20 checked values, each misread and its cause;
- **Speed:** time per series and per fact, the slowest steps, and an estimate for the other 16 batches;
- **Sources:** which worked, which blocked reading, and where Chrome did better than plain requests;
- **Changes proposed** to the plan, the `update-race` skill or the scripts.

The agreed changes are made first, with a test where a misread was a code fault. Batches 2 to 17 start only when the owner says so.

## Stopping and carrying on

From batch 2 the run doesn't wait for the owner between batches. It stops, and says why, when:

- 2 or more of a batch's checked values are wrong (batch 1 included): the cause is fixed and the batch re-checked before going on;
- `validate` or Main fails and the cause isn't fixed within the batch;
- the API can't take the changes (D1's free plan allows 100,000 row writes a day): it carries on the next day.

A usage limit or a closed session only pauses it. Staged work is on disk, finished batches are committed, and "run plan 034" picks up at the first unit not marked done.

A site that blocks or limits reading is left alone for the rest of the batch, and its units are tried from the next source. A fact that no source had in two batches in a row is only taken when it's on a page already open.

**Done means** every unit is marked done or dead end. Some gaps will stay open because nothing was ever published; those are logged, not guessed.

## Not in this plan

- Every runner's results, rankings and live tracking (roadmap non-goals).
- Showing the new facts in the API, the MCP server and the website: a follow-up plan.
