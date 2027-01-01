"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, GlassBottomSheet, GlassButton, springs } from "@/components/glass";
import { bmi, bmiCategory, healthyRange, MAX_HEIGHT_CM, MIN_HEIGHT_CM } from "./bmi";
import { useT } from "@/lib/i18n";

interface BmiSheetProps {
  open: boolean;
  onClose: () => void;
  weightKg?: number;
  heightCm?: number;
  onSave: (v: { weightKg: number; heightCm: number }) => void;
}

export function BmiSheet({ open, onClose, ...rest }: BmiSheetProps) {
  const t = useT();
  // The form mounts only while the sheet is open, so it re-seeds from saved values every time.
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("BMI")}>
      <BmiForm {...rest} />
    </GlassBottomSheet>
  );
}

const SCALE_MIN = 15;
const SCALE_MAX = 40;
const pct = (v: number) => Math.min(100, Math.max(0, ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100));

function Field({ label, unit, value, onChange, placeholder }: { label: string; unit: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="block min-w-0 flex-1">
      <span className="text-[13px] font-semibold text-mute">{label}</span>
      <div className="glass-inset mt-1.5 flex h-14 items-center rounded-full px-5">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))}
          inputMode="decimal"
          placeholder={placeholder}
          aria-label={`${label} (${unit})`}
          className="min-w-0 flex-1 bg-transparent font-round text-[22px] font-bold text-ink outline-none placeholder:text-mute/60 tnum"
        />
        <span className="font-round text-[17px] font-semibold text-mute">{unit}</span>
      </div>
    </label>
  );
}

function BmiForm({ weightKg, heightCm, onSave }: Omit<BmiSheetProps, "open" | "onClose">) {
  const t = useT();
  const [weight, setWeight] = useState(weightKg ? String(weightKg) : "");
  const [height, setHeight] = useState(heightCm ? String(heightCm) : "");

  const w = parseFloat(weight);
  const h = parseFloat(height);
  const value = bmi(w, h);
  const cat = value === null ? null : bmiCategory(value);
  const [lo, hi] = Number.isFinite(h) && h >= MIN_HEIGHT_CM && h <= MAX_HEIGHT_CM ? healthyRange(h) : [0, 0];
  const attention = cat !== null && cat.kind !== "healthy";

  return (
    <div className="space-y-5 pb-2">
      <p className="-mt-1 text-[15px] text-mute">{t("Body mass index from your height and weight.")}</p>

      <div className="flex gap-3">
        <Field label={t("Height")} unit={t("cm")} value={height} onChange={setHeight} placeholder="170" />
        <Field label={t("Body weight")} unit={t("kg")} value={weight} onChange={setWeight} placeholder="70" />
      </div>

      <div className="glass-inset rounded-[28px] px-5 py-5 text-center" aria-live="polite">
        <p className="text-[13px] font-semibold text-mute">{t("Your BMI")}</p>
        <p className="font-round text-[56px] font-extrabold leading-none track-display text-protein tnum">
          {value === null ? "–" : <AnimatedNumber value={value} decimals={1} />}
        </p>
        <p className={"mt-1.5 font-round text-[17px] font-bold " + (attention ? "text-flame" : "")}>
          {cat ? t(cat.label) : t("Enter your height and weight")}
        </p>

        <div className="relative mx-1 mt-5 h-2.5 rounded-full bg-ink/10" aria-hidden>
          <span className="absolute inset-y-0 rounded-full bg-ink/25" style={{ left: `${pct(18.5)}%`, width: `${pct(25) - pct(18.5)}%` }} />
          {value !== null && (
            <motion.span
              className="glass-accent absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              initial={false}
              animate={{ left: `${pct(value)}%` }}
              transition={springs.bouncy}
            />
          )}
        </div>
        <div className="relative mx-1 mt-1.5 h-4 text-[11px] font-semibold text-mute tnum" aria-hidden>
          {[18.5, 25, 30].map((n) => (
            <span key={n} className="absolute -translate-x-1/2" style={{ left: `${pct(n)}%` }}>{n}</span>
          ))}
        </div>

        {value !== null && lo > 0 && (
          <p className="mt-2 text-[13px] font-medium text-mute">
            {t("Healthy range for your height: {a}–{b} kg", { a: lo, b: hi })}
          </p>
        )}
      </div>

      <GlassButton
        variant="primary"
        size="lg"
        className="w-full"
        disabled={value === null}
        onClick={() => value !== null && onSave({ weightKg: w, heightCm: h })}
      >
        {t("Save")}
      </GlassButton>
      <p className="text-center text-[12px] text-mute">
        {t("BMI is a rough guide and ignores muscle. Not medical advice.")}
      </p>
    </div>
  );
}
