"use client";

import { useId } from "react";
import { motion } from "motion/react";
import {
  AnimatedNumber,
  GlassBottomSheet,
  GlassButton,
  PinIcon,
  SparkIcon,
  TrashIcon,
  springs,
} from "@/components/glass";
import { macroTotals } from "./selectors";
import { foodGlyph } from "./glyph";
import { PORTION_OPTIONS } from "@/features/logger/portion";
import type { FoodEntry } from "@/features/logger/types";
import { useFormatQty, useT } from "@/lib/i18n";

function PortionPills({ portion, onPick }: { portion: number; onPick: (m: number) => void }) {
  const t = useT();
  const uid = useId();
  return (
    <div role="group" aria-label={t("Portion size")} className="glass-inset flex gap-1 rounded-full p-1">
      {PORTION_OPTIONS.map((m) => {
        const on = portion === m;
        return (
          <motion.button
            key={m}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if ("vibrate" in navigator) navigator.vibrate?.(6);
              onPick(m);
            }}
            whileTap={{ scale: 0.94 }}
            transition={springs.snappy}
            className={
              "relative h-11 min-w-0 flex-1 rounded-full font-round text-[17px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-protein-soft " +
              (on ? "text-protein" : "text-ink")
            }
          >
            {on && (
              <motion.span
                layoutId={`${uid}-thumb`}
                transition={springs.bouncy}
                aria-hidden
                className="glass-sm absolute inset-0 rounded-full"
              />
            )}
            <span className="relative">{m}x</span>
          </motion.button>
        );
      })}
    </div>
  );
}

function Macros({ entry, big }: { entry: FoodEntry; big?: boolean }) {
  const t = useT();
  const hasMacros = entry.carbs !== undefined && entry.fat !== undefined;
  return (
    <>
      <div className={big ? "grid grid-cols-2 gap-3" : "flex items-baseline gap-4"}>
        <div className={big ? "glass-inset rounded-3xl p-4" : ""}>
          {big && <p className="text-[13px] font-medium text-mute">{t("Protein")}</p>}
          <p
            className={
              big
                ? "mt-0.5 font-round text-[44px] leading-none font-bold track-display tnum text-protein"
                : "font-round text-2xl font-bold track-title tnum text-protein"
            }
          >
            <AnimatedNumber value={entry.protein} decimals={1} />
            <span className="ml-0.5 text-base font-semibold text-protein/80">g</span>
          </p>
        </div>
        <div className={big ? "glass-inset rounded-3xl p-4" : ""}>
          {big && <p className="text-[13px] font-medium text-mute">{t("Calories")}</p>}
          <p
            className={
              big
                ? "mt-0.5 font-round text-[44px] leading-none font-bold track-display tnum"
                : "font-round text-lg font-bold tnum text-ink"
            }
          >
            <AnimatedNumber value={entry.calories} />
            <span className="ml-1 text-base font-semibold text-mute">{t("kcal")}</span>
          </p>
        </div>
      </div>
      {hasMacros && (
        <p className="text-[15px] text-mute">
          <AnimatedNumber value={entry.carbs!} decimals={1} />g {t("carbs")}, <AnimatedNumber value={entry.fat!} decimals={1} />g {t("fat")}
        </p>
      )}
    </>
  );
}

const CONFETTI = [
  ["8%", "30%", "#1c9a73"], ["16%", "8%", "#d9703f"], ["30%", "-2%", "#c9a24a"], ["46%", "-8%", "#8ab4ff"],
  ["64%", "-4%", "#1c9a73"], ["80%", "6%", "#d9703f"], ["92%", "26%", "#c9a24a"], ["88%", "70%", "#8ab4ff"],
  ["10%", "74%", "#c9a24a"], ["52%", "104%", "#1c9a73"],
] as const;

/** The reward moment: a raised pill with the protein you just snapped, and a small burst of confetti. */
function SnappedHero({ total, calories }: { total: number; calories: number }) {
  const t = useT();
  return (
    <div className="relative flex flex-col items-center pt-1">
      {CONFETTI.map(([x, y, color], i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0.8], scale: [0, 1.3, 1], rotate: i * 40 }}
          transition={{ duration: 0.7, delay: 0.15 + i * 0.04 }}
          className="absolute h-2 w-1 rounded-full"
          style={{ left: x, top: y, background: color }}
        />
      ))}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={springs.bouncy}
        className="glass-lg flex flex-col items-center rounded-[40px] px-9 py-3.5"
      >
        <p className="inline-flex items-center gap-1.5 font-round text-[15px] font-bold text-ink">
          <SparkIcon className="size-4 text-protein" /> {t("Protein snapped!")}
        </p>
        <p className="font-round text-[44px] leading-none font-bold track-display tnum text-protein">
          +<AnimatedNumber value={total} decimals={1} />g
        </p>
      </motion.div>
      <p className="mt-2 text-[14px] text-mute tnum">
        {total.toFixed(1)}g {t("protein")}, {Math.round(calories)} {t("kcal")}
      </p>
    </div>
  );
}

const lowConfidence = (e: FoodEntry) => e.confidence !== undefined && e.confidence < 0.6;

export function PortionSheet({
  entries,
  onClose,
  onPortion,
  onPin,
  onDelete,
}: {
  entries: FoodEntry[];
  onClose: () => void;
  onPortion: (id: string, multiplier: number) => void;
  onPin: (entry: FoodEntry) => void;
  onDelete: (id: string) => void;
}) {
  const single = entries.length === 1 ? entries[0] : undefined;
  const t = useT();
  const fq = useFormatQty();
  const totalProtein = entries.reduce((s, e) => s + e.protein, 0);
  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);
  const macroSum = macroTotals(entries);

  return (
    <GlassBottomSheet
      open={entries.length > 0}
      onClose={onClose}
      title={single ? t(single.name) : t("Review {n} items", { n: entries.length })}
    >
      {single && (
        <div className="space-y-6">
          <p className="-mt-1 text-sm text-mute">
            {fq(single.qty, single.unit)}
            {lowConfidence(single) && <span className="ml-2 text-flame">{t("Rough estimate, check the portion")}</span>}
          </p>
          <Macros entry={single} big />
          <PortionPills portion={single.portion ?? 1} onPick={(m) => onPortion(single.id, m)} />
          <div className="flex gap-3">
            <GlassButton onClick={() => onPin(single)} className="flex-1">
              <PinIcon className="size-5" /> {t("Pin as usual")}
            </GlassButton>
            <GlassButton onClick={() => onDelete(single.id)} aria-label={t("Delete meal")} className="text-flame">
              <TrashIcon className="size-5" /> {t("Delete")}
            </GlassButton>
          </div>
        </div>
      )}

      {!single && entries.length > 1 && (
        <div className="space-y-4">
          <SnappedHero total={totalProtein} calories={totalCalories} />
          <ul className="space-y-4">
            {entries.map((e) => (
              <li key={e.id} className="glass-sm flex items-start gap-3 rounded-3xl p-3">
                <span
                  aria-hidden
                  className="glass-inset grid size-12 shrink-0 place-items-center rounded-2xl text-[26px]"
                >
                  {foodGlyph(e.name)}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="truncate font-round text-[16px] font-bold leading-tight">{t(e.name)}</p>
                    <p className="text-[13px] text-mute">
                      {fq(e.qty, e.unit)}
                      {lowConfidence(e) && <span className="ml-1.5 text-flame">{t("Rough guess")}</span>}
                    </p>
                  </div>
                  <PortionPills portion={e.portion ?? 1} onPick={(m) => onPortion(e.id, m)} />
                </div>
                <div className="flex shrink-0 flex-col items-end">
                  <p className="font-round text-[22px] leading-none font-bold track-title tnum">
                    <AnimatedNumber value={e.protein} decimals={1} />
                    <span className="text-[14px] font-semibold text-protein">g</span>
                  </p>
                  <p className="text-[12px] text-mute">{t("protein")}</p>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label={t("Remove {name}", { name: e.name })}
                    className="glass-sm glass-press -mr-1 mt-1 grid size-11 place-items-center rounded-full text-flame outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
                  >
                    <TrashIcon className="size-[18px]" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {/* Pinned so Confirm is always reachable, however many items the AI found. */}
          <div className="sticky bottom-0 z-10 -mx-6 -mb-1 space-y-3 border-t border-[var(--g-edge)] bg-[var(--g-fill-strong)] px-6 pb-1 pt-3 backdrop-blur-xl">
          <p className="text-center text-[14px] font-medium text-ink tnum">
            {t("Total")}: <AnimatedNumber value={totalProtein} decimals={1} />g {t("protein")}
            {macroSum && (
              <>
                , {Math.round(macroSum.carbs)}g {t("carbs")}, {Math.round(macroSum.fat)}g {t("fat")}
              </>
            )}
          </p>
          <GlassButton variant="primary" size="lg" className="w-full justify-center gap-2" onClick={onClose}>
            {t("Confirm & Log")}
            <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[14px] tnum">
              {totalProtein.toFixed(1)}g {t("protein")}
            </span>
          </GlassButton>
          </div>
        </div>
      )}
    </GlassBottomSheet>
  );
}
