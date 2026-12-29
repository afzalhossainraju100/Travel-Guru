const KEY = "jr-return-path";

/** "/custom-tour?destination=Sylhet" from the location saved by the route guards. */
export const pathFrom = (from) =>
  from?.pathname ? `${from.pathname}${from.search || ""}${from.hash || ""}` : "";

/** Router state is lost while the tab is at Google, so the target is kept here. */
export function rememberReturnPath(path) {
  try {
    if (path) sessionStorage.setItem(KEY, path);
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the user lands on the dashboard instead.
  }
}

export function savedReturnPath() {
  try {
    return sessionStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}
