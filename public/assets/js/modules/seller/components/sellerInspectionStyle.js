const STYLE_ID = "slri_inspection_style";

/**
 * Gaya halaman Inspeksi seller (pages/inspectionPage.js) dan modal
 * checklist-nya.
 *
 * Halaman memakai kerangka "Showroom Saya" (kelas .slrs-* dari
 * sellerShowroomView.js: judul, kartu bagian, pil) supaya kedua halaman
 * seragam, dan ikut warna header showroom (--slr-header-*). Di sini hanya
 * bagian yang khusus Inspeksi. Modal dirender di luar .slrs, jadi
 * variabel warnanya ditulis ulang di .slri-modal (kelas .slrs-pill sendiri
 * berlaku global).
 */
export function ensureSellerInspectionStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slri-modal {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
      container: slri-modal / inline-size;
    }
    .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }

    /* Pesan */
    .slri-alert {
      display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.75rem; padding: 0.875rem 1rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 30%, #ffffff);
      background: color-mix(in srgb, var(--pb-warning, #b45309) 8%, #ffffff);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 78%, #000000); font-size: 0.75rem; font-weight: 600; line-height: 1.5;
    }
    .slri-alert-icon { flex: none; margin-top: 0.1rem; font-size: 0.9375rem; }
    .slri-alert-copy { display: grid; gap: 0.25rem; min-width: 0; flex: 1 1 14rem; }
    .slri-alert-title { font-size: 0.8125rem; font-weight: 600; }
    .slri-msg { padding: 0.75rem 1rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; }
    .slri-msg.is-notice {
      border: 1px solid color-mix(in srgb, var(--pb-success, #15803d) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-success, #15803d) 8%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 84%, #000000);
    }
    .slri-msg.is-error {
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }

    .slri-layout { display: grid; gap: 1rem; min-width: 0; align-items: start; }

    /* Cari dan saring */
    .slri-tools { display: grid; gap: 0.625rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slri-search { position: relative; display: block; min-width: 0; }
    .slri-search > i { position: absolute; left: 0.9rem; top: 50%; transform: translateY(-50%); color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none; }
    .slri-search input {
      width: 100%; min-height: 2.75rem; padding: 0.5rem 1rem 0.5rem 2.4rem; border-radius: 999px;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 600; outline: none;
    }
    .slri-search input::placeholder { color: var(--slrs-muted); font-weight: 500; }
    .slri-search input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slri-chips { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slri-chip {
      flex: none; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.25rem; padding: 0.375rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.75rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slri-chip:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slri-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slri-chip.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600; }
    .slri-chip-count { min-width: 1.25rem; padding: 0.0625rem 0.375rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.6875rem; font-weight: 600; text-align: center; }
    .slri-chip.is-active .slri-chip-count { background: #ffffff; }

    /* Daftar mobil */
    .slri-cars { display: grid; min-width: 0; margin-bottom: -0.75rem; container: slri-cars / inline-size; }
    .slri-car { padding: 0.375rem 0; border-top: 1px solid var(--slrs-line); }
    .slri-car[hidden] { display: none; }
    /* Bila ada tombol pindah halaman, daftar tidak menempel ke bawah kartu. */
    .slri-cars:has(+ .slri-pager-host:not(:empty)) { margin-bottom: 0; }
    .slri-pager-host:not(:empty) { padding-bottom: 0.75rem; }
    .slri-car-btn {
      display: grid; grid-template-columns: 2.75rem minmax(0, 1fr) auto; gap: 0.75rem; align-items: center;
      width: calc(100% + 1rem); margin: 0 -0.5rem; padding: 0.5rem; border: 0; border-radius: 0.875rem;
      background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background 0.15s ease;
    }
    .slri-car-btn:hover { background: var(--slrs-soft); }
    .slri-car-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 0; }
    .slri-car-icon {
      display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 0.875rem;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1rem;
    }
    .slri-car-icon.is-warn { background: color-mix(in srgb, var(--pb-warning, #b45309) 14%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 80%, #000000); }
    .slri-car-icon.is-ok { background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 85%, #000000); }
    .slri-car-copy { display: grid; gap: 0.1875rem; min-width: 0; }
    .slri-car-title { font-size: 0.875rem; line-height: 1.35; font-weight: 600; overflow-wrap: anywhere; }
    .slri-car-meta { font-size: 0.75rem; font-weight: 600; line-height: 1.45; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slri-car-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; margin-top: 0.25rem; }
    .slri-tag { font-size: 0.6875rem; font-weight: 400; color: var(--slrs-muted); }
    .slri-car-go { display: inline-flex; align-items: center; gap: 0.375rem; color: var(--slrs-ink); font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
    .slri-car-go-label { display: none; }
    .slri-empty { display: grid; justify-items: center; gap: 0.5rem; padding: 1.5rem 0.5rem 2rem; text-align: center; border-top: 1px solid var(--slrs-line); }
    .slri-empty[hidden] { display: none; }
    .slri-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem; }
    .slri-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slri-empty-text { max-width: 22rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; color: var(--slrs-muted); }

    /* Checklist showroom */
    .slri-cats { display: grid; margin: 0; padding: 0; list-style: none; }
    .slri-cat {
      display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
      padding: 0.625rem 0; border-top: 1px solid var(--slrs-line); font-size: 0.8125rem; font-weight: 500;
    }
    .slri-cat span:first-child { min-width: 0; overflow-wrap: anywhere; }
    .slri-cat-count { flex: none; font-size: 0.6875rem; font-weight: 500; color: var(--slrs-muted); }
    .slri-master-foot { display: grid; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slri-master-foot > button { width: 100%; }

    /* Versi inspeksi (input checklist / upload file) */
    .slri-modes { display: grid; gap: 0.5rem; }
    .slri-mode {
      display: grid; grid-template-columns: 2.5rem minmax(0, 1fr) 1.25rem; align-items: center; gap: 0.75rem;
      width: 100%; padding: 0.75rem 0.875rem; border: 1px solid var(--slrs-line); border-radius: 1rem;
      background: var(--pb-surface-card, #ffffff); color: inherit; font: inherit; text-align: left; cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slri-mode:hover:not(:disabled) { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slri-mode:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slri-mode:disabled { cursor: default; }
    .slri-mode:disabled:not(.is-active) { opacity: 0.6; }
    .slri-mode.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); }
    .slri-mode-icon {
      display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1rem;
    }
    .slri-mode.is-active .slri-mode-icon { background: #ffffff; color: var(--slrs-ink); }
    .slri-mode-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slri-mode-label { font-size: 0.875rem; font-weight: 600; }
    .slri-mode.is-active .slri-mode-label { color: var(--slrs-ink); }
    .slri-mode-help { font-size: 0.75rem; font-weight: 500; line-height: 1.45; color: var(--slrs-muted); }
    .slri-mode-mark { color: var(--slrs-ink); font-size: 1rem; }
    @container slrs (min-width: 640px) {
      .slri-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    /* Modal Upload Inspeksi */
    .slri-upload { display: grid; gap: 0.875rem; min-width: 0; }
    .slri-drop {
      display: grid; justify-items: center; gap: 0.375rem; padding: 1.25rem 1rem; text-align: center;
      border: 1.5px dashed color-mix(in srgb, var(--slrs-c) 35%, var(--slrs-line)); border-radius: 1.125rem;
      background: var(--pb-surface-card, #ffffff); transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slri-drop.is-over { border-color: var(--slrs-c); background: var(--slrs-tint); }
    .slri-drop.is-full { border-style: solid; border-color: var(--slrs-line); background: var(--slrs-soft); }
    .slri-drop-icon {
      display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 1.125rem;
    }
    .slri-drop-title { font-size: 0.875rem; font-weight: 600; }
    .slri-drop-note { max-width: 24rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; color: var(--slrs-muted); }
    .slri-drop > button { margin-top: 0.375rem; min-width: 9rem; }
    .slri-progress { display: grid; gap: 0.375rem; padding: 0.75rem 1rem; border-radius: 1rem; background: var(--slrs-soft); }
    .slri-progress[hidden] { display: none; }
    .slri-progress-text { font-size: 0.75rem; font-weight: 600; }
    .slri-progress-bar { height: 0.375rem; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--slrs-c) 16%, #ffffff); }
    .slri-progress-fill { display: block; width: 0; height: 100%; border-radius: inherit; background: var(--slrs-ink); transition: width 0.2s ease; }
    .slri-files-head { display: flex; align-items: baseline; justify-content: space-between; gap: 0.75rem; }
    .slri-files-count { font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); }
    .slri-files-empty {
      padding: 1rem; border-radius: 1rem; background: var(--slrs-soft); text-align: center;
      font-size: 0.75rem; font-weight: 500; line-height: 1.5; color: var(--slrs-muted);
    }
    .slri-files { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; }
    .slri-file {
      position: relative; display: grid; align-content: start; gap: 0.375rem; min-width: 0; padding: 0.5rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--pb-surface-card, #ffffff);
    }
    .slri-file-thumb {
      display: grid; place-items: center; width: 100%; aspect-ratio: 4 / 3; padding: 0; border: 0; border-radius: 0.75rem;
      overflow: hidden; background: var(--slrs-soft); color: var(--slrs-muted); cursor: pointer; text-decoration: none;
    }
    .slri-file-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slri-file-thumb:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slri-file.is-pdf .slri-file-thumb {
      align-content: center; gap: 0.25rem; font-size: 1.5rem;
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 7%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 80%, #000000);
    }
    .slri-file-badge { font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.04em; }
    .slri-file-meta { display: grid; gap: 0.0625rem; min-width: 0; padding: 0 2.25rem 0 0.125rem; }
    .slri-file:has(.slri-file-confirm) .slri-file-meta { padding-right: 0.125rem; }
    .slri-file-name { overflow: hidden; font-size: 0.75rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
    .slri-file-size { font-size: 0.6875rem; font-weight: 500; color: var(--slrs-muted); }
    .slri-file-del {
      position: absolute; right: 0.5rem; bottom: 0.5rem; display: grid; place-items: center; width: 2rem; height: 2rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: #ffffff; color: var(--pb-danger, #b91c1c);
      font-size: 0.8125rem; cursor: pointer;
    }
    .slri-file-del:hover:not(:disabled) { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff); }
    .slri-file-del:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slri-file-del:disabled { opacity: 0.5; cursor: default; }
    .slri-file-confirm { display: grid; gap: 0.375rem; }
    .slri-file-confirm-text { font-size: 0.75rem; font-weight: 600; }
    .slri-file-confirm-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.375rem; }
    .slri-file-confirm-row > button { width: 100%; min-height: 2.25rem; padding: 0 0.5rem; }

    @container slrs (min-width: 900px) {
      .slri-layout { grid-template-columns: minmax(0, 1fr) 18.5rem; gap: 1.25rem; }
      .slri-layout.is-single { grid-template-columns: minmax(0, 1fr); }
      .slri-side { position: sticky; top: 1rem; }
    }
    @container slri-cars (min-width: 30rem) {
      .slri-car-go { padding: 0.5rem 0.875rem; border-radius: 999px; background: var(--slrs-tint); }
      .slri-car-go-label { display: inline; }
      .slri-car-btn:hover .slri-car-go { background: color-mix(in srgb, var(--slrs-c) 18%, #ffffff); }
    }

    /* Modal checklist */
    .slri-modal { display: grid; gap: 1rem; min-width: 0; }
    .slri-unit {
      display: grid; gap: 0.5rem; padding: 0.875rem 1rem; border-radius: 1rem; background: var(--slrs-soft);
    }
    .slri-unit-meta { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted); }
    .slri-unit-meta span { display: inline-flex; align-items: center; gap: 0.375rem; }
    .slri-unit-tags { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slri-box {
      display: grid; gap: 0.625rem; min-width: 0; padding: 1rem; border: 1px solid var(--slrs-line); border-radius: 1.125rem;
      background: var(--pb-surface-card, #ffffff);
    }
    .slri-box-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 0.75rem; }
    .slri-box-title { font-size: 0.9375rem; font-weight: 600; }
    .slri-box-note { font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); }
    .slri-label { font-size: 0.75rem; font-weight: 600; }
    .slri-field {
      width: 100%; min-width: 0; padding: 0.625rem 0.875rem; border-radius: 0.875rem; resize: vertical;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 500; line-height: 1.5; outline: none;
    }
    .slri-field::placeholder { color: var(--slrs-muted); }
    .slri-field:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slri-items { display: grid; }
    .slri-item { display: grid; gap: 0.5rem; padding: 0.875rem 0; border-top: 1px solid var(--slrs-line); }
    .slri-item:last-child { padding-bottom: 0; }
    .slri-item-name { font-size: 0.8125rem; font-weight: 600; overflow-wrap: anywhere; }
    .slri-item-desc { font-size: 0.75rem; font-weight: 500; line-height: 1.5; color: var(--slrs-muted); }
    .slri-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.375rem; }
    .slri-option {
      display: flex; align-items: center; gap: 0.5rem; min-width: 0; min-height: 2.5rem; padding: 0.375rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; background: var(--pb-surface-card, #ffffff);
      font-size: 0.75rem; font-weight: 500; cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slri-option input { flex: none; width: 1rem; height: 1rem; margin: 0; accent-color: var(--slri-opt, var(--slrs-c)); }
    .slri-option:has(:focus-visible) { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slri-option.is-good { --slri-opt: var(--pb-success, #15803d); }
    .slri-option.is-fair { --slri-opt: var(--pb-warning, #b45309); }
    .slri-option.is-bad { --slri-opt: var(--pb-danger, #b91c1c); }
    .slri-option.is-not_available { --slri-opt: #475569; }
    .slri-option:has(:checked) {
      border-color: var(--slri-opt); background: color-mix(in srgb, var(--slri-opt) 10%, #ffffff);
      color: color-mix(in srgb, var(--slri-opt) 82%, #000000);
    }
    .slri-notes { display: grid; gap: 0.25rem; }
    .slri-notes .slri-field { field-sizing: content; min-height: 2.625rem; max-height: 10rem; }
    .slri-notes-label { font-size: 0.6875rem; font-weight: 500; color: var(--slrs-muted); }
    .slri-legacy { border-color: color-mix(in srgb, var(--pb-warning, #b45309) 30%, #ffffff); background: color-mix(in srgb, var(--pb-warning, #b45309) 6%, #ffffff); }
    .slri-legacy-item { display: grid; gap: 0.375rem; padding: 0.75rem 0; border-top: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 20%, #ffffff); }
    .slri-actions {
      position: sticky; bottom: -1.25rem; z-index: 2; display: grid; gap: 0.5rem; margin: 0 -1.25rem -1.25rem; padding: 0.75rem 1.25rem 1rem;
      border-top: 1px solid var(--slrs-line); background: color-mix(in srgb, var(--pb-surface-card, #ffffff) 94%, transparent);
      backdrop-filter: blur(8px);
    }
    .slri-actions-row { display: grid; gap: 0.5rem; }
    .slri-actions-row > button { width: 100%; }
    .slri-actions .slri-actions-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .slri-actions .slri-close { display: none; }
    .slri-start { display: grid; justify-items: center; gap: 0.625rem; padding: 1.5rem 1rem; text-align: center; border: 1px dashed var(--slrs-line); border-radius: 1.125rem; background: var(--pb-surface-card, #ffffff); }
    .slri-start .slri-actions-row { width: 100%; max-width: 26rem; margin-top: 0.25rem; }

    @container slri-modal (min-width: 520px) {
      .slri-files { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slri-options { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slri-actions-row, .slri-actions .slri-actions-row { display: flex; flex-wrap: wrap; justify-content: flex-end; }
      .slri-actions .slri-close { display: inline-flex; }
      .slri-actions-row > button { width: auto; }
      .slri-start .slri-actions-row { justify-content: center; }
    }
    @container slri-modal (min-width: 680px) {
      .slri-files { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    @media (min-width: 640px) {
      .slri-actions { margin: 0 -1.5rem -1.25rem; padding: 0.75rem 1.5rem 1rem; }
    }
  `;
  document.head.append(style);
}
