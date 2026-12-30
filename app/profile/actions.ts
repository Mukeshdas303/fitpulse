"use server";
import { userClient } from "@/lib/supabase/server";
import type { AppUsage, Profile, ScreenTimeEntry } from "@/lib/types";

export interface UserData { profile: Profile | null; screen: ScreenTimeEntry[] }

/** Row-level security returns only the signed-in user's row. */
export async function getUserData(): Promise<UserData> {
  const supabase = await userClient();
  const { data, error } = await supabase.from("user_data").select("profile, screen").maybeSingle();
  if (error) throw new Error(error.message);
  return { profile: data?.profile ?? null, screen: data?.screen ?? [] };
}

async function save(change: Partial<UserData>): Promise<string> {
  const supabase = await userClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "Please sign in again.";
  const { error } = await supabase.from("user_data").upsert({ id: user.id, ...change });
  return error ? "Couldn't save. Please try again." : "Saved ✓";
}

const num = (f: FormData, k: string) => Number(f.get(k) || 0);
const within = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;
const pick = <T extends string>(v: unknown, list: readonly T[]): T => list.find((x) => x === v) ?? list[0];

export async function saveProfile(_prev: string, f: FormData) {
  const profile: Profile = {
    heightCm: num(f, "height"), weightKg: num(f, "weight"), age: num(f, "age"),
    sex: pick(f.get("sex"), ["male", "female"] as const),
    activityLevel: pick(f.get("activity"), ["sedentary", "light", "moderate", "active"] as const),
    goal: pick(f.get("goal"), ["maintain", "loss", "gain"] as const),
  };
  if (!within(profile.heightCm, 100, 250) || !within(profile.weightKg, 25, 300) || !within(profile.age, 10, 100))
    return "Check height (100-250 cm), weight (25-300 kg) and age (10-100).";
  return save({ profile });
}

export async function saveScreen(_prev: string, f: FormData) {
  const date = String(f.get("date"));
  const totalHours = num(f, "total");
  const apps: AppUsage[] = [0, 1, 2]
    .map((i) => ({ name: String(f.get(`app${i}`) ?? "").trim().slice(0, 30), hours: num(f, `hours${i}`), unproductive: f.get(`bad${i}`) === "on" }))
    .filter((a) => a.name && a.hours > 0);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !within(totalHours, 0, 24)) return "Total hours must be between 0 and 24.";
  if (apps.some((a) => !within(a.hours, 0, 24)) || apps.reduce((s, a) => s + a.hours, 0) > totalHours + 0.01)
    return "App hours can't add up to more than the total.";
  const { screen } = await getUserData();
  const next = [...screen.filter((e) => e.date !== date), { date, totalHours, apps }];
  return save({ screen: next.sort((a, b) => a.date.localeCompare(b.date)).slice(-14) });
}
