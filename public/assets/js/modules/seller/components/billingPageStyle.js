const STYLE_ID = "slrbil_page_style";

/**
 * Gaya halaman Langganan seller (pages/billingPage.js): kartu pilihan paket,
 * daftar durasi, dan riwayat pembayaran.
 *
 * Kerangkanya (judul, kartu bagian, pil) memakai kelas .slrs-* dari
 * sellerShowroomView.js, sama dengan Showroom Saya dan Transaksi. Kartu
 * "Paket aktif" punya gayanya sendiri di billingActivePlanCard.js.
 */
export function ensureBillingPageStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrbil {
      --slrbil-gold: #c1a372;
      --slrbil-gold-line: #dbbb81;
      --slrbil-gold-tint: #fbf6ec;
    }
    .slrbil .slrs-crumb-link { position: relative; }
    .slrbil .slrs-crumb-link::after { content: ""; position: absolute; inset: -0.6875rem -0.5rem; }

    /* Catatan kuning di atas daftar paket. */
    .slrbil-warn {
      display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.75rem 0.875rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 22%, #ffffff);
      background: color-mix(in srgb, var(--pb-warning, #b45309) 7%, #ffffff);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 82%, #000000);
      font-size: 0.75rem; line-height: 1.5; font-weight: 500;
    }
    .slrbil-warn i { flex: none; margin-top: 0.15rem; }
    .slrbil-warn-copy { display: grid; gap: 0.375rem; min-width: 0; }
    .slrbil-warn-copy p { margin: 0; }
    .slrbil-warn-sub { padding-top: 0.375rem; border-top: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 18%, #ffffff); font-weight: 600; }
    .slrbil-muted-note {
      padding: 0.75rem 0.875rem; border-radius: 1rem; background: var(--slrs-soft);
      font-size: 0.75rem; line-height: 1.5; font-weight: 600;
    }

    /* Kartu pilihan paket */
    .slrbil-plans { padding-top: 0.5rem; padding-bottom: 0.25rem; }
    /* HP: kartu paket berjajar ke samping dan digeser, kartu berikutnya
       sedikit terlihat di tepi kanan, supaya lima paket tidak jadi halaman
       yang sangat panjang. Mulai lebar sm kembali jadi grid biasa. */
    @media (max-width: 639.98px) {
      .slrbil-plans {
        grid-auto-flow: column; grid-auto-columns: minmax(15.5rem, 84%); grid-template-columns: none;
        overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-padding-inline: 0.25rem;
        margin-inline: -0.25rem; padding: 0.875rem 0.25rem 1.5rem; scrollbar-width: none;
      }
      .slrbil-plans > .slrbil-pc { scroll-snap-align: start; }
      /* Bayangan lebih pendek: daftar yang digeser memotong bayangan panjang. */
      .slrbil-plans > .slrbil-pc.is-rec { box-shadow: 0 10px 20px -16px rgba(122, 92, 40, 0.5); }
      .slrbil .slrbil-cdots { display: flex; }
    }
    /* Baris terakhir yang belum penuh ditaruh di tengah, tidak menyisakan
       lubang di kanan (lima paket: 2 + 2 + 1 di tablet, 3 + 2 di laptop). */
    @media (min-width: 640px) and (max-width: 1279.98px) {
      .slrbil .slrbil-plans { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrbil .slrbil-plans > .slrbil-pc { grid-column: span 2; }
      .slrbil .slrbil-plans > .slrbil-pc:last-child:nth-child(odd) { grid-column: 2 / span 2; }
    }
    @media (min-width: 1280px) {
      .slrbil .slrbil-plans { grid-template-columns: repeat(6, minmax(0, 1fr)); }
      .slrbil .slrbil-plans > .slrbil-pc { grid-column: span 2; }
      .slrbil .slrbil-plans > .slrbil-pc:nth-child(3n+1):nth-last-child(2) { grid-column: 2 / span 2; }
      .slrbil .slrbil-plans > .slrbil-pc:nth-child(3n+1):last-child { grid-column: 3 / span 2; }
    }
    .slrbil-cdots { display: none; justify-content: center; align-items: center; gap: 0.125rem; margin-top: -1.125rem; }
    .slrbil-cdot {
      position: relative; width: 1.5rem; height: 1.5rem; padding: 0; border: 0; background: none; cursor: pointer;
      transition: width 0.2s ease;
    }
    .slrbil-cdot.is-active { width: 2.25rem; }
    .slrbil-cdot::before {
      content: ""; position: absolute; top: 50%; left: 50%; width: 0.5rem; height: 0.5rem; border-radius: 999px;
      background: color-mix(in srgb, var(--slrs-c) 22%, #ffffff); transform: translate(-50%, -50%);
      transition: width 0.2s ease, background-color 0.2s ease;
    }
    .slrbil-cdot.is-active::before { width: 1.25rem; background: var(--slrs-c); }
    .slrbil-cdot:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; border-radius: 999px; }
    .slrbil-pc {
      position: relative; display: flex; flex-direction: column; gap: 1rem; min-width: 0;
      padding: 1.25rem; border: 1px solid var(--slrs-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
    }
    .slrbil-pc:hover { border-color: color-mix(in srgb, var(--slrs-c) 35%, var(--slrs-line)); box-shadow: 0 14px 30px -22px rgba(15, 23, 42, 0.45); }
    .slrbil-pc.is-rec {
      border: 1.5px solid var(--slrbil-gold-line);
      background: linear-gradient(180deg, var(--slrbil-gold-tint) 0%, var(--pb-surface-card, #ffffff) 9rem);
      box-shadow: 0 16px 34px -24px rgba(122, 92, 40, 0.55);
    }
    .slrbil-pc.is-current {
      border: 2px solid var(--slrs-c);
      background: linear-gradient(180deg, var(--slrs-tint) 0%, var(--pb-surface-card, #ffffff) 9rem);
    }
    .slrbil-pc-ribbon {
      position: absolute; top: -0.7rem; left: 1rem; padding: 0.25rem 0.75rem; border-radius: 999px;
      background: var(--slrbil-gold); color: #092d32; font-size: 0.6875rem; line-height: 1rem; font-weight: 800;
      box-shadow: 0 4px 10px -6px rgba(15, 23, 42, 0.5);
    }
    .slrbil-pc-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrbil-pc-name { font-size: 1rem; line-height: 1.3; font-weight: 700; overflow-wrap: anywhere; }
    .slrbil-pc-badge {
      padding: 0.2rem 0.6rem; border-radius: 999px; background: var(--slrs-tint); color: var(--slrs-ink);
      font-size: 0.6875rem; line-height: 1rem; font-weight: 800;
    }
    .slrbil-pc-desc { margin-top: -0.25rem; font-size: 0.75rem; line-height: 1.5; color: var(--slrs-muted); overflow-wrap: anywhere; }
    /* Harga di kotak berwarna lembut: abu krem biasa, emas untuk yang
       direkomendasikan, warna showroom untuk paket yang sedang dipakai. */
    .slrbil-pc-price { display: grid; gap: 0.25rem; padding: 0.75rem 0.875rem; border-radius: 0.875rem; background: var(--slrs-soft); }
    .slrbil-pc.is-rec .slrbil-pc-price { background: color-mix(in srgb, var(--slrbil-gold) 15%, #ffffff); }
    .slrbil-pc.is-current .slrbil-pc-price { background: color-mix(in srgb, var(--slrs-c) 12%, #ffffff); }
    .slrbil-price-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 0.3rem; min-width: 0; }
    .slrbil-price-big { font-size: 1.625rem; line-height: 1.15; font-weight: 800; color: var(--slrs-ink); font-variant-numeric: tabular-nums; }
    .slrbil-price-small { font-size: 0.875rem; font-weight: 700; font-variant-numeric: tabular-nums; }
    .slrbil-price-period { font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); }
    .slrbil-pc-list { display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none; font-size: 0.8125rem; line-height: 1.4; }
    .slrbil-pc-list.is-limits { font-weight: 600; }
    .slrbil-pc-list.is-features { padding-top: 1rem; border-top: 1px dashed var(--slrs-line); color: color-mix(in srgb, var(--pb-text, #1c1917) 80%, #ffffff); }
    .slrbil-line { display: flex; align-items: flex-start; gap: 0.5rem; min-width: 0; }
    .slrbil-line-icon {
      flex: none; display: grid; place-items: center; width: 1.375rem; height: 1.375rem; margin-top: -0.0625rem;
      border-radius: 0.5rem; background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.6875rem;
    }
    .slrbil-line-icon.is-ok { background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 88%, #000000); }
    .slrbil-line span:last-child { min-width: 0; overflow-wrap: anywhere; }
    .slrbil-pc-choose { display: grid; gap: 0.5rem; margin-top: auto; padding-top: 0.25rem; }
    .slrbil-current-tag {
      display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.2rem 0.6rem; border-radius: 999px;
      background: var(--slrs-c); color: var(--slr-header-fg, #ffffff); font-size: 0.6875rem; line-height: 1rem; font-weight: 700;
    }
    .slrbil-current-tag i { font-size: 0.625rem; }
    .slrbil-in-use {
      display: flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.5rem; padding: 0 1rem;
      border-radius: var(--pb-radius-xl, 0.875rem); background: color-mix(in srgb, var(--pb-success, #15803d) 10%, #ffffff);
      color: color-mix(in srgb, var(--pb-success, #15803d) 88%, #000000); font-size: 0.75rem; font-weight: 700;
    }
    .slrbil-in-use.is-small { display: inline-flex; flex: none; min-height: 0; padding: 0.25rem 0.625rem; border-radius: 999px; font-size: 0.6875rem; }
    .slrbil-toggle {
      display: inline-flex; width: 100%; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.5rem; padding: 0.5rem 1rem;
      border: 1px solid color-mix(in srgb, var(--slrs-c) 40%, #ffffff); border-radius: var(--pb-radius-xl, 0.875rem);
      background: var(--pb-surface-card, #ffffff); color: var(--slrs-ink); font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer;
      transition: background-color 0.15s ease;
    }
    .slrbil-toggle:hover { background: var(--slrs-tint); }
    .slrbil-toggle:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrbil-toggle i { font-size: 0.6875rem; transition: transform 0.15s ease; }
    .slrbil-toggle[aria-expanded="true"] i { transform: rotate(180deg); }
    .slrbil-options { display: grid; gap: 0.375rem; padding: 0.5rem; border-radius: 1rem; background: var(--slrs-soft); }
    /* Daftar durasi yang tertutup (togglePlanOptions memasang hidden). */
    .slrbil-options[hidden], .slrbil-options.hidden { display: none; }
    .slrbil-options-title { padding: 0.25rem 0.25rem 0; font-size: 0.6875rem; font-weight: 700; color: var(--slrs-muted); }
    .slrbil-option {
      display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-width: 0;
      padding: 0.5rem 0.75rem; border: 1px solid var(--slrs-line); border-radius: 0.875rem; background: var(--pb-surface-card, #ffffff);
    }
    .slrbil-option.is-current { border-color: var(--slrs-c); }
    .slrbil-option-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrbil-option-label { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; font-size: 0.6875rem; font-weight: 700; color: var(--slrs-muted); }
    .slrbil-option-badge {
      padding: 0.05rem 0.45rem; border-radius: 999px; background: #fbe9d6; color: #8a4210;
      font-size: 0.625rem; line-height: 1rem; font-weight: 800;
    }
    .slrbil-option-note {
      padding: 0.5rem 0.75rem; border-radius: 0.875rem; background: color-mix(in srgb, var(--pb-warning, #b45309) 8%, #ffffff);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 82%, #000000); font-size: 0.6875rem; line-height: 1.5; font-weight: 600;
    }

    /* Riwayat pembayaran: satu kartu per pembayaran, garis tepi hijau
       untuk yang lunas dan merah untuk yang ditolak. */
    .slrbil-hist { display: grid; gap: 0.625rem; margin: 0; }
    .slrbil-hist-row {
      --slrbil-hist-tone: var(--slrs-c);
      position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 0.25rem 0.75rem;
      min-width: 0; padding: 0.875rem 1rem 0.875rem 1.125rem; border: 1px solid var(--slrs-line); border-radius: 1rem;
      background: var(--pb-surface-card, #ffffff);
    }
    .slrbil-hist-row::before {
      content: ""; position: absolute; left: -1px; top: 0.875rem; bottom: 0.875rem; width: 0.25rem; border-radius: 0 999px 999px 0;
      background: var(--slrbil-hist-tone);
    }
    .slrbil-hist-row[data-tone="ok"] { --slrbil-hist-tone: #15803d; }
    .slrbil-hist-row[data-tone="bad"] { --slrbil-hist-tone: #b91c1c; }
    .slrbil-hist-line { display: flex; align-items: flex-start; gap: 0.4375rem; min-width: 0; }
    .slrbil-hist-line > i { flex: none; width: 0.875rem; margin-top: 0.25rem; font-size: 0.6875rem; text-align: center; opacity: 0.8; }
    .slrbil-hist-line > span { min-width: 0; overflow-wrap: anywhere; }
    .slrbil-hist-icon {
      grid-row: 1 / span 2; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.875rem;
    }
    .slrbil-hist-icon[data-tone="ok"] { background: #e3f3e8; color: #15703a; }
    .slrbil-hist-icon[data-tone="bad"] { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 10%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 88%, #000000); }
    .slrbil-hist-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.25rem 0.75rem; min-width: 0; }
    .slrbil-hist-name { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrbil-hist-title { font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere; }
    .slrbil-hist-amount { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: flex-end; gap: 0 0.25rem; text-align: right; }
    .slrbil-hist-total { font-size: 0.9375rem; line-height: 1.3; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .slrbil-hist-total-hint { font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted); }
    .slrbil-hist-body { display: grid; gap: 0.25rem; min-width: 0; font-size: 0.75rem; line-height: 1.5; color: var(--slrs-muted); }
    .slrbil-hist-body .is-strong { font-weight: 700; color: var(--pb-text, #1c1917); }
    .slrbil-hist-reason {
      margin-top: 0.25rem; padding: 0.5rem 0.75rem; border-radius: 0.75rem;
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 7%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000); font-weight: 500;
    }
    .slrbil-hist-link {
      display: inline-flex; align-items: center; gap: 0.375rem; width: fit-content; margin-top: 0.375rem; padding: 0.375rem 0.75rem;
      border-radius: 999px; background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.75rem; font-weight: 700; text-decoration: none;
    }
    .slrbil-hist-link:hover { background: color-mix(in srgb, var(--slrs-c) 16%, #ffffff); }
    .slrbil-hist-link:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrbil-hist-link i { font-size: 0.6875rem; }
    .slrbil-empty { font-size: 0.8125rem; color: var(--slrs-muted); }

    /* Rekening tujuan transfer manual (billingTransferDestination.js). Juga
       tampil di jendela beli add-on, di luar .slrs, jadi warnanya punya
       cadangan sendiri. */
    .slrbil-transfer {
      display: grid; min-width: 0; overflow: hidden; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--slr-header-start, #1e81b0) 24%, #ffffff); background: var(--pb-surface-card, #ffffff);
    }
    .slrbil-transfer-head {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1rem;
      background: linear-gradient(135deg, var(--slr-header-start, #1e81b0), var(--slr-header-end, #0a5f9e)); color: var(--slr-header-fg, #ffffff);
    }
    .slrbil-transfer-icon {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem;
      background: color-mix(in srgb, currentColor 16%, transparent); font-size: 1rem;
    }
    .slrbil-transfer-who { display: grid; gap: 0.125rem; min-width: 0; }
    .slrbil-transfer-bank { font-size: 0.9375rem; line-height: 1.3; font-weight: 800; overflow-wrap: anywhere; }
    .slrbil-transfer-holder { font-size: 0.75rem; line-height: 1.4; font-weight: 600; opacity: 0.9; overflow-wrap: anywhere; }
    .slrbil-transfer-rows { display: grid; margin: 0; }
    .slrbil-transfer-row {
      position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem;
      padding: 0.875rem 1rem;
    }
    .slrbil-transfer-row + .slrbil-transfer-row { border-top: 1px dashed var(--pb-border, #e7dccd); }
    .slrbil-transfer-row.is-amount { background: color-mix(in srgb, var(--pb-success, #15803d) 6%, #ffffff); }
    .slrbil-transfer-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrbil-transfer-label { font-size: 0.6875rem; font-weight: 600; color: var(--pb-text-muted, #6f665e); }
    .slrbil-transfer-value {
      margin: 0; font-size: 1.25rem; line-height: 1.3; font-weight: 800; letter-spacing: 0.02em;
      font-variant-numeric: tabular-nums; color: var(--pb-text, #1c1917); overflow-wrap: anywhere;
    }
    .slrbil-transfer-row.is-amount .slrbil-transfer-value { color: color-mix(in srgb, var(--pb-success, #15803d) 88%, #000000); }
    .slrbil-copy { flex: none; min-height: 2.25rem; padding: 0 0.875rem; gap: 0.375rem; border-radius: 999px; font-size: 0.75rem; }
    .slrbil-copy i { font-size: 0.75rem; }
    /* Hanya pembaca layar yang membaca "... disalin"; gagal menyalin tampil. */
    .slrbil-copy-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .slrbil-copy-status.is-bad {
      position: static; width: auto; height: auto; clip: auto; flex-basis: 100%; white-space: normal;
      font-size: 0.6875rem; font-weight: 600; color: var(--pb-danger, #b91c1c);
    }
  `;
  document.head.append(style);
}
