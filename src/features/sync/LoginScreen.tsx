"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GlassButton, springs } from "@/components/glass";
import { useT } from "@/lib/i18n";
import { setPrefs } from "@/lib/prefs";
import { closeLogin, sendPasswordReset, signInWithEmail, signInWithGoogle, useCloud } from "./cloud";

type Mode = "signIn" | "signUp";

const ERROR_TEXT: Record<string, string> = {
  "auth/invalid-credential": "Email or password is wrong.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/user-not-found": "Email or password is wrong.",
  "auth/invalid-email": "That email doesn't look right.",
  "auth/email-already-in-use": "That email already has an account. Sign in instead.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/operation-not-allowed": "Email sign-in isn't turned on yet.",
};

function Field({
  label,
  value,
  onChange,
  type,
  autoComplete,
  inputMode,
  trailing,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type: string;
  autoComplete: string;
  inputMode?: "email";
  trailing?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold text-mute">{label}</label>
      <div className="glass-inset mt-1.5 flex h-14 items-center rounded-full pl-5 pr-2 focus-within:ring-2 focus-within:ring-protein-soft">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          inputMode={inputMode}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none"
        />
        {trailing}
      </div>
    </div>
  );
}

function Panel() {
  const t = useT();
  const authError = useCloud((s) => s.authError);
  const fromSettings = useCloud((s) => s.loginOpen);
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const uid = useId();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await signInWithEmail(mode, email, password);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!email.trim()) {
      setNotice(t("Type your email above first."));
      return;
    }
    setBusy(true);
    const ok = await sendPasswordReset(email);
    setBusy(false);
    if (ok) setNotice(t("If that email has an account, a reset link is on its way."));
  };

  const skip = () => {
    setPrefs({ loginSkipped: true });
    closeLogin();
  };

  const errorText = authError ? t(ERROR_TEXT[authError] ?? "Couldn't sign in. Try again.") : "";

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springs.smooth}
        className="mb-7 flex flex-col items-center text-center"
      >
        <span className="glass-lg grid size-20 place-items-center rounded-full p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" className="size-full rounded-full" />
        </span>
        <h1 className="mt-5 font-round text-[32px] leading-tight font-bold track-display">ProteinSnap</h1>
        <p className="mt-1 text-[16px] text-mute">{t("Log your protein in seconds.")}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springs.smooth, delay: 0.08 }}
        className="space-y-5"
      >
        <div role="group" aria-label={t("Account")} className="glass-inset flex gap-1 rounded-full p-1">
          {(["signIn", "signUp"] as const).map((m) => {
            const on = mode === m;
            return (
              <motion.button
                key={m}
                type="button"
                aria-pressed={on}
                whileTap={{ scale: 0.96 }}
                transition={springs.snappy}
                onClick={() => {
                  setMode(m);
                  setNotice("");
                }}
                className={
                  "relative h-11 min-w-0 flex-1 rounded-full font-round text-[15px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-protein-soft " +
                  (on ? "text-white" : "text-mute")
                }
              >
                {on && (
                  <motion.span layoutId={`${uid}-mode`} transition={springs.bouncy} aria-hidden className="glass-accent absolute inset-0 rounded-full" />
                )}
                <span className="relative">{m === "signIn" ? t("Sign in") : t("Create account")}</span>
              </motion.button>
            );
          })}
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Field label={t("Email")} type="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} />
          <Field
            label={t("Password")}
            type={show ? "text" : "password"}
            autoComplete={mode === "signIn" ? "current-password" : "new-password"}
            value={password}
            onChange={setPassword}
            trailing={
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-pressed={show}
                className="h-11 rounded-full px-3 font-round text-[13px] font-bold text-protein outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
              >
                {show ? t("Hide") : t("Show")}
              </button>
            }
          />

          <AnimatePresence initial={false}>
            {(errorText || notice) && (
              <motion.p
                key={errorText || notice}
                role={errorText ? "alert" : "status"}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={springs.smooth}
                className={"overflow-hidden px-1 text-[14px] font-medium " + (errorText ? "text-flame" : "text-protein")}
              >
                {errorText || notice}
              </motion.p>
            )}
          </AnimatePresence>

          <GlassButton type="submit" variant="primary" size="lg" className="w-full" disabled={busy || !email || password.length === 0}>
            {busy ? t("One moment…") : mode === "signIn" ? t("Sign in") : t("Create account")}
          </GlassButton>
          {mode === "signIn" && (
            <button
              type="button"
              onClick={reset}
              disabled={busy}
              className="mx-auto block h-11 rounded-full px-4 text-[14px] font-semibold text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              {t("Forgot password?")}
            </button>
          )}
        </form>

        <div className="flex items-center gap-3 text-[13px] font-semibold text-mute" aria-hidden>
          <span className="glass-inset h-1 flex-1 rounded-full" />
          {t("or")}
          <span className="glass-inset h-1 flex-1 rounded-full" />
        </div>

        <GlassButton
          size="lg"
          className="w-full"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await signInWithGoogle();
            } finally {
              setBusy(false);
            }
          }}
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.4z" />
            <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5z" />
            <path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4z" />
            <path fill="#EA4335" d="M12 5.4c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 7.4 9 5.4 12 5.4z" />
          </svg>
          {t("Continue with Google")}
        </GlassButton>

        <button
          type="button"
          onClick={skip}
          className="mx-auto block h-11 rounded-full px-4 font-round text-[15px] font-bold text-protein outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
        >
          {fromSettings ? t("Not now") : t("Continue without an account")}
        </button>
        <p className="text-center text-[12px] text-mute">
          {t("An account backs up your log so it survives a new phone. You can add one any time in Settings.")}
        </p>
      </motion.div>
    </div>
  );
}

/**
 * Full-screen login. Shown once to people who aren't signed in (when cloud sync is configured),
 * and again whenever they choose to sign in from Settings. Skipping never blocks logging.
 */
export function LoginScreen({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="login"
          role="dialog"
          aria-modal="true"
          aria-label="ProteinSnap"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={springs.sheet}
          className="fixed inset-0 z-[60] overflow-y-auto scene-fill text-ink"
        >
          <Panel />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
