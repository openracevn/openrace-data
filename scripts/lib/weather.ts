/**
 * Race-day weather for past races (plan 034), from Open-Meteo's Historical Weather API:
 * a reanalysis model at the race's point, not a reading taken at the start line. Its free
 * API is for non-commercial use and its data is CC BY 4.0, so it can be stored here with
 * the service named (terms read 2026-12-25: open-meteo.com/en/terms, /en/licence).
 */
import type { Race, Weather } from "./schema.ts";

export const WEATHER_SERVICE = "Open-Meteo";
const HOURLY = "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m";
// When no source states a start time. The hours used are stored with the values.
const DEFAULT_START_HOUR = 5;
const LONG_RACES = new Set(["trail_run", "triathlon", "road_cycle", "mtb"]);

/** Vietnam-time hours of the race: from the earliest stated start (`startTime` "HH:MM" in a source's facts), 6 hours, or 12 for trail and long formats. */
export function raceHours(race: Pick<Race, "types" | "sources">): { fromHour: number; toHour: number } {
  const stated = race.sources.flatMap((s) => {
    const v = (s.extracted as { facts?: Record<string, unknown> }).facts?.startTime;
    const m = typeof v === "string" ? v.match(/^([01]?\d|2[0-3]):[0-5]\d$/) : null;
    return m ? [Number(m[1])] : [];
  });
  const fromHour = stated.length ? Math.min(...stated) : DEFAULT_START_HOUR;
  const hours = race.types.some((t) => LONG_RACES.has(t)) ? 12 : 6;
  return { fromHour, toHour: Math.min(23, fromHour + hours - 1) };
}

/** Why a race gets no weather, or null when it can. A province's centre says nothing about the start line. */
export function noWeather(race: Pick<Race, "date" | "endDate" | "geo" | "weather">, today: string): string | null {
  if (race.weather) return "already has it";
  if (!race.geo) return "no location point";
  if (race.geo.precision === "province") return "only a province-level point";
  // The archive runs about 5 days behind.
  if (Date.parse(today) - Date.parse(race.endDate ?? race.date) < 7 * 86_400_000) return "not past, or too recent for the archive";
  return null;
}

export function weatherUrl(geo: { lat: number; lng: number }, day: string): string {
  return `https://archive-api.open-meteo.com/v1/archive?latitude=${geo.lat}&longitude=${geo.lng}&start_date=${day}&end_date=${day}&hourly=${HOURLY}&timezone=Asia%2FBangkok`;
}

/** The service's hourly answer as one record; null when any hour in the window is missing. */
export function summarizeWeather(body: unknown, date: string, hours: { fromHour: number; toHour: number }, sourceUrl: string): Weather | null {
  const h = (body as { hourly?: Record<string, unknown[]> } | null)?.hourly;
  const pick = (key: string): number[] | null => {
    const values = h?.[key]?.slice(hours.fromHour, hours.toHour + 1) ?? [];
    return values.length === hours.toHour - hours.fromHour + 1 && values.every((v) => typeof v === "number") ? (values as number[]) : null;
  };
  const [t, hum, rain, wind] = [pick("temperature_2m"), pick("relative_humidity_2m"), pick("precipitation"), pick("wind_speed_10m")];
  if (!t || !hum || !rain || !wind || !String(h?.time?.[0]).startsWith(date)) return null;
  const one = (n: number) => Math.round(n * 10) / 10;
  const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
  return {
    date,
    ...hours,
    temperatureMinC: one(Math.min(...t)),
    temperatureMaxC: one(Math.max(...t)),
    humidityAvgPercent: Math.round(sum(hum) / hum.length),
    rainMm: one(sum(rain)),
    windMaxKmh: one(Math.max(...wind)),
    service: WEATHER_SERVICE,
    sourceUrl,
  };
}
