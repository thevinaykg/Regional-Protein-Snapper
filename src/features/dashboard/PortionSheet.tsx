"use client";

import { AnimatedNumber, GlassBottomSheet, GlassButton, PinIcon, TrashIcon } from "@/components/glass";
import { formatQty, PORTION_OPTIONS } from "@/features/logger/portion";
import type { FoodEntry } from "@/features/logger/types";

export function PortionSheet({
  entry,
  onClose,
  onPortion,
  onPin,
  onDelete,
}: {
  entry: FoodEntry | undefined;
  onClose: () => void;
  onPortion: (multiplier: number) => void;
  onPin: () => void;
  onDelete: () => void;
}) {
  const portion = entry?.portion ?? 1;
  return (
    <GlassBottomSheet open={!!entry} onClose={onClose} title={entry?.name ?? ""}>
      {entry && (
        <div className="space-y-6">
          <p className="-mt-1 text-sm text-white/60">{formatQty(entry.qty, entry.unit)}</p>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl border border-white/15 bg-white/[0.08] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-white/50">Protein</p>
              <p className="mt-1 text-4xl font-semibold text-protein">
                <AnimatedNumber value={entry.protein} decimals={1} />
                <span className="ml-0.5 text-lg text-white/60">g</span>
              </p>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/[0.08] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-white/50">Calories</p>
              <p className="mt-1 text-4xl font-semibold">
                <AnimatedNumber value={entry.calories} />
                <span className="ml-1 text-lg text-white/60">kcal</span>
              </p>
            </div>
          </div>

          <div role="group" aria-label="Portion size" className="flex gap-2">
            {PORTION_OPTIONS.map((m) => (
              <GlassButton
                key={m}
                variant={portion === m ? "primary" : "glass"}
                active={portion === m}
                onClick={() => onPortion(m)}
                className="flex-1 px-0 text-lg"
              >
                {m}x
              </GlassButton>
            ))}
          </div>

          <div className="flex gap-3">
            <GlassButton onClick={onPin} className="flex-1">
              <PinIcon className="size-5" /> Pin as usual
            </GlassButton>
            <GlassButton onClick={onDelete} aria-label="Delete meal" className="text-red-200">
              <TrashIcon className="size-5" /> Delete
            </GlassButton>
          </div>
        </div>
      )}
    </GlassBottomSheet>
  );
}
