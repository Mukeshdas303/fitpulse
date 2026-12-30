export type DataSource = "sample" | "takeout" | "google-health";

/** One day of health data. null means "not recorded", never zero. */
export interface DailyMetrics {
  date: string; // YYYY-MM-DD
  steps: number | null;
  sleepHours: number | null;
  calories: number | null;
  distanceKm: number | null;
  activeMinutes: number | null;
}

export interface HealthData {
  source: DataSource;
  fetchedAt: string;
  days: DailyMetrics[]; // oldest first
}

export interface HealthProvider {
  source: DataSource;
  load(): Promise<HealthData>;
}

export interface AppUsage {
  name: string;
  hours: number;
  unproductive: boolean;
}

export interface ScreenTimeEntry {
  date: string;
  totalHours: number;
  apps: AppUsage[];
}

export interface Profile {
  heightCm: number;
  weightKg: number;
  age: number;
  sex: "male" | "female";
  activityLevel: "sedentary" | "light" | "moderate" | "active";
  goal: "loss" | "maintain" | "gain";
}

export type AgentName =
  | "sleep" | "activity" | "screen" | "body"
  | "recovery" | "calorie" | "hydration" | "air" | "wellbeing";

export interface AgentResult {
  agent: AgentName;
  status: "ok" | "no-data" | "error";
  score: number | null; // 0-100
  findings: string[];
  advice: string[];
  formula: { label: string; input: string; points: number }[];
  metrics: { label: string; value: string }[];
}
