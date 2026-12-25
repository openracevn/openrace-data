import { alignDistances } from "../scripts/lib/archive-facts.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { archiveFlags, archiveProblems, impossibleTimes, mergeArchive, raceTime, samePerson } from "../scripts/lib/archive-facts.ts";
import { normalizeDistance, normalizeExtraction } from "../scripts/lib/extraction.ts";
import { readOnce } from "../scripts/lib/github.ts";
import { planBatch } from "../scripts/lib/flush.ts";
import { loadSites } from "../scripts/lib/sites.ts";
import { parseBundle } from "../scripts/lib/staging.ts";
import { noWeather, raceHours, summarizeWeather } from "../scripts/lib/weather.ts";
import type { RaceStore } from "../scripts/sync.ts";

const local: RaceStore = {
  read: async (path) => {
    try {
      return readFileSync(path, "utf8");
    } catch {
      return null;
    }
  },
};
const problems = (facts: Record<string, unknown>) => archiveProblems(facts, normalizeDistance);
const win = (over: object = {}) => ({ distance: "42km", division: "men", name: "Hoàng Nguyên Thanh", time: "2:29:34", ...over });
const factsOf = (facts: Record<string, unknown>) => {
  const r = normalizeExtraction({ facts: { name: "X", date: "2024-05-01", ...facts } });
  assert.ok(r.ok);
  return r.facts.archive;
};

describe("past-edition facts (plan 034)", () => {
  it("reads times as sources write them, and not ambiguous ones", () => {
    assert.equal(raceTime("02:29:34"), "2:29:34");
    assert.equal(raceTime("2h29'34\""), "2:29:34");
    assert.equal(raceTime("2 giờ 29 phút 4 giây"), "2:29:04");
    assert.equal(raceTime("26:10:05"), "26:10:05");
    assert.equal(raceTime("35:12"), null);
  });

  it("says why a staged entry can't be stored", () => {
    assert.deepEqual(problems({ winners: [win()], turnout: [{ finishers: 900 }] }), []);
    assert.match(problems({ winners: [win({ time: "35:12" })] })[0]!, /H:MM:SS/);
    assert.match(problems({ winners: [win({ distance: "Kids" })] })[0]!, /children/);
    assert.match(problems({ winners: [win({ division: "nam" })] })[0]!, /division/);
    assert.match(problems({ winners: [win({ quote: "Nguyễn Văn A về nhất" })] })[0]!, /quote/);
    assert.deepEqual(problems({ winners: [win({ quote: "Hoàng Nguyên Thanh về nhất cự ly 42km" })] }), []);
    assert.match(problems({ turnout: [{ finishers: 0 }] })[0]!, /above 0/);
    assert.match(problems({ turnout: [{ starters: 10, finishers: 11 }] })[0]!, /only 10 starters/);
    assert.match(problems({ turnout: [{ finishers: 3412, quote: "3.500 người về đích" }] })[0]!, /number/);
    assert.match(problems({ cutoffs: [{ distance: "42km", minutes: "7h" }] })[0]!, /minutes/);
    assert.match(problems({ prizes: [{ distance: "42km", place: 1, amount: 0 }] })[0]!, /amount/);
    assert.match(problems({ winners: {} })[0]!, /list/);
  });

  it("links an entry to its page, takes the fuller of two that agree, and flags two that don't", () => {
    const a = { site: "a", url: "https://a.example/r", facts: factsOf({ winners: [win({ time: null })] }) };
    const b = { site: "b", url: "https://b.example/r", facts: factsOf({ winners: [win({ name: "Nguyên Thanh Hoàng" })] }) };
    const c = { site: "c", url: "https://c.example/r", facts: factsOf({ winners: [win({ time: "2:30:00" })] }) };
    const agreed = mergeArchive([a, b]);
    assert.equal(agreed.fields.winners![0]!.time, "2:29:34");
    assert.equal(agreed.fields.winners![0]!.sourceUrl, "https://b.example/r");
    assert.deepEqual(agreed.flags, []);
    const split = mergeArchive([b, c]);
    assert.equal(split.fields.winners!.length, 1);
    assert.match(split.flags[0]!, /winners-conflict: 42km men: b .*2:29:34; c .*2:30:00/);
    // Up to 10 seconds is chip against gun time: no flag, and the first (higher-ranked) time stays.
    const near = (time: string) => mergeArchive([b, { ...c, facts: factsOf({ winners: [win({ time })] }) }]);
    assert.deepEqual(near("2:29:44").flags, []);
    assert.equal(near("2:29:44").fields.winners![0]!.time, "2:29:34");
    assert.equal(near("2:29:45").flags.length, 1);
    // The first source gives no time: the two that disagree are still flagged (Đà Nẵng 2016).
    assert.match(mergeArchive([a, b, c]).flags[0]!, /winners-conflict/);
    assert.deepEqual(mergeArchive([{ ...a, facts: factsOf({}) }]), { fields: {}, flags: [] });
    assert.ok(!samePerson("Phạm Thị Hồng Lệ", "Hoàng Thị Ngọc Hoa"));
  });

  it("keeps both runners of a shared win, and still flags two names with two times", () => {
    const page = (second: Record<string, unknown>) => ({ site: "a", url: "https://a.example/r", facts: factsOf({ winners: [win(), win({ name: "Đỗ Trung Kiên", ...second })] }) });
    const one = { site: "b", url: "https://b.example/r", facts: factsOf({ winners: [win({ name: "Đỗ Trung Kiên" })] }) };
    const tie = mergeArchive([page({}), one]);
    assert.equal(tie.fields.winners!.length, 2);
    assert.deepEqual(tie.flags, []);
    const split = mergeArchive([page({ time: "2:40:00" })]);
    assert.equal(split.fields.winners!.length, 1);
    assert.match(split.flags[0]!, /winners-conflict/);
    const other = { site: "c", url: "https://c.example/r", facts: factsOf({ winners: [win({ name: "Lê Văn Tuấn" })] }) };
    assert.match(mergeArchive([page({}), other]).flags[0]!, /winners-conflict/);
  });

  it("flags a distance the race doesn't have, and refuses an impossible winning time", () => {
    const course = { label: "21km", meters: 21_097, type: null, elevationGain: null };
    const w = { distance: "42km", division: "men" as const, name: "A", time: "1:10:00", nationality: null, sourceUrl: "https://a.example" };
    assert.match(archiveFlags({ courses: [course], winners: [w] })[0]!, /winners 42km/);
    assert.deepEqual(archiveFlags({ courses: [], winners: [w] }), []);
    assert.equal(impossibleTimes({ types: ["road_run"], winners: [w] }).length, 1);
    assert.equal(impossibleTimes({ types: ["road_run"], winners: [{ ...w, time: "2:20:00" }] }).length, 0);
    assert.equal(impossibleTimes({ types: ["road_cycle"], winners: [w] }).length, 0);
  });

  it("stores staged facts on the race, and refuses an add that would drop a page's earlier facts", async () => {
    const config = loadSites();
    const now = "2026-12-25T00:00:00.000Z";
    const add = (unit: string, fields: object) =>
      parseBundle(JSON.stringify({ unit, summary: "s", ops: [{ op: "add", url: "https://example.org/zz-past-race-2019", reason: "test", fields: { name: "ZZ Past Race 2019", date: "2019-05-05", ...fields } }] }));
    const first = add("a", { participants: { count: 900, quote: "900 VĐV" }, winners: [win()], turnout: [{ finishers: 800 }] });
    const result = await planBatch(local, [first, add("b", { winners: [win()] }), add("c", { winners: [win({ time: "bad" })] })], config, now, null);
    const race = JSON.parse(Object.entries(result.plan.files).find(([p]) => p.includes("zz-past-race"))![1]!);
    assert.equal(race.winners[0].sourceUrl, "https://example.org/zz-past-race-2019");
    assert.equal(race.turnout[0].finishers, 800);
    assert.equal(race.participants.count, 900, "finishers never fill participants");
    assert.ok(!("prizes" in race));
    assert.match(result.rejected.find((r) => r.unit === "b")!.reason, /drop its participants, turnout/);
    assert.match(result.rejected.find((r) => r.unit === "c")!.reason, /winners\[0\]/);
  });

  it("takes a result page of a site with a recipe only for a race that is over, ranked as the site's own", async () => {
    const at = (unit: string, race: string, name: string, date: string) =>
      parseBundle(JSON.stringify({ unit, summary: "s", ops: [{ op: "add", attachTo: race, url: "https://vm.vnexpress.net/ket-qua-thu", reason: "leaderboard", fields: { name, date, winners: [win()] } }] }));
    const race = JSON.parse(readFileSync("data/races/vnexpress-marathon-ha-noi-2026.json", "utf8"));
    const bundles = [at("a", race.slug, race.name, race.date)];
    const over = await planBatch(local, bundles, loadSites(), "2026-12-25T00:00:00.000Z", null);
    assert.deepEqual(over.rejected, []);
    const file = JSON.parse(Object.entries(over.plan.files).find(([p]) => p.includes("vnexpress-marathon-ha-noi-2026"))![1]!);
    assert.equal(file.sources.find((s: { url: string }) => s.url.includes("ket-qua-thu")).role, "official");
    const before = await planBatch(local, bundles, loadSites(), "2026-11-01T00:00:00.000Z", null);
    assert.match(before.rejected[0]!.reason, /read automatically/);
  });

  it("sums up the weather over the race's hours, and skips races it can't place", () => {
    const src = (startTime?: string) => [{ extracted: { facts: { startTime } } }] as never;
    assert.deepEqual(raceHours({ types: ["road_run"], sources: src() }), { fromHour: 5, toHour: 10 });
    assert.deepEqual(raceHours({ types: ["trail_run"], sources: src("03:30") }), { fromHour: 3, toHour: 14 });
    const day = "2019-08-11";
    const fill = (f: (i: number) => number) => Array.from({ length: 24 }, (_, i) => f(i));
    const hourly = { time: fill((i) => i).map((i) => `${day}T${String(i).padStart(2, "0")}:00`), temperature_2m: fill((i) => i), relative_humidity_2m: fill(() => 80), precipitation: fill(() => 0.1), wind_speed_10m: fill((i) => i / 2) };
    const w = summarizeWeather({ hourly }, day, { fromHour: 5, toHour: 10 }, "https://w.example")!;
    assert.deepEqual([w.temperatureMinC, w.temperatureMaxC, w.humidityAvgPercent, w.rainMm, w.windMaxKmh], [5, 10, 80, 0.6, 5]);
    assert.equal(summarizeWeather({ hourly: { ...hourly, precipitation: [] } }, day, { fromHour: 5, toHour: 10 }, "https://w.example"), null);
    const at = (precision: string) => ({ date: day, endDate: null, geo: { precision } }) as never;
    assert.equal(noWeather(at("venue"), "2026-12-25"), null);
    assert.match(noWeather(at("province"), "2026-12-25")!, /province/);
    assert.match(noWeather({ ...(at("venue") as object), date: "2026-12-22" } as never, "2026-12-25")!, /recent/);
  });
});

describe("distances of past-race facts", () => {
  const course = (label: string) => ({ label, meters: null, type: "aquathlon" as const, elevationGain: null });
  const cut = (distance: string) => ({ distance, minutes: 105, sourceUrl: "https://a.example" });

  it("take the name of the one course they fit", () => {
    const at = (labels: string[]) => alignDistances({ courses: labels.map(course), cutoffs: [cut("5.8km")] }, normalizeDistance).cutoffs![0]!.distance;
    assert.equal(at(["5.75km", "18km"]), "5.75km");
    assert.equal(at(["5.8km", "5.75km"]), "5.8km");
    assert.equal(at(["5.75km", "5.8 km"]), "5.8km");
    assert.equal(at(["18km"]), "5.8km");
  });
});

describe("facts that would be lost when saving", () => {
  const add = (query: string, fields: Record<string, unknown>) => ({ op: "add", attachTo: "cat-tien-jungle-paths-2025", url: `https://statistik.example.org/r?event=${query}`, reason: "results", fields: { name: "CAT TIEN JUNGLE PATHS 2025", date: "2025-04-26", ...fields } });
  const plan = (ops: unknown[]) => planBatch(local, [parseBundle(JSON.stringify({ unit: "t", summary: "s", ops }))], loadSites(), "2026-12-25T00:00:00.000Z", null);

  it("are refused: a second link that replaces the first, and a count its quote doesn't state", async () => {
    const won = (distance: string) => ({ winners: [win({ distance })] });
    const twice = await plan([add("1", won("70km")), add("2", won("50km"))]);
    assert.match(twice.rejected[0]!.reason, /would drop its winners \(70km men\)/);
    assert.deepEqual((await plan([add("1", { winners: [win({ distance: "70km" }), win({ distance: "50km" })] })])).rejected, []);
    const count = await plan([add("1", { participants: { count: 1300, quote: "khoảng 2.000 vận động viên" } })]);
    assert.match(count.rejected[0]!.reason, /doesn't state this count/);
  });
});

describe("a result page whose link needs what follows its ?", () => {
  it("keeps the full link on every entry", async () => {
    const url = "https://statistik.example.org/r?event=9";
    const ops = [{ op: "add", attachTo: "cat-tien-jungle-paths-2024", url, reason: "results", fields: { name: "CAT TIEN JUNGLE PATHS 2024", date: "2024-12-15", winners: [win({ distance: "10km" })] } }];
    const { plan } = await planBatch(local, [parseBundle(JSON.stringify({ unit: "t", summary: "s", ops }))], loadSites(), "2026-12-25T00:00:00.000Z", null);
    const race = JSON.parse(Object.entries(plan.files).find(([p]) => p.includes("cat-tien-jungle-paths-2024"))![1]!);
    assert.equal(race.winners.find((w: { distance: string }) => w.distance === "10km").sourceUrl, url);
  });
});

describe("files read from GitHub", () => {
  it("are loaded once per commit, and a failed load is tried again", async () => {
    const calls: string[] = [];
    let fail = true;
    const store = readOnce(async (path) => {
      calls.push(path);
      if (path === "b" && fail) throw new Error("network");
      return path;
    });
    assert.deepEqual(await Promise.all([store.read("a"), store.read("a")]), ["a", "a"]);
    await assert.rejects(store.read("b"), /network/);
    fail = false;
    assert.equal(await store.read("b"), "b");
    assert.deepEqual(calls, ["a", "b", "b"]);
  });
});
