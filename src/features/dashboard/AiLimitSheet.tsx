"use client";

import { GlassBottomSheet, GlassButton, PinIcon } from "@/components/glass";
import { AI_DAILY_LIMIT } from "@/features/logger/aiTypes";
import { useT } from "@/lib/i18n";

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
  const t = useT();
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Daily AI limit reached")}>
      <div className="space-y-5">
        <p className="-mt-1 text-mute">
          {t("You've used all {n} free AI parses for today. They reset at midnight{in}. You can keep logging right now, no AI needed:", { n: AI_DAILY_LIMIT, in: resetIn ? ` (${resetIn})` : "" })}
        </p>

        <div className="space-y-3">
          <div className="glass-sm rounded-3xl p-4">
            <p className="font-round text-[17px] font-bold">{t("Type it, instantly")}</p>
            <p className="mt-1 text-sm text-mute">
              {t("The on-device parser is unlimited and works offline. Try “2 rotis, 1 katori urad dal, curd” or “100g paneer bhurji”.")}
            </p>
            <GlassButton variant="primary" size="sm" className="mt-3" onClick={onUseText}>
              {t("Use quick text")}
            </GlassButton>
          </div>
          <div className="glass-sm rounded-3xl p-4">
            <p className="font-round text-[17px] font-bold">{t("Tap a usual meal")}</p>
            <p className="mt-1 text-sm text-mute">
              {t("One tap logs your pinned meals. You can pin any logged meal from its detail sheet.")}
            </p>
            <GlassButton size="sm" className="mt-3" onClick={onUseUsual}>
              <PinIcon className="size-4" /> {t("Show usual meals")}
            </GlassButton>
          </div>
        </div>

        <p className="text-[13px] text-mute">{t("Unlimited AI parsing is planned for Pro.")}</p>
      </div>
    </GlassBottomSheet>
  );
}
