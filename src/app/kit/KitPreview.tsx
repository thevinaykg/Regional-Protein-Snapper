"use client";

import { useState } from "react";
import {
  CameraIcon,
  ChartIcon,
  GlassBottomSheet,
  GlassButton,
  GlassCard,
  HomeIcon,
  LiquidNavBar,
  PinIcon,
} from "@/components/glass";

const NAV = [
  { id: "home", label: "Today", icon: <HomeIcon /> },
  { id: "snap", label: "Snap", icon: <CameraIcon /> },
  { id: "usual", label: "Usual", icon: <PinIcon /> },
  { id: "trends", label: "Trends", icon: <ChartIcon /> },
];

export function KitPreview() {
  const [tab, setTab] = useState("home");
  const [open, setOpen] = useState(false);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md space-y-4 px-4 pt-safe pb-[calc(7rem+env(safe-area-inset-bottom))]">
      <h1 className="pt-6 text-3xl font-semibold tracking-tight">Glass kit</h1>

      <GlassCard>
        <p className="text-sm text-white/60">GlassCard · default</p>
        <p className="mt-1 text-5xl font-semibold tabular-nums">
          62<span className="text-white/50">g / 110g</span>
        </p>
      </GlassCard>
      <div className="grid grid-cols-2 gap-4">
        <GlassCard variant="strong" padding="sm" interactive>strong · tap me</GlassCard>
        <GlassCard variant="subtle" padding="sm">subtle</GlassCard>
      </div>

      <GlassCard className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <GlassButton>Glass</GlassButton>
          <GlassButton variant="primary">Primary</GlassButton>
          <GlassButton variant="ghost">Ghost</GlassButton>
          <GlassButton size="sm">Small</GlassButton>
          <GlassButton size="icon" aria-label="Pin"><PinIcon /></GlassButton>
        </div>
        <GlassButton variant="primary" size="lg" className="w-full" onClick={() => setOpen(true)}>
          Open bottom sheet
        </GlassButton>
      </GlassCard>

      <GlassBottomSheet open={open} onClose={() => setOpen(false)} title="Portion Tweaker">
        <p className="text-white/70">Drag the handle down, tap outside, or press Esc to dismiss.</p>
        <div className="mt-4 flex gap-2">
          {["0.5", "1", "1.5"].map((v) => (
            <GlassButton key={v} size="sm">{v} katori</GlassButton>
          ))}
        </div>
        <GlassButton variant="primary" className="mt-6 w-full" onClick={() => setOpen(false)}>
          Log it
        </GlassButton>
      </GlassBottomSheet>

      <LiquidNavBar items={NAV} activeId={tab} onChange={setTab} />
    </main>
  );
}
