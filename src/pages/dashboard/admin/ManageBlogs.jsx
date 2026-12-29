import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { blogsApi, keys } from "../../../services";
import { formatDate } from "../../../lib/format";
import { EmptyState, ErrorState, PageLoader } from "../../../components/ui/Feedback";
import { Modal, ConfirmDialog } from "../../../components/ui/Modal";

const EMPTY = { title: "", location: "", category: "Travel", description: "", thumbnail: "", videoUrl: "", duration: "", author: "JR Tour & Travels" };

function BlogForm({ blog, onDone }) {
  const [form, setForm] = useState(blog ? { ...EMPTY, ...blog } : EMPTY);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const mutation = useMutation({
    mutationFn: () => {
      const body = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, form[k] || ""]));
      return blog ? blogsApi.update(blog._id, body) : blogsApi.create(body);
    },
    onSuccess: () => {
      toast.success(blog ? "Video updated." : "Video published.");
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
      <input required className="input w-full sm:col-span-2" placeholder="Title *" value={form.title} onChange={set("title")} />
      <input required type="url" className="input w-full sm:col-span-2" placeholder="Video URL * (YouTube, Vimeo or .mp4)" value={form.videoUrl} onChange={set("videoUrl")} />
      <input className="input w-full" placeholder="Location" value={form.location} onChange={set("location")} />
      <input className="input w-full" placeholder="Category" value={form.category} onChange={set("category")} />
      <input className="input w-full" placeholder="Duration, e.g. 8:30" value={form.duration} onChange={set("duration")} />
      <input className="input w-full" placeholder="Author" value={form.author} onChange={set("author")} />
      <input type="url" className="input w-full sm:col-span-2" placeholder="Thumbnail URL (optional)" value={form.thumbnail} onChange={set("thumbnail")} />
      <textarea className="textarea w-full sm:col-span-2" rows={3} placeholder="Description" value={form.description} onChange={set("description")} />
      <button className="btn btn-primary sm:col-span-2" disabled={mutation.isPending}>{blog ? "Save" : "Publish"}</button>
    </form>
  );
}

export default function ManageBlogs() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: keys.blogs, queryFn: blogsApi.list });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.blogs });

  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Blog videos</h1>
          <p className="text-sm text-base-content/60">Travel stories shown on the public blog page.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>+ New video</button>
      </div>

      {query.data.items.length === 0 ? (
        <EmptyState icon="🎬" title="No videos yet" />
      ) : (
        <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
          <table className="table">
            <thead><tr><th>Title</th><th>Location</th><th>Added</th><th /></tr></thead>
            <tbody>
              {query.data.items.map((b) => (
                <tr key={b._id}>
                  <td className="max-w-72"><p className="truncate font-semibold">{b.title}</p><p className="truncate text-xs text-base-content/50">{b.videoUrl}</p></td>
                  <td>{b.location || "—"}</td>
                  <td className="whitespace-nowrap">{formatDate(b.createdAt || b.publishedAt)}</td>
                  <td className="text-right">
                    <button className="btn btn-outline btn-xs" onClick={() => setEditing(b)}>Edit</button>
                    <button className="btn btn-ghost btn-xs text-error" onClick={() => setToDelete(b)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "New blog video" : "Edit blog video"} wide>
        {editing ? (
          <BlogForm
            key={editing === "new" ? "new" : editing._id}
            blog={editing === "new" ? null : editing}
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
        title={`Delete "${toDelete?.title}"?`}
        tone="btn-error"
        confirmLabel="Delete"
        onConfirm={async () => {
          try {
            await blogsApi.remove(toDelete._id);
            toast.success("Video deleted.");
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
