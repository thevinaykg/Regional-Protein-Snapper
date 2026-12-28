"use client";

import { motion } from "motion/react";
import { FlameIcon } from "@/components/FeatureIcons";
import { springs } from "@/components/glass";
import type { DayStat } from "./stats";
import { weekdayLetter } from "./stats";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n";

/** 7-day protein bars against the daily target. Tap to open the full insights. */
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
  const top = Math.max(target * 1.25, ...days.map((d) => d.protein));
  const hits = days.filter((d) => d.hit).length;
  return (
    <section aria-labelledby="week-h">
      <div className="mb-2.5 flex items-baseline justify-between px-1">
        <h2 id="week-h" className="font-round text-[22px] font-bold track-title">{t("This week")}</h2>
        <p className="text-[13px] font-medium text-mute tnum">{t("{n} of 7 days on target", { n: hits })}</p>
      </div>
      <motion.button
        type="button"
        onClick={onOpen}
        whileTap={{ scale: 0.985 }}
        transition={springs.snappy}
        aria-label={t("Week of protein: {n} of 7 days on target. Open insights.", { n: hits })}
        className="glass block w-full rounded-[28px] p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
      >
        <div className="relative flex h-32 items-end gap-2.5">
          {/* Target line */}
          <div
            aria-hidden
            className="absolute inset-x-0 border-t border-dashed border-mute/45"
            style={{ bottom: `${(target / top) * 100}%` }}
          />
          {days.map((d, i) => {
            const h = d.protein > 0 ? Math.max(6, (d.protein / top) * 100) : 0;
            return (
              <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <div className="glass-inset relative flex h-full w-full items-end overflow-hidden rounded-full p-[3px]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ ...springs.gentle, delay: 0.05 * i }}
                    className={
                      "w-full rounded-full " +
                      (d.hit ? "bg-gradient-to-t from-[#137354] to-[#23a67c]" : "bg-mute/45")
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2.5">
          {days.map((d) => (
            <span
              key={d.day}
              className={
                "flex-1 text-center font-round text-[12px] font-bold " + (d.day === today ? "text-protein" : "text-mute")
              }
            >
              {weekdayLetter(d.day, locale)}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-mute/15 pt-3">
          <p className="inline-flex items-center gap-1.5 font-round text-[15px] font-bold">
            <FlameIcon className={"size-5 " + (streak > 0 ? "text-flame" : "text-mute")} />
            {streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today")}
          </p>
          <p className="text-[13px] font-semibold text-protein">{t("Insights")} ›</p>
        </div>
      </motion.button>
    </section>
  );
}
