import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import * as Motion from "motion/react-m";
import { FaShuffle } from "react-icons/fa6";
import ErrorBoundary from "../ui/ErrorBoundary";
import SmartImage from "../ui/SmartImage";
import { useCan3D, useIdleReady } from "../../hooks/useCan3D";
import { durationText, money } from "../../lib/format";
import FlatMap from "./FlatMap";

const HeroMap = lazy(() => import("../three/HeroMap"));

function SelectedTrip({ destination }) {
  const { pkg } = destination;
  return (
    <Motion.div
      key={destination.key}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-3 rounded-box bg-white p-3 text-base-content shadow-2xl"
    >
      <SmartImage src={pkg.image} size={240} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 grow">
        <p className="truncate font-bold">{pkg.title}</p>
        <p className="text-sm text-base-content/70">
          <span className="font-bold text-primary">{money(pkg.priceBdt)}</span> per person, {durationText(pkg.duration)}
        </p>
      </div>
      <Link to={`/packages/${pkg._id}`} className="btn btn-primary btn-sm shrink-0" aria-label={`View ${pkg.title}`}>
        View trip
      </Link>
    </Motion.div>
  );
}

/** Interactive destination map: pick a place, see its trip, open it. */
export default function HeroMapPanel({ destinations, selected, onSelect }) {
  const can3D = useCan3D();
  const idle = useIdleReady();
  const flat = <FlatMap destinations={destinations} selected={selected} onSelect={onSelect} />;

  const surprise = () => {
    const others = destinations.filter((d) => d.key !== selected?.key);
    if (others.length) onSelect(others[Math.floor(Math.random() * others.length)]);
  };

  return (
    <div className="min-w-0">
      <div className="h-80 sm:h-100 lg:h-110">
        {can3D && idle ? (
          <ErrorBoundary fallback={flat}>
            <Suspense fallback={flat}>
              <HeroMap destinations={destinations} selected={selected} onSelect={onSelect} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          flat
        )}
      </div>

      {destinations.length ? (
        <div className="relative space-y-3">
          <div aria-live="polite" className="min-h-22">
            <AnimatePresence mode="wait" initial={false}>
              {selected ? <SelectedTrip key={selected.key} destination={selected} /> : null}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secondary btn-sm shrink-0 gap-2 rounded-full" onClick={surprise}>
              <FaShuffle /> Surprise me
            </button>
            <div className="flex gap-2 overflow-x-auto py-1 [scrollbar-width:thin] [scrollbar-color:#ffffff40_transparent]" role="group" aria-label="Choose a destination">
              {destinations.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  aria-pressed={d.key === selected?.key}
                  onClick={() => onSelect(d)}
                  className={`btn btn-sm shrink-0 rounded-full border-white/25 font-semibold shadow-none ${
                    d.key === selected?.key ? "bg-white text-brand-900" : "bg-white/10 text-white hover:bg-white/25"
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
