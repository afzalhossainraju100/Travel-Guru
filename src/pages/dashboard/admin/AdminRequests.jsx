import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminApi, keys } from "../../../services";
import { formatDateTime } from "../../../lib/format";
import { EmptyState, ErrorState, PageLoader } from "../../../components/ui/Feedback";
import { ConfirmDialog } from "../../../components/ui/Modal";
import { Avatar } from "../../../components/layout/Navbar";

const TONE = { pending: "badge-warning", approved: "badge-success", rejected: "badge-error" };

export default function AdminRequests() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [decision, setDecision] = useState(null);
  const params = { status: status || undefined };
  const query = useQuery({ queryKey: keys.adminRequests(params), queryFn: () => adminApi.adminRequests(params) });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Admin access requests</h1>
        <p className="text-sm text-base-content/60">Travelers who entered the correct security code and asked to join the team.</p>
      </div>

      <div role="tablist" className="tabs tabs-box w-fit bg-base-100">
        {[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["", "All"]].map(([value, label]) => (
          <button key={label} role="tab" aria-selected={status === value} className={`tab ${status === value ? "tab-active" : ""}`} onClick={() => setStatus(value)}>
            {label}
          </button>
        ))}
      </div>

      {query.isPending ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.items.length === 0 ? (
        <EmptyState icon="🛡️" title={status === "pending" ? "No pending requests" : "Nothing here"} />
      ) : (
        <div className="space-y-3">
          {query.data.items.map((r) => (
            <div key={r._id} className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 sm:flex-row sm:items-start">
              <Avatar user={{ name: r.name, email: r.email, profileImage: r.profileImage }} size="w-12" />
              <div className="min-w-0 grow">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{r.name || r.email}</p>
                  <span className={`badge badge-soft badge-sm ${TONE[r.status]}`}>{r.status}</span>
                </div>
                <p className="text-sm text-base-content/60">{r.email} · {formatDateTime(r.createdAt)}</p>
                <p className="mt-2 rounded-xl bg-base-200 p-3 text-sm">“{r.reason}”</p>
                {r.reviewedBy ? (
                  <p className="mt-2 text-xs text-base-content/50">
                    Reviewed by {r.reviewedBy.name} on {formatDateTime(r.reviewedAt)}{r.reviewNote ? ` — ${r.reviewNote}` : ""}
                  </p>
                ) : null}
              </div>
              {r.status === "pending" ? (
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm" onClick={() => setDecision({ request: r, approve: true })}>Approve</button>
                  <button className="btn btn-ghost btn-sm text-error" onClick={() => setDecision({ request: r, approve: false })}>Reject</button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={decision?.approve ? `Make ${decision?.request.name || decision?.request.email} an admin?` : "Reject this request?"}
        message={decision?.approve ? "They will get full admin access immediately." : "They will stay a traveler."}
        inputLabel="Note to the requester (optional)"
        tone={decision?.approve ? "btn-primary" : "btn-error"}
        confirmLabel={decision?.approve ? "Approve" : "Reject"}
        onConfirm={async (note) => {
          try {
            if (decision.approve) await adminApi.approveAdminRequest(decision.request._id, note);
            else await adminApi.rejectAdminRequest(decision.request._id, note);
            toast.success(decision.approve ? "Approved — they're an admin now." : "Request rejected.");
            queryClient.invalidateQueries({ queryKey: ["adminRequests"] });
            queryClient.invalidateQueries({ queryKey: keys.stats });
          } catch (error) {
            toast.error(error.message);
            throw error;
          }
        }}
      />
    </div>
  );
}
