"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, GlassBottomSheet, GlassButton, ShareIcon, springs } from "@/components/glass";
import { SlidersIcon } from "@/components/FeatureIcons";
import type { DayStat, WeekSummary } from "./stats";
import { shareWeek } from "./shareCard";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n";


/** 5-week calendar heatmap: darker green = closer to (or past) the daily target. */
function Heatmap({ days, today }: { days: DayStat[]; today: string }) {
  const t = useT();
  const locale = useLocale();
  const [y, m, d] = days[0].day.split("-").map(Number);
  const lead = new Date(y, m - 1, d).getDay();
  const cells: Array<DayStat | null> = [...Array(lead).fill(null), ...days];
  return (
    <div>
      <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center font-round text-[12px] font-bold text-mute">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{new Date(2024, 0, 7 + i).toLocaleDateString(locale ?? "en", { weekday: "narrow" })}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="img" aria-label={t("Protein heatmap of the last five weeks")}>
        {cells.map((c, i) =>
          c ? (
            <motion.div
              key={c.day}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...springs.bouncy, delay: Math.min(i, 40) * 0.012 }}
              title={`${c.day}: ${Math.round(c.protein)}g`}
              className={
                "aspect-square rounded-[10px] " +
                (c.entries === 0 ? "glass-inset " : "") +
                (c.day === today ? "ring-2 ring-ink/70 " : "")
              }
              style={
                c.entries === 0
                  ? undefined
                  : {
                      background: `rgb(var(--ink-rgb) / ${c.hit ? 0.88 : 0.1 + Math.min(1, c.ratio) * 0.45})`,
                    }
              }
            />
          ) : (
            <span key={`pad-${i}`} />
          ),
        )}
      </div>
      <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[12px] font-medium text-mute">
        {t("Less")}
        {[0.2, 0.4, 0.6, 1].map((o) => (
          <span key={o} className="size-3.5 rounded-[5px]" style={{ background: `rgb(var(--ink-rgb) / ${o})` }} />
        ))}
        {t("Target hit")}
      </div>
    </div>
  );
}

function Stat({ label, value, unit, sub }: { label: string; value: number | null; unit: string; sub?: string }) {
  return (
    <div className="glass-inset rounded-[22px] px-4 py-3">
      <p className="text-[13px] font-semibold text-mute">{label}</p>
      <p className="mt-0.5 font-round text-[26px] font-bold leading-tight track-title tnum">
        {value === null ? "–" : <AnimatedNumber value={Math.round(value)} />}
        {value !== null && <span className="ml-0.5 text-[15px] font-semibold text-mute">{unit}</span>}
      </p>
      {sub && <p className="text-[12px] font-medium text-mute">{sub}</p>}
    </div>
  );
}

export function InsightsSheet({
  open,
  onClose,
  heat,
  week,
  target,
  streak,
  best,
  today,
  onGoal,
  onBmi,
}: {
  open: boolean;
  onClose: () => void;
  heat: DayStat[];
  week: WeekSummary;
  target: number;
  streak: number;
  best: number;
  today: string;
  onGoal: () => void;
  onBmi: () => void;
}) {
  const [sharing, setSharing] = useState(false);
  const t = useT();
  const locale = useLocale();
  const [note, setNote] = useState("");
  const delta = week.deltaProtein;

  const share = async () => {
    setSharing(true);
    try {
      const r = await shareWeek(week, target, streak);
      setNote(r === "downloaded" ? t("Saved the card to your downloads.") : r === "shared" ? t("Shared.") : "");
    } catch {
      setNote(t("Couldn't make the card. Try again."));
    } finally {
      setSharing(false);
    }
  };

  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Insights")}>
      <div className="space-y-6 pb-2">
        <div className="grid grid-cols-2 gap-3">
          <Stat label={t("Current streak")} value={streak} unit={streak === 1 ? t(" day") : t(" days")} />
          <Stat label={t("Best streak")} value={best} unit={best === 1 ? t(" day") : t(" days")} />
        </div>

        <section aria-labelledby="heat-h">
          <h3 id="heat-h" className="mb-2.5 font-round text-[18px] font-bold track-title">{t("Last 5 weeks")}</h3>
          <Heatmap days={heat} today={today} />
        </section>

        <section aria-labelledby="trend-h">
          <h3 id="trend-h" className="mb-2.5 font-round text-[18px] font-bold track-title">{t("Weekly trends")}</h3>
          {week.loggedDays === 0 ? (
            <p className="glass-inset rounded-[22px] px-4 py-5 text-center text-[15px] text-mute">
              {t("Log a few meals and your weekly averages show up here.")}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Stat
                label={t("Avg protein")}
                value={week.avgProtein}
                unit="g"
                sub={delta === null ? t("{n} days logged", { n: week.loggedDays }) : t("{d}g vs last week", { d: `${delta >= 0 ? "+" : "−"}${Math.abs(Math.round(delta))}` })}
              />
              <Stat label={t("Days on target")} value={week.hitDays} unit="/7" sub={t("Target {n}g", { n: target })} />
              <Stat label={t("Avg calories")} value={week.avgCalories} unit={" " + t("kcal")} />
              <Stat
                label={t("Best day")}
                value={week.best ? week.best.protein : null}
                unit="g"
                sub={week.best ? new Date(week.best.day + "T00:00").toLocaleDateString(locale ?? [], { weekday: "long" }) : undefined}
              />
              {week.avgCarbs !== null && week.avgFat !== null && (
                <>
                  <Stat label={t("Avg carbs")} value={week.avgCarbs} unit="g" />
                  <Stat label={t("Avg fat")} value={week.avgFat} unit="g" />
                </>
              )}
            </div>
          )}
        </section>

        <div className="flex gap-3">
          <GlassButton size="md" className="flex-1" onClick={onGoal}>
            <SlidersIcon className="size-5" /> {t("Goal")} {target}g
          </GlassButton>
          <GlassButton size="md" className="flex-1" onClick={onBmi}>
            {t("BMI")}
          </GlassButton>
        </div>
        <GlassButton variant="primary" size="md" className="w-full" disabled={sharing} onClick={share}>
          <ShareIcon className="size-5" /> {sharing ? t("Making…") : t("Share week")}
        </GlassButton>
        {note && <p role="status" className="-mt-3 text-center text-[13px] font-medium text-mute">{note}</p>}
      </div>
    </GlassBottomSheet>
  );
}
