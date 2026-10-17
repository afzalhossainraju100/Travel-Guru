import { STATUS_META } from "../../lib/format";

export function StatusBadge({ status, size = "" }) {
  const meta = STATUS_META[status] || { label: status, tone: "badge-ghost" };
  return <span className={`badge badge-soft ${meta.tone} ${size} whitespace-nowrap font-semibold`}>{meta.label}</span>;
}

export function PaymentBadge({ status }) {
  const paid = status === "paid";
  return (
    <span className={`badge badge-soft ${paid ? "badge-success" : status === "refunded" ? "badge-info" : "badge-ghost"} font-semibold`}>
      {paid ? "Paid" : status === "refunded" ? "Refunded" : "Unpaid"}
    </span>
  );
}

export function TypeBadge({ type }) {
  return type === "custom" ? (
    <span className="badge badge-outline badge-secondary">Custom</span>
  ) : (
    <span className="badge badge-outline badge-primary">Package</span>
  );
}

export function Stars({ value = 0, count, size = "text-sm" }) {
  const rounded = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-1 ${size}`} aria-label={`${value} out of 5 stars`}>
      <span className="text-marigold tracking-tight">
        {"★".repeat(rounded)}
        <span className="text-base-content/20">{"★".repeat(5 - rounded)}</span>
      </span>
      {count !== undefined ? <span className="text-base-content/60">({count})</span> : null}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="rating rating-lg">
      {[1, 2, 3, 4, 5].map((n) => (
        <input
          key={n}
          type="radio"
          name="rating"
          className="mask mask-star-2 bg-marigold"
          aria-label={`${n} star`}
          checked={value === n}
          onChange={() => onChange(n)}
        />
      ))}
    </div>
  );
}
