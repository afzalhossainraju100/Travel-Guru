import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FaPrint } from "react-icons/fa6";
import { BrandLogo } from "../components/layout/BrandLogo";
import { BRAND } from "../lib/brand";
import { bookingsApi, keys } from "../services";
import { money, formatDate, formatDateTime, bookingTitle } from "../lib/format";
import { PageLoader, ErrorState, EmptyState } from "../components/ui/Feedback";

export default function Invoice() {
  const { id } = useParams();
  const query = useQuery({ queryKey: keys.booking(id), queryFn: () => bookingsApi.get(id) });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorState error={query.error} /></div>;

  const booking = query.data.booking;
  if (booking.paymentStatus !== "paid") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title="No invoice yet" message="The invoice is available after payment." action={<Link className="btn btn-primary" to={`/dashboard/bookings/${id}`}>Back</Link>} />
      </div>
    );
  }

  const payment = booking.payment || {};
  const unit = booking.type === "package" ? booking.packageSnapshot?.priceBdt : booking.totalPrice / booking.travelers;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="no-print mb-4 flex justify-between">
        <Link to={`/dashboard/bookings/${id}`} className="btn btn-ghost btn-sm">← Back to booking</Link>
        <button className="btn btn-primary btn-sm gap-2" onClick={() => window.print()}><FaPrint /> Print / Save PDF</button>
      </div>

      <article className="rounded-box border border-base-300 bg-base-100 p-8 sm:p-12">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-base-300 pb-6">
          <div>
            <BrandLogo className="h-24 w-auto" />
            <p className="mt-3 max-w-xs text-xs text-base-content/70">{BRAND.address}<br />{BRAND.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-extrabold tracking-tight">INVOICE</p>
            <p className="font-mono text-sm">INV-{booking.code.replace(/^(JR|TG)-/, "")}</p>
            <span className="badge badge-success mt-2">PAID</span>
          </div>
        </header>

        <section className="grid gap-6 py-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase text-base-content/50">Billed to</p>
            <p className="mt-1 font-semibold">{booking.contact?.name}</p>
            <p className="text-sm text-base-content/70">{booking.contact?.email}</p>
            <p className="text-sm text-base-content/70">{booking.contact?.phone}</p>
            {booking.contact?.address ? <p className="text-sm text-base-content/70">{booking.contact.address}</p> : null}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase text-base-content/50">Details</p>
            <p className="mt-1 text-sm">Booking: <b className="font-mono">{booking.code}</b></p>
            <p className="text-sm">Paid: {formatDateTime(payment.paidAt || booking.paidAt)}</p>
            <p className="text-sm capitalize">Method: {payment.method || "card"}</p>
            {payment.paymentIntentId ? <p className="font-mono text-xs text-base-content/60">{payment.paymentIntentId}</p> : null}
            {payment.reference ? <p className="text-xs text-base-content/60">Ref: {payment.reference}</p> : null}
          </div>
        </section>

        <table className="table">
          <thead>
            <tr><th>Description</th><th className="text-right">Unit</th><th className="text-right">Qty</th><th className="text-right">Amount</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <p className="font-semibold">{bookingTitle(booking)}</p>
                <p className="text-xs text-base-content/60">Travel date: {formatDate(booking.travelDate)}{booking.guide ? ` · Guide: ${booking.guide.name}` : ""}</p>
              </td>
              <td className="text-right">{money(unit)}</td>
              <td className="text-right">{booking.travelers}</td>
              <td className="text-right">{money(booking.totalPrice)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr><td colSpan={3} className="text-right text-base">Total paid</td><td className="text-right text-base font-extrabold text-base-content">{money(booking.totalPrice)}</td></tr>
          </tfoot>
        </table>

        {booking.quote?.inclusions?.length ? (
          <p className="mt-6 text-xs text-base-content/60">Includes: {booking.quote.inclusions.join(" · ")}</p>
        ) : null}
        <p className="mt-8 text-center text-xs text-base-content/50">Thank you for traveling with {BRAND.name}. Have a wonderful trip!</p>
      </article>
    </div>
  );
}
