import { clamp } from "../formulas/sleepScore";
import type { AgentResult, ScreenTimeEntry } from "../types";
import { average, noData, result } from "./common";

export function screenAgent(entries: ScreenTimeEntry[]): AgentResult {
  const week = entries.slice(-7);
  if (week.length === 0) return noData("screen", "No screen time added yet.");

  const hours = average(week.map((e) => e.totalHours));
  const total = week.reduce((a, e) => a + e.totalHours, 0);
  const wasted = week.flatMap((e) => e.apps).filter((a) => a.unproductive).reduce((a, x) => a + x.hours, 0);
  const share = total > 0 ? Math.min(1, wasted / total) : 0;

  const timeScore = clamp(100 - Math.max(0, hours - 2) * 12.5); // 2h = 100, 10h = 0
  const shareScore = clamp(100 - share * 100);
  const advice: string[] = [];
  if (hours > 5) advice.push("Set a daily app limit to bring screen time under 5 hours.");
  if (share > 0.4) advice.push("Move your most distracting apps off the home screen.");

  return result("screen", {
    score: clamp(timeScore * 0.6 + shareScore * 0.4),
    findings: [`${hours.toFixed(1)} h a day, ${Math.round(share * 100)}% unproductive.`],
    advice,
    formula: [
      { label: "Total time (60%)", input: `${hours.toFixed(1)} h`, points: Math.round(timeScore * 0.6) },
      { label: "Productive use (40%)", input: `${Math.round(share * 100)}% unproductive`, points: Math.round(shareScore * 0.4) },
    ],
    metrics: [{ label: "Unproductive", value: `${(wasted / week.length).toFixed(1)} h/day` }],
  });
}
