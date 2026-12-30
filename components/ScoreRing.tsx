"use client";
import { motion } from "framer-motion";
import { CountUp } from "./CountUp";

export function ScoreRing({ score }: { score: number | null }) {
  return (
    <div className="relative mx-auto h-52 w-52">
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="ring"><stop stopColor="#34D399" /><stop offset="1" stopColor="#818CF8" /></linearGradient>
        </defs>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="9" />
        <motion.circle
          cx="60" cy="60" r="52" fill="none" stroke="url(#ring)" strokeWidth="9" strokeLinecap="round"
          transform="rotate(-90 60 60)" style={{ filter: "drop-shadow(0 0 6px #34D39988)" }}
          initial={{ pathLength: 0 }} animate={{ pathLength: (score ?? 0) / 100 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-6xl font-bold">{score === null ? "–" : <CountUp value={score} />}</span>
        <span className="text-xs uppercase tracking-widest text-zinc-400">Fitness score</span>
      </div>
    </div>
  );
}
