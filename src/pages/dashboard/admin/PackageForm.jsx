import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { keys, packagesApi } from "../../../services";
import { CATEGORIES, splitList } from "../../../lib/format";
import { PageLoader, ErrorState } from "../../../components/ui/Feedback";

const EMPTY = {
  title: "", destinationName: "", location: "", category: "", description: "",
  priceBdt: "", days: "", nights: "", startDate: "", endDate: "", image: "",
  features: "", transportType: "", transportDeparture: "", transportReturn: "",
  hotelName: "", hotelType: "", hotelAmenities: "", maxGroupSize: "", isActive: true,
  spots: [], itinerary: [],
};

const toForm = (pkg) => ({
  title: pkg.title || "",
  destinationName: pkg.destinationName || "",
  location: pkg.location || "",
  category: pkg.category || "",
  description: pkg.description || "",
  priceBdt: pkg.priceBdt ?? "",
  days: pkg.duration?.days ?? "",
  nights: pkg.duration?.nights ?? "",
  startDate: pkg.startDate || "",
  endDate: pkg.endDate || "",
  image: pkg.image || "",
  features: (pkg.features || []).join(", "),
  transportType: pkg.transport?.type || "",
  transportDeparture: pkg.transport?.departure || "",
  transportReturn: pkg.transport?.return || "",
  hotelName: pkg.hotel?.name || "",
  hotelType: pkg.hotel?.type || "",
  hotelAmenities: (pkg.hotel?.amenities || []).join(", "),
  maxGroupSize: pkg.maxGroupSize || "",
  isActive: pkg.isActive !== false,
  spots: pkg.spots || [],
  itinerary: pkg.itinerary || [],
});

const toPayload = (f) => ({
  title: f.title,
  destinationName: f.destinationName,
  location: f.location,
  category: f.category,
  description: f.description,
  priceBdt: Number(f.priceBdt) || 0,
  duration: { days: Number(f.days) || 0, nights: Number(f.nights) || 0 },
  startDate: f.startDate,
  endDate: f.endDate,
  image: f.image,
  features: splitList(f.features),
  transport: { type: f.transportType, departure: f.transportDeparture, return: f.transportReturn },
  hotel: { name: f.hotelName, type: f.hotelType, amenities: splitList(f.hotelAmenities) },
  spots: f.spots.filter((s) => s.name.trim()),
  itinerary: f.itinerary.filter((d) => d.title.trim()).map((d, i) => ({ ...d, day: i + 1 })),
  maxGroupSize: Number(f.maxGroupSize) || 0,
  isActive: f.isActive,
});

function Input({ label, className = "", ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold">{label}</span>
      <input className="input mt-1 w-full" {...props} />
    </label>
  );
}

function Editor({ initial, packageId }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState({});
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setRow = (list, index, field, value) =>
    setForm((f) => ({ ...f, [list]: f[list].map((row, i) => (i === index ? { ...row, [field]: value } : row)) }));
  const removeRow = (list, index) => setForm((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== index) }));

  const mutation = useMutation({
    mutationFn: () => (packageId ? packagesApi.update(packageId, toPayload(form)) : packagesApi.create(toPayload(form))),
    onSuccess: ({ package: pkg }) => {
      toast.success(packageId ? "Package updated." : "Package created.");
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      navigate(`/packages/${pkg._id}`);
    },
    onError: (error) => {
      const errs = Object.fromEntries((error.details || []).map((d) => [d.field, d.message]));
      setFieldErrors(errs);
      toast.error(error.message);
    },
  });

  const err = (field) => (fieldErrors[field] ? <span className="text-xs text-error">{fieldErrors[field]}</span> : null);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <section className="grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">Basics</h2>
        <div><Input label="Title *" required maxLength={120} value={form.title} onChange={set("title")} />{err("title")}</div>
        <div><Input label="Destination (card headline) *" required maxLength={80} value={form.destinationName} onChange={set("destinationName")} placeholder="SAJEK" />{err("destinationName")}</div>
        <div><Input label="Location *" required maxLength={120} value={form.location} onChange={set("location")} placeholder="Rangamati, Chattogram" />{err("location")}</div>
        <label className="block">
          <span className="text-sm font-semibold">Category</span>
          <select className="select mt-1 w-full" value={form.category} onChange={set("category")}>
            <option value="">—</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <div className="sm:col-span-2"><Input label="Cover image URL" type="url" value={form.image} onChange={set("image")} placeholder="https://…" />{err("image")}</div>
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold">Description</span>
          <textarea className="textarea mt-1 w-full" rows={4} maxLength={5000} value={form.description} onChange={set("description")} />
        </label>
      </section>

      <section className="grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 sm:grid-cols-3">
        <h2 className="font-bold sm:col-span-3">Price & schedule</h2>
        <div><Input label="Price per person (৳) *" type="number" min={0} required value={form.priceBdt} onChange={set("priceBdt")} />{err("priceBdt")}</div>
        <Input label="Days" type="number" min={0} max={60} value={form.days} onChange={set("days")} />
        <Input label="Nights" type="number" min={0} max={60} value={form.nights} onChange={set("nights")} />
        <Input label="Next departure" type="date" value={form.startDate} onChange={set("startDate")} />
        <div><Input label="Return" type="date" value={form.endDate} onChange={set("endDate")} />{err("endDate")}</div>
        <Input label="Max group size (0 = no limit)" type="number" min={0} value={form.maxGroupSize} onChange={set("maxGroupSize")} />
      </section>

      <section className="grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 sm:grid-cols-3">
        <h2 className="font-bold sm:col-span-3">Inclusions, stay & transport</h2>
        <Input className="sm:col-span-3" label="Included (comma separated)" value={form.features} onChange={set("features")} placeholder="Hotel, Jeep, All meals, Guide" />
        <Input label="Hotel name" value={form.hotelName} onChange={set("hotelName")} />
        <Input label="Hotel type" value={form.hotelType} onChange={set("hotelType")} placeholder="Resort / Cottage" />
        <Input label="Amenities (comma separated)" value={form.hotelAmenities} onChange={set("hotelAmenities")} />
        <Input label="Transport" value={form.transportType} onChange={set("transportType")} placeholder="AC bus + Jeep" />
        <Input label="Departs from" value={form.transportDeparture} onChange={set("transportDeparture")} placeholder="Dhaka, 10pm" />
        <Input label="Returns" value={form.transportReturn} onChange={set("transportReturn")} />
      </section>

      <section className="space-y-3 rounded-box border border-base-300 bg-base-100 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Itinerary</h2>
          <button type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, itinerary: [...f.itinerary, { day: f.itinerary.length + 1, title: "", details: "" }] }))}>+ Add day</button>
        </div>
        {form.itinerary.map((day, i) => (
          <div key={i} className="grid gap-2 rounded-xl bg-base-200 p-3 sm:grid-cols-[60px_1fr_auto]">
            <span className="self-center font-bold">Day {i + 1}</span>
            <div className="space-y-2">
              <input className="input input-sm w-full" placeholder="Title" value={day.title} onChange={(e) => setRow("itinerary", i, "title", e.target.value)} />
              <textarea className="textarea textarea-sm w-full" rows={2} placeholder="Details" value={day.details} onChange={(e) => setRow("itinerary", i, "details", e.target.value)} />
            </div>
            <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => removeRow("itinerary", i)} aria-label={`Remove day ${i + 1}`}>✕</button>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-box border border-base-300 bg-base-100 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Spots to visit</h2>
          <button type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, spots: [...f.spots, { name: "", image: "" }] }))}>+ Add spot</button>
        </div>
        {form.spots.map((spot, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <input className="input input-sm" placeholder="Spot name" value={spot.name} onChange={(e) => setRow("spots", i, "name", e.target.value)} />
            <input className="input input-sm" type="url" placeholder="Image URL" value={spot.image} onChange={(e) => setRow("spots", i, "image", e.target.value)} />
            <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => removeRow("spots", i)} aria-label="Remove spot">✕</button>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3">
          <input type="checkbox" className="toggle toggle-success" checked={form.isActive} onChange={set("isActive")} />
          <span className="font-semibold">Visible to travelers</span>
        </label>
        <div className="flex gap-2">
          <Link to="/dashboard/admin/packages" className="btn btn-ghost">Cancel</Link>
          <button className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? <span className="loading loading-spinner loading-sm" /> : null}
            {packageId ? "Save changes" : "Create package"}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function PackageForm() {
  const { id } = useParams();
  const query = useQuery({ queryKey: keys.package(id), queryFn: () => packagesApi.get(id), enabled: Boolean(id) });

  if (id && query.isPending) return <PageLoader />;
  if (id && query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/dashboard/admin/packages" className="btn btn-ghost btn-sm">← Packages</Link>
        <h1 className="mt-2 text-2xl font-extrabold">{id ? "Edit package" : "New package"}</h1>
      </div>
      <Editor key={id || "new"} packageId={id} initial={id ? toForm(query.data.package) : EMPTY} />
    </div>
  );
}
