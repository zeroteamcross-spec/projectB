// The page a visitor asked for before being sent to login (?from=, set by
// core/roleGuard.js), reused once they are signed in.
//
// Only a path on this site that lies inside one of the given areas (e.g.
// "/seller") is returned; anything else (another site, "//host", "/\host",
// control characters, a page outside the account's area) gives "" so the
// caller falls back to the dashboard. The same rules as the server's
// GoogleAuthService::safeNextPath(), plus the area check.

const BASE = "https://return-path.invalid";

export function returnPathWithin(value, areas = []) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text.startsWith("/") || text.startsWith("//") || /[\u0000-\u001f\u007f\\]/.test(text)) return "";

  let url;
  try {
    url = new URL(text, BASE);
  } catch {
    return "";
  }
  if (url.origin !== BASE) return "";

  const path = url.pathname;
  const inArea = areas.some((area) => typeof area === "string" && area.startsWith("/") && area !== "/"
    && (path === area || path.startsWith(`${area}/`)));
  return inArea ? `${path}${url.search}${url.hash}` : "";
}
