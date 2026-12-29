import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaGoogle } from "react-icons/fa6";
import heroBg from "../../assets/images/hero-bg.webp";
import { useAuth } from "../../context/AuthContext";
import { authErrorMessage } from "../../lib/authErrors";
import { preloadGoogleSignIn } from "../../lib/firebase";
import { pathFrom } from "../../lib/returnPath";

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
            <li>✓ Sylhet, Bandarban, Rangamati, Kuakata and more</li>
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


// Google refuses to sign people in inside the Facebook, Messenger and Instagram browsers.
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(navigator.userAgent);

export function GoogleButton({ label = "Continue with Google", onSuccess }) {
  const { loginWithGoogle, googleError } = useAuth();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const attempt = useRef(0);

  // Warm up Firebase's popup helper so the click opens the Google window immediately.
  useEffect(() => {
    preloadGoogleSignIn();
    // Pressing Back at Google can restore this page as it was, spinner included.
    const reset = (event) => event.persisted && setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleClick = async () => {
    // Firebase needs ~8s to notice a closed window, so the button stays usable:
    // a new click replaces the old attempt, whose result is then ignored.
    const current = (attempt.current += 1);
    setBusy(true);
    setProblem(null);
    try {
      await loginWithGoogle(pathFrom(location.state?.from));
      onSuccess?.();
    } catch (error) {
      // Stays on the page, with its code, so a failed sign-in is never silent.
      if (current === attempt.current) {
        setProblem(error);
      }
    } finally {
      if (current === attempt.current) setBusy(false);
    }
  };

  const shown = problem || (busy ? null : googleError);

  if (IN_APP_BROWSER) {
    return (
      <p role="status" className="alert alert-info alert-soft text-sm">
        Google sign-in doesn't work inside this app. Open this page in Chrome or Safari, or use your email below.
      </p>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        onPointerEnter={preloadGoogleSignIn}
        onFocus={preloadGoogleSignIn}
        aria-busy={busy}
        className="btn btn-outline w-full gap-3"
      >
        {busy ? <span className="loading loading-spinner loading-sm" /> : <FaGoogle className="text-[#ea4335]" />}
        {label}
      </button>
      {shown && (
        <p role="alert" className="mt-3 text-sm text-error">
          {authErrorMessage(shown)}
          {shown.code && <span className="block text-xs opacity-80">Error code: {shown.code}</span>}
        </p>
      )}
    </>
  );
}
