// Package images are links admins paste in, usually full-size originals from
// Unsplash or Wikimedia (2–12 MB each). Both CDNs can serve resized copies, so
// ask for one that fits where the image is shown. Other links pass through.

// Wikimedia only pre-renders (and reliably serves) these thumbnail widths.
const WIKIMEDIA_WIDTHS = [250, 330, 500, 960, 1280, 1920];

export function sizedImageUrl(src, width) {
  if (!src || !width || !src.startsWith("https://")) return src;
  let url;
  try {
    url = new URL(src);
  } catch {
    return src;
  }

  if (url.hostname === "images.unsplash.com") {
    url.searchParams.set("w", String(width));
    if (!url.searchParams.has("auto")) url.searchParams.set("auto", "format");
    if (!url.searchParams.has("fit")) url.searchParams.set("fit", "crop");
    if (!url.searchParams.has("q")) url.searchParams.set("q", "70");
    return url.toString();
  }

  // upload.wikimedia.org/wikipedia/commons/a/ab/File.jpg
  //   → upload.wikimedia.org/wikipedia/commons/thumb/a/ab/File.jpg/960px-File.jpg
  const match =
    url.hostname === "upload.wikimedia.org" &&
    url.pathname.match(/^\/wikipedia\/([^/]+)\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+\.(?:jpe?g|png|webp))$/i);
  if (match) {
    const [, wiki, a, ab, file] = match;
    const w = WIKIMEDIA_WIDTHS.find((size) => size >= width) || WIKIMEDIA_WIDTHS.at(-1);
    return `https://upload.wikimedia.org/wikipedia/${wiki}/thumb/${a}/${ab}/${file}/${w}px-${file}`;
  }

  return src;
}
