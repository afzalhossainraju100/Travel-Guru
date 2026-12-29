import { Link } from "react-router-dom";
import { money, formatDate, bookingTitle } from "../../lib/format";
import { StatusBadge, PaymentBadge, TypeBadge } from "../ui/Badges";
import SmartImage from "../ui/SmartImage";

const NEXT_STEP = {
  quote_requested: "We're preparing your quote",
  quoted: "Review your quote",
  pending_approval: "Waiting for approval",
  approved: "Pay now to confirm",
};

export default function BookingListItem({ booking }) {
  const image = booking.packageSnapshot?.image;
  const needsAction = booking.status === "quoted" || (booking.status === "approved" && booking.paymentStatus !== "paid");

  return (
    <Link
      to={`/dashboard/bookings/${booking._id}`}
      className={`flex flex-col gap-4 rounded-box border bg-base-100 p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center ${
        needsAction ? "border-secondary ring-1 ring-secondary/40" : "border-base-300"
      }`}
    >
      <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:w-28">
        {booking.type === "custom" ? (
          <div className="grid h-full place-items-center text-3xl">🧭</div>
        ) : (
          <SmartImage src={image} size={320} alt="" className="h-full w-full object-cover" loading="lazy" />
        )}
      </div>
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={booking.type} />
          <StatusBadge status={booking.status} size="badge-sm" />
          {booking.totalPrice ? <PaymentBadge status={booking.paymentStatus} /> : null}
        </div>
        <p className="mt-1 truncate font-bold">{bookingTitle(booking)}</p>
        <p className="text-sm text-base-content/60">
          <span className="font-mono">{booking.code}</span> · {formatDate(booking.travelDate)} · {booking.travelers} traveler{booking.travelers > 1 ? "s" : ""}
        </p>
        {NEXT_STEP[booking.status] && booking.paymentStatus !== "paid" ? (
          <p className={`mt-1 text-xs font-semibold ${needsAction ? "text-secondary-content" : "text-base-content/50"}`}>
            → {NEXT_STEP[booking.status]}
          </p>
        ) : null}
      </div>
      <p className="shrink-0 text-right text-lg font-extrabold text-primary">
        {booking.totalPrice ? money(booking.totalPrice) : <span className="text-sm font-medium text-base-content/50">Quote pending</span>}
      </p>
    </Link>
  );
}
