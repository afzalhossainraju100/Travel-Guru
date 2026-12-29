import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { auth, googleOpensInSameTab } from "../lib/firebase";
import { rememberReturnPath } from "../lib/returnPath";
import { authApi } from "../services";
import { AuthContext } from "./AuthContext";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const RETRY_DELAYS = [800, 2500];

/**
 * Loads the profile after sign-in. A dropped connection or a server that is
 * still waking up gets two more tries; a real refusal (4xx) fails at once.
 */
async function syncWithRetry(extras) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await authApi.sync(extras);
    } catch (error) {
      const temporary = !error.status || error.status >= 500;
      if (!temporary || attempt >= RETRY_DELAYS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS[attempt]));
    }
  }
}

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [googleError, setGoogleError] = useState(null);
  const [loading, setLoading] = useState(true);
  // Extra fields (e.g. the name typed on the register form) for the next sync.
  const pendingSyncExtras = useRef({});
  const wasSignedIn = useRef(false);

  const syncProfile = useCallback(async () => {
    const extras = pendingSyncExtras.current;
    pendingSyncExtras.current = {};
    try {
      const { user } = await syncWithRetry(extras);
      setProfile(user);
      setProfileError("");
      return user;
    } catch (error) {
      pendingSyncExtras.current = extras; // keep the typed name for "Try again"
      setProfileError(error.message);
      throw error;
    }
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        setFirebaseUser(user);
        if (!user) {
          setProfile(null);
          setLoading(false);
          // Only on a real sign-out. Firebase also reports "no user" when a guest
          // opens the site; clearing then would cancel the page's first requests.
          if (wasSignedIn.current) queryClient.clear();
          wasSignedIn.current = false;
          return;
        }
        wasSignedIn.current = true;
        setLoading(true);
        try {
          await syncProfile();
        } catch {
          setProfile(null); // syncProfile already stored the message to show
        } finally {
          setLoading(false);
        }
      }),
    [queryClient, syncProfile],
  );

  // Same-tab Google sign-in reports a problem only after the page has come back.
  useEffect(() => {
    if (googleOpensInSameTab) getRedirectResult(auth).catch(setGoogleError);
  }, []);

  const login = useCallback(async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const loginWithGoogle = useCallback(async (returnPath) => {
    if (googleOpensInSameTab) {
      setGoogleError(null);
      rememberReturnPath(returnPath);
      await signInWithRedirect(auth, googleProvider); // leaves the page
      return;
    }
    await signInWithPopup(auth, googleProvider);
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    pendingSyncExtras.current = { name };
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    sendEmailVerification(credential.user).catch(() => {});
    return credential.user;
  }, []);

  const logout = useCallback(() => signOut(auth), []);

  const resetPassword = useCallback(
    (email) => sendPasswordResetEmail(auth, email),
    [],
  );

  const resendVerification = useCallback(async () => {
    if (auth.currentUser) await sendEmailVerification(auth.currentUser);
  }, []);

  /** After the user clicks the link in their inbox. */
  const refreshVerification = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setFirebaseUser({ ...auth.currentUser });
    await syncProfile();
    return auth.currentUser.emailVerified;
  }, [syncProfile]);

  const refreshProfile = useCallback(async () => {
    const { user } = await authApi.me();
    setProfile(user);
    return user;
  }, []);

  const value = useMemo(
    () => ({
      firebaseUser,
      user: profile,
      isAuthenticated: Boolean(firebaseUser && profile),
      isAdmin: profile?.role === "admin",
      emailVerified: Boolean(firebaseUser?.emailVerified),
      loading,
      profileError,
      googleError,
      login,
      loginWithGoogle,
      register,
      logout,
      resetPassword,
      resendVerification,
      refreshVerification,
      refreshProfile,
      setProfile,
      retrySync: syncProfile,
    }),
    [
      firebaseUser, profile, loading, profileError, googleError, login, loginWithGoogle, register,
      logout, resetPassword, resendVerification, refreshVerification, refreshProfile, syncProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
