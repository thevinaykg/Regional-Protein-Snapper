"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, springs } from "@/components/glass";
import { proteinProgress } from "./selectors";

export interface ProteinRingProps {
  current: number;
  goal: number;
  size?: number;
}

const STROKE = 22;

/**
 * The hero: a glass plate seen from above with a turmeric arc around its rim.
 * The arc fills with a spring and turns green with a soft pulse at the goal.
 */
export function ProteinRing({ current, goal, size = 232 }: ProteinRingProps) {
  const uid = useId().replace(/:/g, "");
  const progress = proteinProgress(current, goal);
  const done = goal > 0 && current >= goal;
  const r = (size - STROKE) / 2;
  const c = size / 2;
  const dish = r - STROKE / 2 - 7;

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(current)} of ${goal} grams of protein`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <linearGradient id={`${uid}-amber`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe08a" />
            <stop offset="55%" stopColor="#ffc24b" />
            <stop offset="100%" stopColor="#f08a1c" />
          </linearGradient>
          <linearGradient id={`${uid}-done`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b8ffd9" />
            <stop offset="100%" stopColor="#19b87a" />
          </linearGradient>
          <radialGradient id={`${uid}-dish`} cx="38%" cy="28%" r="85%">
            <stop offset="0%" stopColor="#fff3dc" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#fff3dc" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#10080d" stopOpacity="0.25" />
          </radialGradient>
        </defs>

        {/* Plate: a glass dish the numerals sit on */}
        <circle cx={c} cy={c} r={dish} fill={`url(#${uid}-dish)`} stroke="rgb(255 243 220 / 0.18)" strokeWidth={1} />
        <circle cx={c} cy={c} r={dish - 10} fill="none" stroke="rgb(255 243 220 / 0.07)" strokeWidth={1} />

        <g transform={`rotate(-90 ${c} ${c})`}>
          {/* Track */}
          <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(255 243 220 / 0.1)" strokeWidth={STROKE} />
          <circle cx={c} cy={c} r={r + STROKE / 2 - 0.5} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth={1} />
          <circle cx={c} cy={c} r={r - STROKE / 2 + 0.5} fill="none" stroke="rgb(0 0 0 / 0.25)" strokeWidth={1} />

          {/* Goal glow: a blurred copy of the arc that breathes */}
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="#46e8a0"
            strokeWidth={STROKE + 6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ filter: "blur(16px)" }}
            initial={{ opacity: 0 }}
            animate={done ? { opacity: [0.3, 0.7, 0.3] } : { opacity: 0 }}
            transition={done ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
          />

          {/* Progress arc */}
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={`url(#${uid}-${done ? "done" : "amber"})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: progress, opacity: progress > 0 ? 1 : 0 }}
            transition={{ pathLength: springs.gentle, opacity: { duration: 0.2 } }}
          />
          {/* Specular streak on the outer edge of the arc */}
          <motion.circle
            cx={c}
            cy={c}
            r={r + STROKE / 2 - 3.5}
            fill="none"
            stroke="rgb(255 255 255 / 0.55)"
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: Math.max(0, progress - 0.012), opacity: progress > 0.02 ? 1 : 0 }}
            transition={{ pathLength: springs.gentle, opacity: { duration: 0.2 } }}
          />
        </g>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-baseline">
          <AnimatedNumber
            value={Math.round(current)}
            from={0}
            className="font-round text-[68px] leading-none font-bold track-display tnum"
          />
          <span className="font-round ml-0.5 text-2xl font-semibold text-white/70">g</span>
        </div>
        <span className="mt-1.5 text-[15px] font-medium text-white/70">of {goal}g protein</span>
      </div>
    </div>
  );
}
