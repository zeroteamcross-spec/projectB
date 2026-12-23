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
    /* Popup "belum termasuk paket": overlay hitam (menimpa --pb-overlay),
       warna utama mengikuti warna header showroom. */
    .slrsld-lock-root { background: rgba(0, 0, 0, 0.82) !important; }
    .slrsld-lock-panel {
      max-width: 25rem !important;
      border: 0 !important;
      border-radius: 1.75rem !important;
      background: #ffffff !important;
      box-shadow: 0 32px 80px rgba(0, 0, 0, 0.45) !important;
    }
    .slrsld-lock-body { padding: 0 !important; }
    .slrsld-lock {
      --lk-c: var(--slr-header-start, #1e81b0);
      --lk-fg: var(--slr-header-fg, #ffffff);
      --lk-ink: color-mix(in srgb, var(--lk-c) 72%, #000000);
      --lk-tint: color-mix(in srgb, var(--lk-c) 10%, #ffffff);
      display: grid;
      justify-items: center;
      padding: 2rem 1.5rem 1.25rem;
      text-align: center;
      color: #1f2933;
      background: linear-gradient(180deg, var(--lk-tint) 0, #ffffff 9rem);
      outline: none;
    }
    .slrsld-lock-art { position: relative; width: 9.5rem; height: 5.75rem; margin-bottom: 1.625rem; }
    .slrsld-lock-screen {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: 1.125rem;
      background: linear-gradient(140deg, var(--lk-ink), var(--lk-c));
      box-shadow: 0 16px 34px color-mix(in srgb, var(--lk-c) 34%, transparent);
      transform: rotate(-4deg);
    }
    .slrsld-lock-line { position: absolute; left: 0.875rem; height: 0.4375rem; border-radius: 999px; background: rgba(255, 255, 255, 0.92); }
    .slrsld-lock-line.is-1 { top: 1.25rem; width: 3.5rem; }
    .slrsld-lock-line.is-2 { top: 2.125rem; width: 2.5rem; opacity: 0.55; }
    .slrsld-lock-cta { position: absolute; left: 0.875rem; top: 3.25rem; width: 2.375rem; height: 0.875rem; border-radius: 999px; background: rgba(255, 255, 255, 0.3); }
    .slrsld-lock-photo {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      bottom: 0.75rem;
      width: 3rem;
      display: grid;
      place-items: center;
      border-radius: 0.625rem;
      background: rgba(255, 255, 255, 0.16);
      color: rgba(255, 255, 255, 0.85);
      font-size: 1rem;
    }
    .slrsld-lock-badge {
      position: absolute;
      right: -0.875rem;
      bottom: -0.875rem;
      width: 2.75rem;
      height: 2.75rem;
      display: grid;
      place-items: center;
      border-radius: 999px;
      background: #ffffff;
      color: var(--lk-ink);
      font-size: 1rem;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.18);
    }
    /* Angka batas ("1/1") di tempat ikon gembok. */
    .slrsld-lock-badge.is-count { width: auto; min-width: 2.75rem; padding: 0 0.625rem; font-size: 0.875rem; font-weight: 800; letter-spacing: 0.01em; }
    .slrsld-lock-title { max-width: 18rem; margin: 0; font-size: 1.1875rem; font-weight: 800; line-height: 1.3; color: #111827; letter-spacing: -0.01em; text-wrap: balance; }
    .slrsld-lock-text { max-width: 19rem; margin: 0.5rem 0 0; font-size: 0.875rem; line-height: 1.55; color: #5b6470; text-wrap: balance; }
    .slrsld-lock-list {
      display: grid;
      gap: 0.625rem;
      width: 100%;
      margin: 1.25rem 0 0;
      padding: 0.875rem 1rem;
      list-style: none;
      text-align: left;
      border: 1px solid #eeece8;
      border-radius: 1rem;
      background: #f8f7f5;
    }
    .slrsld-lock-list li { display: grid; grid-template-columns: 1rem minmax(0, 1fr); gap: 0.625rem; align-items: start; font-size: 0.8125rem; line-height: 1.45; color: #374151; }
    .slrsld-lock-list li i { margin-top: 0.1875rem; font-size: 0.875rem; color: var(--lk-c); }
    .slrsld-lock-actions { display: grid; gap: 0.375rem; width: 100%; margin-top: 1.25rem; }
    .slrsld-lock-primary,
    .slrsld-lock-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      border: 0;
      border-radius: 999px;
      font: inherit;
      cursor: pointer;
      transition: filter 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
    }
    .slrsld-lock-primary {
      min-height: 3rem;
      background: var(--lk-c);
      color: var(--lk-fg);
      font-size: 0.9375rem;
      font-weight: 700;
      box-shadow: 0 10px 24px color-mix(in srgb, var(--lk-c) 30%, transparent);
    }
    .slrsld-lock-primary:hover { filter: brightness(1.07); }
    .slrsld-lock-primary:active { transform: translateY(1px); }
    .slrsld-lock-primary i { font-size: 0.8125rem; }
    .slrsld-lock-secondary { min-height: 2.75rem; background: transparent; color: #4b5563; font-size: 0.875rem; font-weight: 600; }
    .slrsld-lock-secondary:hover { background: #f3f4f6; color: #111827; }
    .slrsld-lock-primary:focus-visible,
    .slrsld-lock-secondary:focus-visible { outline: 3px solid color-mix(in srgb, var(--lk-c) 45%, transparent); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) {
      .slrsld-lock-primary, .slrsld-lock-secondary { transition: none; }
    }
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

    /* Batas slider sudah terpakai */
    .slrsld-limit {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 0.5rem 0.625rem;
      margin-top: 0.75rem; padding: 0.75rem 1rem; border-radius: 1rem;
      background: #fff7ed; color: #9a3412; font-size: 0.75rem; line-height: 1.5;
    }
    .slrsld-limit > i { margin-top: 0.15rem; font-size: 0.8125rem; }
    .slrsld-limit p { margin: 0; font-weight: 600; }
    .slrsld-limit > button { grid-column: 2; justify-self: start; min-height: 2.25rem; }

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
