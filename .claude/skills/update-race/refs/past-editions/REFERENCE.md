> Reference for the `update-race` skill (plan 034): what to collect about a race that has already taken place.

# Past editions

Read each page once and take everything from it: the gaps in the checklist (edition, courses with elevation gain, participants, missing editions) **and** the facts below. `npm run gaps -- --race <x>` lists them as `·` when none is on record.

## Fields (all optional, all lists)

They go in an `add` op's `fields`, on the page that states them (`attachTo` for a race on record). Every entry is linked to the op's `url`; give an entry its own `sourceUrl` only when it differs. `quote` is verbatim, at most 300 characters, and is left out when the page has a table rather than a sentence.

```json
{ "op": "add", "attachTo": "example-marathon-2023", "url": "https://news.example/recap", "reason": "post-race recap",
  "fields": {
    "name": "Example Marathon 2023", "date": "2023-10-08", "startTime": "03:30",
    "participants": { "count": 9000, "quote": "gần 9.000 VĐV tham dự" },
    "winners": [ { "distance": "42km", "division": "men", "name": "Hoàng Nguyên Thanh", "time": "2:29:34", "nationality": "Vietnam", "quote": "Hoàng Nguyên Thanh về nhất 42km nam với 2 giờ 29 phút 34 giây" } ],
    "turnout": [ { "distance": "42km", "starters": 812, "finishers": 774 }, { "distance": null, "finishers": 7345 } ],
    "courseRecords": [ { "distance": "42km", "division": "women", "time": "2:44:52", "holder": "Phạm Thị Hồng Lệ", "year": 2022 } ],
    "cutoffs": [ { "distance": "42km", "minutes": 420 } ],
    "prizes": [ { "distance": "42km", "division": "men", "place": 1, "amount": 50000000, "currency": "VND" } ]
  } }
```

- `division`: `men`, `women`, `overall` (the source names one winner, not split by gender), `mixed`, `team`. First place in the open category only: no age groups, no "first Vietnamese".
- `time`: `H:MM:SS`, gun or chip as the source says, never converted. `35:12` is refused: write `0:35:12`. Leave it out when the page gives none.
- `turnout`: `distance: null` is the whole edition. Finishers are **never** `participants`. A number counted from a public result list is fine when the page itself shows the total; say so in the reason.
- `courseRecords`: as the source states it at that edition. Never worked out by comparing winners.
- `cutoffs`: the distance's total time limit in minutes, not a checkpoint's.
- `prizes`: money only, as printed. No vouchers, medals or products.
- `startTime`: the earliest stated start, `HH:MM` Vietnam time. It isn't a race field; the weather script uses it.
- One page that contradicts itself (two time limits for the same distance): leave the value out and log it.
- Two pages that disagree (another time, two spellings that aren't the same person): stage **both**, each on its own `add`. The merge then raises a flag, except for winning times up to 10 seconds apart (chip against gun time), where the higher-ranked source's time stays. Never keep one and drop the other.
- Weather is **not** a worker's job: `npm run weather` stages it for the whole batch.

`flush --dry-run` refuses an entry it can't store and says why. An `add` whose `url` is already a source of the race replaces what that page said, so it is refused when it would drop a fact: repeat the earlier ones (read the race file).

## People

Only winners and record holders are named. No other runner's name or time goes into a bundle, a quote, the logs that are committed, or a commit message. Nobody from a children's race, not even the winner. Nobody a page shows to be under 18, even when they won an open race: leave that winner out and log it. Choose or cut the quote so it names no one else.

## Sources, in order

1. The organizer's own site: history and results pages, then older versions in the Wayback Machine.
2. Ticket sellers' old race pages (iRace, ActiUp, 5BIB), also through Wayback.
3. Newspapers: post-race recaps.
4. Timing companies' public result pages. Save the page under `.agent-read/<unit>/pages/` (git ignores it). A full result list never goes into a bundle.

Before the first read of a site, check its `robots.txt` (save it) and its terms if they are easy to find. If they forbid automated reading of that page, skip the site and log why. **You are Claude, whatever tool or user agent fetches the page:** a `robots.txt` that disallows the page for `*`, or for any Anthropic name (`ClaudeBot`, `Claude-User`, `Claude-SearchBot`, `Claude-Web`, `anthropic-ai`), forbids it. That covers the Wayback copy of the page too. One request at a time per site, at least 2 seconds apart. A login, a CAPTCHA, a 403 or a rate limit is a no: leave the site alone for the rest of the batch.

A page that only fills in with JavaScript: look for the data request it makes and read that if it is public and robots.txt allows it. Otherwise read it in Chrome (the owner allowed it for plan 034 on 2026-12-25):

- Load the core `mcp__claude-in-chrome__*` tools with one ToolSearch call. Open **your own** tab (`tabs_create_mcp`), use only that one, close it when done. Other workers and the owner use the same browser: never touch another tab, never resize the window.
- Read only: no login, no form beyond a public results search or filter, no download, no accepting terms, no CAPTCHA.
- Save the page's text to `.agent-read/<unit>/pages/<name>.txt` with the URL and time on the first line, so the value can be checked later.
- The rules above still hold: a site whose `robots.txt` or a block forbids us is not read in Chrome either.
- After 2-3 failed browser calls, stop and log it as `needs a browser` in `attempts.json`.

## Editions

- An edition number needs a page that states it. Never count years.
- A number can include a year that was cancelled or held online: log it as `not held` in `deadEnds` with the page that says so; don't add a race.
- A missing edition is one `add` (name, date, venue, city, organizer, distances, edition, `seriesId`) plus any later pages as `add` ops with `attachTo` its slug.
- Races before 2005 can't be stored.
