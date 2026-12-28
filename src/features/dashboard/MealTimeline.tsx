"use client";

import { AnimatePresence } from "motion/react";
import type { FoodEntry } from "@/features/logger/types";
import { MealRow } from "./MealRow";
import { useT } from "@/lib/i18n";

export function MealTimeline({
  entries,
  onOpen,
  onDelete,
}: {
  entries: FoodEntry[];
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const t = useT();
  return (
    <section aria-labelledby="timeline-h">
      <div className="mb-2.5 flex items-baseline justify-between px-1">
        <h2 id="timeline-h" className="font-round text-[22px] font-bold track-title">{t("Today's log")}</h2>
        {entries.length > 0 && <p className="text-[13px] text-mute">{t("Tap to adjust, swipe to delete")}</p>}
      </div>
      {entries.length === 0 ? (
        <div className="glass-inset rounded-glass px-5 py-8 text-center">
          <p className="text-[34px]" aria-hidden>🍽️</p>
          <p className="mt-1 font-round text-lg font-bold track-title">{t("Your plate is empty")}</p>
          <p className="mt-0.5 text-[15px] text-mute">{t("Tap a usual meal or type what you ate below.")}</p>
        </div>
      ) : (
        <div className="relative">
          <span aria-hidden className="glass-inset absolute bottom-6 left-[5px] top-6 w-[6px] rounded-full" />
          <ul className="-mx-5 flex flex-col gap-4 overflow-x-clip px-5 py-1">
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
