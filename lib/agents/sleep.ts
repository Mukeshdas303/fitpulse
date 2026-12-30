import { clamp, sleepDurationScore } from "../formulas/sleepScore";
import type { AgentResult, DailyMetrics } from "../types";
import { average, noData, present, result } from "./common";

export function sleepAgent(days: DailyMetrics[]): AgentResult {
  const hours = present(days.slice(-30).map((d) => d.sleepHours));
  if (hours.length === 0) return noData("sleep", "No sleep recorded.");

  const avg = average(hours);
  const spread = Math.sqrt(average(hours.map((h) => (h - avg) ** 2))); // standard deviation
  const recent = hours.slice(-7);
  const earlier = hours.slice(-14, -7);
  const change = earlier.length ? average(recent) - average(earlier) : 0;

  const duration = sleepDurationScore(avg);
  const consistency = clamp(100 - spread * 50); // 2h spread = 0
  const trend = clamp(50 + change * 50); // +1h a week = 100
  const score = clamp(duration * 0.6 + consistency * 0.25 + trend * 0.15);

  const advice: string[] = [];
  if (avg < 7) advice.push("Go to bed 30 minutes earlier to move towards 7 hours of sleep.");
  if (avg > 9) advice.push("Aim for 7 to 9 hours; long sleep can leave you sluggish.");
  if (spread > 1) advice.push("Keep a fixed sleep and wake time, including weekends.");

  return result("sleep", {
    score,
    findings: [`Average sleep ${avg.toFixed(1)} h over ${hours.length} nights.`],
    advice,
    formula: [
      { label: "Duration (60%)", input: `${avg.toFixed(1)} h`, points: Math.round(duration * 0.6) },
      { label: "Consistency (25%)", input: `±${spread.toFixed(1)} h`, points: Math.round(consistency * 0.25) },
      { label: "Trend (15%)", input: `${change.toFixed(1)} h`, points: Math.round(trend * 0.15) },
    ],
  });
}
