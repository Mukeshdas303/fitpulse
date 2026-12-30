"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Card({ children, delay = 0, accent = "#3f3f46", className = "" }:
  { children: ReactNode; delay?: number; accent?: string; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24, delay } }}
      whileHover={{ y: -4, boxShadow: `0 16px 40px -12px ${accent}66`, borderColor: accent }}
      className={`rounded-2xl border border-white/5 bg-card p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">{children}</p>
);
