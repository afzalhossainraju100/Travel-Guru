import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { keys, packagesApi } from "../services";
import { CATEGORIES } from "../lib/format";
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
  const [search, setSearch] = useState(params.get("search") || "");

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
    const current = params.get("search") || "";
    if (search.trim() === current) return undefined;
    const id = setTimeout(() => update({ search: search.trim() }), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const query = useQuery({
    queryKey: keys.packages(filters),
    queryFn: () => packagesApi.list(filters),
    placeholderData: keepPreviousData,
  });

  const activePrice = PRICE_RANGES.find(
    (r) => r.min === (filters.minPrice || "") && r.max === (filters.maxPrice || ""),
  ) || PRICE_RANGES[0];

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
          placeholder="Search by place, e.g. Sajek or Sylhet"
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
              const r = PRICE_RANGES.find((p) => p.label === e.target.value);
              update({ minPrice: r.min, maxPrice: r.max });
            }}
            aria-label="Price range"
          >
            {PRICE_RANGES.map((r) => <option key={r.label}>{r.label}</option>)}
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
            action={<Link to="/custom-tour" className="btn btn-primary">Plan a custom tour</Link>}
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-base-content/60">
              {query.data.total} package{query.data.total === 1 ? "" : "s"} found
            </p>
            <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
              {query.data.items.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
            </div>
            {query.data.pages > 1 ? (
              <div className="join mt-10 flex justify-center">
                {Array.from({ length: query.data.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`btn join-item ${page === filters.page ? "btn-primary" : ""}`}
                    onClick={() => update({ page: String(page) })}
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
