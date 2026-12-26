"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, GlassBottomSheet, GlassButton, ShareIcon, springs } from "@/components/glass";
import { SlidersIcon } from "@/components/FeatureIcons";
import type { DayStat, WeekSummary } from "./stats";
import { shareWeek } from "./shareCard";

const DOW = ["S", "M", "T", "W", "T", "F", "S"];

/** 5-week calendar heatmap: darker green = closer to (or past) the daily target. */
function Heatmap({ days, today }: { days: DayStat[]; today: string }) {
  const [y, m, d] = days[0].day.split("-").map(Number);
  const lead = new Date(y, m - 1, d).getDay();
  const cells: Array<DayStat | null> = [...Array(lead).fill(null), ...days];
  return (
    <div>
      <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center font-round text-[12px] font-bold text-mute">
        {DOW.map((x, i) => (
          <span key={i}>{x}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Protein heatmap of the last five weeks">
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
                (c.entries === 0 ? "neu-inset " : "") +
                (c.day === today ? "ring-2 ring-ink/70 " : "")
              }
              style={
                c.entries === 0
                  ? undefined
                  : {
                      background: `rgb(28 154 115 / ${c.hit ? 1 : 0.18 + Math.min(1, c.ratio) * 0.5})`,
                    }
              }
            />
          ) : (
            <span key={`pad-${i}`} />
          ),
        )}
      </div>
      <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[12px] font-medium text-mute">
        Less
        {[0.2, 0.4, 0.6, 1].map((o) => (
          <span key={o} className="size-3.5 rounded-[5px]" style={{ background: `rgb(28 154 115 / ${o})` }} />
        ))}
        Target hit
      </div>
    </div>
  );
}

function Stat({ label, value, unit, sub }: { label: string; value: number | null; unit: string; sub?: string }) {
  return (
    <div className="neu-inset rounded-[22px] px-4 py-3">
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
}) {
  const [sharing, setSharing] = useState(false);
  const [note, setNote] = useState("");
  const delta = week.deltaProtein;

  const share = async () => {
    setSharing(true);
    try {
      const r = await shareWeek(week, target, streak);
      setNote(r === "downloaded" ? "Saved the card to your downloads." : r === "shared" ? "Shared." : "");
    } catch {
      setNote("Couldn't make the card. Try again.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <GlassBottomSheet open={open} onClose={onClose} title="Insights">
      <div className="space-y-6 pb-2">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Current streak" value={streak} unit={streak === 1 ? " day" : " days"} />
          <Stat label="Best streak" value={best} unit={best === 1 ? " day" : " days"} />
        </div>

        <section aria-labelledby="heat-h">
          <h3 id="heat-h" className="mb-2.5 font-round text-[18px] font-bold track-title">Last 5 weeks</h3>
          <Heatmap days={heat} today={today} />
        </section>

        <section aria-labelledby="trend-h">
          <h3 id="trend-h" className="mb-2.5 font-round text-[18px] font-bold track-title">Weekly trends</h3>
          {week.loggedDays === 0 ? (
            <p className="neu-inset rounded-[22px] px-4 py-5 text-center text-[15px] text-mute">
              Log a few meals and your weekly averages show up here.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Stat
                label="Avg protein"
                value={week.avgProtein}
                unit="g"
                sub={delta === null ? `${week.loggedDays} days logged` : `${delta >= 0 ? "+" : "−"}${Math.abs(Math.round(delta))}g vs last week`}
              />
              <Stat label="Days on target" value={week.hitDays} unit="/7" sub={`Target ${target}g`} />
              <Stat label="Avg calories" value={week.avgCalories} unit=" kcal" />
              <Stat
                label="Best day"
                value={week.best ? week.best.protein : null}
                unit="g"
                sub={week.best ? new Date(week.best.day + "T00:00").toLocaleDateString([], { weekday: "long" }) : undefined}
              />
              {week.avgCarbs !== null && week.avgFat !== null && (
                <>
                  <Stat label="Avg carbs" value={week.avgCarbs} unit="g" />
                  <Stat label="Avg fat" value={week.avgFat} unit="g" />
                </>
              )}
            </div>
          )}
        </section>

        <div className="flex gap-3">
          <GlassButton size="md" className="flex-1" onClick={onGoal}>
            <SlidersIcon className="size-5" /> Goal {target}g
          </GlassButton>
          <GlassButton variant="primary" size="md" className="flex-1" disabled={sharing} onClick={share}>
            <ShareIcon className="size-5" /> {sharing ? "Making…" : "Share week"}
          </GlassButton>
        </div>
        {note && <p role="status" className="-mt-3 text-center text-[13px] font-medium text-mute">{note}</p>}
      </div>
    </GlassBottomSheet>
  );
}
