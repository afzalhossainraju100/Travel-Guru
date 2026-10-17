import { useEffect, useState } from "react";

const QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;

let gpuCheck; // cached: creating a WebGL context is cheap but not free

/** True only for real GPU acceleration — software WebGL would freeze the page. */
function hasHardwareWebGL() {
  if (gpuCheck !== undefined) return gpuCheck;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return (gpuCheck = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    gpuCheck = !SOFTWARE_GL.test(String(renderer));
  } catch {
    gpuCheck = false;
  }
  return gpuCheck;
}

const canRender3D = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.(QUERY).matches) &&
  !navigator.connection?.saveData &&
  hasHardwareWebGL();

/**
 * True when the device should get the WebGL hero: a wide screen, motion
 * allowed, no data-saver and a hardware GPU. Everyone else gets a lightweight
 * static hero instead of a ~250 KB Three.js download.
 */
export function useCan3D() {
  const [can, setCan] = useState(canRender3D);

  useEffect(() => {
    const media = window.matchMedia?.(QUERY);
    if (!media) return undefined;
    const onChange = () => setCan(canRender3D());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return can;
}

/** Becomes true once the browser is idle, so real content paints before heavy extras. */
export function useIdleReady(timeout = 1200) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(() => setReady(true), { timeout });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(id);
  }, [timeout]);
  return ready;
}
