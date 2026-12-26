"use client";

import { useId } from "react";
import { motion } from "motion/react";
import {
  AnimatedNumber,
  GlassBottomSheet,
  GlassButton,
  PinIcon,
  TrashIcon,
  springs,
} from "@/components/glass";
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
              (on ? "text-[#2b1400]" : "text-white/85")
            }
          >
            {on && (
              <motion.span
                layoutId={`${uid}-thumb`}
                transition={springs.bouncy}
                aria-hidden
                className="glass glass-amber absolute inset-0 rounded-full"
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
          <p className="-mt-1 text-[15px] text-white/75">
            Estimated by AI and already logged. Adjust any portion, or remove what&apos;s wrong.
          </p>
          <ul className="space-y-3">
            {entries.map((e) => (
              <li key={e.id} className="glass glass-clear space-y-3 rounded-3xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-round text-[17px] font-bold">{e.name}</p>
                    <p className="text-[13px] text-white/70">
                      {formatQty(e.qty, e.unit)}
                      {lowConfidence(e) && <span className="ml-1.5 text-flame">Rough guess</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label={`Remove ${e.name}`}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-flame outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <TrashIcon className="size-4" />
                  </button>
                </div>
                <Macros entry={e} />
                <PortionPills portion={e.portion ?? 1} onPick={(m) => onPortion(e.id, m)} />
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-4 pt-1">
            <p className="font-round text-lg font-bold">
              <span className="text-protein">
                <AnimatedNumber value={totalProtein} decimals={1} />g
              </span>{" "}
              <span className="text-[15px] font-medium text-white/75">protein total</span>
            </p>
            <GlassButton variant="primary" onClick={onClose}>
              Done
            </GlassButton>
          </div>
        </div>
      )}
    </GlassBottomSheet>
  );
}
