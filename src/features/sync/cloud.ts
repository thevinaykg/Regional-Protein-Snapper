"use client";

import { create } from "zustand";
import { useProteinStore } from "@/features/logger/store";
import { clean, mergeRemote, type DayDoc, type SettingsDoc } from "./merge";
import { cloudEnabled, getFirebase } from "./firebase";

export interface CloudUser {
  uid: string;
  name: string | null;
  email: string | null;
  photo: string | null;
}

export type CloudPhase = "off" | "loading" | "signedOut" | "syncing" | "synced" | "error";

interface CloudState {
  phase: CloudPhase;
  user: CloudUser | null;
  lastSync: number | null;
  /** Sign-in failed (Firebase error code). Cleared on the next attempt. */
  authError: string | null;
  /** The login screen was opened on purpose (from Settings), even if the user skipped it before. */
  loginOpen: boolean;
}

export const useCloud = create<CloudState>(() => ({
  phase: cloudEnabled ? "loading" : "off",
  user: null,
  lastSync: null,
  authError: null,
  loginOpen: false,
}));

const set = useCloud.setState;
const PUSH_DELAY_MS = 1500;
const PULL_OVERLAP_MS = 60_000; // tolerate small clock differences between phones

const waitForHydration = () =>
  new Promise<void>((resolve) => {
    if (useProteinStore.persist.hasHydrated()) return resolve();
    const off = useProteinStore.persist.onFinishHydration(() => {
      off();
      resolve();
    });
  });

/** Sign in with Google. Popups are blocked in some installed PWAs, so fall back to a redirect. */
export async function signInWithGoogle(): Promise<void> {
  set({ authError: null });
  const { auth } = await getFirebase();
  const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await import("firebase/auth");
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = (err as { code?: string }).code ?? "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(auth, provider);
    } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
      set({ authError: code || "unknown" });
    }
  }
}

export const openLogin = () => set({ loginOpen: true, authError: null });
export const closeLogin = () => set({ loginOpen: false, authError: null });

type EmailMode = "signIn" | "signUp";

/** Email and password. Firebase has no usernames, so the email is the username. */
export async function signInWithEmail(mode: EmailMode, email: string, password: string): Promise<boolean> {
  set({ authError: null });
  try {
    const { auth } = await getFirebase();
    const fa = await import("firebase/auth");
    if (mode === "signUp") await fa.createUserWithEmailAndPassword(auth, email.trim(), password);
    else await fa.signInWithEmailAndPassword(auth, email.trim(), password);
    return true;
  } catch (err) {
    set({ authError: (err as { code?: string }).code ?? "unknown" });
    return false;
  }
}

/** Sends Firebase's reset email. Resolves true even for unknown addresses (Firebase doesn't reveal them). */
export async function sendPasswordReset(email: string): Promise<boolean> {
  set({ authError: null });
  try {
    const { auth } = await getFirebase();
    const { sendPasswordResetEmail } = await import("firebase/auth");
    await sendPasswordResetEmail(auth, email.trim());
    return true;
  } catch (err) {
    set({ authError: (err as { code?: string }).code ?? "unknown" });
    return false;
  }
}

export async function signOutOfCloud(): Promise<void> {
  const { auth } = await getFirebase();
  const { signOut } = await import("firebase/auth");
  await signOut(auth); // local data stays on the device
}

/**
 * Starts listening for sign-in and keeps the device and Firestore in step.
 * Layout: users/{uid}/days/{YYYY-MM-DD} = { entries, updatedAt } and users/{uid}/meta/settings.
 * Returns a cleanup function.
 */
export function startCloud(): () => void {
  if (!cloudEnabled) return () => {};
  let stopped = false;
  let unsubAuth = () => {};
  let unsubStore = () => {};
  let timer: number | undefined;
  let uid: string | null = null;
  let running = false;
  let rerun = false;
  let repush = false;
  /** What this device has already written, so only newer changes are pushed. */
  let pushedDays: Record<string, number> = {};
  let pushedSettings = 0;

  const run = async (full: boolean) => {
    if (!uid || stopped) return;
    if (running) {
      rerun = true;
      return;
    }
    running = true;
    const myUid = uid;
    try {
      set({ phase: "syncing" });
      const { db } = await getFirebase();
      const fs = await import("firebase/firestore");
      const days = fs.collection(db, "users", myUid, "days");
      const store = useProteinStore.getState();
      const sinceFull = full || store.syncMeta.lastPull === 0;
      const [daySnap, settingsSnap] = await Promise.all([
        sinceFull
          ? fs.getDocs(days)
          : fs.getDocs(fs.query(days, fs.where("updatedAt", ">", Math.max(0, store.syncMeta.lastPull - PULL_OVERLAP_MS)))),
        fs.getDoc(fs.doc(db, "users", myUid, "meta", "settings")),
      ]);
      if (stopped || uid !== myUid) return;

      const remoteDays: Record<string, DayDoc> = {};
      daySnap.forEach((d) => {
        remoteDays[d.id] = d.data() as DayDoc;
      });
      const remoteSettings = settingsSnap.exists() ? (settingsSnap.data() as SettingsDoc) : null;

      const cur = useProteinStore.getState();
      const merged = mergeRemote(cur, remoteDays, remoteSettings, sinceFull);
      if (merged.changed || merged.syncMeta.lastPull !== cur.syncMeta.lastPull) {
        useProteinStore.getState().applyRemote({
          logs: merged.logs,
          usualMeals: merged.usualMeals,
          proteinTarget: merged.proteinTarget,
          profile: merged.profile,
          syncMeta: merged.syncMeta,
        });
      }
      for (const [day, doc] of Object.entries(remoteDays)) pushedDays[day] = Math.max(pushedDays[day] ?? 0, doc.updatedAt);
      if (remoteSettings) pushedSettings = Math.max(pushedSettings, remoteSettings.updatedAt);

      await push(myUid, merged.pushDays, merged.pushSettings);
      set({ phase: "synced", lastSync: Date.now() });
    } catch {
      set({ phase: "error" });
    } finally {
      running = false;
      if (rerun) {
        rerun = false;
        repush = false;
        void run(false);
      } else if (repush) {
        repush = false;
        void pushPending();
      }
    }
  };

  /** Write the given days (and settings) using the timestamps already recorded locally. */
  const push = async (forUid: string, dayKeys: string[], settings: boolean) => {
    if (dayKeys.length === 0 && !settings) return;
    const { db } = await getFirebase();
    const fs = await import("firebase/firestore");
    const s = useProteinStore.getState();
    const ops: Array<(b: ReturnType<typeof fs.writeBatch>) => void> = [];
    for (const day of dayKeys) {
      const updatedAt = s.syncMeta.days[day] ?? Date.now();
      ops.push((b) => b.set(fs.doc(db, "users", forUid, "days", day), clean({ entries: s.logs[day] ?? [], updatedAt })));
      pushedDays[day] = updatedAt;
    }
    if (settings) {
      const updatedAt = s.syncMeta.settings || Date.now();
      ops.push((b) =>
        b.set(
          fs.doc(db, "users", forUid, "meta", "settings"),
          clean({ usualMeals: s.usualMeals, proteinTarget: s.proteinTarget, profile: s.profile, updatedAt }),
        ),
      );
      pushedSettings = updatedAt;
    }
    for (let i = 0; i < ops.length; i += 400) {
      const batch = fs.writeBatch(db);
      ops.slice(i, i + 400).forEach((op) => op(batch));
      await batch.commit();
    }
  };

  const pushPending = async () => {
    if (!uid) return;
    if (running) {
      repush = true; // pick these edits up as soon as the current sync ends
      return;
    }
    const s = useProteinStore.getState();
    const dayKeys = Object.keys(s.syncMeta.days).filter((d) => s.syncMeta.days[d] > (pushedDays[d] ?? 0));
    const settings = s.syncMeta.settings > pushedSettings;
    if (dayKeys.length === 0 && !settings) return;
    try {
      set({ phase: "syncing" });
      await push(uid, dayKeys, settings);
      set({ phase: "synced", lastSync: Date.now() });
    } catch {
      set({ phase: "error" });
    }
  };

  const onSignedIn = async (user: CloudUser) => {
    await waitForHydration();
    if (stopped) return;
    const s = useProteinStore.getState();
    if (s.syncMeta.uid && s.syncMeta.uid !== user.uid) {
      // This device's data belongs to someone else: never mix it into this account.
      s.resetForAccountSwitch(user.uid);
    } else if (!s.syncMeta.uid) {
      s.applyRemote({ logs: s.logs, syncMeta: { ...s.syncMeta, uid: user.uid } });
    }
    uid = user.uid;
    pushedDays = {};
    pushedSettings = 0;
    set({ user, loginOpen: false, authError: null });
    await run(true);
    unsubStore();
    unsubStore = useProteinStore.subscribe((state, prev) => {
      if (state.syncMeta === prev.syncMeta) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void pushPending(), PUSH_DELAY_MS);
    });
    void pushPending(); // anything edited while the first sync ran
  };

  const onWake = () => {
    if (document.visibilityState === "visible" && uid) void run(false);
  };
  document.addEventListener("visibilitychange", onWake);
  window.addEventListener("online", onWake);

  void (async () => {
    const { auth } = await getFirebase();
    const { onAuthStateChanged } = await import("firebase/auth");
    if (stopped) return;
    unsubAuth = onAuthStateChanged(auth, (u) => {
      if (u) {
        void onSignedIn({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL });
      } else {
        uid = null;
        unsubStore();
        window.clearTimeout(timer);
        set({ phase: "signedOut", user: null });
      }
    });
  })().catch(() => set({ phase: "error" }));

  return () => {
    stopped = true;
    unsubAuth();
    unsubStore();
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onWake);
    window.removeEventListener("online", onWake);
  };
}
