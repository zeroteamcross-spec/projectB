import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "./lastViewedPublicContext.js";

/**
 * Alamat showroom yang menentukan TAMPILAN halaman buyer (logo, nama, warna,
 * judul dan ikon tab). Desain mengikuti showroom, bukan akun: domain
 * showroom, lalu showroom yang terakhir dibuka di perangkat ini. Showroom
 * milik akun hanya cadangan bila keduanya tidak ada.
 *
 * Khusus tampilan. Koleksi Terbaru, menu Katalog, tujuan WhatsApp, dan
 * logout punya aturannya sendiri.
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
  const slug = String(user?.home_showroom_slug ?? "").trim().toLowerCase();
  return slug ? `/${slug}` : "";
}
