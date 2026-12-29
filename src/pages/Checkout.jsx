import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import toast from "react-hot-toast";
import { FaLock } from "react-icons/fa6";
import { bookingsApi, keys, paymentsApi } from "../services";
import { money, bookingTitle, formatDate } from "../lib/format";
import { BRAND } from "../lib/brand";
import { PageLoader, ErrorState, EmptyState } from "../components/ui/Feedback";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const appearance = {
  theme: "stripe",
  variables: { colorPrimary: "#0b5266", borderRadius: "12px", fontFamily: "Plus Jakarta Sans, system-ui, sans-serif" },
};

function useFinishPayment(bookingId) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return async (paymentIntentId) => {
    // The server re-checks the payment with Stripe before confirming the booking.
    const data = await paymentsApi.confirm(bookingId, paymentIntentId);
    queryClient.setQueryData(keys.booking(bookingId), data);
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    toast.success("Payment successful — your trip is confirmed!");
    navigate(`/dashboard/bookings/${bookingId}`, { replace: true });
  };
}

function PaymentForm({ booking }) {
  const stripe = useStripe();
  const elements = useElements();
  const finish = useFinishPayment(booking._id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError("");
    const result = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: { return_url: `${window.location.origin}/checkout/${booking._id}` },
    });
    if (result.error) {
      setError(result.error.message || "Payment failed.");
      setBusy(false);
      return;
    }
    try {
      await finish(result.paymentIntent.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <PaymentElement options={{ layout: "tabs" }} />
      {error ? <p role="alert" className="text-sm font-medium text-error">{error}</p> : null}
      <button className="btn btn-primary btn-lg w-full gap-2" disabled={!stripe || busy}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : <FaLock />}
        Pay {money(booking.totalPrice)}
      </button>
      {publishableKey.startsWith("pk_test_") ? (
        <p className="text-center text-xs text-base-content/60">
          Test mode: use card 4242 4242 4242 4242, any future date and any CVC.
        </p>
      ) : null}
    </form>
  );
}

function StripeCheckout({ booking }) {
  const [params] = useSearchParams();
  const finish = useFinishPayment(booking._id);
  const returnedIntent = params.get("payment_intent");
  const handledReturn = useRef(false);

  // Some payment methods redirect away and come back with ?payment_intent=…
  useEffect(() => {
    if (returnedIntent && !handledReturn.current) {
      handledReturn.current = true;
      finish(returnedIntent).catch((error) => toast.error(error.message));
    }
  }, [returnedIntent, finish]);

  const intent = useQuery({
    queryKey: ["paymentIntent", booking._id],
    queryFn: () => paymentsApi.createIntent(booking._id),
    enabled: !returnedIntent,
    staleTime: Infinity,
    retry: false,
  });

  if (returnedIntent) return <PageLoader label="Confirming your payment…" />;
  if (intent.isPending) return <PageLoader label="Preparing secure checkout…" />;
  if (intent.isError) return <ErrorState error={intent.error} onRetry={intent.refetch} />;

  return (
    <Elements stripe={stripePromise} options={{ clientSecret: intent.data.clientSecret, appearance }}>
      <PaymentForm booking={booking} />
    </Elements>
  );
}

export default function Checkout() {
  const { id } = useParams();
  const query = useQuery({ queryKey: keys.booking(id), queryFn: () => bookingsApi.get(id) });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorState error={query.error} /></div>;

  const booking = query.data.booking;
  const back = <Link to={`/dashboard/bookings/${id}`} className="btn btn-primary">Back to booking</Link>;

  if (booking.paymentStatus === "paid") {
    return <div className="mx-auto max-w-xl px-4 py-16"><EmptyState icon="✅" title="Already paid" message="This booking is confirmed." action={back} /></div>;
  }
  if (booking.status !== "approved") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState icon="⏳" title="Payment isn't open yet" message="You can pay once our team approves your booking." action={back} />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]">
      <div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">Secure checkout</h1>
        <p className="mb-6 text-sm text-base-content/60">Payments are processed by Stripe. Card details never touch our servers.</p>
        {stripePromise ? (
          <StripeCheckout booking={booking} />
        ) : (
          <div className="alert alert-warning alert-soft">
            Online card payment isn't configured yet. Please call {BRAND.phone} to pay by cash or bKash.
          </div>
        )}
      </div>
      <aside className="h-fit rounded-box border border-base-300 bg-base-100 p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-base-content/50">Order summary</p>
        <h2 className="mt-2 font-bold">{bookingTitle(booking)}</h2>
        <p className="text-sm text-base-content/60">
          {booking.code} · {formatDate(booking.travelDate)} · {booking.travelers} traveler{booking.travelers > 1 ? "s" : ""}
        </p>
        <div className="mt-4 flex justify-between border-t border-base-300 pt-4 text-lg font-extrabold">
          <span>Total</span>
          <span className="text-primary">{money(booking.totalPrice)}</span>
        </div>
      </aside>
    </div>
  );
}
