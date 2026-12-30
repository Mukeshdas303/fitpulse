import type { AgentResult } from "../types";
import { noData, result } from "./common";

export function hydrationAgent(input: { weightKg: number | null; steps: number | null }): AgentResult {
  if (!input.weightKg || input.weightKg <= 0) return noData("hydration", "Add your weight.");
  const workout = input.steps !== null && input.steps > 10000;
  const ml = input.weightKg * 35 + (workout ? 500 : 0);
  return result("hydration", {
    findings: workout ? ["Extra 500 ml for an active day."] : [],
    metrics: [
      { label: "Water", value: `${(ml / 1000).toFixed(1)} L` },
      { label: "Glasses (250 ml)", value: `${Math.ceil(ml / 250)}` },
    ],
  });
}
