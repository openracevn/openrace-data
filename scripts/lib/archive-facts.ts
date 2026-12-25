/**
 * What happened at a past edition (plan 034): winners, starters and finishers, course
 * records, cut-off times and prize money. A source states them in its facts; here they
 * are checked (when staged), normalized (on read) and merged across sources. An entry
 * always carries the page it came from. Weather has its own script (scripts/weather.ts).
 *
 * Only winners and record holders are named (roadmap non-goals): never another runner,
 * never anyone in a children's race.
 */
import { DIVISIONS, courseMeters, isDistance, type CourseRecord, type Cutoff, type Division, type Prize, type Race, type Turnout, type Winner } from "./schema.ts";
import { foldVietnamese, str } from "./text.ts";

export const ARCHIVE_LISTS = ["winners", "turnout", "courseRecords", "cutoffs", "prizes"] as const;
export type ArchiveList = (typeof ARCHIVE_LISTS)[number];

/** `sourceUrl` null = the page the facts were read from (reconcile fills it in). */
type Stated<T> = Omit<T, "sourceUrl"> & { sourceUrl: string | null };
export type ArchiveFacts = {
  winners: Stated<Winner>[];
  turnout: Stated<Turnout>[];
  courseRecords: Stated<CourseRecord>[];
  cutoffs: Stated<Cutoff>[];
  prizes: Stated<Prize>[];
};

type Read<T> = { ok: T } | { problem: string };
type Normalize = (raw: string) => string;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const count = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
const absent = (v: unknown) => v === undefined || v === null;

/** "2:29:34", "02:29:34", "2h29'34\"", "2 giờ 29 phút 34 giây" → "2:29:34". Two parts ("35:12") are ambiguous, so not read. */
export function raceTime(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const m =
    s.match(/^(\d{1,3}):([0-5]\d):([0-5]\d)(?:[.,]\d+)?$/) ??
    foldVietnamese(s).match(/^(\d{1,3}) ?(?:h|gio|g) ?([0-5]?\d) ?(?:m|p|phut|min)? ?([0-5]?\d) ?(?:s|giay|sec)?$/);
  if (!m) return null;
  return `${Number(m[1])}:${m[2]!.padStart(2, "0")}:${m[3]!.padStart(2, "0")}`;
}

export function timeSeconds(time: string): number {
  const [h, m, s] = time.split(":").map(Number) as [number, number, number];
  return h * 3600 + m * 60 + s;
}

/** The parts every entry shares: its distance, page and quote. */
function common(e: Record<string, unknown>, normalize: Normalize, needsDistance: boolean): Read<{ distance: string | null; sourceUrl: string | null; quote?: string }> {
  const raw = str(e.distance);
  const distance = raw === null ? null : normalize(raw);
  if (distance !== null && !isDistance(distance)) return { problem: `"${raw}" is not a distance` };
  if (distance === null && needsDistance) return { problem: "distance is missing" };
  const url = str(e.sourceUrl);
  if (url !== null && !/^https?:\/\//.test(url)) return { problem: `sourceUrl "${url}" is not a URL` };
  const quote = str(e.quote);
  if (quote !== null && quote.length > 300) return { problem: "quote is longer than 300 characters" };
  return { ok: { distance, sourceUrl: url, ...(quote && { quote }) } };
}

const division = (v: unknown): Division | null => ((DIVISIONS as readonly unknown[]).includes(v) ? (v as Division) : null);
/** Whether a quote holds the name or the time an entry claims. */
const quoteHolds = (quote: string | undefined, name: string | null, time: string | null): boolean => {
  if (quote === undefined) return true;
  const q = ` ${foldVietnamese(quote)} `;
  if (name !== null && foldVietnamese(name).split(" ").every((w) => q.includes(` ${w} `))) return true;
  return time !== null && (q.includes(foldVietnamese(time)) || q.includes(foldVietnamese(time.padStart(8, "0"))));
};
const quoteHasNumber = (quote: string | undefined, stated: readonly (number | null)[]): boolean =>
  quote === undefined || [...quote.matchAll(/\d+(?:[., ]\d{3})*/g)].some((m) => stated.includes(Number(m[0].replace(/[., ]/g, ""))));

const READERS: { [K in ArchiveList]: (e: Record<string, unknown>, normalize: Normalize) => Read<ArchiveFacts[K][number]> } = {
  winners(e, normalize) {
    const c = common(e, normalize, true);
    if ("problem" in c) return c;
    if (/^kids$/i.test(c.ok.distance!)) return { problem: "a children's race: its winners are not recorded" };
    const div = division(e.division);
    if (!div) return { problem: `division must be one of ${DIVISIONS.join(", ")}` };
    const name = str(e.name);
    if (!name || name.length > 120) return { problem: "name is missing or too long" };
    const time = raceTime(e.time);
    if (time === null && !absent(e.time)) return { problem: `time "${String(e.time)}" is not H:MM:SS` };
    if (!quoteHolds(c.ok.quote, name, time)) return { problem: `the quote holds neither "${name}" nor the time` };
    return { ok: { distance: c.ok.distance!, division: div, name, time, nationality: str(e.nationality), sourceUrl: c.ok.sourceUrl, ...(c.ok.quote && { quote: c.ok.quote }) } };
  },
  turnout(e, normalize) {
    const c = common(e, normalize, false);
    if ("problem" in c) return c;
    const starters = count(e.starters);
    const finishers = count(e.finishers);
    for (const [k, v] of [["starters", starters], ["finishers", finishers]] as const) {
      if (!absent(e[k]) && !v) return { problem: `${k} must be a whole number above 0 (leave it out when unknown)` };
    }
    if (starters === null && finishers === null) return { problem: "needs starters or finishers" };
    if (starters !== null && finishers !== null && finishers > starters) return { problem: `${finishers} finishers but only ${starters} starters` };
    if (!quoteHasNumber(c.ok.quote, [starters, finishers])) return { problem: "the quote doesn't hold the number" };
    return { ok: { distance: c.ok.distance, starters, finishers, sourceUrl: c.ok.sourceUrl, ...(c.ok.quote && { quote: c.ok.quote }) } };
  },
  courseRecords(e, normalize) {
    const c = common(e, normalize, true);
    if ("problem" in c) return c;
    const div = division(e.division);
    if (!div) return { problem: `division must be one of ${DIVISIONS.join(", ")}` };
    const time = raceTime(e.time);
    if (time === null) return { problem: `time "${String(e.time)}" is not H:MM:SS` };
    const year = count(e.year);
    if (!absent(e.year) && (year === null || year < 1950 || year > 2100)) return { problem: `year "${String(e.year)}" is not a year` };
    const holder = str(e.holder);
    if (!quoteHolds(c.ok.quote, holder, time)) return { problem: "the quote holds neither the holder nor the time" };
    return { ok: { distance: c.ok.distance!, division: div, time, holder, year, sourceUrl: c.ok.sourceUrl, ...(c.ok.quote && { quote: c.ok.quote }) } };
  },
  cutoffs(e, normalize) {
    const c = common(e, normalize, true);
    if ("problem" in c) return c;
    const minutes = count(e.minutes);
    if (!minutes || minutes > 10_000) return { problem: "minutes must be the time limit in whole minutes" };
    return { ok: { distance: c.ok.distance!, minutes, sourceUrl: c.ok.sourceUrl, ...(c.ok.quote && { quote: c.ok.quote }) } };
  },
  prizes(e, normalize) {
    const c = common(e, normalize, false);
    if ("problem" in c) return c;
    const div = absent(e.division) ? null : division(e.division);
    if (!absent(e.division) && !div) return { problem: `division must be one of ${DIVISIONS.join(", ")}` };
    const place = count(e.place);
    if (!place || place > 100) return { problem: "place must be 1 or higher" };
    if (typeof e.amount !== "number" || !(e.amount > 0)) return { problem: "amount must be money above 0" };
    const currency = str(e.currency)?.toUpperCase() ?? "VND";
    if (!/^[A-Z]{3}$/.test(currency)) return { problem: `currency "${currency}" is not an ISO 4217 code` };
    return { ok: { distance: c.ok.distance, division: div, place, amount: e.amount, currency, sourceUrl: c.ok.sourceUrl, ...(c.ok.quote && { quote: c.ok.quote }) } };
  },
};

/** Valid entries of one list; an invalid one is left out (`archiveProblems` reports it when it is staged). */
export function normalizeArchiveList<K extends ArchiveList>(key: K, v: unknown, normalize: Normalize): ArchiveFacts[K] {
  if (!Array.isArray(v)) return [] as unknown as ArchiveFacts[K];
  return v.flatMap((e) => {
    const r = isRecord(e) ? READERS[key](e, normalize) : { problem: "not an object" };
    return "ok" in r ? [r.ok] : [];
  }) as ArchiveFacts[K];
}

/** Why staged facts can't be stored as written, so nothing is dropped silently. */
export function archiveProblems(facts: Record<string, unknown>, normalize: Normalize): string[] {
  const out: string[] = [];
  for (const key of ARCHIVE_LISTS) {
    const v = facts[key];
    if (absent(v)) continue;
    if (!Array.isArray(v)) {
      out.push(`${key} must be a list`);
      continue;
    }
    for (const [i, e] of v.entries()) {
      const r = isRecord(e) ? READERS[key](e, normalize) : { problem: "not an object" };
      if ("problem" in r) out.push(`${key}[${i}]: ${r.problem}`);
    }
  }
  return out;
}

/** The same person, however the source orders or shortens the name ("Hoàng Nguyên Thanh" / "Nguyên Thanh Hoàng"). */
export function samePerson(a: string, b: string): boolean {
  const wa = new Set(foldVietnamese(a).split(" "));
  const wb = new Set(foldVietnamese(b).split(" "));
  const [small, big] = wa.size <= wb.size ? [wa, wb] : [wb, wa];
  return [...small].every((w) => big.has(w));
}

const far = (a: number | null, b: number | null) => a !== null && b !== null && Math.max(a, b) > Math.min(a, b) * 1.1;

/** Winning times this close are one result, chip against gun time (owner, 2026-12-25). */
const SAME_TIME_SECONDS = 10;

/** What one entry is about, how to say it in a flag, and when two sources disagree on it. */
const RULES: { [K in ArchiveList]: { key: (e: ArchiveFacts[K][number]) => string; say: (e: ArchiveFacts[K][number]) => string; differ: (a: ArchiveFacts[K][number], b: ArchiveFacts[K][number]) => boolean; full: (e: ArchiveFacts[K][number]) => number } } = {
  winners: {
    key: (e) => `${e.distance} ${e.division}`,
    say: (e) => `${e.name}${e.time ? ` ${e.time}` : ""}`,
    differ: (a, b) => !samePerson(a.name, b.name) || (a.time !== null && b.time !== null && Math.abs(timeSeconds(a.time) - timeSeconds(b.time)) > SAME_TIME_SECONDS),
    full: (e) => Number(e.time !== null),
  },
  turnout: {
    key: (e) => e.distance ?? "all distances",
    say: (e) => `${e.starters ?? "?"} starters, ${e.finishers ?? "?"} finishers`,
    differ: (a, b) => far(a.starters, b.starters) || far(a.finishers, b.finishers),
    full: (e) => Number(e.starters !== null) + Number(e.finishers !== null),
  },
  courseRecords: {
    key: (e) => `${e.distance} ${e.division}`,
    say: (e) => `${e.time}${e.holder ? ` ${e.holder}` : ""}`,
    differ: (a, b) => a.time !== b.time,
    full: (e) => Number(e.holder !== null) + Number(e.year !== null),
  },
  cutoffs: { key: (e) => e.distance, say: (e) => `${e.minutes} minutes`, differ: (a, b) => a.minutes !== b.minutes, full: () => 0 },
  prizes: {
    key: (e) => `${e.distance ?? "all distances"} ${e.division ?? "everyone"} place ${e.place}`,
    say: (e) => `${e.amount} ${e.currency}`,
    differ: (a, b) => a.amount !== b.amount || a.currency !== b.currency,
    full: () => 0,
  },
};

/** Runners who shared a win: one page names them for the same race with the same time (or none). Empty when nobody did. */
function jointWinners(stated: readonly ArchiveFacts["winners"][number][]): ArchiveFacts["winners"][number][] {
  const first = stated[0]!;
  const page = stated.filter((e) => e.sourceUrl === first.sourceUrl);
  const people = page.filter((e, i) => !page.slice(0, i).some((x) => samePerson(x.name, e.name)));
  return people.length > 1 && page.every((e) => e.time === first.time) ? people : [];
}

type Served = Pick<Race, ArchiveList>;

/**
 * One entry per thing stated, from sources in rank order (official first): the first
 * source's, unless a later one agrees and says more (a winner's time). Sources that
 * disagree are flagged, never settled silently. Lists nobody states are left out.
 */
export function mergeArchive(sources: readonly { site: string; url: string; facts: ArchiveFacts }[]): { fields: Partial<Served>; flags: string[] } {
  const fields: Record<string, unknown> = {};
  const flags: string[] = [];
  const merge = <K extends ArchiveList>(list: K) => {
    const rule = RULES[list];
    const found = new Map<string, { site: string; entry: ArchiveFacts[K][number] }[]>();
    for (const { site, url, facts } of sources) {
      for (const e of (facts[list] ?? []) as ArchiveFacts[K][number][]) {
        const entry = { ...e, sourceUrl: e.sourceUrl ?? url };
        found.set(rule.key(entry), [...(found.get(rule.key(entry)) ?? []), { site, entry }]);
      }
    }
    if (found.size === 0) return;
    const out: ArchiveFacts[K][number][] = [];
    for (const [key, stated] of found) {
      const joint = list === "winners" ? jointWinners(stated.map((x) => x.entry as ArchiveFacts["winners"][number])) : [];
      const isJoint = (e: unknown) => (joint as unknown[]).includes(e);
      const fullest = (first: ArchiveFacts[K][number]) => {
        let best = first;
        for (const { entry } of stated) if (!rule.differ(best, entry) && rule.full(entry) > rule.full(best)) best = entry;
        return best;
      };
      if (joint.length > 0) out.push(...(joint as ArchiveFacts[K][number][]).map(fullest));
      else out.push(fullest(stated[0]!.entry));
      // Every pair: a first source without a time agrees with two that disagree on it. A page
      // that names one of two joint winners doesn't disagree with the page that names both.
      const agrees = (e: ArchiveFacts[K][number]) => isJoint(e) || (joint as ArchiveFacts[K][number][]).some((j) => !rule.differ(j, e));
      const open = stated.filter(({ entry }) => !agrees(entry));
      if (open.length > 0 && stated.some(({ entry: a }, i) => stated.slice(i + 1).some(({ entry: b }) => rule.differ(a, b)))) {
        flags.push(`${list}-conflict: ${key}: ${stated.map(({ site, entry }) => `${site} ${rule.say(entry)}`).join("; ")}`);
      }
    }
    fields[list] = out.sort((a, b) => order(a) - order(b) || rule.key(a).localeCompare(rule.key(b), "en", { numeric: true }));
  };
  for (const list of ARCHIVE_LISTS) merge(list);
  return { fields: fields as Partial<Served>, flags };
}

/** Longest distance first; an entry for the whole edition before any distance. */
function order(e: { distance: string | null }): number {
  return e.distance === null ? Number.NEGATIVE_INFINITY : -(courseMeters(e.distance) ?? 0);
}

/**
 * Entries named as the race names the course. Reading rounds a distance to one decimal
 * ("5.75km" -> "5.8km"), while the race may list it in full. Only when one course fits.
 */
export function alignDistances<R extends Partial<Pick<Race, "courses" | ArchiveList>>>(race: R, normalize: Normalize): R {
  const labels = (race.courses ?? []).map((c) => c.label);
  const known = new Set(labels.map((l) => l.toLowerCase()));
  const named = (distance: string): string => {
    if (known.has(distance.toLowerCase())) return distance;
    const fits = labels.filter((l) => normalize(l) === distance);
    return fits.length === 1 ? fits[0]! : distance;
  };
  const out = { ...race };
  for (const list of ARCHIVE_LISTS) {
    const entries = race[list] as { distance: string | null }[] | undefined;
    if (entries) Object.assign(out, { [list]: entries.map((e) => (e.distance === null ? e : { ...e, distance: named(e.distance) })) });
  }
  return out;
}

/** Entries for a distance the race doesn't list: a misread, or a course still missing. */
export function archiveFlags(race: Partial<Pick<Race, "courses" | ArchiveList>>): string[] {
  const labels = new Set((race.courses ?? []).map((c) => c.label.toLowerCase()));
  if (labels.size === 0) return [];
  const odd = new Set<string>();
  for (const list of ARCHIVE_LISTS) for (const e of race[list] ?? []) if (e.distance !== null && !labels.has(e.distance.toLowerCase())) odd.add(`${list} ${e.distance}`);
  return odd.size === 0 ? [] : [`not among the race's courses: ${[...odd].join(", ")}`];
}

const RUNNING = new Set(["road_run", "trail_run", "city_trail"]);

/**
 * Running times no winner could have: faster than 2:30 a km, or slower than 20 minutes a
 * km. Catches a half-marathon time filed under the marathon. Running races only.
 */
export function impossibleTimes(race: Pick<Race, "types" | "winners" | "courseRecords">): string[] {
  if (!race.types.every((t) => RUNNING.has(t))) return [];
  const out: string[] = [];
  for (const [list, entries] of [["winners", race.winners ?? []], ["courseRecords", race.courseRecords ?? []]] as const) {
    for (const e of entries) {
      const meters = courseMeters(e.distance);
      if (e.time === null || meters === null || e.division === "team") continue;
      const perKm = timeSeconds(e.time) / (meters / 1000);
      if (perKm < 150 || perKm > 1200) out.push(`${list}: ${e.distance} ${e.division} in ${e.time} is not a possible winning time`);
    }
  }
  return out;
}
