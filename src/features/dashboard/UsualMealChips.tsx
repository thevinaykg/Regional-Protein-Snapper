"use client";

import { motion } from "motion/react";
import { GlassChip, springs } from "@/components/glass";
import type { UsualMeal } from "@/features/logger/types";
import { foodGlyph } from "./glyph";
import { useT } from "@/lib/i18n";

export function UsualMealChips({
  meals,
  suggestedId,
  onLog,
}: {
  meals: UsualMeal[];
  /** The meal most likely wanted right now; it leads the row with a badge. */
  suggestedId?: string;
  onLog: (meal: UsualMeal) => void;
}) {
  const t = useT();
  if (meals.length === 0) {
    return <p className="text-sm text-mute">{t("Pin a meal from its detail sheet to log it in one tap.")}</p>;
  }
  return (
    <div className="no-scrollbar -mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-3 pt-1 [scroll-padding-inline:1.25rem] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
      {meals.map((meal, i) => {
        const protein = Math.round(meal.items.reduce((s, it) => s + it.protein, 0));
        const suggested = meal.id === suggestedId;
        return (
          <motion.div
            key={meal.id}
            className="snap-start"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...springs.smooth, delay: 0.18 + Math.min(i, 6) * 0.04 }}
          >
            <GlassChip
              onPress={() => onLog(meal)}
              aria-label={t("Log {name}", { name: meal.name })}
              className={
                "flex h-12 items-center gap-2 rounded-full pl-2.5 pr-4 text-left " + (suggested ? "ring-1 ring-ink/45" : "")
              }
            >
              <span aria-hidden className="grid size-8 place-items-center text-[21px] leading-none">
                {foodGlyph(`${meal.name} ${meal.items[0]?.name ?? ""}`)}
              </span>
              <span className="max-w-[9.5rem] truncate text-[14px] font-semibold">{t(meal.name)}</span>
              <span className="font-round text-[14px] font-bold text-mute tnum">{protein}g</span>
              {suggested && <span className="sr-only">{t("Now")}</span>}
            </GlassChip>
          </motion.div>
        );
      })}
    </div>
  );
}
