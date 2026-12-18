import { Button } from "../../../ui/primitives/button.js";
import { PhonePreviewFrame } from "../../../ui/composites/phonePreviewFrame.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { CAR_BODY_TYPE_OTHER, normalizeCarBodyType } from "../../../core/carBodyTypes.js";
import { loadSellerCarPreview } from "../../public/services/carPreviewService.js";
import {
  LIVE_PREVIEW_DATA,
  LIVE_PREVIEW_PATH,
  LIVE_PREVIEW_READY,
  loadPreviewShowroomColor,
  previewFrameSrc,
} from "../../public/services/carPreviewFrame.js";

/**
 * Layar selebar ini cukup untuk formulir (minimal sekitar 720px) dan bingkai
 * HP berdampingan; formulirnya menyempit dari 900px bila perlu.
 */
export const LIVE_PREVIEW_WIDE_QUERY = "(min-width: 1180px)";
/** Kelas tambahan latar jendela formulir mobil (rootClassName openModal). */
export const LIVE_PREVIEW_ROOT_CLASS = "slrc-lp-root";
const STYLE_ID = "slrc-live-preview-style";
const SEND_DELAY_MS = 120;

/**
 * Jenis mobil (SUV/MPV/...) seperti yang dihitung server dari Master Merek
 * (CarBodyTypeService::typeFor): cocok nama merek + model tanpa membedakan
 * huruf besar-kecil; tidak ketemu atau tanpa jenis = "lainnya".
 */
export function bodyTypeFor(brands, brandName, modelName) {
  const key = (value) => String(value ?? "").trim().toLowerCase();
  const wanted = `${key(brandName)}|${key(modelName)}`;
  // Seperti peta di server: nama ganda -> entri terakhir yang berlaku.
  let found = CAR_BODY_TYPE_OTHER;
  for (const brand of Array.isArray(brands) ? brands : []) {
    for (const model of Array.isArray(brand?.models) ? brand.models : []) {
      const type = normalizeCarBodyType(model?.body_type);
      if (type && `${key(brand?.name)}|${key(model?.name)}` === wanted) {
        found = type;
      }
    }
  }
  return found;
}

/**
 * Mobil untuk pratinjau: data tersimpan (mobil yang diedit) ditimpa isian
 * formulir saat ini. Isian formulir memakai nama kolom yang sama dengan data
 * mobil (lihat normalizeCarPayload di sellerCarForm.js).
 */
export function sellerCarPreviewCar({ base = {}, draft = null, brandOptions = [] } = {}) {
  const car = { ...(base ?? {}), ...(draft ?? {}) };
  car.body_type = bodyTypeFor(brandOptions, car.brand_name, car.model_name);
  return car;
}

/**
 * Pratinjau langsung di formulir Tambah/Edit mobil. Bingkai HP-nya ditaruh di
 * latar jendela formulir (bukan di isi jendela, yang diganti setiap pindah
 * langkah), jadi halaman di dalam bingkai tidak dimuat ulang selama formulir
 * terbuka.
 * - Layar lebar: bingkai di samping formulir, selalu tampil.
 * - HP dan layar sempit: tombol "Lihat pratinjau" membukanya sepenuh layar;
 *   di HP tanpa bingkai, selebar layar HP itu sendiri.
 */
export function createSellerCarLivePreview({ car = null, showroomId = null, brandOptions = [] } = {}) {
  ensureStyles();
  let base = car ? { ...car } : { showroom_id: showroomId, listing_status: "draft", stock: 1 };
  let draft = null;
  let images = [];
  let inspection = null;
  let headerColor = null;
  let ready = false;
  let timer = null;
  let lastSent = "";
  let destroyed = false;

  const dock = document.createElement("aside");
  dock.id = "slrc_car_live_preview_dock";
  dock.className = "slrc-lp-dock";
  dock.dataset.open = "false";
  dock.setAttribute("aria-label", "Pratinjau di HP pembeli");

  const topBar = document.createElement("div");
  topBar.className = "slrc-lp-topbar";
  const topTitle = document.createElement("p");
  topTitle.className = "slrc-lp-topbar__title";
  topTitle.textContent = "Pratinjau di HP pembeli";
  const close = Button({ label: "Tutup pratinjau", variant: "secondary", onClick: () => closeOverlay() });
  close.id = "slrc_car_live_preview_close_button";
  topBar.append(topTitle, close);

  const caption = document.createElement("div");
  caption.className = "slrc-lp-caption";
  const captionTitle = document.createElement("p");
  captionTitle.className = "slrc-lp-caption__title";
  captionTitle.textContent = "Pratinjau di HP pembeli";
  const captionText = document.createElement("p");
  captionText.className = "slrc-lp-caption__text";
  captionText.textContent = "Berubah otomatis saat Anda mengisi formulir.";
  caption.append(captionTitle, captionText);

  const stage = document.createElement("div");
  stage.className = "slrc-lp-stage";
  const wide = window.matchMedia?.(LIVE_PREVIEW_WIDE_QUERY);
  const frame = PhonePreviewFrame({
    id: "slrc_car_live_preview_phone",
    src: previewFrameSrc(LIVE_PREVIEW_PATH),
    title: "Pratinjau halaman mobil di HP pembeli",
    // Di samping formulir lebarnya mengikuti bingkai (diatur oleh tinggi
    // layar); sepenuh layar mengikuti ruang yang ada.
    available: () => (wide?.matches
      ? { width: 440, height: stage.clientHeight }
      : { width: stage.clientWidth, height: stage.clientHeight }),
  });
  stage.append(frame.element);
  dock.append(topBar, caption, stage);

  const narrowPhone = window.matchMedia?.("(max-width: 520px)");
  const syncFill = () => {
    // HP: halaman pratinjau selebar layar HP ini sendiri, tanpa bingkai dan
    // tanpa diperkecil.
    frame.element.dataset.fill = String(Boolean(narrowPhone?.matches));
    frame.fit();
  };
  narrowPhone?.addEventListener?.("change", syncFill);
  wide?.addEventListener?.("change", syncFill);
  syncFill();

  const send = (force = false) => {
    if (!ready || destroyed) {
      return;
    }
    const message = {
      type: LIVE_PREVIEW_DATA,
      car: sellerCarPreviewCar({ base, draft, brandOptions }),
      images,
      inspection,
      headerColor,
    };
    const key = JSON.stringify(message);
    if (!force && key === lastSent) {
      return;
    }
    lastSent = key;
    frame.post(message);
  };

  const onMessage = (event) => {
    if (event.origin !== window.location.origin || event.source !== frame.iframe.contentWindow) {
      return;
    }
    if (event.data?.type === LIVE_PREVIEW_READY) {
      ready = true;
      send(true);
    }
  };
  window.addEventListener("message", onMessage);

  // Foto dan laporan inspeksi hanya ada di mobil yang sudah tersimpan.
  if (car?.id) {
    loadSellerCarPreview(car.id, { archived: car.listing_status === "archived" })
      .then((result) => {
        if (destroyed || result?.status !== "ready") {
          return;
        }
        base = { ...base, ...result.detail.car };
        images = Array.isArray(result.detail.images) ? result.detail.images : [];
        inspection = result.detail.inspection ?? null;
        send(true);
      })
      .catch(() => {});
  }
  loadPreviewShowroomColor(base.showroom_id ?? showroomId).then((color) => {
    headerColor = color;
    send(true);
  });

  function openOverlay() {
    dock.dataset.open = "true";
    requestAnimationFrame(() => {
      frame.fit();
      close.focus({ preventScroll: true });
    });
  }

  function closeOverlay() {
    dock.dataset.open = "false";
  }

  return {
    element: dock,
    /** Pasang (lagi) di latar jendela formulir; tidak berbuat apa-apa bila sudah terpasang. */
    mount(host) {
      if (!host || destroyed) {
        return;
      }
      if (dock.parentNode !== host) {
        host.append(dock);
      }
      requestAnimationFrame(() => frame.fit());
    },
    /** Isian formulir terbaru (dikirim ke bingkai sebentar kemudian). */
    update(nextDraft) {
      draft = nextDraft ? { ...nextDraft } : null;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => send(), SEND_DELAY_MS);
    },
    /** Tombol untuk layar sempit; di layar lebar disembunyikan (bingkainya sudah tampil). */
    openButton() {
      const button = Button({ label: "Lihat pratinjau di HP pembeli", variant: "secondary", onClick: () => openOverlay() });
      button.id = "slrc_car_live_preview_open_button";
      button.classList.add("slrc-lp-open", "w-full", "justify-center");
      button.prepend(createIcon("eye", { className: "h-4 w-4" }));
      return button;
    },
    open: openOverlay,
    close: closeOverlay,
    destroy() {
      destroyed = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      narrowPhone?.removeEventListener?.("change", syncFill);
      wide?.removeEventListener?.("change", syncFill);
      frame.destroy();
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
    .slrc-lp-dock { display: none; }
    .slrc-lp-topbar {
      display: none; align-items: center; justify-content: space-between; gap: 12px;
      padding: 10px 14px; background: #fff; border-bottom: 1px solid var(--pb-border, #e5e7eb);
    }
    .slrc-lp-topbar__title { margin: 0; font-size: 14px; font-weight: 800; color: #111827; }
    .slrc-lp-caption { display: none; text-align: center; }
    .slrc-lp-caption__title { margin: 0; font-size: 13px; font-weight: 800; color: #fff; }
    .slrc-lp-caption__text { margin: 2px 0 0; font-size: 12px; color: rgba(255, 255, 255, 0.82); }
    .slrc-lp-stage { flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }

    /* Layar sempit: dibuka sepenuh layar lewat tombol, ditutup lewat tombolnya. */
    .slrc-lp-dock[data-open="true"] {
      display: flex; flex-direction: column;
      position: fixed; inset: 0; z-index: 10;
      background: rgba(15, 23, 42, 0.78);
    }
    .slrc-lp-dock[data-open="true"] .slrc-lp-topbar { display: flex; }
    .slrc-lp-dock[data-open="true"] .slrc-lp-stage { padding: 16px; }
    .slrc-lp-dock .pb-phone-frame[data-fill="true"] {
      width: 100% !important; height: 100% !important; padding: 0; border-radius: 0 !important;
      background: #fff; box-shadow: none;
    }
    .slrc-lp-dock .pb-phone-frame[data-fill="true"] .pb-phone-frame__screen {
      width: 100% !important; height: 100% !important; border-radius: 0 !important;
    }
    .slrc-lp-dock .pb-phone-frame[data-fill="true"] .pb-phone-frame__iframe {
      width: 100% !important; height: 100% !important; transform: none !important;
    }
    .slrc-lp-dock[data-open="true"] .pb-phone-frame[data-fill="true"] { flex: 1 1 auto; }
    .slrc-lp-dock[data-open="true"]:has(.pb-phone-frame[data-fill="true"]) { background: #fff; }
    .slrc-lp-dock[data-open="true"]:has(.pb-phone-frame[data-fill="true"]) .slrc-lp-stage { padding: 0; }

    /* Layar lebar: bingkai berdampingan dengan formulir, selalu tampil. */
    @media ${LIVE_PREVIEW_WIDE_QUERY} {
      #modal-root.${LIVE_PREVIEW_ROOT_CLASS} {
        grid-template-columns: minmax(0, 900px) auto; grid-auto-flow: column;
        justify-content: center; column-gap: 20px;
      }
      /* Formulir mengisi sisa lebar (paling lebar 900px). */
      #modal-root.${LIVE_PREVIEW_ROOT_CLASS} > div:first-child { width: 100% !important; min-width: 0 !important; justify-self: stretch; }
      .slrc-lp-dock, .slrc-lp-dock[data-open="true"] {
        display: flex; flex-direction: column; align-items: center; gap: 12px;
        position: static; inset: auto; background: transparent;
        width: max-content; height: calc(100vh - 2rem);
      }
      .slrc-lp-dock .slrc-lp-stage { width: auto; }
      .slrc-lp-dock .slrc-lp-topbar, .slrc-lp-dock[data-open="true"] .slrc-lp-topbar { display: none; }
      .slrc-lp-dock .slrc-lp-caption { display: block; }
      .slrc-lp-dock[data-open="true"] .slrc-lp-stage { padding: 0; }
      .slrc-lp-open { display: none !important; }
    }
  `;
  document.head.append(style);
}
