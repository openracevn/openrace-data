# 034: Fill the past-race archive, 10 series first

Status: **draft 2026-12-25, not started.** Nothing is read, staged or committed until the owner says to start. To start, open a session and say **"run plan 034"**: it does the pilot, then stops and reports.

## Roadmap fit

Serves path step 1, **trusted data**, and path step 4, **stats from the data**, which needs the backfill. It answers three questions in the roadmap's table: how many times a race has been held, how big it is, and (later) how many trail races a year and of which distances.

- **Principle 1 (every fact traces to a source):** each value is stored with the page it came from. A value with no page stays `null`.
- **Principle 3 (honest about uncertainty):** sources that disagree become a flag, not a silent pick.
- **Constraints:** free. Claude's own search and page reads through the `update-race` skill; no Firecrawl, no LLM API, nothing scheduled.
- **Tension:** winners, finishing times and finisher counts were suggested for this archive, and the roadmap lists them as non-goals. They are **not part of this plan**: see "Not in this plan".

## Why

Old results don't change, so a past edition filled once needs little upkeep. `npm run gaps` on 2026-12-25, with 430 races on record, 400 of them past:

| Gap | Now |
| --- | --- |
| Past races with no participant count | 312 of 400 |
| Races with no courses | 249 of 430 (248 of them past) |
| Races in a series with no edition number | 123 of 244 |
| Editions known to exist but not on record | 148 of 392 |
| Past races with no prices (some may have been free) | 295 of 400 |

**The 148 overstates the work.** 58 of them are one series, Tiền Phong Marathon, whose 67th edition is on record next to 9 races. Its early editions predate the web and probably can't be sourced, so they are left out of this plan.

## The pilot: 10 series

Well-known races with real gaps, mixing road and trail, and big and small organizers. HCMC Marathon and Hạ Long are left out: their missing counts were already searched (`.claude/docs/participants-backfill-log.md`).

"Missing editions" is the highest edition number known, less the races on record. The last two columns count past races only.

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

## What gets filled

Only fields the schema already has, so there is no change to `SCHEMA_VERSION`, the API, the MCP server or the website:

- missing editions, as new races: name, date, place, organizer;
- `edition`, `courses` and `participants` (registered, paid or attended; never finishers only);
- `prices`, when a page still shows them. Not chased beyond the pages already open.

## Sources, in order

The order in the `update-race` skill (section 3) stays the rule. For past editions it comes down to:

1. The organizer's own site: history pages, then older versions in the Wayback Machine.
2. Ticket sellers' old race pages: iRace, ActiUp, 5BIB, also through Wayback.
3. Newspapers: race recaps, mostly for participant counts and edition numbers.
4. Timing companies' public result pages: only to confirm that an edition was held, its date and its distances. No runner's name or time is read into the repo.

Before reading a site for the first time, check its `robots.txt` and terms. If they forbid automated reading, skip it and log why.

## Rules

- Every fact keeps its source URL. Participant counts, and any value that decides between two sources, also keep a verbatim quote.
- Not found stays `null`, and the attempt goes in `attempts.json` so nobody searches it twice. Participant misses also go in the participants log.
- No edition number by arithmetic, no count from a search summary alone unless stored as `low` confidence.
- Facebook is a link, never a source.

## Steps

1. **Set up.** `git pull`, `npm run -s validate`, `npm run claim -- --list`. Run it where the sources are reachable: a cloud session with a restricted network blocks Wayback, the ticket sellers and the newspapers.
2. **Pilot.** One `update-race` unit per series. Save every page under `.agent-read/<unit>/`, stage in `.staging/`, `npm run flush -- --dry-run`, then one `flush`.
3. **Check.** `npm run validate`, then compare 20 random filled values with their source pages by eye. A misread is fixed, and its cause noted, before going on.
4. **Report and stop.** In this file: for each gap column above, how many were found, not found or not held; which source each came from; how long it took; mistakes found in the 20.
5. **Decide on the rest**, with the owner, from the pilot's numbers:

| Pilot result, over missing editions, participants and courses | Next |
| --- | --- |
| Half or more of the gaps filled, and at most 1 of the 20 values wrong | Do the rest in batches of 10 series, biggest first, then races with no series |
| Between a quarter and half filled | Continue only with the field and source types that worked |
| Under a quarter filled, or 2 or more of the 20 wrong | Stop, and record why |

## Not in this plan: needs the owner's decision first

| Idea | Why it is separate |
| --- | --- |
| Winners' names | Roadmap non-goals: "race results and timing" and "personal data about runners". Also needs new schema fields, and API, MCP and website changes |
| Finishing times, finisher counts | Same non-goals |
| Weather on race day | Not a non-goal, but no question in the roadmap's table asks for it. Needs a question row, a new field and a check of the weather service's terms |

**Recommendation:** leave all three out until the pilot is judged. If one is wanted, it gets a dated line in the roadmap's change log and its own plan, so this backfill can be accepted without it.
