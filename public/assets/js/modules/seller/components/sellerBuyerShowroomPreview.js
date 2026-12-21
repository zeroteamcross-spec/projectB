import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { appStore } from "../../../state/store.js";
import { PhonePreviewFrame } from "../../../ui/composites/phonePreviewFrame.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { BUYER_PREVIEW_FRAME_NAME, receiveBuyerPreviewNotices } from "../../../core/buyerPreviewFrame.js";

export const BUYER_SHOWROOM_PREVIEW_MODAL_KEY = "seller-cars-buyer-preview-modal";
const STYLE_ID = "slrcat-buyer-preview-style";
const FRAME_TITLE = "Tampilan halaman showroom di HP pembeli";

/**
 * Alamat halaman showroom di dalam bingkai: alamat halaman seller ini sendiri
 * (showroom.carlynk.id), bukan carlynk.id. Dengan alamat yang sama, bingkai
 * memakai ulang file aplikasi, huruf, dan data tetap (daftar kota, banner)
 * yang sudah diunduh halaman seller, tidak mengunduhnya lagi. Isinya sama
 * dengan carlynk.id/<slug>; penjaga alamat membiarkan halaman showroom tetap
 * di sini hanya di dalam bingkai ini (domainRouteGuard).
 */
export function buyerShowroomPreviewUrl(slug, {
  protocol = typeof window === "undefined" ? "https:" : window.location.protocol,
  host = typeof window === "undefined" ? "" : window.location.host,
} = {}) {
  const value = String(slug ?? "").trim();
  return value && host ? `${protocol}//${host}/${encodeURIComponent(value)}` : "";
}

/**
 * Tampilan pembeli di halaman Katalog seller: halaman showroom seperti yang
 * dilihat pembeli di HP, di dalam bingkai HP.
 * - Halaman cukup lebar: di sisi kanan daftar mobil, selalu terlihat.
 * - Halaman sempit dan HP: tombol "Lihat tampilan pembeli" membukanya di
 *   jendela sepenuh layar, ditutup lewat tombol Tutup.
 * Isi bingkai boleh dijelajahi; Booking, pesan, WhatsApp dan halaman akun
 * pembeli hanya memunculkan catatan pratinjau (core/buyerPreviewFrame.js),
 * sebagai toast halaman ini, bukan di layar HP bingkainya.
 */
export function createSellerBuyerShowroomPreview() {
  ensureStyles();
  let src = "";
  let dockFrame = null;
  let modalFrame = null;
  let destroyed = false;
  const stopNotices = receiveBuyerPreviewNotices(() => originOf(src));

  const dock = document.createElement("aside");
  dock.id = "slrc_buyer_preview_dock";
  dock.className = "slrcat-bp";
  dock.setAttribute("aria-label", "Tampilan pembeli");

  const caption = document.createElement("div");
  caption.className = "slrcat-bp-caption";
  const copy = document.createElement("div");
  copy.className = "slrcat-bp-copy";
  const title = document.createElement("p");
  title.className = "slrcat-bp-title";
  title.textContent = "Tampilan pembeli";
  const text = document.createElement("p");
  text.className = "slrcat-bp-text";
  text.textContent = "Halaman showroom Anda di HP pembeli.";
  copy.append(title, text);
  const reloadButton = document.createElement("button");
  reloadButton.type = "button";
  reloadButton.id = "slrc_buyer_preview_reload_button";
  reloadButton.className = "slrcat-bp-reload";
  reloadButton.title = "Muat ulang tampilan pembeli";
  reloadButton.textContent = "Muat ulang";
  reloadButton.addEventListener("click", () => reload());
  caption.append(copy, reloadButton);

  const stage = document.createElement("div");
  stage.className = "slrcat-bp-stage";
  const empty = document.createElement("p");
  empty.id = "slrc_buyer_preview_empty";
  empty.className = "slrcat-bp-empty";
  empty.textContent = "Memuat tampilan pembeli...";
  stage.append(empty);
  dock.append(caption, stage);

  const bar = document.createElement("div");
  bar.id = "slrc_buyer_preview_bar";
  bar.className = "slrcat-bp-bar";
  const open = document.createElement("button");
  open.type = "button";
  open.id = "slrc_buyer_preview_open_button";
  open.className = "slrcat-bp-open";
  open.append(createIcon("eye", { className: "h-4 w-4" }), document.createTextNode("Lihat tampilan pembeli"));
  open.addEventListener("click", () => openOverlay());
  open.disabled = true;
  bar.append(open);

  const frameFor = (id, available) => PhonePreviewFrame({
    id,
    src,
    name: BUYER_PREVIEW_FRAME_NAME,
    title: FRAME_TITLE,
    available,
  });

  /**
   * Showroom yang sama dengan yang dipakai halaman Katalog (/showrooms/me).
   * null = belum dimuat.
   */
  function setShowroom(showroom) {
    if (destroyed || !showroom) {
      return;
    }
    const next = buyerShowroomPreviewUrl(showroom.slug);
    if (next === src) {
      return;
    }
    src = next;
    open.disabled = !src;
    if (!src) {
      empty.textContent = "Tampilan pembeli muncul setelah showroom punya alamat.";
      stage.replaceChildren(empty);
      dockFrame?.destroy();
      dockFrame = null;
      return;
    }
    if (dockFrame) {
      dockFrame.reload(src);
    } else {
      ensureDockFrame();
    }
  }

  // Bingkai samping baru dimuat saat benar-benar terlihat (halaman cukup
  // lebar), supaya di HP halaman pembeli tidak ikut dimuat diam-diam.
  const visibility = typeof ResizeObserver === "function" ? new ResizeObserver(() => ensureDockFrame()) : null;
  visibility?.observe(dock);

  function ensureDockFrame() {
    if (dockFrame || !src || destroyed || dock.getClientRects().length === 0) {
      return;
    }
    dockFrame = frameFor("slrc_buyer_preview_phone", () => ({
      width: 420,
      height: Math.max(420, stage.clientHeight),
    }));
    stage.replaceChildren(dockFrame.element);
  }

  function openOverlay() {
    if (!src || destroyed) {
      return;
    }
    const body = document.createElement("div");
    body.id = "slrc_buyer_preview_modal_stage";
    body.className = "slrcat-bp-modal-stage";
    modalFrame?.destroy();
    modalFrame = frameFor("slrc_buyer_preview_modal_phone", () => ({
      width: body.clientWidth,
      height: body.clientHeight,
    }));
    // HP: halaman pembeli selebar layar HP ini sendiri, tanpa bingkai.
    modalFrame.element.dataset.fill = String(window.matchMedia?.("(max-width: 520px)").matches ?? false);
    body.append(modalFrame.element);

    const close = Button({ label: "Tutup", variant: "secondary", onClick: () => closeOverlay() });
    close.id = "slrc_buyer_preview_close_button";
    openModal(body, {
      key: BUYER_SHOWROOM_PREVIEW_MODAL_KEY,
      title: "Tampilan pembeli",
      description: "Halaman showroom Anda di HP pembeli. Booking dan pesan tidak dikirim dari sini.",
      rootClassName: "p-0 sm:p-4",
      panelClassName: "h-screen max-h-screen rounded-none sm:h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-2rem)] sm:rounded-[1.5rem]",
      bodyClassName: "min-h-0 flex-1 overflow-hidden p-0 sm:p-4",
      headerActions: close,
      footer: null,
      onClose: () => releaseModalFrame(),
    });
    requestAnimationFrame(() => modalFrame?.fit());
  }

  function releaseModalFrame() {
    modalFrame?.destroy();
    modalFrame = null;
  }

  function closeOverlay() {
    if (appStore.get("ui.modal", null)?.key === BUYER_SHOWROOM_PREVIEW_MODAL_KEY) {
      closeModal({ notify: false });
    }
    releaseModalFrame();
  }

  /** Tampilkan lagi halaman showroom terbaru (mis. sesudah mobil disimpan). */
  function reload() {
    if (!src || destroyed) {
      return;
    }
    dockFrame?.reload(src);
    modalFrame?.reload(src);
  }

  return {
    element: dock,
    bar,
    setShowroom,
    reload,
    destroy() {
      destroyed = true;
      stopNotices();
      visibility?.disconnect();
      closeOverlay();
      dockFrame?.destroy();
      dockFrame = null;
      dock.remove();
      bar.remove();
    },
  };
}

function originOf(url) {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrcat-split { display: grid; gap: 1rem; min-width: 0; align-items: start; }
    /* Kolom kiri berjarak sama dengan halaman seller lain (.slrs). */
    .slrcat-main { display: grid; align-content: start; gap: 1rem; min-width: 0; }
    @media (min-width: 768px) { .slrcat-main { gap: 1.25rem; } }
    .slrcat-bp { display: none; }
    .slrcat-bp-bar { display: grid; }
    .slrcat-bp-open {
      display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
      min-height: 2.75rem; padding: 0 1.25rem; border-radius: 9999px;
      border: 1px solid var(--slrs-line, #e7dccd); background: #fff;
      font-size: 0.875rem; font-weight: 700; color: #111827;
    }
    .slrcat-bp-open:hover { filter: brightness(0.97); }
    .slrcat-bp-open:disabled { opacity: 0.55; cursor: default; }
    .slrcat-bp-open svg, .slrcat-bp-open i { color: var(--pb-primary, #b91c1c); }
    @media (min-width: 640px) { .slrcat-bp-bar { justify-items: start; } }
    .slrcat-bp-caption { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; width: 100%; }
    .slrcat-bp-title { margin: 0; font-size: 0.875rem; font-weight: 800; color: #111827; }
    .slrcat-bp-text { margin: 0.125rem 0 0; font-size: 0.75rem; color: var(--slrs-muted, #6f665e); }
    .slrcat-bp-reload {
      flex: 0 0 auto; padding: 0.375rem 0.75rem; border-radius: 9999px;
      border: 1px solid var(--slrs-line, #e7dccd); background: #fff;
      font-size: 0.75rem; font-weight: 700; color: #374151;
    }
    .slrcat-bp-reload:hover { filter: brightness(0.96); }
    .slrcat-bp-stage { display: flex; justify-content: center; align-items: flex-start; width: 100%; min-height: 0; }
    .slrcat-bp-empty { margin: 2rem 0; font-size: 0.8125rem; color: var(--slrs-muted, #6f665e); text-align: center; }
    .slrcat-bp-modal-stage { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
    .slrcat-bp-modal-stage .pb-phone-frame[data-fill="true"] {
      width: 100% !important; height: 100% !important; padding: 0; border-radius: 0 !important; background: #fff; box-shadow: none;
    }
    .slrcat-bp-modal-stage .pb-phone-frame[data-fill="true"] .pb-phone-frame__screen { width: 100% !important; height: 100% !important; border-radius: 0 !important; }
    .slrcat-bp-modal-stage .pb-phone-frame[data-fill="true"] .pb-phone-frame__iframe { width: 100% !important; height: 100% !important; transform: none !important; }

    /* Halaman cukup lebar: daftar mobil di kiri, tampilan pembeli di kanan. */
    @container slrs (min-width: 920px) {
      .slrcat-split { grid-template-columns: minmax(0, 1fr) auto; gap: 1.25rem; }
      .slrcat-bp {
        display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
        position: sticky; top: calc(var(--pb-app-header-h, 64px) + 1rem);
        width: max-content; max-width: 420px;
        height: calc(100vh - var(--pb-app-header-h, 64px) - 3.5rem);
      }
      .slrcat-bp .slrcat-bp-stage { flex: 1 1 auto; }
      .slrcat-bp-bar { display: none; }
    }
  `;
  document.head.append(style);
}
