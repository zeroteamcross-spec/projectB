import { Button } from "../../../ui/primitives/button.js";
import { PhonePreviewFrame } from "../../../ui/composites/phonePreviewFrame.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { previewFrameSrc } from "../../public/services/carPreviewFrame.js";
import {
  SLIDER_LIVE_PREVIEW_DATA,
  SLIDER_LIVE_PREVIEW_PATH,
  SLIDER_LIVE_PREVIEW_READY,
  sliderPreviewShowroom,
} from "../services/sliderLivePreviewFrame.js";

/** Layar selebar ini cukup untuk form slider (46rem) dan bingkai HP berdampingan. */
export const SLIDER_PREVIEW_WIDE_QUERY = "(min-width: 1180px)";
/** Kelas tambahan latar jendela form slider (rootClassName openModal). */
export const SLIDER_PREVIEW_ROOT_CLASS = "slrsld-lp-root";
const STYLE_ID = "slrsld-live-preview-style";
const SEND_DELAY_MS = 120;

/**
 * Pratinjau di HP pembeli untuk form Tambah/Ubah slider, sama dengan
 * pratinjau form Tambah mobil (sellerCarLivePreview.js): bingkai HP berisi
 * Beranda pembeli yang asli, ditaruh di latar jendela form (#modal-root).
 * - Layar lebar: bingkai di samping form, selalu tampil.
 * - HP dan layar sempit: tombol "Lihat di HP pembeli" membukanya sepenuh
 *   layar; di HP tanpa bingkai, selebar layar HP itu sendiri.
 * Bingkainya baru dimuat saat terlihat, supaya di HP Beranda tidak ikut
 * dimuat diam-diam selama tombolnya belum ditekan.
 */
export function createSellerSliderLivePreview({ showroom = null } = {}) {
  ensureStyles();
  const previewShowroom = sliderPreviewShowroom(showroom);
  let slider = null;
  let frame = null;
  let ready = false;
  let timer = null;
  let lastSent = "";
  let destroyed = false;
  let opener = null;

  const dock = document.createElement("aside");
  dock.id = "slrsld_live_preview_dock";
  dock.className = "slrsld-lp-dock";
  dock.dataset.open = "false";
  dock.setAttribute("aria-label", "Pratinjau di HP pembeli");

  const topBar = document.createElement("div");
  topBar.className = "slrsld-lp-topbar";
  const topTitle = document.createElement("p");
  topTitle.className = "slrsld-lp-topbar__title";
  topTitle.textContent = "Pratinjau di HP pembeli";
  const close = Button({ label: "Tutup pratinjau", variant: "secondary", onClick: () => closeOverlay() });
  close.id = "slrsld_live_preview_close_button";
  topBar.append(topTitle, close);

  const caption = document.createElement("div");
  caption.className = "slrsld-lp-caption";
  const captionTitle = document.createElement("p");
  captionTitle.className = "slrsld-lp-caption__title";
  captionTitle.textContent = "Pratinjau di HP pembeli";
  const captionText = document.createElement("p");
  captionText.className = "slrsld-lp-caption__text";
  captionText.textContent = "Beranda showroom Anda dengan slider ini.";
  caption.append(captionTitle, captionText);

  const stage = document.createElement("div");
  stage.className = "slrsld-lp-stage";
  dock.append(topBar, caption, stage);
  dock.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dock.dataset.open === "true") {
      event.stopPropagation();
      closeOverlay();
    }
  });

  const wide = window.matchMedia?.(SLIDER_PREVIEW_WIDE_QUERY);
  const narrowPhone = window.matchMedia?.("(max-width: 520px)");

  const syncFill = () => {
    if (!frame) {
      return;
    }
    // HP: Beranda selebar layar HP ini sendiri, tanpa bingkai dan tanpa diperkecil.
    frame.element.dataset.fill = String(Boolean(narrowPhone?.matches));
    frame.fit();
  };

  const ensureFrame = () => {
    if (frame || destroyed) {
      return;
    }
    frame = PhonePreviewFrame({
      id: "slrsld_live_preview_phone",
      src: previewFrameSrc(SLIDER_LIVE_PREVIEW_PATH),
      title: "Pratinjau Beranda pembeli di HP",
      available: () => (wide?.matches
        ? { width: 440, height: stage.clientHeight }
        : { width: stage.clientWidth, height: stage.clientHeight }),
    });
    stage.append(frame.element);
    syncFill();
  };

  const onWideChange = () => {
    if (wide?.matches && dock.isConnected) {
      ensureFrame();
    }
    syncFill();
  };
  wide?.addEventListener?.("change", onWideChange);
  narrowPhone?.addEventListener?.("change", syncFill);

  const send = (force = false) => {
    if (!ready || destroyed || !frame) {
      return;
    }
    const message = { type: SLIDER_LIVE_PREVIEW_DATA, showroom: previewShowroom, slider };
    const key = JSON.stringify(message);
    if (!force && key === lastSent) {
      return;
    }
    lastSent = key;
    frame.post(message);
  };

  const onMessage = (event) => {
    if (!frame || event.origin !== window.location.origin || event.source !== frame.iframe.contentWindow) {
      return;
    }
    if (event.data?.type === SLIDER_LIVE_PREVIEW_READY) {
      ready = true;
      send(true);
    }
  };
  window.addEventListener("message", onMessage);

  function openOverlay() {
    opener = document.activeElement;
    ensureFrame();
    dock.dataset.open = "true";
    requestAnimationFrame(() => {
      frame?.fit();
      close.focus({ preventScroll: true });
    });
  }

  function closeOverlay() {
    dock.dataset.open = "false";
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  return {
    element: dock,
    /** Pasang di latar jendela form (#modal-root); di layar lebar bingkainya langsung dimuat. */
    mount(host) {
      if (!host || destroyed) {
        return;
      }
      if (dock.parentNode !== host) {
        host.append(dock);
      }
      if (wide?.matches) {
        ensureFrame();
      }
      requestAnimationFrame(() => frame?.fit());
    },
    /** Slider dari isian form saat ini (dikirim ke bingkai sebentar kemudian). */
    update(nextSlider) {
      slider = nextSlider ? { ...nextSlider } : null;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => send(), SEND_DELAY_MS);
    },
    /** Tombol untuk layar sempit; di layar lebar disembunyikan (bingkainya sudah tampil). */
    openButton() {
      const button = document.createElement("button");
      button.type = "button";
      button.id = "slrsld_live_preview_open_button";
      button.className = "slrsld-lp-open";
      button.append(createIcon("eye"), document.createTextNode("Lihat di HP pembeli"));
      button.addEventListener("click", () => openOverlay());
      return button;
    },
    open: openOverlay,
    close: closeOverlay,
    destroy() {
      destroyed = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      wide?.removeEventListener?.("change", onWideChange);
      narrowPhone?.removeEventListener?.("change", syncFill);
      frame?.destroy();
      frame = null;
      dock.remove();
    },
  };
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrsld-lp-dock { display: none; }
    .slrsld-lp-topbar {
      display: none; align-items: center; justify-content: space-between; gap: 12px;
      padding: 10px 14px; background: #fff; border-bottom: 1px solid var(--pb-border, #e5e7eb);
    }
    .slrsld-lp-topbar__title { margin: 0; font-size: 14px; font-weight: 800; color: #111827; }
    .slrsld-lp-caption { display: none; text-align: center; }
    .slrsld-lp-caption__title { margin: 0; font-size: 13px; font-weight: 800; color: #fff; }
    .slrsld-lp-caption__text { margin: 2px 0 0; font-size: 12px; color: rgba(255, 255, 255, 0.72); }
    .slrsld-lp-stage { flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }

    /* Tombol di kartu Pratinjau form (layar sempit). */
    .slrsld-lp-open {
      display: inline-flex; align-items: center; gap: 6px; min-height: 2rem; padding: 0.25rem 0.75rem;
      border: 1px solid var(--slrs-line, #e7dccd); border-radius: 999px; background: #fff;
      color: var(--slrs-ink, #1f2937); font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer;
    }
    .slrsld-lp-open:hover { filter: brightness(0.97); }
    .slrsld-lp-open:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrsld-lp-open > i { font-size: 0.75rem; color: var(--slrs-c, #1e81b0); }

    /* Layar sempit: dibuka sepenuh layar lewat tombol, ditutup lewat tombolnya. */
    .slrsld-lp-dock[data-open="true"] {
      display: flex; flex-direction: column;
      position: fixed; inset: 0; z-index: 10;
      background: rgba(15, 23, 42, 0.78);
    }
    .slrsld-lp-dock[data-open="true"] .slrsld-lp-topbar { display: flex; }
    .slrsld-lp-dock[data-open="true"] .slrsld-lp-stage { padding: 16px; }
    .slrsld-lp-dock .pb-phone-frame[data-fill="true"] {
      width: 100% !important; height: 100% !important; padding: 0; border-radius: 0 !important;
      background: #fff; box-shadow: none;
    }
    .slrsld-lp-dock .pb-phone-frame[data-fill="true"] .pb-phone-frame__screen {
      width: 100% !important; height: 100% !important; border-radius: 0 !important;
    }
    .slrsld-lp-dock .pb-phone-frame[data-fill="true"] .pb-phone-frame__iframe {
      width: 100% !important; height: 100% !important; transform: none !important;
    }
    .slrsld-lp-dock[data-open="true"] .pb-phone-frame[data-fill="true"] { flex: 1 1 auto; }
    .slrsld-lp-dock[data-open="true"]:has(.pb-phone-frame[data-fill="true"]) { background: #fff; }
    .slrsld-lp-dock[data-open="true"]:has(.pb-phone-frame[data-fill="true"]) .slrsld-lp-stage { padding: 0; }

    /* Layar lebar: bingkai berdampingan dengan form, selalu tampil; form setinggi bingkai. */
    @media ${SLIDER_PREVIEW_WIDE_QUERY} {
      #modal-root.${SLIDER_PREVIEW_ROOT_CLASS} {
        grid-template-columns: minmax(0, 46rem) auto; grid-auto-flow: column;
        justify-content: center; column-gap: 20px;
      }
      #modal-root.${SLIDER_PREVIEW_ROOT_CLASS} > div:first-child {
        width: 100% !important; min-width: 0 !important; justify-self: stretch;
        height: calc(100vh - 2rem); max-height: calc(100vh - 2rem) !important;
      }
      .slrsld-lp-dock, .slrsld-lp-dock[data-open="true"] {
        display: flex; flex-direction: column; align-items: center; gap: 12px;
        position: static; inset: auto; background: transparent;
        width: max-content; height: calc(100vh - 2rem);
      }
      .slrsld-lp-dock .slrsld-lp-stage { width: auto; }
      .slrsld-lp-dock .slrsld-lp-topbar, .slrsld-lp-dock[data-open="true"] .slrsld-lp-topbar { display: none; }
      .slrsld-lp-dock .slrsld-lp-caption { display: block; }
      .slrsld-lp-dock[data-open="true"] .slrsld-lp-stage { padding: 0; }
      .slrsld-lp-open { display: none !important; }
    }
  `;
  document.head.append(style);
}
