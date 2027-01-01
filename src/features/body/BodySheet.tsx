"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, GlassBottomSheet, GlassButton, springs } from "@/components/glass";
import {
  SEGMENTS,
  bmiCategory,
  computeBody,
  healthyRange,
  MAX_AGE,
  MAX_HEIGHT_CM,
  MIN_AGE,
  MIN_HEIGHT_CM,
  type BodyInput,
  type Metric,
  type Scan,
  type Segment,
  type Sex,
} from "./body";
import { useT } from "@/lib/i18n";

export interface BodyProfile {
  weightKg?: number;
  heightCm?: number;
  age?: number;
  sex?: Sex;
  scan?: Scan;
}

interface BodySheetProps {
  open: boolean;
  onClose: () => void;
  profile: BodyProfile;
  onSave: (v: BodyProfile) => void;
}

export function BodySheet({ open, onClose, ...rest }: BodySheetProps) {
  const t = useT();
  // The form mounts only while the sheet is open, so it re-seeds from saved values every time.
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Body")}>
      <BodyForm {...rest} />
    </GlassBottomSheet>
  );
}

const SCALE_MIN = 15;
const SCALE_MAX = 40;
const pct = (v: number) => Math.min(100, Math.max(0, ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100));

type Draft = Record<string, string>;
const SCAN_KEYS = ["bodyFatPct", "smmKg", "visceral", "bmr", "tbwL", "icwL", "ecwL", "boneKg", "proteinKg", "mineralKg", "metabolicAge"] as const;

const str = (n: number | undefined) => (n === undefined ? "" : String(n));
const num = (s: string | undefined) => {
  const n = parseFloat(s ?? "");
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

function toDraft(p: BodyProfile): Draft {
  const d: Draft = { w: str(p.weightKg), h: str(p.heightCm), age: str(p.age) };
  for (const k of SCAN_KEYS) d[k] = str(p.scan?.[k]);
  for (const s of SEGMENTS) {
    d[`lean.${s.key}`] = str(p.scan?.lean?.[s.key]);
    d[`fat.${s.key}`] = str(p.scan?.fat?.[s.key]);
  }
  return d;
}

function fromDraft(d: Draft, sex: Sex | undefined): BodyProfile & { scan: Scan } {
  const scan: Scan = {};
  for (const k of SCAN_KEYS) {
    const v = num(d[k]);
    if (v !== undefined) scan[k] = v;
  }
  for (const group of ["lean", "fat"] as const) {
    const seg: Partial<Record<Segment, number>> = {};
    for (const s of SEGMENTS) {
      const v = num(d[`${group}.${s.key}`]);
      if (v !== undefined) seg[s.key] = v;
    }
    if (Object.keys(seg).length) scan[group] = seg;
  }
  return { weightKg: num(d.w), heightCm: num(d.h), age: num(d.age), sex, scan };
}

function Field({ label, unit, value, onChange, placeholder }: { label: string; unit?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block min-w-0">
      <span className="text-[13px] font-semibold text-mute">{label}</span>
      <div className="glass-inset mt-1 flex h-12 items-center rounded-full px-4">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").slice(0, 6))}
          inputMode="decimal"
          placeholder={placeholder ?? "–"}
          aria-label={unit ? `${label} (${unit})` : label}
          className="min-w-0 flex-1 bg-transparent font-round text-[18px] font-bold text-ink outline-none placeholder:text-mute/50 tnum"
        />
        {unit && <span className="font-round text-[14px] font-semibold text-mute">{unit}</span>}
      </div>
    </label>
  );
}

function Tabs<T extends string>({ value, onPick, options, label }: { value: T; onPick: (v: T) => void; options: Array<{ value: T; label: string }>; label: string }) {
  return (
    <div role="group" aria-label={label} className="glass-inset flex gap-1 rounded-full p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(o.value)}
            className={"relative h-10 min-w-0 flex-1 rounded-full font-round text-[14px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-protein-soft " + (on ? "text-white" : "text-mute")}
          >
            {on && <motion.span layoutId={`body-tab-${label}`} transition={springs.bouncy} aria-hidden className="glass-accent absolute inset-0 rounded-full" />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Row({ label, metric, unit, digits = 1 }: { label: string; metric: Metric | null; unit?: string; digits?: number }) {
  const t = useT();
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <span className="text-[15px] font-medium">{label}</span>
      <span className="text-right font-round text-[16px] font-bold tnum">
        {metric ? Number(metric.value.toFixed(digits)) : "–"}
        {metric && unit && <span className="ml-0.5 text-[12px] font-semibold text-mute">{unit}</span>}
        {metric?.source === "est" && <span className="ml-1.5 rounded-full bg-ink/10 px-1.5 py-0.5 align-middle text-[10px] font-bold text-mute">{t("est.")}</span>}
      </span>
    </div>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="glass-inset rounded-[24px] px-4 py-3">
      <h3 className="font-round text-[15px] font-bold track-title">{title}</h3>
      {note && <p className="text-[12px] text-mute">{note}</p>}
      <div className="mt-1 divide-y divide-ink/10">{children}</div>
    </section>
  );
}

function BodyForm({ profile, onSave }: Omit<BodySheetProps, "open" | "onClose">) {
  const t = useT();
  const [tab, setTab] = useState<"summary" | "scan">("summary");
  const [d, setD] = useState<Draft>(() => toDraft(profile));
  const [sex, setSex] = useState<Sex | undefined>(profile.sex);
  const set = (k: string) => (v: string) => setD((x) => ({ ...x, [k]: v }));

  const next = fromDraft(d, sex);
  const input: BodyInput = next;
  const x = computeBody(input);
  const cat = x.bmi !== null ? bmiCategory(x.bmi) : null;
  const attention = cat !== null && cat.kind !== "healthy";
  const [lo, hi] = next.heightCm && next.heightCm >= MIN_HEIGHT_CM && next.heightCm <= MAX_HEIGHT_CM ? healthyRange(next.heightCm) : [0, 0];
  const ageBad = d.age !== "" && !(next.age && next.age >= MIN_AGE && next.age <= MAX_AGE);
  const hasSeg = SEGMENTS.some((s) => next.scan.lean?.[s.key] !== undefined || next.scan.fat?.[s.key] !== undefined);
  const needs = x.bmi !== null && (!next.age || !sex);

  return (
    <div className="space-y-4 pb-2">
      <div className="grid grid-cols-3 gap-2.5">
        <Field label={t("Height")} unit={t("cm")} value={d.h} onChange={set("h")} placeholder="170" />
        <Field label={t("Weight")} unit={t("kg")} value={d.w} onChange={set("w")} placeholder="70" />
        <Field label={t("Age")} value={d.age} onChange={set("age")} placeholder="30" />
      </div>
      {ageBad && <p className="-mt-2 text-[12px] font-medium text-flame">{t("Age should be between {a} and {b}", { a: MIN_AGE, b: MAX_AGE })}</p>}
      <Tabs<Sex>
        label={t("Sex")}
        value={sex ?? ("" as Sex)}
        onPick={setSex}
        options={[
          { value: "male", label: t("Male") },
          { value: "female", label: t("Female") },
        ]}
      />

      <Tabs<"summary" | "scan">
        label={t("View")}
        value={tab}
        onPick={setTab}
        options={[
          { value: "summary", label: t("Summary") },
          { value: "scan", label: t("Enter scan values") },
        ]}
      />

      {tab === "summary" ? (
        <div className="space-y-3">
          <div className="glass-inset rounded-[28px] px-5 py-5 text-center" aria-live="polite">
            <p className="text-[13px] font-semibold text-mute">{t("Your BMI")}</p>
            <p className="font-round text-[52px] font-extrabold leading-none track-display text-protein tnum">
              {x.bmi === null ? "–" : <AnimatedNumber value={x.bmi} decimals={1} />}
            </p>
            <p className={"mt-1.5 font-round text-[17px] font-bold " + (attention ? "text-flame" : "")}>
              {cat ? t(cat.label) : t("Enter your height and weight")}
            </p>
            <div className="relative mx-1 mt-4 h-2.5 rounded-full bg-ink/10" aria-hidden>
              <span className="absolute inset-y-0 rounded-full bg-ink/25" style={{ left: `${pct(18.5)}%`, width: `${pct(25) - pct(18.5)}%` }} />
              {x.bmi !== null && (
                <motion.span
                  className="glass-accent absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  initial={false}
                  animate={{ left: `${pct(x.bmi)}%` }}
                  transition={springs.bouncy}
                />
              )}
            </div>
            <div className="relative mx-1 mt-1.5 h-4 text-[11px] font-semibold text-mute tnum" aria-hidden>
              {[18.5, 25, 30].map((n) => (
                <span key={n} className="absolute -translate-x-1/2" style={{ left: `${pct(n)}%` }}>{n}</span>
              ))}
            </div>
            {x.bmi !== null && lo > 0 && (
              <p className="mt-2 text-[13px] font-medium text-mute">{t("Healthy range for your height: {a}–{b} kg", { a: lo, b: hi })}</p>
            )}
          </div>

          {needs && <p className="px-1 text-[13px] text-mute">{t("Add age and sex to estimate body fat, BMR and body water.")}</p>}

          <Group title={t("Composition")}>
            <Row label={t("Body fat")} metric={x.bodyFatPct} unit="%" />
            <Row label={t("Fat mass")} metric={x.fatMassKg} unit={t("kg")} />
            <Row label={t("Lean body mass")} metric={x.leanMassKg} unit={t("kg")} />
            <Row label={t("Skeletal muscle mass")} metric={x.smmKg} unit={t("kg")} />
            <Row label={t("Bone mass")} metric={x.boneKg} unit={t("kg")} />
            <Row label={t("Protein mass")} metric={x.proteinKg} unit={t("kg")} />
            <Row label={t("Mineral mass")} metric={x.mineralKg} unit={t("kg")} />
          </Group>

          <Group title={t("Metabolism")}>
            <Row label={t("BMR")} metric={x.bmr} unit={t("kcal")} digits={0} />
            <Row label={t("Metabolic age")} metric={x.metabolicAge} unit={t("yrs")} digits={0} />
            <Row label={t("Visceral fat level")} metric={x.visceral} digits={0} />
          </Group>

          <Group title={t("Body water")}>
            <Row label={t("Total body water")} metric={x.tbwL} unit="L" />
            <Row label={t("Intracellular (ICW)")} metric={x.icwL} unit="L" />
            <Row label={t("Extracellular (ECW)")} metric={x.ecwL} unit="L" />
          </Group>

          {hasSeg && (
            <Group title={t("Segmental analysis")} note={t("Lean / fat, kg")}>
              {SEGMENTS.map((s) => (
                <div key={s.key} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="text-[15px] font-medium">{t(s.label)}</span>
                  <span className="font-round text-[16px] font-bold tnum">
                    {next.scan.lean?.[s.key] ?? "–"} <span className="text-mute">/</span> {next.scan.fat?.[s.key] ?? "–"}
                  </span>
                </div>
              ))}
            </Group>
          )}

          <p className="px-1 text-[12px] text-mute">
            {t("“est.” values are formula estimates from height, weight, age and sex. Enter scan values for exact numbers.")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="px-1 text-[13px] text-mute">{t("Copy numbers from a gym body scan. They replace the estimates. Leave blank what you don't have.")}</p>
          <Group title={t("Composition")}>
            <div className="grid grid-cols-2 gap-2.5 py-2">
              <Field label={t("Body fat %")} unit="%" value={d.bodyFatPct} onChange={set("bodyFatPct")} />
              <Field label={t("Skeletal muscle")} unit={t("kg")} value={d.smmKg} onChange={set("smmKg")} />
              <Field label={t("Bone mass")} unit={t("kg")} value={d.boneKg} onChange={set("boneKg")} />
              <Field label={t("Protein mass")} unit={t("kg")} value={d.proteinKg} onChange={set("proteinKg")} />
              <Field label={t("Mineral mass")} unit={t("kg")} value={d.mineralKg} onChange={set("mineralKg")} />
            </div>
          </Group>
          <Group title={t("Metabolism")}>
            <div className="grid grid-cols-2 gap-2.5 py-2">
              <Field label={t("BMR")} unit={t("kcal")} value={d.bmr} onChange={set("bmr")} />
              <Field label={t("Metabolic age")} unit={t("yrs")} value={d.metabolicAge} onChange={set("metabolicAge")} />
              <Field label={t("Visceral fat level")} value={d.visceral} onChange={set("visceral")} />
            </div>
          </Group>
          <Group title={t("Body water")}>
            <div className="grid grid-cols-2 gap-2.5 py-2">
              <Field label={t("Total")} unit="L" value={d.tbwL} onChange={set("tbwL")} />
              <span />
              <Field label={t("ICW")} unit="L" value={d.icwL} onChange={set("icwL")} />
              <Field label={t("ECW")} unit="L" value={d.ecwL} onChange={set("ecwL")} />
            </div>
          </Group>
          <Group title={t("Segmental analysis")} note={t("Lean and fat mass per part, kg")}>
            {SEGMENTS.map((s) => (
              <div key={s.key} className="grid grid-cols-2 gap-2.5 py-2">
                <Field label={`${t(s.label)} · ${t("lean")}`} value={d[`lean.${s.key}`]} onChange={set(`lean.${s.key}`)} />
                <Field label={`${t(s.label)} · ${t("fat")}`} value={d[`fat.${s.key}`]} onChange={set(`fat.${s.key}`)} />
              </div>
            ))}
          </Group>
        </div>
      )}

      <GlassButton variant="primary" size="lg" className="w-full" disabled={ageBad} onClick={() => onSave(next)}>
        {t("Save")}
      </GlassButton>
      <p className="text-center text-[12px] text-mute">{t("Rough guides, not medical advice. BMI ignores muscle.")}</p>
    </div>
  );
}
