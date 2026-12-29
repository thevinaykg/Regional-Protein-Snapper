"use client";

import { useEffect, useId, useMemo } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { springs } from "@/components/glass";
import { proteinProgress } from "./selectors";
import { useT } from "@/lib/i18n";

export interface ProteinVesselProps {
  current: number;
  goal: number;
  /** Rendered height in px; width follows the artwork's proportions. */
  height?: number;
  /** Shows the "N g to go" bracket in the one accent colour while the glass is not full. */
  showGap?: boolean;
}

/* Artwork space: a tapered tumbler, 148 wide and 236 tall. The liquid lives between TOP and BOTTOM. */
const W = 148;
const H = 236;
const TOP = 12;
const BOTTOM = 222;
const OUTLINE = "M7 4 H141 L129.5 212 Q128.6 230 110 230 H38 Q19.4 230 18.5 212 Z";
const INNER = "M10.5 7.5 H137.5 L126.5 211.5 Q125.8 226.5 110 226.5 H38 Q22.2 226.5 21.5 211.5 Z";

function wavePath(amp: number, periods: number, phase: number) {
  const n = 64;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * W * 2;
    const y = Math.sin((x / W) * periods * Math.PI * 2 + phase) * amp;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(2)} `;
  }
  return `${d}L${W * 2} 300 L0 300 Z`;
}

/**
 * The hero: a see-through glass that fills with the day's protein, so the amount is read from the
 * level itself, not from a chart. Tick marks measure it like a kitchen tumbler. The space still
 * empty is bracketed in the accent colour with the grams to go; when the glass is full nothing is
 * left to flag, so the accent disappears.
 */
export function ProteinVessel({ current, goal, height = 236, showGap = true }: ProteinVesselProps) {
  const t = useT();
  const uid = useId().replace(/:/g, "");
  const progress = proteinProgress(current, goal);
  const left = Math.max(0, Math.round(goal - current));
  const p = useMotionValue(0);

  useEffect(() => {
    const controls = animate(p, progress, springs.gentle);
    return () => controls.stop();
  }, [p, progress]);

  const surface = useTransform(p, (v) => BOTTOM - Math.min(1, Math.max(0, v)) * (BOTTOM - TOP));
  const gapTop = `${(TOP / H) * 100}%`;
  const gapHeight = useTransform(p, (v) => `${((1 - Math.min(1, Math.max(0, v))) * (BOTTOM - TOP) / H) * 100}%`);

  const waveA = useMemo(() => wavePath(3.4, 2, 0), []);
  const waveB = useMemo(() => wavePath(2.4, 3, 1.7), []);
  const width = (height * W) / H;

  return (
    <div
      role="img"
      aria-label={t("{n} of {goal} grams of protein", { n: Math.round(current), goal })}
      className="relative shrink-0"
      style={{ width, height }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width={width} height={height} className="absolute inset-0 overflow-visible">
        <defs>
          <clipPath id={`${uid}-in`}>
            <path d={INNER} />
          </clipPath>
          <linearGradient id={`${uid}-glass`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.28" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.72" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.34" />
          </linearGradient>
          <linearGradient id={`${uid}-liq`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--liq-a)" }} />
            <stop offset="1" style={{ stopColor: "var(--liq-b)" }} />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.25" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.7" />
          </linearGradient>
          <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <filter id={`${uid}-shadow`} x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* contact shadow */}
        <ellipse cx={W / 2} cy={H - 2} rx={54} ry={5} fill="rgb(var(--g-shadow) / 0.42)" filter={`url(#${uid}-shadow)`} />

        {/* the glass body */}
        <path d={OUTLINE} fill={`url(#${uid}-glass)`} />

        {/* the liquid, clipped to the inside of the glass */}
        <g clipPath={`url(#${uid}-in)`}>
          <motion.g style={{ y: surface }}>
            <g className="animate-wave-slow" style={{ transformBox: "fill-box" }}>
              <path d={waveB} fill={`url(#${uid}-liq)`} opacity="0.55" />
            </g>
            <g className="animate-wave" style={{ transformBox: "fill-box" }}>
              <path d={waveA} fill={`url(#${uid}-liq)`} />
              <path d={waveA.split(" L" + W * 2)[0]} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" />
            </g>
          </motion.g>
          {/* depth: the liquid darkens toward the bottom and glows at the edges */}
          <rect x="0" y="0" width={W} height={H} fill={`url(#${uid}-glass)`} opacity="0.5" />
        </g>

        {/* measuring ticks, inside the right wall */}
        {[0.25, 0.5, 0.75, 1].map((f) => {
          const y = BOTTOM - f * (BOTTOM - TOP);
          const x2 = 138 - (BOTTOM - y) * 0.052;
          return (
            <line
              key={f}
              x1={x2 - (f === 0.5 || f === 1 ? 16 : 9)}
              x2={x2}
              y1={y}
              y2={y}
              stroke="rgb(var(--ink-rgb) / 0.5)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          );
        })}

        {/* specular highlights and thick glass base */}
        <path d="M24 22 L30 22 L37.5 196 Q37.8 206 33 206 Q28 206 27.6 196 Z" fill="#fff" opacity="0.6" filter={`url(#${uid}-soft)`} />
        <path d="M130 30 L133 30 L127 176 L124.4 176 Z" fill="#fff" opacity="0.35" filter={`url(#${uid}-soft)`} />
        <path d="M21 214 Q22 224 38 224 H110 Q126 224 127 214 Q124 219 110 219 H38 Q24 219 21 214 Z" fill="#fff" opacity="0.4" />
        <ellipse cx={W / 2} cy="6" rx="66" ry="4.6" fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="1.4" />
        <path d={OUTLINE} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>

      {/* the part of the glass still empty, in the one accent colour */}
      {showGap && left > 0 && (
        <motion.div
          aria-hidden
          className="absolute"
          style={{ top: gapTop, height: gapHeight, left: "calc(100% + 6px)" }}
        >
          <div className="h-full w-2 rounded-l-[3px] border-y-2 border-l-2 border-[var(--accent)]" />
        </motion.div>
      )}
    </div>
  );
}
