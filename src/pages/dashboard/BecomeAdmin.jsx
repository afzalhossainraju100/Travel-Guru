import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaUserShield } from "react-icons/fa6";
import { adminRequestsApi, keys } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime } from "../../lib/format";
import { PageLoader } from "../../components/ui/Feedback";

const TONE = { pending: "badge-warning", approved: "badge-success", rejected: "badge-error" };

export default function BecomeAdmin() {
  const { isAdmin, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [reason, setReason] = useState("");

  const mine = useQuery({ queryKey: keys.myAdminRequests, queryFn: adminRequestsApi.mine, enabled: !isAdmin });
  const mutation = useMutation({
    mutationFn: () => adminRequestsApi.create({ code: code.trim(), reason: reason.trim() }),
    onSuccess: () => {
      toast.success("Request sent to the admin team.");
      setCode("");
      setReason("");
      queryClient.invalidateQueries({ queryKey: keys.myAdminRequests });
    },
    onError: (error) => toast.error(error.message),
  });

  if (isAdmin) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-8 text-center">
        <FaUserShield className="mx-auto text-5xl text-secondary" />
        <h1 className="mt-4 text-2xl font-extrabold">You're an admin</h1>
        <Link to="/dashboard" className="btn btn-primary mt-4">Open admin dashboard</Link>
      </div>
    );
  }
  if (mine.isPending) return <PageLoader />;

  const requests = mine.data?.items || [];
  const pending = requests.find((r) => r.status === "pending");
  const approved = requests.find((r) => r.status === "approved");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-box border border-base-300 bg-base-100 p-8">
        <FaUserShield className="text-4xl text-primary" />
        <h1 className="mt-3 text-2xl font-extrabold">Request admin access</h1>
        <p className="mt-1 text-base-content/70">
          Admins manage packages, quotes, bookings and guides. Enter the security code you received from
          the JR Tour & Travels team — an existing admin will review your request.
        </p>

        {approved ? (
          <div className="alert alert-success alert-soft mt-6">
            Your request was approved.
            <button className="btn btn-sm" onClick={() => refreshProfile().then(() => toast.success("Welcome to the team!"))}>
              Refresh my access
            </button>
          </div>
        ) : pending ? (
          <div className="alert alert-warning alert-soft mt-6">
            Your request from {formatDateTime(pending.createdAt)} is waiting for review. You'll get a notification.
          </div>
        ) : (
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
          >
            <label className="block">
              <span className="text-sm font-semibold">Security code</span>
              <input type="password" autoComplete="off" required maxLength={64} className="input mt-1 w-full" value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Why do you need admin access?</span>
              <textarea required rows={3} maxLength={1000} className="textarea mt-1 w-full" placeholder="e.g. I manage tour operations for Cox's Bazar" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <button className="btn btn-primary" disabled={mutation.isPending || !code.trim() || !reason.trim()}>
              {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
              Send request
            </button>
          </form>
        )}
      </div>

      {requests.length ? (
        <div className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="font-bold">Request history</h2>
          <ul className="mt-3 divide-y divide-base-200">
            {requests.map((r) => (
              <li key={r._id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>
                  {formatDateTime(r.createdAt)}
                  {r.reviewNote ? <span className="block text-xs text-base-content/60">Note: {r.reviewNote}</span> : null}
                </span>
                <span className={`badge badge-soft ${TONE[r.status]}`}>{r.status}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
