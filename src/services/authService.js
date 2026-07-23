/**
 * src/services/authService.js
 * ─────────────────────────────────────────────────────────────────
 * Firebase Authentication service for MoneyLens AI.
 *
 * Exported API:
 *   signInWithGoogle()
 *   signInWithEmail(email, password)
 *   signUpWithEmail(email, password, displayName)
 *   signOutUser()
 *   subscribeToAuthChanges(callback)  → unsubscribe function
 *
 * All functions return structured result objects:
 *   { success: true, user }  or  { success: false, error: string }
 *
 * @module authService
 */

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

import { auth, isFirebaseConfigured } from './firebase.js';

/* ── Guard helper ────────────────────────────────────────────────── */
function checkFirebase() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Add Firebase env vars to .env');
  }
}

/* ── Error message normaliser ────────────────────────────────────── */
const AUTH_ERROR_MAP = {
  'auth/invalid-credential':        'Invalid email or password.',
  'auth/user-not-found':            'No account found with this email.',
  'auth/wrong-password':            'Incorrect password.',
  'auth/email-already-in-use':      'An account already exists with this email.',
  'auth/weak-password':             'Password must be at least 6 characters.',
  'auth/invalid-email':             'Please enter a valid email address.',
  'auth/too-many-requests':         'Too many attempts. Please try again later.',
  'auth/popup-closed-by-user':      'Sign-in was cancelled.',
  'auth/network-request-failed':    'Network error. Please check your connection.',
  'auth/cancelled-popup-request':   'Only one sign-in popup allowed at a time.',
};

function friendlyError(err) {
  return AUTH_ERROR_MAP[err.code] ?? err.message ?? 'Authentication failed.';
}

/* ═══════════════════════════════════════════════════════════════
   SIGN IN — GOOGLE
═══════════════════════════════════════════════════════════════ */

/**
 * Opens a Google OAuth popup and signs the user in.
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export async function signInWithGoogle() {
  try {
    checkFirebase();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    return { success: true, user: result.user };
  } catch (err) {
    return { success: false, error: friendlyError(err) };
  }
}

/* ═══════════════════════════════════════════════════════════════
   SIGN IN — EMAIL / PASSWORD
═══════════════════════════════════════════════════════════════ */

/**
 * Signs in with an existing email/password account.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export async function signInWithEmail(email, password) {
  try {
    checkFirebase();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: cred.user };
  } catch (err) {
    return { success: false, error: friendlyError(err) };
  }
}

/* ═══════════════════════════════════════════════════════════════
   SIGN UP — EMAIL / PASSWORD
═══════════════════════════════════════════════════════════════ */

/**
 * Creates a new account with email/password and optional display name.
 * @param {string} email
 * @param {string} password
 * @param {string} [displayName]
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export async function signUpWithEmail(email, password, displayName = '') {
  try {
    checkFirebase();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
    return { success: true, user: cred.user };
  } catch (err) {
    return { success: false, error: friendlyError(err) };
  }
}

/* ═══════════════════════════════════════════════════════════════
   SIGN OUT
═══════════════════════════════════════════════════════════════ */

/**
 * Signs the current user out.
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function signOutUser() {
  try {
    checkFirebase();
    await signOut(auth);
    return { success: true };
  } catch (err) {
    return { success: false, error: friendlyError(err) };
  }
}

/* ═══════════════════════════════════════════════════════════════
   AUTH STATE LISTENER
═══════════════════════════════════════════════════════════════ */

/**
 * Subscribes to Firebase auth state changes.
 * Calls `callback(user)` whenever auth state changes.
 * Returns an unsubscribe function — call it in useEffect cleanup.
 *
 * @param {(user: object|null) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function subscribeToAuthChanges(callback) {
  if (!isFirebaseConfigured || !auth) {
    // Not configured — immediately call with null and return no-op
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
