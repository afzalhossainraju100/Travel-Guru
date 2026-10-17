import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { bookingsApi, keys } from "../../services";
import BookingListItem from "../../components/booking/BookingListItem";
import { EmptyState, ErrorState, PageLoader } from "../../components/ui/Feedback";

const TABS = [
  { key: "active", label: "Active", match: (b) => ["quote_requested", "quoted", "pending_approval", "approved", "confirmed"].includes(b.status) },
  { key: "completed", label: "Completed", match: (b) => b.status === "completed" },
  { key: "closed", label: "Cancelled / declined", match: (b) => ["cancelled", "rejected", "declined"].includes(b.status) },
];

export default function MyBookings() {
  const [tab, setTab] = useState("active");
  const query = useQuery({ queryKey: keys.myBookings, queryFn: bookingsApi.mine });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  const items = query.data.items;
  const visible = items.filter(TABS.find((t) => t.key === tab).match);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">My bookings</h1>
          <p className="text-sm text-base-content/60">Package bookings and custom tour requests in one place.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/packages" className="btn btn-outline btn-sm">Browse packages</Link>
          <Link to="/custom-tour" className="btn btn-primary btn-sm">Plan custom tour</Link>
        </div>
      </div>

      <div role="tablist" className="tabs tabs-box w-fit bg-base-100">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} className={`tab ${tab === t.key ? "tab-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label} <span className="ml-1 text-xs opacity-60">({items.filter(t.match).length})</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="🧳"
          title={tab === "active" ? "No active trips" : "Nothing here yet"}
          message={tab === "active" ? "Book a package or request a custom tour to get started." : undefined}
          action={tab === "active" ? <Link to="/packages" className="btn btn-primary">Find a trip</Link> : null}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((booking) => <BookingListItem key={booking._id} booking={booking} />)}
        </div>
      )}
    </div>
  );
}
