"use client";

import { GlassCard } from "@/components/glass";
import { ProteinRing } from "./ProteinRing";

export interface HeroCardProps {
  protein: number;
  goal: number;
  calories: number;
  macros: { carbs: number; fat: number } | null;
  empty: boolean;
}

export function HeroCard({ protein, goal, calories, macros, empty }: HeroCardProps) {
  return (
    <GlassCard variant="strong" padding="md" className="flex flex-col items-center gap-3 rounded-[34px] pb-4 pt-6">
      <ProteinRing current={protein} goal={goal} calories={calories} />
      {macros ? (
        <p className="text-[15px] font-medium text-white/80 tnum">
          Carbs: {Math.round(macros.carbs)}g <span aria-hidden className="mx-1.5 text-white/35">|</span> Fat:{" "}
          {Math.round(macros.fat)}g
        </p>
      ) : (
        empty && <p className="text-[15px] font-medium text-white/70">Snap or type a meal to fill the glass</p>
      )}
    </GlassCard>
  );
}
