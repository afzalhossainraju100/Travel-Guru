import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FaMagnifyingGlass, FaShieldHalved, FaFileInvoiceDollar, FaPersonHiking, FaRobot,
} from "react-icons/fa6";
import heroBg from "../assets/images/hero-bg.webp";
import { keys, packagesApi } from "../services";
import PackageCard from "../components/packages/PackageCard";
import { EmptyState, ErrorState, SectionHeading } from "../components/ui/Feedback";
import FoundersSection from "../components/home/FoundersSection";
import HeroMapPanel from "../components/home/HeroMapPanel";
import TripFinder from "../components/home/TripFinder";
import { Reveal, Stagger, StaggerItem } from "../components/motion/Reveal";
import { BRAND } from "../lib/brand";
import { toDestinations } from "../lib/destinations";

// One request feeds the map, search suggestions, trip finder and top-rated grid.
const allParams = { sort: "rating", limit: 100 };
const FEATURED = 6;

const promises = [
  { icon: FaPersonHiking, title: "Local guide on every trip", text: "Assigned by our team once your booking is confirmed." },
  { icon: FaFileInvoiceDollar, title: "Transparent quotes", text: "Custom tours come with a full cost breakdown before you pay." },
  { icon: FaShieldHalved, title: "Secure payments", text: "Card payments via Stripe, or cash/bKash with our team." },
  { icon: FaRobot, title: "AI trip assistant", text: "Ask our chat assistant about packages, prices or your booking." },
];

const packageSteps = ["Pick a package & date", "We approve your request", "Pay securely online", "Meet your guide & go"];
const customSteps = ["Describe your dream trip", "Receive a detailed quote", "Accept & we approve", "Pay, get a guide, go"];

const faqs = [
  ["How does booking work?", "Choose a package, pick your date and number of travelers, and send the request. Our team reviews availability and approves it — then the “Pay now” button appears in your dashboard."],
  ["Can I design my own tour?", "Yes. Use “Plan a custom tour” to tell us destinations, dates, group size, hotel class and budget. We reply with a quote listing exactly what's included. Accept it, we approve, and you pay."],
  ["Which payment methods are accepted?", `Cards online via Stripe. If you prefer cash, bKash, Nagad or bank transfer, call us on ${BRAND.phone} and we record the payment for you.`],
  ["Can I cancel?", `You can cancel any request from your dashboard before payment. For paid bookings, call ${BRAND.phone} and we'll help.`],
  ["When do I get my tour guide?", "Right after your booking is confirmed. You'll get a notification with the guide's name and phone number."],
];

function HeroSearch({ destinations }) {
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
        placeholder="Where to? Sylhet, Bandarban…"
        list="hero-destinations"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search destinations"
      />
      <datalist id="hero-destinations">
        {destinations.map((d) => <option key={d.key} value={d.name} />)}
      </datalist>
      <button className="btn btn-secondary rounded-full px-6">Search</button>
    </form>
  );
}

export default function Home() {
  const trips = useQuery({
    queryKey: keys.packages(allParams),
    queryFn: () => packagesApi.list(allParams),
  });
  const packages = trips.data?.items;
  const destinations = useMemo(() => toDestinations(packages), [packages]);
  const [selectedKey, setSelectedKey] = useState(null);
  const selected = destinations.find((d) => d.key === selectedKey) || destinations[0];

  return (
    <>
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: `url(${heroBg})` }} />
        <div className="absolute inset-0 bg-linear-to-r from-brand-900 via-brand-900/85 to-brand-900/40" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-14">
          <div className="min-w-0 animate-fade-up">
            <h1 className="font-display text-6xl leading-[0.9] tracking-wide sm:text-7xl lg:text-8xl">
              Your journey,
              <br />
              <span className="text-secondary">perfectly planned.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              Tours to the hills, beaches, rivers and heritage towns of Bangladesh, or a trip
              designed entirely around you, with a local guide every step of the way.
            </p>
            <HeroSearch destinations={destinations} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/packages" className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-brand-900">
                Browse packages
              </Link>
              <Link to="/custom-tour" className="btn btn-ghost text-secondary hover:text-secondary-content hover:bg-secondary">
                Plan a custom tour →
              </Link>
            </div>
          </div>
          <HeroMapPanel destinations={destinations} selected={selected} onSelect={(d) => setSelectedKey(d.key)} />
        </div>
      </section>

      <section className="border-y border-base-300 bg-base-200">
        <Stagger className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <StaggerItem key={title} className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-xl text-primary">
                <Icon />
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="text-sm text-base-content/70">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {packages?.length ? (
        <section className="bg-base-100">
          <Reveal className="mx-auto max-w-7xl px-4 py-16">
            <TripFinder packages={packages} />
          </Reveal>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHeading
          title="Popular tour packages"
          subtitle="Our top-rated trips, ready to book."
          action={<Link to="/packages" className="btn btn-ghost">See all packages →</Link>}
        />
        <div className="mt-8">
          {trips.isPending ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="skeleton h-96 rounded-box" />
              ))}
            </div>
          ) : trips.isError ? (
            <ErrorState error={trips.error} onRetry={trips.refetch} />
          ) : packages.length === 0 ? (
            <EmptyState title="No packages yet" message="Check back soon — or request a custom tour." />
          ) : (
            <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.slice(0, FEATURED).map((pkg) => (
                <StaggerItem key={pkg._id}><PackageCard pkg={pkg} /></StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      <section className="bg-base-100 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading center title="Two ways to travel with us" />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {[
              { title: "Book a ready-made package", steps: packageSteps, to: "/packages", cta: "Browse packages", tone: "bg-brand-50" },
              { title: "Design a custom tour", steps: customSteps, to: "/custom-tour", cta: "Request a quote", tone: "bg-secondary/10" },
            ].map((flow, i) => (
              <Reveal key={flow.title} delay={i * 0.1} className={`rounded-box p-8 ${flow.tone}`}>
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16">
        <SectionHeading center title="Frequently asked questions" />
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

      <FoundersSection />
    </>
  );
}
