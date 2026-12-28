"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { GlassBottomSheet, springs } from "@/components/glass";
import { useT } from "@/lib/i18n";
import { setPrefs, usePrefs, type Lang, type ThemePref } from "@/lib/prefs";

function Segmented<T extends string>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onPick: (v: T) => void;
}) {
  const uid = useId();
  return (
    <div role="group" aria-label={label} className="neu-inset flex gap-1 rounded-full p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <motion.button
            key={o.value}
            type="button"
            aria-pressed={on}
            whileTap={{ scale: 0.95 }}
            transition={springs.snappy}
            onClick={() => {
              if ("vibrate" in navigator) navigator.vibrate?.(6);
              onPick(o.value);
            }}
            className={
              "relative h-11 min-w-0 flex-1 rounded-full font-round text-[15px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-protein-soft " +
              (on ? "text-white" : "text-mute")
            }
          >
            {on && (
              <motion.span
                layoutId={`${uid}-thumb`}
                transition={springs.bouncy}
                aria-hidden
                className="neu-accent absolute inset-0 rounded-full"
              />
            )}
            <span className="relative">{o.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { lang, theme } = usePrefs();
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Settings")}>
      <div className="space-y-6 pb-2">
        <section aria-labelledby="lang-h" className="space-y-2.5">
          <h3 id="lang-h" className="font-round text-[18px] font-bold track-title">{t("Language")}</h3>
          <Segmented<Lang>
            label={t("Language")}
            value={lang}
            onPick={(v) => setPrefs({ lang: v })}
            options={[
              { value: "en", label: "English" },
              { value: "hi", label: "हिन्दी" },
            ]}
          />
          <p className="text-[13px] text-mute">{t("Voice logging also listens in the language you pick.")}</p>
        </section>

        <section aria-labelledby="theme-h" className="space-y-2.5">
          <h3 id="theme-h" className="font-round text-[18px] font-bold track-title">{t("Appearance")}</h3>
          <Segmented<ThemePref>
            label={t("Appearance")}
            value={theme}
            onPick={(v) => setPrefs({ theme: v })}
            options={[
              { value: "system", label: t("System") },
              { value: "light", label: t("Light") },
              { value: "dark", label: t("Dark") },
            ]}
          />
        </section>
      </div>
    </GlassBottomSheet>
  );
}
