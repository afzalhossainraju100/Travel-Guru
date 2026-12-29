import { useEffect, useState } from "react";

/** Tracks visibility, e.g. to pause a render loop while it is scrolled away. */
export function useInView(ref) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}
