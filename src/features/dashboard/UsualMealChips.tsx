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
    <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-6 pt-2 [scroll-padding-inline:1.25rem]">
      {meals.map((meal, i) => {
        const protein = Math.round(meal.items.reduce((s, it) => s + it.protein, 0));
        return (
          <motion.div
            key={meal.id}
            className="snap-start"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...springs.smooth, delay: 0.18 + Math.min(i, 6) * 0.05 }}
          >
            <GlassChip
              onPress={() => onLog(meal)}
              aria-label={t("Log {name}", { name: meal.name })}
              className="flex min-h-[152px] w-[92px] flex-col items-center gap-1 rounded-[26px] px-1.5 pb-3 pt-3.5 text-center"
            >
              <span aria-hidden className="glass-inset grid size-12 place-items-center rounded-full text-[26px] leading-none">
                {foodGlyph(`${meal.name} ${meal.items[0]?.name ?? ""}`)}
              </span>
              {meal.id === suggestedId && (
                <span className="-mb-1 rounded-full bg-protein-soft/15 px-2 text-[10px] font-bold uppercase tracking-wide text-protein">{t("Now")}</span>
              )}
              <span className="mt-1 line-clamp-2 min-h-[2.1em] text-[13px] font-semibold leading-tight">{t(meal.name)}</span>
              <span className="mt-auto font-round text-[14px] font-bold text-protein tnum">{protein}g</span>
            </GlassChip>
          </motion.div>
        );
      })}
    </div>
  );
}
