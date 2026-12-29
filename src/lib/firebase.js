import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

/**
 * On the main address Google opens in the same tab, so pop-up blockers can't stop it.
 * Browsers only allow that when the sign-in pages share the site's own address:
 * vercel.json forwards /__/ to Firebase, and https://<host>/__/auth/handler must be an
 * authorized redirect URI in Google Cloud. Every other address uses the pop-up window.
 */
const SAME_TAB_HOSTS = ["jrtourandtravels.vercel.app"];
export const googleOpensInSameTab = SAME_TAB_HOSTS.includes(window.location.hostname);

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: googleOpensInSameTab
    ? window.location.hostname
    : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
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
  if (googleOpensInSameTab) return;
  try {
    auth._popupRedirectResolver?._initialize?.(auth)?.catch?.(() => {});
  } catch {
    // Internal API changed: sign-in still works, just without the warm-up.
  }
}
