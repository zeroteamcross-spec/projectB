import { ensureShowroomPageStyle } from "./sellerShowroomView.js";

const STYLE_ID = "slrci_car_inspection_style";

/**
 * Gaya halaman Inspeksi per mobil (showroom dan Admin), dibungkus .slrs.
 * Warna kondisi: Baik hijau, Kurang baik kuning, Tidak baik merah,
 * Tidak tersedia abu-abu.
 */
export function ensureCarInspectionStyle() {
  ensureShowroomPageStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrci-page {
      --slrci-good: var(--pb-success, #15803d);
      --slrci-fair: #b45309;
      --slrci-bad: var(--pb-danger, #b91c1c);
      --slrci-na: #475569;
    }
    .slrci-card { display: grid; gap: 0.875rem; padding: 1rem; }
    .slrci-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-width: 0; }
    .slrci-title { margin: 0; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 1rem; line-height: 1.3; font-weight: 600; }
    .slrci-title i {
      flex: none; display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.8125rem;
    }
    .slrci-hint { margin: 0; font-size: 0.8125rem; line-height: 1.5; color: var(--slrs-muted); }
    .slrci-msg { margin: 0; padding: 0.625rem 0.875rem; border-radius: 0.875rem; font-size: 0.8125rem; font-weight: 600; }
    .slrci-msg.is-ok { background: color-mix(in srgb, var(--slrci-good) 10%, #ffffff); color: color-mix(in srgb, var(--slrci-good) 85%, #000000); }
    .slrci-msg.is-bad { background: color-mix(in srgb, var(--slrci-bad) 9%, #ffffff); color: var(--slrci-bad); }

    .slrci-progress { display: grid; gap: 0.5rem; }
    .slrci-progress-line { margin: 0; display: flex; align-items: baseline; gap: 0.375rem; font-size: 0.8125rem; color: var(--slrs-muted); }
    .slrci-progress-line strong { font-size: 1.5rem; line-height: 1; font-weight: 700; color: var(--pb-text, #1c1917); font-variant-numeric: tabular-nums; }
    .slrci-progress-pct { margin-left: auto; font-weight: 700; color: var(--slrs-ink); font-variant-numeric: tabular-nums; }
    .slrci-track { height: 0.5rem; overflow: hidden; border-radius: 999px; background: var(--slrs-soft); }
    .slrci-track span { display: block; height: 100%; border-radius: inherit; background: var(--slrs-c); transition: width 250ms ease; }

    .slrci-counts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
    .slrci-count {
      display: flex; align-items: center; gap: 0.5rem; min-width: 0; padding: 0.5rem 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; font-size: 0.8125rem;
    }
    .slrci-count-dot { flex: none; width: 0.5rem; height: 0.5rem; border-radius: 999px; background: var(--slrci-na); }
    .slrci-count.is-good .slrci-count-dot { background: var(--slrci-good); }
    .slrci-count.is-fair .slrci-count-dot { background: var(--slrci-fair); }
    .slrci-count.is-bad .slrci-count-dot { background: var(--slrci-bad); }
    .slrci-count-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--slrs-muted); }
    .slrci-count strong { margin-left: auto; font-variant-numeric: tabular-nums; }
    .slrci-summary textarea { min-height: 4.5rem; }

    /* Kelompok + item */
    .slrci-groups { display: grid; gap: 1rem; }
    .slrci-group { display: grid; padding: 0; }
    .slrci-group-head {
      display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.875rem 1rem;
      border-bottom: 1px solid var(--slrs-line); background: var(--slrs-tint);
    }
    .slrci-group-title { margin: 0; min-width: 0; font-size: 0.9375rem; font-weight: 700; color: var(--slrs-ink); }
    .slrci-group-count {
      flex: none; display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.2rem 0.625rem; border-radius: 999px;
      background: var(--pb-surface-card, #ffffff); color: var(--slrs-muted); font-size: 0.75rem; font-weight: 600; font-variant-numeric: tabular-nums;
    }
    .slrci-group-count.is-done { color: var(--slrci-good); }
    .slrci-items { display: grid; margin: 0; padding: 0; list-style: none; }
    .slrci-item { display: grid; gap: 0.5rem; padding: 0.875rem 1rem; }
    .slrci-item + .slrci-item { border-top: 1px solid var(--slrs-line); }
    .slrci-item-name { margin: 0; font-size: 0.9375rem; line-height: 1.35; font-weight: 600; }
    .slrci-item-desc { margin: -0.25rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: var(--slrs-muted); }

    .slrci-conds { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.375rem; }
    .slrci-cond {
      --slrci-tone: var(--slrci-na);
      display: flex; align-items: center; justify-content: center; gap: 0.375rem; min-width: 0; min-height: 2.75rem; padding: 0.375rem 0.5rem;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.8125rem; font-weight: 600; line-height: 1.2; text-align: center; cursor: pointer;
      transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
    }
    .slrci-cond i { flex: none; font-size: 0.875rem; color: var(--slrci-tone); }
    .slrci-cond.is-good { --slrci-tone: var(--slrci-good); }
    .slrci-cond.is-fair { --slrci-tone: var(--slrci-fair); }
    .slrci-cond.is-bad { --slrci-tone: var(--slrci-bad); }
    .slrci-cond:hover:not(:disabled):not(.is-active) { border-color: color-mix(in srgb, var(--slrci-tone) 45%, #ffffff); background: color-mix(in srgb, var(--slrci-tone) 6%, #ffffff); }
    .slrci-cond.is-active { border-color: var(--slrci-tone); background: var(--slrci-tone); color: #ffffff; box-shadow: 0 4px 10px -6px var(--slrci-tone); }
    .slrci-cond.is-active i { color: #ffffff; }
    .slrci-cond:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrci-cond:disabled { opacity: 0.55; cursor: default; }

    .slrci-notes { display: grid; gap: 0.375rem; }
    .slrci-notes-toggle {
      justify-self: start; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.25rem; padding: 0 0.25rem;
      border: 0; background: none; color: var(--slrs-ink); font-size: 0.8125rem; font-weight: 600; cursor: pointer;
    }
    .slrci-notes-toggle i { font-size: 0.75rem; }
    .slrci-notes-toggle:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.375rem; }
    .slrci-notes-input {
      width: 100%; min-height: 4.5rem; resize: vertical; padding: 0.5rem 0.75rem; border: 1px solid var(--pb-form-border, var(--slrs-line));
      border-radius: 0.75rem; background: #ffffff; font: inherit; font-size: 0.875rem; color: var(--pb-text, #1c1917);
    }
    .slrci-notes-input:focus { outline: none; border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 20%, transparent); }

    /* Bilah simpan: menempel di bawah layar saat menggulir, berhenti di
       bawah item terakhir, jadi tidak lagi menutupi tombol kondisi. */
    .slrci-savebar {
      position: sticky; bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px)); z-index: 5;
      display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.625rem 0.625rem 0.625rem 1rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: rgba(255, 255, 255, 0.97);
      box-shadow: 0 18px 36px -14px rgba(15, 23, 42, 0.4), 0 2px 6px rgba(15, 23, 42, 0.08);
    }
    .slrci-savebar.is-dirty { border-color: #f2c46d; background: #fffaf0; }
    .slrci-savebar-status { display: grid; gap: 0.0625rem; min-width: 0; font-size: 0.75rem; color: var(--slrs-muted); }
    .slrci-savebar-status strong { font-size: 0.875rem; color: var(--pb-text, #1c1917); font-variant-numeric: tabular-nums; }
    .slrci-savebar.is-dirty .slrci-savebar-status span { color: #8a5a00; font-weight: 600; }
    .slrci-savebar button { flex: none; min-height: 2.75rem; }

    @container slrs (min-width: 560px) {
      .slrci-card { padding: 1.25rem; }
      .slrci-counts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrci-conds { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrci-item, .slrci-group-head { padding-left: 1.25rem; padding-right: 1.25rem; }
    }
  `;
  document.head.append(style);
}
