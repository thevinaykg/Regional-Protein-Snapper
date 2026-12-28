import type { FirebaseApp } from "firebase/app";
import type { Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";

/**
 * Firebase web config. These values are public by design (they identify the project, they don't
 * grant access: Firestore security rules do). Cloud sync stays off until all four are set.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const cloudEnabled = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

export interface Firebase {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let instance: Promise<Firebase> | null = null;

/** Loads the Firebase SDK on demand, so people who never sign in never download it. */
export function getFirebase(): Promise<Firebase> {
  instance ??= (async () => {
    const [{ initializeApp, getApps, getApp }, { getAuth }, { initializeFirestore, persistentLocalCache, persistentMultipleTabManager }] =
      await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
    const app = getApps().length ? getApp() : initializeApp(config);
    const auth = getAuth(app);
    // Offline-first: writes queue on the device and flush when the connection returns.
    const db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
    return { app, auth, db };
  })();
  return instance;
}
