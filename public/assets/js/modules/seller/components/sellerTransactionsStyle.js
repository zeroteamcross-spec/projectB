import { compactStatTilesCss } from "./sellerStatTiles.js";

const STYLE_ID = "slrtx_transactions_style";

/**
 * Gaya halaman daftar Transaksi seller (pages/transactionsPage.js):
 * ringkasan, alat cari/saring, baris transaksi, dan pindah halaman.
 *
 * Kerangkanya memakai kelas .slrs-* dari sellerShowroomView.js (judul, kartu
 * bagian, pil) supaya seragam dengan Showroom Saya dan Inspeksi. Di sini hanya
 * bagian yang khusus daftar transaksi. Modal detail tetap memakai
 * SellerTransactionDetailPanel yang sama dengan halaman detail, jadi tidak
 * diatur di sini.
 */
export function ensureSellerTransactionsStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrtx .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }
    /* Area sentuh "Home" diperbesar sampai 40px tanpa mengubah tampilannya. */
    .slrtx .slrs-crumb-link { position: relative; }
    .slrtx .slrs-crumb-link::after { content: ""; position: absolute; inset: -0.6875rem -0.5rem; }

    /* Ringkasan: empat petak berwarna penuh, tiap angka warnanya sendiri.
       Total nilai transaksi memakai warna showroom (seperti kartu paket aktif
       di Langganan) dan jadi kartu utama. Teks putih; setiap warna latar
       diuji >= 4.5:1 terhadap putih. Ikon besar samar di pojok kanan bawah
       sebagai hiasan. HP: bertumpuk; layar lebar: satu baris. */
    .slrtx-stats { display: grid; gap: 0.625rem; margin: 0; min-width: 0; }
    .slrtx-stat {
      position: relative; isolation: isolate; overflow: hidden;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.125rem 0.75rem;
      min-width: 0; padding: 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
      background: linear-gradient(135deg, var(--slrtx-from) 0%, var(--slrtx-to) 100%);
      box-shadow: 0 14px 26px -18px var(--slrtx-from);
    }
    .slrtx-stat[data-tone="total"] { --slrtx-from: #4338ca; --slrtx-to: #7c3aed; }
    .slrtx-stat[data-tone="pending"] { --slrtx-from: #c2410c; --slrtx-to: #e11d48; }
    .slrtx-stat[data-tone="paid"] { --slrtx-from: #047857; --slrtx-to: #0f766e; }
    .slrtx-stat[data-tone="value"] {
      --slrtx-from: color-mix(in srgb, var(--slrs-c) 80%, #000000);
      background: linear-gradient(120deg, var(--slrs-c) 0%, color-mix(in srgb, var(--slrs-c) 80%, #000000) 60%, var(--slrs-c2) 100%);
    }
    .slrtx-stat::before, .slrtx-stat[data-tone="value"]::after {
      content: ""; position: absolute; z-index: -1; border-radius: 999px; pointer-events: none;
    }
    .slrtx-stat::before {
      top: -4.5rem; right: -3rem; width: 11rem; height: 11rem;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%);
    }
    /* Cincin di pojok kanan atas kartu utama, menjauh dari angka dan keterangan. */
    .slrtx-stat[data-tone="value"]::after { top: -6rem; right: -4rem; width: 10rem; height: 10rem; border: 1px solid rgba(255, 255, 255, 0.24); }
    .slrtx-stat-mark {
      position: absolute; z-index: -1; right: -0.5rem; bottom: -1rem; font-size: 4.5rem; line-height: 1;
      color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
    }
    /* HP: angka petak kecil ada di kanan, jadi hiasan di sana disembunyikan. */
    .slrtx-stat:not([data-tone="value"]) .slrtx-stat-mark { display: none; }
    .slrtx-stat[data-tone="value"] .slrtx-stat-mark { right: -1.25rem; }
    .slrtx-stat-label { grid-column: 1; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.8125rem; line-height: 1.35; font-weight: 600; }
    .slrtx-stat-help { grid-column: 1; margin: 0; padding-left: 2.25rem; font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: rgba(255, 255, 255, 0.9); }
    .slrtx-stat-icon {
      flex: none; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.2); color: #ffffff; font-size: 0.8125rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
    }
    .slrtx-stat-value {
      grid-column: 2; grid-row: 1 / span 2; margin: 0; font-size: 1.375rem; line-height: 1.2; font-weight: 800;
      font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap;
    }
    .slrtx-stat[data-tone="value"] { grid-template-columns: minmax(0, 1fr); align-items: start; gap: 0.25rem; padding: 1rem 1rem 1.125rem; }
    /* Angka utama mengecil mengikuti lebar kartunya (container sendiri),
       supaya "Rp 7.786.000.000" tetap satu baris. */
    .slrtx-stat[data-tone="value"] { container-type: inline-size; }
    .slrtx-stat[data-tone="value"] .slrtx-stat-value {
      grid-column: 1; grid-row: auto; margin-top: 0.25rem; font-size: clamp(1.25rem, 9.5cqi, 1.75rem);
      text-align: left; white-space: normal; overflow-wrap: anywhere;
    }
    .slrtx-stat[data-tone="value"] .slrtx-stat-help { padding-left: 0; }

    /* Cari dan saring */
    .slrtx-tools {
      display: grid; gap: 0.75rem; min-width: 0; padding: 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--slrs-soft);
    }
    .slrtx-tools-row { display: grid; gap: 0.625rem; min-width: 0; }
    .slrtx-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; min-width: 0; }
    .slrtx-search { position: relative; display: block; min-width: 0; }
    .slrtx-search > i { position: absolute; left: 0.9rem; top: 50%; transform: translateY(-50%); color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none; }
    .slrtx-search input {
      width: 100%; min-height: 2.75rem; padding: 0.5rem 1rem 0.5rem 2.4rem; border-radius: 999px;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.8125rem; font-weight: 500; outline: none;
    }
    .slrtx-search input::placeholder { color: var(--slrs-muted); font-weight: 400; }
    .slrtx-field { display: grid; gap: 0.25rem; min-width: 0; font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }
    .slrtx-control {
      width: 100%; min-width: 0; min-height: 2.75rem; padding: 0.5rem 0.75rem; border-radius: 0.875rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background-color: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.8125rem; font-weight: 500; outline: none;
    }
    .slrtx-search input:focus, .slrtx-control:focus {
      border-color: var(--pb-form-focus, #1e81b0);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent);
    }
    /* HP: pil status satu baris yang bisa digeser, bukan empat baris
       bertumpuk. Melebar sampai tepi panel saring. Layar lebar: petak
       sejajar dalam kolom (lihat @container di bawah). */
    .slrtx-chips {
      position: relative; display: flex; flex-wrap: nowrap; gap: 0.375rem; min-width: 0;
      margin: -0.25rem -0.75rem; padding: 0.25rem 0.75rem; overflow-x: auto; overscroll-behavior-x: contain;
      scrollbar-width: none; scroll-padding-inline: 0.75rem;
    }
    .slrtx-chips::-webkit-scrollbar { display: none; }
    .slrtx-chip-dot { flex: none; width: 0.5rem; height: 0.5rem; border-radius: 999px; background: #a8a29e; }
    .slrtx-chip-dot[data-tone="ok"] { background: var(--pb-success, #15803d); }
    .slrtx-chip-dot[data-tone="warn"] { background: var(--pb-warning, #b45309); }
    .slrtx-chip-dot[data-tone="bad"] { background: var(--pb-danger, #b91c1c); }
    .slrtx-chip-dot[data-tone="info"] { background: var(--pb-brand-primary, #1e81b0); }
    .slrtx-chip {
      flex: none; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.5rem; padding: 0.375rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.75rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .slrtx-chip:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrtx-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrtx-chip.is-active {
      border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); font-weight: 600;
      box-shadow: inset 0 0 0 1px var(--slrs-c);
    }
    .slrtx-chip-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .slrtx-chip-count {
      min-width: 1.25rem; padding: 0.0625rem 0.375rem; border-radius: 999px; background: var(--slrs-soft);
      font-size: 0.6875rem; font-weight: 500; font-variant-numeric: tabular-nums; text-align: center;
    }
    .slrtx-chip.is-active .slrtx-chip-count { background: var(--slrs-c); color: #ffffff; }

    /* Daftar transaksi: tabel dalam bingkai bersudut bulat, baris berselang
       warna. Satu baris = satu tombol yang membuka detail. Isi baris ditata
       langsung di grid tombolnya (grid-template-areas), jadi susunannya bisa
       beda per lebar: HP seperti mutasi rekening, layar sedang tiga kolom,
       layar lebar lima kolom (Mobil, Pembeli, Tanggal, Nilai, Status). */
    .slrtx-list {
      display: grid; min-width: 0; overflow: hidden;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--pb-surface-card, #ffffff);
    }
    .slrtx-cols { display: none; }
    .slrtx-only-mid { display: none; }
    .slrtx-row { min-width: 0; border-top: 1px solid var(--slrs-line); }
    .slrtx-cols + .slrtx-row { border-top: 0; }
    .slrtx-row-btn {
      display: grid; grid-template-columns: 2.75rem minmax(0, 1fr) auto;
      grid-template-areas: "thumb car total" "thumb buyer date" "thumb code code" "thumb status status";
      align-items: baseline; gap: 0.125rem 0.75rem;
      width: 100%; min-width: 0; margin: 0; padding: 0.75rem 0.875rem; border: 0; border-radius: 0;
      background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color 0.15s ease;
    }
    .slrtx-row:nth-of-type(even) .slrtx-row-btn { background: color-mix(in srgb, var(--slrs-soft) 60%, #ffffff); }
    .slrtx-row .slrtx-row-btn:hover { background: var(--slrs-tint); }
    .slrtx-row-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    .slrtx-row.is-active .slrtx-row-btn { background: var(--slrs-tint); box-shadow: inset 3px 0 0 var(--slrs-c); }
    .slrtx-thumb {
      grid-area: thumb; align-self: start; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; overflow: hidden;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1rem;
    }
    .slrtx-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrtx-car { grid-area: car; min-width: 0; font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere; }
    .slrtx-code { grid-area: code; min-width: 0; font-family: var(--slrs-mono); font-size: 0.6875rem; line-height: 1.45; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrtx-buyer, .slrtx-contact { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; line-height: 1.45; }
    .slrtx-buyer { grid-area: buyer; font-weight: 500; }
    .slrtx-contact { grid-area: contact; display: none; font-weight: 400; color: var(--slrs-muted); }
    .slrtx-date { grid-area: date; justify-self: end; white-space: nowrap; font-size: 0.6875rem; line-height: 1.45; font-weight: 400; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
    .slrtx-total { grid-area: total; justify-self: end; white-space: nowrap; font-size: 0.875rem; line-height: 1.35; font-weight: 700; color: var(--slrs-ink); font-variant-numeric: tabular-nums; }
    .slrtx-due { font-size: 0.75rem; line-height: 1.45; font-weight: 400; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
    .slrtx-due-col, .slrtx-rest { display: none; }
    .slrtx-status { grid-area: status; align-self: start; display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; min-width: 0; padding-top: 0.375rem; }
    .slrtx-go { display: none; }

    /* Pindah halaman */
    .slrtx-pager { display: grid; gap: 0.625rem; min-width: 0; margin-bottom: -0.25rem; padding-top: 0.125rem; }
    .slrtx-pager-info { font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
    .slrtx-pager-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; }
    .slrtx-pager-nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; flex: 1 1 100%; }
    .slrtx .slrtx-pager-nav > button { min-height: 2.5rem; }
    .slrtx-pager-size { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }
    .slrtx-pager-size .slrtx-control { width: auto; min-height: 2.5rem; padding: 0.375rem 0.625rem; border-radius: 0.75rem; }

    /* Kosong dan memuat */
    .slrtx-empty { display: grid; justify-items: center; gap: 0.5rem; padding: 1.5rem 0.5rem 1.75rem; text-align: center; border-top: 1px solid var(--slrs-line); }
    .slrtx-tools + .slrtx-empty { border-top: 0; }
    .slrtx-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px; background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem; }
    .slrtx-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slrtx-empty-text { max-width: 24rem; font-size: 0.75rem; line-height: 1.5; font-weight: 400; color: var(--slrs-muted); }
    .slrtx-empty > button { margin-top: 0.25rem; min-height: 2.5rem; }
    .slrtx-skel { display: grid; grid-template-columns: 2.75rem minmax(0, 1fr); gap: 0.75rem; padding: 0.875rem; border-top: 1px solid var(--slrs-line); }
    .slrtx-skel:first-child { border-top: 0; }
    .slrtx-skel-box, .slrtx-skel-bar { border-radius: 0.5rem; background: var(--slrs-soft); }
    .slrtx-skel-box { height: 2.75rem; border-radius: 0.75rem; }
    .slrtx-skel-lines { display: grid; gap: 0.5rem; align-content: center; }
    .slrtx-skel-bar { height: 0.75rem; }
    .slrtx-skel-bar:last-child { width: 60%; }
    @media (prefers-reduced-motion: no-preference) {
      .slrtx-skel-box, .slrtx-skel-bar { animation: slrtx-pulse 1.4s ease-in-out infinite; }
    }
    @keyframes slrtx-pulse { 50% { opacity: 0.55; } }

    /* Tata letak mengikuti lebar area konten (container slrs), bukan layar. */
    @container slrs (min-width: 560px) {
      .slrtx-tools { padding: 1rem; }
      .slrtx-chips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: 0; padding: 0; overflow: visible; }
      .slrtx-chip { min-width: 0; border-radius: 0.875rem; }
      .slrtx-chip-count { margin-left: auto; }
      .slrtx-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slrtx-stat[data-tone="value"] { grid-column: 1 / -1; }
      .slrtx-stat { grid-template-columns: minmax(0, 1fr); align-content: start; align-items: start; gap: 0.25rem; padding: 0.875rem 1rem 1rem; }
      .slrtx-stat-label { grid-row: 1; }
      .slrtx-stat-value { grid-column: 1; grid-row: 2; margin-top: 0.25rem; font-size: 1.75rem; text-align: left; white-space: normal; overflow-wrap: anywhere; }
      .slrtx-stat-mark { font-size: 5.5rem; right: -0.75rem; bottom: -1.25rem; }
      .slrtx-stat:not([data-tone="value"]) .slrtx-stat-mark { display: block; }
      .slrtx-stat-help { grid-row: 3; padding-left: 0; }
      .slrtx-stat[data-tone="value"] .slrtx-stat-value { grid-row: 2; }
      .slrtx-pager { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
      .slrtx-pager-tools { justify-content: flex-end; }
      .slrtx-pager-nav { display: flex; flex: none; }
    }
    @container slrs (min-width: 700px) {
      .slrtx-chips { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    /* Layar sedang: Mobil & pembeli, Nilai, Status. Baris kosong 1fr di atas
       dan bawah menyerap sisa tinggi foto, jadi teks tetap di tengah baris. */
    @container slrs (min-width: 720px) {
      .slrtx-cols, .slrtx-row-btn {
        grid-template-columns: 3.25rem minmax(0, 1.05fr) minmax(0, 1.2fr) minmax(0, 1fr) 2rem;
        column-gap: 0.875rem;
      }
      .slrtx-cols {
        display: grid; grid-template-areas: ". hcar hmoney hstatus ."; align-items: center;
        padding: 0.625rem 0.875rem; background: var(--slrs-soft); border-bottom: 1px solid var(--slrs-line);
        font-size: 0.75rem; line-height: 1rem; font-weight: 600; color: var(--slrs-muted);
      }
      .slrtx-h-car { grid-area: hcar; }
      .slrtx-h-buyer { grid-area: hbuyer; display: none; }
      .slrtx-h-date { grid-area: hdate; display: none; }
      .slrtx-h-money { grid-area: hmoney; justify-self: end; }
      .slrtx-h-status { grid-area: hstatus; }
      .slrtx-only-mid { display: inline; }
      .slrtx-row-btn {
        grid-template-rows: 1fr auto auto auto auto 1fr;
        grid-template-areas:
          "thumb . . . go"
          "thumb car total status go"
          "thumb buyer due date go"
          "thumb code due . go"
          "thumb . rest . go"
          "thumb . . . go";
        row-gap: 0; padding: 0.75rem 0.875rem;
      }
      .slrtx-thumb { align-self: center; width: 3.25rem; height: 3.25rem; border-radius: 0.875rem; font-size: 1.125rem; }
      .slrtx-car, .slrtx-total { font-size: 0.9375rem; }
      .slrtx-buyer { color: var(--slrs-muted); font-weight: 400; }
      .slrtx-code, .slrtx-due-col, .slrtx-rest, .slrtx-buyer, .slrtx-date { margin-top: 0.125rem; }
      .slrtx-date { justify-self: start; font-size: 0.75rem; }
      .slrtx-due-col, .slrtx-rest { display: block; justify-self: end; text-align: right; }
      .slrtx-rest { grid-area: rest; }
      .slrtx-due-col { grid-area: due; }
      .slrtx-due-inline { display: none; }
      .slrtx-status { padding-top: 0; gap: 0.375rem; }
      .slrtx-go {
        grid-area: go; align-self: center; justify-self: end; display: grid; place-items: center;
        width: 2rem; height: 2rem; border-radius: 999px; background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.75rem;
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .slrtx-go-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      .slrtx-row-btn:hover .slrtx-go, .slrtx-row.is-active .slrtx-go { background: var(--slrs-c); color: #ffffff; }
    }
    @container slrs (min-width: 860px) {

      .slrtx-tools-row { grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 0.5rem; }
      .slrtx-filters { display: flex; }
      .slrtx-filters .slrtx-field { width: 10.5rem; }
    }
    @container slrs (min-width: 900px) {
      .slrtx-chips { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    /* Empat petak Ringkasan sebaris hanya bila tiap petak cukup lebar untuk
       label satu baris; di bawahnya Total nilai tetap satu baris penuh. */
    @container slrs (min-width: 1040px) {
      .slrtx-stats { grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); }
      .slrtx-stat[data-tone="value"] { grid-column: auto; }
    }
    /* Layar lebar: kolom Mobil, Pembeli, Nilai (rata kanan), Status; tanggal
       di bawah pil status. */
    @container slrs (min-width: 900px) {
      .slrtx-cols, .slrtx-row-btn {
        grid-template-columns: 3.25rem minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1.05fr) 2rem;
        column-gap: 0.875rem;
      }
      .slrtx-cols { grid-template-areas: ". hcar hbuyer hmoney hstatus ."; }
      .slrtx-h-buyer { display: block; }
      .slrtx-only-mid { display: none; }
      .slrtx-row-btn {
        grid-template-rows: 1fr auto auto auto 1fr;
        grid-template-areas:
          "thumb . . . . go"
          "thumb car buyer total status go"
          "thumb code contact due date go"
          "thumb . . rest . go"
          "thumb . . . . go";
      }
      .slrtx-buyer { color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 600; margin-top: 0; }
      .slrtx-contact { display: block; margin-top: 0.125rem; }
    }
    /* Paling lebar: Tanggal jadi kolom sendiri. */
    @container slrs (min-width: 1040px) {
      .slrtx-cols, .slrtx-row-btn {
        grid-template-columns: 3.25rem minmax(0, 1.2fr) minmax(0, 1.05fr) minmax(0, 0.75fr) minmax(0, 1.5fr) minmax(0, 1.05fr) 2rem;
      }
      .slrtx-cols { grid-template-areas: ". hcar hbuyer hdate hmoney hstatus ."; }
      .slrtx-h-date { display: block; }
      .slrtx-row-btn {
        grid-template-areas:
          "thumb . . . . status go"
          "thumb car buyer date total status go"
          "thumb code contact . due status go"
          "thumb . . . rest status go"
          "thumb . . . . status go";
      }
      .slrtx-date { margin-top: 0; }
      .slrtx-status { align-self: center; padding-left: 0.25rem; }
    }
    ${compactStatTilesCss({ list: ".slrtx-stats", tile: ".slrtx-stat", label: ".slrtx-stat-label", icon: ".slrtx-stat-icon", value: ".slrtx-stat-value", mark: ".slrtx-stat-mark", help: ".slrtx-stat-help", mainTone: "value" })}
  `;
  document.head.append(style);
}
