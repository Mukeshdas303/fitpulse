"use client";
import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const format = (n: number) =>
      n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1,
      onUpdate: (n) => { if (ref.current) ref.current.textContent = format(n); },
    });
    return () => controls.stop();
  }, [value, decimals, reduce]);
  return <span ref={ref} className="tabular-nums">0</span>;
}
