"use client";
import { motion } from "framer-motion";
import { Card, Label } from "./Card";

export function TopActions({ actions }: { actions: string[] }) {
  return (
    <Card delay={0.16} accent="#10F5A0">
      <Label>Top actions</Label>
      {actions.length === 0 && <p className="mt-4">You&apos;re on track. Keep it up.</p>}
      <ol className="mt-4 space-y-3">
        {actions.map((a, i) => (
          <motion.li key={a} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", delay: 0.24 + i * 0.08 }}
            className="flex items-center gap-4 rounded-full border border-white/10 bg-white/5 p-3 pr-6">
            <span className="heading flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 font-bold text-emerald-300">{i + 1}</span>
            <span className="text-base sm:text-lg">{a}</span>
          </motion.li>
        ))}
      </ol>
    </Card>
  );
}
