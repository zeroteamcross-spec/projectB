import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "./lastViewedPublicContext.js";

/**
 * Akun pembeli terikat per showroom (keputusan 2026-12-18, lihat
 * app/Modules/Auth/Support/BuyerSessionShowroom.php). Satu email tetap satu
 * akun, tetapi setiap login pembeli hanya berlaku di showroom tempat ia
 * login: server mengirimnya sebagai user.session_showroom_slug. Di showroom
 * lain pembeli tampil sebagai tamu dan wajib login ulang di sana
 * (authStore.scopeToShowroom()).
 */
export function buyerSessionShowroomSlug(user) {
  if (user?.role !== "buyer") {
    return "";
  }

  return String(user?.session_showroom_slug ?? "").trim().toLowerCase();
}

// Halaman login pembeli tanpa slug showroom di alamatnya.
const BUYER_LOGIN_PATHS = new Set(["/login/buyer", "/google-login/buyer", "/auth"]);

/**
 * Showroom pemilik halaman yang akan dibuka, atau kosong bila halaman itu
 * bukan milik satu showroom:
 * - katalog, detail mobil, pemesanan, dan login showroom ("/{showroom}/..."),
 *   juga tautan marketing ("/{showroom}/{marketing}/...");
 * - semua halaman publik di domain milik showroom;
 * - halaman login pembeli umum: showroom yang akan dicatat saat login, yaitu
 *   ?from= lalu showroom yang terakhir dibuka (sama dengan
 *   layout/buyerLoginBranding.js).
 */
export function pageShowroomSlug({ route = null, params = {}, path = "", query = {} } = {}) {
  const name = String(route?.name ?? "");
  const domainSlug = customDomainShowroomSlug();

  if (BUYER_LOGIN_PATHS.has(String(path ?? ""))) {
    return domainSlug || showroomSlugOfContextPath(
      publicContextPathFromRedirect(query?.from) || publicContextPathFromRedirect(getLastViewedPublicContextPath())
    );
  }

  if (!name.startsWith("public.")) {
    return "";
  }

  if (domainSlug) {
    return domainSlug;
  }

  if (name.startsWith("public.showroom.") || name.startsWith("public.affiliate.")) {
    return String(params?.slug ?? "").trim().toLowerCase();
  }

  return "";
}

/** "/{showroom}" atau "/{showroom}/{marketing}"; "/af/{marketing}" tidak memuat slug showroom. */
export function showroomSlugOfContextPath(contextPath) {
  const path = String(contextPath ?? "");
  if (!path || path.startsWith("/af/")) {
    return "";
  }

  return (path.replace(/^\/+/, "").split("/")[0] ?? "").toLowerCase();
}

function customDomainShowroomSlug() {
  return typeof window === "undefined"
    ? ""
    : String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__ ?? "").trim().toLowerCase();
}
