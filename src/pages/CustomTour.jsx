import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaXmark } from "react-icons/fa6";
import { bookingsApi } from "../services";
import { useAuth } from "../context/AuthContext";
import { money, todayISO } from "../lib/format";
import { validateContact } from "../lib/validation";
import NumberStepper from "../components/ui/NumberStepper";
import ContactFields from "../components/booking/ContactFields";

const SUGGESTED = [
  "Cox's Bazar", "Saint Martin", "Sajek Valley", "Bandarban", "Rangamati", "Sundarbans",
  "Sreemangal", "Sylhet", "Kuakata", "Paharpur", "Bagerhat", "Dhaka Old Town",
];
const ACTIVITIES = [
  "Trekking", "Boat ride", "Snorkeling", "Tea garden walk", "Wildlife safari", "Camping",
  "Photography", "Local food tour", "Heritage sites", "Kayaking",
];
const OPTIONS = {
  hotelClass: [
    ["budget", "Budget", "Clean & simple"],
    ["standard", "Standard", "3-star comfort"],
    ["premium", "Premium", "4-star resorts"],
    ["luxury", "Luxury", "Best available"],
  ],
  transport: [
    ["bus", "Non-AC bus"], ["ac-bus", "AC bus"], ["train", "Train"], ["air", "Flight"],
    ["private-car", "Private car / micro"], ["mixed", "Mix — suggest best"],
  ],
  mealPlan: [
    ["none", "No meals"], ["breakfast", "Breakfast only"], ["half-board", "Breakfast + dinner"], ["full-board", "All meals"],
  ],
};

function DestinationPicker({ value, onChange, error }) {
  const [input, setInput] = useState("");
  const add = (name) => {
    const clean = name.trim();
    if (clean && !value.includes(clean) && value.length < 10) onChange([...value, clean]);
    setInput("");
  };
  return (
    <div>
      <span className="text-sm font-semibold">Destinations *</span>
      <div className={`input mt-1 flex h-auto min-h-12 w-full flex-wrap items-center gap-2 py-2 ${error ? "input-error" : ""}`}>
        {value.map((d) => (
          <span key={d} className="badge badge-primary gap-1">
            {d}
            <button type="button" aria-label={`Remove ${d}`} onClick={() => onChange(value.filter((x) => x !== d))}>
              <FaXmark />
            </button>
          </span>
        ))}
        <input
          className="min-w-32 grow outline-none"
          value={input}
          placeholder={value.length ? "Add another…" : "Type a place and press Enter"}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(input);
            }
          }}
          onBlur={() => input && add(input)}
          aria-label="Add destination"
        />
      </div>
      {error ? <span className="text-xs text-error">{error}</span> : null}
      <div className="mt-2 flex flex-wrap gap-1">
        {SUGGESTED.filter((s) => !value.includes(s)).map((s) => (
          <button key={s} type="button" className="btn btn-xs btn-ghost bg-base-200" onClick={() => add(s)}>
            + {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function ChoiceGroup({ label, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map(([optionValue, optionLabel, hint]) => (
          <label
            key={optionValue}
            className={`cursor-pointer rounded-xl border p-3 text-sm transition ${
              value === optionValue ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-base-300 hover:border-primary/50"
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === optionValue} onChange={() => onChange(optionValue)} />
            <span className="font-semibold">{optionLabel}</span>
            {hint ? <span className="block text-xs text-base-content/60">{hint}</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CustomTour() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();

  const [custom, setCustom] = useState({
    title: "",
    destinations: params.get("destination") ? [params.get("destination")] : [],
    startDate: "",
    endDate: "",
    travelers: 2,
    hotelClass: "standard",
    transport: "ac-bus",
    mealPlan: "full-board",
    activities: [],
    needGuide: true,
    budgetBdt: "",
    notes: "",
  });
  const [contact, setContact] = useState({ name: user.name || "", phone: user.phoneNumber || "", address: user.address || "" });
  const [errors, setErrors] = useState({});
  const set = (field) => (value) => setCustom((c) => ({ ...c, [field]: value }));

  const nights =
    custom.startDate && custom.endDate
      ? Math.max(0, Math.round((new Date(custom.endDate) - new Date(custom.startDate)) / 86_400_000))
      : null;

  const mutation = useMutation({
    mutationFn: () =>
      bookingsApi.createCustom({
        contact,
        custom: { ...custom, travelers: Number(custom.travelers), budgetBdt: Number(custom.budgetBdt) || 0 },
      }),
    onSuccess: ({ booking }) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success("Request sent! Our team will send your quote soon.");
      navigate(`/dashboard/bookings/${booking._id}`, { replace: true });
    },
    onError: (error) => toast.error(error.message),
  });

  const submit = (e) => {
    e.preventDefault();
    const next = validateContact(contact);
    if (!custom.destinations.length) next.destinations = "Add at least one destination.";
    if (!custom.startDate) next.startDate = "Choose a start date.";
    if (!custom.endDate || custom.endDate < custom.startDate) next.endDate = "End date must be after the start date.";
    setErrors(next);
    if (Object.keys(next).length === 0) mutation.mutate();
    else toast.error("Please fix the highlighted fields.");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-box bg-linear-to-br from-secondary/25 via-base-100 to-brand-50 p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Custom tour</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Design your dream trip</h1>
        <p className="mt-2 max-w-2xl text-base-content/70">
          Tell us where and how you want to travel. Our team prepares a quote with the total cost and
          exactly what's included — you decide whether to book.
        </p>
      </div>

      <form onSubmit={submit} className="mt-8 space-y-8" noValidate>
        <section className="space-y-6 rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-bold">1. Where & when</h2>
          <DestinationPicker value={custom.destinations} onChange={set("destinations")} error={errors.destinations} />
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-sm font-semibold">Start date *</span>
              <input type="date" min={todayISO()} className={`input mt-1 w-full ${errors.startDate ? "input-error" : ""}`} value={custom.startDate} onChange={(e) => set("startDate")(e.target.value)} />
              {errors.startDate ? <span className="text-xs text-error">{errors.startDate}</span> : null}
            </label>
            <label className="block">
              <span className="text-sm font-semibold">End date *</span>
              <input type="date" min={custom.startDate || todayISO()} className={`input mt-1 w-full ${errors.endDate ? "input-error" : ""}`} value={custom.endDate} onChange={(e) => set("endDate")(e.target.value)} />
              {errors.endDate ? <span className="text-xs text-error">{errors.endDate}</span> : null}
            </label>
            <div>
              <span className="text-sm font-semibold">Travelers *</span>
              <div className="mt-1">
                <NumberStepper value={custom.travelers} onChange={set("travelers")} min={1} max={100} label="travelers" />
              </div>
            </div>
          </div>
          {nights !== null && nights >= 0 ? (
            <p className="text-sm text-base-content/60">{nights + 1} days / {nights} nights</p>
          ) : null}
          <label className="block">
            <span className="text-sm font-semibold">Trip name (optional)</span>
            <input className="input mt-1 w-full" maxLength={120} placeholder="e.g. Family hill escape" value={custom.title} onChange={(e) => set("title")(e.target.value)} />
          </label>
        </section>

        <section className="space-y-6 rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-bold">2. Comfort & style</h2>
          <ChoiceGroup label="Hotel" name="hotelClass" options={OPTIONS.hotelClass} value={custom.hotelClass} onChange={set("hotelClass")} />
          <ChoiceGroup label="Transport" name="transport" options={OPTIONS.transport} value={custom.transport} onChange={set("transport")} />
          <ChoiceGroup label="Meals" name="mealPlan" options={OPTIONS.mealPlan} value={custom.mealPlan} onChange={set("mealPlan")} />
          <fieldset>
            <legend className="text-sm font-semibold">Activities you'd enjoy</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {ACTIVITIES.map((a) => {
                const on = custom.activities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={on}
                    className={`btn btn-sm rounded-full ${on ? "btn-primary" : "btn-outline"}`}
                    onClick={() => set("activities")(on ? custom.activities.filter((x) => x !== a) : [...custom.activities, a])}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="flex items-center gap-3">
            <input type="checkbox" className="toggle toggle-primary" checked={custom.needGuide} onChange={(e) => set("needGuide")(e.target.checked)} />
            <span className="text-sm font-semibold">I want a dedicated local tour guide</span>
          </label>
        </section>

        <section className="space-y-6 rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-bold">3. Budget & notes</h2>
          <label className="block max-w-xs">
            <span className="text-sm font-semibold">Total budget (optional)</span>
            <input type="number" min={0} step={500} className="input mt-1 w-full" placeholder="e.g. 60000" value={custom.budgetBdt} onChange={(e) => set("budgetBdt")(e.target.value)} />
            {custom.budgetBdt ? <span className="text-xs text-base-content/60">≈ {money(Number(custom.budgetBdt) / custom.travelers)} per person</span> : null}
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Anything else?</span>
            <textarea className="textarea mt-1 w-full" rows={4} maxLength={2000} placeholder="Kids or elderly travelers, must-see places, pace of travel, dietary needs…" value={custom.notes} onChange={(e) => set("notes")(e.target.value)} />
          </label>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <ContactFields value={contact} onChange={setContact} errors={errors} />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-base-content/60">Free, no obligation. You'll get a notification when your quote is ready.</p>
          <button className="btn btn-primary btn-lg" disabled={mutation.isPending}>
            {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
            Request my quote
          </button>
        </div>
      </form>
    </div>
  );
}
