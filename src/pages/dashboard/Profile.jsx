import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { authApi } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../lib/format";
import { Avatar } from "../../components/layout/Navbar";

const STYLES = ["", "Adventure", "Relaxation", "Family", "Culture & heritage", "Nature & wildlife", "Budget backpacking", "Luxury"];
const PREFERENCES = ["Beach", "Hills", "Forest", "Tea gardens", "Rivers", "Heritage", "Food", "Photography", "Trekking"];

export default function Profile() {
  const { user, setProfile, firebaseUser, isAdmin, emailVerified } = useAuth();
  const [form, setForm] = useState({
    name: user.name || "",
    phoneNumber: user.phoneNumber || "",
    address: user.address || "",
    profileImage: user.profileImage || "",
    travelStyle: user.travelStyle || "",
    preferences: user.preferences || [],
  });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const mutation = useMutation({
    mutationFn: () => authApi.updateMe(form),
    onSuccess: ({ user: updated }) => {
      setProfile(updated);
      toast.success("Profile saved.");
    },
    onError: (error) => toast.error(error.details?.[0]?.message || error.message),
  });

  const togglePreference = (p) =>
    setForm((f) => ({
      ...f,
      preferences: f.preferences.includes(p) ? f.preferences.filter((x) => x !== p) : [...f.preferences, p],
    }));

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <form
        className="space-y-6 rounded-box border border-base-300 bg-base-100 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <div>
          <h1 className="text-2xl font-extrabold">Your profile</h1>
          <p className="text-sm text-base-content/60">Used to pre-fill bookings and personalize recommendations.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold">Full name</span>
            <input className="input mt-1 w-full" required maxLength={80} value={form.name} onChange={set("name")} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Phone</span>
            <input className="input mt-1 w-full" maxLength={30} placeholder="+8801XXXXXXXXX" value={form.phoneNumber} onChange={set("phoneNumber")} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold">Address</span>
            <input className="input mt-1 w-full" maxLength={300} value={form.address} onChange={set("address")} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold">Photo URL</span>
            <input type="url" className="input mt-1 w-full" placeholder="https://…" value={form.profileImage} onChange={set("profileImage")} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Travel style</span>
            <select className="select mt-1 w-full" value={form.travelStyle} onChange={set("travelStyle")}>
              {STYLES.map((s) => <option key={s} value={s}>{s || "Not set"}</option>)}
            </select>
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">What do you love?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PREFERENCES.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={form.preferences.includes(p)}
                className={`btn btn-sm rounded-full ${form.preferences.includes(p) ? "btn-primary" : "btn-outline"}`}
                onClick={() => togglePreference(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </fieldset>

        <button className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
          Save changes
        </button>
      </form>

      <aside className="h-fit space-y-4 rounded-box border border-base-300 bg-base-100 p-6 text-center">
        <div className="flex justify-center"><Avatar user={{ ...user, profileImage: form.profileImage }} size="w-24" /></div>
        <div>
          <p className="text-lg font-bold">{form.name || "Traveler"}</p>
          <p className="text-sm text-base-content/60">{user.email}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <span className={`badge ${isAdmin ? "badge-secondary" : "badge-ghost"}`}>{isAdmin ? "Admin" : "Traveler"}</span>
          <span className={`badge ${emailVerified ? "badge-success" : "badge-warning"} badge-soft`}>
            {emailVerified ? "Email verified" : "Email not verified"}
          </span>
        </div>
        <p className="text-xs text-base-content/50">
          Member since {formatDate(user.createdAt)} · signed in with{" "}
          {firebaseUser?.providerData?.[0]?.providerId === "google.com" ? "Google" : "email"}
        </p>
      </aside>
    </div>
  );
}
