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
    <GlassCard variant="strong" padding="md" className="flex flex-col items-center gap-5 rounded-[36px] pt-6">
      <ProteinRing current={protein} goal={goal} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={done ? "done" : "left"}
          initial={{ opacity: 0, y: 8, scale: 0.9, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, scale: 0.92, filter: "blur(6px)" }}
          transition={springs.snappy}
          className={
            done
              ? "glass glass-done inline-flex h-11 items-center gap-1.5 rounded-full px-5 font-round text-[17px] font-bold"
              : "glass glass-amber inline-flex h-11 items-center rounded-full px-5 font-round text-[17px] font-bold"
          }
        >
          {done ? (
            <>
              <CheckIcon className="size-5" /> Goal reached
            </>
          ) : (
            <>
              <AnimatedNumber value={remaining} />g to go
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <dl className="flex w-full items-stretch justify-center gap-8 text-center">
        <div>
          <dd className="font-round text-xl font-bold track-title tnum">
            <AnimatedNumber value={calories} />
          </dd>
          <dt className="text-[13px] font-medium text-white/70">kcal today</dt>
        </div>
        {streak > 0 && (
          <div>
            <dd className="font-round text-xl font-bold track-title tnum">{streak}</dd>
            <dt className="text-[13px] font-medium text-white/70">day streak</dt>
          </div>
        )}
      </dl>
    </GlassCard>
  );
}
