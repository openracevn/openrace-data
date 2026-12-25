/**
 * Apply staged bundles as ONE batch (plan 019): each bundle is planned on top of the ones
 * accepted before it, validated in a temporary tree, and left out (not blocking the rest)
 * if planning or validation fails. The accepted plan is committed once by scripts/flush.ts.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARCHIVE_LISTS, archiveProblems } from "./archive-facts.ts";
import { normalizeDistance, normalizeParticipants } from "./extraction.ts";
import { CANONICAL_FIELDS, INDEX_PATH, IndexSchema, RACES_DIR, RaceSchema, upgradeRace, type CanonicalField } from "./schema.ts";
import { isWaybackUrl, roleOf, siteForUrl, siteKeyForUrl, type SitesConfig } from "./sites.ts";
import { canonicalSourceUrl } from "./slug.ts";
import type { Bundle, Op } from "./staging.ts";
import { manualGeo } from "./geocode.ts";
import { planEdit, planMerge, planSync, type Edit, type RaceChange, type RaceStore, type SyncInput, type SyncPlan } from "../sync.ts";

/** Repo files as a base store plus files written on top (null = deleted). */
export function overlayStore(base: RaceStore, files: Readonly<Record<string, string | null>>): RaceStore {
  return {
    read: async (path) => (Object.hasOwn(files, path) ? files[path]! : base.read(path)),
  };
}

/** `add` fields that are links to other entities, not facts a page states: set as overrides. */
const ADD_OVERRIDES = new Set<string>(["seriesId", "organizerId", "coOrganizerIds"]);

/** Turns one staged operation into sync inputs or edits; throws a plain message when it can't. */
async function planOp(store: RaceStore, op: Op, config: SitesConfig, now: string): Promise<SyncPlan> {
  if (op.op === "set-many") {
    const unknown = Object.keys(op.fields).filter((f) => !(CANONICAL_FIELDS as readonly string[]).includes(f));
    if (unknown.length) throw new Error(`set-many ${op.race}: unknown field(s) ${unknown.join(", ")}`);
    const edits: Edit[] = [];
    for (const [field, value] of Object.entries(op.fields)) {
      edits.push({ kind: "set", field: field as CanonicalField, value: field === "geo" ? await geoValue(value) : value, reason: op.reason });
    }
    return planEdit(store, op.race, edits, config, now);
  }
  if (op.op === "merge") return planMerge(store, op.keep, op.drop, config, now);
  if (op.op === "add") {
    const reference = canonicalSourceUrl(op.url);
    const site = siteForUrl(config, reference);
    // Recipes read a race's own page, not its result list, and a race that is over is never
    // re-read: a result page on such a site can be attached to one by hand (plan 034).
    const automatic = site !== null && site !== undefined && site.recipe !== "none" && !isWaybackUrl(reference);
    if (automatic && !(op.attachTo && (await isOver(store, op.attachTo, now)))) {
      throw new Error(`${reference} is on ${site.key}, which is read automatically; use npm run check -- --race <url>`);
    }
    const problems = archiveProblems(op.fields, normalizeDistance);
    // A count its quote doesn't state is left out when read: say so now, not never.
    if (op.fields.participants != null && normalizeParticipants(op.fields.participants) === null) problems.push("participants: the quote doesn't state this count");
    if (problems.length) throw new Error(`add ${reference}: ${problems.join("; ")}`);
    const index = IndexSchema.parse(JSON.parse((await store.read(INDEX_PATH)) ?? "[]"));
    await refuseLosingFacts(store, index, op.attachTo, reference, op.fields);
    let matchId: string | undefined;
    if (op.attachTo) {
      const target = index.find((e) => e.id === op.attachTo || e.slug === op.attachTo);
      if (!target) throw new Error(`attachTo "${op.attachTo}" matches no race`);
      matchId = target.id;
    }
    // Links a page can't state as a fact: applied as overrides on the race the add lands on
    // (plan 032; they used to be dropped silently and needed a follow-up set-many).
    const facts = Object.fromEntries(Object.entries(op.fields).filter(([k]) => !ADD_OVERRIDES.has(k)));
    // A source's own link loses what follows its "?" (canonicalSourceUrl), which on result sites
    // is what names the race: its entries keep the full link.
    if (new URL(op.url).search) {
      for (const list of ARCHIVE_LISTS) if (Array.isArray(facts[list])) facts[list] = facts[list].map((e: Record<string, unknown>) => ({ ...e, sourceUrl: e.sourceUrl ?? op.url }));
      const people = facts.participants as Record<string, unknown> | null | undefined;
      if (people) facts.participants = { ...people, sourceUrl: people.sourceUrl ?? op.url };
    }
    const linked = Object.entries(op.fields).filter(([k]) => ADD_OVERRIDES.has(k));
    const input: SyncInput = {
      url: reference,
      site: siteKeyForUrl(config, reference),
      // The organizer's or seller's own page keeps its rank: its result list beats the press.
      role: automatic ? roleOf(site) : "reference",
      extracted: { facts: { ...facts, note: op.reason } },
      checkedAt: now,
      ...(matchId && { matchId }),
    };
    const added = await planSync(store, [input], config, now);
    if (linked.length === 0 || added.skipped.length || added.changes.length === 0) return added;
    if (added.changes.length > 1) throw new Error(`add ${reference} changed ${added.changes.length} races; set ${linked.map(([k]) => k).join(", ")} with a set-many instead`);
    const edits: Edit[] = linked.map(([field, value]) => ({ kind: "set", field: field as CanonicalField, value, reason: op.reason }));
    const edited = await planEdit(overlayStore(store, added.files), added.changes[0]!.id, edits, config, now);
    return { files: { ...added.files, ...edited.files }, changes: mergeChanges([...added.changes, ...edited.changes]), skipped: [] };
  }
  const { input } = op;
  return planSync(store, [{ ...input, url: canonicalSourceUrl(input.url) }], config, now);
}

async function isOver(store: RaceStore, race: string, now: string): Promise<boolean> {
  const index = IndexSchema.parse(JSON.parse((await store.read(INDEX_PATH)) ?? "[]"));
  const entry = index.find((e) => e.id === race || e.slug === race);
  return entry !== undefined && (entry.endDate ?? entry.date) < now.slice(0, 10);
}

/**
 * An add replaces what the same page said before. Staging winners from an article that
 * already gave the race its participant count would drop the count, so the new facts must
 * repeat (or null) every fact the page's earlier read holds.
 */
async function refuseLosingFacts(store: RaceStore, index: readonly { id: string; slug: string; file: string; sourceUrls: string[] }[], attachTo: string | undefined, url: string, fields: Record<string, unknown>): Promise<void> {
  for (const entry of index) {
    if (!entry.sourceUrls.includes(url) || (attachTo && attachTo !== entry.id && attachTo !== entry.slug)) continue;
    const text = await store.read(`${RACES_DIR}/${entry.file}`);
    if (text === null) continue;
    const race = RaceSchema.parse(upgradeRace(JSON.parse(text)));
    for (const source of race.sources) {
      if (source.url !== url) continue;
      const before = (source.extracted as { facts?: Record<string, unknown> }).facts ?? {};
      const empty = (v: unknown) => v === null || v === undefined || (Array.isArray(v) && v.length === 0);
      const lost = Object.keys(before).filter((k) => k !== "note" && !empty(before[k]) && !Object.hasOwn(fields, k));
      // Links that differ only after the "?" are one source here: the second add replaced the first's entries.
      for (const list of ARCHIVE_LISTS) {
        const about = (v: unknown) => (Array.isArray(v) ? v : []).map((e: Record<string, unknown>) => [normalizeDistance(String(e.distance ?? "")), e.division ?? "", e.place ?? ""].join(" ").trim());
        if (!Object.hasOwn(fields, list)) continue;
        const now = new Set(about(fields[list]));
        const gone = about(before[list]).filter((k) => !now.has(k));
        if (fields[list] !== null && gone.length) lost.push(`${list} (${gone.join(", ")})`);
      }
      if (lost.length) throw new Error(`add ${url} is already a source of ${entry.slug} and would drop its ${lost.join(", ")}; repeat them in fields (or set them to null on purpose)`);
    }
  }
}

async function geoValue(value: unknown): Promise<unknown> {
  const p = value as { lat?: unknown; lng?: unknown } | null;
  if (typeof p?.lat !== "number" || typeof p?.lng !== "number") throw new Error("geo must be an object with numeric lat and lng");
  return manualGeo(p.lat, p.lng);
}

/** One bundle, its operations applied in order, each on top of the last. */
export async function planBundle(store: RaceStore, bundle: Bundle, config: SitesConfig, now: string): Promise<SyncPlan> {
  const files: Record<string, string | null> = {};
  const changes: RaceChange[] = [];
  const skipped: SyncPlan["skipped"] = [];
  for (const [i, op] of bundle.ops.entries()) {
    let plan: SyncPlan;
    try {
      plan = await planOp(overlayStore(store, files), op, config, now);
    } catch (err) {
      throw new Error(`op ${i + 1} (${op.op}): ${(err as Error).message}`);
    }
    Object.assign(files, plan.files);
    changes.push(...plan.changes);
    skipped.push(...plan.skipped);
  }
  // A planSync skip (a page that matched nothing usable) means the bundle didn't do what it says.
  if (skipped.length) throw new Error(skipped.map((s) => `${s.url}: ${s.reason}`).join("; "));
  return { files, changes: mergeChanges(changes), skipped };
}

/** Same race touched twice (added, then edited): one entry with the union of fields. */
export function mergeChanges(changes: readonly RaceChange[]): RaceChange[] {
  const byId = new Map<string, RaceChange>();
  for (const c of changes) {
    const prev = byId.get(c.id);
    if (!prev) {
      byId.set(c.id, { ...c, fields: [...c.fields] });
      continue;
    }
    prev.fields = [...new Set([...prev.fields, ...c.fields])];
    prev.slug = c.slug;
    prev.joined = [...new Set([...(prev.joined ?? []), ...(c.joined ?? [])])];
    prev.newFlags = [...new Set([...(prev.newFlags ?? []), ...(c.newFlags ?? [])])];
    prev.shadowed = [...new Set([...(prev.shadowed ?? []), ...(c.shadowed ?? [])])];
    if (c.dupWarning) prev.dupWarning = c.dupWarning;
    if (c.renamedFrom) prev.renamedFrom = c.renamedFrom;
    if (c.mergedFrom) prev.mergedFrom = [...(prev.mergedFrom ?? []), ...c.mergedFrom];
  }
  return [...byId.values()].map((c) => {
    const { joined, newFlags, shadowed, ...rest } = c;
    return { ...rest, ...(joined?.length && { joined }), ...(newFlags?.length && { newFlags }), ...(shadowed?.length && { shadowed }) };
  });
}

/** Errors from validating `files` on top of the base tree, or [] when the tree is valid. */
export type Validator = (files: Readonly<Record<string, string | null>>) => Promise<string[]>;

export type BatchResult = {
  plan: SyncPlan;
  accepted: { unit: string; summary: string; changes: RaceChange[] }[];
  /** Units whose bundles changed nothing (already in the data). */
  unchanged: string[];
  rejected: { unit: string; reason: string }[];
  /** `validate` on everything accepted together, when some errors were tolerated per bundle. Non-empty = don't commit. */
  finalErrors: string[];
};

export type BatchOptions = {
  /**
   * Validate errors a single bundle may leave for a later one to fix: a new series in an
   * `--also` file has no races until the bundle that links it is applied, which used to
   * reject every bundle planned before that one (2026-10-13). The batch as a whole is
   * then validated strictly.
   */
  tolerate?: (error: string) => boolean;
};

const PROBLEM_COUNT = /^\d+ problem\(s\) found\.?$/;

/** Errors left once tolerated ones (and a count line with nothing left to count) are dropped. */
export function untolerated(errors: readonly string[], tolerate: ((error: string) => boolean) | undefined): string[] {
  if (!tolerate) return [...errors];
  const left = errors.filter((e) => !tolerate(e));
  return left.every((e) => PROBLEM_COUNT.test(e)) ? [] : left;
}

/** Series ids in an `--also` copy of data/series.json, for `tolerate`. */
export function seriesIdsIn(json: string | undefined): Set<string> {
  if (!json) return new Set();
  const list = JSON.parse(json) as { id?: unknown }[];
  return new Set(list.map((s) => s.id).filter((id): id is string => typeof id === "string"));
}

/** Tolerate "series X has no races" for series an `--also` file adds. */
export function tolerateNewSeries(ids: ReadonlySet<string>): (error: string) => boolean {
  return (error) => {
    const m = error.match(/series "([^"]+)" has no races/);
    return m !== null && ids.has(m[1]!);
  };
}

/**
 * Plan every bundle on top of the ones accepted so far. A bundle that throws or fails
 * `validate` is rejected and leaves no trace in the accumulated files.
 */
export async function planBatch(base: RaceStore, bundles: readonly Bundle[], config: SitesConfig, now: string, validate: Validator | null, options: BatchOptions = {}): Promise<BatchResult> {
  let files: Record<string, string | null> = {};
  const changes: RaceChange[] = [];
  const accepted: BatchResult["accepted"] = [];
  const unchanged: string[] = [];
  const rejected: BatchResult["rejected"] = [];
  for (const bundle of bundles) {
    let plan: SyncPlan;
    try {
      plan = await planBundle(overlayStore(base, files), bundle, config, now);
    } catch (err) {
      rejected.push({ unit: bundle.unit, reason: (err as Error).message });
      continue;
    }
    if (plan.changes.length === 0) {
      unchanged.push(bundle.unit);
      continue;
    }
    const candidate = { ...files, ...plan.files };
    const errors = validate ? untolerated(await validate(candidate), options.tolerate) : [];
    if (errors.length) {
      rejected.push({ unit: bundle.unit, reason: `validate failed:\n${errors.slice(0, 8).join("\n")}` });
      continue;
    }
    files = candidate;
    changes.push(...plan.changes);
    accepted.push({ unit: bundle.unit, summary: bundle.summary, changes: plan.changes });
  }
  const finalErrors = validate && options.tolerate && accepted.length > 0 ? await validate(files) : [];
  return { plan: { files, changes: mergeChanges(changes), skipped: [] }, accepted, unchanged, rejected, finalErrors };
}

/**
 * planBatch with locally edited `--also` files (e.g. data/series.json) as part of the base:
 * bundles are planned on top of them and the result carries them, so additions the plan
 * makes to the same file (series inferred from slugs, new organizers) land on the edited
 * copy instead of being overwritten by it. The dry run and the commit both go through
 * here, so the tree that is validated is the tree that is committed (plan 032: commit
 * 1444cb4 passed its dry run and then failed validate on main).
 */
export async function planBatchWithAlso(
  base: RaceStore,
  bundles: readonly Bundle[],
  config: SitesConfig,
  now: string,
  also: Readonly<Record<string, string>>,
  validate: Validator | null,
  options: BatchOptions = {},
): Promise<BatchResult> {
  const withAlso: Validator | null = validate && ((files) => validate({ ...also, ...files }));
  const result = await planBatch(overlayStore(base, also), bundles, config, now, withAlso, options);
  return { ...result, plan: { ...result.plan, files: { ...also, ...result.plan.files } } };
}

/** `npm run validate` on a temporary copy of the checkout's data with `files` written on top. */
export function treeValidator(root: string): Validator {
  const tsxUrl = import.meta.resolve("tsx");
  const validateScript = join(dirname(fileURLToPath(import.meta.url)), "..", "validate.ts");
  return async (files) => {
    const tmp = mkdtempSync(join(tmpdir(), "openrace-flush-"));
    try {
      for (const dir of ["data", "config", "state", "schema"]) if (existsSync(join(root, dir))) cpSync(join(root, dir), join(tmp, dir), { recursive: true });
      for (const [path, content] of Object.entries(files)) {
        const dest = join(tmp, path);
        if (content === null) rmSync(dest, { force: true });
        else {
          mkdirSync(dirname(dest), { recursive: true });
          writeFileSync(dest, content);
        }
      }
      const run = spawnSync(process.execPath, ["--import", tsxUrl, validateScript], { cwd: tmp, encoding: "utf8" });
      if (run.status === 0) return [];
      const lines = `${run.stdout}\n${run.stderr}`.split("\n").map((l) => l.trim()).filter(Boolean);
      return lines.length ? lines : [`validate exited ${run.status}`];
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  };
}

/** Commit message body: which unit did what. */
export function batchContext(result: BatchResult): string {
  return result.accepted.map((a) => `- ${a.unit}: ${a.summary} (${a.changes.map((c) => c.slug).join(", ")})`).join("\n");
}
