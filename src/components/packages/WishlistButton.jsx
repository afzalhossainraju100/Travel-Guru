import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa6";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { keys, wishlistApi } from "../../services";

export default function WishlistButton({ packageId, className = "", withLabel = false }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const { data } = useQuery({
    queryKey: keys.wishlistIds,
    queryFn: wishlistApi.ids,
    enabled: Boolean(user),
    staleTime: 60_000,
  });
  const saved = Boolean(data?.ids?.includes(String(packageId)));

  // The action ("add" | "remove") is passed as the mutation variable so it is
  // fixed at click time — the optimistic update below flips `saved` before
  // mutationFn runs, so reading `saved` inside the callbacks would invert it.
  const mutation = useMutation({
    mutationFn: (action) => (action === "remove" ? wishlistApi.remove(packageId) : wishlistApi.add(packageId)),
    onMutate: async (action) => {
      await queryClient.cancelQueries({ queryKey: keys.wishlistIds });
      const previous = queryClient.getQueryData(keys.wishlistIds);
      queryClient.setQueryData(keys.wishlistIds, (old) => ({
        ids:
          action === "remove"
            ? (old?.ids || []).filter((id) => id !== String(packageId))
            : [...(old?.ids || []), String(packageId)],
      }));
      return { previous };
    },
    onError: (error, _action, context) => {
      queryClient.setQueryData(keys.wishlistIds, context?.previous);
      toast.error(error.message);
    },
    onSuccess: (_data, action) =>
      toast.success(action === "remove" ? "Removed from wishlist" : "Saved to your wishlist"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.wishlist }),
  });

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    if (!mutation.isPending) mutation.mutate(saved ? "remove" : "add");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={className || "btn btn-circle btn-sm border-none bg-white/90 text-error shadow hover:bg-white"}
    >
      {saved ? <FaHeart /> : <FaRegHeart />}
      {withLabel ? (saved ? "Saved" : "Save") : null}
    </button>
  );
}
