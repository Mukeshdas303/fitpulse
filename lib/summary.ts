import { average, present } from "./agents/common";
import type { DailyMetrics } from "./types";

export const isActive = (d: DailyMetrics): boolean => (d.steps ?? 0) >= 7000;

/** Days in a row with 7,000+ steps. An unfinished today doesn't break it. */
export function streak(days: DailyMetrics[]): number {
  const list = [...days].reverse();
  if (list[0] && !isActive(list[0])) list.shift();
  const miss = list.findIndex((d) => !isActive(d));
  return miss === -1 ? list.length : miss;
}

/** Percent change of the last 7 values against the 7 before. */
export function weekChange(values: (number | null)[]): number | null {
  const now = present(values.slice(-7));
  const before = present(values.slice(-14, -7));
  if (!now.length || !before.length || average(before) === 0) return null;
  return Math.round(((average(now) - average(before)) / average(before)) * 100);
}
