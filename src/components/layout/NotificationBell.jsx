import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FaBell } from "react-icons/fa6";
import { keys, notificationsApi } from "../../services";
import { timeAgo } from "../../lib/format";

const TONE = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: keys.notifications,
    queryFn: notificationsApi.list,
    refetchInterval: 60_000,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: keys.notifications });
  const readOne = useMutation({ mutationFn: notificationsApi.read, onSuccess: invalidate });
  const readAll = useMutation({ mutationFn: notificationsApi.readAll, onSuccess: invalidate });

  const items = data?.items || [];
  const unread = data?.unread || 0;

  const openItem = (item) => {
    if (!item.read) readOne.mutate(item._id);
    setOpen(false);
    if (item.link) navigate(item.link);
    // a status change elsewhere means booking data is stale
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
  };

  return (
    <div className="relative">
      <button
        className="btn btn-ghost btn-circle"
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <div className="indicator">
          <FaBell className="text-lg" />
          {unread ? (
            <span className="badge indicator-item badge-secondary badge-xs font-bold">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </div>
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
              <p className="font-bold">Notifications</p>
              {unread ? (
                <button className="btn btn-link btn-xs" onClick={() => readAll.mutate()}>
                  Mark all read
                </button>
              ) : null}
            </div>
            <ul className="max-h-96 overflow-y-auto">
              {items.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-base-content/60">You're all caught up.</li>
              ) : (
                items.map((item) => (
                  <li key={item._id}>
                    <button
                      onClick={() => openItem(item)}
                      className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-base-200 ${item.read ? "opacity-70" : ""}`}
                    >
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-base-300" : TONE[item.type] || "bg-info"}`} />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{item.title}</span>
                        <span className="line-clamp-2 block text-xs text-base-content/70">{item.message}</span>
                        <span className="mt-1 block text-[11px] text-base-content/50">{timeAgo(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}
