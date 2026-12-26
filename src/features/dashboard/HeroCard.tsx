"use client";

import { AnimatePresence, motion } from "motion/react";
import { AnimatedNumber, CheckIcon, GlassCard, springs } from "@/components/glass";
import { ProteinRing } from "./ProteinRing";
import { remainingProtein } from "./selectors";

export interface HeroCardProps {
  protein: number;
  goal: number;
  calories: number;
  streak: number;
}

export function HeroCard({ protein, goal, calories, streak }: HeroCardProps) {
  const remaining = remainingProtein(protein, goal);
  const done = remaining === 0;

  return (
    <GlassCard variant="strong" padding="md" className="flex flex-col items-center gap-4">
      <ProteinRing current={protein} goal={goal} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={done ? "done" : "left"}
          initial={{ opacity: 0, y: 8, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.9 }}
          transition={springs.snappy}
          className={
            done
              ? "inline-flex items-center gap-1.5 rounded-full border border-protein/50 bg-protein/25 px-4 py-1.5 text-sm font-semibold shadow-[0_0_24px_-4px_rgb(93_240_182/0.6)]"
              : "inline-flex items-center rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-sm font-semibold"
          }
        >
          {done ? (
            <>
              <CheckIcon className="size-4" /> Goal hit
            </>
          ) : (
            <>
              <AnimatedNumber value={remaining} />g to go
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex w-full items-center justify-center gap-6 text-sm text-white/60">
        <span>
          <AnimatedNumber value={calories} className="font-semibold text-white" /> kcal
        </span>
        {streak > 0 && (
          <span>
            <span className="font-semibold text-white">{streak}</span> day streak
          </span>
        )}
      </div>
    </GlassCard>
  );
}
