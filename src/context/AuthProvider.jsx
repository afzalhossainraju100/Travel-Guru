import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { auth } from "../lib/firebase";
import { authApi } from "../services";
import { AuthContext } from "./AuthContext";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [loading, setLoading] = useState(true);
  // Extra fields (e.g. the name typed on the register form) for the next sync.
  const pendingSyncExtras = useRef({});

  const syncProfile = useCallback(async () => {
    const extras = pendingSyncExtras.current;
    pendingSyncExtras.current = {};
    const { user } = await authApi.sync(extras);
    setProfile(user);
    setProfileError("");
    return user;
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        setFirebaseUser(user);
        if (!user) {
          setProfile(null);
          setLoading(false);
          queryClient.clear();
          return;
        }
        setLoading(true);
        try {
          await syncProfile();
        } catch (error) {
          setProfile(null);
          setProfileError(error.message);
        } finally {
          setLoading(false);
        }
      }),
    [queryClient, syncProfile],
  );

  const login = useCallback(async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const loginWithGoogle = useCallback(async () => {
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
      firebaseUser, profile, loading, profileError, login, loginWithGoogle, register,
      logout, resetPassword, resendVerification, refreshVerification, refreshProfile, syncProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
