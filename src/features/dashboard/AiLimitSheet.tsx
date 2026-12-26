"use client";

import { GlassBottomSheet, GlassButton, PinIcon } from "@/components/glass";
import { AI_DAILY_LIMIT } from "@/features/logger/aiTypes";

export function AiLimitSheet({
  open,
  resetIn,
  onClose,
  onUseText,
  onUseUsual,
}: {
  open: boolean;
  resetIn: string;
  onClose: () => void;
  onUseText: () => void;
  onUseUsual: () => void;
}) {
  return (
    <GlassBottomSheet open={open} onClose={onClose} title="Daily AI limit reached">
      <div className="space-y-5">
        <p className="-mt-1 text-white/70">
          You&apos;ve used all {AI_DAILY_LIMIT} free AI parses for today. They reset at midnight
          {resetIn && <> (in {resetIn})</>}. You can keep logging right now, no AI needed:
        </p>

        <div className="space-y-3">
          <div className="rounded-3xl border border-white/15 bg-white/[0.08] p-4">
            <p className="font-semibold">Type it, instantly</p>
            <p className="mt-1 text-sm text-white/60">
              The on-device parser is unlimited and works offline. Try &ldquo;2 rotis, 1 katori urad
              dal, curd&rdquo; or &ldquo;100g paneer bhurji&rdquo;.
            </p>
            <GlassButton variant="primary" size="sm" className="mt-3" onClick={onUseText}>
              Use quick text
            </GlassButton>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/[0.08] p-4">
            <p className="font-semibold">Tap a usual meal</p>
            <p className="mt-1 text-sm text-white/60">
              One tap logs your pinned meals. You can pin any logged meal from its detail sheet.
            </p>
            <GlassButton size="sm" className="mt-3" onClick={onUseUsual}>
              <PinIcon className="size-4" /> Show usual meals
            </GlassButton>
          </div>
        </div>

        <p className="text-xs text-white/45">Unlimited AI parsing is planned for Pro.</p>
      </div>
    </GlassBottomSheet>
  );
}
