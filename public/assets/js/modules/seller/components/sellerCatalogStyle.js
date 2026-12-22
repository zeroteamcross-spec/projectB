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

    /* Warna tiap status iklan: garis tepi kartu, pil status, titik saring. */
    .slrcat [data-status] { --slrcat-tone: #64748b; }
    .slrcat [data-status="published"] { --slrcat-tone: #15803d; }
    .slrcat [data-status="reserved"] { --slrcat-tone: #c2410c; }
    .slrcat [data-status="sold"] { --slrcat-tone: #4338ca; }
    .slrcat [data-status="view_sold"] { --slrcat-tone: #0e7490; }
    .slrcat [data-status="archived"] { --slrcat-tone: #b91c1c; }
    .slrcat-chip-dot { flex: none; width: 0.5rem; height: 0.5rem; border-radius: 999px; background: var(--slrcat-tone); }
    .slrcat-status {
      display: inline-flex; flex: none; align-items: center; gap: 0.375rem; padding: 0.1875rem 0.625rem; border-radius: 999px;
      background: color-mix(in srgb, var(--slrcat-tone) 11%, #ffffff); color: color-mix(in srgb, var(--slrcat-tone) 86%, #000000);
      font-size: 0.6875rem; line-height: 1rem; font-weight: 600; white-space: nowrap;
    }
    .slrcat-status-dot { flex: none; width: 0.375rem; height: 0.375rem; border-radius: 999px; background: var(--slrcat-tone); }

    /* Daftar mobil: satu kartu per mobil. */
    .slrcat-cars { display: grid; gap: 0.75rem; min-width: 0; container: slrcat-cars / inline-size; }
    .slrcat-tools + .slrcat-cars { padding-top: 0.25rem; }
    .slrcat-car {
      position: relative; display: grid; gap: 0.75rem; min-width: 0; padding: 0.75rem 0.75rem 0.75rem 1rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .slrcat-car::before {
      content: ""; position: absolute; left: -1px; top: 1rem; bottom: 1rem; width: 0.25rem; border-radius: 0 999px 999px 0;
      background: var(--slrcat-tone);
    }
    .slrcat-car:hover { border-color: color-mix(in srgb, var(--slrcat-tone) 32%, var(--slrs-line)); box-shadow: 0 14px 30px -24px rgba(15, 23, 42, 0.5); }
    .slrcat-car-main { display: grid; grid-template-columns: 5.75rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
    .slrcat-thumb {
      position: relative; display: grid; place-items: center; align-content: center; gap: 0.25rem; width: 100%; aspect-ratio: 4 / 3;
      overflow: hidden; border-radius: 0.75rem; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.25rem;
    }
    .slrcat-thumb img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrcat-thumb.is-empty {
      background: linear-gradient(135deg, var(--slrs-tint), color-mix(in srgb, var(--slrs-c) 4%, var(--slrs-soft)));
      color: color-mix(in srgb, var(--slrs-c) 55%, #ffffff); border: 1px dashed color-mix(in srgb, var(--slrs-c) 26%, #ffffff);
    }
    .slrcat-thumb-text { font-size: 0.625rem; line-height: 0.875rem; font-weight: 600; color: var(--slrs-muted); text-align: center; }
    .slrcat-car-copy { display: grid; gap: 0.25rem; min-width: 0; }
    .slrcat-car-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 0.25rem 0.5rem; min-width: 0; }
    .slrcat-car-title { flex: 1 1 9rem; min-width: 0; font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrcat-car-meta { font-size: 0.75rem; line-height: 1.125rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrcat-car-price { font-size: 1rem; line-height: 1.375rem; font-weight: 700; color: var(--slrs-ink); font-variant-numeric: tabular-nums; }
    .slrcat-car-facts { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.75rem; margin-top: 0.125rem; }
    .slrcat-fact { display: inline-flex; align-items: center; gap: 0.3125rem; min-width: 0; font-size: 0.75rem; line-height: 1.125rem; color: var(--slrs-muted); }
    .slrcat-fact > i { flex: none; font-size: 0.6875rem; opacity: 0.85; }
    .slrcat-fact > span { min-width: 0; overflow-wrap: anywhere; }
    .slrcat-insp { padding: 0.125rem 0.5rem; border-radius: 999px; font-weight: 600; }
    .slrcat-insp[data-state="not_checked"] { background: var(--slrs-soft); color: var(--slrs-muted); }
    .slrcat-insp[data-state="partial"] { background: #eef2ff; color: #3730a3; }
    .slrcat-insp[data-state="completed"] { background: #e7f6ec; color: #166534; }
    .slrcat-car-note { font-size: 0.75rem; font-weight: 500; color: var(--slrs-ink); overflow-wrap: anywhere; }

    /* Aksi: satu baris tombol bersekat, Booking Offline hijau di sampingnya. */
    .slrcat-car-actions { display: grid; gap: 0.5rem; }
    .slrcat-booking { order: -1; width: 100%; }
    /* Lebar tombol mengikuti labelnya dulu, sisanya dibagi rata, supaya
       "Keluarkan" tetap utuh di HP yang sempit. */
    .slrcat-tools-row {
      display: flex; min-width: 0;
      border: 1px solid var(--slrs-line); border-radius: 0.875rem; overflow: hidden; background: var(--pb-surface-card, #ffffff);
    }
    .slrs .slrcat-tools-row > button {
      flex: 1 1 auto; flex-direction: column; gap: 0.25rem; min-width: 0; min-height: 3.25rem; padding: 0.375rem 0.25rem;
      border: 0; border-radius: 0; background: transparent; box-shadow: none;
      font-size: 0.6875rem; font-weight: 500; line-height: 1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .slrs .slrcat-tools-row > button + button { border-left: 1px solid var(--slrs-line); }
    .slrs .slrcat-tools-row > button:hover:not(:disabled) { background: var(--slrs-tint); }
    .slrs .slrcat-tools-row > button:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    .slrcat-tools-row > button i { font-size: 0.875rem; }
    .slrs .slrcat-btn-danger { color: var(--pb-danger, #b91c1c); }
    .slrs .slrcat-tools-row > .slrcat-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 7%, #ffffff); }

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
    /* HP: foto di samping judul, harga, dan status saja; detail lain memakai
       lebar penuh kartu supaya tidak bertumpuk jadi kolom sempit. */
    @container slrcat-cars (max-width: 519.98px) {
      .slrcat-car-main { row-gap: 0.375rem; }
      .slrcat-car-copy { display: contents; }
      .slrcat-thumb { grid-column: 1; grid-row: 1 / span 2; }
      .slrcat-car-head { grid-column: 2; grid-row: 1; align-self: start; }
      .slrcat-car-price { grid-column: 2; grid-row: 2; align-self: end; }
      .slrcat-car-meta { grid-column: 1 / -1; grid-row: 3; margin-top: 0.125rem; }
      .slrcat-car-facts { grid-column: 1 / -1; grid-row: 4; margin-top: 0; }
      .slrcat-car-note { grid-column: 1 / -1; grid-row: 5; }
    }
    @container slrcat-cars (min-width: 520px) {
      .slrcat-car { gap: 0.875rem; padding: 0.875rem 0.875rem 0.875rem 1.125rem; }
      .slrcat-car-main { grid-template-columns: 8.5rem minmax(0, 1fr); gap: 1rem; }
      .slrcat-thumb { font-size: 1.5rem; }
      .slrcat-car-title { font-size: 0.9375rem; }
      .slrcat-car-actions { display: flex; align-items: stretch; gap: 0.5rem; }
      .slrcat-tools-row { flex: 1 1 auto; }
      .slrs .slrcat-tools-row > button { flex-basis: 0; }
      .slrcat-booking { order: 0; flex: none; width: auto; min-height: 3.25rem; padding-inline: 1rem; border-radius: 0.875rem; }
    }
  `;
  document.head.append(style);
}
