import type { DailyMetrics } from "../types";

const API = "https://health.googleapis.com/v4/users/me/dataTypes";
export const SCOPES = [
  "https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly",
  "https://www.googleapis.com/auth/googlehealth.sleep.readonly",
  "https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly",
];

interface CivilDate { year: number; month: number; day: number }
export interface RollupPoint { civilStartTime: { date: CivilDate }; [type: string]: unknown }
export interface SleepPoint {
  sleep?: { interval?: { endTime?: string; endUtcOffset?: string }; summary?: { minutesAsleep?: string } };
}

const key = (d: Date) => d.toISOString().slice(0, 10);
const civil = (d: Date) => ({ date: { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() } });
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

/** Adds up every field ending in "Sum" (countSum, kcalSum, millimetersSum...). */
export function sumOf(value: unknown): number | null {
  if (!value || typeof value !== "object") return null;
  let total: number | null = null;
  for (const [name, v] of Object.entries(value)) {
    const n = name.endsWith("Sum") ? Number(v) : sumOf(v);
    if (n !== null && Number.isFinite(n)) total = (total ?? 0) + n;
  }
  return total;
}

export function sleepByDay(points: SleepPoint[]): Map<string, number> {
  const hours = new Map<string, number>();
  for (const { sleep } of points) {
    const end = sleep?.interval?.endTime;
    const minutes = Number(sleep?.summary?.minutesAsleep);
    if (!end || !Number.isFinite(minutes)) continue;
    // The night belongs to the local day on which the person woke up
    const offset = parseInt(sleep?.interval?.endUtcOffset ?? "0", 10) * 1000;
    const day = key(new Date(Date.parse(end) + offset));
    hours.set(day, Math.round(((hours.get(day) ?? 0) + minutes / 60) * 10) / 10);
  }
  return hours;
}

async function call<T>(url: string, token: string, body?: object): Promise<T> {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json() as Promise<T>;
}

async function rollup(token: string, type: string, field: string, start: Date, end: Date) {
  const values = new Map<string, number>();
  // Some types allow only 14 days per request
  for (let from = start; from < end; from = addDays(from, 14)) {
    const to = new Date(Math.min(addDays(from, 14).getTime(), end.getTime()));
    const data = await call<{ rollupDataPoints?: RollupPoint[] }>(`${API}/${type}/dataPoints:dailyRollUp`, token, {
      range: { start: civil(from), end: civil(to) }, windowSizeDays: 1,
    });
    for (const p of data.rollupDataPoints ?? []) {
      const { year, month, day } = p.civilStartTime.date;
      const total = sumOf(p[field]);
      if (total !== null) values.set(key(new Date(Date.UTC(year, month - 1, day))), total);
    }
  }
  return values;
}

async function sleep(token: string, start: Date) {
  const points: SleepPoint[] = [];
  let page = "";
  do {
    const query = new URLSearchParams({ filter: `sleep.interval.civil_end_time >= "${key(start)}"`, pageSize: "25" });
    if (page) query.set("pageToken", page);
    const data = await call<{ dataPoints?: SleepPoint[]; nextPageToken?: string }>(`${API}/sleep/dataPoints?${query}`, token);
    points.push(...(data.dataPoints ?? []));
    page = data.nextPageToken ?? "";
  } while (page && points.length < 200);
  return sleepByDay(points);
}

/** Newest recorded weight in kg. The API lists newest first. */
async function latestWeight(token: string): Promise<number | null> {
  const data = await call<{ dataPoints?: { weight?: { weightGrams?: number } }[] }>(`${API}/weight/dataPoints?pageSize=1`, token);
  const grams = Number(data.dataPoints?.[0]?.weight?.weightGrams);
  return grams > 0 ? Math.round(grams / 100) / 10 : null;
}

/** 30 days ending today. A failed data type is reported, not invented. */
export async function loadGoogleHealth(token: string, today: string) {
  const last = new Date(`${today}T00:00:00Z`);
  const start = addDays(last, -29), end = addDays(last, 1);
  const results = await Promise.allSettled([
    rollup(token, "steps", "steps", start, end),
    sleep(token, start),
    rollup(token, "total-calories", "totalCalories", start, end),
    rollup(token, "distance", "distance", start, end),
    rollup(token, "active-minutes", "activeMinutes", start, end),
  ]);
  const names = ["steps", "sleep", "calories", "distance", "active minutes"];
  const errors = results.flatMap((r, i) => (r.status === "rejected" ? [`${names[i]}: ${String(r.reason).slice(0, 160)}`] : []));
  const [steps, hours, calories, distance, active] = results.map((r) => (r.status === "fulfilled" ? r.value : new Map<string, number>()));
  const days: DailyMetrics[] = Array.from({ length: 30 }, (_, i) => {
    const d = key(addDays(start, i));
    const mm = distance.get(d), kcal = calories.get(d);
    return {
      date: d,
      steps: steps.get(d) ?? null,
      sleepHours: hours.get(d) ?? null,
      calories: kcal === undefined ? null : Math.round(kcal),
      distanceKm: mm === undefined ? null : Math.round(mm / 100000) / 10,
      activeMinutes: active.get(d) ?? null,
    };
  });
  const weightKg = await latestWeight(token).catch((e) => {
    errors.push(`weight: ${String(e).slice(0, 160)}`);
    return null;
  });
  return { days, errors, weightKg };
}
