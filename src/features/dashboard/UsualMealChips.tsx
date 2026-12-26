"use client";

import { GlassChip } from "@/components/glass";
import type { UsualMeal } from "@/features/logger/types";

export function UsualMealChips({
  meals,
  onLog,
}: {
  meals: UsualMeal[];
  onLog: (meal: UsualMeal) => void;
}) {
  if (meals.length === 0) {
    return <p className="text-sm text-white/50">Pin a meal from its detail sheet to log it in one tap.</p>;
  }
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 py-2 [scroll-padding-inline:1rem]">
      {meals.map((meal) => {
        const protein = Math.round(meal.items.reduce((s, i) => s + i.protein, 0));
        return (
          <GlassChip key={meal.id} onPress={() => onLog(meal)} aria-label={`Log ${meal.name}`}>
            <span className="block text-sm font-semibold leading-tight whitespace-nowrap">{meal.name}</span>
            <span className="block text-xs font-medium text-protein">+{protein}g</span>
          </GlassChip>
        );
      })}
    </div>
  );
}
