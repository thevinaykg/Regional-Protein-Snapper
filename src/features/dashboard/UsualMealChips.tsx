"use client";

import { GlassChip } from "@/components/glass";
import type { UsualMeal } from "@/features/logger/types";
import { foodGlyph } from "./glyph";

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
  if (meals.length === 0) {
    return <p className="text-sm text-mute">Pin a meal from its detail sheet to log it in one tap.</p>;
  }
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 py-2 [scroll-padding-inline:1rem]">
      {meals.map((meal) => {
        const protein = Math.round(meal.items.reduce((s, i) => s + i.protein, 0));
        return (
          <GlassChip
            key={meal.id}
            onPress={() => onLog(meal)}
            aria-label={`Log ${meal.name}`}
            className="flex w-[88px] flex-col items-center gap-0.5 rounded-[24px] px-1.5 pb-2.5 pt-3 text-center"
          >
            <span aria-hidden className="text-[30px] leading-none">
              {foodGlyph(`${meal.name} ${meal.items[0]?.name ?? ""}`)}
            </span>
            {meal.id === suggestedId && (
              <span className="-mb-0.5 rounded-full bg-protein-soft/15 px-2 text-[10px] font-bold uppercase tracking-wide text-protein">Now</span>
            )}
            <span className="mt-1 line-clamp-2 min-h-[2.1em] text-[13px] font-semibold leading-tight">{meal.name}</span>
            <span className="font-round text-[13px] font-bold text-protein tnum">{protein}g</span>
          </GlassChip>
        );
      })}
    </div>
  );
}
