import { useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminApi, keys } from "../../../services";
import { useAuth } from "../../../context/AuthContext";
import { formatDate } from "../../../lib/format";
import { ErrorState, PageLoader, EmptyState } from "../../../components/ui/Feedback";
import { ConfirmDialog } from "../../../components/ui/Modal";
import { Avatar } from "../../../components/layout/Navbar";

export default function ManageUsers() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [change, setChange] = useState(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [search]);

  const params = { search: debounced || undefined, role: role || undefined, page, limit: 20 };
  const query = useQuery({
    queryKey: keys.users(params),
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Users & roles</h1>
        <p className="text-sm text-base-content/60">Promote trusted team members to admin, or remove access.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input type="search" className="input input-sm w-full max-w-xs" placeholder="Search name, email, phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
        <select className="select select-sm w-auto" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="admin">Admins</option>
          <option value="user">Travelers</option>
        </select>
      </div>

      {query.isPending ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.items.length === 0 ? (
        <EmptyState icon="👥" title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
          <table className="table">
            <thead><tr><th>User</th><th>Phone</th><th>Joined</th><th>Role</th><th /></tr></thead>
            <tbody>
              {query.data.items.map((u) => {
                const isMe = u._id === me._id;
                const target = u.role === "admin" ? "user" : "admin";
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar user={u} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{u.name || "—"} {isMe ? <span className="text-xs text-base-content/50">(you)</span> : null}</p>
                          <p className="truncate text-xs text-base-content/60">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{u.phoneNumber || "—"}</td>
                    <td className="whitespace-nowrap text-sm">{formatDate(u.createdAt)}</td>
                    <td>
                      <span className={`badge ${u.role === "admin" ? "badge-secondary" : "badge-ghost"}`}>{u.role === "admin" ? "Admin" : "Traveler"}</span>
                      {u.isSuperAdmin ? <span className="badge badge-outline badge-xs ml-1">owner</span> : null}
                    </td>
                    <td className="text-right">
                      {!isMe && !(u.isSuperAdmin && target === "user") ? (
                        <button className={`btn btn-xs ${target === "admin" ? "btn-outline" : "btn-ghost text-error"}`} onClick={() => setChange({ user: u, role: target })}>
                          {target === "admin" ? "Make admin" : "Remove admin"}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {query.data?.pages > 1 ? (
        <div className="join flex justify-center">
          <button className="btn join-item btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>«</button>
          <button className="btn join-item btn-sm">Page {page} of {query.data.pages}</button>
          <button className="btn join-item btn-sm" disabled={page >= query.data.pages} onClick={() => setPage((p) => p + 1)}>»</button>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(change)}
        onClose={() => setChange(null)}
        title={change?.role === "admin" ? `Make ${change?.user.name || change?.user.email} an admin?` : `Remove admin access from ${change?.user.name || change?.user.email}?`}
        message={change?.role === "admin" ? "Admins can manage packages, bookings, payments and other users." : "They will become a regular traveler."}
        tone={change?.role === "admin" ? "btn-primary" : "btn-error"}
        confirmLabel="Confirm"
        onConfirm={async () => {
          try {
            await adminApi.changeRole(change.user._id, change.role);
            toast.success("Role updated.");
            queryClient.invalidateQueries({ queryKey: ["users"] });
          } catch (error) {
            toast.error(error.message);
            throw error;
          }
        }}
      />
    </div>
  );
}
