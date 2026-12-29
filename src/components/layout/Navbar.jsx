import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaBars, FaXmark } from "react-icons/fa6";
import logo from "../../assets/images/logo.png";
import { useAuth } from "../../context/AuthContext";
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
  const navigate = useNavigate();

  const handleLogout = async () => {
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
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <button
          className="btn btn-ghost btn-circle lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaXmark /> : <FaBars />}
        </button>

        <Link to="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="Travel Guru" className="h-9 w-auto" />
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

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <NotificationBell />
              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="btn btn-ghost gap-2 px-2" aria-label="Account menu">
                  <Avatar user={user} />
                  <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.name}</span>
                </button>
                <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl">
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
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm sm:btn-md">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm sm:btn-md">Get started</Link>
            </>
          )}
        </div>
      </nav>

      {menuOpen ? (
        <ul className="menu border-t border-base-300 bg-base-100 px-4 pb-4 lg:hidden">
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
          ) : null}
        </ul>
      ) : null}
    </header>
  );
}
