"use client";

import { useEffect } from "react";
import { motion, useSpring, useTransform } from "motion/react";

export interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  /** Start from this number on mount (default: `value`, i.e. no intro count). */
  from?: number;
  className?: string;
}

/** Number that springs to its new value, for real-time recalculation feel. */
export function AnimatedNumber({ value, decimals = 0, from, className }: AnimatedNumberProps) {
  const spring = useSpring(from ?? value, { stiffness: 140, damping: 24, mass: 0.9 });
  const text = useTransform(spring, (v) => v.toFixed(decimals));
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  return (
    <motion.span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {text}
    </motion.span>
  );
}
