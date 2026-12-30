import { clamp } from "../formulas/sleepScore";
import type { AgentResult } from "../types";
import { average, noData, result } from "./common";

export interface WellbeingInput {
  ratings: { mood: number; stress: number }[]; // 1-5, oldest first
  sleepHours: number | null;
  steps: number | null;
  screenHours: number | null;
}

export function wellbeingAgent(i: WellbeingInput): AgentResult {
  // Without a check-in we never guess mood from other data
  if (i.ratings.length === 0) return noData("wellbeing", "Add a mood and stress check-in.");

  const recent = i.ratings.slice(-3);
  const mood = average(recent.map((r) => r.mood));
  const stress = average(recent.map((r) => r.stress));
  let score = ((mood - 1) / 4 + (5 - stress) / 4) * 50;
  const reasons = [`Mood ${mood.toFixed(1)}/5, stress ${stress.toFixed(1)}/5.`];
  if (i.sleepHours !== null && i.sleepHours < 6) { score -= 10; reasons.push("Short sleep."); }
  if (i.steps !== null && i.steps < 4000) { score -= 5; reasons.push("Little movement."); }
  if (i.screenHours !== null && i.screenHours > 7) { score -= 5; reasons.push("High screen time."); }
  score = clamp(score);

  const signal = score >= 70 ? "Good" : score >= 45 ? "Watch" : "Low";
  const stayingLow = recent.length === 3 && recent.every((r) => r.mood <= 2 || r.stress >= 4);
  return result("wellbeing", {
    score,
    findings: [...reasons, "This is not a diagnosis."],
    advice: stayingLow
      ? ["Please talk to someone you trust or a professional. Tele-MANAS: 14416."]
      : ["Take a short break, get some daylight and keep a regular bedtime."],
    metrics: [{ label: "Wellbeing signal", value: signal }],
  });
}
