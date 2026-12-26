"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { TrashIcon, GlassCard, springs } from "@/components/glass";
import { formatQty } from "@/features/logger/portion";
import type { FoodEntry } from "@/features/logger/types";

const REVEAL = 88; // px of delete button revealed by a short swipe
const FLING_DELETE = 150; // px swipe that deletes outright

export function MealRow({
  entry,
  onOpen,
  onDelete,
}: {
  entry: FoodEntry;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const x = useMotionValue(0);
  const deleteOpacity = useTransform(x, [-REVEAL, -24, 0], [1, 0.2, 0]);
  const time = new Date(entry.loggedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  const remove = () => {
    // Fly off to the left, then drop the entry (the list closes the gap with a layout animation).
    animate(x, -460, springs.snappy);
    window.setTimeout(onDelete, 180);
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
      transition={springs.smooth}
      className="relative list-none"
    >
      <motion.div
        style={{ opacity: deleteOpacity }}
        className="absolute inset-y-0 right-0 flex w-[88px] items-center justify-center"
      >
        <button
          type="button"
          onClick={remove}
          aria-label={`Delete ${entry.name}`}
          className="grid size-12 place-items-center rounded-full border border-red-300/40 bg-red-500/30 text-red-100 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <TrashIcon />
        </button>
      </motion.div>

      <motion.div
        style={{ x, touchAction: "pan-y" }}
        drag="x"
        dragDirectionLock
        dragMomentum={false}
        dragConstraints={{ left: -REVEAL - 60, right: 0 }}
        dragElastic={{ left: 0.15, right: 0.05 }}
        onDragEnd={(_, info) => {
          const dx = info.offset.x;
          if (dx < -FLING_DELETE || info.velocity.x < -900) remove();
          else if (dx < -40) animate(x, -REVEAL, springs.snappy);
          else animate(x, 0, springs.snappy);
        }}
        onTap={() => (x.get() < -10 ? animate(x, 0, springs.snappy) : onOpen())}
        role="button"
        tabIndex={0}
        aria-label={`${entry.name}, ${formatQty(entry.qty, entry.unit)}, ${entry.protein} grams protein. Open portion editor`}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
        className="outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-glass"
      >
        <GlassCard padding="sm" static className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold leading-tight">{entry.name}</p>
            <p className="mt-0.5 truncate text-xs text-white/55">
              {time} · {formatQty(entry.qty, entry.unit)}
              {entry.portion && entry.portion !== 1 ? ` · ${entry.portion}x` : ""}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-semibold leading-tight tabular-nums text-protein">{entry.protein}g</p>
            <p className="text-xs text-white/50 tabular-nums">{entry.calories} kcal</p>
          </div>
        </GlassCard>
      </motion.div>
    </motion.li>
  );
}
