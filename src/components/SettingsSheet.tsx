"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { GlassBottomSheet, GlassButton, springs } from "@/components/glass";
import { cloudEnabled } from "@/features/sync/firebase";
import { signInWithGoogle, signOutOfCloud, useCloud } from "@/features/sync/cloud";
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
    <div role="group" aria-label={label} className="glass-inset flex gap-1 rounded-full p-1">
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
                className="glass-accent absolute inset-0 rounded-full"
              />
            )}
            <span className="relative">{o.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

function AccountSection() {
  const t = useT();
  const { phase, user, lastSync, authError } = useCloud();
  const [busy, setBusy] = useState(false);
  const status =
    phase === "syncing"
      ? t("Syncing…")
      : phase === "error"
        ? t("Couldn't sync. Will retry when you're back online.")
        : lastSync
          ? t("Synced at {time}", { time: new Date(lastSync).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) })
          : t("Synced");

  return (
    <section aria-labelledby="acct-h" className="space-y-2.5">
      <h3 id="acct-h" className="font-round text-[18px] font-bold track-title">{t("Account")}</h3>
      {user ? (
        <div className="glass-inset flex items-center gap-3 rounded-[24px] p-3">
          {user.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photo} alt="" referrerPolicy="no-referrer" className="size-11 shrink-0 rounded-full" />
          ) : (
            <span aria-hidden className="glass-sm grid size-11 shrink-0 place-items-center rounded-full font-round font-bold">
              {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-round text-[15px] font-bold leading-tight">{user.name ?? user.email}</p>
            <p role="status" className={"truncate text-[13px] " + (phase === "error" ? "text-flame" : "text-mute")}>{status}</p>
          </div>
          <GlassButton size="sm" disabled={busy} onClick={async () => { setBusy(true); try { await signOutOfCloud(); } finally { setBusy(false); } }}>
            {t("Sign out")}
          </GlassButton>
        </div>
      ) : (
        <>
          <GlassButton
            variant="primary"
            size="lg"
            className="w-full"
            disabled={busy || phase === "loading"}
            onClick={async () => { setBusy(true); try { await signInWithGoogle(); } finally { setBusy(false); } }}
          >
            {t("Continue with Google")}
          </GlassButton>
          <p className="text-[13px] text-mute">{t("Back up your log and pick it up on any phone.")}</p>
          {authError && <p role="alert" className="text-[13px] text-flame">{t("Couldn't sign in. Try again.")}</p>}
        </>
      )}
    </section>
  );
}

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { lang, theme } = usePrefs();
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Settings")}>
      <div className="space-y-6 pb-2">
        {cloudEnabled && <AccountSection />}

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
