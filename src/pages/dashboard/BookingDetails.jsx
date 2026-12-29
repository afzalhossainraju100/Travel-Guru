import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaPhone, FaEnvelope, FaPrint, FaCreditCard } from "react-icons/fa6";
import { bookingsApi, keys } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { money, formatDate, formatDateTime, bookingTitle, durationText } from "../../lib/format";
import { BRAND } from "../../lib/brand";
import { PageLoader, ErrorState, EmptyState } from "../../components/ui/Feedback";
import { StatusBadge, PaymentBadge, TypeBadge } from "../../components/ui/Badges";
import { ConfirmDialog } from "../../components/ui/Modal";
import { ProgressSteps, QuoteCard, Timeline, DetailRow } from "../../components/booking/BookingParts";
import AdminBookingActions from "../../components/booking/AdminBookingActions";
import SmartImage from "../../components/ui/SmartImage";

const LABELS = {
  budget: "Budget", standard: "Standard", premium: "Premium", luxury: "Luxury",
  bus: "Non-AC bus", "ac-bus": "AC bus", train: "Train", air: "Flight", "private-car": "Private car", mixed: "Mixed",
  none: "No meals", breakfast: "Breakfast", "half-board": "Breakfast + dinner", "full-board": "All meals",
};

function TravelerActions({ booking, onUpdated }) {
  const [dialog, setDialog] = useState(null);
  const run = (fn, message) => async (text) => {
    try {
      onUpdated(await fn(text));
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const canCancel = ["quote_requested", "quoted", "pending_approval", "approved"].includes(booking.status) && booking.paymentStatus !== "paid";

  return (
    <>
      {booking.status === "quoted" ? (
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={() => setDialog("accept")}>Accept quote</button>
          <button className="btn btn-ghost" onClick={() => setDialog("decline")}>Decline</button>
        </div>
      ) : null}

      {booking.status === "approved" && booking.paymentStatus !== "paid" ? (
        <div className="rounded-box bg-primary p-6 text-primary-content">
          <p className="text-lg font-bold">Your booking is approved 🎉</p>
          <p className="mt-1 text-primary-content/80">Complete the payment to confirm your trip.</p>
          <Link to={`/checkout/${booking._id}`} className="btn btn-secondary mt-4 gap-2">
            <FaCreditCard /> Pay {money(booking.totalPrice)}
          </Link>
          <p className="mt-3 text-xs text-primary-content/70">Prefer cash or bKash? Call <a className="font-bold underline" href={BRAND.phoneHref}>{BRAND.phone}</a> and our team will record it.</p>
        </div>
      ) : null}

      {canCancel ? (
        <button className="btn btn-ghost btn-sm text-error" onClick={() => setDialog("cancel")}>Cancel this request</button>
      ) : null}

      <ConfirmDialog
        open={dialog === "accept"}
        onClose={() => setDialog(null)}
        title="Accept this quote?"
        message={`You're agreeing to ${money(booking.quote?.totalBdt)} for this trip. Our team will approve it and then open payment.`}
        confirmLabel="Accept quote"
        onConfirm={run(() => bookingsApi.acceptQuote(booking._id), "Quote accepted! We'll approve it shortly.")}
      />
      <ConfirmDialog
        open={dialog === "decline"}
        onClose={() => setDialog(null)}
        title="Decline this quote?"
        inputLabel="What didn't work for you? (optional)"
        inputPlaceholder="Price, dates, hotel…"
        confirmLabel="Decline quote"
        tone="btn-error"
        onConfirm={run((reason) => bookingsApi.declineQuote(booking._id, reason), "Quote declined.")}
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title="Cancel this booking request?"
        inputLabel="Reason (optional)"
        confirmLabel="Cancel request"
        tone="btn-error"
        onConfirm={run((reason) => bookingsApi.cancel(booking._id, reason), "Request cancelled.")}
      />
    </>
  );
}

export default function BookingDetails() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: keys.booking(id), queryFn: () => bookingsApi.get(id) });

  if (query.isPending) return <PageLoader />;
  if (query.isError) {
    return query.error.status === 404 ? (
      <EmptyState title="Booking not found" action={<Link to="/dashboard/bookings" className="btn btn-primary">My bookings</Link>} />
    ) : (
      <ErrorState error={query.error} onRetry={query.refetch} />
    );
  }

  const booking = query.data.booking;
  const isOwner = String(booking.userId) === String(user._id);
  const snapshot = booking.packageSnapshot || {};
  const custom = booking.custom;

  const onUpdated = (data) => {
    queryClient.setQueryData(keys.booking(id), data);
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
  };

  return (
    <div className="space-y-6">
      <Link to={isAdmin && !isOwner ? "/dashboard/admin/bookings" : "/dashboard/bookings"} className="btn btn-ghost btn-sm">
        ← All bookings
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={booking.type} />
            <StatusBadge status={booking.status} />
            <PaymentBadge status={booking.paymentStatus} />
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{bookingTitle(booking)}</h1>
          <p className="text-sm text-base-content/60">
            Booking <span className="font-mono font-semibold">{booking.code}</span> · requested {formatDateTime(booking.createdAt)}
          </p>
        </div>
        {booking.paymentStatus === "paid" ? (
          <Link to={`/invoice/${booking._id}`} className="btn btn-outline gap-2"><FaPrint /> Invoice</Link>
        ) : null}
      </div>

      <div className="rounded-box border border-base-300 bg-base-100 p-5">
        <ProgressSteps booking={booking} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {isOwner ? <TravelerActions booking={booking} onUpdated={onUpdated} /> : null}

          {booking.type === "custom" && booking.status === "quote_requested" ? (
            <div className="alert alert-info alert-soft">
              Our team is preparing your quote. You'll get a notification when it's ready.
            </div>
          ) : null}
          {booking.status === "pending_approval" ? (
            <div className="alert alert-warning alert-soft">
              Waiting for our team to confirm availability. Payment opens right after approval.
            </div>
          ) : null}
          {booking.rejectReason || booking.cancelReason ? (
            <div className="alert alert-soft">Reason: {booking.rejectReason || booking.cancelReason}</div>
          ) : null}

          <QuoteCard quote={booking.quote} travelers={booking.travelers} />

          {booking.guide ? (
            <div className="flex items-center gap-4 rounded-box border border-accent/40 bg-accent/5 p-5">
              <div className="avatar avatar-placeholder">
                <div className="w-14 rounded-full bg-accent text-accent-content">
                  {booking.guide.photo ? <img src={booking.guide.photo} alt="" /> : <span className="text-xl">{booking.guide.name[0]}</span>}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">{isOwner ? "Your tour guide" : "Tour guide"}</p>
                <p className="text-lg font-bold">{booking.guide.name}</p>
                <p className="flex flex-wrap gap-x-4 text-sm text-base-content/70">
                  <a href={`tel:${booking.guide.phone}`} className="flex items-center gap-1 hover:underline"><FaPhone /> {booking.guide.phone}</a>
                  {booking.guide.email ? <a href={`mailto:${booking.guide.email}`} className="flex items-center gap-1 hover:underline"><FaEnvelope /> {booking.guide.email}</a> : null}
                </p>
                {booking.guide.languages?.length ? <p className="text-xs text-base-content/60">Speaks {booking.guide.languages.join(", ")}</p> : null}
              </div>
            </div>
          ) : null}

          <div className="rounded-box border border-base-300 bg-base-100 p-5">
            <h2 className="font-bold">Trip details</h2>
            {booking.type === "custom" && custom ? (
              <div className="mt-3">
                <DetailRow label="Destinations">{custom.destinations.join(", ")}</DetailRow>
                <DetailRow label="Dates">{formatDate(custom.startDate)} → {formatDate(custom.endDate)}</DetailRow>
                <DetailRow label="Travelers">{custom.travelers}</DetailRow>
                <DetailRow label="Hotel">{LABELS[custom.hotelClass]}</DetailRow>
                <DetailRow label="Transport">{LABELS[custom.transport]}</DetailRow>
                <DetailRow label="Meals">{LABELS[custom.mealPlan]}</DetailRow>
                <DetailRow label="Activities">{custom.activities.join(", ") || "—"}</DetailRow>
                <DetailRow label="Tour guide">{custom.needGuide ? "Yes" : "No"}</DetailRow>
                <DetailRow label="Budget">{custom.budgetBdt ? money(custom.budgetBdt) : "Not specified"}</DetailRow>
                {custom.notes ? <p className="mt-3 whitespace-pre-line rounded-xl bg-base-200 p-3 text-sm">{custom.notes}</p> : null}
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-4 sm:flex-row">
                <SmartImage src={snapshot.image} size={320} alt="" className="h-28 w-full rounded-xl object-cover sm:w-40" />
                <div className="grow">
                  <DetailRow label="Package">
                    {booking.packageId ? <Link className="link" to={`/packages/${booking.packageId}`}>{snapshot.title}</Link> : snapshot.title}
                  </DetailRow>
                  <DetailRow label="Location">{snapshot.location || "—"}</DetailRow>
                  <DetailRow label="Duration">{durationText(snapshot.duration)}</DetailRow>
                  <DetailRow label="Travel date">{formatDate(booking.travelDate)}</DetailRow>
                  <DetailRow label="Travelers">{booking.travelers}</DetailRow>
                </div>
              </div>
            )}
            {booking.specialRequests ? <p className="mt-3 text-sm"><b>Special requests:</b> {booking.specialRequests}</p> : null}
          </div>

          <div className="rounded-box border border-base-300 bg-base-100 p-5">
            <h2 className="mb-4 font-bold">Activity</h2>
            <Timeline entries={booking.timeline} />
          </div>
        </div>

        <aside className="space-y-6">
          {isAdmin ? <AdminBookingActions booking={booking} /> : null}

          <div className="rounded-box border border-base-300 bg-base-100 p-5">
            <h2 className="font-bold">Price</h2>
            <div className="mt-3">
              {booking.type === "package" ? (
                <DetailRow label={`${money(snapshot.priceBdt)} × ${booking.travelers}`}>{money(booking.totalPrice)}</DetailRow>
              ) : null}
              <DetailRow label="Total">
                <span className="text-lg font-extrabold text-primary">
                  {booking.totalPrice ? money(booking.totalPrice) : "Awaiting quote"}
                </span>
              </DetailRow>
              {booking.payment?.paidAt ? (
                <>
                  <DetailRow label="Paid on">{formatDateTime(booking.payment.paidAt)}</DetailRow>
                  <DetailRow label="Method">{booking.payment.method}</DetailRow>
                  {booking.payment.reference ? <DetailRow label="Reference">{booking.payment.reference}</DetailRow> : null}
                </>
              ) : null}
            </div>
          </div>

          <div className="rounded-box border border-base-300 bg-base-100 p-5">
            <h2 className="font-bold">Contact</h2>
            <div className="mt-3">
              <DetailRow label="Name">{booking.contact?.name || "—"}</DetailRow>
              <DetailRow label="Phone">{booking.contact?.phone || "—"}</DetailRow>
              <DetailRow label="Email">{booking.contact?.email || booking.userEmail || "—"}</DetailRow>
              {booking.contact?.address ? <DetailRow label="Address">{booking.contact.address}</DetailRow> : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
