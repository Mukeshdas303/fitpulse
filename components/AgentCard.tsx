"use client";
import { motion } from "framer-motion";
import type { AgentName, AgentResult } from "@/lib/types";
import { Card, Label } from "./Card";

const COLOURS: Record<AgentName, string> = {
  sleep: "#818CF8", recovery: "#818CF8", activity: "#34D399", screen: "#FBBF24",
  body: "#FB7185", calorie: "#FB7185", hydration: "#22D3EE", air: "#22D3EE", wellbeing: "#818CF8",
};

export function AgentCard({ result, delay }: { result: AgentResult; delay: number }) {
  const colour = COLOURS[result.agent];
  return (
    <Card delay={delay} accent={colour}>
      <div className="flex items-baseline justify-between">
        <Label>{result.agent}</Label>
        {result.score !== null && <span className="text-3xl font-bold tabular-nums">{result.score}</span>}
      </div>
      {result.score !== null && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
          <motion.div className="h-full" style={{ background: colour }}
            initial={{ width: 0 }} animate={{ width: `${result.score}%` }} transition={{ delay, duration: 0.6 }} />
        </div>
      )}
      {result.metrics.map((m) => (
        <p key={m.label} className="mt-2 flex justify-between text-sm">
          <span className="text-zinc-400">{m.label}</span><span className="tabular-nums">{m.value}</span>
        </p>
      ))}
      {result.findings.map((f) => <p key={f} className="mt-2 text-sm">{f}</p>)}
      {result.advice.map((a) => <p key={a} className="mt-2 text-sm text-zinc-400">{a}</p>)}
    </Card>
  );
}
