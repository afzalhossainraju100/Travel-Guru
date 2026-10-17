import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FaSuitcaseRolling, FaHeart, FaMapLocationDot, FaCircleExclamation } from "react-icons/fa6";
import { bookingsApi, keys, wishlistApi } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { money, formatDate, bookingTitle } from "../../lib/format";
import BookingListItem from "../../components/booking/BookingListItem";
import { EmptyState, ErrorState } from "../../components/ui/Feedback";

export default function TravelerOverview() {
  const { user } = useAuth();
  const bookings = useQuery({ queryKey: keys.myBookings, queryFn: bookingsApi.mine });
  const wishlist = useQuery({ queryKey: keys.wishlistIds, queryFn: wishlistApi.ids });

  const items = bookings.data?.items || [];
  const actionNeeded = items.filter(
    (b) => b.status === "quoted" || (b.status === "approved" && b.paymentStatus !== "paid"),
  );
  const upcoming = items
    .filter((b) => b.status === "confirmed" && b.travelDate >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.travelDate.localeCompare(b.travelDate));
  const spent = items.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.totalPrice, 0);
  const nextTrip = upcoming[0];

  const stats = [
    { label: "Active trips", value: items.filter((b) => !["completed", "cancelled", "rejected", "declined"].includes(b.status)).length, icon: FaSuitcaseRolling },
    { label: "Trips completed", value: items.filter((b) => b.status === "completed").length, icon: FaMapLocationDot },
    { label: "Saved packages", value: wishlist.data?.ids?.length ?? "—", icon: FaHeart },
    { label: "Total spent", value: money(spent), icon: FaSuitcaseRolling },
  ];

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-box bg-linear-to-br from-brand-900 to-brand-700 p-8 text-white">
        <p className="text-sm text-white/70">Welcome back,</p>
        <h1 className="font-display text-5xl tracking-wide">{user.name || "Traveler"}</h1>
        {nextTrip ? (
          <p className="mt-3 text-white/85">
            Next adventure: <b>{bookingTitle(nextTrip)}</b> on {formatDate(nextTrip.travelDate)}
            {nextTrip.guide ? ` with ${nextTrip.guide.name}` : ""}.
          </p>
        ) : (
          <p className="mt-3 text-white/85">Where will you go next?</p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/packages" className="btn btn-secondary btn-sm">Browse packages</Link>
          <Link to="/custom-tour" className="btn btn-ghost btn-sm text-white">Plan a custom tour</Link>
        </div>
      </div>

      <div className="stats stats-vertical w-full border border-base-300 bg-base-100 sm:stats-horizontal">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <div className="stat-figure text-2xl text-primary/40"><s.icon /></div>
            <div className="stat-title">{s.label}</div>
            <div className="stat-value text-2xl">{s.value}</div>
          </div>
        ))}
      </div>

      {actionNeeded.length ? (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FaCircleExclamation className="text-secondary" /> Needs your action
          </h2>
          {actionNeeded.map((b) => <BookingListItem key={b._id} booking={b} />)}
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent bookings</h2>
          <Link to="/dashboard/bookings" className="btn btn-ghost btn-sm">View all →</Link>
        </div>
        {bookings.isPending ? (
          <div className="skeleton h-28" />
        ) : bookings.isError ? (
          <ErrorState error={bookings.error} onRetry={bookings.refetch} />
        ) : items.length === 0 ? (
          <EmptyState icon="🧳" title="No bookings yet" message="Your trips will show up here." />
        ) : (
          items.slice(0, 4).map((b) => <BookingListItem key={b._id} booking={b} />)
        )}
      </section>
    </div>
  );
}
