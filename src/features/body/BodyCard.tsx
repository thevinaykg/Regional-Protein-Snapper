"use client";

import { motion } from "motion/react";
import { springs } from "@/components/glass";
import { bmiCategory, type BodyMetrics } from "./body";
import { useT } from "@/lib/i18n";

/** Home summary: three numbers, or a prompt to add height and weight. The full set lives in the sheet. */
export function BodyCard({ metrics, onOpen }: { metrics: BodyMetrics; onOpen: () => void }) {
  const t = useT();
  const cat = metrics.bmi !== null ? bmiCategory(metrics.bmi) : null;
  const attention = cat !== null && cat.kind !== "healthy";
  const tiles: Array<{ label: string; value: string; unit?: string; hint?: string; flag?: boolean }> = [
    { label: t("BMI"), value: metrics.bmi !== null ? metrics.bmi.toFixed(1) : "–", hint: cat ? t(cat.label) : undefined, flag: attention },
    { label: t("Body fat"), value: metrics.bodyFatPct ? String(metrics.bodyFatPct.value) : "–", unit: metrics.bodyFatPct ? "%" : undefined },
    { label: t("BMR"), value: metrics.bmr ? String(metrics.bmr.value) : "–", unit: metrics.bmr ? t("kcal") : undefined },
  ];
  return (
    <section aria-labelledby="body-h">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="body-h" className="font-round text-[18px] font-bold track-title">{t("Body")}</h2>
        <p className="text-[13px] font-medium text-mute">{metrics.bmi === null ? t("Add your details") : t("All metrics")}</p>
      </div>
      <motion.button
        type="button"
        onClick={onOpen}
        whileTap={{ scale: 0.985 }}
        transition={springs.snappy}
        aria-label={t("Body metrics. Open details.")}
        className="glass block w-full rounded-[28px] px-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
      >
        {metrics.bmi === null ? (
          <p className="py-2 text-center text-[15px] text-mute">{t("Add height and weight to see BMI and more.")}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {tiles.map((x) => (
              <div key={x.label} className="min-w-0 text-center">
                <p className="text-[12px] font-semibold text-mute">{x.label}</p>
                <p className="font-round text-[24px] font-bold leading-tight track-title tnum">
                  {x.value}
                  {x.unit && <span className="ml-0.5 text-[12px] font-semibold text-mute">{x.unit}</span>}
                </p>
                <p className={"h-4 truncate text-[12px] font-semibold " + (x.flag ? "text-flame" : "text-mute")}>{x.hint ?? "\u00A0"}</p>
              </div>
            ))}
          </div>
        )}
      </motion.button>
    </section>
  );
}
