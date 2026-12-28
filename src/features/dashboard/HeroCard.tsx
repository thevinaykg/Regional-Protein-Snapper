"use client";

import { GlassCard } from "@/components/glass";
import { ProteinRing } from "./ProteinRing";
import { useT } from "@/lib/i18n";

export interface HeroCardProps {
  protein: number;
  goal: number;
  calories: number;
  macros: { carbs: number; fat: number } | null;
  empty: boolean;
}

export function HeroCard({ protein, goal, calories, macros, empty }: HeroCardProps) {
  const t = useT();
  return (
    <GlassCard variant="strong" padding="md" className="flex flex-col items-center gap-4 rounded-[34px] pb-5 pt-6">
      <ProteinRing current={protein} goal={goal} calories={calories} />
      {macros ? (
        <div className="flex gap-3 text-[14px] font-semibold tnum">
          <p className="glass-inset rounded-full px-4 py-2">Carbs {Math.round(macros.carbs)}g</p>
          <p className="glass-inset rounded-full px-4 py-2">Fat {Math.round(macros.fat)}g</p>
        </div>
      ) : (
        empty && <p className="text-[15px] font-medium text-mute">{t("Snap or type a meal to fill the ring")}</p>
      )}
    </GlassCard>
  );
}
