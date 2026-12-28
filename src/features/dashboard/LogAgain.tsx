"use client";

import { motion } from "motion/react";
import { RepeatIcon } from "@/components/FeatureIcons";
import { springs } from "@/components/glass";
import type { LoggedMeal } from "@/features/logger/suggest";
import { foodGlyph } from "./glyph";
import { useT } from "@/lib/i18n";

/** Yesterday's meals, one tap to log the same thing again today. */
export function LogAgain({ meals, onLog }: { meals: LoggedMeal[]; onLog: (meal: LoggedMeal) => void }) {
  const t = useT();
  if (meals.length === 0) return null;
  return (
    <section aria-labelledby="again-h">
      <h2 id="again-h" className="px-1 font-round text-[22px] font-bold track-title">{t("Yesterday")}</h2>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-3 [scroll-padding-inline:1rem]">
        {meals.map((m, i) => (
          <motion.button
            key={m.key}
            type="button"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...springs.smooth, delay: i * 0.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              if ("vibrate" in navigator) navigator.vibrate?.(8);
              onLog(m);
            }}
            aria-label={t("Log {meal} again: {items}", { meal: t(m.label), items: m.items.map((e) => t(e.name)).join(", ") })}
            className="glass-sm glass-press w-[168px] shrink-0 snap-start rounded-[24px] p-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
          >
            <span className="flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase tracking-wide text-mute">{t(m.label)}</span>
              <RepeatIcon className="size-4 text-protein" />
            </span>
            <span className="mt-1.5 flex gap-0.5 text-[22px]" aria-hidden>
              {m.items.slice(0, 4).map((e) => (
                <span key={e.id}>{foodGlyph(e.name)}</span>
              ))}
            </span>
            <span className="mt-1 line-clamp-2 min-h-[2.4em] text-[13px] font-semibold leading-tight">
              {m.items.map((e) => t(e.name)).join(", ")}
            </span>
            <span className="font-round text-[15px] font-bold text-protein tnum">{Math.round(m.protein)}g</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
