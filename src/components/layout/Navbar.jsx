import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import * as Motion from "motion/react-m";
import toast from "react-hot-toast";
import { FaBars, FaXmark } from "react-icons/fa6";
import { useAuth } from "../../context/AuthContext";
import { BRAND } from "../../lib/brand";
import { BrandLockup } from "./BrandLogo";
import NotificationBell from "./NotificationBell";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/packages", label: "Packages" },
  { to: "/custom-tour", label: "Custom tour" },
  { to: "/blog", label: "Blog" },
];

export function Avatar({ user, size = "w-9" }) {
  const name = user?.name || user?.email || "?";
  // Google profile photo links expire; fall back to the initial instead of a broken image.
  const [brokenSrc, setBrokenSrc] = useState(null);
  const src = user?.profileImage;
  return src && src !== brokenSrc ? (
    <div className="avatar">
      <div className={`${size} rounded-full ring-2 ring-primary/20`}>
        <img src={src} alt={name} referrerPolicy="no-referrer" onError={() => setBrokenSrc(src)} />
      </div>
    </div>
  ) : (
    <div className="avatar avatar-placeholder">
      <div className={`${size} rounded-full bg-primary text-primary-content`}>
        <span className="font-bold">{name.charAt(0).toUpperCase()}</span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuButton = useRef(null);
  const accountButton = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Any navigation closes the menus, whichever link caused it.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    if (!menuOpen && !accountOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      (accountOpen ? accountButton : menuButton).current?.focus();
      setMenuOpen(false);
      setAccountOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, accountOpen]);

  const handleLogout = async () => {
    setAccountOpen(false);
    await logout();
    toast.success("Signed out. See you on your next trip!");
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? "bg-primary text-primary-content" : "text-base-content/80 hover:bg-base-200"
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-base-300/70 bg-base-100/85 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-2 sm:gap-3 sm:px-4">
        <button
          ref={menuButton}
          className="btn btn-ghost btn-circle lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaXmark /> : <FaBars />}
        </button>

        <Link to="/" className="shrink-0" aria-label={`${BRAND.name}, home`} onClick={() => setMenuOpen(false)}>
          <BrandLockup />
        </Link>

        <ul className="ml-6 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <NotificationBell />
              <div className="relative">
                <button
                  ref={accountButton}
                  className="btn btn-ghost gap-2 px-2"
                  aria-label="Account menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((v) => !v)}
                >
                  <Avatar user={user} />
                  <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.name}</span>
                </button>
                {accountOpen ? (
                <>
                <div className="fixed inset-0 z-40 h-screen" onClick={() => setAccountOpen(false)} />
                <ul onClick={() => setAccountOpen(false)} className="menu absolute right-0 z-50 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl">
                  <li className="menu-title">
                    <span className="truncate">{user.email}</span>
                    <span className={`badge badge-sm mt-1 ${isAdmin ? "badge-secondary" : "badge-ghost"}`}>
                      {isAdmin ? "Admin" : "Traveler"}
                    </span>
                  </li>
                  <li><Link to="/dashboard">Dashboard</Link></li>
                  {isAdmin ? (
                    <li><Link to="/dashboard/admin/bookings">Manage bookings</Link></li>
                  ) : (
                    <li><Link to="/dashboard/bookings">My bookings</Link></li>
                  )}
                  <li><Link to="/dashboard/profile">Profile</Link></li>
                  <li><button onClick={handleLogout} className="text-error">Sign out</button></li>
                </ul>
                </>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm hidden sm:btn-md sm:inline-flex">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm sm:btn-md">Get started</Link>
            </>
          )}
        </div>
      </nav>

      <AnimatePresence>
      {menuOpen ? (
        <Motion.ul
          key="mobile-menu"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="menu w-full border-t border-base-300 bg-base-100 px-4 pb-4 lg:hidden"
        >
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} onClick={() => setMenuOpen(false)}>
                {link.label}
              </NavLink>
            </li>
          ))}
          {user ? (
            <li>
              <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
            </li>
          ) : (
            <li><NavLink to="/login" onClick={() => setMenuOpen(false)}>Sign in</NavLink></li>
          )}
        </Motion.ul>
      ) : null}
      </AnimatePresence>
    </header>
  );
}
