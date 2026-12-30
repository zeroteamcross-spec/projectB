import { compactStatTilesCss } from "./sellerStatTiles.js";

const STYLE_ID = "slraf_marketing_style";

/**
 * Gaya halaman Marketing (pages/affiliatesModalPage.js) dan Komisi Marketing
 * (pages/affiliateCommissionsPage.js), termasuk modal-modalnya.
 *
 * Kerangkanya memakai .slrs-* dari sellerShowroomView.js (judul, kartu
 * bagian, pil, tombol tenang) dan ikut warna header showroom
 * (--slr-header-*). Di sini hanya bagian khusus kedua halaman ini. Modal
 * dirender di luar .slrs, jadi variabel warnanya ditulis ulang di
 * .slraf-modal.
 */
export function ensureSellerMarketingStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slraf .slrs-pill.is-muted, .slraf-modal .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }

    /* Judul halaman dan tombol utamanya */
    .slraf-head { display: grid; gap: 0.75rem; }
    .slraf-head > button { width: 100%; }
    .slraf .slraf-main-btn, .slraf-modal .slraf-main-btn { min-height: 2.75rem; padding-inline: 1.25rem; }
    .slraf .slraf-quiet-btn, .slraf-modal .slraf-quiet-btn { min-height: 2.5rem; padding-inline: 1rem; }

    .slraf-msg { padding: 0.75rem 1rem; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }
    .slraf-msg.is-error {
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }
    .slraf-msg.is-warn {
      border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 30%, #ffffff);
      background: color-mix(in srgb, var(--pb-warning, #b45309) 8%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 80%, #000000);
    }
    .slraf-stack { display: grid; gap: 1rem; min-width: 0; }

    /* Ringkasan halaman Marketing: petak berwarna penuh, pola yang sama
       dengan Ringkasan di Transaksi (sellerTransactionsStyle.js). Total
       komisi memakai warna showroom dan jadi kartu utama; warna lain sudah
       diuji >= 4.5:1 terhadap teks putih. HP: bertumpuk, angka di kanan;
       lebih lebar: tiga kolom dengan kartu utama sebaris penuh; paling
       lebar: satu baris. */
    .slraf-tiles { display: grid; gap: 0.625rem; margin: 0.25rem 0 0.5rem; min-width: 0; }
    .slraf-tile {
      position: relative; isolation: isolate; overflow: hidden;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.125rem 0.75rem;
      min-width: 0; margin: 0; padding: 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
      background: linear-gradient(135deg, var(--slraf-from) 0%, var(--slraf-to) 100%);
      box-shadow: 0 14px 26px -18px var(--slraf-from);
    }
    .slraf-tile[data-tone="total"] { --slraf-from: #4338ca; --slraf-to: #7c3aed; }
    .slraf-tile[data-tone="active"] { --slraf-from: #047857; --slraf-to: #0f766e; }
    .slraf-tile[data-tone="clicks"] { --slraf-from: #c2410c; --slraf-to: #e11d48; }
    .slraf-tile[data-tone="main"] {
      --slraf-from: color-mix(in srgb, var(--slrs-c) 80%, #000000);
      background: linear-gradient(120deg, var(--slrs-c) 0%, color-mix(in srgb, var(--slrs-c) 80%, #000000) 60%, var(--slrs-c2) 100%);
      grid-template-columns: minmax(0, 1fr); align-items: start; gap: 0.25rem; padding: 1rem 1rem 1.125rem;
      container-type: inline-size;
    }
    .slraf-tile::before, .slraf-tile[data-tone="main"]::after {
      content: ""; position: absolute; z-index: -1; border-radius: 999px; pointer-events: none;
    }
    .slraf-tile::before {
      top: -4.5rem; right: -3rem; width: 11rem; height: 11rem;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%);
    }
    .slraf-tile[data-tone="main"]::after { top: -6rem; right: -4rem; width: 10rem; height: 10rem; border: 1px solid rgba(255, 255, 255, 0.24); }
    .slraf-tile-mark {
      position: absolute; z-index: -1; right: -0.5rem; bottom: -1rem; font-size: 4.5rem; line-height: 1;
      color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
    }
    /* HP: angka petak kecil di kanan, jadi hiasan di sana disembunyikan. */
    .slraf-tile:not([data-tone="main"]) .slraf-tile-mark { display: none; }
    .slraf-tile[data-tone="main"] .slraf-tile-mark { right: -1.25rem; }
    .slraf-tile-label { grid-column: 1; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.8125rem; line-height: 1.35; font-weight: 600; }
    .slraf-tile-icon {
      flex: none; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.2); color: #ffffff; font-size: 0.8125rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
    }
    .slraf-tile-value {
      grid-column: 2; grid-row: 1 / span 2; margin: 0; font-size: 1.375rem; line-height: 1.2; font-weight: 800;
      font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap;
    }
    .slraf-tile[data-tone="main"] .slraf-tile-value {
      grid-column: 1; grid-row: auto; margin-top: 0.25rem; font-size: clamp(1.25rem, 9.5cqi, 1.75rem);
      text-align: left; white-space: normal; overflow-wrap: anywhere;
    }
    .slraf-tile-help { grid-column: 1; margin: 0; padding-left: 2.25rem; font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: rgba(255, 255, 255, 0.9); }
    .slraf-tile[data-tone="main"] .slraf-tile-help { padding-left: 0; }
    .slraf-card-foot { display: grid; gap: 0.75rem; margin-top: 0.25rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slraf-card-foot > button { width: 100%; }
    .slraf-hint { font-size: 0.75rem; font-weight: 400; line-height: 1.5; color: var(--slrs-muted); }

    /* Penjelasan yang bisa dibuka-tutup */
    .slraf-explain { border-top: 1px solid var(--slrs-line); margin-bottom: -0.75rem; }
    .slraf-explain > summary {
      display: flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; padding: 0.5rem 0; list-style: none; cursor: pointer;
      font-size: 0.8125rem; font-weight: 500; color: var(--slrs-ink);
    }
    .slraf-explain > summary::-webkit-details-marker { display: none; }
    .slraf-explain > summary:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.5rem; }
    .slraf-explain > summary > i { flex: none; color: var(--slrs-muted); font-size: 0.875rem; }
    .slraf-explain > summary > .slraf-explain-chev { margin-left: auto; font-size: 0.75rem; transition: transform 0.15s ease; }
    .slraf-explain[open] > summary > .slraf-explain-chev { transform: rotate(90deg); }
    .slraf-explain-body { display: grid; gap: 0.5rem; padding: 0 0 1rem 1.375rem; font-size: 0.75rem; font-weight: 400; line-height: 1.55; color: var(--slrs-muted); }
    .slraf-explain-body strong { font-weight: 600; color: var(--pb-text, #1c1917); }

    /* Cari dan saring */
    .slraf-tools { display: grid; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slraf-search { position: relative; display: block; min-width: 0; }
    .slraf-search > i { position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%); color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none; }
    .slraf-search input {
      width: 100%; min-height: 2.75rem; padding: 0.5rem 1rem 0.5rem 2.375rem; border-radius: 999px;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 500; outline: none;
    }
    .slraf-search input::placeholder { color: var(--slrs-muted); font-weight: 400; }
    .slraf-search input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slraf-filters { display: grid; gap: 0.5rem; }
    .slraf-chips { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slraf-chip {
      flex: none; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.5rem; padding: 0.25rem 0.875rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.75rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slraf-chip:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slraf-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slraf-chip.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600; }
    .slraf-chip-count { min-width: 1.25rem; padding: 0 0.375rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.6875rem; line-height: 1.125rem; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
    .slraf-chip.is-active .slraf-chip-count { background: #ffffff; }
    .slraf-selects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
    .slraf-select { display: grid; gap: 0.25rem; min-width: 0; font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }
    .slraf-select select {
      width: 100%; min-width: 0; min-height: 2.5rem; padding: 0 0.75rem; border: 1px solid var(--slrs-line); border-radius: 999px;
      background: var(--pb-surface-card, #ffffff); color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 500;
    }
    .slraf-select select:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }

    /* Daftar (marketing dan aturan khusus) */
    .slraf-rows { display: grid; min-width: 0; container: slraf-rows / inline-size; }
    .slraf-row { display: grid; gap: 0.5rem; min-width: 0; padding: 0.5rem 0 1rem; border-top: 1px solid var(--slrs-line); }
    .slraf-row[hidden] { display: none; }
    .slraf-row-main {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.125rem 0.75rem;
      width: calc(100% + 1rem); min-width: 0; margin: 0 -0.5rem; padding: 0.5rem; border: 0; border-radius: 0.875rem;
      background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background 0.15s ease;
    }
    .slraf-row-main:hover { background: var(--slrs-soft); }
    .slraf-row-main:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 0; }
    .slraf-row-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; min-width: 0; }
    .slraf-row-name { font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slraf-row-sub { grid-column: 1; font-size: 0.75rem; line-height: 1.125rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slraf-row-go { grid-column: 2; grid-row: 1 / span 2; color: var(--slrs-muted); font-size: 0.75rem; }
    .slraf-row-link { display: flex; align-items: baseline; gap: 0.375rem; min-width: 0; margin: 0; font-family: var(--slrs-mono); font-size: 0.75rem; line-height: 1.125rem; font-weight: 500; color: var(--slrs-ink); }
    .slraf-row-link > i { flex: none; font-size: 0.6875rem; color: var(--slrs-muted); }
    .slraf-row-link > span { min-width: 0; overflow-wrap: anywhere; }
    .slraf-row-link.is-empty { font-family: inherit; font-weight: 400; color: var(--slrs-muted); }
    /* Baris marketing: inisial di kiri nama */
    .slraf-row-main.has-avatar { grid-template-columns: 2.5rem minmax(0, 1fr) auto; }
    .slraf-row-main.has-avatar > .slraf-row-avatar { grid-column: 1; grid-row: 1 / span 2; }
    .slraf-row-main.has-avatar > .slraf-row-head, .slraf-row-main.has-avatar > .slraf-row-sub { grid-column: 2; }
    .slraf-row-main.has-avatar > .slraf-row-go { grid-column: 3; }
    .slraf-row-avatar {
      display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 999px;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.02em;
    }
    .slraf-row-avatar.is-active { background: var(--slrs-tint); color: var(--slrs-ink); }
    /* Angka per marketing: chip kecil, komisi berwarna hijau */
    .slraf-row-stats { display: flex; flex-wrap: wrap; gap: 0.375rem; margin: 0; font-variant-numeric: tabular-nums; }
    .slraf-stat-chip {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.25rem 0.625rem; border-radius: 999px;
      background: var(--slrs-soft); color: var(--pb-text, #1c1917); font-size: 0.75rem; line-height: 1.125rem; font-weight: 500; white-space: nowrap;
    }
    .slraf-stat-chip > i { font-size: 0.6875rem; color: var(--slrs-muted); }
    .slraf-stat-chip.is-money { background: color-mix(in srgb, var(--pb-success, #15803d) 11%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 86%, #000000); font-weight: 700; }
    .slraf-stat-chip.is-money > i { color: inherit; }
    /* Tombol baris: di HP ikon di atas label dalam satu deret, bukan
       tumpukan tombol lebar. */
    .slraf-tools-row { display: grid; grid-template-columns: repeat(var(--slraf-n, 4), minmax(0, 1fr)); gap: 0.375rem; }
    .slraf .slraf-tools-row > button {
      flex-direction: column; gap: 0.25rem; min-width: 0; min-height: 3.25rem; padding: 0.375rem 0.125rem; border-radius: 0.75rem;
      font-size: 0.6875rem; font-weight: 500; line-height: 1rem; white-space: nowrap;
    }
    .slraf .slraf-tools-row > button i { font-size: 0.875rem; }

    .slraf-empty { display: grid; justify-items: center; gap: 0.5rem; padding: 1.75rem 0.5rem 2rem; text-align: center; border-top: 1px solid var(--slrs-line); }
    .slraf-empty[hidden] { display: none; }
    .slraf-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem; }
    .slraf-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slraf-empty-text { max-width: 24rem; font-size: 0.75rem; font-weight: 400; line-height: 1.5; color: var(--slrs-muted); }
    .slraf-empty > button { margin-top: 0.25rem; }
    .slraf-loading { display: grid; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }

    /* Pindah halaman daftar */
    .slraf-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); font-size: 0.75rem; color: var(--slrs-muted); }
    .slraf-pages[hidden] { display: none; }
    .slraf-pager { display: flex; align-items: center; gap: 0.5rem; }
    .slraf-pager-label { font-weight: 500; color: var(--pb-text, #1c1917); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .slraf-pages-size { display: inline-flex; align-items: center; gap: 0.5rem; }
    .slraf-pages-size select {
      min-height: 2.5rem; padding: 0 0.625rem; border: 1px solid var(--slrs-line); border-radius: 999px;
      background: var(--pb-surface-card, #ffffff); color: var(--pb-text, #1c1917); font-size: 0.75rem;
    }
    .slraf .slraf-pager > button { min-width: 2.5rem; min-height: 2.5rem; padding: 0 0.75rem; }

    /* Komisi Marketing: baris aturan khusus */
    .slrafc-row { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 0.5rem; padding: 0.5rem 0; }
    .slrafc-row .slraf-row-main { grid-template-columns: minmax(0, 1fr) auto; }
    .slrafc-value {
      grid-column: 2; grid-row: 1; justify-self: end; padding: 0.25rem 0.625rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink);
      font-size: 0.875rem; line-height: 1.25rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .slrafc-row .slraf-row-head { grid-column: 1; }
    .slrafc-row .slraf-row-sub { grid-column: 1 / -1; }
    .slraf .slrafc-row > .slraf-tools-row { display: block; }
    .slraf .slrafc-row > .slraf-tools-row > button { width: 3.5rem; }

    /* Modal */
    .slraf-modal {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
      --slrs-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      display: grid; gap: 1rem; min-width: 0; color: var(--pb-text, #1c1917);
      container: slraf-modal / inline-size;
    }
    .slraf-modal .slrs-btn-quiet { border-color: var(--slrs-line); background-color: var(--pb-surface-card, #ffffff); box-shadow: none; }
    .slraf-modal .slrs-btn-quiet:hover { background-color: var(--slrs-soft); }
    .slraf-modal .slrs-rows { margin-bottom: -0.75rem; }
    .slraf-modal .slrs-value.is-mono { font-family: var(--slrs-mono); font-size: 0.8125rem; }
    .slraf-id { display: grid; gap: 0.25rem; min-width: 0; padding: 0.875rem 1rem; border-radius: 1rem; background: var(--slrs-soft); }
    .slraf-id-name { font-size: 1rem; line-height: 1.375rem; font-weight: 600; overflow-wrap: anywhere; }
    .slraf-id-sub { font-size: 0.75rem; line-height: 1.125rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slraf-id-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.5rem; margin-top: 0.25rem; }
    .slraf-id-tags .slraf-hint { font-size: 0.6875rem; }
    .slraf-detail-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
    .slraf-detail-actions > button { width: 100%; }
    .slraf-detail-actions > button:first-child:nth-last-child(odd) { grid-column: 1 / -1; }

    .slraf-form { display: grid; gap: 1.25rem; min-width: 0; }
    .slraf-group { display: grid; gap: 0.75rem; min-width: 0; margin: 0; padding: 0; border: 0; }
    .slraf-group + .slraf-group { padding-top: 1rem; border-top: 1px solid var(--slrs-line); }
    .slraf-group-title { padding: 0; font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; }
    .slraf-grid2 { display: grid; gap: 0.75rem; min-width: 0; }
    .slraf-modal .slraf-field { display: grid; gap: 0.375rem; min-width: 0; font-size: 0.75rem; line-height: 1.125rem; font-weight: 500; color: var(--pb-text, #1c1917); }
    .slraf-modal .slraf-input {
      width: 100%; min-width: 0; min-height: 2.75rem; max-height: none; padding: 0.5rem 0.875rem; border-radius: 0.75rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.875rem; font-weight: 400; line-height: 1.25rem; outline: none; box-shadow: none;
    }
    .slraf-modal .slraf-input::placeholder { color: var(--slrs-muted); }
    .slraf-modal .slraf-input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slraf-modal .slraf-input.is-mono { font-family: var(--slrs-mono); font-size: 0.8125rem; }
    .slraf-field-note { font-size: 0.75rem; font-weight: 400; line-height: 1.45; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slraf-field-note .is-mono { font-family: var(--slrs-mono); color: var(--slrs-ink); }
    .slraf-field-error { font-size: 0.75rem; font-weight: 500; line-height: 1.45; color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000); }
    .slraf-pass { position: relative; display: block; min-width: 0; }
    .slraf-modal .slraf-pass .slraf-input { padding-right: 3rem; }
    .slraf-pass-toggle {
      position: absolute; top: 50%; right: 0.25rem; transform: translateY(-50%); display: grid; place-items: center;
      width: 2.5rem; height: 2.5rem; border: 0; border-radius: 0.625rem; background: none; color: var(--slrs-muted); cursor: pointer;
    }
    .slraf-pass-toggle:hover { background: var(--slrs-soft); color: var(--pb-text, #1c1917); }
    .slraf-pass-toggle:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 0; }
    .slraf-link-box { display: grid; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 0.875rem; background: var(--slrs-soft); }
    .slraf-link-box-url { font-family: var(--slrs-mono); font-size: 0.75rem; font-weight: 500; color: var(--slrs-ink); overflow-wrap: anywhere; }
    .slraf-link-box-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .slraf-modal-actions {
      position: sticky; bottom: -1.25rem; z-index: 2; display: grid; gap: 0.5rem; margin: 0 -1.25rem -1.25rem; padding: 0.75rem 1.25rem 1rem;
      border-top: 1px solid var(--slrs-line); background: color-mix(in srgb, var(--pb-surface-card, #ffffff) 94%, transparent);
      backdrop-filter: blur(8px);
    }
    .slraf-modal-actions > button { width: 100%; }
    .slraf-modal-actions.has-two { grid-template-columns: repeat(2, minmax(0, 1fr)); }

    @container slrs (min-width: 560px) {
      .slraf-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slraf-head > button { width: auto; }
      .slraf-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slraf-tile[data-tone="main"] { grid-column: 1 / -1; }
      .slraf-tile { grid-template-columns: minmax(0, 1fr); align-content: start; align-items: start; gap: 0.25rem; padding: 0.875rem 1rem 1rem; }
      .slraf-tile-label { grid-row: 1; }
      .slraf-tile-value { grid-column: 1; grid-row: 2; margin-top: 0.25rem; font-size: 1.75rem; text-align: left; white-space: normal; overflow-wrap: anywhere; }
      .slraf-tile-mark { font-size: 5.5rem; right: -0.75rem; bottom: -1.25rem; }
      .slraf-tile:not([data-tone="main"]) .slraf-tile-mark { display: block; }
      .slraf-tile-help { grid-row: 3; padding-left: 0; }
    }
    /* Empat petak sebaris hanya bila tiap petak cukup lebar untuk labelnya. */
    @container slrs (min-width: 1040px) {
      .slraf-tiles { grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); }
      .slraf-tile[data-tone="main"] { grid-column: auto; }
    }
    @container slrs-sec (min-width: 560px) {
      .slraf-card-foot { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
      .slraf-card-foot > button { width: auto; }
      .slraf-filters { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slraf-selects { grid-template-columns: repeat(2, minmax(9rem, 11rem)); }
    }
    @container slraf-rows (min-width: 560px) {
      .slraf-row:not(.slrafc-row) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 1.25rem; align-items: center; }
      .slraf-row:not(.slrafc-row) > .slraf-row-main { grid-row: 1 / span 2; }
      .slraf-row:not(.slrafc-row) > .slraf-row-link { grid-column: 2; grid-row: 1; align-self: end; }
      .slraf-row:not(.slrafc-row) > .slraf-row-stats { grid-column: 2; grid-row: 2; align-self: start; }
      .slraf-row:not(.slrafc-row) > .slraf-tools-row { grid-column: 1 / -1; }
      .slraf-tools-row { display: flex; flex-wrap: wrap; justify-content: flex-end; }
      .slraf .slraf-tools-row > button { flex-direction: row; gap: 0.375rem; min-height: 2.5rem; padding: 0 0.875rem; border-radius: 999px; font-size: 0.75rem; }
      .slraf .slraf-tools-row > button i { font-size: 0.75rem; }
      .slraf .slrafc-row > .slraf-tools-row > button { width: auto; }
      .slrafc-row { padding: 0.375rem 0; column-gap: 1rem; }
    }
    /* Lebar: isi di kiri (nama, link, angka), tombol di kanan. */
    @container slraf-rows (min-width: 900px) {
      .slraf-row:not(.slrafc-row) { grid-template-columns: minmax(0, 1fr) auto; row-gap: 0.25rem; }
      .slraf-row:not(.slrafc-row) > .slraf-row-main { grid-column: 1; grid-row: 1; justify-self: start; width: auto; max-width: calc(100% + 1rem); padding-right: 0.75rem; }
      .slraf-row:not(.slrafc-row) > .slraf-row-link { grid-column: 1; grid-row: 2; align-self: auto; }
      .slraf-row:not(.slrafc-row) > .slraf-row-stats { grid-column: 1; grid-row: 3; align-self: auto; }
      .slraf-row:not(.slrafc-row) > .slraf-tools-row { grid-column: 2; grid-row: 1 / span 3; align-self: center; flex-wrap: nowrap; }
    }
    @container slraf-modal (min-width: 520px) {
      .slraf-grid2 { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
      .slraf-detail-actions, .slraf-modal-actions, .slraf-modal-actions.has-two { display: flex; flex-wrap: wrap; justify-content: flex-end; }
      .slraf-detail-actions { justify-content: flex-start; }
      .slraf-detail-actions > button, .slraf-modal-actions > button { width: auto; }
    }
    @media (min-width: 640px) {
      .slraf-modal-actions { margin: 0 -1.5rem -1.25rem; padding: 0.75rem 1.5rem 1rem; }
    }
    ${compactStatTilesCss({ list: ".slraf-tiles", tile: ".slraf-tile", label: ".slraf-tile-label", icon: ".slraf-tile-icon", value: ".slraf-tile-value", mark: ".slraf-tile-mark", help: ".slraf-tile-help" })}
  `;
  document.head.append(style);
}
