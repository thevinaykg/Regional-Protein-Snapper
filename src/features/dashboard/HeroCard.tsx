"use client";

import { motion } from "motion/react";
import { AnimatedNumber, springs } from "@/components/glass";
import { ProteinVessel } from "./ProteinVessel";
import { useT } from "@/lib/i18n";

export interface HeroCardProps {
  protein: number;
  goal: number;
  calories: number;
  macros: { carbs: number; fat: number } | null;
  empty: boolean;
}

const VESSEL_H = 236;

/**
 * The one focal point of Home. A see-through glass fills with the day's protein. Two readings sit
 * beside it, each at the height it describes: the grams still to go at the empty top (the only
 * accent colour on screen), and the grams eaten at the liquid below.
 */
export function HeroCard({ protein, goal, calories, macros, empty }: HeroCardProps) {
  const t = useT();
  const done = goal > 0 && protein >= goal;
  const left = Math.max(0, Math.round(goal - protein));
  return (
    <motion.section
      aria-label={t("Protein today")}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.smooth}
      className="flex items-stretch gap-7 pb-2 pl-1"
    >
      <ProteinVessel current={protein} goal={goal} height={VESSEL_H} />

      <div className="relative flex min-w-0 flex-1 flex-col justify-between pl-3" style={{ minHeight: VESSEL_H }}>
        {/* what is left: the accent, and only while there is something left */}
        <div className="min-h-[3.2rem]">
          {!done ? (
            <p className="font-round text-flame">
              <span className="text-[30px] leading-none font-bold track-title tnum">{left}</span>
              <span className="text-[17px] font-bold">g</span>
              <span className="ml-1.5 text-[15px] font-semibold">{t("to go")}</span>
            </p>
          ) : (
            <p className="font-round text-[17px] font-bold text-ink">{t("Goal reached")}</p>
          )}
        </div>

        {/* what is in the glass */}
        <div>
          <div className="flex items-baseline">
            <AnimatedNumber
              value={Math.round(protein)}
              from={0}
              className="font-round text-[68px] leading-[0.9] font-bold track-display tnum text-ink"
            />
            <span className="font-round text-[24px] font-bold text-ink">g</span>
          </div>
          <p className="mt-1.5 text-[15px] font-semibold text-mute">{t("of {goal}g protein", { goal })}</p>
          <p className="mt-0.5 text-[13px] text-mute tnum">
            {empty
              ? t("Snap or type a meal to fill the glass")
              : `${Math.round(calories).toLocaleString()} ${t("kcal")}${
                  macros ? `  ·  ${t("Carbs")} ${Math.round(macros.carbs)}g  ·  ${t("Fat")} ${Math.round(macros.fat)}g` : ""
                }`}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
