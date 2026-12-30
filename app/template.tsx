"use client";
import { MotionConfig, motion } from "framer-motion";

/** Runs on every page change: fade and 8px slide. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}
