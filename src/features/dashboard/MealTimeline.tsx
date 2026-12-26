"use client";

import { AnimatePresence } from "motion/react";
import type { FoodEntry } from "@/features/logger/types";
import { MealRow } from "./MealRow";

export function MealTimeline({
  entries,
  onOpen,
  onDelete,
}: {
  entries: FoodEntry[];
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section aria-labelledby="timeline-h">
      <div className="mb-2.5 flex items-baseline justify-between px-1">
        <h2 id="timeline-h" className="font-round text-[22px] font-bold track-title">Today&apos;s log</h2>
        {entries.length > 0 && <p className="text-[13px] text-white/70">Tap to adjust, swipe to delete</p>}
      </div>
      {entries.length === 0 ? (
        <div className="glass glass-clear rounded-glass px-5 py-8 text-center">
          <p className="text-[34px]" aria-hidden>🍽️</p>
          <p className="mt-1 font-round text-lg font-bold track-title">Your plate is empty</p>
          <p className="mt-0.5 text-[15px] text-white/70">Tap a usual meal or type what you ate below.</p>
        </div>
      ) : (
        <div className="relative">
          <span aria-hidden className="absolute bottom-6 left-[8px] top-6 w-px bg-gradient-to-b from-protein/70 via-white/25 to-violet/50" />
          <ul className="flex flex-col gap-2.5 overflow-x-clip p-0">
            <AnimatePresence initial={false} mode="popLayout">
              {[...entries].reverse().map((entry) => (
                <MealRow
                  key={entry.id}
                  entry={entry}
                  onOpen={() => onOpen(entry.id)}
                  onDelete={() => onDelete(entry.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </section>
  );
}
