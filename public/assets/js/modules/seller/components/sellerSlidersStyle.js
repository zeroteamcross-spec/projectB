const STYLE_ID = "slrsld_sliders_style";

/**
 * Gaya halaman Slider showroom (pages/slidersPage.js) dan modal ubah
 * slidernya. Kerangkanya dari "Showroom Saya" (kelas .slrs-* di
 * sellerShowroomView.js), jadi ikut warna header showroom (--slr-header-*).
 * Di sini hanya bagian yang khusus Slider, dengan awalan .slrsld-. Modal
 * dirender di luar .slrs, jadi menulis ulang variabel warnanya sendiri.
 */
export function ensureSellerSlidersStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrsld-modal {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
    }

    .slrsld [hidden], .slrsld-modal [hidden] { display: none !important; }
    /* Overlay hitam popup "belum termasuk paket" (menimpa --pb-overlay). */
    .slrsld-lock-root { background: rgba(0, 0, 0, 0.82) !important; }
    .slrsld-up { transform: rotate(180deg); }

    /* Judul halaman dan tombol Tambah Slider */
    .slrsld-head { display: grid; gap: 0.75rem; }
    .slrsld-head > button { width: 100%; min-height: 2.75rem; padding-inline: 1.25rem; }

    .slrsld-msg {
      padding: 0.75rem 1rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5;
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff);
      color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }
    .slrsld-msg[hidden] { display: none; }
    .slrsld-note {
      display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.75rem 1rem; border-radius: 1rem;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 0.75rem; line-height: 1.5;
    }
    .slrsld-note > i { flex: none; margin-top: 0.15rem; font-size: 0.8125rem; }
    .slrsld-summary { display: grid; gap: 0.75rem; }

    /* Paket belum termasuk Slider Showroom */
    .slrsld-locked { display: grid; gap: 0.75rem; }
    .slrsld-locked p { margin: 0; font-size: 0.8125rem; line-height: 1.55; color: var(--slrs-muted); }
    .slrsld-locked > button { justify-self: start; min-height: 2.5rem; }

    /* Daftar slider */
    .slrsld-list { display: grid; margin: 0; padding: 0; list-style: none; }
    .slrsld-row {
      display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: 0.75rem 0.875rem; align-items: start;
      padding: 0.875rem 0;
    }
    .slrsld-row + .slrsld-row { border-top: 1px solid var(--slrs-line); }
    .slrsld-row.is-muted .slrsld-thumb, .slrsld-row.is-muted .slrsld-title { opacity: 0.6; }
    .slrsld-thumb {
      width: 5.5rem; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 0.75rem;
      background: var(--slrs-soft); color: var(--slrs-muted);
      display: grid; place-items: center; border: 1px solid var(--slrs-line);
    }
    .slrsld-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .slrsld-copy { display: grid; gap: 0.3125rem; min-width: 0; }
    .slrsld-title { margin: 0; font-size: 0.875rem; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
    .slrsld-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.5rem; font-size: 0.75rem; color: var(--slrs-muted); }
    .slrsld-actions { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slrsld-actions > button { min-height: 2.25rem; padding: 0.375rem 0.75rem; font-size: 0.75rem; }
    .slrsld-order { display: inline-flex; gap: 0.25rem; margin-left: auto; }
    .slrsld-order > button { min-width: 2.25rem; padding-inline: 0.5rem; }

    /* Modal ubah slider */
    .slrsld-modal { display: grid; gap: 1rem; }
    .slrsld-field { display: grid; gap: 0.375rem; min-width: 0; }
    .slrsld-label { font-size: 0.75rem; font-weight: 500; color: var(--pb-text, #1c1917); }
    .slrsld-label-need { font-weight: 400; color: var(--slrs-muted); }
    .slrsld-input {
      width: 100%; min-width: 0; min-height: 2.75rem; padding: 0.5rem 0.875rem; border-radius: 0.875rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.875rem; line-height: 1.4; outline: none;
    }
    .slrsld-input::placeholder { color: var(--slrs-muted); }
    .slrsld-input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slrsld-input[aria-invalid="true"] { border-color: var(--pb-danger, #b91c1c); }
    textarea.slrsld-input { min-height: 5rem; resize: vertical; line-height: 1.5; }
    .slrsld-hint { font-size: 0.75rem; line-height: 1.45; color: var(--slrs-muted); }
    .slrsld-pair { display: grid; gap: 1rem; }
    .slrsld-group { display: grid; gap: 0.75rem; padding: 0.875rem; border-radius: 1rem; border: 1px solid var(--slrs-line); }
    .slrsld-group-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }

    .slrsld-designs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
    .slrsld-design {
      display: grid; gap: 0.125rem; min-height: 3.75rem; padding: 0.625rem 0.75rem; text-align: left;
      border: 1px solid var(--slrs-line); border-radius: 0.875rem; background: var(--pb-surface-card, #ffffff);
      color: inherit; font: inherit; cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slrsld-design:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrsld-design:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrsld-design.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); }
    .slrsld-design-name { font-size: 0.8125rem; font-weight: 600; color: var(--pb-text, #1c1917); }
    .slrsld-design.is-active .slrsld-design-name { color: var(--slrs-ink); }
    .slrsld-design-text { font-size: 0.6875rem; line-height: 1.4; color: var(--slrs-muted); }

    .slrsld-preview { display: grid; gap: 0.5rem; min-width: 0; }
    .slrsld-preview .pb-slider-banner { margin: 0; }
    /* Bingkai pratinjau seukuran slider di Beranda HP pembeli (344 x 144,
       buyer/components/buyerMobileHome.js .byrm-slider). */
    .slrsld-frame { width: 100%; max-width: 344px; margin: 0 auto; }
    .slrsld-frame .pb-slider-banner.pb-slider-context-buyer { aspect-ratio: auto; height: 144px; min-height: 0; border-radius: 12px; box-shadow: none; }
    .slrsld-frame .pb-slider-banner .pb-slider-item { flex-basis: 100%; border-radius: 12px; }
    .slrsld-frame .pb-slider-banner .pb-slider-dots { display: none; }

    .slrsld-upload {
      display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: 0.875rem; align-items: center;
      padding: 0.75rem; border: 1px dashed color-mix(in srgb, var(--slrs-c) 35%, var(--slrs-line)); border-radius: 1rem;
      background: var(--slrs-soft);
    }
    .slrsld-upload.is-dragging { background: var(--slrs-tint); }
    .slrsld-upload-thumb {
      width: 6.5rem; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 0.75rem; background: #ffffff;
      display: grid; place-items: center; color: var(--slrs-muted);
    }
    .slrsld-upload-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .slrsld-upload-copy { display: grid; gap: 0.375rem; min-width: 0; }
    .slrsld-upload-copy input[type="file"] { max-width: 100%; font-size: 0.75rem; }
    .slrsld-upload-status { font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }

    .slrsld-check { display: flex; align-items: flex-start; gap: 0.625rem; cursor: pointer; }
    .slrsld-check input { margin-top: 0.15rem; width: 1rem; height: 1rem; flex: none; }
    .slrsld-check-copy { display: grid; gap: 0.125rem; }
    .slrsld-check-title { font-size: 0.8125rem; font-weight: 600; }

    @media (min-width: 640px) {
      .slrsld-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slrsld-head > button { width: auto; }
      .slrsld-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrsld-designs { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrsld-row { grid-template-columns: 8rem minmax(0, 1fr) auto; align-items: center; }
      .slrsld-thumb { width: 8rem; }
      .slrsld-actions { grid-column: auto; justify-content: flex-end; max-width: 22rem; }
      .slrsld-order { margin-left: 0; }
    }
  `;
  document.head.append(style);
}
