import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaLocationDot, FaClock, FaBus, FaHotel, FaUsers, FaCalendarDays, FaCircleCheck,
} from "react-icons/fa6";
import { keys, packagesApi } from "../services";
import { useAuth } from "../context/AuthContext";
import { money, durationText, nextDeparture, categoryLabel, timeAgo } from "../lib/format";
import { PageLoader, ErrorState, EmptyState } from "../components/ui/Feedback";
import { Stars, StarInput } from "../components/ui/Badges";
import WishlistButton from "../components/packages/WishlistButton";
import SmartImage from "../components/ui/SmartImage";

function Reviews({ packageId }) {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  // null = untouched, so the form can start from the traveler's saved review
  const [ratingDraft, setRating] = useState(null);
  const [commentDraft, setComment] = useState(null);

  const reviews = useQuery({
    queryKey: keys.reviews(packageId),
    queryFn: () => packagesApi.reviews(packageId),
  });

  const items = reviews.data?.items || [];
  const mine = user ? items.find((r) => String(r.userId) === String(user._id)) : undefined;
  const rating = ratingDraft ?? mine?.rating ?? 5;
  const comment = commentDraft ?? mine?.comment ?? "";

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: keys.reviews(packageId) });
    queryClient.invalidateQueries({ queryKey: keys.package(packageId) });
  };

  const submit = useMutation({
    mutationFn: () => packagesApi.review(packageId, { rating, comment }),
    onSuccess: () => {
      toast.success("Thanks for your review!");
      setComment(null);
      setRating(null);
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (reviewId) => packagesApi.deleteReview(packageId, reviewId),
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });

  return (
    <section id="reviews" className="scroll-mt-24">
      <h2 className="text-xl font-extrabold">Traveler reviews</h2>

      {user ? (
        <form
          className="mt-4 rounded-box border border-base-300 bg-base-100 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
        >
          <p className="text-sm font-semibold">{mine ? "Update your review" : "Been on this trip? Share your experience"}</p>
          <div className="mt-2"><StarInput value={rating} onChange={setRating} /></div>
          <textarea
            className="textarea mt-2 w-full"
            rows={3}
            maxLength={1500}
            required
            placeholder="What did you love? Anything future travelers should know?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button className="btn btn-primary btn-sm mt-2" disabled={submit.isPending || !comment.trim()}>
            {submit.isPending ? <span className="loading loading-spinner loading-xs" /> : null}
            {mine ? "Update review" : "Post review"}
          </button>
          <p className="mt-2 text-xs text-base-content/60">Only travelers with a confirmed booking for this package can post.</p>
        </form>
      ) : null}

      <div className="mt-4 space-y-3">
        {reviews.isPending ? (
          <div className="skeleton h-24" />
        ) : reviews.isError ? (
          <ErrorState error={reviews.error} onRetry={reviews.refetch} />
        ) : items.length === 0 ? (
          <p className="text-sm text-base-content/60">No reviews yet.</p>
        ) : (
          items.map((review) => (
            <article key={review._id} className="rounded-box border border-base-300 bg-base-100 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{review.userName}</p>
                  <Stars value={review.rating} />
                </div>
                <div className="flex items-center gap-2 text-xs text-base-content/50">
                  {timeAgo(review.createdAt)}
                  {isAdmin || String(review.userId) === String(user?._id) ? (
                    <button className="btn btn-ghost btn-xs text-error" onClick={() => remove.mutate(review._id)}>
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>
              <p className="mt-2 text-sm text-base-content/80">{review.comment}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default function PackageDetails() {
  const { id } = useParams();
  const query = useQuery({ queryKey: keys.package(id), queryFn: () => packagesApi.get(id) });

  if (query.isPending) return <PageLoader />;
  if (query.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        {query.error.status === 404 ? (
          <EmptyState
            icon="🧭"
            title="Package not found"
            message="It may have been removed or archived."
            action={<Link to="/packages" className="btn btn-primary">Browse packages</Link>}
          />
        ) : (
          <ErrorState error={query.error} onRetry={query.refetch} />
        )}
      </div>
    );
  }

  const pkg = query.data.package;
  const gallery = [{ src: pkg.image, alt: pkg.title }, ...pkg.spots.map((s) => ({ src: s.image, alt: s.name }))]
    .filter((photo, i, all) => photo.src && all.findIndex((p) => p.src === photo.src) === i);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="breadcrumbs text-sm">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/packages">Packages</Link></li>
          <li className="truncate">{pkg.title}</li>
        </ul>
      </div>

      <div className="mt-2 grid gap-3 md:grid-cols-4 md:grid-rows-2">
        <SmartImage
          src={gallery[0]?.src}
          size={1280}
          alt={pkg.title}
          className="h-72 w-full rounded-box object-cover md:col-span-3 md:row-span-2 md:h-[440px]"
        />
        {gallery.slice(1, 3).map(({ src, alt }) => (
          <SmartImage key={src} src={src} alt={alt} loading="lazy" className="hidden h-full w-full rounded-box object-cover md:block" />
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {pkg.category ? <span className="badge badge-secondary">{categoryLabel(pkg.category)}</span> : null}
              {pkg.rating.count ? (
                <a href="#reviews"><Stars value={pkg.rating.average} count={pkg.rating.count} /></a>
              ) : null}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{pkg.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-base-content/70">
              <FaLocationDot /> {pkg.location}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: FaClock, label: "Duration", value: durationText(pkg.duration) },
                { icon: FaCalendarDays, label: "Next departure", value: nextDeparture(pkg.startDate) },
                { icon: FaUsers, label: "Group size", value: pkg.maxGroupSize ? `Up to ${pkg.maxGroupSize}` : "Flexible" },
                { icon: FaBus, label: "Transport", value: pkg.transport?.type || "Included" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-box border border-base-300 bg-base-100 p-3">
                  <Icon className="text-primary" />
                  <p className="mt-2 text-xs text-base-content/60">{label}</p>
                  <p className="font-bold">{value}</p>
                </div>
              ))}
            </div>
            {pkg.description ? <p className="mt-6 whitespace-pre-line leading-7 text-base-content/80">{pkg.description}</p> : null}
          </div>

          {pkg.features.length ? (
            <section>
              <h2 className="text-xl font-extrabold">What's included</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-center gap-2"><FaCircleCheck className="text-accent" /> {f}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {pkg.itinerary.length ? (
            <section>
              <h2 className="text-xl font-extrabold">Day-by-day itinerary</h2>
              <ul className="timeline timeline-vertical timeline-compact mt-4">
                {pkg.itinerary.map((day, i) => (
                  <li key={day.day}>
                    {i > 0 ? <hr className="bg-primary/30" /> : null}
                    <div className="timeline-middle grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-content">
                      {day.day}
                    </div>
                    <div className="timeline-end mb-6 rounded-box border border-base-300 bg-base-100 p-4">
                      <p className="font-bold">{day.title}</p>
                      {day.details ? <p className="mt-1 text-sm text-base-content/70">{day.details}</p> : null}
                    </div>
                    {i < pkg.itinerary.length - 1 ? <hr className="bg-primary/30" /> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-box border border-base-300 bg-base-100 p-5">
              <p className="flex items-center gap-2 font-bold"><FaHotel className="text-primary" /> Stay</p>
              <p className="mt-2">{pkg.hotel?.name || "Comfortable hotel"} {pkg.hotel?.type ? `· ${pkg.hotel.type}` : ""}</p>
              {pkg.hotel?.amenities?.length ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {pkg.hotel.amenities.map((a) => <span key={a} className="badge badge-ghost badge-sm">{a}</span>)}
                </div>
              ) : null}
            </div>
            <div className="rounded-box border border-base-300 bg-base-100 p-5">
              <p className="flex items-center gap-2 font-bold"><FaBus className="text-primary" /> Getting there</p>
              <p className="mt-2">{pkg.transport?.type || "Transport included"}</p>
              {pkg.transport?.departure ? <p className="text-sm text-base-content/70">Departs: {pkg.transport.departure}</p> : null}
              {pkg.transport?.return ? <p className="text-sm text-base-content/70">Returns: {pkg.transport.return}</p> : null}
            </div>
          </section>

          {pkg.spots.length ? (
            <section>
              <h2 className="text-xl font-extrabold">Places you'll visit</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {pkg.spots.map((spot) => (
                  <figure key={spot.name} className="overflow-hidden rounded-box border border-base-300 bg-base-100">
                    {spot.image ? <SmartImage src={spot.image} alt={spot.name} loading="lazy" className="h-32 w-full object-cover" /> : null}
                    <figcaption className="p-2 text-sm font-semibold">{spot.name}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          <Reviews key={pkg._id} packageId={pkg._id} />
        </div>

        <aside className="lg:sticky lg:top-22 lg:h-fit">
          <div className="rounded-box border border-base-300 bg-base-100 p-6 shadow-xl">
            <p className="text-sm text-base-content/60">From</p>
            <p className="text-3xl font-extrabold text-primary">
              {money(pkg.priceBdt)} <span className="text-sm font-medium text-base-content/60">/ person</span>
            </p>
            <Link to={`/packages/${pkg._id}/book`} className="btn btn-primary btn-lg mt-6 w-full">
              Request booking
            </Link>
            <WishlistButton packageId={pkg._id} withLabel className="btn btn-outline mt-3 w-full gap-2" />
            <div className="divider text-xs">Want something different?</div>
            <Link
              to={`/custom-tour?destination=${encodeURIComponent(pkg.destinationName || pkg.location)}`}
              className="btn btn-ghost w-full"
            >
              Customize this trip
            </Link>
            <p className="mt-4 text-xs text-base-content/60">
              No payment now. Our team confirms availability first, then you pay securely from your dashboard.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
