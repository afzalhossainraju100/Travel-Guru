import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminApi, bookingsApi, keys } from "../../services";
import { localISODate, money, splitList, todayISO } from "../../lib/format";
import { Modal, ConfirmDialog } from "../ui/Modal";

const inDays = (n) => localISODate(new Date(Date.now() + n * 86_400_000));

function QuoteForm({ booking, onDone }) {
  const existing = booking.quote;
  const [form, setForm] = useState({
    totalBdt: existing?.totalBdt || booking.custom?.budgetBdt || "",
    inclusions: (existing?.inclusions || []).join("\n"),
    exclusions: (existing?.exclusions || ["Personal expenses", "Entry tickets unless stated"]).join("\n"),
    itinerary: existing?.itinerary || "",
    note: existing?.note || "",
    validUntil: existing?.validUntil && existing.validUntil >= todayISO() ? existing.validUntil : inDays(7),
  });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const mutation = useMutation({
    mutationFn: () =>
      adminApi.sendQuote(booking._id, {
        ...form,
        totalBdt: Number(form.totalBdt),
        inclusions: splitList(form.inclusions),
        exclusions: splitList(form.exclusions),
      }),
    onSuccess: (data) => {
      toast.success("Quote sent to the traveler.");
      onDone(data);
    },
    onError: (error) => toast.error(error.message),
  });

  const travelers = booking.travelers || 1;
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Total price (৳) *</span>
          <input type="number" min={100} required className="input mt-1 w-full" value={form.totalBdt} onChange={set("totalBdt")} />
          {form.totalBdt ? <span className="text-xs text-base-content/60">{money(form.totalBdt / travelers)} per person</span> : null}
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Valid until *</span>
          <input type="date" min={todayISO()} required className="input mt-1 w-full" value={form.validUntil} onChange={set("validUntil")} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Included * <span className="font-normal text-base-content/50">(one per line)</span></span>
          <textarea required rows={5} className="textarea mt-1 w-full" placeholder={"AC bus Dhaka ⇄ Bandarban\n3 nights standard hotel\nAll meals\nLocal guide"} value={form.inclusions} onChange={set("inclusions")} />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Not included</span>
          <textarea rows={5} className="textarea mt-1 w-full" value={form.exclusions} onChange={set("exclusions")} />
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-semibold">Proposed itinerary</span>
        <textarea rows={4} className="textarea mt-1 w-full" placeholder="Day 1: …" value={form.itinerary} onChange={set("itinerary")} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Message to traveler</span>
        <input className="input mt-1 w-full" maxLength={1000} value={form.note} onChange={set("note")} />
      </label>
      <button className="btn btn-primary w-full" disabled={mutation.isPending}>
        {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
        {existing ? "Send updated quote" : "Send quote"}
      </button>
    </form>
  );
}

function AssignGuideForm({ booking, onDone }) {
  const guides = useQuery({ queryKey: keys.guides, queryFn: adminApi.guides });
  const active = (guides.data?.items || []).filter((g) => g.isActive !== false);
  const [guideId, setGuideId] = useState(booking.guide?.guideId || "");

  const mutation = useMutation({
    mutationFn: () => adminApi.assignGuide(booking._id, guideId),
    onSuccess: (data) => {
      toast.success("Guide assigned and traveler notified.");
      onDone(data);
    },
    onError: (error) => toast.error(error.message),
  });

  if (guides.isPending) return <span className="loading loading-spinner" />;
  if (!active.length) {
    return (
      <p className="text-sm">
        No active guides yet. <Link to="/dashboard/admin/guides" className="link link-primary">Add a tour guide</Link> first.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {active.map((g) => (
        <label key={g._id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${guideId === g._id ? "border-primary bg-primary/5" : "border-base-300"}`}>
          <input type="radio" name="guide" className="radio radio-primary radio-sm" checked={guideId === g._id} onChange={() => setGuideId(g._id)} />
          <div>
            <p className="font-semibold">{g.name}</p>
            <p className="text-xs text-base-content/60">
              {g.phone} · {(g.languages || []).join(", ") || "—"} · {(g.regions || []).join(", ") || "All regions"}
            </p>
          </div>
        </label>
      ))}
      <button className="btn btn-primary w-full" disabled={!guideId || mutation.isPending} onClick={() => mutation.mutate()}>
        Assign guide
      </button>
    </div>
  );
}

function OfflinePaymentForm({ booking, onDone }) {
  const [method, setMethod] = useState("bkash");
  const [reference, setReference] = useState("");
  const mutation = useMutation({
    mutationFn: () => adminApi.offlinePayment(booking._id, { method, reference }),
    onSuccess: (data) => {
      toast.success("Payment recorded. Booking confirmed.");
      onDone(data);
    },
    onError: (error) => toast.error(error.message),
  });
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <p className="text-sm">Amount: <b>{money(booking.totalPrice)}</b></p>
      <select className="select w-full" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Payment method">
        <option value="bkash">bKash</option>
        <option value="nagad">Nagad</option>
        <option value="cash">Cash</option>
        <option value="bank">Bank transfer</option>
      </select>
      <input required className="input w-full" placeholder="Transaction ID / receipt no." value={reference} onChange={(e) => setReference(e.target.value)} />
      <button className="btn btn-success w-full" disabled={mutation.isPending || !reference.trim()}>Record payment</button>
    </form>
  );
}

export default function AdminBookingActions({ booking }) {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);

  const onDone = (data) => {
    if (data?.booking) queryClient.setQueryData(keys.booking(booking._id), data);
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: keys.stats });
    setModal(null);
  };
  const run = (fn, message) => async (text) => {
    try {
      onDone(await fn(text));
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const { status } = booking;
  const unpaid = booking.paymentStatus !== "paid";
  const can = {
    quote: booking.type === "custom" && ["quote_requested", "quoted"].includes(status),
    approve: status === "pending_approval",
    reject: ["quote_requested", "quoted", "pending_approval"].includes(status),
    offline: status === "approved" && unpaid,
    guide: ["approved", "confirmed"].includes(status),
    complete: status === "confirmed",
    cancel: ["quote_requested", "quoted", "pending_approval", "approved", "confirmed"].includes(status),
  };
  const anything = Object.values(can).some(Boolean);

  return (
    <div className="rounded-box border-2 border-dashed border-primary/40 bg-primary/5 p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Admin actions</p>
      {!anything ? <p className="mt-2 text-sm text-base-content/60">No actions — this booking is closed.</p> : null}
      <div className="mt-3 flex flex-col gap-2">
        {can.quote ? (
          <button className="btn btn-secondary" onClick={() => setModal("quote")}>
            {status === "quoted" ? "Revise quote" : "Send quote"}
          </button>
        ) : null}
        {can.approve ? <button className="btn btn-primary" onClick={() => setModal("approve")}>Approve & open payment</button> : null}
        {can.guide ? (
          <button className="btn btn-accent" onClick={() => setModal("guide")}>
            {booking.guide ? "Change tour guide" : "Assign tour guide"}
          </button>
        ) : null}
        {can.offline ? <button className="btn btn-success btn-outline" onClick={() => setModal("offline")}>Record cash / bKash payment</button> : null}
        {can.complete ? <button className="btn btn-outline" onClick={() => setModal("complete")}>Mark trip completed</button> : null}
        {can.reject ? <button className="btn btn-ghost text-error" onClick={() => setModal("reject")}>Reject request</button> : null}
        {can.cancel && !can.reject ? <button className="btn btn-ghost text-error" onClick={() => setModal("cancel")}>Cancel booking</button> : null}
      </div>

      <Modal open={modal === "quote"} onClose={() => setModal(null)} title="Prepare quote" wide>
        <QuoteForm booking={booking} onDone={onDone} />
      </Modal>
      <Modal open={modal === "guide"} onClose={() => setModal(null)} title="Assign a tour guide">
        <AssignGuideForm booking={booking} onDone={onDone} />
      </Modal>
      <Modal open={modal === "offline"} onClose={() => setModal(null)} title="Record offline payment">
        <OfflinePaymentForm booking={booking} onDone={onDone} />
      </Modal>
      <ConfirmDialog
        open={modal === "approve"}
        onClose={() => setModal(null)}
        title="Approve this booking?"
        message={`The traveler will be asked to pay ${money(booking.totalPrice)}.`}
        inputLabel="Note to traveler (optional)"
        confirmLabel="Approve"
        onConfirm={run((note) => adminApi.approve(booking._id, note), "Approved. Traveler notified.")}
      />
      <ConfirmDialog
        open={modal === "reject"}
        onClose={() => setModal(null)}
        title="Reject this request?"
        tone="btn-error"
        inputLabel="Reason (shared with the traveler)"
        confirmLabel="Reject"
        onConfirm={run((reason) => adminApi.reject(booking._id, reason), "Request rejected.")}
      />
      <ConfirmDialog
        open={modal === "complete"}
        onClose={() => setModal(null)}
        title="Mark trip as completed?"
        message="The traveler will be invited to leave a review."
        confirmLabel="Complete"
        onConfirm={run((note) => adminApi.complete(booking._id, note), "Trip completed.")}
      />
      <ConfirmDialog
        open={modal === "cancel"}
        onClose={() => setModal(null)}
        title="Cancel this booking?"
        tone="btn-error"
        message={booking.paymentStatus === "paid" ? "This booking is paid — remember to refund the traveler manually." : undefined}
        inputLabel="Reason (shared with the traveler)"
        confirmLabel="Cancel booking"
        onConfirm={run((reason) => bookingsApi.cancel(booking._id, reason), "Booking cancelled.")}
      />
    </div>
  );
}
