import { clamp } from "../formulas/sleepScore";
import type { AgentResult, Profile } from "../types";
import { noData, result } from "./common";

export function bodyAgent(profile: Profile | null): AgentResult {
  if (!profile || profile.heightCm <= 0 || profile.weightKg <= 0)
    return noData("body", "Add your height and weight.");

  const m2 = (profile.heightCm / 100) ** 2;
  const bmi = profile.weightKg / m2;
  const metrics = [{ label: "BMI", value: bmi.toFixed(1) }];
  // Adult BMI bands do not apply to children
  if (profile.age < 18)
    return result("body", { findings: ["Under 18: ask a doctor to read BMI using age charts."], metrics });

  const category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy" : bmi < 30 ? "Overweight" : "Obese";
  const gap = Math.max(18.5 - bmi, bmi - 24.9, 0);
  const score = clamp(100 - gap * 8);
  metrics.push({ label: "Healthy weight", value: `${Math.round(18.5 * m2)}-${Math.round(24.9 * m2)} kg` });

  return result("body", {
    score,
    findings: [`BMI ${bmi.toFixed(1)}: ${category}.`],
    advice: category === "Healthy" ? [] : ["Talk to a doctor or dietitian about a healthy weight plan."],
    formula: [{ label: "Distance from healthy BMI", input: gap.toFixed(1), points: score }],
    metrics,
  });
}
