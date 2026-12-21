const STYLE_ID = "adpv-style";

/**
 * Gaya halaman Approval Queue admin (pages/approvalsPage.js) dan modal
 * pratinjaunya (adminApprovalDetailPanel.js). Tata letak mengikuti lebar
 * area konten (container adpv), bukan lebar layar, karena sidebar admin
 * memakan sebagian layar. Modal dirender di luar halaman, jadi gayanya
 * tidak bergantung pada container itu.
 *
 * Warna petak ringkasan sama dengan Ringkasan di halaman seller
 * (sellerTransactionsStyle.js); semuanya sudah diuji >= 4.5:1 terhadap
 * teks putih.
 */
export function ensureApprovalsStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .adpv {
      --adpv-c: var(--pb-brand-primary, #1e81b0);
      --adpv-text: #111827; --adpv-muted: #6b7280; --adpv-line: #eee8e1; --adpv-soft: #f6f3ef;
      display: grid; gap: 1rem; min-width: 0; container: adpv / inline-size; color: var(--adpv-text);
    }

    /* Judul */
    .adpv-head { display: grid; gap: 0.875rem; padding: 0.25rem 0.125rem 0; }
    .adpv-title { margin: 0; font-size: 1.5rem; line-height: 1.2; font-weight: 800; letter-spacing: -0.01em; }
    .adpv-sub { margin: 0.375rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: var(--adpv-muted); }
    .adpv-head > button { width: 100%; }

    .adpv-card {
      min-width: 0; background: #ffffff; border: 1px solid var(--adpv-line); border-radius: 1.25rem;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 18px 40px -28px rgba(15, 23, 42, 0.28);
    }

    /* Ringkasan: empat petak berwarna, dua kolom di HP. */
    .adpv-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; margin: 0; }
    .adpv-stat {
      position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 0.375rem; align-content: start;
      min-width: 0; margin: 0; padding: 0.875rem 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
      background: linear-gradient(135deg, var(--adpv-from) 0%, var(--adpv-to) 100%);
      box-shadow: 0 14px 26px -18px var(--adpv-from);
    }
    .adpv-stat[data-tone="total"] { --adpv-from: color-mix(in srgb, var(--adpv-c) 78%, #000000); --adpv-to: var(--adpv-c); }
    .adpv-stat[data-tone="approval"] { --adpv-from: #c2410c; --adpv-to: #e11d48; }
    .adpv-stat[data-tone="account"] { --adpv-from: #4338ca; --adpv-to: #7c3aed; }
    .adpv-stat[data-tone="showroom"] { --adpv-from: #047857; --adpv-to: #0f766e; }
    .adpv-stat::before {
      content: ""; position: absolute; z-index: -1; top: -4.5rem; right: -3rem; width: 10rem; height: 10rem; border-radius: 999px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%); pointer-events: none;
    }
    .adpv-stat-label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.75rem; line-height: 1.3; font-weight: 600; }
    .adpv-stat-icon {
      flex: none; display: grid; place-items: center; width: 1.625rem; height: 1.625rem; border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.2); font-size: 0.75rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
    }
    .adpv-stat-value { margin: 0; font-size: 1.625rem; line-height: 1.1; font-weight: 800; font-variant-numeric: tabular-nums; }
    .adpv-stat-mark {
      position: absolute; z-index: -1; right: -0.5rem; bottom: -1rem; font-size: 4.25rem; line-height: 1;
      color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
    }

    /* Saring */
    .adpv-filter { display: grid; gap: 0.625rem; padding: 0.875rem; }
    .adpv-search { position: relative; min-width: 0; }
    .adpv-search > i { position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%); color: var(--adpv-muted); font-size: 0.8125rem; pointer-events: none; }
    .adpv-search > input { padding-left: 2.375rem; }
    .adpv .adpv-control { min-height: 2.75rem; max-height: none; font-size: 0.8125rem; }
    .adpv-selects, .adpv-filter-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
    .adpv-filter-actions > button { min-height: 2.75rem; }

    /* Daftar */
    .adpv-list-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 1rem 1rem 0.75rem; }
    .adpv-list-title { margin: 0; font-size: 0.9375rem; font-weight: 700; }
    .adpv-pill {
      display: inline-flex; align-items: center; min-height: 1.625rem; padding: 0 0.625rem; border-radius: 999px;
      font-size: 0.6875rem; font-weight: 600; white-space: nowrap; background: var(--adpv-soft); color: #44403c;
    }
    .adpv-pill.is-warning { background: #fff1e6; color: #9a3412; }
    .adpv-pill.is-account { background: #eef0ff; color: #3730a3; }
    .adpv-pill.is-success { background: #e7f6ee; color: #166534; }
    .adpv-pill.is-danger { background: #fdecec; color: #991b1b; }
    .adpv-pill.is-count { background: color-mix(in srgb, var(--adpv-c) 10%, #ffffff); color: color-mix(in srgb, var(--adpv-c) 80%, #000000); }
    .adpv-rows { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--adpv-line); }
    .adpv-row {
      display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.625rem 0.75rem; align-items: start;
      padding: 0.875rem 1rem; border-bottom: 1px solid var(--adpv-line); transition: background-color 150ms;
    }
    .adpv-row:last-child { border-bottom: 0; }
    .adpv-row.is-selected { background: color-mix(in srgb, var(--adpv-c) 6%, #ffffff); }
    .adpv-avatar {
      display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 999px; flex: none;
      font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.02em;
      color: color-mix(in srgb, var(--adpv-c) 82%, #000000); background: color-mix(in srgb, var(--adpv-c) 12%, #ffffff);
    }
    .adpv-who { display: grid; gap: 0.125rem; min-width: 0; }
    .adpv-name { margin: 0; font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere; }
    .adpv-email { margin: 0; font-size: 0.75rem; line-height: 1.4; color: var(--adpv-muted); overflow-wrap: anywhere; }
    .adpv-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; margin: 0.25rem 0 0; font-size: 0.75rem; color: var(--adpv-muted); }
    .adpv-meta > span + span::before { content: "·"; margin-right: 0.5rem; color: #c4bcb2; }
    .adpv-tags { grid-column: 2; display: flex; flex-wrap: wrap; gap: 0.375rem; min-width: 0; }
    .adpv-row-action { grid-column: 1 / -1; min-width: 0; }
    .adpv-row-action > button { width: 100%; min-height: 2.625rem; }
    .adpv-empty { display: grid; justify-items: center; gap: 0.375rem; padding: 2.5rem 1.25rem; text-align: center; }
    .adpv-empty-icon {
      display: grid; place-items: center; width: 3rem; height: 3rem; margin-bottom: 0.25rem; border-radius: 999px;
      color: color-mix(in srgb, var(--adpv-c) 80%, #000000); background: color-mix(in srgb, var(--adpv-c) 10%, #ffffff); font-size: 1.125rem;
    }
    .adpv-empty-title { margin: 0; font-size: 0.9375rem; font-weight: 700; }
    .adpv-empty-text { margin: 0; max-width: 26rem; font-size: 0.8125rem; line-height: 1.5; color: var(--adpv-muted); }
    .adpv-skeleton { height: 4.5rem; margin: 0.75rem 1rem; border-radius: 0.875rem; background: var(--adpv-soft); animation: adpv-pulse 1.4s ease-in-out infinite; }
    @keyframes adpv-pulse { 50% { opacity: 0.55; } }

    /* Halaman */
    .adpv-pager {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;
      padding: 0.875rem 1rem; border-top: 1px solid var(--adpv-line); font-size: 0.75rem; color: var(--adpv-muted);
    }
    .adpv-pager-tools { display: flex; align-items: center; gap: 0.5rem; }
    .adpv-pager select {
      min-height: 2.25rem; padding: 0 1.75rem 0 0.75rem; border: 1px solid var(--adpv-line); border-radius: 0.75rem;
      background-color: #ffffff; font-size: 0.75rem; color: var(--adpv-text);
    }
    .adpv-page-btn {
      display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 999px; border: 0;
      color: #ffffff; background: var(--adpv-c); font-size: 0.75rem; transition: filter 150ms, opacity 150ms;
    }
    .adpv-page-btn:hover:not(:disabled) { filter: brightness(0.95); }
    .adpv-page-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    .adpv-page-btn.is-prev i { transform: scaleX(-1); }
    .adpv-page-now { min-width: 3.25rem; text-align: center; font-weight: 600; color: var(--adpv-text); font-variant-numeric: tabular-nums; }
    .adpv-msg { padding: 0.75rem 1rem; border-radius: 0.875rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; background: #fdecec; color: #991b1b; }

    @container adpv (min-width: 640px) {
      .adpv-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
      .adpv-head > button { width: auto; }
      .adpv-title { font-size: 1.75rem; }
      .adpv-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .adpv-stat-value { font-size: 1.875rem; }
      .adpv-filter { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: 1rem; }
      .adpv-search { grid-column: 1 / -1; }
      .adpv-list-head { padding: 1.125rem 1.25rem 0.875rem; }
      .adpv-row { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; padding: 0.875rem 1.25rem; }
      .adpv-tags { grid-column: 2; }
      .adpv-row-action { grid-column: 3; grid-row: 1 / span 2; }
      .adpv-row-action > button { width: auto; min-width: 8rem; }
      .adpv-pager { padding: 0.875rem 1.25rem; }
    }
    @container adpv (min-width: 900px) {
      .adpv-filter { grid-template-columns: minmax(0, 1fr) minmax(0, 23rem) auto; align-items: center; }
      .adpv-search { grid-column: auto; }
      .adpv-filter-actions { grid-template-columns: repeat(2, auto); }
      .adpv-filter-actions > button { padding-inline: 1.25rem; }
      .adpv-row { grid-template-columns: auto minmax(0, 1fr) minmax(0, 15rem) auto; }
      .adpv-tags { grid-column: 3; grid-row: 1; justify-content: flex-start; }
      .adpv-row-action { grid-column: 4; grid-row: 1; }
    }

    /* Modal pratinjau */
    .adpv-modal {
      --adpv-c: var(--pb-brand-primary, #1e81b0); --adpv-soft: #f6f3ef;
      display: grid; gap: 1rem; min-width: 0; color: #111827;
    }
    .adpv-modal-who { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.875rem; align-items: center; }
    .adpv-modal-who .adpv-avatar { width: 3.25rem; height: 3.25rem; font-size: 1rem; }
    .adpv-modal-name { margin: 0; font-size: 1.125rem; line-height: 1.3; font-weight: 800; overflow-wrap: anywhere; }
    .adpv-modal-email { margin: 0.125rem 0 0; font-size: 0.8125rem; color: #6b7280; overflow-wrap: anywhere; }
    .adpv-modal-who .adpv-tags { grid-column: 1 / -1; }
    .adpv-sec { display: grid; gap: 0.25rem; padding: 0.875rem 1rem 0.375rem; border: 1px solid #eee8e1; border-radius: 1rem; background: #ffffff; }
    .adpv-sec-title { display: flex; align-items: center; gap: 0.5rem; margin: 0 0 0.25rem; font-size: 0.8125rem; font-weight: 700; }
    .adpv-sec-title > i { color: var(--pb-brand-primary, #1e81b0); font-size: 0.8125rem; }
    .adpv-dl { margin: 0; }
    .adpv-dl > div { display: grid; grid-template-columns: 8.5rem minmax(0, 1fr); gap: 0.75rem; padding: 0.5rem 0; border-top: 1px solid #f3eee8; font-size: 0.8125rem; }
    .adpv-dl > div:first-child { border-top: 0; }
    .adpv-dl dt { color: #6b7280; }
    .adpv-dl dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
    .adpv-pay { display: grid; gap: 0.625rem; padding: 0.25rem 0 0.75rem; }
    .adpv-pay-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8125rem; }
    .adpv-pay-note { margin: 0; font-size: 0.75rem; line-height: 1.5; color: #57534e; overflow-wrap: anywhere; }
    .adpv-pay-note.is-danger { color: #991b1b; }
    .adpv-proof { display: inline-flex; align-items: center; gap: 0.375rem; width: fit-content; font-size: 0.8125rem; font-weight: 600; color: var(--pb-brand-primary, #1e81b0); text-decoration: underline; text-underline-offset: 2px; }
    .adpv-pay-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
    .adpv-decide-note { margin: 0; padding: 0.625rem 0.875rem; border-radius: 0.875rem; font-size: 0.75rem; line-height: 1.5; background: #fff7ed; color: #9a3412; }
    .adpv-decide-note.is-done { background: #e7f6ee; color: #166534; }
    /* Tombol keputusan menempel di bawah isi modal yang bergulir, supaya
       "Approve user" selalu terlihat. Margin negatif = padding isi modal
       (px-5 py-5, sm:px-6 di ui/primitives/modal.js). */
    .adpv-decide-actions {
      position: sticky; bottom: -1.25rem; z-index: 1; display: grid; gap: 0.5rem;
      margin: 0 -1.25rem -1.25rem; padding: 0.875rem 1.25rem 1.25rem;
      background: #ffffff; border-top: 1px solid #eee8e1; box-shadow: 0 -10px 24px -18px rgba(15, 23, 42, 0.35);
    }
    .adpv-decide-actions > button { min-height: 2.75rem; }
    .adpv-decide-actions > button:only-child { grid-column: 1 / -1; }
    @media (min-width: 640px) {
      .adpv-decide-actions { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-inline: -1.5rem; padding-inline: 1.5rem; }
    }
  `;
  document.head.append(style);
}

/** Dua huruf depan nama (atau email) untuk avatar. */
export function initials(user = null) {
  const source = String(user?.name || user?.email || "").trim();
  if (!source) {
    return "?";
  }
  const words = source.replace(/@.*$/, "").split(/[\s._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
}

const ACCOUNT_STATUS_LABEL = {
  active: "Akun aktif",
  pending: "Akun belum aktif",
  suspended: "Akun ditangguhkan",
  inactive: "Akun nonaktif",
  rejected: "Akun ditolak",
};

/** Label status akun yang dibaca admin (bukan nilai mentah dari database). */
export function accountStatusLabel(status) {
  const key = String(status ?? "").trim().toLowerCase();
  return ACCOUNT_STATUS_LABEL[key] ?? (key ? `Akun ${key}` : "Status akun tidak diketahui");
}
