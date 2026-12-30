"use client";
import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const STOPS = [[239, 68, 68], [249, 115, 22], [250, 204, 21], [163, 230, 53], [34, 197, 94]]; // red to green

/** Colour at position t (0 to 1) along the red-to-green journey. */
function colourAt(t: number): string {
  const x = Math.min(Math.max(t, 0), 1) * (STOPS.length - 1);
  const i = Math.min(Math.floor(x), STOPS.length - 2);
  const [r, g, b] = STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (x - i)));
  return `rgb(${r},${g},${b})`;
}

/** Point on the ring; 0 is at the top, moving clockwise. */
function point(t: number) {
  const a = t * 2 * Math.PI - Math.PI / 2;
  return { x: +(60 + 50 * Math.cos(a)).toFixed(3), y: +(60 + 50 * Math.sin(a)).toFixed(3) };
}

const statusFor = (s: number): [string, string] =>
  s < 40 ? ["Needs Work", "#EF4444"] : s < 60 ? ["Average", "#F97316"] : s <= 80 ? ["Good", "#A3E635"] : ["Excellent", "#22C55E"];

export function ScoreRing({ score }: { score: number | null }) {
  const [value, setValue] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const controls = animate(0, score ?? 0, reduce ? { duration: 0, onUpdate: setValue }
      : { type: "spring", stiffness: 60, damping: 16, onUpdate: setValue });
    return () => controls.stop();
  }, [score, reduce]);

  const done = Math.min(Math.max(value, 0), 100) / 100;
  const tip = point(done), start = point(0), colour = colourAt(done);
  const [word, wordColour] = statusFor(score ?? 0);
  const parts = Math.ceil(done * 100);

  return (
    <div className="ring-beat relative mx-auto aspect-square w-[min(344px,88vw)]">
      <div className="pulse-glow absolute inset-4 rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${colour}, transparent 70%)` }} />
      <svg viewBox="0 0 120 120" className="relative h-full w-full overflow-visible" role="img" aria-label={`Fitness score ${score ?? "not available"}`}>
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
        {parts > 0 && <circle cx={start.x} cy={start.y} r="6" fill={colourAt(0)} />}
        {Array.from({ length: parts }, (_, i) => {
          const from = point(i / 100), to = point(Math.min((i + 1.3) / 100, done));
          return <path key={i} d={`M${from.x} ${from.y} A50 50 0 0 1 ${to.x} ${to.y}`} fill="none" stroke={colourAt(i / 100)} strokeWidth="12" />;
        })}
        {parts > 0 && <circle cx={tip.x} cy={tip.y} r="6" fill={colour} style={{ filter: `drop-shadow(0 0 5px ${colour}) drop-shadow(0 0 10px ${colour})` }} />}
      </svg>
      <div className="shine absolute inset-0 rounded-full" aria-hidden />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="heading text-[96px] font-extrabold leading-none tabular-nums">{score === null ? "–" : Math.round(value)}</span>
        <span className="mt-2 h-6 font-bold" style={{ color: wordColour }}>{score === null ? "No data" : word}</span>
      </div>
    </div>
  );
}
