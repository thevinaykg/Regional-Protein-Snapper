"use client";

import { motion } from "motion/react";
import { RepeatIcon } from "@/components/FeatureIcons";
import { springs } from "@/components/glass";
import type { LoggedMeal } from "@/features/logger/suggest";
import { useT } from "@/lib/i18n";

/** Yesterday's meals as pills, one tap to log the same thing again today. */
export function LogAgain({ meals, onLog }: { meals: LoggedMeal[]; onLog: (meal: LoggedMeal) => void }) {
  const t = useT();
  if (meals.length === 0) return null;
  return (
    <section aria-labelledby="again-h">
      <h3 id="again-h" className="text-[13px] font-semibold text-mute">{t("Yesterday")}</h3>
      <div className="no-scrollbar -mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 pt-2 [scroll-padding-inline:1.25rem] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {meals.map((m, i) => (
          <motion.button
            key={m.key}
            type="button"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...springs.smooth, delay: i * 0.05 }}
            whileTap={{ scale: 1.04 }}
            onClick={() => {
              if ("vibrate" in navigator) navigator.vibrate?.(8);
              onLog(m);
            }}
            aria-label={t("Log {meal} again: {items}", { meal: t(m.label), items: m.items.map((e) => t(e.name)).join(", ") })}
            className="glass-sm glass-press flex h-12 shrink-0 snap-start items-center gap-2 rounded-full pl-3.5 pr-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
          >
            <RepeatIcon aria-hidden className="size-4 shrink-0 text-mute" />
            <span className="max-w-[9.5rem] truncate text-[14px] font-semibold">
              {m.items.map((e) => t(e.name)).join(", ")}
            </span>
            <span className="font-round text-[14px] font-bold text-mute tnum">{Math.round(m.protein)}g</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
