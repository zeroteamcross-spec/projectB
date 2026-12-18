import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "./lastViewedPublicContext.js";

/**
 * Alamat showroom untuk halaman buyer: tampilan (logo, nama, warna, judul dan
 * ikon tab), Koleksi Terbaru, menu Katalog, tujuan WhatsApp, dan logout.
 * Semuanya mengikuti showroom yang terakhir dilihat di perangkat ini, bukan
 * akun. Di domain milik showroom selalu showroom itu. Bila belum ada
 * showroom yang dilihat: showroom tempat pembeli login
 * (session_showroom_slug), lalu showroom milik akun.
 *
 * Akun pembeli terikat per showroom: bila showroom yang dilihat bukan
 * showroom sesinya, halaman pembeli meminta login di showroom itu dulu
 * (core/roleGuard.js), jadi halaman pembeli selalu tampil untuk showroom sesi.
 */
export function buyerDesignContextPath(user) {
  const domainSlug = typeof window === "undefined"
    ? ""
    : String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__ ?? "").trim().toLowerCase();
  if (domainSlug) {
    return `/${domainSlug}`;
  }

  return publicContextPathFromRedirect(getLastViewedPublicContextPath()) || accountPath(user);
}

/** Slug showroom dari alamat di atas; "/af/{marketing}" tidak memuat slug showroom. */
export function buyerDesignShowroomSlug(user) {
  const path = buyerDesignContextPath(user);
  const [first = ""] = (path.startsWith("/af/") ? accountPath(user) : path).replace(/^\/+/, "").split("/");
  return first.toLowerCase();
}

function accountPath(user) {
  const slug = String(user?.session_showroom_slug || user?.home_showroom_slug || "").trim().toLowerCase();
  return slug ? `/${slug}` : "";
}
