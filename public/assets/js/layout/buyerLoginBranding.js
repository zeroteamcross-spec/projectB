import { DEFAULT_SHOWROOM_HEADER_COLOR, headerColorGradient, headerColorText, normalizeHeaderColor } from "../theme/showroomHeaderColor.js";
import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "../utils/lastViewedPublicContext.js";
import { fetchShowroomByContextPath } from "../utils/publicContextShowroom.js";
import { desktopRules } from "./mobileFrame.js";

const BUYER_LOGIN_PATH = "/google-login/buyer";
const STYLE_ID = "buyer_login_header_style";

// Hasil per alamat showroom: { loading, valid, slug, logoUrl, headerColor }.
const results = new Map();
// Yang menunggu hasilnya per alamat showroom (header shell dan halaman login).
const waiting = new Map();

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

  return originFromQueryOrLastViewed();
}

function originFromQueryOrLastViewed() {
  const from = new URLSearchParams(window.location.search).get("from");
  return publicContextPathFromRedirect(from)
    || publicContextPathFromRedirect(getLastViewedPublicContextPath());
}

/**
 * Isian showroom asal untuk permintaan login pembeli: { showroom_slug } atau
 * {} bila tidak ada. Server menolak pembeli tanpa showroom yang dibuka bila
 * akunnya belum punya showroom (app/Modules/Auth/Support/BuyerOriginShowroom.php),
 * jadi data showroomnya ditunggu dulu bila masih dimuat: login yang ditekan
 * cepat tidak boleh berangkat tanpa showroom.
 *
 * Sumbernya: domain milik showroom; lalu alamat halaman login
 * (buyerLoginContextPath); di halaman login lain (/login/buyer, /auth)
 * ?from= lalu showroom yang terakhir dibuka di perangkat ini.
 */
export async function buyerLoginShowroomField(currentPath) {
  const domainSlug = typeof window === "undefined"
    ? ""
    : String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__ ?? "").trim().toLowerCase();
  if (domainSlug) {
    return { showroom_slug: domainSlug };
  }

  const contextPath = buyerLoginContextPath(currentPath) || originFromQueryOrLastViewed();
  if (!contextPath) {
    return {};
  }
  await new Promise((resolve) => {
    if (!loadShowroom(contextPath, resolve)) {
      resolve();
    }
  });
  const result = results.get(contextPath);
  return result?.valid && result.slug ? { showroom_slug: result.slug } : {};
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

/**
 * Merek showroom asal untuk halaman login (modules/auth): null bila tidak
 * ada showroom asal atau showroomnya tidak ditemukan, { loading: true } selama
 * diambil, selain itu { name, logoUrl, headerColor }.
 */
export function buyerLoginBrand(currentPath) {
  const contextPath = buyerLoginContextPath(currentPath);
  if (!contextPath) {
    return null;
  }
  const result = results.get(contextPath);
  if (!result || result.loading) {
    return { loading: true };
  }
  return result.valid ? { name: result.name, logoUrl: result.logoUrl, headerColor: result.headerColor } : null;
}

/** Nama showroom asal, untuk header showroom yang belum punya logo. */
export function buyerLoginShowroomName(currentPath) {
  return results.get(buyerLoginContextPath(currentPath))?.name ?? "";
}

/**
 * Header halaman login disamakan dengan header katalog showroom asal (lihat
 * .byrm-header di buyerMobileHome.js): warna, tinggi, ukuran logo, dan bentuk
 * tombol Masuk. Logo showroom dibuat untuk latar itu (sering putih polos),
 * jadi tidak terlihat di header putih.
 *
 * @param {?{logoUrl: string, name: string, headerColor: string}} activeShowroom showroom yang
 *   logo atau namanya sedang tampil di header, untuk halaman showroom selain login.
 * @returns {boolean} true bila header memakai gaya katalog showroom.
 */
export function applyBuyerLoginHeader(header, currentPath, activeShowroom = null) {
  const result = activeShowroom ?? results.get(buyerLoginContextPath(currentPath));
  if (!result?.logoUrl && !result?.name) {
    header.removeAttribute("data-buyer-login-header");
    return false;
  }

  ensureHeaderStyles();
  const color = normalizeHeaderColor(result.headerColor) || DEFAULT_SHOWROOM_HEADER_COLOR;
  header.style.setProperty("--blh-bg", headerColorGradient(color));
  header.style.setProperty("--blh-fg", headerColorText(color));
  header.setAttribute("data-buyer-login-header", "");
  return true;
}

function ensureHeaderStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    header[data-buyer-login-header] {
      border-bottom: 0;
      background: var(--blh-bg);
      box-shadow: none;
      color: var(--blh-fg);
    }
    header[data-buyer-login-header] > div:first-child {
      flex-wrap: nowrap;
      max-width: none;
      height: 65px;
      padding: 0 23px;
    }
    header[data-buyer-login-header] img {
      max-width: 100%;
      height: 26px;
      object-position: left center;
    }
    header[data-buyer-login-header] strong {
      background: none;
      color: var(--blh-fg);
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      -webkit-text-fill-color: currentColor;
    }
    header[data-buyer-login-header] strong + span { display: none; }
    header[data-buyer-login-header] .pb-showroom-mark {
      display: inline-flex;
      flex-shrink: 0;
      color: var(--blh-fg);
      font-size: 27px;
      line-height: 1;
    }
    header[data-buyer-login-header] a[aria-label="Akun"] {
      height: 30px;
      padding: 0 16px;
      border: 1px solid color-mix(in srgb, var(--blh-fg) 70%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--blh-fg) 12%, transparent);
      box-shadow: none;
      color: var(--blh-fg);
      font-size: 12px;
      font-weight: 700;
    }
    ${desktopRules("(min-width: 768px)", `
      header[data-buyer-login-header] > div:first-child {
        height: 76px;
        padding: 0 max(32px, calc((100% - 1200px) / 2));
      }
      header[data-buyer-login-header] img { height: 36px; }
      header[data-buyer-login-header] a[aria-label="Akun"] {
        height: 36px;
        padding: 0 20px;
        font-size: 13px;
      }
    `)}
  `;
  document.head.append(style);
}

/** Katalog showroom asal, hanya bila showroom-nya memang ada. */
export function buyerLoginCatalogPath(currentPath) {
  const contextPath = buyerLoginContextPath(currentPath);
  return results.get(contextPath)?.valid ? contextPath : "";
}

/**
 * Slug showroom asal untuk disimpan ke akun saat login, sama dengan showroom
 * yang tampil di header. Kosong bila tidak ada atau belum selesai dimuat.
 */
export function buyerLoginShowroomSlug(currentPath) {
  const result = results.get(buyerLoginContextPath(currentPath));
  return result?.valid ? result.slug : "";
}

/**
 * Ambil logonya sekali per showroom. onReady dipanggil saat hasilnya datang,
 * untuk setiap pemanggil yang meminta selama masih diambil; yang meminta
 * sesudahnya langsung membaca hasilnya (tidak dipanggil lagi).
 */
export function loadBuyerLoginLogo(currentPath, onReady) {
  const contextPath = buyerLoginContextPath(currentPath);
  if (contextPath) {
    loadShowroom(contextPath, onReady);
  }
}

/** true bila onReady masih akan dipanggil; false bila hasilnya sudah ada. */
function loadShowroom(contextPath, onReady) {
  const known = results.get(contextPath);
  if (known && !known.loading) {
    return false;
  }
  if (typeof onReady === "function") {
    if (!waiting.has(contextPath)) {
      waiting.set(contextPath, new Set());
    }
    waiting.get(contextPath).add(onReady);
  }
  if (known) {
    return true;
  }

  results.set(contextPath, { loading: true, valid: false, logoUrl: "" });
  fetchShowroomByContextPath(contextPath)
    .catch(() => null)
    .then((showroom) => {
      results.set(contextPath, {
        loading: false,
        valid: Boolean(showroom),
        slug: String(showroom?.slug ?? "").trim(),
        name: String(showroom?.name ?? "").trim(),
        logoUrl: String(showroom?.header_logo_url ?? "").trim(),
        headerColor: String(showroom?.header_color ?? "").trim(),
      });
      const callbacks = [...(waiting.get(contextPath) ?? [])];
      waiting.delete(contextPath);
      callbacks.forEach((callback) => callback());
    });
  return true;
}
