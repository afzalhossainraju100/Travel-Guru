import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { authErrorMessage } from "../../lib/authErrors";
import { AuthShell, GoogleButton } from "./AuthShell";

const STRENGTH = [
  { label: "Too weak", tone: "progress-error" },
  { label: "Weak", tone: "progress-error" },
  { label: "Fair", tone: "progress-warning" },
  { label: "Good", tone: "progress-success" },
  { label: "Strong", tone: "progress-success" },
];

function passwordStrength(password) {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  return { score, ...STRENGTH[score] };
}

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "Mix letters and numbers.";
  if (confirm !== password) errors.confirm = "Passwords do not match.";
  return errors;
}

export default function Register() {
  const { register } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const errors = validate(form);
  const strength = passwordStrength(form.password);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));
  const show = (field) => touched[field] && errors[field];

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (Object.keys(errors).length) return;

    setError("");
    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success("Account created! We sent you a verification email.");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        className={`input mt-1 w-full ${show(name) ? "input-error" : ""}`}
        value={form[name]}
        onChange={set(name)}
        onBlur={blur(name)}
        aria-invalid={Boolean(show(name))}
        {...props}
      />
      {show(name) ? <span className="mt-1 block text-xs text-error">{errors[name]}</span> : null}
    </label>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start planning your next Bangladesh adventure in a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="link link-primary font-semibold">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton label="Sign up with Google" />
      <div className="divider text-xs text-base-content/50">or with email</div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {field("name", "Full name", { autoComplete: "name", placeholder: "Your name" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
        <div>
          {field("password", "Password", { type: "password", autoComplete: "new-password" })}
          {form.password ? (
            <div className="mt-2 flex items-center gap-2">
              <progress className={`progress ${strength.tone} w-full`} value={strength.score} max={4} />
              <span className="w-16 text-right text-xs text-base-content/60">{strength.label}</span>
            </div>
          ) : null}
        </div>
        {field("confirm", "Confirm password", { type: "password", autoComplete: "new-password" })}

        {error ? <p role="alert" className="text-sm font-medium text-error">{error}</p> : null}

        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : null}
          Create account
        </button>
        <p className="text-center text-xs text-base-content/60">
          Your password is handled by Firebase Authentication and never stored by JR Tour & Travels.
        </p>
      </form>
    </AuthShell>
  );
}
