import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { keys, packagesApi } from "../../../services";
import { money, durationText, categoryLabel } from "../../../lib/format";
import { EmptyState, ErrorState, PageLoader } from "../../../components/ui/Feedback";
import { Stars } from "../../../components/ui/Badges";
import { ConfirmDialog } from "../../../components/ui/Modal";
import SmartImage from "../../../components/ui/SmartImage";

const params = { includeInactive: "true", limit: 100, sort: "newest" };

export default function ManagePackages() {
  const queryClient = useQueryClient();
  const [toDelete, setToDelete] = useState(null);
  const query = useQuery({ queryKey: keys.packages(params), queryFn: () => packagesApi.list(params) });

  const toggle = useMutation({
    mutationFn: (pkg) => packagesApi.setVisibility(pkg._id, !pkg.isActive),
    onSuccess: ({ package: pkg }) => {
      toast.success(pkg.isActive ? "Package is live." : "Package hidden from travelers.");
      queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
    onError: (error) => toast.error(error.message),
  });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Packages</h1>
          <p className="text-sm text-base-content/60">{query.data.total} packages · hidden ones aren't visible to travelers.</p>
        </div>
        <Link to="/dashboard/admin/packages/new" className="btn btn-primary">+ New package</Link>
      </div>

      {query.data.items.length === 0 ? (
        <EmptyState icon="🏝️" title="No packages yet" action={<Link to="/dashboard/admin/packages/new" className="btn btn-primary">Create the first one</Link>} />
      ) : (
        <div className="grid gap-3">
          {query.data.items.map((pkg) => (
            <div key={pkg._id} className={`flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center ${pkg.isActive ? "" : "opacity-60"}`}>
              <SmartImage src={pkg.image} size={320} alt="" className="h-20 w-full rounded-xl object-cover sm:w-28" />
              <div className="min-w-0 grow">
                <div className="flex flex-wrap items-center gap-2">
                  {pkg.isActive ? <span className="badge badge-success badge-soft badge-sm">Live</span> : <span className="badge badge-ghost badge-sm">Hidden</span>}
                  {pkg.category ? <span className="badge badge-outline badge-sm">{categoryLabel(pkg.category)}</span> : null}
                  {pkg.rating.count ? <Stars value={pkg.rating.average} count={pkg.rating.count} size="text-xs" /> : null}
                </div>
                <p className="mt-1 truncate font-bold">{pkg.title}</p>
                <p className="text-sm text-base-content/60">{pkg.location} · {durationText(pkg.duration)} · {money(pkg.priceBdt)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/packages/${pkg._id}`} className="btn btn-ghost btn-sm">View</Link>
                <Link to={`/dashboard/admin/packages/${pkg._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                <button className="btn btn-ghost btn-sm" onClick={() => toggle.mutate(pkg)} disabled={toggle.isPending}>
                  {pkg.isActive ? "Hide" : "Publish"}
                </button>
                <button className="btn btn-ghost btn-sm text-error" onClick={() => setToDelete(pkg)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={`Delete "${toDelete?.title}"?`}
        message="If travelers have booked this package it will be hidden instead, so their booking history stays intact."
        tone="btn-error"
        confirmLabel="Delete"
        onConfirm={async () => {
          try {
            const result = await packagesApi.remove(toDelete._id);
            toast.success(result.archived ? result.message : "Package deleted.");
            queryClient.invalidateQueries({ queryKey: ["packages"] });
          } catch (error) {
            toast.error(error.message);
            throw error;
          }
        }}
      />
    </div>
  );
}

