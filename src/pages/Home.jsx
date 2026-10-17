import { lazy, Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FaMagnifyingGlass, FaShieldHalved, FaFileInvoiceDollar, FaPersonHiking, FaRobot,
} from "react-icons/fa6";
import heroBg from "../assets/images/hero-bg.webp";
import { keys, packagesApi } from "../services";
import PackageCard from "../components/packages/PackageCard";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { EmptyState, ErrorState, SectionHeading } from "../components/ui/Feedback";
import { useCan3D, useIdleReady } from "../hooks/useCan3D";

const HeroGlobe = lazy(() => import("../components/three/HeroGlobe"));

const QUICK_DESTINATIONS = [
  ["Cox's Bazar", "cox"], ["Sajek", "sajek"], ["Sundarbans", "sundarban"],
  ["Sreemangal", "sreemangal"], ["Bandarban", "bandarban"], ["Kuakata", "kuakata"],
];

/** Keyboard-accessible destination links (the globe markers are canvas-only). */
function DestinationChips() {
  return (
    <div className="flex max-w-md flex-wrap justify-center gap-2">
      {QUICK_DESTINATIONS.map(([name, search]) => (
        <Link key={name} to={`/packages?search=${search}`} className="badge badge-lg border-white/20 bg-white/10 text-white hover:bg-secondary hover:text-secondary-content">
          {name}
        </Link>
      ))}
    </div>
  );
}

/** Lightweight hero visual for phones / reduced motion / data saver. */
function StaticHeroVisual() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <div className="relative grid aspect-square w-56 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#138aa6,#07303d_70%)] shadow-[0_0_80px_rgba(56,189,248,0.25)]">
        <span className="font-display text-4xl tracking-wide text-secondary">Bangladesh</span>
      </div>
      <DestinationChips />
    </div>
  );
}

const featuredParams = { sort: "rating", limit: 6 };

const promises = [
  { icon: FaPersonHiking, title: "Local guide on every trip", text: "Assigned by our team once your booking is confirmed." },
  { icon: FaFileInvoiceDollar, title: "Transparent quotes", text: "Custom tours come with a full cost breakdown before you pay." },
  { icon: FaShieldHalved, title: "Secure payments", text: "Card payments via Stripe, or cash/bKash with our team." },
  { icon: FaRobot, title: "AI trip assistant", text: "Ask Guru anything about packages, prices or your booking." },
];

const packageSteps = ["Pick a package & date", "We approve your request", "Pay securely online", "Meet your guide & go"];
const customSteps = ["Describe your dream trip", "Receive a detailed quote", "Accept & we approve", "Pay, get a guide, go"];

const faqs = [
  ["How does booking work?", "Choose a package, pick your date and number of travelers, and send the request. Our team reviews availability and approves it — then the “Pay now” button appears in your dashboard."],
  ["Can I design my own tour?", "Yes. Use “Plan a custom tour” to tell us destinations, dates, group size, hotel class and budget. We reply with a quote listing exactly what's included. Accept it, we approve, and you pay."],
  ["Which payment methods are accepted?", "Cards online via Stripe. If you prefer cash, bKash, Nagad or bank transfer, contact our team and we record the payment for you."],
  ["Can I cancel?", "You can cancel any request from your dashboard before payment. For paid bookings, contact support and we'll help."],
  ["When do I get my tour guide?", "Right after your booking is confirmed. You'll get a notification with the guide's name and phone number."],
];

function HeroSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        navigate(`/packages${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
      }}
      className="mt-8 flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 shadow-2xl"
      role="search"
    >
      <FaMagnifyingGlass className="ml-4 shrink-0 text-base-content/40" />
      <input
        className="min-w-0 grow bg-transparent px-1 py-2 text-base-content outline-none"
        placeholder="Where to? Sajek, Cox's Bazar, Sylhet…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search destinations"
      />
      <button className="btn btn-secondary rounded-full px-6">Search</button>
    </form>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const can3D = useCan3D();
  const idle = useIdleReady();
  const featured = useQuery({
    queryKey: keys.packages(featuredParams),
    queryFn: () => packagesApi.list(featuredParams),
  });

  return (
    <>
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: `url(${heroBg})` }} />
        <div className="absolute inset-0 bg-linear-to-r from-brand-900 via-brand-900/85 to-brand-900/30" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-secondary">Explore Bangladesh</p>
            <h1 className="mt-4 font-display text-6xl leading-[0.9] tracking-wide sm:text-7xl lg:text-8xl">
              Your journey,
              <br />
              <span className="text-secondary">perfectly planned.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Curated tours to the hills, beaches, tea gardens and mangroves of Bangladesh — or a
              trip designed entirely around you, with a local guide every step of the way.
            </p>
            <HeroSearch />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/packages" className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-brand-900">
                Browse packages
              </Link>
              <Link to="/custom-tour" className="btn btn-ghost text-secondary">
                Plan a custom tour →
              </Link>
            </div>
          </div>

          <div className="relative h-85 sm:h-110 lg:h-130">
            {can3D ? (
              <>
                <ErrorBoundary fallback={<StaticHeroVisual />}>
                  <Suspense fallback={<div className="mx-auto mt-10 aspect-square w-3/4 animate-pulse rounded-full bg-brand-700/50" />}>
                    {idle ? (
                      <HeroGlobe onSelect={(d) => navigate(`/packages?search=${encodeURIComponent(d.search)}`)} />
                    ) : (
                      <div className="mx-auto mt-10 aspect-square w-3/4 animate-pulse rounded-full bg-brand-700/50" />
                    )}
                  </Suspense>
                </ErrorBoundary>
                <div className="absolute bottom-0 flex w-full flex-col items-center gap-2">
                  <p className="text-xs text-white/60">Hover the glowing dots, or jump straight to a destination</p>
                  <DestinationChips />
                </div>
              </>
            ) : (
              <StaticHeroVisual />
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-base-300 bg-base-100">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-xl text-primary">
                <Icon />
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="text-sm text-base-content/70">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHeading
          eyebrow="Top rated"
          title="Popular tour packages"
          subtitle="Hand-picked trips our travelers love."
          action={<Link to="/packages" className="btn btn-ghost">See all packages →</Link>}
        />
        <div className="mt-8">
          {featured.isPending ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="skeleton h-96 rounded-box" />
              ))}
            </div>
          ) : featured.isError ? (
            <ErrorState error={featured.error} onRetry={featured.refetch} />
          ) : featured.data.items.length === 0 ? (
            <EmptyState title="No packages yet" message="Check back soon — or request a custom tour." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.data.items.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-base-100 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading center eyebrow="How it works" title="Two ways to travel with us" />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {[
              { title: "Book a ready-made package", steps: packageSteps, to: "/packages", cta: "Browse packages", tone: "bg-brand-50" },
              { title: "Design a custom tour", steps: customSteps, to: "/custom-tour", cta: "Request a quote", tone: "bg-secondary/10" },
            ].map((flow) => (
              <div key={flow.title} className={`rounded-box p-8 ${flow.tone}`}>
                <h3 className="text-xl font-extrabold">{flow.title}</h3>
                <ul className="steps steps-vertical mt-4 w-full">
                  {flow.steps.map((step) => (
                    <li key={step} className="step step-primary text-left">
                      {step}
                    </li>
                  ))}
                </ul>
                <Link to={flow.to} className="btn btn-primary mt-4">
                  {flow.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16">
        <SectionHeading center eyebrow="Help center" title="Frequently asked questions" />
        <div className="mt-8 space-y-3">
          {faqs.map(([q, a], i) => (
            <div key={q} className="collapse collapse-plus border border-base-300 bg-base-100">
              <input type="radio" name="faq" defaultChecked={i === 0} aria-label={q} />
              <div className="collapse-title font-semibold">{q}</div>
              <div className="collapse-content text-base-content/75">
                <p>{a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
