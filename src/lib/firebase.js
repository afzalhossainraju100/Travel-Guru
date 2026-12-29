import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);

/**
 * On desktop, Firebase loads its Google sign-in helper (gapi + an auth iframe)
 * only when signInWithPopup is first called. On a slow connection that takes
 * longer than the browser's ~5s "user just clicked" window, so the popup is
 * blocked (auth/popup-blocked). Loading it ahead of the click lets the popup
 * open instantly. This is the same call Firebase makes up front on Safari and
 * mobile; it is idempotent and safe to call repeatedly.
 */
export function preloadGoogleSignIn() {
  try {
    auth._popupRedirectResolver?._initialize?.(auth)?.catch?.(() => {});
  } catch {
    // Internal API changed: sign-in still works, just without the warm-up.
  }
}
