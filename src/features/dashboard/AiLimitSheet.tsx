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
        <p className="-mt-1 text-mute">
          You&apos;ve used all {AI_DAILY_LIMIT} free AI parses for today. They reset at midnight
          {resetIn && <> (in {resetIn})</>}. You can keep logging right now, no AI needed:
        </p>

        <div className="space-y-3">
          <div className="neu-sm rounded-3xl p-4">
            <p className="font-round text-[17px] font-bold">Type it, instantly</p>
            <p className="mt-1 text-sm text-mute">
              The on-device parser is unlimited and works offline. Try &ldquo;2 rotis, 1 katori urad
              dal, curd&rdquo; or &ldquo;100g paneer bhurji&rdquo;.
            </p>
            <GlassButton variant="primary" size="sm" className="mt-3" onClick={onUseText}>
              Use quick text
            </GlassButton>
          </div>
          <div className="neu-sm rounded-3xl p-4">
            <p className="font-round text-[17px] font-bold">Tap a usual meal</p>
            <p className="mt-1 text-sm text-mute">
              One tap logs your pinned meals. You can pin any logged meal from its detail sheet.
            </p>
            <GlassButton size="sm" className="mt-3" onClick={onUseUsual}>
              <PinIcon className="size-4" /> Show usual meals
            </GlassButton>
          </div>
        </div>

        <p className="text-[13px] text-mute">Unlimited AI parsing is planned for Pro.</p>
      </div>
    </GlassBottomSheet>
  );
}
