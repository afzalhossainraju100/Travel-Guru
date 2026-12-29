import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import * as Motion from "motion/react-m";
import { durationText, money } from "../../lib/format";
import { SectionHeading } from "../ui/Feedback";
import NumberStepper from "../ui/NumberStepper";
import SmartImage from "../ui/SmartImage";

const LENGTHS = [
  { label: "Any length", test: () => true },
  { label: "1 day", test: (d) => d === 1 },
  { label: "2 days", test: (d) => d === 2 },
  { label: "3+ days", test: (d) => d >= 3 },
];
const STEP = 500;
const SHOWN = 3;

/** Set a group size, budget and length; matching trips and totals update live. */
export default function TripFinder({ packages }) {
  const prices = packages.map((p) => p.priceBdt);
  const min = Math.ceil(Math.min(...prices) / STEP) * STEP;
  const max = Math.max(min + STEP, Math.ceil(Math.max(...prices) / STEP) * STEP);

  const [travelers, setTravelers] = useState(2);
  const [length, setLength] = useState(0);
  const [chosenBudget, setBudget] = useState(null);
  const budget = Math.min(max, Math.max(min, chosenBudget ?? Math.round((min + max) / 2 / STEP) * STEP));

  const matches = useMemo(
    () =>
      packages
        .filter((p) => p.priceBdt <= budget && LENGTHS[length].test(p.duration?.days || 0))
        .filter((p) => !p.maxGroupSize || p.maxGroupSize >= travelers)
        .sort((a, b) => b.priceBdt - a.priceBdt),
    [packages, budget, length, travelers],
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr] lg:gap-12">
      <div>
        <SectionHeading title="Find a trip that fits" subtitle="Set your group and budget. Matching trips update as you go." />
        <div className="mt-8 space-y-7">
          <div>
            <p className="text-sm font-semibold">Travelers</p>
            <div className="mt-2 max-w-48">
              <NumberStepper value={travelers} onChange={setTravelers} min={1} max={50} label="travelers" />
            </div>
          </div>
          <label className="block">
            <span className="flex items-baseline justify-between text-sm font-semibold">
              Budget per person
              <output className="text-xl font-extrabold tabular-nums text-primary">{money(budget)}</output>
            </span>
            <input
              type="range"
              className="range range-primary mt-3 w-full"
              min={min}
              max={max}
              step={STEP}
              value={budget}
              aria-valuetext={money(budget)}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
          </label>
          <fieldset>
            <legend className="text-sm font-semibold">Trip length</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {LENGTHS.map((option, i) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={i === length}
                  className={`btn btn-sm rounded-full ${i === length ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setLength(i)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="min-w-0 lg:min-h-96">
        <p className="mb-3 font-semibold" aria-live="polite">
          {matches.length} trip{matches.length === 1 ? "" : "s"} for {travelers} traveler{travelers === 1 ? "" : "s"}
        </p>
        <ul className="space-y-3">
          <AnimatePresence initial={false} mode="popLayout">
            {matches.slice(0, SHOWN).map((pkg) => (
              <Motion.li
                key={pkg._id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22 }}
              >
                <Link
                  to={`/packages/${pkg._id}/book?travelers=${travelers}`}
                  className="flex items-center gap-4 rounded-box border border-base-300 bg-base-100 p-3 transition hover:border-primary hover:shadow-lg"
                >
                  <SmartImage src={pkg.image} size={330} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover sm:w-32" />
                  <span className="min-w-0 grow">
                    <span className="block font-bold sm:truncate">{pkg.title}</span>
                    <span className="block text-sm text-base-content/70">{durationText(pkg.duration)}, {money(pkg.priceBdt)} each</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-lg font-extrabold tabular-nums text-primary">{money(pkg.priceBdt * travelers)}</span>
                    <span className="text-xs text-base-content/70">total · book →</span>
                  </span>
                </Link>
              </Motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {matches.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-content/25 p-8 text-center">
            <p className="font-bold">No ready-made trip fits yet</p>
            <p className="mt-1 text-sm text-base-content/70">Raise the budget or change the length, or let us quote a trip around you.</p>
            <Link to="/custom-tour" className="btn btn-primary btn-sm mt-4">Plan a custom tour</Link>
          </div>
        ) : matches.length > SHOWN ? (
          <Link to={`/packages?maxPrice=${budget}&sort=price_desc`} className="btn btn-ghost mt-3">
            See every trip up to {money(budget)} →
          </Link>
        ) : null}
      </div>
    </div>
  );
}
