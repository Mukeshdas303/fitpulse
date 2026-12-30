"use client";
import { motion } from "framer-motion";
import { Card, Label } from "./Card";

export function TopActions({ actions }: { actions: string[] }) {
  return (
    <Card delay={0.16} accent="#34D399" className="lg:col-span-2">
      <Label>Top actions</Label>
      {actions.length === 0 && <p className="mt-4 text-lg">You&apos;re on track. Keep it up.</p>}
      <ol className="mt-4 space-y-4">
        {actions.map((a, i) => (
          <motion.li key={a} className="flex gap-4 text-lg"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", delay: 0.24 + i * 0.08 }}>
            <span className="text-2xl font-bold text-emerald-400">{i + 1}</span>{a}
          </motion.li>
        ))}
      </ol>
    </Card>
  );
}
