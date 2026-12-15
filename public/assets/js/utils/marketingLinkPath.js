/**
 * Alamat showroom tanpa kode marketing:
 * "/hakim-mobilindo/uji-mkt-dua/cars/29" + "?a=1" -> "/hakim-mobilindo/cars/29?a=1".
 * showroomSlug (bila diisi) menggantikan showroom yang tertulis di URL.
 * Kosong bila path bukan tautan marketing "/{showroom}/{kode}..." (termasuk
 * rute lama /af/{kode} dan /a/{kode}, yang punya pengalihannya sendiri).
 */
export function showroomPathWithoutMarketing(path, search = "", showroomSlug = "") {
  const pathname = String(path ?? "").split(/[?#]/, 1)[0];
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2 || ["af", "a"].includes(segments[0].toLowerCase())) {
    return "";
  }

  const [urlShowroom, , ...rest] = segments;
  const showroom = String(showroomSlug ?? "").trim() ? encodeURIComponent(String(showroomSlug).trim()) : urlShowroom;
  const query = String(search ?? "");
  const suffix = query && !query.startsWith("?") ? `?${query}` : query;
  return `/${[showroom, ...rest].join("/")}${suffix}`;
}
