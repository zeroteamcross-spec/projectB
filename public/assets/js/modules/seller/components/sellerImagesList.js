import { createIcon } from "../../../theme/iconRegistry.js";
import { ensureShowroomPageStyle } from "./sellerShowroomView.js";
import { SellerImageCard } from "./sellerImageCard.js";

/** Kartu "Galeri foto": jumlah foto, lalu grid foto (2 kolom di HP). */
export function SellerImagesList({
  images = [],
  busyImageId = null,
  onPreview = null,
  onSetCover = null,
  onCrop = null,
  onDelete = null,
  onMoveUp = null,
  onMoveDown = null,
} = {}) {
  ensureSellerImagesStyle();
  const section = document.createElement("section");
  section.id = "slri_gallery_section";
  section.className = "slrs-card slrph-card";
  section.setAttribute("data-ds", "seller.images.gallery");

  const head = document.createElement("div");
  head.id = "slri_gallery_header_section";
  head.className = "slrph-head";
  const title = document.createElement("h2");
  title.className = "slrph-title";
  title.append(createIcon("image"), document.createTextNode("Galeri foto"));
  const count = document.createElement("span");
  count.id = "slri_gallery_count";
  count.className = "slrph-count";
  count.textContent = `${images.length.toLocaleString("id-ID")} foto`;
  head.append(title, count);
  section.append(head);

  if (!images.length) {
    const empty = document.createElement("p");
    empty.id = "slri_gallery_empty";
    empty.className = "slrph-empty";
    empty.textContent = "Belum ada foto. Tekan Pilih foto untuk menambahkan.";
    section.append(empty);
    return section;
  }

  const note = document.createElement("p");
  note.className = "slrph-note";
  note.textContent = "Ketuk foto untuk melihat layar penuh. Foto bertanda Cover tampil pertama di katalog.";
  section.append(note);

  const grid = document.createElement("ul");
  grid.id = "slri_images_grid_section";
  grid.className = "slrph-grid";
  const sortedImages = [...images].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
  sortedImages.forEach((image, index) => {
    grid.append(SellerImageCard({
      image,
      index,
      total: sortedImages.length,
      busy: busyImageId === image.id,
      onPreview,
      onSetCover,
      onCrop,
      onDelete,
      onMoveUp,
      onMoveDown,
    }));
  });
  section.append(grid);
  return section;
}

const STYLE_ID = "slrph_car_images_style";

/**
 * Gaya halaman Foto Mobil (showroom dan Admin). Variabel --slrs-* dari
 * gaya halaman showroom; halaman ini dibungkus .slrs.
 */
export function ensureSellerImagesStyle() {
  ensureShowroomPageStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrph-card { display: grid; gap: 0.75rem; padding: 1rem; }
    .slrph-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-width: 0; }
    .slrph-title { margin: 0; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 1rem; line-height: 1.3; font-weight: 600; }
    .slrph-title i {
      flex: none; display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.8125rem;
    }
    .slrph-count { flex: none; padding: 0.25rem 0.625rem; border-radius: 999px; background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.75rem; font-weight: 600; }
    .slrph-note, .slrph-empty, .slrph-hint { margin: 0; font-size: 0.8125rem; line-height: 1.5; color: var(--slrs-muted); }
    .slrph-empty { padding: 1rem; border: 1px dashed var(--slrs-line); border-radius: 1rem; text-align: center; }

    /* Grid foto */
    .slrph-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
    .slrph-tile {
      display: grid; align-content: start; gap: 0.375rem; min-width: 0; padding: 0.375rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--pb-surface-card, #ffffff);
      transition: opacity 150ms ease;
    }
    .slrph-tile.is-cover { border-color: color-mix(in srgb, var(--pb-success, #15803d) 45%, var(--slrs-line)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--pb-success, #15803d) 22%, transparent); }
    .slrph-tile.is-busy { opacity: 0.55; }
    .slrph-photo {
      position: relative; display: block; width: 100%; padding: 0; overflow: hidden; border: 0; border-radius: 0.75rem;
      background: var(--slrs-soft); cursor: zoom-in; aspect-ratio: 4 / 3;
    }
    .slrph-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrph-photo:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrph-badge {
      position: absolute; top: 0.375rem; left: 0.375rem; display: inline-flex; align-items: center; gap: 0.25rem;
      min-width: 1.5rem; height: 1.5rem; padding: 0 0.5rem; border-radius: 999px; justify-content: center;
      background: rgba(255, 255, 255, 0.94); color: var(--pb-text, #1c1917); font-size: 0.75rem; font-weight: 700;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
    }
    .slrph-badge.is-cover { background: var(--pb-success, #15803d); color: #ffffff; }
    .slrph-badge i { font-size: 0.6875rem; }
    .slrph-tools { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem; }
    .slrph-tool {
      display: grid; place-items: center; min-width: 0; height: 2.375rem; padding: 0; border: 1px solid var(--slrs-line);
      border-radius: 0.625rem; background: var(--pb-surface-card, #ffffff); color: var(--slrs-ink); font-size: 0.875rem; cursor: pointer;
    }
    .slrph-tool:hover:not(:disabled) { background: var(--slrs-tint); }
    .slrph-tool:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 1px; }
    .slrph-tool:disabled { opacity: 0.38; cursor: default; }
    .slrph-tool.is-on, .slrph-tool.is-on:disabled { opacity: 1; border-color: transparent; background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: var(--pb-success, #15803d); }
    .slrph-tool.is-danger { color: var(--pb-danger, #b91c1c); }
    .slrph-tool.is-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 9%, #ffffff); }
    .slrph-tool.is-empty { border-style: dashed; background: none; }

    /* Tambah foto */
    .slrph-upload { display: grid; gap: 0.75rem; padding: 1rem; }
    .slrph-upload-head { display: flex; align-items: flex-start; gap: 0.75rem; min-width: 0; }
    .slrph-upload-head > i {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 1rem;
    }
    .slrph-upload-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrph-upload-copy h2 { margin: 0; font-size: 1rem; line-height: 1.3; font-weight: 600; }
    .slrph-pick {
      position: relative; display: flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 3rem;
      border: 1.5px dashed color-mix(in srgb, var(--slrs-c) 45%, #ffffff); border-radius: 1rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.875rem; font-weight: 700; cursor: pointer;
    }
    .slrph-pick:hover { background: color-mix(in srgb, var(--slrs-c) 16%, #ffffff); }
    .slrph-pick:focus-within { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrph-pick input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .slrph-error { margin: 0; padding: 0.5rem 0.75rem; border-radius: 0.75rem; background: color-mix(in srgb, var(--pb-danger, #b91c1c) 9%, #ffffff); color: var(--pb-danger, #b91c1c); font-size: 0.8125rem; font-weight: 600; }

    /* Kepala halaman */
    .slrph-pagehead { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
    .slrph-back {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; padding: 0;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.9375rem; cursor: pointer; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
    }
    .slrph-back:hover { background: var(--slrs-soft); }
    .slrph-back:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrph-pagehead-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrph-kicker { margin: 0; font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); }
    .slrph-pagehead .slrs-title { overflow-wrap: anywhere; }
    .slrph-notice { margin: 0; padding: 0.625rem 0.875rem; border-radius: 0.875rem; background: color-mix(in srgb, var(--pb-success, #15803d) 10%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 85%, #000000); font-size: 0.8125rem; font-weight: 600; }

    @container slrs (min-width: 560px) {
      .slrph-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slrph-card, .slrph-upload { padding: 1.25rem; }
    }
    @container slrs (min-width: 860px) {
      .slrph-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
  `;
  document.head.append(style);
}
