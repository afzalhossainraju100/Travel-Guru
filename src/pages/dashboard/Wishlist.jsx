import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { keys, wishlistApi } from "../../services";
import PackageCard from "../../components/packages/PackageCard";
import { EmptyState, ErrorState, PageLoader } from "../../components/ui/Feedback";

export default function Wishlist() {
  const query = useQuery({ queryKey: keys.wishlist, queryFn: wishlistApi.list });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Wishlist</h1>
        <p className="text-sm text-base-content/60">Trips you saved for later — synced across your devices.</p>
      </div>
      {query.data.items.length === 0 ? (
        <EmptyState
          icon="💛"
          title="No saved trips yet"
          message="Tap the heart on any package to save it here."
          action={<Link to="/packages" className="btn btn-primary">Explore packages</Link>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {query.data.items.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
        </div>
      )}
    </div>
  );
}
