import type { AgentName, AgentResult } from "../types";

export const average = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;

export const present = (v: (number | null)[]): number[] =>
  v.filter((n): n is number => n !== null);

export function result(agent: AgentName, data: Partial<AgentResult>): AgentResult {
  return { agent, status: "ok", score: null, findings: [], advice: [], formula: [], metrics: [], ...data };
}

export const noData = (agent: AgentName, message: string): AgentResult =>
  result(agent, { status: "no-data", findings: [message] });

/** One failing agent must never stop the others. */
export function runSafely(agent: AgentName, run: () => AgentResult): AgentResult {
  try {
    return run();
  } catch {
    return result(agent, { status: "error", findings: ["This analysis could not run."] });
  }
}
