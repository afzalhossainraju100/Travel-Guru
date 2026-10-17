import { Link } from "react-router-dom";
import { FaLocationDot, FaClock } from "react-icons/fa6";
import { useTilt } from "../../hooks/useTilt";
import { money, durationText, categoryLabel } from "../../lib/format";
import { Stars } from "../ui/Badges";
import WishlistButton from "./WishlistButton";
import SmartImage from "../ui/SmartImage";


export default function PackageCard({ pkg }) {
  const tilt = useTilt(6);

  return (
    <article
      {...tilt}
      className="tilt-card group relative overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm hover:shadow-2xl"
    >
      {/* The whole card is clickable via the stretched title link below. */}
      <div className="relative aspect-4/3 overflow-hidden">
        <SmartImage
          src={pkg.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent" />
        {pkg.category ? (
          <span className="badge badge-secondary absolute left-3 top-3 font-semibold">{categoryLabel(pkg.category)}</span>
        ) : null}
        <p className="tilt-pop absolute bottom-3 left-4 font-display text-3xl tracking-wide text-white drop-shadow">
          {pkg.destinationName || pkg.title}
        </p>
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-1 font-bold">
            <Link to={`/packages/${pkg._id}`} className="after:absolute after:inset-0">
              {pkg.title}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-base-content/60">
            <FaLocationDot className="shrink-0" /> <span className="truncate">{pkg.location}</span>
          </p>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-base-content/70">
            <FaClock /> {durationText(pkg.duration)}
          </span>
          {pkg.rating?.count ? (
            <Stars value={pkg.rating.average} count={pkg.rating.count} />
          ) : (
            <span className="text-xs text-base-content/50">New</span>
          )}
        </div>
        <div className="flex items-end justify-between border-t border-base-300 pt-3">
          <p>
            <span className="text-xl font-extrabold text-primary">{money(pkg.priceBdt)}</span>
            <span className="text-xs text-base-content/60"> / person</span>
          </p>
          <span className="text-sm font-semibold text-primary group-hover:underline">View trip →</span>
        </div>
      </div>
      <div className="absolute right-3 top-3 z-10">
        <WishlistButton packageId={pkg._id} />
      </div>
    </article>
  );
}
