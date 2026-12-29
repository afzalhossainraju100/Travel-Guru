import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { keys, packagesApi, bookingsApi, authApi } from "../services";
import { useAuth } from "../context/AuthContext";
import { money, durationText, todayISO } from "../lib/format";
import { PageLoader, ErrorState } from "../components/ui/Feedback";
import ContactFields from "../components/booking/ContactFields";
import { validateContact } from "../lib/validation";
import NumberStepper from "../components/ui/NumberStepper";
import SmartImage from "../components/ui/SmartImage";

function BookingForm({ pkg }) {
  const { user, setProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [travelDate, setTravelDate] = useState(pkg.startDate && pkg.startDate >= todayISO() ? pkg.startDate : "");
  const [params] = useSearchParams();
  const maxTravelers = Math.min(50, pkg.maxGroupSize || 50); // the API accepts 50 at most
  const [travelers, setTravelers] = useState(() =>
    Math.min(maxTravelers, Math.max(1, Math.floor(Number(params.get("travelers"))) || 1)),
  );
  const [specialRequests, setSpecialRequests] = useState("");
  const [contact, setContact] = useState({
    name: user.name || "",
    phone: user.phoneNumber || "",
    address: user.address || "",
  });
  const [saveToProfile, setSaveToProfile] = useState(!user.phoneNumber);
  const [errors, setErrors] = useState({});

  const mutation = useMutation({
    mutationFn: async () => {
      const result = await bookingsApi.createPackage({
        packageId: pkg._id,
        travelDate,
        travelers: Number(travelers),
        contact,
        specialRequests,
      });
      if (saveToProfile) {
        authApi
          .updateMe({ phoneNumber: contact.phone, address: contact.address })
          .then(({ user: updated }) => setProfile(updated))
          .catch(() => {});
      }
      return result;
    },
    onSuccess: ({ booking }) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success("Request sent! We'll notify you once it's approved.");
      navigate(`/dashboard/bookings/${booking._id}`, { replace: true });
    },
    onError: (error) => toast.error(error.message),
  });

  const submit = (e) => {
    e.preventDefault();
    const next = validateContact(contact);
    if (!travelDate) next.travelDate = "Choose a travel date.";
    if (travelers < 1 || travelers > maxTravelers) next.travelers = `Between 1 and ${maxTravelers} travelers.`;
    setErrors(next);
    if (Object.keys(next).length === 0) mutation.mutate();
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_340px]" noValidate>
      <div className="space-y-8 rounded-box border border-base-300 bg-base-100 p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-bold">Trip details</legend>
          <label className="block">
            <span className="text-sm font-semibold">Travel date *</span>
            <input
              type="date"
              min={todayISO()}
              className={`input mt-1 w-full ${errors.travelDate ? "input-error" : ""}`}
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              required
            />
            {errors.travelDate ? <span className="text-xs text-error">{errors.travelDate}</span> : null}
          </label>
          <div>
            <span className="text-sm font-semibold">Travelers *</span>
            <div className="mt-1">
              <NumberStepper value={travelers} onChange={setTravelers} min={1} max={maxTravelers} label="travelers" invalid={Boolean(errors.travelers)} />
            </div>
            {errors.travelers ? <span className="text-xs text-error">{errors.travelers}</span> : null}
          </div>
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold">Special requests</span>
            <textarea
              className="textarea mt-1 w-full"
              rows={3}
              maxLength={1000}
              placeholder="Dietary needs, room preferences, accessibility…"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </label>
        </fieldset>

        <ContactFields value={contact} onChange={setContact} errors={errors} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="checkbox checkbox-sm checkbox-primary" checked={saveToProfile} onChange={(e) => setSaveToProfile(e.target.checked)} />
          Save phone and address to my profile
        </label>
      </div>

      <aside className="h-fit rounded-box border border-base-300 bg-base-100 p-6 shadow-lg lg:sticky lg:top-22">
        <SmartImage src={pkg.image} alt="" className="h-36 w-full rounded-xl object-cover" />
        <h2 className="mt-4 font-bold">{pkg.title}</h2>
        <p className="text-sm text-base-content/60">{pkg.location} · {durationText(pkg.duration)}</p>
        <div className="mt-4 space-y-2 border-t border-base-300 pt-4 text-sm">
          <div className="flex justify-between"><span>{money(pkg.priceBdt)} × {travelers}</span><span>{money(pkg.priceBdt * travelers)}</span></div>
          <div className="flex justify-between text-lg font-extrabold"><span>Estimated total</span><span className="text-primary">{money(pkg.priceBdt * travelers)}</span></div>
        </div>
        <button className="btn btn-primary mt-6 w-full" disabled={mutation.isPending}>
          {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
          Send booking request
        </button>
        <ol className="mt-4 list-inside list-decimal space-y-1 text-xs text-base-content/60">
          <li>Our team reviews and approves your request</li>
          <li>You pay securely from your dashboard</li>
          <li>We assign your tour guide</li>
        </ol>
      </aside>
    </form>
  );
}

export default function BookPackage() {
  const { id } = useParams();
  const query = useQuery({ queryKey: keys.package(id), queryFn: () => packagesApi.get(id) });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState error={query.error} onRetry={query.refetch} /></div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to={`/packages/${id}`} className="btn btn-ghost btn-sm">← Back to package</Link>
      <h1 className="mt-2 text-3xl font-extrabold">Request your booking</h1>
      <p className="mt-1 text-base-content/70">No payment yet — we confirm availability first.</p>
      <div className="mt-8">
        <BookingForm pkg={query.data.package} />
      </div>
    </div>
  );
}
