import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { adminApi, keys } from "../../../services";
import { money, formatDate, bookingTitle, STATUS_META } from "../../../lib/format";
import { EmptyState, ErrorState, PageLoader } from "../../../components/ui/Feedback";
import { StatusBadge, PaymentBadge, TypeBadge } from "../../../components/ui/Badges";

const STATUS_TABS = [
  ["", "All"],
  ["quote_requested", "Quote requests"],
  ["quoted", "Quoted"],
  ["pending_approval", "To approve"],
  ["approved", "Awaiting payment"],
  ["confirmed", "Confirmed"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
  ["rejected", "Rejected"],
  ["declined", "Declined"],
];

export default function ManageBookings() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const filters = {
    status: params.get("status") || undefined,
    type: params.get("type") || undefined,
    search: params.get("search") || undefined,
    page: Number(params.get("page") || 1),
    limit: 20,
  };

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (search.trim() === (params.get("search") || "")) return undefined;
    const id = setTimeout(() => update({ search: search.trim() }), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const query = useQuery({
    queryKey: keys.adminBookings(filters),
    queryFn: () => adminApi.bookings(filters),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Bookings & quotes</h1>
        <p className="text-sm text-base-content/60">Review requests, send quotes, approve, assign guides.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          className="input input-sm w-full max-w-xs"
          placeholder="Search code, name, phone, package…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search bookings"
        />
        <select className="select select-sm w-auto" value={filters.type || ""} onChange={(e) => update({ type: e.target.value })} aria-label="Booking type">
          <option value="">All types</option>
          <option value="package">Package</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {STATUS_TABS.map(([value, label]) => (
          <button
            key={value || "all"}
            className={`btn btn-xs shrink-0 rounded-full ${(filters.status || "") === value ? "btn-primary" : "btn-ghost bg-base-100"}`}
            onClick={() => update({ status: value })}
          >
            {label}
          </button>
        ))}
      </div>

      {query.isPending ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.items.length === 0 ? (
        <EmptyState icon="📭" title="No bookings here" message={filters.status ? `Nothing is "${STATUS_META[filters.status]?.label}" right now.` : undefined} />
      ) : (
        <div className={`overflow-x-auto rounded-box border border-base-300 bg-base-100 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <table className="table">
            <thead>
              <tr><th>Booking</th><th>Traveler</th><th>Trip date</th><th>Status</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {query.data.items.map((b) => (
                <tr key={b._id} className="hover">
                  <td>
                    <Link to={`/dashboard/bookings/${b._id}`} className="block">
                      <div className="flex items-center gap-2">
                        <TypeBadge type={b.type} />
                        <span className="font-mono text-xs">{b.code}</span>
                      </div>
                      <p className="mt-1 max-w-56 truncate font-semibold">{bookingTitle(b)}</p>
                    </Link>
                  </td>
                  <td>
                    <p className="font-medium">{b.contact?.name || "—"}</p>
                    <p className="text-xs text-base-content/60">{b.contact?.phone || b.userEmail}</p>
                  </td>
                  <td className="whitespace-nowrap text-sm">
                    {formatDate(b.travelDate)}
                    <p className="text-xs text-base-content/60">{b.travelers} pax</p>
                  </td>
                  <td>
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={b.status} size="badge-sm" />
                      {b.totalPrice ? <PaymentBadge status={b.paymentStatus} /> : null}
                    </div>
                  </td>
                  <td className="text-right font-semibold">
                    {b.totalPrice ? money(b.totalPrice) : "—"}
                    <div>
                      <Link to={`/dashboard/bookings/${b._id}`} className="btn btn-primary btn-xs mt-1">Open</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {query.data?.pages > 1 ? (
        <div className="join flex justify-center">
          <button className="btn join-item btn-sm" disabled={filters.page <= 1} onClick={() => update({ page: String(filters.page - 1) })}>«</button>
          <button className="btn join-item btn-sm">Page {filters.page} of {query.data.pages}</button>
          <button className="btn join-item btn-sm" disabled={filters.page >= query.data.pages} onClick={() => update({ page: String(filters.page + 1) })}>»</button>
        </div>
      ) : null}
    </div>
  );
}
