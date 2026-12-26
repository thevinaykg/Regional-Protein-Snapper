"use client";

import { motion } from "motion/react";
import { AnimatedNumber, springs } from "@/components/glass";
import { proteinProgress } from "./selectors";

export interface ProteinRingProps {
  current: number;
  goal: number;
  size?: number;
}

const STROKE = 18;

/** Animated SVG ring. Fills with a spring and glows once the goal is hit. */
export function ProteinRing({ current, goal, size = 208 }: ProteinRingProps) {
  const progress = proteinProgress(current, goal);
  const done = goal > 0 && current >= goal;
  const r = (size - STROKE) / 2;
  const c = size / 2;

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(current)} of ${goal} grams of protein`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b6ffe4" />
            <stop offset="100%" stopColor="#16b981" />
          </linearGradient>
        </defs>
        <g transform={`rotate(-90 ${c} ${c})`}>
          <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth={STROKE} />
          {/* Goal-complete glow: a blurred copy of the arc that pulses */}
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="#5df0b6"
            strokeWidth={STROKE + 8}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ filter: "blur(14px)" }}
            initial={{ opacity: 0 }}
            animate={done ? { opacity: [0.35, 0.8, 0.35] } : { opacity: 0 }}
            transition={done ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
          />
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="url(#ring-grad)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: progress, opacity: progress > 0 ? 1 : 0 }}
            transition={{ pathLength: springs.gentle, opacity: { duration: 0.2 } }}
          />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-baseline gap-0.5">
          <AnimatedNumber
            value={Math.round(current)}
            from={0}
            className="text-5xl font-semibold tracking-tight"
          />
          <span className="text-2xl font-medium text-white/60">g</span>
        </div>
        <span className="mt-1 text-base font-medium text-white/55">/ {goal}g</span>
      </div>
    </div>
  );
}
