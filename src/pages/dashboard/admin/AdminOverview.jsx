import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  FaFileSignature, FaHourglassHalf, FaCreditCard, FaPersonHiking, FaUserShield, FaArrowRight,
} from "react-icons/fa6";
import { adminApi, keys } from "../../../services";
import { money, compactMoney, formatDate, STATUS_META } from "../../../lib/format";
import { PageLoader, ErrorState } from "../../../components/ui/Feedback";
import { StatusBadge, TypeBadge } from "../../../components/ui/Badges";

// Validated categorical slots (dataviz reference palette, light mode).
const SERIES = { first: "#2a78d6", second: "#eb6834" };
const INK = { secondary: "#52514e", muted: "#8a8984", grid: "#ebeae6" };

const monthLabel = (key) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

const pct = (v) => `${Math.round((v || 0) * 100)}%`;

/** Tooltip: value leads, series name follows, keyed by a short line stroke. */
function ChartTooltip({ active, payload, label, format = (v) => v }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 text-base-content/60">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-3 rounded" style={{ background: entry.color }} />
          <b className="text-sm text-base-content">{format(entry.value)}</b>
          <span className="text-base-content/60">{entry.name}</span>
        </p>
      ))}
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-xs font-semibold text-base-content/60">View as table</summary>
      <div className="mt-2 max-h-64 overflow-auto">
        <table className="table table-xs">
          <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>{columns.map((c) => <td key={c.key}>{c.format ? c.format(row[c.key]) : row[c.key]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: INK.muted, fontSize: 11 },
};

export default function AdminOverview() {
  const query = useQuery({ queryKey: keys.stats, queryFn: adminApi.stats, refetchInterval: 120_000 });

  if (query.isPending) return <PageLoader label="Crunching the numbers…" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  const { totals, actionQueue, rates, mix, statusBreakdown, monthly, topPackages, recentBookings } = query.data;
  const months = monthly.map((m) => ({ ...m, label: monthLabel(m.month) }));
  const pipeline = statusBreakdown
    .filter((s) => s.count > 0)
    .map((s) => ({ ...s, label: STATUS_META[s.status]?.label || s.status }));

  const queue = [
    { label: "Quote requests", value: actionQueue.quoteRequests, icon: FaFileSignature, to: "/dashboard/admin/bookings?status=quote_requested", hint: "Send a price" },
    { label: "Pending approval", value: actionQueue.pendingApprovals, icon: FaHourglassHalf, to: "/dashboard/admin/bookings?status=pending_approval", hint: "Approve or reject" },
    { label: "Awaiting payment", value: actionQueue.awaitingPayment, icon: FaCreditCard, to: "/dashboard/admin/bookings?status=approved", hint: "Follow up" },
    { label: "Need a guide", value: actionQueue.needsGuide, icon: FaPersonHiking, to: "/dashboard/admin/bookings?status=confirmed", hint: "Assign guide" },
    { label: "Admin requests", value: actionQueue.adminRequests, icon: FaUserShield, to: "/dashboard/admin/admin-requests", hint: "Review" },
  ];

  const kpis = [
    { label: "Revenue collected", value: money(totals.revenue), sub: `${totals.paidBookings} paid bookings` },
    { label: "Avg. order value", value: money(totals.averageOrderValue), sub: "per paid booking" },
    { label: "Travelers served", value: totals.travelersServed, sub: `${totals.bookings} bookings in total` },
    { label: "Registered users", value: totals.users, sub: `${totals.admins} admin${totals.admins === 1 ? "" : "s"} · ${totals.guides} active guides` },
  ];

  const funnel = [
    { label: "Approval rate", value: pct(rates.approvalRate), sub: "of reviewed requests" },
    { label: "Payment rate", value: pct(rates.paymentRate), sub: "of approved bookings paid" },
    { label: "Quote acceptance", value: pct(rates.quoteAcceptRate), sub: "of custom quotes accepted" },
    { label: "Booking mix", value: `${mix.package} / ${mix.custom}`, sub: "package / custom" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Admin</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Business overview</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/admin/packages/new" className="btn btn-primary btn-sm">New package</Link>
          <button className="btn btn-ghost btn-sm" onClick={() => query.refetch()} disabled={query.isFetching}>
            {query.isFetching ? <span className="loading loading-spinner loading-xs" /> : null} Refresh
          </button>
        </div>
      </div>

      <section aria-label="Needs attention" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {queue.map(({ label, value, icon: Icon, to, hint }) => (
          <Link
            key={label}
            to={to}
            className={`group rounded-box border p-4 transition hover:-translate-y-0.5 hover:shadow-lg ${
              value ? "border-secondary bg-secondary/10" : "border-base-300 bg-base-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <Icon className={value ? "text-secondary-content" : "text-base-content/40"} />
              <FaArrowRight className="text-xs opacity-0 transition group-hover:opacity-60" />
            </div>
            <p className="mt-3 text-3xl font-extrabold">{value}</p>
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-xs text-base-content/60">{value ? hint : "All clear"}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-box border border-base-300 bg-base-100 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/60">{k.label}</p>
            <p className="mt-2 text-3xl font-extrabold">{k.value}</p>
            <p className="text-xs text-base-content/60">{k.sub}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-box border border-base-300 bg-base-100 p-5">
          <h2 className="font-bold">Revenue by month</h2>
          <p className="text-xs text-base-content/60">Paid bookings, last 12 months (৳)</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={months} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={SERIES.first} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={SERIES.first} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={INK.grid} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} width={56} tickFormatter={compactMoney} />
                <Tooltip cursor={{ stroke: INK.muted, strokeWidth: 1 }} content={<ChartTooltip format={money} />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke={SERIES.first}
                  strokeWidth={2}
                  fill="url(#revFill)"
                  activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <DataTable
            columns={[{ key: "month", label: "Month" }, { key: "revenue", label: "Revenue", format: money }]}
            rows={monthly}
          />
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-5">
          <h2 className="font-bold">Demand by month</h2>
          <p className="text-xs text-base-content/60">New booking requests and new sign-ups</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months} barGap={2} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={INK.grid} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} width={32} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<ChartTooltip />} />
                <Legend iconType="rect" iconSize={10} wrapperStyle={{ fontSize: 12, color: INK.secondary }} />
                <Bar dataKey="bookings" name="Bookings" fill={SERIES.first} radius={[4, 4, 0, 0]} maxBarSize={14} />
                <Bar dataKey="newUsers" name="New users" fill={SERIES.second} radius={[4, 4, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <DataTable
            columns={[{ key: "month", label: "Month" }, { key: "bookings", label: "Bookings" }, { key: "newUsers", label: "New users" }]}
            rows={monthly}
          />
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <section className="rounded-box border border-base-300 bg-base-100 p-5">
          <h2 className="font-bold">Booking pipeline</h2>
          <p className="text-xs text-base-content/60">Bookings by current status</p>
          {pipeline.length ? (
            <div className="mt-4" style={{ height: Math.max(160, pipeline.length * 40) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipeline} layout="vertical" margin={{ top: 0, right: 36, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="label" {...axisProps} width={130} />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Bookings" fill={SERIES.first} radius={[0, 4, 4, 0]} maxBarSize={18}>
                    <LabelList dataKey="count" position="right" fill={INK.secondary} fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-6 text-sm text-base-content/60">No bookings yet.</p>
          )}
        </section>

        <section className="grid grid-cols-2 gap-3">
          {funnel.map((f) => (
            <div key={f.label} className="rounded-box border border-base-300 bg-base-100 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/60">{f.label}</p>
              <p className="mt-2 text-3xl font-extrabold">{f.value}</p>
              <p className="text-xs text-base-content/60">{f.sub}</p>
            </div>
          ))}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-box border border-base-300 bg-base-100 p-5">
          <h2 className="font-bold">Top packages</h2>
          {topPackages.length ? (
            <div className="mt-3 overflow-x-auto">
              <table className="table table-sm">
                <thead><tr><th>Package</th><th className="text-right">Bookings</th><th className="text-right">Travelers</th><th className="text-right">Revenue</th></tr></thead>
                <tbody>
                  {topPackages.map((p) => (
                    <tr key={p.packageId || p.title}>
                      <td className="max-w-48 truncate font-medium">
                        {p.packageId ? <Link className="link-hover" to={`/packages/${p.packageId}`}>{p.title}</Link> : p.title}
                      </td>
                      <td className="text-right">{p.bookings}</td>
                      <td className="text-right">{p.travelers}</td>
                      <td className="text-right font-semibold">{money(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 text-sm text-base-content/60">No package bookings yet.</p>
          )}
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Latest requests</h2>
            <Link to="/dashboard/admin/bookings" className="btn btn-ghost btn-xs">All bookings →</Link>
          </div>
          <ul className="mt-3 divide-y divide-base-200">
            {recentBookings.map((b) => (
              <li key={b._id}>
                <Link to={`/dashboard/bookings/${b._id}`} className="flex items-center gap-3 py-2.5 hover:bg-base-200/60">
                  <TypeBadge type={b.type} />
                  <div className="min-w-0 grow">
                    <p className="truncate text-sm font-semibold">{b.title}</p>
                    <p className="text-xs text-base-content/60">{b.traveler} · {formatDate(b.createdAt)}</p>
                  </div>
                  <StatusBadge status={b.status} size="badge-sm" />
                </Link>
              </li>
            ))}
            {!recentBookings.length ? <li className="py-4 text-sm text-base-content/60">No bookings yet.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
