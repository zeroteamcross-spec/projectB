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

/** Pesan antara bingkai dan halaman Katalog seller, lihat showBuyerPreviewNotice(). */
export const BUYER_PREVIEW_NOTICE_MESSAGE = "pb-buyer-preview-notice";
export const BUYER_PREVIEW_NOTICE_ACK = "pb-buyer-preview-notice-ack";
/** Selama ini ditunggu balasan halaman seller sebelum catatan tampil di bingkai. */
const NOTICE_ACK_TIMEOUT_MS = 600;

const STYLE_ID = "pb-buyer-preview-frame-style";
let pathAllowed = () => true;
let installed = false;
let noticeSeq = 0;
let ackListening = false;
const pendingNotices = new Map();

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

/**
 * Catatan pratinjau. Di dalam bingkai, catatannya tampil sebagai toast
 * halaman Katalog seller (di luar bingkai HP), bukan di layar HP-nya:
 * bingkai mengirim pesan ke halaman seller, yang memunculkan toast dan
 * membalas. Tanpa balasan (mis. halaman seller versi lama yang masih
 * terbuka), catatan tampil di bingkai seperti dulu supaya tidak hilang.
 * Pesannya hanya berisi jenis dan nomor urut, bukan teks.
 */
export function showBuyerPreviewNotice() {
  if (!isBuyerPreviewFrame()) {
    showLocalBuyerPreviewNotice();
    return;
  }
  listenForNoticeAck();
  const id = `${Date.now()}-${++noticeSeq}`;
  pendingNotices.set(id, window.setTimeout(() => {
    pendingNotices.delete(id);
    showLocalBuyerPreviewNotice();
  }, NOTICE_ACK_TIMEOUT_MS));
  try {
    window.parent.postMessage({ type: BUYER_PREVIEW_NOTICE_MESSAGE, id }, "*");
  } catch {
    window.clearTimeout(pendingNotices.get(id));
    pendingNotices.delete(id);
    showLocalBuyerPreviewNotice();
  }
}

function showLocalBuyerPreviewNotice() {
  showToast(BUYER_PREVIEW_NOTICE, { type: "info", key: "buyer-preview-only" });
}

function listenForNoticeAck() {
  if (ackListening) {
    return;
  }
  ackListening = true;
  window.addEventListener("message", (event) => {
    const data = event.data;
    if (event.source !== window.parent || data?.type !== BUYER_PREVIEW_NOTICE_ACK || !pendingNotices.has(data.id)) {
      return;
    }
    window.clearTimeout(pendingNotices.get(data.id));
    pendingNotices.delete(data.id);
  });
}

/**
 * Untuk halaman Katalog seller: pasang penerima catatan dari bingkai
 * pratinjaunya. Hanya pesan dari bingkai bernama BUYER_PREVIEW_FRAME_NAME
 * di halaman ini dan dari alamat `origin`() yang diterima; teks toast-nya
 * selalu BUYER_PREVIEW_NOTICE milik halaman ini sendiri.
 *
 * @param {() => string} origin asal (origin) halaman yang dimuat bingkai.
 * @returns {() => void} pelepas penerima.
 */
export function receiveBuyerPreviewNotices(origin) {
  const onMessage = (event) => {
    const data = event.data;
    if (data?.type !== BUYER_PREVIEW_NOTICE_MESSAGE || !event.source || event.origin !== origin()) {
      return;
    }
    const frames = document.querySelectorAll(`iframe[name="${BUYER_PREVIEW_FRAME_NAME}"]`);
    if (![...frames].some((frame) => frame.contentWindow === event.source)) {
      return;
    }
    showLocalBuyerPreviewNotice();
    event.source.postMessage({ type: BUYER_PREVIEW_NOTICE_ACK, id: data.id }, event.origin);
  };
  window.addEventListener("message", onMessage);
  return () => window.removeEventListener("message", onMessage);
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
