import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/ui/Feedback";
import { pathFrom, rememberReturnPath, savedReturnPath } from "../lib/returnPath";

function ProfileSyncError() {
  const { profileError, retrySync, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const retry = async () => {
    setBusy(true);
    try {
      await retrySync();
    } catch {
      setBusy(false); // the reason is shown through profileError
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">We couldn't load your account</h1>
      <p role="alert" className="mt-2 text-base-content/70">You're signed in, but our server didn't respond properly. {profileError}</p>
      <div className="mt-6 flex justify-center gap-3">
        <button className="btn btn-primary" onClick={retry} disabled={busy}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : null}
          Try again
        </button>
        <button className="btn btn-ghost" onClick={logout}>
          Sign out
        </button>
      </div>
    </div>
  );
}

/** Signed-in users only. */
export function PrivateRoute({ children }) {
  const { firebaseUser, user, loading } = useAuth();
  const location = useLocation();
  const arrived = Boolean(firebaseUser && user);
  useEffect(() => {
    if (arrived) rememberReturnPath(""); // used once; the next sign-in starts fresh
  }, [arrived]);

  if (loading) return <PageLoader label="Checking your session…" />;
  if (!firebaseUser) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!user) return <ProfileSyncError />;
  return children;
}

/** Admins only. The server enforces this too — this is just for UX. */
export function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  return (
    <PrivateRoute>
      {isAdmin ? (
        children
      ) : (
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-6xl">🔒</p>
          <h1 className="mt-4 text-2xl font-bold">Admins only</h1>
          <p className="mt-2 text-base-content/70">
            This area is for the JR Tour & Travels team. Want to join? Request admin access.
          </p>
          <Link to="/dashboard/become-admin" className="btn btn-primary mt-6">
            Request admin access
          </Link>
        </div>
      )}
    </PrivateRoute>
  );
}

/** Login / register pages: bounce signed-in users to where they were going. */
export function GuestRoute({ children }) {
  const { firebaseUser, user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (firebaseUser && user) {
    // Keep the query string too, e.g. /custom-tour?destination=Sylhet
    const to = pathFrom(location.state?.from) || savedReturnPath() || "/dashboard";
    return <Navigate to={to} replace />;
  }
  // Signed in with Firebase but our server didn't answer: say so, instead of
  // showing the login form again as if nothing had happened.
  if (firebaseUser) return <ProfileSyncError />;
  return children;
}
