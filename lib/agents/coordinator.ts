import type { AgentName, AgentResult } from "../types";

// Only these four make up the Fitness Score
const WEIGHTS: Partial<Record<AgentName, number>> = { sleep: 0.35, activity: 0.35, screen: 0.2, body: 0.1 };

export function coordinator(results: AgentResult[]): { score: number | null; actions: string[] } {
  const scored = results.flatMap((r) => {
    const weight = WEIGHTS[r.agent];
    return weight && r.status === "ok" && r.score !== null ? [{ r, weight, score: r.score }] : [];
  });
  // Dividing by the weights present re-weights when an agent has no score
  const total = scored.reduce((a, s) => a + s.weight, 0);
  const score = total ? Math.round(scored.reduce((a, s) => a + s.score * s.weight, 0) / total) : null;

  const find = (name: AgentName) => scored.find((s) => s.r.agent === name)?.score ?? 100;
  const actions: string[] = [];
  if (find("screen") < 60 && find("sleep") < 70)
    actions.push("Stop using your phone 45 minutes before bed; it may be hurting your sleep.");
  for (const s of [...scored].sort((a, b) => a.score - b.score)) actions.push(...s.r.advice.slice(0, 1));
  return { score, actions: actions.slice(0, 3) };
}
