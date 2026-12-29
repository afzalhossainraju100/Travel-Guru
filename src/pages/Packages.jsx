import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { keys, packagesApi } from "../services";
import { CATEGORIES, money } from "../lib/format";
import { Reveal } from "../components/motion/Reveal";
import PackageCard from "../components/packages/PackageCard";
import { EmptyState, ErrorState } from "../components/ui/Feedback";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "duration", label: "Shortest trip" },
];

const PRICE_RANGES = [
  { label: "Any price", min: "", max: "" },
  { label: "Under ৳10K", min: "", max: "10000" },
  { label: "৳10K – ৳25K", min: "10000", max: "25000" },
  { label: "৳25K+", min: "25000", max: "" },
];

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const urlSearch = params.get("search") || "";
  const [search, setSearch] = useState(urlSearch);

  // The URL can also change from outside this box (nav link, back button, chat).
  // Follow those changes, but ignore the echo of our own debounced update.
  const [seenUrlSearch, setSeenUrlSearch] = useState(urlSearch);
  const [pushedSearch, setPushedSearch] = useState(urlSearch);
  if (urlSearch !== seenUrlSearch) {
    setSeenUrlSearch(urlSearch);
    if (urlSearch !== pushedSearch) setSearch(urlSearch);
    setPushedSearch(urlSearch);
  }

  const filters = {
    search: params.get("search") || undefined,
    category: params.get("category") || undefined,
    minPrice: params.get("minPrice") || undefined,
    maxPrice: params.get("maxPrice") || undefined,
    sort: params.get("sort") || "newest",
    page: Number(params.get("page") || 1),
    limit: 9,
  };

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  // Debounce typing into the URL.
  useEffect(() => {
    const next = search.trim();
    if (next === urlSearch) return undefined;
    const id = setTimeout(() => {
      setPushedSearch(next);
      update({ search: next });
    }, 350);
    return () => clearTimeout(id);
    // `params` is a dependency so a filter clicked mid-typing isn't overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, params]);

  const query = useQuery({
    queryKey: keys.packages(filters),
    queryFn: () => packagesApi.list(filters),
    placeholderData: keepPreviousData,
  });

  const activePrice = PRICE_RANGES.find(
    (r) => r.min === (filters.minPrice || "") && r.max === (filters.maxPrice || ""),
  ) || {
    // A range from a link, e.g. the home page trip finder
    label: [filters.minPrice && `From ${money(filters.minPrice)}`, filters.maxPrice && `Up to ${money(filters.maxPrice)}`]
      .filter(Boolean).join(" · "),
    min: filters.minPrice || "",
    max: filters.maxPrice || "",
  };
  const priceOptions = PRICE_RANGES.includes(activePrice) ? PRICE_RANGES : [...PRICE_RANGES, activePrice];
  const hasFilters = Boolean(urlSearch || filters.category || filters.minPrice || filters.maxPrice);
  const clearFilters = () => update({ search: "", category: "", minPrice: "", maxPrice: "" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="rounded-box bg-linear-to-r from-brand-900 to-brand-700 p-8 text-white">
        <h1 className="font-display text-5xl tracking-wide sm:text-6xl">Tour packages</h1>
        <p className="mt-2 max-w-xl text-white/80">
          Beaches, hills, tea gardens and forests — book a ready-made trip, or{" "}
          <Link to="/custom-tour" className="link text-secondary">design your own</Link>.
        </p>
        <input
          type="search"
          className="input mt-6 w-full max-w-lg text-base-content"
          placeholder="Search by place, e.g. Bandarban or Sylhet"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search packages"
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          className={`btn btn-sm rounded-full ${!filters.category ? "btn-primary" : "btn-ghost bg-base-100"}`}
          onClick={() => update({ category: "" })}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            className={`btn btn-sm rounded-full ${filters.category === c.value ? "btn-primary" : "btn-ghost bg-base-100"}`}
            onClick={() => update({ category: c.value })}
          >
            {c.label}
          </button>
        ))}
        <div className="ml-auto flex flex-wrap gap-2">
          <select
            className="select select-sm w-auto"
            value={activePrice.label}
            onChange={(e) => {
              const r = priceOptions.find((p) => p.label === e.target.value);
              update({ minPrice: r.min, maxPrice: r.max });
            }}
            aria-label="Price range"
          >
            {priceOptions.map((r) => <option key={r.label}>{r.label}</option>)}
          </select>
          <select
            className="select select-sm w-auto"
            value={filters.sort}
            onChange={(e) => update({ sort: e.target.value })}
            aria-label="Sort packages"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-8">
        {query.isPending ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-96 rounded-box" />)}
          </div>
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={query.refetch} />
        ) : query.data.items.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title="No packages match your search"
            message="Try another place or clear the filters — or let us build a trip just for you."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button className="btn btn-outline" onClick={clearFilters}>Clear filters</button>
                <Link to="/custom-tour" className="btn btn-primary">Plan a custom tour</Link>
              </div>
            }
          />
        ) : (
          <>
            <p className="mb-4 flex min-h-8 items-center gap-2 text-sm text-base-content/70" aria-live="polite">
              {query.data.total} package{query.data.total === 1 ? "" : "s"} found
              {hasFilters ? <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button> : null}
            </p>
            <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
              {query.data.items.map((pkg) => <Reveal key={pkg._id}><PackageCard pkg={pkg} /></Reveal>)}
            </div>
            {query.data.pages > 1 ? (
              <div className="join mt-10 flex justify-center">
                {Array.from({ length: query.data.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`btn join-item ${page === filters.page ? "btn-primary" : ""}`}
                    aria-label={`Page ${page}`}
                    aria-current={page === filters.page ? "page" : undefined}
                    onClick={() => {
                      update({ page: String(page) });
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    {page}
                  </button>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
