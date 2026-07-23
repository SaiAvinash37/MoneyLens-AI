/**
 * src/services/firebase.js
 * ─────────────────────────────────────────────────────────────────
 * Firebase initialisation for MoneyLens AI.
 *
 * Reads config from Vite environment variables.
 * Exports initialized `auth` and `db` (Firestore) singletons.
 *
 * If Firebase env vars are missing, `isFirebaseConfigured` is false
 * and all Firebase features gracefully degrade to a "sign-in" prompt.
 *
 * Required .env variables:
 *   VITE_FIREBASE_API_KEY
 *   VITE_FIREBASE_AUTH_DOMAIN
 *   VITE_FIREBASE_PROJECT_ID
 *   VITE_FIREBASE_STORAGE_BUCKET
 *   VITE_FIREBASE_MESSAGING_SENDER_ID
 *   VITE_FIREBASE_APP_ID
 */

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/* ── Read config from environment ────────────────────────────────── */
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * True if all required Firebase environment variables are present.
 * Used by UI components to conditionally show auth features.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId
);

/* ── Initialise Firebase (singleton) ─────────────────────────────── */
let auth = null;
let db   = null;

if (isFirebaseConfigured) {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db   = getFirestore(app);
}

export { auth, db };
