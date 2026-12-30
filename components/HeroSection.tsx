"use client";
import { motion } from "framer-motion";
import { HeartPulse } from "lucide-react";
import { Card, Label } from "./Card";
import { ScoreRing } from "./ScoreRing";

// One heartbeat per 600 units: flat, dip at 270, peak at 420
const BEAT = "h230 l20 -10 l20 45 l25 -35 h85 l20 -15 l20 -60 l25 75 h155";

export function HeroSection({ score, recovery, steps }: { score: number | null; recovery: number | null; steps: number | null }) {
  const share = steps === null ? 0 : Math.min(1, steps / 10000);
  return (
    <section className="relative py-6">
      <div className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]" aria-hidden>
        <div className="beat-glow absolute left-1/2 top-1/2 h-80 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute top-1/2 h-48 w-full -translate-y-1/2 opacity-30">
          <path className="beat-line" d={`M-600 100 ${BEAT} ${BEAT} ${BEAT}`} fill="none" stroke="#22C55E" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="relative grid grid-cols-2 items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <div className="col-span-2 lg:order-2 lg:col-span-1">
          <ScoreRing score={score} />
          <p className="mt-3 text-center text-sm uppercase tracking-[0.4em] text-white/60">Fitness score</p>
        </div>
        <Card delay={0.2} accent="#8B5CF6" className="w-full text-center lg:order-1 lg:w-44 lg:justify-self-center">
          <HeartPulse className="mx-auto animate-pulse text-violet-400 motion-reduce:animate-none" size={30} />
          <p className="heading mt-2 text-4xl font-extrabold">{recovery ?? "–"}</p>
          <Label>Recovery</Label>
        </Card>
        <Card delay={0.28} accent="#22C55E" className="w-full text-center lg:order-3 lg:w-44 lg:justify-self-center">
          <svg viewBox="0 0 40 40" className="mx-auto h-[30px] w-[30px] -rotate-90">
            <circle cx="20" cy="20" r="16" fill="none" stroke="#ffffff18" strokeWidth="6" />
            <motion.circle cx="20" cy="20" r="16" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ delay: 0.4, duration: 0.9 }} />
          </svg>
          <p className="heading mt-2 text-4xl font-extrabold">{steps === null ? "–" : steps.toLocaleString("en-IN")}</p>
          <Label>Steps · {Math.round(share * 100)}%</Label>
        </Card>
      </div>
    </section>
  );
}
