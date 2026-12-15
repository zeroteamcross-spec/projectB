const STYLE_ID = "slrcat_catalog_style";

/**
 * Gaya halaman Katalog seller (pages/carsPage.js). Kerangkanya memakai
 * .slrs-* dari sellerShowroomView.js (judul, kartu, pil, tombol tenang) dan
 * ikut warna header showroom (--slr-header-*); di sini hanya bagian khusus
 * Katalog.
 */
export function ensureSellerCatalogStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrcat-head { display: grid; gap: 0.75rem; }
    .slrcat-head > button { width: 100%; }
    .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }

    .slrcat-msg { padding: 0.75rem 1rem; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; }
    .slrcat-msg.is-notice { border: 1px solid color-mix(in srgb, var(--pb-success, #15803d) 26%, #ffffff); background: color-mix(in srgb, var(--pb-success, #15803d) 8%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 84%, #000000); }
    .slrcat-msg.is-warning { border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 34%, #ffffff); background: color-mix(in srgb, var(--pb-warning, #b45309) 10%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 82%, #000000); }
    .slrcat-msg.is-error { border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff); background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000); }

    /* Cari dan saring */
    .slrcat-tools { display: grid; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrcat-search { position: relative; display: block; min-width: 0; }
    .slrcat-search > i { position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%); color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none; }
    .slrcat-search input {
      width: 100%; min-height: 2.75rem; padding: 0.5rem 1rem 0.5rem 2.375rem; border-radius: 999px;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 500; outline: none;
    }
    .slrcat-search input::placeholder { color: var(--slrs-muted); font-weight: 400; }
    .slrcat-search input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    /* Di layar sempit tombol status digeser ke samping, bukan bertumpuk. */
    .slrcat-chips { display: flex; gap: 0.375rem; overflow-x: auto; margin: 0 -1.25rem; padding: 0.125rem 1.25rem 0.25rem; scrollbar-width: none; scroll-padding-inline: 1.25rem; }
    .slrcat-chips::-webkit-scrollbar { display: none; }
    .slrcat-chip { flex: none; }
    .slrcat-chip {
      display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.25rem; padding: 0.25rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.75rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slrcat-chip:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrcat-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrcat-chip.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600; }
    .slrcat-chip-count { min-width: 1.25rem; padding: 0 0.375rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.6875rem; line-height: 1.125rem; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
    .slrcat-chip.is-active .slrcat-chip-count { background: #ffffff; }

    /* Daftar mobil */
    .slrcat-cars { display: grid; min-width: 0; container: slrcat-cars / inline-size; }
    .slrcat-car { display: grid; gap: 0.75rem; padding: 1rem 0; border-top: 1px solid var(--slrs-line); }
    .slrcat-car-main { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
    .slrcat-thumb {
      display: grid; place-items: center; width: 5.5rem; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 0.75rem;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.25rem;
    }
    .slrcat-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrcat-car-copy { display: grid; gap: 0.25rem; min-width: 0; }
    .slrcat-car-title { font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrcat-car-meta { font-size: 0.75rem; line-height: 1.125rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrcat-car-price { font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; font-variant-numeric: tabular-nums; }
    .slrcat-car-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.5rem; }
    .slrcat-tag { font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted); }
    .slrcat-car-note { font-size: 0.75rem; font-weight: 500; color: var(--slrs-ink); overflow-wrap: anywhere; }
    .slrcat-car-actions { display: grid; gap: 0.5rem; }
    .slrcat-car-actions > button { width: 100%; }
    .slrcat-tools-row { display: grid; grid-template-columns: repeat(var(--slrcat-n, 4), minmax(0, 1fr)); gap: 0.375rem; }
    .slrcat-tools-row > button {
      flex-direction: column; gap: 0.25rem; min-height: 3.25rem; padding: 0.375rem 0.25rem; border-radius: 0.75rem;
      font-size: 0.6875rem; font-weight: 500; line-height: 1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .slrcat-tools-row > button i { font-size: 0.875rem; }
    .slrs .slrcat-btn-danger { color: var(--pb-danger, #b91c1c); }

    .slrcat-empty { display: grid; justify-items: center; gap: 0.5rem; padding: 1.75rem 0.5rem 2rem; text-align: center; border-top: 1px solid var(--slrs-line); }
    .slrcat-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem; }
    .slrcat-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slrcat-empty-text { max-width: 22rem; font-size: 0.75rem; font-weight: 400; line-height: 1.5; color: var(--slrs-muted); }

    /* Halaman */
    .slrcat-pages { display: grid; gap: 0.75rem; padding: 0.75rem 0 0.25rem; border-top: 1px solid var(--slrs-line); }
    .slrcat-pages-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.75rem; color: var(--slrs-muted); }
    .slrcat-pages-size { display: inline-flex; align-items: center; gap: 0.5rem; }
    .slrcat-pages-size select {
      min-height: 2.25rem; padding: 0 0.625rem; border: 1px solid var(--slrs-line); border-radius: 999px;
      background: var(--pb-surface-card, #ffffff); color: var(--pb-text, #1c1917); font-size: 0.75rem;
    }
    .slrcat-pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.25rem; }
    .slrcat-page {
      display: inline-flex; align-items: center; justify-content: center; gap: 0.25rem; min-width: 2.5rem; min-height: 2.5rem; padding: 0 0.625rem;
      border: 1px solid transparent; border-radius: 999px; background: none; color: var(--pb-text, #1c1917);
      font-size: 0.75rem; font-weight: 500; font-variant-numeric: tabular-nums; cursor: pointer;
    }
    .slrcat-page:hover:not(:disabled) { background: var(--slrs-soft); }
    .slrcat-page:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 1px; }
    .slrcat-page:disabled { cursor: default; color: var(--slrs-muted); opacity: 0.6; }
    .slrcat-page.is-current { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600; opacity: 1; }
    .slrcat-page-gap { padding: 0 0.25rem; color: var(--slrs-muted); font-size: 0.75rem; }

    @container slrs (min-width: 560px) {
      .slrcat-chips { flex-wrap: wrap; overflow: visible; margin: 0; padding: 0; }
      .slrcat-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slrcat-head > button { width: auto; }
    }
    @container slrcat-cars (min-width: 640px) {
      .slrcat-car-main { grid-template-columns: 7rem minmax(0, 1fr); gap: 1rem; }
      .slrcat-thumb { width: 7rem; }
      .slrcat-car-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; padding-left: 8rem; }
      .slrcat-car-actions > button { width: auto; }
      .slrcat-tools-row { display: flex; flex-wrap: wrap; justify-content: flex-end; }
      .slrcat-tools-row > button { flex-direction: row; min-height: 2.25rem; padding: 0.375rem 0.75rem; border-radius: 999px; font-size: 0.75rem; }
      .slrcat-tools-row > button i { font-size: 0.75rem; }
    }
  `;
  document.head.append(style);
}
