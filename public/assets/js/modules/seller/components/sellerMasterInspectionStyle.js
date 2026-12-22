const STYLE_ID = "slrmi_master_inspection_style";

/**
 * Gaya halaman Master Inspeksi seller (pages/masterInspectionPage.js) dan
 * modal ubah item-nya.
 *
 * Kerangkanya dari "Showroom Saya" (kelas .slrs-* di sellerShowroomView.js:
 * judul, kartu bagian, pil, tombol garis tipis), sama seperti halaman
 * Inspeksi, jadi ikut warna header showroom (--slr-header-*). Di sini hanya
 * bagian yang khusus Master Inspeksi, dengan awalan .slrmi-.
 *
 * Dua hal dirender di luar .slrs dan menulis ulang variabel warnanya
 * sendiri: modal (.slrmi-modal) dan baris yang sedang diseret saat mengatur
 * urutan (.slrmi-order-row.is-floating, ditempel ke <body>).
 */
export function ensureSellerMasterInspectionStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrmi-modal, .slrmi-order-row.is-floating {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
    }
    .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }
    .slrmi .slrmi-btn, .slrmi-modal .slrmi-btn { min-height: 2.5rem; }

    /* Pesan galat */
    .slrmi-msg {
      padding: 0.75rem 1rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5;
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 8%, #ffffff);
      color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }
    .slrmi-msg[hidden] { display: none; }
    .slrmi-note {
      display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.75rem 1rem; border-radius: 1rem;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 0.75rem; font-weight: 400; line-height: 1.5;
    }
    .slrmi-note > i { flex: none; margin-top: 0.15rem; font-size: 0.8125rem; }

    /* Kolom isian */
    .slrmi-field { display: grid; gap: 0.375rem; min-width: 0; }
    .slrmi-label { font-size: 0.75rem; font-weight: 500; color: var(--pb-text, #1c1917); }
    .slrmi-label-need { font-weight: 400; color: var(--slrs-muted); }
    .slrmi-input {
      width: 100%; min-width: 0; min-height: 2.75rem; padding: 0.5rem 0.875rem; border-radius: 0.875rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.875rem; font-weight: 400; line-height: 1.4; outline: none;
    }
    .slrmi-input::placeholder { color: var(--slrs-muted); }
    .slrmi-input:focus { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .slrmi-input:disabled { background: var(--slrs-soft); color: var(--slrs-muted); cursor: not-allowed; }
    .slrmi-input[aria-invalid="true"] { border-color: var(--pb-danger, #b91c1c); }
    textarea.slrmi-input { min-height: 6rem; resize: vertical; line-height: 1.5; }
    .slrmi-hint { font-size: 0.75rem; font-weight: 400; line-height: 1.4; color: var(--slrs-muted); }

    /* Judul halaman dan tombol Tambah Item */
    .slrmi-head { display: grid; gap: 0.75rem; }
    .slrmi-head > button { width: 100%; }
    .slrmi .slrmi-main-btn { min-height: 2.75rem; padding-inline: 1.25rem; }

    /* Ringkasan: pilihan cabang di bawah petak angka */
    .slrmi-manage { display: grid; gap: 0.75rem; margin-bottom: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }

    .slrmi-layout { display: grid; gap: 1rem; min-width: 0; align-items: start; }
    .slrmi-side { display: grid; gap: 1rem; min-width: 0; }

    /* Cari dan saring */
    .slrmi-tools { display: grid; gap: 0.625rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrmi-search { position: relative; display: block; min-width: 0; }
    .slrmi-search > i { position: absolute; left: 0.9rem; top: 50%; transform: translateY(-50%); color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none; }
    .slrmi-search .slrmi-input { padding-left: 2.4rem; border-radius: 999px; }
    .slrmi-filter-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrmi-filter-row > .slrmi-input { flex: 1 1 100%; border-radius: 999px; }
    .slrmi-chips { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slrmi-chip {
      flex: none; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.5rem; padding: 0.375rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.75rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .slrmi-chip:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrmi-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrmi-chip.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600; }
    .slrmi-chip-count {
      min-width: 1.25rem; padding: 0.0625rem 0.375rem; border-radius: 999px; background: var(--slrs-soft);
      font-size: 0.6875rem; font-weight: 500; text-align: center; font-variant-numeric: tabular-nums;
    }
    .slrmi-chip.is-active .slrmi-chip-count { background: #ffffff; }
    .slrmi-result { margin-left: auto; }

    /* Daftar item per bagian */
    .slrmi-groups { display: grid; min-width: 0; margin-bottom: -0.75rem; container: slrmi-list / inline-size; }
    .slrmi-group { display: grid; min-width: 0; }
    .slrmi-group[hidden] { display: none; }
    .slrmi-group-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 0.75rem;
      margin: 0 -1.25rem; padding: 0.5rem 1.25rem; background: var(--slrs-soft);
      border-top: 1px solid var(--slrs-line); border-bottom: 1px solid var(--slrs-line);
    }
    .slrmi-group-title { min-width: 0; font-size: 0.8125rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrmi-items { display: grid; margin: 0; padding: 0; list-style: none; }
    .slrmi-item { padding: 0.25rem 0; }
    .slrmi-item + .slrmi-item { border-top: 1px solid var(--slrs-line); }
    .slrmi-item[hidden] { display: none; }
    .slrmi-item-btn {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.75rem;
      width: calc(100% + 1rem); min-height: 3rem; margin: 0 -0.5rem; padding: 0.5rem; border: 0; border-radius: 0.75rem;
      background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background 0.15s ease;
    }
    .slrmi-item-btn:hover { background: var(--slrs-soft); }
    .slrmi-item-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 0; }
    .slrmi-item-copy { display: grid; gap: 0.1875rem; min-width: 0; }
    .slrmi-item-name { font-size: 0.875rem; line-height: 1.35; font-weight: 600; overflow-wrap: anywhere; }
    .slrmi-item-desc { font-size: 0.75rem; line-height: 1.45; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrmi-item.is-off .slrmi-item-name { color: var(--slrs-muted); }
    .slrmi-item-side { display: inline-flex; align-items: center; gap: 0.5rem; }
    .slrmi-item-go { display: inline-flex; align-items: center; gap: 0.375rem; color: var(--slrs-ink); font-size: 0.75rem; font-weight: 500; white-space: nowrap; }
    .slrmi-item-go-label { display: none; }
    .slrmi-empty { display: grid; justify-items: center; gap: 0.5rem; padding: 1.5rem 0.5rem 2rem; text-align: center; border-top: 1px solid var(--slrs-line); }
    .slrmi-empty[hidden] { display: none; }
    .slrmi-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem; }
    .slrmi-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slrmi-empty-text { max-width: 22rem; font-size: 0.75rem; font-weight: 400; line-height: 1.5; color: var(--slrs-muted); }

    /* Salin dari cabang lain */
    .slrmi-copy { display: grid; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrmi-copy > button { width: 100%; }

    /* Atur urutan */
    .slrmi-order-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .slrmi-order-actions.slrs-sec-aside { flex: 1 1 100%; margin-left: 0; }
    .slrmi-order-actions > button { flex: 1 1 0; }
    .slrmi-order-group { display: grid; min-width: 0; }
    .slrmi-order-list { display: grid; min-width: 0; }
    .slrmi-order-row {
      position: relative; display: grid; grid-template-columns: 2.75rem minmax(0, 1fr) auto; align-items: center; gap: 0.75rem;
      min-width: 0; padding: 0.625rem 0; background: var(--pb-surface-card, #ffffff); transition: opacity 0.15s ease;
    }
    .slrmi-order-row + .slrmi-order-row { border-top: 1px solid var(--slrs-line); }
    .slrmi-order-row.is-dragging { opacity: 0.35; }
    .slrmi-order-row.is-floating {
      padding: 0.625rem 0.75rem; border: 1px solid var(--slrs-c); border-radius: 0.875rem; color: var(--pb-text, #1c1917);
      font-family: inherit; box-shadow: 0 22px 48px rgba(15, 23, 42, 0.28), 0 5px 14px rgba(15, 23, 42, 0.12); cursor: grabbing;
    }
    .slrmi-handle {
      display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; touch-action: none; cursor: grab;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 0.875rem;
    }
    .slrmi-handle:active { cursor: grabbing; }
    .slrmi-handle:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; color: var(--slrs-ink); }
    .slrmi-handle:disabled { cursor: not-allowed; opacity: 0.55; }

    /* Modal ubah item */
    .slrmi-modal { display: grid; gap: 1rem; min-width: 0; container: slrmi-modal / inline-size; }
    .slrmi-check {
      display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem 1rem; cursor: pointer;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--pb-surface-card, #ffffff);
    }
    .slrmi-check:has(:focus-visible) { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrmi-check input { flex: none; width: 1.125rem; height: 1.125rem; margin: 0.125rem 0 0; accent-color: var(--slrs-c); }
    .slrmi-check-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrmi-check-title { font-size: 0.8125rem; font-weight: 500; }
    .slrmi-modal-pair { display: grid; gap: 1rem; min-width: 0; }

    @container slrs (min-width: 560px) {
      .slrmi-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .slrmi-head > button { width: auto; }
      .slrmi-manage { grid-template-columns: minmax(0, 24rem); }
      .slrmi-order-actions.slrs-sec-aside { flex: 0 1 auto; margin-left: auto; }
      .slrmi-order-actions > button { flex: none; }
    }
    @container slrs (min-width: 900px) {
      .slrmi-layout { grid-template-columns: minmax(0, 1fr) 18.5rem; gap: 1.25rem; }
      .slrmi-side { position: sticky; top: 1rem; }
    }
    @container slrs-sec (min-width: 520px) {
      .slrmi-filter-row > .slrmi-input { flex: 0 1 15rem; }
    }
    @container slrmi-list (min-width: 30rem) {
      .slrmi-item-go-label { display: inline; }
    }
    @container slrmi-modal (min-width: 520px) {
      .slrmi-modal-pair { grid-template-columns: minmax(0, 14rem) minmax(0, 1fr); }
    }
  `;
  document.head.append(style);
}
