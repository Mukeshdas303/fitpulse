import { clamp, sleepDurationScore } from "../formulas/sleepScore";
import type { AgentResult } from "../types";
import { noData, result } from "./common";

export interface RecoveryInput {
  lastNightSleep: number | null;
  yesterdaySteps: number | null;
  yesterdayActiveMinutes: number | null;
}

export function recoveryAgent(i: RecoveryInput): AgentResult {
  if (i.lastNightSleep === null || i.yesterdaySteps === null || i.yesterdayActiveMinutes === null)
    return noData("recovery", "Needs last night's sleep and yesterday's activity.");

  const sleep = sleepDurationScore(i.lastNightSleep);
  // A normal goal day (10,000 steps, 30 minutes) is a load of 50
  const load = clamp(25 * (i.yesterdaySteps / 10000 + i.yesterdayActiveMinutes / 30));
  let score = clamp(sleep - 0.3 * load);
  if (i.lastNightSleep < 6) score = Math.min(score, 60);

  const advice = score > 75 ? "Ready for a hard workout." : score >= 50 ? "Choose a moderate workout." : "Rest or take a light walk.";
  return result("recovery", {
    score,
    findings: [`Readiness ${score}/100.`],
    advice: [advice],
    formula: [
      { label: "Sleep score", input: `${i.lastNightSleep} h`, points: sleep },
      { label: "Activity load", input: `${load}`, points: -Math.round(0.3 * load) },
    ],
  });
}
