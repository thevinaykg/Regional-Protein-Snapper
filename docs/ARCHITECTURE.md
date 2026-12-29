# ProteinSnap architecture

Mobile-first, offline-first PWA for logging regional Indian protein intake in seconds.

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 (compiled by `@tailwindcss/turbopack`)
- `motion` (`motion/react`) for spring physics on cards, sheets and nav
- Zustand + `persist` (localStorage) for logs and Usual Meals. No backend needed to use the app.
- PWA: `public/manifest.json`, `public/sw.js` (registered in production), Apple touch icon, `viewport-fit=cover` with `env(safe-area-inset-*)` utilities (`pt-safe`, `pb-safe`, `px-safe`, `p-safe`)

## Folder structure
```
src/
  app/                    routes, layout (mesh background, hydrator, SW registration)
    kit/                  dev-only component playground (404s in production)
  components/
    glass/                design system: GlassCard, GlassButton, GlassBottomSheet,
                          LiquidNavBar, MeshBackground, springs, icons
    RegisterServiceWorker.tsx
  features/
    logger/               store (Zustand), types, StoreHydrator   [Snap / Quick-Text / Usual Meals land here]
    dashboard/            pure selectors: totals, remaining, ring progress, 7-day bars, streak
  lib/                    cn(), date helpers
```
Rule: `components/glass` knows nothing about food. Features compose it.

## Glass design language
Translucent layers (`bg-white/10`, `backdrop-blur-2xl`, `backdrop-saturate-150`), 1px specular border (`border-white/20`), inner top highlight plus soft drop shadow (`shadow-glass`), and a `glass-sheen` gradient. Sits on a fixed deep mesh gradient (drifting blurred blobs, transform-only animation) so the blur has something to refract.

## Motion
All springs live in `components/glass/springs.ts` (`snappy`, `smooth`, `bouncy`, `gentle`). Sheet is draggable from its handle (dismiss on distance or fling velocity); nav uses a shared `layoutId` lens that springs between tabs. Reduced motion is respected for CSS drift.

## State
`useProteinStore` persists `{ logs: Record<YYYY-MM-DD, FoodEntry[]>, usualMeals, proteinTarget }` under `proteinsnap:v1`. Hydration is manual (`skipHydration` + `StoreHydrator`) to avoid SSR mismatches. Gate UI on `useStoreHydrated()`. Daily keys use the user's local day. Calories and protein are stored per entry as totals, so the Portion Tweaker can recompute on-device by scaling from the entry's base values.

## Home dashboard (done)
`features/dashboard/Dashboard.tsx` composes HeroCard (ProteinRing), UsualMealChips, MealTimeline (swipe-left or tap to delete, tap row for PortionSheet) and `features/logger/QuickLogDock` (camera `<input capture="environment">` + quick text).
- Quick text is parsed on-device by `logger/parse.ts` against the starter table in `logger/foods.ts` (rough per-serving estimates). Unknown items are reported, not guessed.
- Snap currently opens a sheet with the photo and asks what is on the plate; AI estimation plugs in there later.
- Portion Tweaker scales from each entry's 1x `base` (`logger/portion.ts`), so 0.5x/1x/1.5x/2x never drift.

## AI meal parsing
`POST /api/parse-meal` (`src/app/api/parse-meal/route.ts`) takes `{ text?, image?: {media_type, data(base64)} }` and returns `{ items: [{ name, regional_unit, quantity, protein_g, calories, carbs_g, fat_g, confidence }] }`.
- Calls Gemini 2.5 Flash (`LLM_MODEL` overrides) through the official `@google/genai` SDK with `LLM_API_KEY`, using `responseMimeType: application/json` + `responseJsonSchema` so the reply is schema-valid (thinking off for speed). Values are clamped server-side. Server-only; see `.env.example`.
- Totals are for the whole `quantity`; the system prompt carries Indian household baselines (katori 150 g, phulka 30 g, ...).
- Errors are `{ error, message }` with codes `not_configured`, `rate_limited`, `network`, `bad_request`, `too_large`, `refused`, `bad_response`, `server`.
- Client (`features/logger/ai.ts`): photos are downscaled to 1024px and re-encoded JPEG via canvas (about 100-250 KB, well under Vercel's 4.5 MB body limit). Text that the on-device parser fully understands never hits the network.
- UI: shimmer `AnalyzingCard` while waiting, results are logged and the Portion Sheet opens in review mode (per-item 0.5x-2x pills). If AI is unavailable, photos fall back to the manual "what's on the plate" sheet.

## Mobile PWA polish and free-tier limit
- Touch targets are at least 44x44 (checked by script across home, sheets and banner); inputs are 16px+ (global rule plus `max(16px, 1em)`) so iOS Safari never auto-zooms.
- Keyboard: `interactiveWidget: "resizes-content"` handles Android Chrome; `ViewportVars` reads the Visual Viewport on iOS and sets `--kb-inset` / `--safe-bottom`, which lift the dock, toast and sheets above the keyboard. Layouts use `dvh`, never `vh`.
- `InstallBanner`: first-time mobile visitors only, hidden when installed or dismissed. Android uses `beforeinstallprompt`, iOS shows Share-sheet steps.
- 3 AI parses per local day: counter in localStorage (`features/logger/aiQuota.ts`, resets at local midnight) plus a server guard in `/api/parse-meal` (`quota.ts`): HMAC-signed per-day cookie and a best-effort per-IP cap. Only successful parses count. Over the limit, `AiLimitSheet` points to the unlimited on-device parser and Usual Meals. For a hard guarantee (or Pro bypass) move the counter to a KV store keyed by user.

## Insights, usual meals, voice, barcode (done)
- `features/insights/`: `stats.ts` (pure day/week stats, best streak, weekly trends), `WeekCard` (animated 7-day bars vs target), `InsightsSheet` (5-week heatmap, weekly trends, share), `GoalSheet` + `goal.ts` (g/kg by goal, rounded to 5 g; saved in `profile`), `shareCard.ts` (canvas PNG, Web Share with download fallback).
- Usual Meals: `ManageMealsSheet` edits name and portion, drag-reorders (`reorderUsualMeals`), unpins, and pins from recent logs or typed text. `suggest.ts` ranks by time of day (30-day history near this hour, plus slot priors) and badges the pick "Now".
- Log again: `groupMeals` clusters yesterday's entries (45 min gap) into Breakfast/Lunch/Snack/Dinner cards; one tap re-logs them today.
- Nudges: `nudgeFor` returns a quiet in-app tip (remaining grams plus a 1-tap food, or a "nothing logged" reminder). Push notifications need a push backend and are not built.
- Voice: `useSpeech` wraps Web Speech (hi-IN on Hindi phones, else en-IN), streams interim text into the dock input and logs on the final phrase. Chrome/Edge/Safari only.
- Barcode: native `BarcodeDetector` + Open Food Facts lookup (`barcode.ts`); browsers without the detector get manual digit entry.
- Food library: 50+ regional dishes added, Hindi/regional aliases, Hindi number words, unicode-aware matching (`\b` does not work for Devanagari).
- Store is `proteinsnap:v1` at persist version 2 (adds `profile`).

## Language and theme
- `lib/prefs.ts`: `{ lang: "en" | "hi", theme: "system" | "light" | "dark" }` under its own key `proteinsnap:prefs` (so it applies before app data hydrates). `THEME_BOOT_SCRIPT` in `<head>` sets `html[data-theme]` before first paint; `ThemeSync` keeps it, `lang` and the `theme-color` meta current and cross-fades theme switches.
- Dark mode is only token overrides in `globals.css` (`html[data-theme="dark"]`: colours, `--g-*` glass recipe, `--scene-*` lights, `--scrim`, `--sheet-shadow`). Components must keep using `glass-*` utilities and tokens, never fixed shadows, colours or opaque backgrounds on panes.
- i18n: `useT()` takes the English text as the key and falls back to English, with `{name}` placeholders. Hindi lives in `lib/i18n/hi.ts` and also covers food names, units and meal slots, so stored entries (always saved in English) display in Hindi. Voice recognition follows the app language. Settings opens from the logo on Home.

## Cloud sync (Firebase, optional)
`features/sync/`: `firebase.ts` (lazy SDK load, `cloudEnabled` from four `NEXT_PUBLIC_FIREBASE_*` vars), `merge.ts` (pure last-write-wins per day and settings, unit-checkable), `cloud.ts` (auth, pull/push engine, `useCloud` status), `CloudSync.tsx` (mounted in the layout). The store stamps every local edit in `syncMeta` (skipped during hydration and `applyRemote`). Setup and rules: `docs/FIREBASE.md`, `firestore.rules`.

## Next up
1. Paywall (RevenueCat) and a hard server-side AI limit tied to an account
2. Apple sign-in, account deletion, per-account AI limit
3. More languages (Tamil, Telugu, Bengali...): add a dictionary next to `lib/i18n/hi.ts`

## Design system: Liquid Glass

- The look follows Apple's Liquid Glass, built in CSS (SwiftUI cannot run in a web app). A soft scene (`MeshBackground`: neutral grey lights drifting slowly, graphite in dark mode, tuned with `--scene-*`) sits behind clear lens-like panes with a specular rim. Buttons and chips swell under the finger and light up instead of dimming. `glass-lg` (hero, sheets), `glass` (cards), `glass-sm` (rows, small controls) blur lightly, boost saturation, and add a specular rim (bright top-left, dim bottom-right), inner glow and float shadow. `glass-inset` is a non-blurring well (inputs, tracks). `glass-press` lights a pane up while pressed or `aria-pressed`. `glass-accent` is the single coloured pane (primary actions). `scene-fill` paints a copy of the scene on full-screen overlays that must hide the page. The old `neu-*` names remain as aliases. All in `globals.css`.
- Colour carries meaning only: `text-protein` green for protein and progress, `text-flame` for warnings. Text is `text-ink` and `text-mute`, both at AA contrast on the base. `prefers-contrast: more` and `prefers-reduced-transparency` make panes opaque with a hard edge.
- Hero: `ProteinRing` is a glass dial: frosted plate, shallow channel, clearer centre pane, glowing green arc with a knob that rides its end.
- Motion: springs in `components/glass/springs.ts`. Press physics is a scale spring plus a pane dim-and-settle; selected controls (portion pills, nav) move a glass thumb with a shared-layout spring; first load staggers hero, chips and log. `MotionProvider` honors reduced motion.
- Photo flow: `SnapScreen` shows the photo with glass labels, then hands over to the portion sheet.

## Layout rules (five design rules)

- **One hero.** `HeroCard` is the only focal point on Home: a see-through glass vessel (`ProteinVessel`) that fills with protein, with the big number beside it. No ring, no card.
- **Show it, don't chart it.** Protein is the liquid level. The week (`WeekCard`) is seven mini glasses, not a bar chart.
- **Group it.** Dashboard builds four groups (hero + nudge, usual meals + log again, today's log as one pane, week) and places them per column count.
- **One colour.** Everything is greyscale glass and ink. The single accent (`--accent` fill, `text-flame` text, orange) is reserved for what needs attention: protein still to go, the AI quota at 0, warnings, delete. Reaching the goal removes the orange.
- **Rearrange, don't shrink.** `useColumns` (768px, 1100px) picks 1, 2 or 3 columns and the groups re-stack; the hero keeps vessel-left, number-right at every size.
