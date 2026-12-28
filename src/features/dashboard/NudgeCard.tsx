"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CloseIcon, GlassButton, springs } from "@/components/glass";
import type { Nudge } from "@/features/logger/suggest";
import { useT } from "@/lib/i18n";

/** One quiet line of encouragement, with a one-tap way to act on it. */
export function NudgeCard({
  nudge,
  onAdd,
  onDismiss,
}: {
  nudge: Nudge | null;
  onAdd: (n: Nudge) => void;
  onDismiss: () => void;
}) {
  const t = useT();
  return (
    <AnimatePresence initial={false}>
      {nudge && (
        <motion.div
          key={nudge.kind + nudge.title}
          layout
          initial={{ opacity: 0, height: 0, y: -8 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -8 }}
          transition={springs.smooth}
          role="status"
        >
          <div className="glass-inset flex items-center gap-3 rounded-[26px] py-2.5 pl-4 pr-2">
            {nudge.kind === "done" ? (
              <CheckIcon className="size-6 shrink-0 text-protein" />
            ) : (
              <span aria-hidden className="text-[22px]">{nudge.kind === "remind" ? "📝" : "💡"}</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-round text-[16px] font-bold leading-tight track-title">{nudge.title}</p>
              <p className="text-[13px] font-medium leading-snug text-mute">{nudge.body}</p>
            </div>
            {nudge.suggestion && (
              <GlassButton variant="primary" size="sm" onClick={() => onAdd(nudge)} aria-label={t("Add {name}", { name: nudge.suggestion.label })}>
                {t("Add")}
              </GlassButton>
            )}
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t("Dismiss")}
              className="grid size-11 shrink-0 place-items-center rounded-full text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
