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

## Next up
1. 7-day streak chart/heatmap and weekly trends
2. AI photo parsing behind the Snap sheet, voice input
3. Usual Meals management (unpin/reorder)
4. RevenueCat paywall (3 AI parses/day free)
