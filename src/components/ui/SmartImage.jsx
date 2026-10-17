import { useState } from "react";
import { FALLBACK_IMAGE } from "../../lib/format";

/**
 * <img> that shows a soft placeholder when the URL is empty or broken
 * (admin-entered image links do break). Tinted background while loading.
 */
export default function SmartImage({ src, alt = "", className = "", ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const usable = src && src !== failedSrc;
  return (
    <img
      src={usable ? src : FALLBACK_IMAGE}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className={`bg-brand-100 ${className}`}
      {...props}
    />
  );
}
