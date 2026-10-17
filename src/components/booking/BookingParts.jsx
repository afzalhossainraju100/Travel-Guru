import { FaCircleCheck, FaCircleXmark } from "react-icons/fa6";
import { money, formatDate, formatDateTime, statusLabel } from "../../lib/format";

const PACKAGE_STEPS = [
  { key: "pending_approval", label: "Requested" },
  { key: "approved", label: "Approved" },
  { key: "confirmed", label: "Paid" },
  { key: "guide", label: "Guide assigned" },
  { key: "completed", label: "Completed" },
];
const CUSTOM_STEPS = [
  { key: "quote_requested", label: "Requested" },
  { key: "quoted", label: "Quote sent" },
  { key: "pending_approval", label: "Quote accepted" },
  ...PACKAGE_STEPS.slice(1),
];
const ORDER = ["quote_requested", "quoted", "pending_approval", "approved", "confirmed", "completed"];

/** Horizontal progress tracker for active bookings. */
export function ProgressSteps({ booking }) {
  const steps = booking.type === "custom" ? CUSTOM_STEPS : PACKAGE_STEPS;
  const current = ORDER.indexOf(booking.status);

  const done = (step) => {
    if (step.key === "guide") return Boolean(booking.guide);
    return ORDER.indexOf(step.key) <= current;
  };

  if (current === -1) {
    return (
      <div className="alert alert-soft">
        <FaCircleXmark className="text-error" />
        <span>This booking is <b>{statusLabel(booking.status).toLowerCase()}</b>.</span>
      </div>
    );
  }

  return (
    <ul className="steps steps-vertical w-full sm:steps-horizontal">
      {steps.map((step) => (
        <li key={step.key} className={`step text-xs ${done(step) ? "step-primary" : ""}`}>
          {step.label}
        </li>
      ))}
    </ul>
  );
}

export function QuoteCard({ quote, travelers }) {
  if (!quote) return null;
  const expired = quote.validUntil && quote.validUntil < new Date().toISOString().slice(0, 10);
  return (
    <div className="rounded-box border-2 border-secondary/50 bg-secondary/5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary-content/70">Your quote</p>
          <p className="mt-1 text-3xl font-extrabold">{money(quote.totalBdt)}</p>
          <p className="text-sm text-base-content/60">
            {money(quote.totalBdt / (travelers || 1))} per person · {travelers} traveler{travelers > 1 ? "s" : ""}
          </p>
        </div>
        <span className={`badge ${expired ? "badge-error" : "badge-ghost"}`}>
          {expired ? "Expired" : "Valid until"} {formatDate(quote.validUntil)}
        </span>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="font-bold">Included</p>
          <ul className="mt-2 space-y-1 text-sm">
            {quote.inclusions.map((item) => (
              <li key={item} className="flex gap-2"><FaCircleCheck className="mt-0.5 shrink-0 text-accent" /> {item}</li>
            ))}
          </ul>
        </div>
        {quote.exclusions?.length ? (
          <div>
            <p className="font-bold">Not included</p>
            <ul className="mt-2 space-y-1 text-sm text-base-content/70">
              {quote.exclusions.map((item) => (
                <li key={item} className="flex gap-2"><FaCircleXmark className="mt-0.5 shrink-0 text-base-content/40" /> {item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {quote.itinerary ? (
        <div className="mt-6">
          <p className="font-bold">Proposed plan</p>
          <p className="mt-1 whitespace-pre-line text-sm text-base-content/80">{quote.itinerary}</p>
        </div>
      ) : null}
      {quote.note ? <p className="mt-4 rounded-xl bg-base-100 p-3 text-sm">💬 {quote.note}</p> : null}
      <p className="mt-4 text-xs text-base-content/50">Quoted by {quote.quotedBy} on {formatDateTime(quote.quotedAt)}</p>
    </div>
  );
}

export function Timeline({ entries }) {
  if (!entries?.length) return null;
  return (
    <ul className="space-y-4">
      {[...entries].reverse().map((entry, i) => (
        <li key={`${entry.at}-${i}`} className="flex gap-3">
          <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? "bg-primary" : "bg-base-300"}`} />
          <div>
            <p className="text-sm font-semibold">{statusLabel(entry.status)}</p>
            {entry.note ? <p className="text-sm text-base-content/70">{entry.note}</p> : null}
            <p className="text-xs text-base-content/50">
              {formatDateTime(entry.at)} · {entry.by?.name || "System"}
              {entry.by?.role === "admin" ? " (Travel Guru team)" : ""}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DetailRow({ label, children }) {
  return (
    <div className="flex justify-between gap-4 border-b border-base-200 py-2 text-sm last:border-0">
      <span className="text-base-content/60">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}
