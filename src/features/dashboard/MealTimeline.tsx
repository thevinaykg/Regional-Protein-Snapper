"use client";

import { AnimatePresence } from "motion/react";
import { GlassCard } from "@/components/glass";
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
      <div className="mb-2 flex items-baseline justify-between">
        <h2 id="timeline-h" className="text-lg font-semibold tracking-tight">Today</h2>
        <p className="text-xs text-white/45">Swipe left to delete · tap to adjust</p>
      </div>
      {entries.length === 0 ? (
        <GlassCard variant="subtle" className="text-center text-sm text-white/60">
          Nothing logged yet. Tap a usual meal or type below.
        </GlassCard>
      ) : (
        <ul className="flex flex-col gap-3 overflow-x-clip p-0">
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
      )}
    </section>
  );
}
