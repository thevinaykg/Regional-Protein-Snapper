"use client";

import { motion } from "motion/react";
import { FlameIcon } from "@/components/FeatureIcons";
import { springs } from "@/components/glass";
import type { DayStat } from "./stats";
import { weekdayLetter } from "./stats";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n";

/**
 * The week as seven small glasses, filled to each day's protein. Full means the day hit its target;
 * the same measure as the hero glass, so no chart legend is needed. Tap for full insights.
 */
export function WeekCard({
  days,
  target,
  streak,
  today,
  onOpen,
}: {
  days: DayStat[];
  target: number;
  streak: number;
  today: string;
  onOpen: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const hits = days.filter((d) => d.hit).length;
  return (
    <section aria-labelledby="week-h">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="week-h" className="font-round text-[18px] font-bold track-title">{t("This week")}</h2>
        <p className="text-[13px] font-medium text-mute tnum">{t("{n} of 7 days on target", { n: hits })}</p>
      </div>
      <motion.button
        type="button"
        onClick={onOpen}
        whileTap={{ scale: 0.985 }}
        transition={springs.snappy}
        aria-label={t("Week of protein: {n} of 7 days on target. Open insights.", { n: hits })}
        className="glass block w-full rounded-[28px] px-4 pb-3 pt-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
      >
        <div className="flex h-28 items-end gap-3">
          {days.map((d, i) => {
            const h = d.protein > 0 ? Math.min(100, Math.max(7, (d.protein / target) * 100)) : 0;
            return (
              <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <div className="relative h-full w-full max-w-[34px] overflow-hidden rounded-b-[14px] rounded-t-[6px] border border-[var(--g-edge)] bg-[linear-gradient(90deg,rgb(255_255_255/0.45),rgb(255_255_255/0.08)_40%,rgb(255_255_255/0.28))] shadow-[inset_0_1px_0_var(--g-edge)]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ ...springs.gentle, delay: 0.05 * i }}
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-[var(--liq-a)] to-[var(--liq-b)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex gap-3">
          {days.map((d) => (
            <span
              key={d.day}
              className={
                "flex-1 text-center font-round text-[12px] " + (d.day === today ? "font-bold text-ink" : "font-semibold text-mute")
              }
            >
              {weekdayLetter(d.day, locale)}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[var(--g-line)] pt-3">
          <p className="inline-flex items-center gap-1.5 font-round text-[15px] font-bold">
            <FlameIcon className="size-5" />
            {streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today")}
          </p>
          <p className="text-[13px] font-semibold text-mute">{t("Insights")} ›</p>
        </div>
      </motion.button>
    </section>
  );
}
