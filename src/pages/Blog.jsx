import { useQuery } from "@tanstack/react-query";
import { blogsApi, keys } from "../services";
import { displayAuthor } from "../lib/brand";
import { formatDate } from "../lib/format";
import { EmptyState, ErrorState, SectionHeading } from "../components/ui/Feedback";

/** Converts YouTube / Vimeo page links into embeddable URLs. */
function toEmbedUrl(raw = "") {
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname.startsWith("/embed/")) return url.href;
      if (url.pathname.startsWith("/shorts/")) return `https://www.youtube.com/embed/${url.pathname.split("/")[2]}`;
      const id = url.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (host === "youtu.be") return `https://www.youtube.com/embed/${url.pathname.slice(1)}`;
    if (host === "vimeo.com") return `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean)[0]}`;
    if (host === "player.vimeo.com") return url.href;
  } catch {
    return "";
  }
  return "";
}

const isVideoFile = (url = "") => /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url);

export default function Blog() {
  const query = useQuery({ queryKey: keys.blogs, queryFn: blogsApi.list });
  const blogs = (query.data?.items || [])
    .map((b) => ({ ...b, videoUrl: b.videoUrl || b.videoURL || b.video || b.embedUrl || "" }))
    .filter((b) => b.videoUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <SectionHeading
        center
        eyebrow="JR Tour & Travels stories"
        title="See Bangladesh before you go"
        subtitle="Destination films, travel tips and highlights from our trips."
      />
      <div className="mt-10">
        {query.isPending ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton aspect-video rounded-box" />)}
          </div>
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={query.refetch} />
        ) : blogs.length === 0 ? (
          <EmptyState icon="🎬" title="No stories yet" message="Our first travel films are on the way." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {blogs.map((blog) => {
              const embed = toEmbedUrl(blog.videoUrl);
              return (
                <article key={blog._id} className="overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <div className="aspect-video bg-black">
                    {embed ? (
                      <iframe
                        src={embed}
                        title={blog.title}
                        className="h-full w-full"
                        loading="lazy"
                        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    ) : isVideoFile(blog.videoUrl) ? (
                      <video src={blog.videoUrl} poster={blog.thumbnail || undefined} controls preload="metadata" className="h-full w-full object-cover" />
                    ) : (
                      <a href={blog.videoUrl} target="_blank" rel="noreferrer" className="grid h-full place-items-center text-white underline">
                        Watch video ↗
                      </a>
                    )}
                  </div>
                  <div className="space-y-2 p-5">
                    <span className="badge badge-soft badge-primary">{blog.category || "Travel"}</span>
                    <h2 className="line-clamp-2 text-lg font-bold">{blog.title}</h2>
                    {blog.description ? <p className="line-clamp-3 text-sm text-base-content/70">{blog.description}</p> : null}
                    <div className="flex justify-between border-t border-base-300 pt-3 text-xs text-base-content/60">
                      <span>{displayAuthor(blog.author)} · {blog.location || "Bangladesh"}</span>
                      <span>{formatDate(blog.createdAt || blog.publishedAt, "")} {blog.duration ? `· ${blog.duration}` : ""}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
