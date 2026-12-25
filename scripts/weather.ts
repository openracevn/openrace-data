/**
 * Stage race-day weather (plan 034). Free, no key, non-commercial use (lib/weather.ts).
 *
 *   npm run weather -- --unit zz-weather-01 --series a,b,c     past races of these series
 *   npm run weather -- --unit zz-weather-09 --race slug,slug   these races
 *
 * Plans every bundle already in .staging/ first, so races those bundles add or locate get
 * their weather in the same flush. Writes .staging/<unit>.json; name the unit "zz-…" so
 * flush applies it last (bundles are applied in name order).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { overlayStore, planBatch } from "./lib/flush.ts";
import { INDEX_PATH, IndexSchema, RACES_DIR, RaceSchema, upgradeRace } from "./lib/schema.ts";
import { loadSites } from "./lib/sites.ts";
import { readStaged, writeBundle, type Op } from "./lib/staging.ts";
import { noWeather, raceHours, summarizeWeather, weatherUrl } from "./lib/weather.ts";
import { defaultWorkspace } from "./lib/workspace.ts";
import type { RaceStore } from "./sync.ts";

const args = process.argv.slice(2);
const list = (flag: string) => (args.includes(flag) ? (args[args.indexOf(flag) + 1] ?? "").split(",").filter(Boolean) : []);
const [unit] = list("--unit");
const series = new Set(list("--series"));
const slugs = new Set(list("--race"));
if (!unit || series.size + slugs.size === 0) {
  console.error("usage: npm run weather -- --unit <zz-name> --series <id,…> | --race <slug,…>");
  process.exit(2);
}

const local: RaceStore = {
  read: async (path) => {
    try {
      return readFileSync(path, "utf8");
    } catch {
      return null;
    }
  },
};
const ws = defaultWorkspace();
const now = new Date().toISOString();
const bundles = readStaged(ws).flatMap((s) => ("bundle" in s && s.unit !== unit ? [s.bundle] : []));
const planned = await planBatch(local, bundles, loadSites(), now, null);
for (const r of planned.rejected) console.warn(`! ${r.unit} is rejected and ignored here: ${r.reason}`);
const store = overlayStore(local, planned.plan.files);
const index = IndexSchema.parse(JSON.parse((await store.read(INDEX_PATH))!));

const saveDir = join(ws.workDir, unit, "pages");
mkdirSync(saveDir, { recursive: true });
const ops: Op[] = [];
for (const entry of index.filter((e) => slugs.has(e.slug) || (e.seriesId !== null && series.has(e.seriesId))).sort((a, b) => a.date.localeCompare(b.date))) {
  const race = RaceSchema.parse(upgradeRace(JSON.parse((await store.read(`${RACES_DIR}/${entry.file}`))!)));
  const why = noWeather(race, now.slice(0, 10));
  if (why) {
    console.log(`- ${race.slug}: skipped, ${why}`);
    continue;
  }
  const day = race.mainDate ?? race.date;
  const hours = raceHours(race);
  const url = weatherUrl(race.geo!, day);
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) }).catch((err: Error) => err);
  if (res instanceof Error || !res.ok) {
    console.log(`✗ ${race.slug}: ${res instanceof Error ? res.message : `HTTP ${res.status}`}`);
    continue;
  }
  const text = await res.text();
  writeFileSync(join(saveDir, `${race.slug}.json`), text);
  const weather = summarizeWeather(JSON.parse(text), day, hours, url);
  if (!weather) {
    console.log(`✗ ${race.slug}: the answer has missing hours`);
    continue;
  }
  ops.push({ op: "set-many", race: race.slug, fields: { weather }, reason: `Open-Meteo historical weather (model data, CC BY 4.0) at the race's point, ${hours.fromHour}:00-${hours.toHour}:59 Vietnam time` });
  console.log(`✓ ${race.slug}: ${weather.temperatureMinC}-${weather.temperatureMaxC}°C, ${weather.humidityAvgPercent}%, rain ${weather.rainMm} mm, wind ${weather.windMaxKmh} km/h`);
  await new Promise((r) => setTimeout(r, 500));
}
if (ops.length) console.log(`wrote ${writeBundle(ws, { unit, summary: `race-day weather for ${ops.length} race(s)`, ops, deadEnds: [] })}`);
