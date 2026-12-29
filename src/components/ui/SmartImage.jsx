import { useState } from "react";
import { FALLBACK_IMAGE } from "../../lib/format";
import { sizedImageUrl } from "../../lib/images";

/**
 * <img> that shows a soft placeholder when the URL is empty or broken
 * (admin-entered image links do break). Tinted background while loading.
 * `size` is roughly the rendered width in CSS px ×1.5; known CDNs are asked
 * for a copy that size. If that copy fails, the original link is tried next.
 */
export default function SmartImage({ src, alt = "", size = 640, className = "", ...props }) {
  const [failed, setFailed] = useState([]);
  const candidates = [sizedImageUrl(src, size), src].filter(Boolean);
  const current = candidates.find((url) => !failed.includes(url)) || FALLBACK_IMAGE;
  return (
    <img
      src={current}
      alt={alt}
      onError={() => {
        if (current !== FALLBACK_IMAGE) setFailed((list) => [...list, current]);
      }}
      className={`bg-brand-100 ${className}`}
      {...props}
    />
  );
}
