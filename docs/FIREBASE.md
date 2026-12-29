# Cloud sync and Google sign-in (Firebase)

Off by default. The app works fully on-device; sync turns on when four public env vars are set.

## One-time setup (about 10 minutes, free Spark plan)
1. [console.firebase.google.com](https://console.firebase.google.com) > **Add project** (name it e.g. `proteinsnap`; Analytics not needed).
2. **Build > Authentication > Get started > Sign-in method**: enable **Google** (pick a support email, Save) and **Email/Password** (the first toggle only; "Email link" is not used).
3. **Authentication > Settings > Authorized domains > Add domain**: `protein-snapper.vercel.app` (and any custom domain). `localhost` is there already. Vercel preview URLs are not authorized, so sign-in only works on the domains you add.
4. **Build > Firestore Database > Create database** > Production mode > pick a region near your users (e.g. `asia-south1` Mumbai).
5. Firestore > **Rules** tab > paste the contents of `firestore.rules` from this repo > **Publish**.
6. **Project settings (gear) > General > Your apps > Web (`</>`)** > register an app (no hosting). Copy the `firebaseConfig` values.
7. In Vercel > the project > **Settings > Environment Variables**, add for Production (and Preview if wanted):
   - `NEXT_PUBLIC_FIREBASE_API_KEY` = `apiKey`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` = `authDomain` (looks like `proteinsnap.firebaseapp.com`)
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID` = `projectId`
   - `NEXT_PUBLIC_FIREBASE_APP_ID` = `appId`
8. Redeploy. Settings (tap the logo) then shows **Continue with Google**.

These values are public by design; the Firestore rules are what protect the data.

## Login screen
When the four env vars are set and nobody is signed in, the app opens a login screen once: Sign in / Create account with email and password (Firebase has no separate usernames, so the email is the username), Continue with Google, a password reset link, and **Continue without an account**, which is remembered (`loginSkipped` in `proteinsnap:prefs`). Settings > Sign in or create account reopens it. Email addresses are not verified yet.

## Data model
- `users/{uid}/days/{YYYY-MM-DD}` = `{ entries: FoodEntry[], updatedAt }`
- `users/{uid}/meta/settings` = `{ usualMeals, proteinTarget, profile, updatedAt }`

## How sync behaves
- Every local edit is stamped (`syncMeta` in the persisted store). Last write wins per day and for settings; a day only one side has is kept.
- Edits push 1.5 s after the last change. The app pulls on sign-in, when the tab becomes visible, and when the connection returns, fetching only days newer than the last pull.
- Firestore's offline cache queues writes while offline and flushes them later.
- Signing out keeps the data on the phone. Signing in as a **different** Google account clears the phone's data first, so two people's logs are never merged.
- iOS home-screen PWAs can block the Google popup; the app falls back to a redirect. If that loops on Safari, set `authDomain` to a domain you serve the app from (Firebase "auth on your own domain").

## Not done
Apple sign-in (needs a paid Apple Developer account), a server-enforced AI limit per account (comes with the paywall), account deletion.
