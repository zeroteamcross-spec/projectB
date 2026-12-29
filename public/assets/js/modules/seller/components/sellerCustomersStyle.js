const STYLE_ID = "slrcust_customers_style";

/**
 * Gaya halaman Data Pelanggan seller (pages/customersPage.js dan
 * components/sellerCustomersList.js).
 *
 * Kerangkanya memakai kelas .slrs-* dari sellerShowroomView.js (judul, kartu
 * bagian, pil) supaya seragam dengan Showroom Saya dan Inspeksi, dan ikut
 * warna header showroom. Di sini hanya bagian khusus halaman ini.
 *
 * Satu baris pelanggan dipakai untuk HP dan layar lebar: di HP isinya
 * bertumpuk (nama, nomor, lalu tujuan dan waktu chat), di layar lebar
 * menjadi kolom seperti tabel. Lebarnya dibaca dari daftar itu sendiri
 * (container slrcust-list), jadi ikut berubah saat sidebar dibuka atau
 * disembunyikan.
 */
export function ensureSellerCustomersStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrcust .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }
    .slrcust .slrs-pill[hidden], .slrcust .slrs-sec-note[hidden] { display: none; }
    .slrcust-sr {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }

    /* Cari */
    .slrcust-tools { display: grid; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrcust-tools[hidden] { display: none; }
    .slrcust-search { position: relative; display: block; min-width: 0; }
    .slrcust-search > i {
      position: absolute; left: 1rem; top: 50%; transform: translateY(-50%);
      color: var(--slrs-muted); font-size: 0.8125rem; pointer-events: none;
    }
    .slrcust-search input {
      width: 100%; min-height: 2.75rem; padding: 0.5rem 1rem 0.5rem 2.5rem; border-radius: 999px;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.875rem; font-weight: 500; outline: none;
    }
    .slrcust-search input::placeholder { color: var(--slrs-muted); font-weight: 400; }
    .slrcust-search input:focus {
      border-color: var(--pb-form-focus, #1e81b0);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent);
    }

    /* Daftar */
    .slrcust-list { display: grid; min-width: 0; container: slrcust-list / inline-size; }
    .slrcust-list-body { display: grid; min-width: 0; margin: 0; padding: 0; list-style: none; }
    .slrcust-list-body:last-child { margin-bottom: -0.75rem; }
    .slrcust-head { display: none; }

    .slrcust-row {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.5rem 0.75rem;
      position: relative; min-width: 0; padding: 0.875rem 0; border-top: 1px solid var(--slrs-line);
    }
    .slrcust-who { grid-column: 1; grid-row: 1; display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
    .slrcust-avatar {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.8125rem; font-weight: 600; letter-spacing: 0;
    }
    .slrcust-avatar i { font-size: 0.875rem; }
    .slrcust-who-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrcust-name { font-size: 0.875rem; line-height: 1.35; font-weight: 600; overflow-wrap: anywhere; }
    /* Nomor pelanggan: angka sama lebar dan sedikit lebih besar supaya mudah dibaca dan dicocokkan. */
    .slrcust-phone {
      font-size: 0.875rem; line-height: 1.35; font-weight: 500; color: var(--pb-text, #1c1917);
      font-variant-numeric: tabular-nums; letter-spacing: 0.01em; white-space: nowrap;
    }
    .slrcust-act { grid-column: 2; grid-row: 1; display: flex; justify-content: flex-end; }

    .slrcust-meta {
      grid-column: 1 / -1; grid-row: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.875rem;
      min-width: 0; padding-left: 3.25rem; font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: var(--slrs-muted);
    }
    .slrcust-targets { display: contents; }
    .slrcust-target { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; min-width: 0; flex: 1 1 100%; }
    .slrcust-target .slrs-pill { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
    .slrcust-target-key { font-weight: 400; }
    .slrcust-target-num, .slrcust-first { display: none; }
    .slrcust-count, .slrcust-time { display: inline-flex; align-items: center; gap: 0.375rem; min-width: 0; }
    .slrcust-time p { margin: 0; }
    .slrcust-num { font-variant-numeric: tabular-nums; }
    .slrcust-meta-icon { flex: none; display: inline-flex; font-size: 0.6875rem; color: var(--slrs-muted); }

    /* Tombol chat di tiap baris: hijau WhatsApp supaya mudah terlihat, di HP hanya ikon. Hijau #15803d >= 4.5:1 dengan teks putih. */
    .slrs .slrcust-chat {
      min-width: 2.75rem; min-height: 2.75rem; padding: 0; border-radius: 999px; gap: 0.5rem;
      font-size: 0.75rem; font-weight: 600;
    }
    .slrs .slrcust-chat.slrs-btn-quiet { border-color: #15803d; background-color: #15803d; color: #ffffff; box-shadow: 0 8px 18px -14px #15803d; }
    .slrs .slrcust-chat.slrs-btn-quiet:hover { border-color: #166534; background-color: #166534; }
    .slrs .slrcust-chat i { font-size: 1.125rem; }
    .slrcust-chat-label {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }

    /* Memuat */
    .slrcust-skel { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 0; border-top: 1px solid var(--slrs-line); }
    .slrcust-skel-dot { flex: none; width: 2.5rem; height: 2.5rem; border-radius: 999px; background: color-mix(in srgb, var(--slrs-line) 55%, #ffffff); }
    .slrcust-skel-lines { display: grid; gap: 0.5rem; flex: 1 1 auto; }
    .slrcust-skel-line { height: 0.75rem; border-radius: 999px; background: color-mix(in srgb, var(--slrs-line) 55%, #ffffff); animation: slrcust-pulse 1.4s ease-in-out infinite; }
    .slrcust-skel-line:last-child { width: 55%; }
    @keyframes slrcust-pulse { 50% { opacity: 0.55; } }
    @media (prefers-reduced-motion: reduce) { .slrcust-skel-line { animation: none; } }

    /* Kosong / gagal dimuat */
    .slrcust-empty {
      display: grid; justify-items: center; gap: 0.5rem; padding: 1.5rem 0.5rem 1.75rem; text-align: center;
      border-top: 1px solid var(--slrs-line);
    }
    .slrcust-empty-icon {
      display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px;
      background: var(--slrs-soft); color: var(--slrs-muted); font-size: 1.125rem;
    }
    .slrcust-empty-title { font-size: 0.875rem; font-weight: 600; }
    .slrcust-empty-text { max-width: 24rem; font-size: 0.75rem; font-weight: 400; line-height: 1.5; color: var(--slrs-muted); }
    .slrcust-empty > button { min-height: 2.5rem; margin-top: 0.25rem; padding: 0 1.25rem; border-radius: 999px; }

    /* Halaman daftar */
    .slrcust-pager {
      display: grid; gap: 0.75rem; margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line);
      font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted);
    }
    .slrcust-pager-nav { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .slrcust-pager-pages { display: none; }
    .slrcust-pager-status { font-weight: 500; color: var(--pb-text, #1c1917); font-variant-numeric: tabular-nums; text-align: center; }
    .slrs .slrcust-pager-btn { min-height: 2.5rem; min-width: 2.5rem; padding: 0 0.875rem; border-radius: 999px; font-weight: 500; }
    .slrs .slrcust-pager-btn i { font-size: 0.6875rem; }
    /* Di HP Sebelumnya/Berikutnya tinggal panah, supaya "Halaman 1 dari 5" muat di tengah. */
    .slrs .slrcust-pager-btn.has-icon { padding: 0; }
    .slrcust-pager-label {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }
    .slrs .slrcust-page-btn { padding: 0 0.5rem; font-variant-numeric: tabular-nums; }
    .slrs .slrcust-page-btn[aria-current="page"] {
      border-color: var(--slrs-c); background-color: var(--slrs-tint); color: var(--slrs-ink); opacity: 1; cursor: default;
    }
    .slrcust-pager-gap { padding: 0 0.25rem; color: var(--slrs-muted); }
    .slrcust-pager-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 1rem; }
    .slrcust-pager-field { display: inline-flex; align-items: center; gap: 0.5rem; font-weight: 500; }
    .slrcust-pager-field select, .slrcust-pager-field input {
      min-height: 2.5rem; padding: 0 0.75rem; border-radius: 999px; border: 1px solid var(--pb-form-border, #e7dccd);
      background: var(--pb-form-input-bg, #ffffff); color: var(--pb-text, #1c1917);
      font-size: 0.8125rem; font-weight: 500; font-variant-numeric: tabular-nums; outline: none;
    }
    .slrcust-pager-field input { width: 4.5rem; }
    .slrcust-pager-field select:focus, .slrcust-pager-field input:focus {
      border-color: var(--pb-form-focus, #1e81b0);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent);
    }
    .slrcust-pager-jump { display: inline-flex; align-items: center; gap: 0.5rem; }

    @container slrcust-list (min-width: 30rem) {
      .slrs .slrcust-chat { padding: 0 1rem; }
      .slrs .slrcust-chat i { font-size: 1rem; }
      .slrcust-chat-label { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; }
      .slrcust-target { flex: 0 1 auto; }
      .slrs .slrcust-pager-btn.has-icon { padding: 0 0.875rem; }
      .slrcust-pager-label { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; }
    }

    /* Layar lebar: kolom seperti tabel, judul kolom di atas. */
    @container slrcust-list (min-width: 46rem) {
      .slrcust-head, .slrcust-row {
        grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.2fr) 5.5rem minmax(0, 1.1fr) 9.5rem; column-gap: 1rem;
      }
      .slrcust-head {
        display: grid; padding: 0.625rem 0; border-top: 1px solid var(--slrs-line);
        font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted);
      }
      .slrcust-row { align-items: center; padding: 0.75rem 0; }
      .slrcust-meta { display: contents; }
      .slrcust-targets { grid-column: 2; grid-row: 1; display: grid; justify-items: start; gap: 0.5rem; min-width: 0; }
      .slrcust-target { display: grid; justify-items: start; gap: 0.25rem; max-width: 100%; }
      .slrcust-via { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.375rem; }
      .slrcust-count { grid-column: 3; grid-row: 1; font-size: 0.8125rem; font-weight: 500; color: var(--pb-text, #1c1917); }
      .slrcust-time { grid-column: 4; grid-row: 1; display: grid; gap: 0.125rem; font-size: 0.8125rem; font-weight: 500; color: var(--pb-text, #1c1917); }
      .slrcust-meta-icon, .slrcust-count-unit { display: none; }
      .slrcust-target:not(.slrcust-via) .slrcust-target-key {
        position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
        clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
      }
      .slrcust-target-num, .slrcust-first { display: block; font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted); }
      .slrcust-via .slrcust-target-key { font-size: 0.75rem; color: var(--slrs-muted); }
      .slrcust-act { grid-column: 5; }
      .slrcust-pager-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.25rem; }
      .slrcust-pager-status { display: none; }
      .slrcust-pager-tools { justify-content: flex-end; column-gap: 1.5rem; }
      .slrcust-pager-tools > :first-child { margin-right: auto; }
    }
  `;
  document.head.append(style);
}
