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

    /* Modal ubah slider: panel putih lebar, isi di atas latar krem lembut,
       setiap bagian kartu putih bernomor. Di layar lebar pratinjau menempel
       di kolom kiri. Lebar max-w-* bawaan modal kalah urutan di tailwind.css
       (max-w-lg selalu menang), jadi lebarnya ditulis di sini. */
    .slrsld-ed-panel { max-width: 62rem !important; background: #ffffff !important; }
    .slrsld-ed-panel #slrsld_editor_modal_body_section { background: #f6f4f1; }
    .slrsld-modal { display: grid; gap: 1rem; }
    .slrsld-ed { gap: 0.75rem; }
    .slrsld-ed-error { position: sticky; top: 0; z-index: 3; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1); }
    /* Satu kolom (di bawah 1024px): kolom pratinjau dan form dilebur
       (display: contents) supaya pratinjau bisa duduk di antara Gambar dan
       Desain. Ukuran kolom untuk @container diambil dari .slrsld-ed-layout. */
    .slrsld-ed-layout { display: grid; gap: 0.875rem; min-width: 0; container-type: inline-size; }
    .slrsld-ed-side, .slrsld-ed-main { display: contents; }
    .slrsld-ed-main > .slrsld-step { order: 3; }
    .slrsld-ed-main > .slrsld-step:first-child { order: 1; }
    .slrsld-ed-preview { order: 2; }

    .slrsld-ed-preview { gap: 0.625rem; padding: 0.875rem; border: 1px solid #ebe6df; border-radius: 1.25rem; background: #ffffff; }
    .slrsld-ed-preview-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .slrsld-ed-preview-title { font-size: 0.875rem; font-weight: 700; color: #111827; }
    .slrsld-ed-chip { padding: 0.1875rem 0.625rem; border-radius: 999px; background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.6875rem; font-weight: 600; white-space: nowrap; }
    .slrsld-ed-stage { padding: 0.5rem; border-radius: 1rem; background: linear-gradient(160deg, var(--slrs-tint), #f1eee9); }
    .slrsld-ed-empty {
      display: grid; place-items: center; align-content: center; gap: 0.375rem; width: 100%; max-width: 344px; height: 144px; margin: 0 auto;
      padding: 1rem; border: 1.5px dashed color-mix(in srgb, var(--slrs-c) 30%, #e2ddd6); border-radius: 12px;
      background: rgba(255, 255, 255, 0.7); color: var(--slrs-muted); font-size: 0.75rem; line-height: 1.45; text-align: center;
    }
    .slrsld-ed-empty > i { font-size: 1.125rem; color: var(--slrs-c); }
    .slrsld-ed-preview-note { margin: 0; font-size: 0.75rem; line-height: 1.45; color: var(--slrs-muted); text-align: center; }
    .slrsld-ed-side-note { display: none; margin: 0; padding: 0 0.5rem; font-size: 0.75rem; line-height: 1.5; color: var(--slrs-muted); text-align: center; }

    .slrsld-step {
      display: grid; gap: 0.875rem; min-width: 0; padding: 1rem; border: 1px solid #ebe6df; border-radius: 1.25rem;
      background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    }
    .slrsld-step-head { display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 0.75rem; align-items: center; }
    .slrsld-step-num {
      width: 2rem; height: 2rem; display: grid; place-items: center; border-radius: 0.75rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.8125rem; font-weight: 800;
    }
    .slrsld-step-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrsld-step-title { margin: 0; font-size: 0.9375rem; font-weight: 700; line-height: 1.3; color: #111827; }
    .slrsld-step-text { margin: 0; font-size: 0.75rem; line-height: 1.4; color: var(--slrs-muted); }

    .slrsld-field { display: grid; gap: 0.375rem; min-width: 0; align-content: start; }
    .slrsld-label { font-size: 0.75rem; font-weight: 600; color: #374151; }
    .slrsld-label-need { font-weight: 400; color: var(--slrs-muted); }
    .slrsld-input {
      width: 100%; min-width: 0; min-height: 2.75rem; padding: 0.5rem 0.875rem; border-radius: 0.875rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.875rem; line-height: 1.4; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .slrsld-input.is-short { max-width: 8rem; }
    .slrsld-input::placeholder { color: #a39b92; }
    .slrsld-input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slrsld-input[aria-invalid="true"] { border-color: var(--pb-danger, #b91c1c); }
    textarea.slrsld-input { min-height: 5rem; resize: vertical; line-height: 1.5; }
    .slrsld-hint { margin: 0; font-size: 0.75rem; line-height: 1.45; color: var(--slrs-muted); }
    .slrsld-pair { display: grid; gap: 0.875rem; }

    /* Pilihan desain dengan gambar kecilnya */
    .slrsld-designs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; }
    .slrsld-design {
      position: relative; display: grid; align-content: start; gap: 0.5rem; padding: 0.5rem 0.5rem 0.625rem; text-align: left;
      border: 1.5px solid #e7e2db; border-radius: 1rem; background: #ffffff; color: inherit; font: inherit; cursor: pointer;
      transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
    }
    .slrsld-design:hover { border-color: color-mix(in srgb, var(--slrs-c) 45%, #e7e2db); }
    .slrsld-design:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrsld-design.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); box-shadow: 0 0 0 3px color-mix(in srgb, var(--slrs-c) 14%, transparent); }
    .slrsld-design-name { padding-inline: 0.125rem; font-size: 0.8125rem; font-weight: 600; line-height: 1.3; color: #1f2937; }
    .slrsld-design.is-active .slrsld-design-name { color: var(--slrs-ink); }
    .slrsld-design-check {
      position: absolute; top: -0.5rem; right: -0.5rem; width: 1.375rem; height: 1.375rem; border-radius: 999px;
      background: #ffffff; color: var(--slrs-c); font-size: 1.375rem; box-shadow: 0 0 0 2px #ffffff, 0 4px 10px rgba(15, 23, 42, 0.16);
      opacity: 0; transform: scale(0.6);
      transition: opacity 0.15s ease, transform 0.15s ease;
    }
    .slrsld-design.is-active .slrsld-design-check { opacity: 1; transform: scale(1); }
    .slrsld-ed-design-hint { margin: 0; }

    .slrsld-art { position: relative; display: block; width: 100%; aspect-ratio: 16 / 7; overflow: hidden; border-radius: 0.625rem; background: #f1f3f5; }
    .slrsld-art > span, .slrsld-art-card > span { position: absolute; display: block; }
    .slrsld-art-photo {
      background:
        radial-gradient(circle at 78% 30%, rgba(255, 255, 255, 0.75) 0 7%, transparent 8%),
        linear-gradient(160deg, color-mix(in srgb, var(--slrs-c) 40%, #ffffff) 0%, var(--slrs-c) 55%, var(--slrs-ink) 100%);
    }
    .slrsld-art-line { height: 9%; border-radius: 999px; }
    .slrsld-art-pill { width: 22%; height: 14%; border-radius: 999px; }
    .slrsld-art.is-full_image .slrsld-art-photo { inset: 0; }
    .slrsld-art.is-elegant_gradient { background: linear-gradient(115deg, var(--slrs-ink), var(--slrs-c)); }
    .is-elegant_gradient .slrsld-art-photo { top: 14%; right: 6%; bottom: 14%; width: 34%; border-radius: 0.375rem; }
    .is-elegant_gradient .slrsld-art-line, .is-elegant_gradient .slrsld-art-pill { left: 8%; background: rgba(255, 255, 255, 0.92); }
    .is-elegant_gradient .slrsld-art-line.is-1 { top: 24%; width: 38%; }
    .is-elegant_gradient .slrsld-art-line.is-2 { top: 42%; width: 26%; opacity: 0.6; }
    .is-elegant_gradient .slrsld-art-pill { top: 62%; opacity: 0.45; }
    .is-glassmorphism .slrsld-art-photo { inset: 0; }
    .is-glassmorphism .slrsld-art-card {
      top: 14%; bottom: 14%; left: 7%; width: 48%; border-radius: 0.375rem;
      background: rgba(255, 255, 255, 0.72); border: 1px solid rgba(255, 255, 255, 0.85); box-shadow: 0 4px 10px rgba(15, 23, 42, 0.14);
    }
    .is-glassmorphism .slrsld-art-card > span { left: 12%; background: color-mix(in srgb, var(--slrs-ink) 80%, transparent); }
    .is-glassmorphism .slrsld-art-line.is-1 { top: 20%; width: 66%; height: 12%; }
    .is-glassmorphism .slrsld-art-line.is-2 { top: 42%; width: 46%; height: 12%; opacity: 0.5; }
    .is-glassmorphism .slrsld-art-pill { top: 64%; width: 36%; height: 18%; background: var(--slrs-c); }
    .slrsld-art.is-minimal_product { background: #ffffff; box-shadow: inset 0 0 0 1px #e7e2db; }
    .is-minimal_product .slrsld-art-photo { top: 0; right: 0; bottom: 0; width: 46%; }
    .is-minimal_product .slrsld-art-line, .is-minimal_product .slrsld-art-pill { left: 8%; }
    .is-minimal_product .slrsld-art-line { background: #cbd2da; }
    .is-minimal_product .slrsld-art-line.is-1 { top: 24%; width: 34%; background: #4b5563; }
    .is-minimal_product .slrsld-art-line.is-2 { top: 42%; width: 26%; }
    .is-minimal_product .slrsld-art-pill { top: 62%; background: var(--slrs-c); }

    /* Animasi: pilihan bulat */
    .slrsld-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .slrsld-chip { position: relative; cursor: pointer; }
    .slrsld-chip input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .slrsld-chip span {
      display: inline-flex; align-items: center; min-height: 2.25rem; padding: 0.375rem 0.875rem; border-radius: 999px;
      border: 1px solid #e2ddd6; background: #ffffff; color: #374151; font-size: 0.8125rem; font-weight: 500;
      transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
    }
    .slrsld-chip:hover span { border-color: color-mix(in srgb, var(--slrs-c) 45%, #e2ddd6); }
    .slrsld-chip input:checked + span { border-color: var(--slrs-c); background: var(--slrs-c); color: var(--slr-header-fg, #ffffff); font-weight: 600; }
    .slrsld-chip input:focus-visible + span { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }

    /* Unggah gambar */
    .slrsld-upload {
      display: grid; gap: 0.75rem; padding: 0.625rem; border-radius: 1.125rem;
      border: 1.5px dashed color-mix(in srgb, var(--slrs-c) 35%, #e2ddd6); background: #fbfaf8;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .slrsld-upload.has-image { border-style: solid; border-color: #ebe6df; }
    .slrsld-upload.is-dragging { border-color: var(--slrs-c); background: var(--slrs-tint); }
    .slrsld-upload.is-missing { border-color: var(--pb-danger, #b91c1c); background: color-mix(in srgb, var(--pb-danger, #b91c1c) 5%, #ffffff); }
    .slrsld-upload-thumb {
      position: relative; display: grid; place-items: center; width: 100%; aspect-ratio: 1600 / 670; overflow: hidden;
      border-radius: 0.875rem; background: #ffffff; cursor: pointer;
    }
    .slrsld-upload-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; transition: opacity 0.15s ease; }
    .slrsld-upload.is-busy .slrsld-upload-thumb img { opacity: 0.55; }
    .slrsld-upload-empty { display: grid; justify-items: center; gap: 0.25rem; padding: 0.75rem; text-align: center; color: var(--slrs-muted); }
    .slrsld-upload-empty > i {
      width: 2.75rem; height: 2.75rem; margin-bottom: 0.25rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-c); font-size: 1.125rem;
    }
    .slrsld-upload-empty-title { font-size: 0.8125rem; font-weight: 600; color: #374151; }
    .slrsld-upload-empty-text { font-size: 0.75rem; }
    .slrsld-upload-bar { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem; padding: 0 0.125rem 0.125rem; }
    .slrsld-file-input { position: absolute; width: 1px; height: 1px; margin: 0; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; opacity: 0; }
    .slrsld-upload-button {
      display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.5rem; padding: 0.5rem 1rem; border-radius: 999px;
      background: var(--slrs-c); color: var(--slr-header-fg, #ffffff); font-size: 0.8125rem; font-weight: 600; cursor: pointer;
      box-shadow: 0 6px 16px color-mix(in srgb, var(--slrs-c) 26%, transparent); transition: filter 0.15s ease;
    }
    .slrsld-upload-button:hover { filter: brightness(1.07); }
    .slrsld-upload-button > i { font-size: 0.75rem; }
    .slrsld-file-input:focus-visible + .slrsld-upload-button { outline: 3px solid color-mix(in srgb, var(--slrs-c) 45%, transparent); outline-offset: 2px; }
    .slrsld-upload-status { flex: 1 1 10rem; min-width: 0; font-size: 0.75rem; line-height: 1.45; color: var(--slrs-muted); }
    .slrsld-upload-status[data-state="busy"] { color: var(--slrs-ink); font-weight: 600; }
    .slrsld-upload-status[data-state="ok"] { color: #15803d; font-weight: 600; }
    .slrsld-upload-status[data-state="error"] { color: var(--pb-danger, #b91c1c); font-weight: 600; }

    /* Alamat dan keterangan gambar (lipat) */
    .slrsld-more { border: 1px solid #ebe6df; border-radius: 1rem; background: #fbfaf8; }
    .slrsld-more > summary {
      display: flex; align-items: center; gap: 0.625rem; min-height: 2.75rem; padding: 0.5rem 0.875rem; border-radius: 1rem;
      list-style: none; cursor: pointer; font-size: 0.8125rem; font-weight: 600; color: #374151;
    }
    .slrsld-more > summary::-webkit-details-marker { display: none; }
    .slrsld-more > summary > i:first-child { font-size: 0.8125rem; color: var(--slrs-c); }
    .slrsld-more > summary > span { flex: 1; min-width: 0; }
    .slrsld-more > summary:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrsld-more-chevron { font-size: 0.75rem; color: var(--slrs-muted); transition: transform 0.15s ease; }
    .slrsld-more[open] .slrsld-more-chevron { transform: rotate(180deg); }
    .slrsld-more-body { display: grid; gap: 0.875rem; padding: 0 0.875rem 0.875rem; }

    /* Tampilkan di Beranda: sakelar */
    .slrsld-switch {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.75rem 0.875rem;
      border: 1px solid #ebe6df; border-radius: 1rem; background: #fbfaf8; cursor: pointer;
    }
    .slrsld-switch-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrsld-switch-title { font-size: 0.8125rem; font-weight: 600; color: #1f2937; }
    .slrsld-switch-input {
      -webkit-appearance: none; appearance: none; position: relative; flex: none; width: 2.75rem; height: 1.5rem; margin: 0;
      border-radius: 999px; background: #d1d5db; cursor: pointer; transition: background-color 0.15s ease;
    }
    .slrsld-switch-input::before {
      content: ""; position: absolute; top: 0.1875rem; left: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 999px;
      background: #ffffff; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25); transition: transform 0.15s ease;
    }
    .slrsld-switch-input:checked { background: var(--slrs-c); }
    .slrsld-switch-input:checked::before { transform: translateX(1.25rem); }
    .slrsld-switch-input:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }

    @container (min-width: 30rem) {
      .slrsld-designs { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrsld-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      /* Kotak unggah berdampingan dengan tombolnya, tidak memenuhi lebar. */
      .slrsld-upload { grid-template-columns: 15rem minmax(0, 1fr); align-items: center; }
      .slrsld-upload-bar { flex-direction: column; align-items: flex-start; }
      .slrsld-upload-status { flex: none; }
      .slrsld-upload-empty { gap: 0.125rem; padding: 0.5rem; }
      .slrsld-upload-empty > i { width: 2rem; height: 2rem; font-size: 0.875rem; }
      .slrsld-upload-empty-text { display: none; }
    }
    @media (min-width: 1024px) {
      .slrsld-ed-layout { grid-template-columns: 23.5rem minmax(0, 1fr); align-items: start; gap: 1rem; }
      .slrsld-ed-side, .slrsld-ed-main { display: grid; gap: 0.875rem; min-width: 0; align-content: start; }
      .slrsld-ed-main { container-type: inline-size; }
      .slrsld-ed-side { position: sticky; top: 0; }
      .slrsld-ed-preview, .slrsld-ed-main > .slrsld-step, .slrsld-ed-main > .slrsld-step:first-child { order: 0; }
      .slrsld-ed-side-note { display: block; }
    }
    @media (prefers-reduced-motion: reduce) {
      .slrsld-design, .slrsld-design-check, .slrsld-chip span, .slrsld-switch-input, .slrsld-switch-input::before, .slrsld-more-chevron { transition: none; }
    }

    .slrsld-preview { display: grid; gap: 0.5rem; min-width: 0; }
    .slrsld-preview .pb-slider-banner { margin: 0; }
    /* Bingkai pratinjau seukuran slider di Beranda HP pembeli (344 x 144,
       buyer/components/buyerMobileHome.js .byrm-slider). */
    .slrsld-frame { width: 100%; max-width: 344px; margin: 0 auto; }
    .slrsld-frame .pb-slider-banner.pb-slider-context-buyer { aspect-ratio: auto; height: 144px; min-height: 0; border-radius: 12px; box-shadow: none; }
    .slrsld-frame .pb-slider-banner .pb-slider-item { flex-basis: 100%; border-radius: 12px; }
    .slrsld-frame .pb-slider-banner .pb-slider-dots { display: none; }

    @media (min-width: 640px) {
      .slrsld-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slrsld-head > button { width: auto; }
      .slrsld-row { grid-template-columns: 8rem minmax(0, 1fr) auto; align-items: center; }
      .slrsld-thumb { width: 8rem; }
      .slrsld-actions { grid-column: auto; justify-content: flex-end; max-width: 22rem; }
      .slrsld-order { margin-left: 0; }
    }
  `;
  document.head.append(style);
}
