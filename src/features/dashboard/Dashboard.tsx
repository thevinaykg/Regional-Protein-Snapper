"use client";

import { useMemo, useState } from "react";
import { useProteinStore } from "@/features/logger/store";
import { useStoreHydrated } from "@/features/logger/StoreHydrator";
import { useDayKey } from "@/features/logger/useDayKey";
import { QuickLogDock } from "@/features/logger/QuickLogDock";
import type { FoodEntry } from "@/features/logger/types";
import { HeroCard } from "./HeroCard";
import { MealTimeline } from "./MealTimeline";
import { PortionSheet } from "./PortionSheet";
import { Toast, useToast } from "./Toast";
import { UsualMealChips } from "./UsualMealChips";
import { proteinStreak, totalsOf } from "./selectors";

const EMPTY: FoodEntry[] = [];

function dayLabel(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
}

export function Dashboard() {
  const hydrated = useStoreHydrated();
  const today = useDayKey();
  const ready = hydrated && !!today;

  const logs = useProteinStore((s) => s.logs);
  const entries = (ready && logs[today]) || EMPTY;
  const goal = useProteinStore((s) => s.proteinTarget);
  const usualMeals = useProteinStore((s) => s.usualMeals);
  const { addEntries, removeEntry, setPortion, pinUsualMeal, logUsualMeal } = useProteinStore.getState();

  const [openId, setOpenId] = useState<string | null>(null);
  const openEntry = entries.find((e) => e.id === openId);
  const { toast, show } = useToast();

  const totals = useMemo(() => totalsOf(entries), [entries]);
  const streak = useMemo(() => (ready ? proteinStreak(logs, goal) : 0), [ready, logs, goal]);

  const summary = (list: Array<{ protein: number }>) =>
    `Logged +${Math.round(list.reduce((s, e) => s + e.protein, 0))}g protein`;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-4 pt-safe pb-[calc(8.5rem+env(safe-area-inset-bottom))]">
      <header className="pb-4 pt-5">
        <p className="text-sm font-medium text-white/55">{ready ? dayLabel(today) : "\u00A0"}</p>
        <h1 className="text-3xl font-semibold tracking-tight">ProteinSnap</h1>
      </header>

      <div className="space-y-6">
        <HeroCard protein={totals.protein} goal={goal} calories={totals.calories} streak={streak} />

        <section aria-labelledby="usual-h">
          <h2 id="usual-h" className="text-lg font-semibold tracking-tight">Usual meals</h2>
          <UsualMealChips
            meals={usualMeals}
            onLog={(meal) => {
              const created = logUsualMeal(meal.id, today);
              show(`${meal.name} · ${summary(created).replace("Logged ", "")}`);
            }}
          />
        </section>

        {ready && (
          <MealTimeline
            entries={entries}
            onOpen={setOpenId}
            onDelete={(id) => removeEntry(today, id)}
          />
        )}
      </div>

      <PortionSheet
        entry={openEntry}
        onClose={() => setOpenId(null)}
        onPortion={(m) => openEntry && setPortion(today, openEntry.id, m)}
        onPin={() => {
          if (!openEntry) return;
          const { name, qty, unit, protein, calories, base, portion } = openEntry;
          pinUsualMeal({ name, items: [{ name, qty, unit, protein, calories, base, portion }] });
          show(`Pinned ${openEntry.name}`);
        }}
        onDelete={() => {
          if (!openEntry) return;
          removeEntry(today, openEntry.id);
          setOpenId(null);
        }}
      />

      <Toast toast={toast} />
      <QuickLogDock
        onLog={(list) => {
          const created = addEntries(list, today);
          show(summary(created));
        }}
        onWarn={(m) => show(m, "warn")}
      />
    </main>
  );
}
