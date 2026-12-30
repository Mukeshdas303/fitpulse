"use client";
import { motion } from "framer-motion";
import type { AgentResult, DailyMetrics, ScreenTimeEntry } from "@/lib/types";
import { SleepChart } from "./SleepChart";


const Line = ({ d, colour, width = 3 }: { d: string; colour: string; width?: number }) => (
  <motion.path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round"
    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.3 }} />
);

export function AgentVisual({ result, days, screen }: { result: AgentResult; days: DailyMetrics[]; screen: ScreenTimeEntry[] }) {
  if (result.status !== "ok") return null;
  const week = days.slice(-7);
  const number = (label: string) => parseFloat(result.metrics.find((m) => m.label === label)?.value ?? "");

  switch (result.agent) {
    case "sleep": return <SleepChart days={week} />;
    case "activity": return (
      <div>
        <div className="flex gap-3">
          {week.map((d) => <span key={d.date} className="h-6 w-6 rounded-full"
            style={{ background: "#10F5A0", opacity: Math.max(0.15, Math.min(1, (d.steps ?? 0) / 10000)) }} />)}
        </div>
        <p className="mt-2 text-xs text-zinc-400">Last 7 days · brighter means more steps</p>
      </div>
    );
    case "screen": return (
      <div className="space-y-2">
        {screen.at(-1)?.apps.map((a) => (
          <div key={a.name} className="flex items-center gap-3 text-xs">
            <span className="w-24 truncate">{a.name}</span>
            <motion.span className="h-2 rounded-full" style={{ background: a.unproductive ? "#FFB800" : "#10F5A0" }}
              initial={{ width: 0 }} animate={{ width: `${Math.min(60, a.hours * 18)}%` }} />
            <span>{a.hours} h</span>
          </div>
        ))}
      </div>
    );
    case "body": {
      const bmi = number("BMI");
      const share = Math.min(1, Math.max(0, (bmi - 15) / 25)); // gauge covers BMI 15-40
      return (
        <svg viewBox="0 0 120 70" className="mx-auto h-28">
          <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#ffffff14" strokeWidth="10" strokeLinecap="round" />
          <motion.path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#FF3D71" strokeWidth="10" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ delay: 0.5 }} />
          <text x="60" y="58" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">{bmi}</text>
        </svg>
      );
    }
    case "recovery": return (
      <svg viewBox="0 0 200 50" className="h-20 w-full">
        <Line colour="#8B5CF6" d="M0 25 H60 L70 25 78 8 90 45 100 25 H130 L138 14 146 34 154 25 H200" />
      </svg>
    );
    case "calorie": {
      const burned = days.at(-1)?.calories;
      const target = number("Calorie target");
      if (!burned || !target) return null;
      return (
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 50 50" className="h-24 w-24 -rotate-90">
            <circle cx="25" cy="25" r="20" fill="none" stroke="#ffffff14" strokeWidth="6" />
            <motion.circle cx="25" cy="25" r="20" fill="none" stroke="#FF3D71" strokeWidth="6" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, burned / target) }} transition={{ delay: 0.5 }} />
          </svg>
          <p className="text-sm">{Math.round((burned / target) * 100)}%<br />burned today vs target</p>
        </div>
      );
    }
    case "hydration": {
      // Shows the size of the target on a 4 L scale, not water already drunk
      const level = Math.min(1, number("Water") / 4);
      return (
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 60 90" className="h-32">
            <clipPath id="glass"><path d="M8 5 H52 L46 85 H14 Z" /></clipPath>
            <g clipPath="url(#glass)">
              <motion.g initial={{ y: 90 }} animate={{ y: 85 - level * 75 }} transition={{ delay: 0.5, duration: 1.2 }}>
                <path className="wave" fill="#00E5FF" d="M-60 5 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 V100 H-60 Z" />
                {[18, 30, 40].map((x, i) => <circle key={x} className="bubble" cx={x} cy="70" r={2 + (i % 2)} fill="#fff" style={{ animationDelay: `${i * 0.6}s` }} />)}
              </motion.g>
            </g>
            <path d="M8 5 H52 L46 85 H14 Z" fill="none" stroke="#ffffff66" strokeWidth="2" />
          </svg>
          <p className="text-sm">Today&apos;s target<br /><span className="heading text-3xl font-extrabold">{number("Glasses (250 ml)")}</span> glasses</p>
        </div>
      );
    }
    default: return null;
  }
}
