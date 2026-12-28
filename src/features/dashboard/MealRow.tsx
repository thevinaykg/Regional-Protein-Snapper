"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { TrashIcon, springs } from "@/components/glass";
import type { FoodEntry } from "@/features/logger/types";
import { useFormatQty, useLocale, useT } from "@/lib/i18n";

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
  const t = useT();
  const fq = useFormatQty();
  const locale = useLocale();
  const deleteOpacity = useTransform(x, [-REVEAL, -24, 0], [1, 0.2, 0]);
  const time = new Date(entry.loggedAt).toLocaleTimeString(locale ?? [], { hour: "numeric", minute: "2-digit" });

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
      className="relative list-none pl-7"
    >
      <span
        aria-hidden
        className="glass-sm absolute left-0 top-1/2 grid size-[17px] -translate-y-1/2 place-items-center rounded-full"
      >
        <span className="size-[7px] rounded-full bg-protein-soft" />
      </span>
      <motion.div
        style={{ opacity: deleteOpacity }}
        className="absolute inset-y-0 right-0 flex w-[88px] items-center justify-center"
      >
        <button
          type="button"
          onClick={remove}
          aria-label={t("Delete {name}", { name: entry.name })}
          className="glass-sm glass-press grid size-12 place-items-center rounded-full text-flame outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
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
        aria-label={t("{name}, {qty}, {g} grams protein. Open portion editor", { name: t(entry.name), qty: fq(entry.qty, entry.unit), g: entry.protein })}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
        className="glass-sm glass-press relative rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold leading-tight track-body">{t(entry.name)}</p>
            <p className="mt-0.5 truncate text-[13px] text-mute">
              {fq(entry.qty, entry.unit)}
              {entry.portion && entry.portion !== 1 ? t(" at {n}x", { n: entry.portion }) : ""}, {time}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-round text-[22px] leading-tight font-bold track-title tnum">
              {entry.protein}
              <span className="text-[14px] font-semibold text-protein">g</span>
            </p>
            <p className="text-[13px] text-mute tnum">{entry.calories} {t("kcal")}</p>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}
