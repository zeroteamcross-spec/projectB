import { affiliatesResource } from "../resources/affiliatesResource.js";
import { showroomsResource } from "../resources/showroomsResource.js";
import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "../utils/lastViewedPublicContext.js";

const BUYER_LOGIN_PATH = "/google-login/buyer";

// Hasil per alamat showroom: { loading, valid, logoUrl }.
const results = new Map();

/**
 * Alamat katalog showroom asal pengunjung di halaman login pembeli. Di
 * "/{showroom}/login" slug-nya ada di URL. Di /google-login/buyer tidak ada,
 * jadi sumbernya sama dengan tombol "Kembali ke Katalog" (lihat
 * modules/auth/routes.js): ?from= dulu, lalu showroom yang terakhir dibuka.
 * Kosong di halaman lain atau bila belum ada showroom.
 */
export function buyerLoginContextPath(currentPath) {
  const path = String(currentPath ?? "").split(/[?#]/, 1)[0].replace(/\/+$/, "");
  if (/^\/[^/]+\/login$/.test(path)) {
    return publicContextPathFromRedirect(path);
  }
  if (path !== BUYER_LOGIN_PATH) {
    return "";
  }

  const from = new URLSearchParams(window.location.search).get("from");
  return publicContextPathFromRedirect(from)
    || publicContextPathFromRedirect(getLastViewedPublicContextPath());
}

/** Logo showroom sedang diambil: header menahan logo supaya tidak berkedip. */
export function isBuyerLoginLogoLoading(currentPath) {
  const contextPath = buyerLoginContextPath(currentPath);
  return Boolean(contextPath) && (results.get(contextPath)?.loading ?? true);
}

/** Logo header showroom asal; kosong berarti memakai logo bawaan. */
export function buyerLoginLogoUrl(currentPath) {
  return results.get(buyerLoginContextPath(currentPath))?.logoUrl ?? "";
}

/** Katalog showroom asal, hanya bila showroom-nya memang ada. */
export function buyerLoginCatalogPath(currentPath) {
  const contextPath = buyerLoginContextPath(currentPath);
  return results.get(contextPath)?.valid ? contextPath : "";
}

/** Ambil logonya sekali per showroom, lalu panggil onReady. */
export function loadBuyerLoginLogo(currentPath, onReady) {
  const contextPath = buyerLoginContextPath(currentPath);
  if (!contextPath || results.has(contextPath)) {
    return;
  }

  results.set(contextPath, { loading: true, valid: false, logoUrl: "" });
  fetchShowroom(contextPath)
    .catch(() => null)
    .then((showroom) => {
      results.set(contextPath, {
        loading: false,
        valid: Boolean(showroom),
        logoUrl: String(showroom?.header_logo_url ?? "").trim(),
      });
      onReady();
    });
}

/** "/{showroom}", "/{showroom}/{marketing}", atau "/af/{marketing}". */
async function fetchShowroom(contextPath) {
  const [first, second] = contextPath.replace(/^\/+/, "").split("/").map(decodeURIComponent);
  const result = first === "af"
    ? await affiliatesResource.validateReferralCode(second)
    : await showroomsResource.validateSlug(first);
  return result?.is_valid ? result.showroom : null;
}
