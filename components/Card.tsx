"use client";
import { motion } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";

/** Tells the CSS where the cursor is, for the spotlight. */
function trackPointer(e: MouseEvent<HTMLDivElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
}

export function Card({ children, delay = 0, accent = "#a1a1aa", className = "" }:
  { children: ReactNode; delay?: number; accent?: string; className?: string }) {
  return (
    <motion.div
      onMouseMove={trackPointer}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 22, delay } }}
      whileHover={{
        y: -4, scale: 1.015, borderColor: `${accent}99`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 50px -16px ${accent}80`,
        transition: { type: "spring", stiffness: 300, damping: 20 },
      }}
      style={{ "--accent": accent } as React.CSSProperties}
      className={`glass rounded-2xl p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">{children}</p>
);
