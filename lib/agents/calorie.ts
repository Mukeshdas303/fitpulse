import type { AgentResult, Profile } from "../types";
import { noData, result } from "./common";

const MULTIPLIER = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
const PROTEIN = { loss: 2.0, maintain: 1.6, gain: 2.2 };
const ADJUST = { loss: -500, maintain: 0, gain: 300 };

export function calorieAgent(p: Profile | null): AgentResult {
  if (!p || p.heightCm <= 0 || p.weightKg <= 0 || p.age <= 0)
    return noData("calorie", "Complete your profile.");

  // Mifflin-St Jeor
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === "male" ? 5 : -161);
  const tdee = bmr * MULTIPLIER[p.activityLevel];
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  // Safety: no deficit under 18 or underweight, never below BMR
  const unsafe = p.goal === "loss" && (p.age < 18 || bmi < 18.5);
  const goal = unsafe ? "maintain" : p.goal;
  const target = Math.max(bmr, tdee + ADJUST[goal]);
  const weekly = ((target - tdee) * 7) / 7700; // about 7700 kcal per kg

  return result("calorie", {
    findings: unsafe ? ["A calorie deficit isn't advised for you, so this shows maintenance."] : [],
    metrics: [
      { label: "BMR", value: `${Math.round(bmr)} kcal` },
      { label: "Daily energy use", value: `${Math.round(tdee)} kcal` },
      { label: "Calorie target", value: `${Math.round(target)} kcal` },
      { label: "Protein target", value: `${Math.round(p.weightKg * PROTEIN[goal])} g` },
      { label: "Weekly change", value: `${weekly.toFixed(2)} kg` },
    ],
  });
}
