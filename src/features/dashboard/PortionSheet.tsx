"use client";

import {
  AnimatedNumber,
  GlassBottomSheet,
  GlassButton,
  PinIcon,
  TrashIcon,
} from "@/components/glass";
import { formatQty, PORTION_OPTIONS } from "@/features/logger/portion";
import type { FoodEntry } from "@/features/logger/types";

function PortionPills({ portion, onPick }: { portion: number; onPick: (m: number) => void }) {
  return (
    <div role="group" aria-label="Portion size" className="flex gap-2">
      {PORTION_OPTIONS.map((m) => (
        <GlassButton
          key={m}
          size="sm"
          variant={portion === m ? "primary" : "glass"}
          active={portion === m}
          onClick={() => onPick(m)}
          className="h-11 flex-1 px-0 text-base"
        >
          {m}x
        </GlassButton>
      ))}
    </div>
  );
}

function Macros({ entry, big }: { entry: FoodEntry; big?: boolean }) {
  const hasMacros = entry.carbs !== undefined && entry.fat !== undefined;
  return (
    <>
      <div className={big ? "grid grid-cols-2 gap-4" : "flex items-baseline gap-4"}>
        <div className={big ? "rounded-3xl border border-white/15 bg-white/[0.08] p-4" : ""}>
          {big && <p className="text-xs font-medium uppercase tracking-wider text-white/50">Protein</p>}
          <p className={big ? "mt-1 text-4xl font-semibold text-protein" : "text-2xl font-semibold text-protein"}>
            <AnimatedNumber value={entry.protein} decimals={1} />
            <span className="ml-0.5 text-base text-white/60">g</span>
          </p>
        </div>
        <div className={big ? "rounded-3xl border border-white/15 bg-white/[0.08] p-4" : ""}>
          {big && <p className="text-xs font-medium uppercase tracking-wider text-white/50">Calories</p>}
          <p className={big ? "mt-1 text-4xl font-semibold" : "text-lg font-semibold text-white/85"}>
            <AnimatedNumber value={entry.calories} />
            <span className="ml-1 text-base text-white/60">kcal</span>
          </p>
        </div>
      </div>
      {hasMacros && (
        <p className="text-sm text-white/55">
          <AnimatedNumber value={entry.carbs!} decimals={1} />g carbs ·{" "}
          <AnimatedNumber value={entry.fat!} decimals={1} />g fat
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
          <p className="-mt-1 text-sm text-white/60">
            {formatQty(single.qty, single.unit)}
            {lowConfidence(single) && <span className="ml-2 text-flame">· rough estimate, check the portion</span>}
          </p>
          <Macros entry={single} big />
          <PortionPills portion={single.portion ?? 1} onPick={(m) => onPortion(single.id, m)} />
          <div className="flex gap-3">
            <GlassButton onClick={() => onPin(single)} className="flex-1">
              <PinIcon className="size-5" /> Pin as usual
            </GlassButton>
            <GlassButton onClick={() => onDelete(single.id)} aria-label="Delete meal" className="text-red-200">
              <TrashIcon className="size-5" /> Delete
            </GlassButton>
          </div>
        </div>
      )}

      {!single && entries.length > 1 && (
        <div className="space-y-4">
          <p className="-mt-1 text-sm text-white/60">
            Estimated by AI and already logged. Adjust any portion, or remove what&apos;s wrong.
          </p>
          <ul className="space-y-3">
            {entries.map((e) => (
              <li key={e.id} className="space-y-3 rounded-3xl border border-white/15 bg-white/[0.07] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{e.name}</p>
                    <p className="text-xs text-white/55">
                      {formatQty(e.qty, e.unit)}
                      {lowConfidence(e) && <span className="ml-1.5 text-flame">· rough guess</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label={`Remove ${e.name}`}
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-red-200 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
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
            <p className="text-lg font-semibold">
              <span className="text-protein">
                <AnimatedNumber value={totalProtein} decimals={1} />g
              </span>{" "}
              <span className="text-sm font-medium text-white/55">protein total</span>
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
