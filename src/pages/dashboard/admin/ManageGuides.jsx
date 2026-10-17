import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaPhone } from "react-icons/fa6";
import { adminApi, keys } from "../../../services";
import { splitList } from "../../../lib/format";
import { EmptyState, ErrorState, PageLoader } from "../../../components/ui/Feedback";
import { Modal, ConfirmDialog } from "../../../components/ui/Modal";

const EMPTY = { name: "", phone: "", email: "", photo: "", languages: "Bangla, English", regions: "", experienceYears: 0, bio: "", isActive: true };

function GuideForm({ guide, onDone }) {
  const [form, setForm] = useState(
    guide
      ? { ...EMPTY, ...guide, languages: (guide.languages || []).join(", "), regions: (guide.regions || []).join(", ") }
      : EMPTY,
  );
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const mutation = useMutation({
    mutationFn: () => {
      const body = {
        name: form.name, phone: form.phone, email: form.email, photo: form.photo, bio: form.bio,
        isActive: form.isActive, experienceYears: Number(form.experienceYears) || 0,
        languages: splitList(form.languages), regions: splitList(form.regions),
      };
      return guide ? adminApi.updateGuide(guide._id, body) : adminApi.createGuide(body);
    },
    onSuccess: () => {
      toast.success(guide ? "Guide updated." : "Guide added.");
      onDone();
    },
    onError: (error) => toast.error(error.details?.[0]?.message || error.message),
  });

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <input required className="input w-full" placeholder="Full name *" value={form.name} onChange={set("name")} />
      <input required className="input w-full" placeholder="Phone *" value={form.phone} onChange={set("phone")} />
      <input type="email" className="input w-full" placeholder="Email" value={form.email} onChange={set("email")} />
      <input type="url" className="input w-full" placeholder="Photo URL" value={form.photo} onChange={set("photo")} />
      <input className="input w-full" placeholder="Languages (comma separated)" value={form.languages} onChange={set("languages")} />
      <input className="input w-full" placeholder="Regions, e.g. Sylhet, Bandarban" value={form.regions} onChange={set("regions")} />
      <label className="block">
        <span className="text-xs font-semibold">Years of experience</span>
        <input type="number" min={0} className="input w-full" value={form.experienceYears} onChange={set("experienceYears")} />
      </label>
      <label className="flex items-center gap-2 self-end pb-2">
        <input type="checkbox" className="toggle toggle-success" checked={form.isActive} onChange={set("isActive")} /> Available for trips
      </label>
      <textarea className="textarea w-full sm:col-span-2" rows={3} placeholder="Short bio" value={form.bio} onChange={set("bio")} />
      <button className="btn btn-primary sm:col-span-2" disabled={mutation.isPending}>{guide ? "Save guide" : "Add guide"}</button>
    </form>
  );
}

export default function ManageGuides() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: keys.guides, queryFn: adminApi.guides });
  const [editing, setEditing] = useState(null); // null | "new" | guide
  const [toDelete, setToDelete] = useState(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.guides });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Tour guides</h1>
          <p className="text-sm text-base-content/60">Assign guides to confirmed bookings from the booking page.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>+ Add guide</button>
      </div>

      {query.data.items.length === 0 ? (
        <EmptyState icon="🧗" title="No guides yet" message="Add your local guides so you can assign them to trips." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {query.data.items.map((g) => (
            <div key={g._id} className={`rounded-box border border-base-300 bg-base-100 p-5 ${g.isActive === false ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <div className="avatar avatar-placeholder">
                  <div className="w-12 rounded-full bg-accent text-accent-content">
                    {g.photo ? <img src={g.photo} alt="" /> : <span>{g.name[0]}</span>}
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold">{g.name}</p>
                  <p className="flex items-center gap-1 text-sm text-base-content/60"><FaPhone className="text-xs" /> {g.phone}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-base-content/70">
                {(g.languages || []).join(", ") || "—"} · {g.experienceYears || 0} yrs
                {g.regions?.length ? ` · ${g.regions.join(", ")}` : ""}
              </p>
              {g.bio ? <p className="mt-2 line-clamp-2 text-sm">{g.bio}</p> : null}
              <div className="mt-4 flex gap-2">
                <button className="btn btn-outline btn-xs" onClick={() => setEditing(g)}>Edit</button>
                <button className="btn btn-ghost btn-xs text-error" onClick={() => setToDelete(g)}>Remove</button>
                {g.isActive === false ? <span className="badge badge-ghost badge-sm ml-auto">Unavailable</span> : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add tour guide" : "Edit tour guide"} wide>
        {editing ? (
          <GuideForm
            key={editing === "new" ? "new" : editing._id}
            guide={editing === "new" ? null : editing}
            onDone={() => {
              setEditing(null);
              refresh();
            }}
          />
        ) : null}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={`Remove ${toDelete?.name}?`}
        message="Bookings already assigned keep the guide's contact details. To pause a guide instead, mark them unavailable."
        tone="btn-error"
        confirmLabel="Remove"
        onConfirm={async () => {
          try {
            await adminApi.deleteGuide(toDelete._id);
            toast.success("Guide removed.");
            refresh();
          } catch (error) {
            toast.error(error.message);
            throw error;
          }
        }}
      />
    </div>
  );
}
