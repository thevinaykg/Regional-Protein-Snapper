"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useProteinStore } from "@/features/logger/store";
import { useStoreHydrated } from "@/features/logger/StoreHydrator";
import { useDayKey } from "@/features/logger/useDayKey";
import { QuickLogDock } from "@/features/logger/QuickLogDock";
import { SnapSheet } from "@/features/logger/SnapSheet";
import { parseMeal } from "@/features/logger/parse";
import { itemsToEntries, MealAiError, parseMealPhoto, parseMealText } from "@/features/logger/ai";
import type { FoodEntry } from "@/features/logger/types";
import { AnalyzingCard } from "./AnalyzingCard";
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

const AI_ERRORS: Record<string, string> = {
  not_configured: "AI parsing isn't set up on this server yet.",
  rate_limited: "AI is busy. Try again in a moment.",
  network: "Can't reach AI right now (offline?).",
  no_food: "Didn't spot any food. Try a clearer shot or type it.",
  refused: "AI couldn't process that one.",
  too_large: "That photo is too large.",
};

interface Pending {
  label: string;
  previewUrl?: string;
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

  const [openIds, setOpenIds] = useState<string[]>([]);
  const openEntries = openIds.map((id) => entries.find((e) => e.id === id)).filter((e): e is FoodEntry => !!e);
  const { toast, show } = useToast();

  const [pending, setPending] = useState<Pending | null>(null);
  const [fallbackPhoto, setFallbackPhoto] = useState<string | null>(null);
  const busy = useRef(false);
  const previewRef = useRef<string | null>(null);

  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);

  const totals = useMemo(() => totalsOf(entries), [entries]);
  const streak = useMemo(() => (ready ? proteinStreak(logs, goal) : 0), [ready, logs, goal]);

  const summary = (list: Array<{ protein: number }>) =>
    `Logged +${Math.round(list.reduce((s, e) => s + e.protein, 0))}g protein`;

  const finishAi = useCallback(
    (items: Parameters<typeof itemsToEntries>[0], source: "snap" | "text") => {
      const created = addEntries(itemsToEntries(items, source), today);
      setOpenIds(created.map((e) => e.id)); // open the editable Portion Sheet on the results
    },
    [addEntries, today],
  );

  const onText = useCallback(
    async (text: string) => {
      if (busy.current) return;
      // Fast path: everything matched on-device, so log instantly and skip the network.
      const local = parseMeal(text, "text");
      if (local.entries.length > 0 && local.unmatched.length === 0) {
        const created = addEntries(local.entries, today);
        show(summary(created));
        return;
      }
      busy.current = true;
      setPending({ label: "Reading your meal…" });
      try {
        finishAi(await parseMealText(text), "text");
      } catch (err) {
        const code = err instanceof MealAiError ? err.code : "server";
        if (local.entries.length > 0) {
          const created = addEntries(local.entries, today);
          show(`${summary(created)}. Skipped: ${local.unmatched.join(", ")}`, "warn");
        } else {
          show(AI_ERRORS[code] ?? "Couldn't parse that. Try \"2 roti, 1 katori dal\".", "warn");
        }
      } finally {
        busy.current = false;
        setPending(null);
      }
    },
    [addEntries, finishAi, today, show],
  );

  const onPhoto = useCallback(
    async (file: File) => {
      if (busy.current) return;
      busy.current = true;
      const url = URL.createObjectURL(file);
      previewRef.current = url;
      setPending({ label: "Reading your plate…", previewUrl: url });
      let keepUrl = false;
      try {
        finishAi(await parseMealPhoto(file), "snap");
      } catch (err) {
        const code = err instanceof MealAiError ? err.code : "server";
        show(AI_ERRORS[code] ?? "Couldn't read that photo.", "warn");
        if (code !== "no_food" && code !== "too_large") {
          // AI unavailable: let the user name the plate instead.
          setFallbackPhoto(url);
          keepUrl = true;
        }
      } finally {
        busy.current = false;
        setPending(null);
        if (!keepUrl) {
          URL.revokeObjectURL(url);
          previewRef.current = null;
        }
      }
    },
    [finishAi, show],
  );

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-4 pt-safe pb-[calc(8.5rem+env(safe-area-inset-bottom))]">
      <header className="pb-4 pt-5">
        <p className="text-sm font-medium text-white/55">{ready ? dayLabel(today) : "\u00A0"}</p>
        <h1 className="text-3xl font-semibold tracking-tight">ProteinSnap</h1>
      </header>

      <div className="space-y-6">
        <HeroCard protein={totals.protein} goal={goal} calories={totals.calories} streak={streak} />

        <AnimatePresence>
          {pending && <AnalyzingCard key="analyzing" previewUrl={pending.previewUrl} label={pending.label} />}
        </AnimatePresence>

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
            onOpen={(id) => setOpenIds([id])}
            onDelete={(id) => removeEntry(today, id)}
          />
        )}
      </div>

      <PortionSheet
        entries={openEntries}
        onClose={() => setOpenIds([])}
        onPortion={(id, m) => setPortion(today, id, m)}
        onPin={(e) => {
          const { name, qty, unit, protein, calories, base, portion } = e;
          pinUsualMeal({ name, items: [{ name, qty, unit, protein, calories, base, portion }] });
          show(`Pinned ${name}`);
        }}
        onDelete={(id) => {
          removeEntry(today, id);
          if (openEntries.length <= 1) setOpenIds([]);
        }}
      />

      <SnapSheet
        photoUrl={fallbackPhoto}
        onClose={() => {
          if (fallbackPhoto) URL.revokeObjectURL(fallbackPhoto);
          previewRef.current = null;
          setFallbackPhoto(null);
        }}
        onLog={(list) => {
          const created = addEntries(list, today);
          show(summary(created));
          if (fallbackPhoto) URL.revokeObjectURL(fallbackPhoto);
          previewRef.current = null;
          setFallbackPhoto(null);
        }}
      />

      <Toast toast={toast} />
      <QuickLogDock onText={onText} onPhoto={onPhoto} busy={!!pending} />
    </main>
  );
}
