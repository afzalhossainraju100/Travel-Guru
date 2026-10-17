import { lazy, Suspense, useState } from "react";
import { NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import {
  FaChartPie, FaSuitcaseRolling, FaHeart, FaUser, FaUserShield, FaMapLocationDot,
  FaBoxOpen, FaVideo, FaPersonHiking, FaUsers, FaKey, FaCompass,
} from "react-icons/fa6";
import Navbar, { Avatar } from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import { authErrorMessage } from "../lib/authErrors";

const ChatBotWidget = lazy(() => import("../components/chat/ChatBotWidget"));

export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
      <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      <Suspense fallback={null}>
        <ChatBotWidget />
      </Suspense>
    </>
  );
}

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const travelerLinks = [
  { to: "/dashboard", label: "Overview", icon: FaChartPie, end: true },
  { to: "/dashboard/bookings", label: "My bookings", icon: FaSuitcaseRolling },
  { to: "/dashboard/wishlist", label: "Wishlist", icon: FaHeart },
  { to: "/custom-tour", label: "Plan custom tour", icon: FaMapLocationDot },
  { to: "/dashboard/profile", label: "Profile", icon: FaUser },
  { to: "/dashboard/become-admin", label: "Become an admin", icon: FaKey },
];

const adminLinks = [
  { to: "/dashboard", label: "Overview", icon: FaChartPie, end: true },
  { to: "/dashboard/admin/bookings", label: "Bookings & quotes", icon: FaSuitcaseRolling },
  { to: "/dashboard/admin/packages", label: "Packages", icon: FaBoxOpen },
  { to: "/dashboard/admin/guides", label: "Tour guides", icon: FaPersonHiking },
  { to: "/dashboard/admin/blogs", label: "Blog videos", icon: FaVideo },
  { to: "/dashboard/admin/users", label: "Users & roles", icon: FaUsers },
  { to: "/dashboard/admin/admin-requests", label: "Admin requests", icon: FaUserShield },
  { to: "/dashboard/bookings", label: "My own trips", icon: FaCompass, end: true },
  { to: "/dashboard/profile", label: "Profile", icon: FaUser },
];

function VerifyEmailBanner() {
  const { firebaseUser, emailVerified, resendVerification, refreshVerification } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!firebaseUser || emailVerified) return null;

  const run = async (fn, okMessage) => {
    setBusy(true);
    try {
      const result = await fn();
      if (result === false) toast.error("Not verified yet — click the link in your inbox first.");
      else toast.success(okMessage);
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="status" className="alert alert-warning alert-soft mb-6 flex-wrap">
      <span>
        Please verify <b>{firebaseUser.email}</b> — check your inbox for the link from Firebase.
      </span>
      <div className="flex gap-2">
        <button className="btn btn-sm" disabled={busy} onClick={() => run(resendVerification, "Verification email sent.")}>
          Resend email
        </button>
        <button className="btn btn-sm btn-warning" disabled={busy} onClick={() => run(refreshVerification, "Email verified. Thank you!")}>
          I've verified
        </button>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  const { user, isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : travelerLinks;

  const itemClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive ? "bg-primary text-primary-content shadow" : "text-base-content/75 hover:bg-base-200"
    }`;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="no-print sticky top-22 hidden h-fit w-64 shrink-0 rounded-box border border-base-300 bg-base-100 p-4 lg:block">
          <div className="flex items-center gap-3 border-b border-base-300 pb-4">
            <Avatar user={user} size="w-11" />
            <div className="min-w-0">
              <p className="truncate font-bold">{user?.name}</p>
              <span className={`badge badge-sm ${isAdmin ? "badge-secondary" : "badge-ghost"}`}>
                {isAdmin ? "Admin" : "Traveler"}
              </span>
            </div>
          </div>
          <nav className="mt-4 space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={itemClass}>
                <Icon className="shrink-0" /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 grow">
          {/* Mobile tab strip */}
          <nav className="no-print -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `btn btn-sm shrink-0 rounded-full ${isActive ? "btn-primary" : "btn-ghost bg-base-100"}`}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <VerifyEmailBanner />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
