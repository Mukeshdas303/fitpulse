import { clamp } from "../formulas/sleepScore";
import type { AgentResult, DailyMetrics } from "../types";
import { average, noData, present, result } from "./common";

export function activityAgent(days: DailyMetrics[]): AgentResult {
  const week = days.slice(-7);
  const steps = present(week.map((d) => d.steps));
  const minutes = present(week.map((d) => d.activeMinutes));
  const calories = present(week.map((d) => d.calories));

  // Steps count 70% (goal 10,000), active minutes 30% (goal 30)
  const parts: { label: string; input: string; value: number; weight: number }[] = [];
  if (steps.length)
    parts.push({ label: "Steps", input: `${Math.round(average(steps))}/day`, value: clamp(average(steps) / 100), weight: 0.7 });
  if (minutes.length)
    parts.push({ label: "Active minutes", input: `${Math.round(average(minutes))}/day`, value: clamp((average(minutes) / 30) * 100), weight: 0.3 });
  if (parts.length === 0) return noData("activity", "No activity recorded.");

  const total = parts.reduce((a, p) => a + p.weight, 0);
  const advice: string[] = [];
  if (steps.length && average(steps) < 10000) advice.push("Add a 20 minute walk to get closer to 10,000 steps.");
  if (minutes.length && average(minutes) < 30) advice.push("Get at least 30 active minutes a day.");

  return result("activity", {
    score: clamp(parts.reduce((a, p) => a + p.value * p.weight, 0) / total),
    findings: parts.map((p) => `${p.label}: ${p.input}`),
    advice,
    formula: parts.map((p) => ({ label: p.label, input: p.input, points: Math.round((p.value * p.weight) / total) })),
    metrics: calories.length ? [{ label: "Calories burned", value: `${Math.round(average(calories))}/day` }] : [],
  });
}
