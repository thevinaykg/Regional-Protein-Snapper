"use client";

import { motion } from "motion/react";
import { GlassCard, springs } from "@/components/glass";

/** Liquid Glass shimmer placeholder shown while the AI reads a plate or a sentence. */
export function AnalyzingCard({ previewUrl, label }: { previewUrl?: string; label: string }) {
  return (
    <motion.div
      layout
      exit={{ opacity: 0, scale: 0.96 }}
      transition={springs.smooth}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <GlassCard variant="strong" padding="sm" className="flex items-center gap-4 p-3.5">
        <div className="glass-shimmer size-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-protein-soft">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="size-full object-cover opacity-80" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <p className="font-round text-[15px] font-bold">{label}</p>
          <div className="glass-shimmer h-3 w-4/5 rounded-full" />
          <div className="glass-shimmer h-3 w-3/5 rounded-full" />
        </div>
      </GlassCard>
    </motion.div>
  );
}
