# Roadmap

Where OpenRace is going and why. **Every plan and every non-trivial piece of work is checked against this file** (see `AGENTS.md`). If a request doesn't serve the path, weakens a trust principle, breaks a constraint or hits a non-goal, the agent says so and asks before going on. When the user confirms a change of direction, it goes in the change log at the bottom, so the road only moves on purpose.

Day-to-day tasks live in [status.md](status.md); how things are built lives in [design-v2.md](design-v2.md) and the plans.

## Mission

**The trustworthy source for races in Vietnam.** People (and other systems) use OpenRace because its data is correct, complete and current, and because they can see why they can trust it.

**Focus on data, not people.** OpenRace is about races, not runners, organizers or users. A race's winners are part of its record (change log, 2026-12-25); every other runner is not.

## How we earn trust (principles no plan may weaken)

1. **Every fact traces to a source.** Each race keeps its source links and what each source said (`sources[].extracted`). Nothing is invented.
2. **Fresh, and visibly fresh.** Every race has a known last-checked time and a check cadence, and the API shows both. Stale data is flagged, not hidden.
3. **Honest about uncertainty.** Disagreements and gaps become `flags` and `confidence`, not silent guesses. An unknown value is `null` and is never treated as zero or cheap.
4. **Corrections are explicit.** Hand fixes are overrides with a reason, and they survive re-checks.
5. **We learn how organizers publish.** Claude's own web search and page reads lead (plan 019); sites with a recipe are read with it, against a saved test page with the known answer. A misread gets fixed in code and becomes a test, rather than just being re-read.
6. **Automated, not reviewed.** The user doesn't review commits, so validation and sanity checks do the reviewing before anything is committed.

## The path

1. **Trusted data.** Any source (sellers, hubs, race sites), recipes, agent-read, price tiers, series and organizers. *Built (design v2).*
2. **Questions people ask** (table below): schema v3 and API queries. *Built: [plan 003](../plans/003-2026-09-24-schema-v3-geo-price.md), live 2026-09-24.*
3. **Fresh without effort.** Freshness in the API (plan 003), then the scheduled runs ([plan 026](../plans/026-2026-10-13-scheduled-freshness.md), 2026-10-13), reshaped by [plan 027](../plans/027-2026-10-15-two-daily-schedules.md) (2026-10-15): two daily schedules done before 07:00 Vietnam, discovery (free) then paid reads of a to-do list (new races daily, every upcoming race on Monday), and a Monday 09:00 digest.
4. **Stats from the data:**
   - trail races per year
   - North vs Central vs South
   - distance distribution
   - elevation gain
   - share of races with GPX
   - price trends by year
   - deeper stats once there's enough history (backfill)
5. **Open it up, through MCP only.** The MCP server **is the product** and the only public way in: the data reaches people through AI assistants (Claude, ChatGPT, Cursor) and other MCP clients, and we list it in MCP registries. The API is internal: only openrace-mcp (service binding) and our own builds call it (change log, 2026-10-12). The website is back (change log, 2026-10-13): openrace-web as it was archived, served as static files rendered from the API (with the same secret as openrace-mcp). *API built, internal since 2026-10-12; MCP server built ([plan 005](../plans/005-2026-09-24-mcp-server.md), live 2026-09-24), with `/llms.txt` and `/weekly.json`; MCP-only launch infrastructure built 2026-10-12 ([plan 025](../plans/025-2026-10-12-mcp-only.md)). Listings and the live assistant check are left to the user.*

## Who we serve, and why not web traffic

Decided by the user on 2026-10-12 ([plan 025](../plans/025-2026-10-12-mcp-only.md)). **The "no website" part was reversed on 2026-10-13** (change log): the site is back as it was. The rest stands as a record of the reasoning. **Read this before any plan that adds pages, SEO work or features for site visitors.**

- **We serve systems first:** AI assistants and other MCP clients, and through them, runners. We don't run a race-browsing website.
- **Web traffic doesn't benefit OpenRace.** A visit is only worth what it turns into. For a runner on our site that is no money (ads, tickets and paid listings are non-goals; non-commercial), no accounts or community (non-goals), almost no better data (visitors don't send corrections), and a real cost (every page view runs our code; on 2026-10-12 that took the site down on Cloudflare's free CPU limit).
- **What does benefit us:** (1) being the source other systems use, since one integration reaches more runners than our own site and costs nothing to serve; (2) Perxel's credibility, from a working data product with an MCP server; (3) better data, the moat that drives both.
- **Reached through MCP, not visited:** assistants get the data by connecting to the MCP server. `llms.txt` on the MCP server and the Perxel website say what OpenRace is and how to connect; there are no race pages and no public API docs. The openrace-data repo stays public for now, but we don't point anyone to it.
- **Measure:** MCP tool calls, distinct clients, completeness and freshness. Not page views.
- **Given up on purpose:** Google traffic from runners and a shareable page per race. A plan that wants them back must show what that traffic turns into, against the list above.
- **No hosted chatbot:** answering questions on our site would need a paid LLM (breaks the budget). People bring their own assistant through MCP.

## Questions OpenRace should answer

A new question goes in this table first. When it gets built, it gets a plan and the Status column links to it.

| Question | Needs | Status |
| --- | --- | --- |
| I'm in Nha Trang 1–15/12: which races are nearby on those days? | `geo`, places list, date overlap (`date`..`endDate`) | Built ([plan 003](../plans/003-2026-09-24-schema-v3-geo-price.md)) |
| I just finished VMM: next trail run, cheapest first, close to HCMC | type, "after this race", price on a date, driving time from a place | Built (plan 003) |
| All races under 300k at today's tier | price per distance on a date | Built (plan 003) |
| How many times has Lâm Đồng Trail been held? | series, `edition`, past editions backfilled | Built (plan 003); past editions: data fill |
| Sort upcoming races by price, longest or shortest distance | `courses[].meters`, price on a date | Built (plan 003) |
| When was this race's data last checked? Can I trust it? | freshness per race in the API | Built (plan 003) |
| How many trail races a year? North vs South? Distance distribution? | backfill, `types`, `courses`, admin codes / region | Later (path step 4) |
| How big is this race, and which series is the biggest? | `participants` per edition (count of people who registered, paid or attended; required source link; derived `confidence`), series aggregates in the API | Building (openrace-web plan 012; backfill and confidence: [plan 017](../plans/017-2026-09-28-participants-backfill-and-derived-confidence.md)) |
| Which day is the main race day of a multi-day event? | `date` (first day), `endDate` (last day), `mainDate` (stated headline day, else null) | Planned ([plan 016](../plans/016-2026-09-28-multi-day-races-and-main-day.md)) |
| How complete is OpenRace's data, and is it getting better? | per-race scored items, edition coverage per series, daily snapshots in the API, a public page | Built, live 2026-09-29 ([plan 023](../plans/023-2026-09-29-completeness-score.md)) |
| What's new or changed since a date? | `createdAt`/`updatedAt` on races, series, organizers; a field-level change history; `recent_changes` | Built ([plan 033](../plans/033-2026-12-20-changes-status-registration-report.md), live 2026-12-20) |
| Is this race still on, or was it postponed or cancelled? | `status`, `postponedTo`, `statusSource` with a quote | Built (plan 033) |
| When does registration open or close, and what's the next price step? | `registrationOpens`/`registrationCloses`, `not_open`, `closing_soon` worked out from the close date, next tier | Built (plan 033) |
| This race is wrong or missing: how do I tell OpenRace? | MCP `report` tool → a public GitHub issue, worked by the update-race sweep | Built (plan 033); waits for its GitHub token |
| Who won this race, in what time, and what is the course record? | winners per distance (name, time, source), course record | Built ([plan 036](../plans/036-2026-12-25-edition-facts-in-api-and-mcp.md); data: plan 034) |
| How many people finished, and how hard is it? | starters and finishers per edition or distance, cut-off times, elevation gain | Built ([plan 036](../plans/036-2026-12-25-edition-facts-in-api-and-mcp.md); data: plan 034) |
| What was the weather like on race day in past years? | weather at the race's point and start hours, from a historical weather service | Built ([plan 036](../plans/036-2026-12-25-edition-facts-in-api-and-mcp.md); data: plan 034) |
| What does the winner get? | prize money per distance, as the organizer states it | Built ([plan 036](../plans/036-2026-12-25-edition-facts-in-api-and-mcp.md); data: plan 034) |
| Elevation gain and share of races with GPX | `courses[].elevationGain`; GPX files added by hand by the user | Later (GPX is manual, not scraped) |

Old place names ("Nha Trang", "Bình Dương") must keep working after the 2025 merger: people and race names still use them.

## Constraints

- **Budget:** ≤ $5/month after the first month, except scheduled Firecrawl reads (change log, 2026-10-15): those may go past the Free plan, up to the monthly ceiling in `config/sites.yaml`, for data quality. Otherwise Cloudflare free tiers and free services only (Nominatim, OpenRouteService free key). No Claude or OpenRouter API in scheduled runs.
- **Non-commercial for now.** If that changes, check the terms of every free service (OpenRouteService first).
- **Scale:** 100–150 races a year.
- **Agent-read and Firecrawl produce the same format.** Neither is the only way in.
- **Breaking openrace-api is allowed** while the contract settles. It's updated in the same pass.

## Non-goals

- **Selling tickets, or tracking ticket quotas or sold-out tiers.** We record tiers and their dates only. No capacity, slots-left or sold-out counts. "How many registered, paid or took part" in an edition, stated by a source, is a different fact (change log, 2026-09-28).
- **Scraping GPX files.** GPX is added by hand by the user, later.
- **User accounts and social features** (profiles, reviews, comments).
- **Races outside Vietnam**, except an edition abroad of a Vietnamese organizer's series (e.g. Viettel Marathon in Cambodia and Laos), which stays with its series (change log, 2026-11-19).
- **Full results and live timing** (every runner's time, rankings, live tracking). In scope, each with a source link: a participant count per edition (change log, 2026-09-28), and since 2026-12-25 the winners and their times per distance, and finisher counts in their own field, never as `participants`.
- **Anything about or for people rather than races:** paid listings or sponsored ranking, organizers editing their own races (their site is a source; corrections are our overrides), personal data about runners, except a winner's name, time and nationality as published.

## Change log

Deliberate changes of direction, newest first.

- **2026-12-26 (perxel-ops plan 021):** `get_race` answers shorter and can take several races: sources and their quotes come only with `include_sources: true` (the count, `lastVerified` and `freshness` are always there, so how fresh and how sure stays visible), and `races` takes 2 to 5 ids or slugs in one call. The API reads a race in one database round trip and runs next to the database (Smart Placement), because Claude.ai calls from the US.
- **2026-12-25 (plan 034):** Past races are recorded as fully as public sources allow: winners and their times per distance, starters and finishers, course records, cut-off times, prize money and race-day weather, next to the participant count. This narrows two non-goals ("race results and timing", "personal data about runners") and the 2026-09-28 line that kept finisher counts out. `participants` keeps its meaning: a finisher count never fills it. Still out: every other runner's name or time, rankings, live tracking, and names from children's races. Reason (the user): collect as much about a race as we can. Confirmed by the user.
- **2026-12-22 (openrace-site plan 001):** The website gains an editorial layer: guides, destination pages, race introductions and landing pages, written in Sanity (repo `openrace-site`, on `finisher.perxel.com` until it takes over `openrace.perxel.com`). Race facts still come from the API only; Sanity holds race names, dates and places as read-only copies so an editor can link to a race, and is never a source. Confirmed by the user.
- **2026-12-20 (plan 033):** Two changes, both confirmed by the user. (1) A `sold_out` registration status is kept only when a source states it outright. Slots, capacity and sold-out counts stay a non-goal, sold out is never inferred, and `closing_soon` is worked out from the close date, not stored. (2) The MCP gets a `report` tool that opens public issues on `openracevn/openrace-data`, so the repo is now linked from what MCP returns (this narrows "we don't point anyone to it"). Principle 6 holds: the update-race sweep works through open reports, and the user doesn't triage them.
- **2026-11-19 (plan 031):** An edition held abroad stays in when it belongs to a Vietnamese organizer's series: `viettel-marathon-angkor-wat-metfone-2024` (Cambodia) and `viettel-marathon-luang-prabang-unitel-2024` (Laos) are kept and filled like any race. Other races outside Vietnam stay a non-goal. Reason (the user): keep them. Confirmed by the user.
- **2026-10-15 (plan 027):** Scheduled runs focus on data quality: Firecrawl reads every new race daily and every upcoming race weekly, on any site with a recipe (no `trusted` gate), with no 600 cap. Not unlimited: a monthly ceiling in `config/sites.yaml` holds, set from what the first runs measure, and the Firecrawl plan may go past Free (the user pays). No Claude or OpenRouter API in scheduled runs: Firecrawl does the extraction. This replaces the 600-credit and trusted-only parts of the 2026-10-13 (plan 026) line and relaxes the budget constraint for scheduled Firecrawl reads only. Reason (the user): there is budget now, and the aim is correct data and knowing what it costs. Confirmed by the user.
- **2026-10-13:** The website comes back, as it was archived (`archive/full-site-2026-10-12`), on `openrace-web.bmp.workers.dev` (no `openrace.vn` domain for the foreseeable future). It stays on the free plan: pages are rendered ahead of time and served as static files, rebuilt twice a day. This reverses the "no OpenRace website" part of the 2026-10-12 line. Reason (the user): data with no visualization isn't helpful; without the site they can't see the stats or what was updated. The API stays internal: the site sends `X-MCP-Secret` over its service binding, like openrace-mcp. Confirmed by the user.
- **2026-10-13 (plan 026):** Scheduled runs may spend Firecrawl credits, up to a scheduled cap (`scheduledMonthlyCredits` in `config/sites.yaml`, 600 of the Free plan's 1,000) and only on sites marked `trusted` (recipe checked by eye against a known answer). The 2026-09-29 rule stands for interactive sessions: Claude asks before a paid read. Reason: Free-plan credits don't roll over, so a capped scheduled spend costs nothing, and in a scheduled run there is no Claude to read pages for free. The budget constraint (≤ $5/month, no Claude API in scheduled runs) is unchanged. Confirmed by the user.

- **2026-10-12 (plan 025, amended twice):** MCP only, and no OpenRace website. The API is no longer public: only openrace-mcp (through its service binding) and the openrace-data sync webhook reach it. openrace-web is archived (tagged, not deleted) and OpenRace launches on the Perxel website. Path step 4's stats page is dropped with it. No CORS, no public API reference, no data catalogues (Firecrawl's provider catalogue dropped). The openrace-data repo stays public for now but isn't promoted. Confirmed by the user.
- **2026-10-12 (plan 025):** The API and MCP server are the product; the website shrinks to a few static pages (home and how to connect, stats with real charts, transparency). Race, series, organizer and hub pages are removed, and so is the goal of web traffic; the reasoning is in "Who we serve, and why not web traffic". No hosted chatbot (budget). Launch is on `openrace.perxel.com`; `openrace.vn` waits until there is budget. This replaces the 2026-09-29 (plan 022) line. Confirmed by the user.
- **2026-09-29 (plan 022):** The website is named on the path as step 5's public window: it shows what the dataset is (counts, years, freshness) and points to the API and MCP. Every number and generated sentence on it comes from the API; thin pages are kept out of the index until the data fills them. Confirmed by the user.
- **2026-09-29 (plan 019):** Three changes, all confirmed by the user. (1) Trust principle 5 is relaxed: Claude's own web search and page reads lead, and recipes / `find-sources` stay for sites that have one; a fact from a search snippet still needs a fetched, saved page. (2) Firecrawl is opt-in, used only when the user asks; the budget constraint is unchanged. (3) Parallel Claude subagents are allowed (`race-research` forbade them), on purpose, for speed. Trust principles 1, 3, 4 and 6 hold.
- **2026-09-29:** A participant count the organizer or its media partner states flatly for an edition ("đón 10.000 runner", no "dự kiến"/target wording) is stored even when the article predates the race, if no post-race figure is found. It is stored without leaning on it: the count is replaced when a post-race figure appears. Explicit targets, capacity and finisher-only counts stay out. First case: vnexpress-marathon-nha-trang 2026.
- **2026-09-28 (plan 017):** "Participants" means the number of people who **registered, paid or attended** an edition, as a source states it (tickets sold and "đăng ký" count; "dự kiến"/expected targets do not). Capacity and slot limits, finisher-only counts and targets stay out. The `approx` flag is dropped (every count is approximate); a `confidence` (high/medium/low) is **derived** from the source and whether the quote was verified, and shown by the API. A count from the wrong edition is never stored. Backfill uses a free fast lane (my own web search plus a verify script), not Firecrawl or opencode.
- **2026-09-28:** An aggregate participant count per race edition, with a required source link and an `approx` flag, is in scope (unknown is `null`, never 0). Finisher counts, runner rankings, capacity and quotas remain non-goals; the site's "Largest" series ordering ranks races by size, not people. openrace-web plan 012.

- **2026-09-24:** Non-goals confirmed: accounts and social features, races outside Vietnam, results and timing, and anything about people rather than races ("focus on data, not people").
- **2026-09-24:** Location is normalized after all. Races get a point, current and old admin codes, and driving distance from 13 fixed places (was "location as written, no lat/lng"). Scheduled runs may use free services (was "Firecrawl only"). Plan 003.
