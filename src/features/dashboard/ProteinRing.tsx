"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, springs } from "@/components/glass";
import { proteinProgress } from "./selectors";

export interface ProteinRingProps {
  current: number;
  goal: number;
  calories?: number;
  size?: number;
}

const STROKE = 12;

/** Sine wave path tiled twice across the width so a translateX of one `size` loops seamlessly. */
function wavePath(size: number, amp: number, phase: number) {
  const len = size / 2;
  let d = `M ${-len} 0`;
  for (let i = -1; i < 5; i++) {
    d += ` q ${len / 4} ${-amp * (1 + phase)} ${len / 2} 0 t ${len / 2} 0`;
  }
  return `${d} V 400 H ${-len} Z`;
}

/**
 * Protein ring as a glass sphere: the water inside rises with your protein, and an
 * aqua-to-violet arc circles the rim. Both settle with springs, and the arc glows at the goal.
 */
export function ProteinRing({ current, goal, calories, size = 244 }: ProteinRingProps) {
  const uid = useId().replace(/:/g, "");
  const progress = proteinProgress(current, goal);
  const done = goal > 0 && current >= goal;
  const left = Math.max(0, Math.round(goal - current));
  const r = (size - STROKE) / 2;
  const c = size / 2;
  const ball = r - STROKE / 2 - 8; // sphere radius
  const span = ball * 2;

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(current)} of ${goal} grams of protein`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <linearGradient id={`${uid}-arc`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#8d6bff" />
            <stop offset="55%" stopColor="#3a8dff" />
            <stop offset="100%" stopColor="#5cf0dc" />
          </linearGradient>
          <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ff7e4" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#3a8dff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#6b4fe0" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id={`${uid}-ball`} cx="35%" cy="25%" r="90%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#9fd8ff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#0a1030" stopOpacity="0.35" />
          </radialGradient>
          <clipPath id={`${uid}-clip`}>
            <circle cx={c} cy={c} r={ball} />
          </clipPath>
        </defs>

        {/* Sphere body */}
        <circle cx={c} cy={c} r={ball} fill={`url(#${uid}-ball)`} />

        {/* Water: rises with progress, two waves drift at different speeds */}
        <g clipPath={`url(#${uid}-clip)`}>
          <motion.g
            initial={{ y: span }}
            animate={{ y: (1 - progress) * span }}
            transition={springs.gentle}
          >
            <g transform={`translate(0 ${c - ball})`}>
              <g className="animate-wave-slow" style={{ ["--wave-dx" as string]: `${-size}px` }}>
                <path d={wavePath(size, 7, 0.6)} fill={`url(#${uid}-water)`} opacity={0.55} />
              </g>
              <g className="animate-wave" style={{ ["--wave-dx" as string]: `${-size}px` }}>
                <path d={wavePath(size, 6, 0)} fill={`url(#${uid}-water)`} />
              </g>
            </g>
          </motion.g>
        </g>

        {/* Glass: rim, gloss and a refraction crescent */}
        <circle cx={c} cy={c} r={ball} fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth={1.2} />
        <path
          d={`M ${c - ball * 0.8} ${c - ball * 0.3} A ${ball * 0.84} ${ball * 0.84} 0 0 1 ${c - ball * 0.5} ${c - ball * 0.68}`}
          fill="none"
          stroke="rgb(255 255 255 / 0.55)"
          strokeWidth={3}
          strokeLinecap="round"
        />

        <g transform={`rotate(-90 ${c} ${c})`}>
          <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth={STROKE} />
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="#7dffe8"
            strokeWidth={STROKE + 6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ filter: "blur(14px)" }}
            initial={{ opacity: 0 }}
            animate={done ? { opacity: [0.25, 0.65, 0.25] } : { opacity: 0 }}
            transition={done ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
          />
          <motion.circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={`url(#${uid}-arc)`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: progress, opacity: progress > 0 ? 1 : 0 }}
            transition={{ pathLength: springs.gentle, opacity: { duration: 0.2 } }}
          />
        </g>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center [text-shadow:0_1px_10px_rgb(3_8_30/0.55)]">
        <div className="flex items-baseline">
          <AnimatedNumber
            value={Math.round(current)}
            from={0}
            className="font-round text-[54px] leading-none font-bold track-display tnum"
          />
          <span className="font-round text-[22px] font-bold">g</span>
          <span className="font-round ml-1 text-[19px] font-semibold text-white/80">/ {goal}g</span>
        </div>
        <span className="mt-1 text-[15px] font-semibold text-white/90">protein</span>
        <span className="mt-1 text-[13px] font-medium text-white/85 tnum">
          {done ? "Goal reached" : `${left}g left`}
          {calories !== undefined && `, ${Math.round(calories).toLocaleString()} kcal`}
        </span>
      </div>
    </div>
  );
}
