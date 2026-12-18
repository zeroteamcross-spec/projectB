import { showToast } from "../ui/primitives/toast.js";

/**
 * "Tampilan pembeli" di halaman Katalog seller: halaman showroom
 * (carlynk.id/<slug>) dimuat di bingkai HP bernama ini. Di dalam bingkai itu
 * aplikasi tampil seperti pengunjung yang belum login dan boleh dijelajahi
 * (cari, buka detail mobil), tapi tidak mengirim apa pun: Booking, pesan,
 * WhatsApp, login, dan halaman akun pembeli hanya memunculkan catatan
 * pratinjau.
 *
 * Nama bingkai (window.name) dipakai karena tetap sama selama bingkai
 * berpindah halaman. Mode ini hanya membatasi, jadi tidak ada yang bisa
 * disalahgunakan dengan memasang nama yang sama.
 */
export const BUYER_PREVIEW_FRAME_NAME = "pb-buyer-showroom-preview";
export const BUYER_PREVIEW_NOTICE = "Ini hanya pratinjau. Booking, pesan, dan halaman akun pembeli tidak dibuka dari sini.";

/** Halaman yang boleh dibuka di dalam bingkai: halaman showroom dan detail mobilnya. */
export const BUYER_PREVIEW_ROUTE_NAMES = Object.freeze(["public.showroom.catalog", "public.showroom.car-detail"]);

const STYLE_ID = "pb-buyer-preview-frame-style";
let pathAllowed = () => true;
let installed = false;

export function isBuyerPreviewFrame() {
  try {
    return typeof window !== "undefined" && window.parent !== window && window.name === BUYER_PREVIEW_FRAME_NAME;
  } catch {
    return false;
  }
}

/** Diisi app.js dengan pencocok rute (lihat BUYER_PREVIEW_ROUTE_NAMES). */
export function setBuyerPreviewPathFilter(filter) {
  pathAllowed = typeof filter === "function" ? filter : () => true;
}

/** Boleh pindah ke `path`? Di luar bingkai selalu boleh. */
export function buyerPreviewAllowsPath(path) {
  if (!isBuyerPreviewFrame()) {
    return true;
  }
  try {
    return Boolean(pathAllowed(String(path ?? "")));
  } catch {
    return false;
  }
}

export function showBuyerPreviewNotice() {
  showToast(BUYER_PREVIEW_NOTICE, { type: "info", key: "buyer-preview-only" });
}

/**
 * Jaring pengaman di dalam bingkai: tautan ke luar (WhatsApp, telepon, tab
 * baru) dan window.open hanya memunculkan catatan; banner masuk-sebagai dan
 * tombol muat ulang versi baru disembunyikan.
 */
export function installBuyerPreviewFrameGuards() {
  if (installed || !isBuyerPreviewFrame()) {
    return;
  }
  installed = true;
  document.documentElement.dataset.pbBuyerPreviewFrame = "1";

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `html[data-pb-buyer-preview-frame="1"] #global_impersonation_banner,
      html[data-pb-buyer-preview-frame="1"] #global_release_update_button { display: none !important; }`;
    document.head.append(style);
  }

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || !opensOutside(link)) {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    showBuyerPreviewNotice();
  }, true);

  window.open = () => {
    showBuyerPreviewNotice();
    return null;
  };
}

/** Tautan yang keluar dari halaman ini: host lain, skema lain, atau tab baru. */
export function opensOutside(link) {
  const href = link.getAttribute("href") ?? "";
  if (!href || href.startsWith("#")) {
    return false;
  }
  if ((link.getAttribute("target") ?? "").toLowerCase() === "_blank") {
    return true;
  }
  try {
    const url = new URL(href, window.location.href);
    return !["http:", "https:"].includes(url.protocol) || url.origin !== window.location.origin;
  } catch {
    return true;
  }
}
