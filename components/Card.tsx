"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";

export function Card({ children, delay = 0, accent = "#a1a1aa", className = "" }:
  { children: ReactNode; delay?: number; accent?: string; className?: string }) {
  const reduce = useReducedMotion();
  const tiltX = useMotionValue(0), tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX), rotateY = useSpring(tiltY);

  // Moves the spotlight and tilts the card up to 3 degrees
  function move(e: MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    e.currentTarget.style.setProperty("--x", `${x}px`);
    e.currentTarget.style.setProperty("--y", `${y}px`);
    if (reduce) return;
    tiltX.set((0.5 - y / box.height) * 6);
    tiltY.set((x / box.width - 0.5) * 6);
  }

  return (
    <motion.div
      onMouseMove={move}
      onMouseLeave={() => { tiltX.set(0); tiltY.set(0); }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22, delay } }}
      whileHover={{ y: -4, borderColor: `${accent}cc`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 24px 60px -16px ${accent}99` }}
      style={{ "--accent": accent, rotateX, rotateY, transformPerspective: 900 } as never}
      className={`glass rounded-2xl p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">{children}</p>
);
