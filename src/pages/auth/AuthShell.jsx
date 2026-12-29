import { useEffect, useState } from "react";
import { FaGoogle } from "react-icons/fa6";
import toast from "react-hot-toast";
import heroBg from "../../assets/images/hero-bg.webp";
import { useAuth } from "../../context/AuthContext";
import { authErrorMessage } from "../../lib/authErrors";
import { preloadGoogleSignIn } from "../../lib/firebase";

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div
        className="relative hidden bg-cover bg-center lg:block"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-linear-to-br from-brand-900/85 via-brand-700/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="font-display text-6xl leading-none tracking-wide">Explore Bangladesh</p>
          <p className="mt-4 max-w-md text-white/85">
            Book curated tours or design your own trip. Transparent quotes, secure payment and a
            local guide on every journey.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-white/90">
            <li>✓ Sajek, Cox's Bazar, Sundarbans, Sreemangal and more</li>
            <li>✓ Custom tours priced by our team within 24 hours</li>
            <li>✓ Track every booking from request to return</li>
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-up">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-base-content/70">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-base-content/70">{footer}</div>
        </div>
      </div>
    </div>
  );
}

// The user closed the popup or clicked twice — not worth an error toast.
const SILENT_GOOGLE_ERRORS = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export function GoogleButton({ label = "Continue with Google", onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);

  // Warm up Firebase's popup helper so the click opens the Google window immediately.
  useEffect(() => {
    preloadGoogleSignIn();
  }, []);

  const handleClick = async () => {
    setBusy(true);
    try {
      await loginWithGoogle();
      onSuccess?.();
    } catch (error) {
      if (!SILENT_GOOGLE_ERRORS.includes(error?.code)) {
        toast.error(authErrorMessage(error), { duration: 6000 });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerEnter={preloadGoogleSignIn}
      onFocus={preloadGoogleSignIn}
      disabled={busy}
      className="btn btn-outline w-full gap-3"
    >
      {busy ? <span className="loading loading-spinner loading-sm" /> : <FaGoogle className="text-[#ea4335]" />}
      {label}
    </button>
  );
}
