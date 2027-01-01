"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { springs } from "@/components/glass";
import { useProteinStore } from "@/features/logger/store";
import { useStoreHydrated } from "@/features/logger/StoreHydrator";
import { useDayKey } from "@/features/logger/useDayKey";
import { QuickLogDock } from "@/features/logger/QuickLogDock";
import { SnapSheet } from "@/features/logger/SnapSheet";
import { SnapScreen, type SnapItem } from "@/features/logger/SnapScreen";
import { parseMeal } from "@/features/logger/parse";
import { itemsToEntries, MealAiError, parseMealPhoto, parseMealText } from "@/features/logger/ai";
import type { FoodEntry } from "@/features/logger/types";
import { AI_DAILY_LIMIT } from "@/features/logger/aiTypes";
import { getAiUsed, markAiExhausted, recordAiUse, timeUntilReset, useAiQuota } from "@/features/logger/aiQuota";
import { InstallBanner } from "@/components/InstallBanner";
import { BarcodeSheet } from "@/features/logger/BarcodeSheet";
import { groupMeals, nudgeFor, orderUsualMeals, recentDistinct, suggestUsualMeal, type LoggedMeal } from "@/features/logger/suggest";
import { bestStreak, recentDays, weekSummary } from "@/features/insights/stats";
import { WeekCard } from "@/features/insights/WeekCard";
import { InsightsSheet } from "@/features/insights/InsightsSheet";
import { GoalSheet } from "@/features/insights/GoalSheet";
import { BodySheet } from "@/features/body/BodySheet";
import { BodyCard } from "@/features/body/BodyCard";
import { computeBody } from "@/features/body/body";
import { lastNDayKeys } from "@/lib/date";
import { BarcodeIcon, FlameIcon } from "@/components/FeatureIcons";
import { useColumns } from "@/lib/useColumns";
import { LogAgain } from "./LogAgain";
import { ManageMealsSheet } from "./ManageMealsSheet";
import { NudgeCard } from "./NudgeCard";
import { AiLimitSheet } from "./AiLimitSheet";
import { AnalyzingCard } from "./AnalyzingCard";
import { HeroCard } from "./HeroCard";
import { MealTimeline } from "./MealTimeline";
import { PortionSheet } from "./PortionSheet";
import { Toast, useToast } from "./Toast";
import { UsualMealChips } from "./UsualMealChips";
import { macroTotals, proteinStreak, totalsOf } from "./selectors";
import { useT } from "@/lib/i18n";
import type { TFn } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n";
import { SettingsSheet } from "@/components/SettingsSheet";

const EMPTY: FoodEntry[] = [];

function dayLabel(day: string, locale?: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale ?? [], { weekday: "long", day: "numeric", month: "short" });
}

const aiErrors = (t: TFn): Record<string, string> => ({
  not_configured: t("AI parsing isn't set up on this server yet."),
  rate_limited: t("AI is busy. Try again in a moment."),
  network: t("Can't reach AI right now (offline?)."),
  no_food: t("Didn't spot any food. Try a clearer shot or type it."),
  refused: t("AI couldn't process that one."),
  too_large: t("That photo is too large."),
});

interface SnapView {
  url: string;
  phase: "parsing" | "done";
  items: SnapItem[];
  confidence?: number;
}

interface Pending {
  label: string;
  previewUrl?: string;
}

export function Dashboard() {
  const t = useT();
  const locale = useLocale();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hydrated = useStoreHydrated();
  const today = useDayKey();
  const columns = useColumns();
  const ready = hydrated && !!today;

  const logs = useProteinStore((s) => s.logs);
  const entries = (ready && logs[today]) || EMPTY;
  const goal = useProteinStore((s) => s.proteinTarget);
  const usualMeals = useProteinStore((s) => s.usualMeals);
  const profile = useProteinStore((s) => s.profile);
  const { addEntries, removeEntry, setPortion, pinUsualMeal, logUsualMeal, unpinUsualMeal, updateUsualMeal, reorderUsualMeals, setProteinTarget, setProfile } =
    useProteinStore.getState();

  const [insightsOpen, setInsightsOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [bodyOpen, setBodyOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [dismissedNudge, setDismissedNudge] = useState("");
  // Re-evaluate time-of-day suggestions every few minutes while the app stays open.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 5 * 60_000);
    return () => window.clearInterval(t);
  }, []);

  const [openIds, setOpenIds] = useState<string[]>([]);
  const openEntries = openIds.map((id) => entries.find((e) => e.id === id)).filter((e): e is FoodEntry => !!e);
  const { toast, show } = useToast();

  const [pending, setPending] = useState<Pending | null>(null);
  const [snap, setSnap] = useState<SnapView | null>(null);
  const [fallbackPhoto, setFallbackPhoto] = useState<string | null>(null);
  const [limit, setLimit] = useState<{ open: boolean; resetIn: string }>({ open: false, resetIn: "" });
  const quota = useAiQuota();
  const openLimit = useCallback(() => setLimit({ open: true, resetIn: timeUntilReset() }), []);
  const busy = useRef(false);
  const previewRef = useRef<string | null>(null);
  const revealRef = useRef<(() => void) | null>(null);
  const revealTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(revealTimer.current);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const closeSnap = useCallback(() => {
    setSnap((cur) => {
      if (cur) URL.revokeObjectURL(cur.url);
      return null;
    });
    previewRef.current = null;
  }, []);
  const totals = useMemo(() => totalsOf(entries), [entries]);
  const macros = useMemo(() => macroTotals(entries), [entries]);
  const streak = useMemo(() => (ready ? proteinStreak(logs, goal) : 0), [ready, logs, goal]);

  const week = useMemo(() => weekSummary(logs, goal, now), [logs, goal, now]);
  const heat = useMemo(() => recentDays(logs, goal, 35, now), [logs, goal, now]);
  const best = useMemo(() => bestStreak(logs, goal), [logs, goal]);
  const suggested = useMemo(() => (ready ? suggestUsualMeal(usualMeals, logs, now) : null), [ready, usualMeals, logs, now]);
  const orderedMeals = useMemo(() => orderUsualMeals(usualMeals, suggested), [usualMeals, suggested]);
  const yesterday = useMemo(() => (ready ? groupMeals(logs[lastNDayKeys(2, now)[0]] ?? []) : []), [ready, logs, now]);
  const recent = useMemo(() => (ready ? recentDistinct(logs, usualMeals, 8, now) : []), [ready, logs, usualMeals, now]);
  const nudge = useMemo(() => {
    if (!ready) return null;
    const n = nudgeFor(entries, goal, t, now);
    return n && n.title + n.kind !== dismissedNudge ? n : null;
  }, [ready, entries, goal, now, dismissedNudge, t]);

  const logAgain = (m: LoggedMeal) => {
    const created = addEntries(
      m.items.map(({ id, loggedAt, source, ...rest }) => {
        void id; void loggedAt; void source;
        return { ...rest, source: "usual" as const };
      }),
      today,
    );
    show(t("{meal} again · +{g}g protein", { meal: t(m.label), g: Math.round(created.reduce((s, e) => s + e.protein, 0)) }));
  };

  const summary = useCallback(
    (list: Array<{ protein: number }>) =>
      t("Logged +{g}g protein", { g: Math.round(list.reduce((s, e) => s + e.protein, 0)) }),
    [t],
  );

  const finishAi = useCallback(
    (items: Parameters<typeof itemsToEntries>[0], source: "snap" | "text", open = true) => {
      recordAiUse(); // only successful parses count against the free tier
      const created = addEntries(itemsToEntries(items, source), today);
      if (open) setOpenIds(created.map((e) => e.id)); // open the editable Portion Sheet on the results
      return created;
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
      if (getAiUsed() >= AI_DAILY_LIMIT) {
        if (local.entries.length > 0) {
          const created = addEntries(local.entries, today);
          show(t("{summary}. AI limit reached, skipped: {items}", { summary: summary(created), items: local.unmatched.join(", ") }), "warn");
        } else openLimit();
        return;
      }
      busy.current = true;
      setPending({ label: t("Reading your meal…") });
      try {
        finishAi(await parseMealText(text), "text");
      } catch (err) {
        const code = err instanceof MealAiError ? err.code : "server";
        if (code === "daily_limit") markAiExhausted();
        if (code === "daily_limit" && local.entries.length === 0) {
          openLimit();
        } else if (local.entries.length > 0) {
          const created = addEntries(local.entries, today);
          show(t("{summary}. Skipped: {items}", { summary: summary(created), items: local.unmatched.join(", ") }), "warn");
        } else {
          show(aiErrors(t)[code] ?? t("Couldn't parse that. Try \"2 roti, 1 katori dal\"."), "warn");
        }
      } finally {
        busy.current = false;
        setPending(null);
      }
    },
    [addEntries, finishAi, today, show, openLimit, t, summary],
  );

  const onPhoto = useCallback(
    async (file: File) => {
      if (busy.current) return;
      if (getAiUsed() >= AI_DAILY_LIMIT) {
        openLimit();
        return;
      }
      busy.current = true;
      const url = URL.createObjectURL(file);
      previewRef.current = url;
      setPending({ label: t("Reading your plate…"), previewUrl: url });
      setSnap({ url, phase: "parsing", items: [] });
      let keepUrl = false;
      try {
        const aiItems = await parseMealPhoto(file);
        const created = finishAi(aiItems, "snap", false); // entries are logged now; the sheet follows the callouts
        const confs = aiItems.map((i) => i.confidence).filter((c) => typeof c === "number");
        setSnap({
          url,
          phase: "done",
          items: created.map((e) => ({ name: e.name, protein: e.protein })),
          confidence: confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : undefined,
        });
        keepUrl = true; // the photo stays behind the Portion Sheet until it closes
        const ids = created.map((e) => e.id);
        revealRef.current = () => {
          window.clearTimeout(revealTimer.current);
          revealRef.current = null;
          setOpenIds(ids);
        };
        revealTimer.current = window.setTimeout(() => revealRef.current?.(), 1100);
      } catch (err) {
        const code = err instanceof MealAiError ? err.code : "server";
        if (code === "daily_limit") {
          markAiExhausted();
          openLimit();
        } else show(aiErrors(t)[code] ?? t("Couldn't read that photo."), "warn");
        setSnap(null);
        if (code !== "no_food" && code !== "too_large" && code !== "daily_limit") {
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
    [finishAi, show, openLimit, t],
  );

  /* The four groups of Home. They stack on a phone and rearrange (not shrink) on wider screens. */
  const heroGroup = (
    <div key="hero" className={columns > 1 ? "md:sticky md:top-6" : undefined}>
      <HeroCard protein={totals.protein} goal={goal} calories={totals.calories} macros={macros} empty={entries.length === 0} />
      <NudgeCard
        nudge={nudge}
        onDismiss={() => nudge && setDismissedNudge(nudge.title + nudge.kind)}
        onAdd={(n) => {
          if (!n.suggestion) return;
          const created = addEntries([n.suggestion.entry], today);
          show(summary(created));
        }}
      />
      <AnimatePresence>
        {pending && <AnalyzingCard key="analyzing" previewUrl={pending.previewUrl} label={pending.label} />}
      </AnimatePresence>
    </div>
  );

  const quickGroup = (
    <motion.section
      key="quick"
      aria-labelledby="usual-h"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...springs.smooth, delay: 0.1 }}
      className="space-y-4"
    >
      <div>
        <div className="flex items-center justify-between">
          <h2 id="usual-h" className="font-round text-[18px] font-bold track-title">{t("Usual meals")}</h2>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setBarcodeOpen(true)}
              className="inline-flex h-11 items-center gap-1 rounded-full px-2 font-round text-[14px] font-bold text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              <BarcodeIcon className="size-5" /> {t("Scan")}
            </button>
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="inline-flex h-11 items-center rounded-full px-2 font-round text-[14px] font-bold text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              {t("Manage")}
            </button>
          </div>
        </div>
        <UsualMealChips
          meals={orderedMeals}
          suggestedId={suggested?.id}
          onLog={(meal) => {
            const created = logUsualMeal(meal.id, today);
            show(t("{meal} · +{g}g protein", { meal: meal.name, g: Math.round(created.reduce((s, e) => s + e.protein, 0)) }));
          }}
        />
      </div>
      {ready && <LogAgain meals={yesterday} onLog={logAgain} />}
    </motion.section>
  );

  const logGroup = ready ? (
    <motion.div
      key="log"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...springs.smooth, delay: 0.2 }}
    >
      <MealTimeline entries={entries} onOpen={(id) => setOpenIds([id])} onDelete={(id) => removeEntry(today, id)} />
    </motion.div>
  ) : null;

  const weekGroup = ready ? (
    <WeekCard key="week" days={week.days} target={goal} streak={streak} today={today} onOpen={() => setInsightsOpen(true)} />
  ) : null;

  const bodyGroup = ready ? <BodyCard key="body" metrics={computeBody(profile)} onOpen={() => setBodyOpen(true)} /> : null;

  const layout =
    columns === 1
      ? [[heroGroup, quickGroup, logGroup, weekGroup, bodyGroup]]
      : columns === 2
        ? [[heroGroup, quickGroup], [logGroup, weekGroup, bodyGroup]]
        : [[heroGroup], [logGroup], [quickGroup, weekGroup, bodyGroup]];

  return (
    <main
      className={
        "mx-auto min-h-dvh w-full px-5 pt-safe pb-[calc(8.5rem+env(safe-area-inset-bottom))] " +
        (columns === 1 ? "max-w-md" : columns === 2 ? "max-w-3xl" : "max-w-6xl")
      }
    >
      <InstallBanner />
      <header className="flex items-center justify-between gap-2 pb-5 pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t("Settings")}
            className="glass-sm glass-press size-11 shrink-0 rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" className="size-full rounded-full" />
          </button>
          <div className="min-w-0">
            <h1 className="font-round text-[22px] leading-tight font-bold track-title">ProteinSnap</h1>
            <p className="truncate text-[13px] font-medium text-mute">{ready ? dayLabel(today, locale) : "\u00A0"}</p>
          </div>
        </div>
        {ready && (
          <div className="flex shrink-0 items-center gap-1.5">
            {streak > 0 && (
              <button
                type="button"
                onClick={() => setInsightsOpen(true)}
                aria-label={t("{n}-day streak. Open insights.", { n: streak })}
                className="inline-flex h-11 items-center gap-1 rounded-full px-3 font-round text-[13px] font-bold text-ink glass-sm outline-none focus-visible:ring-2 focus-visible:ring-protein-soft">
                <FlameIcon aria-hidden className="size-4" />
                <span className="tnum">{streak}</span>
                <span className="sr-only">{t("-day streak")}</span>
              </button>
            )}
            <p
              className={
                "glass-inset inline-flex h-9 items-center rounded-full px-3 font-round text-[13px] font-bold tnum " +
                (quota.remaining === 0 ? "text-flame" : "text-ink")
              }
              aria-label={t("{n} of {max} AI parses left today", { n: quota.remaining, max: quota.limit })}
            >
              AI {quota.remaining}/{quota.limit}
            </p>
          </div>
        )}
      </header>

      <div className={columns === 1 ? "space-y-9" : "flex items-start gap-10"}>
        {layout.map((group, i) =>
          columns === 1 ? (
            group
          ) : (
            <div key={i} className={"min-w-0 flex-1 space-y-9 " + (columns === 3 && i === 0 ? "flex-[0.9]" : "")}>
              {group}
            </div>
          ),
        )}
      </div>

      <SnapScreen photoUrl={snap?.url ?? null} phase={snap?.phase ?? "parsing"} items={snap?.items ?? []} confidence={snap?.confidence} onContinue={() => revealRef.current?.()} />

      <PortionSheet
        entries={openEntries}
        onClose={() => {
          setOpenIds([]);
          closeSnap(); // the photo view lives only as long as the sheet that reviews it
        }}
        onPortion={(id, m) => setPortion(today, id, m)}
        onPin={(e) => {
          const { name, qty, unit, protein, calories, base, portion } = e;
          pinUsualMeal({ name, items: [{ name, qty, unit, protein, calories, base, portion }] });
          show(t("Pinned {name}", { name }));
        }}
        onDelete={(id) => {
          removeEntry(today, id);
          if (openEntries.length <= 1) {
            setOpenIds([]);
            closeSnap();
          }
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

      <AiLimitSheet
        open={limit.open}
        resetIn={limit.resetIn}
        onClose={() => setLimit((l) => ({ ...l, open: false }))}
        onUseText={() => {
          setLimit((l) => ({ ...l, open: false }));
          window.setTimeout(() => document.getElementById("quick-text")?.focus(), 350);
        }}
        onUseUsual={() => {
          setLimit((l) => ({ ...l, open: false }));
          window.setTimeout(
            () => document.getElementById("usual-h")?.scrollIntoView({ behavior: "smooth", block: "center" }),
            300,
          );
        }}
      />

      <InsightsSheet
        open={insightsOpen}
        onClose={() => setInsightsOpen(false)}
        heat={heat}
        week={week}
        target={goal}
        streak={streak}
        best={best}
        today={today}
        onGoal={() => {
          setInsightsOpen(false);
          window.setTimeout(() => setGoalOpen(true), 250);
        }}
      />
      <BodySheet
        open={bodyOpen}
        onClose={() => setBodyOpen(false)}
        profile={profile}
        onSave={(v) => {
          setProfile(v);
          setBodyOpen(false);
          show(t("Body details saved"));
        }}
      />
      <GoalSheet
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        weightKg={profile.weightKg}
        goal={profile.goal}
        current={goal}
        onApply={({ grams, weightKg, goal: kind }) => {
          setProteinTarget(grams);
          setProfile({ weightKg, goal: kind });
          setGoalOpen(false);
          show(t("Daily goal set to {g}g", { g: grams }));
        }}
      />
      <ManageMealsSheet
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        meals={usualMeals}
        recent={recent}
        onReorder={reorderUsualMeals}
        onUpdate={updateUsualMeal}
        onRemove={unpinUsualMeal}
        onPin={(m) => {
          pinUsualMeal(m);
          show(t("Pinned {name}", { name: m.name }));
        }}
        onToast={show}
      />
      <BarcodeSheet
        open={barcodeOpen}
        onClose={() => setBarcodeOpen(false)}
        onLog={(entry) => {
          const [created] = addEntries([entry], today);
          setBarcodeOpen(false);
          show(summary([created]));
        }}
      />

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <Toast toast={toast} />
      <QuickLogDock
        onText={onText}
        onPhoto={onPhoto}
        busy={!!pending}
        onVoiceError={(m) => show(t(m), "warn")}
      />
    </main>
  );
}
