"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { TrashIcon, springs } from "@/components/glass";
import { foodGlyph } from "./glyph";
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={springs.smooth}
      className="relative list-none not-first:before:absolute not-first:before:top-0 not-first:before:right-4 not-first:before:left-[76px] not-first:before:z-10 not-first:before:h-px not-first:before:bg-white/10 not-first:before:content-['']"
    >
      <motion.div
        style={{ opacity: deleteOpacity }}
        className="absolute inset-y-0 right-0 flex w-[88px] items-center justify-center"
      >
        <button
          type="button"
          onClick={remove}
          aria-label={`Delete ${entry.name}`}
          className="grid size-12 place-items-center rounded-full bg-flame text-[#2b0a02] shadow-[0_6px_16px_-4px_rgb(255_122_89/0.6)] outline-none focus-visible:ring-2 focus-visible:ring-white/70"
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
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/[0.09] text-[22px] shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
          >
            {foodGlyph(entry.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold leading-tight track-body">{entry.name}</p>
            <p className="mt-0.5 truncate text-[13px] text-white/70">
              {formatQty(entry.qty, entry.unit)}
              {entry.portion && entry.portion !== 1 ? ` at ${entry.portion}x` : ""}, {time}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-round text-[22px] leading-tight font-bold track-title tnum text-protein">
              {entry.protein}
              <span className="text-[14px] font-semibold">g</span>
            </p>
            <p className="text-[13px] text-white/70 tnum">{entry.calories} kcal</p>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}
