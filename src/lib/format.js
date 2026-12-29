const bdtFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const money = (amount) => `৳${bdtFormatter.format(Number(amount) || 0)}`;

export const compactMoney = (amount) => {
  const n = Number(amount) || 0;
  if (n >= 10_000_000) return `৳${(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000) return `৳${(n / 100_000).toFixed(1)}L`;
  if (n >= 1_000) return `৳${(n / 1_000).toFixed(1)}K`;
  return money(n);
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export const formatDate = (value, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : dateFormatter.format(date);
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
};

export const timeAgo = (value) => {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (seconds < 60) return "just now";
  const units = [
    [60 * 60 * 24 * 30, "mo"],
    [60 * 60 * 24, "d"],
    [60 * 60, "h"],
    [60, "m"],
  ];
  const [size, label] = units.find(([s]) => seconds >= s);
  return `${Math.floor(seconds / size)}${label} ago`;
};

export const durationText = (duration) => {
  const days = Number(duration?.days || 0);
  const nights = Number(duration?.nights || 0);
  if (!days && !nights) return "Flexible";
  return `${days}D / ${nights}N`;
};

/** YYYY-MM-DD in the traveler's own time zone (UTC is still "yesterday" until 6am in Dhaka). */
export const localISODate = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

export const todayISO = () => localISODate();

/** Departure date for display; dates that have passed are no longer on offer. */
export const nextDeparture = (startDate) =>
  startDate && startDate >= todayISO() ? formatDate(startDate) : "Flexible";

export const STATUS_META = {
  quote_requested: { label: "Awaiting quote", tone: "badge-info", step: 0 },
  quoted: { label: "Quote ready", tone: "badge-secondary", step: 1 },
  pending_approval: { label: "Awaiting approval", tone: "badge-warning", step: 2 },
  approved: { label: "Approved · pay now", tone: "badge-primary", step: 3 },
  confirmed: { label: "Confirmed", tone: "badge-success", step: 4 },
  completed: { label: "Completed", tone: "badge-accent", step: 5 },
  declined: { label: "Quote declined", tone: "badge-ghost", step: -1 },
  rejected: { label: "Rejected", tone: "badge-error", step: -1 },
  cancelled: { label: "Cancelled", tone: "badge-ghost", step: -1 },
};

export const statusLabel = (status) => STATUS_META[status]?.label || status;

export const bookingTitle = (booking) =>
  booking?.type === "custom"
    ? booking.custom?.title || `Custom tour · ${(booking.custom?.destinations || []).join(", ")}`
    : booking?.packageSnapshot?.title || "Tour package";

export const CATEGORIES = [
  { value: "beach", label: "Beach" },
  { value: "hill", label: "Hills" },
  { value: "forest", label: "Forest" },
  { value: "tea-garden", label: "Tea garden" },
  { value: "river", label: "River" },
  { value: "heritage", label: "Heritage" },
  { value: "city", label: "City" },
  { value: "adventure", label: "Adventure" },
];

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label || value;

export const splitList = (value) =>
  String(value || "")
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);

export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='%23d5eef3'/></svg>";
