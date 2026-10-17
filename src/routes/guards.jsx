import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/ui/Feedback";

function ProfileSyncError() {
  const { profileError, retrySync, logout } = useAuth();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">We couldn't load your account</h1>
      <p className="mt-2 text-base-content/70">{profileError}</p>
      <div className="mt-6 flex justify-center gap-3">
        <button className="btn btn-primary" onClick={() => retrySync()}>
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
            This area is for the Travel Guru team. Want to join? Request admin access.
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
    const from = location.state?.from?.pathname || "/dashboard";
    return <Navigate to={from} replace />;
  }
  return children;
}
