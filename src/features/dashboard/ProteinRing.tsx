"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, springs } from "@/components/glass";
import { proteinProgress } from "./selectors";
import { useT } from "@/lib/i18n";

export interface ProteinRingProps {
  current: number;
  goal: number;
  calories?: number;
  size?: number;
}

const STROKE = 16;

/**
 * The hero as a glass dial: a frosted plate with a shallow channel around its edge, a glowing
 * green arc filling the channel, and a clearer pane in the middle that carries the number.
 * The arc and its knob settle with one spring, so they always move together.
 */
export function ProteinRing({ current, goal, calories, size = 252 }: ProteinRingProps) {
  const t = useT();
  const uid = useId().replace(/:/g, "");
  const progress = proteinProgress(current, goal);
  const done = goal > 0 && current >= goal;
  const left = Math.max(0, Math.round(goal - current));
  const c = size / 2;
  const r = c - 32; // middle of the groove

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={t("{n} of {goal} grams of protein", { n: Math.round(current), goal })}
    >
      {/* plate, channel, centre pane: three depths of one material */}
      <div className="glass-lg absolute inset-0 rounded-full" />
      <div className="glass-inset absolute inset-[17px] rounded-full" />
      <div className="glass-sm absolute inset-[48px] rounded-full" />

      {done && (
        <div
          aria-hidden
          className="absolute inset-[17px] animate-breathe rounded-full shadow-[0_0_0_5px_rgb(63_199_154/0.4)]"
        />
      )}

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id={`${uid}-arc`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0f8f68" />
            <stop offset="100%" stopColor="#45d9a6" />
          </linearGradient>
        </defs>
        <g transform={`rotate(-90 ${c} ${c})`}>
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
            style={{ filter: "drop-shadow(0 0 7px rgb(46 200 150 / 0.65))" }}
          />
        </g>
        {/* Knob riding the end of the arc */}
        <motion.g
          style={{ transformOrigin: `${c}px ${c}px` }}
          initial={{ rotate: 0, opacity: 0 }}
          animate={{ rotate: progress * 360, opacity: progress > 0 ? 1 : 0 }}
          transition={{ rotate: springs.gentle, opacity: { duration: 0.2 } }}
        >
          <circle cx={c} cy={c - r} r={5.5} fill="#ffffff" style={{ filter: "drop-shadow(0 1px 3px rgb(10 60 42 / 0.6))" }} />
        </motion.g>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline">
          <AnimatedNumber
            value={Math.round(current)}
            from={0}
            className="font-round text-[52px] leading-none font-bold track-display tnum text-ink"
          />
          <span className="font-round text-[20px] font-bold text-protein">g</span>
        </div>
        <span className="mt-1 text-[14px] font-semibold text-mute">{t("of {goal}g protein", { goal })}</span>
        <span className="mt-0.5 text-[13px] font-medium text-protein tnum">
          {done ? t("Goal reached") : t("{n}g left", { n: left })}
        </span>
        {calories !== undefined && (
          <span className="text-[12px] text-mute tnum">{Math.round(calories).toLocaleString()} kcal</span>
        )}
      </div>
    </div>
  );
}
