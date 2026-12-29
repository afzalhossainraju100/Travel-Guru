import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { authErrorMessage } from "../../lib/authErrors";
import { AuthShell, GoogleButton } from "./AuthShell";
import { Modal } from "../../components/ui/Modal";

function ForgotPassword({ open, onClose, initialEmail }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await resetPassword(email.trim());
      toast.success(`If an account exists for ${email}, a reset link is on its way.`);
      onClose();
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Reset your password">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-base-content/70">We'll email you a secure link to choose a new password.</p>
        <input
          type="email"
          required
          className="input w-full"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : null}
          Send reset link
        </button>
      </form>
    </Modal>
  );
}

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // GuestRoute redirects to `from` once the profile is synced.
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      toast.success("Welcome back!");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your trips and bookings."
      footer={
        <>
          New to JR Tour & Travels?{" "}
          <Link to="/register" state={location.state} className="link link-primary font-semibold">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton />
      <div className="divider text-xs text-base-content/50">or with email</div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block">
          <span className="text-sm font-semibold">Email</span>
          <input type="email" autoComplete="email" required className="input mt-1 w-full" value={form.email} onChange={set("email")} />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm font-semibold">
            Password
            <button type="button" className="link link-primary text-xs" onClick={() => setShowReset(true)}>
              Forgot password?
            </button>
          </span>
          <div className="join mt-1 w-full">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="input join-item w-full"
              value={form.password}
              onChange={set("password")}
            />
            <button type="button" className="btn join-item" onClick={() => setShowPassword((v) => !v)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {error ? <p role="alert" className="text-sm font-medium text-error">{error}</p> : null}

        <button className="btn btn-primary w-full" disabled={busy || !form.email || !form.password}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : null}
          Sign in
        </button>
      </form>

      <ForgotPassword
        key={showReset ? "open" : "closed"}
        open={showReset}
        onClose={() => setShowReset(false)}
        initialEmail={form.email}
      />
    </AuthShell>
  );
}
