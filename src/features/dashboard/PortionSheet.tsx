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
import { formatQty, PORTION_OPTIONS } from "@/features/logger/portion";
import type { FoodEntry } from "@/features/logger/types";

function PortionPills({ portion, onPick }: { portion: number; onPick: (m: number) => void }) {
  const uid = useId();
  return (
    <div role="group" aria-label="Portion size" className="glass glass-clear flex gap-1 rounded-full p-1">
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
              "relative h-11 min-w-0 flex-1 rounded-full font-round text-[17px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-white/80 " +
              (on ? "text-[#031f27]" : "text-white/85")
            }
          >
            {on && (
              <motion.span
                layoutId={`${uid}-thumb`}
                transition={springs.bouncy}
                aria-hidden
                className="glass glass-accent absolute inset-0 rounded-full"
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
  const hasMacros = entry.carbs !== undefined && entry.fat !== undefined;
  return (
    <>
      <div className={big ? "grid grid-cols-2 gap-3" : "flex items-baseline gap-4"}>
        <div className={big ? "glass glass-clear rounded-3xl p-4" : ""}>
          {big && <p className="text-[13px] font-medium text-white/75">Protein</p>}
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
        <div className={big ? "glass glass-clear rounded-3xl p-4" : ""}>
          {big && <p className="text-[13px] font-medium text-white/75">Calories</p>}
          <p
            className={
              big
                ? "mt-0.5 font-round text-[44px] leading-none font-bold track-display tnum"
                : "font-round text-lg font-bold tnum text-white/90"
            }
          >
            <AnimatedNumber value={entry.calories} />
            <span className="ml-1 text-base font-semibold text-white/70">kcal</span>
          </p>
        </div>
      </div>
      {hasMacros && (
        <p className="text-[15px] text-white/75">
          <AnimatedNumber value={entry.carbs!} decimals={1} />g carbs, <AnimatedNumber value={entry.fat!} decimals={1} />g fat
        </p>
      )}
    </>
  );
}

const CONFETTI = [
  ["8%", "30%", "#5cf0dc"], ["16%", "8%", "#ff8a6b"], ["30%", "-2%", "#ffd36b"], ["46%", "-8%", "#9b7bff"],
  ["64%", "-4%", "#5cf0dc"], ["80%", "6%", "#ff8a6b"], ["92%", "26%", "#ffd36b"], ["88%", "70%", "#9b7bff"],
  ["10%", "74%", "#ffd36b"], ["52%", "104%", "#5cf0dc"],
] as const;

/** The reward moment: a glass bubble with the protein you just snapped, and a small burst of confetti. */
function SnappedHero({ total, calories }: { total: number; calories: number }) {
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
        className="glass glass-clear flex flex-col items-center rounded-[40px] px-9 py-3.5"
      >
        <p className="inline-flex items-center gap-1.5 font-round text-[15px] font-bold text-white/90">
          <SparkIcon className="size-4 text-protein" /> Protein snapped!
        </p>
        <p className="bg-gradient-to-r from-protein via-white to-violet bg-clip-text font-round text-[44px] leading-none font-bold track-display tnum text-transparent">
          +<AnimatedNumber value={total} decimals={1} />g
        </p>
      </motion.div>
      <p className="mt-2 text-[14px] text-white/75 tnum">
        {total.toFixed(1)}g protein, {Math.round(calories)} kcal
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
  const totalProtein = entries.reduce((s, e) => s + e.protein, 0);
  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);
  const macroSum = macroTotals(entries);

  return (
    <GlassBottomSheet
      open={entries.length > 0}
      onClose={onClose}
      title={single ? single.name : `Review ${entries.length} items`}
    >
      {single && (
        <div className="space-y-6">
          <p className="-mt-1 text-sm text-white/75">
            {formatQty(single.qty, single.unit)}
            {lowConfidence(single) && <span className="ml-2 text-flame">Rough estimate, check the portion</span>}
          </p>
          <Macros entry={single} big />
          <PortionPills portion={single.portion ?? 1} onPick={(m) => onPortion(single.id, m)} />
          <div className="flex gap-3">
            <GlassButton onClick={() => onPin(single)} className="flex-1">
              <PinIcon className="size-5" /> Pin as usual
            </GlassButton>
            <GlassButton onClick={() => onDelete(single.id)} aria-label="Delete meal" className="text-flame">
              <TrashIcon className="size-5" /> Delete
            </GlassButton>
          </div>
        </div>
      )}

      {!single && entries.length > 1 && (
        <div className="space-y-4">
          <SnappedHero total={totalProtein} calories={totalCalories} />
          <ul className="space-y-2.5">
            {entries.map((e) => (
              <li key={e.id} className="glass glass-clear flex items-start gap-3 rounded-3xl p-3">
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[26px] shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]"
                >
                  {foodGlyph(e.name)}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="truncate font-round text-[16px] font-bold leading-tight">{e.name}</p>
                    <p className="text-[13px] text-white/70">
                      {formatQty(e.qty, e.unit)}
                      {lowConfidence(e) && <span className="ml-1.5 text-flame">Rough guess</span>}
                    </p>
                  </div>
                  <PortionPills portion={e.portion ?? 1} onPick={(m) => onPortion(e.id, m)} />
                </div>
                <div className="flex shrink-0 flex-col items-end">
                  <p className="font-round text-[22px] leading-none font-bold track-title tnum">
                    <AnimatedNumber value={e.protein} decimals={1} />
                    <span className="text-[14px] font-semibold text-protein">g</span>
                  </p>
                  <p className="text-[12px] text-white/70">protein</p>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label={`Remove ${e.name}`}
                    className="-mr-1 mt-1 grid size-11 place-items-center rounded-full text-flame outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <TrashIcon className="size-[18px]" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-center text-[14px] font-medium text-white/80 tnum">
            Total: <AnimatedNumber value={totalProtein} decimals={1} />g protein
            {macroSum && (
              <>
                , {Math.round(macroSum.carbs)}g carbs, {Math.round(macroSum.fat)}g fat
              </>
            )}
          </p>
          <GlassButton variant="primary" size="lg" className="w-full justify-center gap-2" onClick={onClose}>
            Confirm &amp; Log
            <span className="rounded-full bg-[#031f27]/15 px-2.5 py-0.5 text-[14px] tnum">
              {totalProtein.toFixed(1)}g protein
            </span>
          </GlassButton>
        </div>
      )}
    </GlassBottomSheet>
  );
}
