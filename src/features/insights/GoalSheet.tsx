"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, GlassBottomSheet, GlassButton, springs } from "@/components/glass";
import { GOALS, MAX_WEIGHT_KG, MIN_WEIGHT_KG, proteinGoal, type GoalKind } from "./goal";

interface GoalSheetProps {
  open: boolean;
  onClose: () => void;
  weightKg?: number;
  goal?: GoalKind;
  current: number;
  onApply: (v: { grams: number; weightKg: number; goal: GoalKind }) => void;
}

export function GoalSheet({ open, onClose, ...rest }: GoalSheetProps) {
  // The form mounts only while the sheet is open, so it re-seeds from saved values every time.
  return (
    <GlassBottomSheet open={open} onClose={onClose} title="Daily protein goal">
      <GoalForm {...rest} />
    </GlassBottomSheet>
  );
}

function GoalForm({ weightKg, goal, current, onApply }: Omit<GoalSheetProps, "open" | "onClose">) {
  const uid = useId();
  const [weight, setWeight] = useState(weightKg ? String(weightKg) : "");
  const [kind, setKind] = useState<GoalKind>(goal ?? "active");


  const w = parseFloat(weight);
  const valid = Number.isFinite(w) && w >= MIN_WEIGHT_KG && w <= MAX_WEIGHT_KG;
  const grams = valid ? proteinGoal(w, kind) : null;

  return (
    <>
      <div className="space-y-5 pb-2">
        <p className="-mt-1 text-[15px] text-mute">Based on your body weight and what you are training for.</p>

        <label className="block">
          <span className="text-[13px] font-semibold text-mute">Body weight</span>
          <div className="neu-inset mt-1.5 flex h-14 items-center rounded-full px-5">
            <input
              id={`${uid}-w`}
              value={weight}
              onChange={(e) => setWeight(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))}
              inputMode="decimal"
              placeholder="70"
              aria-label="Body weight in kilograms"
              className="min-w-0 flex-1 bg-transparent font-round text-[22px] font-bold text-ink outline-none placeholder:text-mute/60 tnum"
            />
            <span className="font-round text-[17px] font-semibold text-mute">kg</span>
          </div>
        </label>

        <div role="group" aria-label="Goal" className="grid grid-cols-2 gap-2.5">
          {GOALS.map((g) => {
            const on = g.kind === kind;
            return (
              <motion.button
                key={g.kind}
                type="button"
                aria-pressed={on}
                whileTap={{ scale: 0.97 }}
                transition={springs.snappy}
                onClick={() => setKind(g.kind)}
                className="neu-sm neu-press rounded-[22px] px-3.5 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
              >
                <span className={"block font-round text-[16px] font-bold " + (on ? "text-protein" : "")}>{g.label}</span>
                <span className="block text-[12px] font-medium text-mute">{g.hint}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="neu-inset rounded-[28px] px-5 py-5 text-center">
          <p className="text-[13px] font-semibold text-mute">Your target</p>
          <p className="font-round text-[56px] font-extrabold leading-none track-display text-protein tnum">
            {grams === null ? "–" : <AnimatedNumber value={grams} />}
            <span className="ml-1 text-[22px] font-bold text-mute">g / day</span>
          </p>
          <p className="mt-1.5 text-[13px] font-medium text-mute">
            {grams === null ? `Enter a weight between ${MIN_WEIGHT_KG} and ${MAX_WEIGHT_KG} kg` : `Now ${current}g`}
          </p>
        </div>

        <GlassButton
          variant="primary"
          size="lg"
          className="w-full"
          disabled={grams === null}
          onClick={() => grams !== null && onApply({ grams, weightKg: w, goal: kind })}
        >
          Use {grams ?? "–"}g as my goal
        </GlassButton>
        <p className="text-center text-[12px] text-mute">A general guide, not medical advice. Check with a doctor if you have kidney conditions.</p>
      </div>
    </>
  );
}
