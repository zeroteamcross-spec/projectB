import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { LEDGER_STATUS_TONES } from "../../../utils/affiliateLedgerText.js";

/*
 * Tampilan halaman Komisi marketing: kepala total komisi, rincian status
 * pembayaran, dan riwayat komisi per bulan. Warna status sama dengan
 * Dashboard marketing.
 */

const STYLE_ID = "afl-style";
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const NEUTRAL_TONE = { color: "#6b7280", icon: "commission" };
const ENTRY_ICONS = { accrual: "carFront", adjustment: "sparkles", payout: "bank" };

/** "2026-12-19 14:20:00" -> { key: "2026-12", month: "Desember 2026", date: "19 Des 2026, 14.20" }. */
export function ledgerDateParts(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!match) {
    return { key: "", month: "Tanpa tanggal", date: "" };
  }
  const [, year, month, day, hour, minute] = match;
  const monthIndex = Math.min(11, Math.max(0, Number(month) - 1));
  const date = `${Number(day)} ${MONTHS_SHORT[monthIndex]} ${year}${hour ? `, ${hour}.${minute}` : ""}`;
  return { key: `${year}-${month}`, month: `${MONTHS[monthIndex]} ${year}`, date };
}

/** Kelompokkan baris (sudah urut terbaru dulu) per bulan dibuat. */
export function groupLedgersByMonth(ledgers = []) {
  const groups = [];
  ledgers.forEach((ledger) => {
    const parts = ledgerDateParts(ledger.created_at);
    const last = groups[groups.length - 1];
    if (last && last.key === parts.key) {
      last.items.push(ledger);
    } else {
      groups.push({ key: parts.key, label: parts.month, items: [ledger] });
    }
  });
  return groups;
}

/* ---------- Kepala: total komisi ---------- */

export function AffiliateLedgerHero({ summary, active = null } = {}) {
  ensureLedgerStyle();
  const hero = document.createElement("section");
  hero.id = "afl_hero";
  hero.className = "afl-hero";

  const top = document.createElement("div");
  top.className = "afl-hero-top";
  const text = document.createElement("div");
  text.className = "grid min-w-0 gap-0.5";
  text.append(
    textNode("p", "afl-hero-label", "Total komisi"),
    textNode("p", "afl-hero-value", formatCurrency(summary.totalCommission)),
  );
  // Tanpa transaksi, keterangannya cukup di kotak riwayat di bawah.
  if (summary.totalTransactions > 0) {
    text.append(textNode("p", "afl-hero-sub", `dari ${number(summary.totalTransactions)} transaksi`));
  }
  const icon = document.createElement("span");
  icon.className = "afl-hero-icon";
  icon.append(createIcon("wallet", { className: "h-5 w-5" }));
  top.append(text, icon);
  hero.append(top);

  if (active && active.total > 0) {
    const percent = Math.round((active.paidOut / active.total) * 100);
    const progress = document.createElement("div");
    progress.id = "afl_hero_paid";
    progress.className = "afl-hero-progress";
    const head = document.createElement("div");
    head.className = "flex min-w-0 items-baseline justify-between gap-2";
    head.append(textNode("span", "afl-hero-progress-label", "Sudah dibayar"), textNode("strong", "afl-hero-progress-value", `${percent}%`));
    const track = document.createElement("div");
    track.className = "afl-hero-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "Komisi yang sudah dibayar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(percent));
    const fill = document.createElement("span");
    fill.className = "afl-hero-fill afl-grow-x";
    fill.style.width = `${percent}%`;
    track.append(fill);
    progress.append(head, track, textNode("p", "afl-hero-progress-note", `${formatCurrency(active.paidOut)} dari ${formatCurrency(active.total)}`));
    hero.append(progress);
  }

  return hero;
}

/* ---------- Rincian status pembayaran ---------- */

export function AffiliateLedgerStatusPanel({ rows = [], active = null } = {}) {
  ensureLedgerStyle();
  const section = document.createElement("section");
  section.id = "afl_status_section";
  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  section.append(panelHead("Status pembayaran", "Ke mana komisi Anda saat ini"));

  if (active) {
    const stack = document.createElement("div");
    stack.className = "afl-stack";
    stack.setAttribute("aria-hidden", "true");
    [["paid_out", active.paidOut], ["pending", active.pending], ["accrued", active.accrued]].forEach(([key, amount]) => {
      if (!(amount > 0) || !(active.total > 0)) {
        return;
      }
      const part = document.createElement("span");
      part.className = "afl-stack-part afl-grow-x";
      part.style.width = `${(amount / active.total) * 100}%`;
      part.style.setProperty("--afl-tone", LEDGER_STATUS_TONES[key].color);
      stack.append(part);
    });
    section.append(stack);
  }

  const list = document.createElement("ul");
  list.className = "afl-status-list";
  rows.forEach((row) => {
    const tone = LEDGER_STATUS_TONES[row.key] ?? NEUTRAL_TONE;
    const li = document.createElement("li");
    li.id = `afl_status_${row.key}`;
    li.className = `afl-status${row.key === "voided" ? " is-voided" : ""}`;
    li.style.setProperty("--afl-tone", tone.color);
    const badge = document.createElement("span");
    badge.className = "afl-status-icon";
    badge.append(createIcon(tone.icon, { className: "h-4 w-4" }));
    const body = document.createElement("div");
    body.className = "grid min-w-0 gap-0.5";
    body.append(textNode("p", "afl-status-label", row.label), textNode("p", "afl-status-helper", row.helper));
    const value = document.createElement("div");
    value.className = "grid justify-items-end gap-0.5 text-right";
    value.append(textNode("p", "afl-status-amount", row.amountLabel), textNode("p", "afl-status-count", `${number(row.count)} komisi`));
    li.append(badge, body, value);
    list.append(li);
  });
  section.append(list);
  return section;
}

/* ---------- Riwayat komisi ---------- */

export function AffiliateLedgerHistory({
  ledgers = [],
  total = 0,
  loadingMore = false,
  loadError = false,
  canLoadMore = false,
  onLoadMore = null,
  onOpenDashboard = null,
} = {}) {
  ensureLedgerStyle();
  const section = document.createElement("section");
  section.id = ledgers.length ? "afl_list_section" : "afl_empty";

  if (!ledgers.length) {
    // Satu kotak pesan saja, tanpa judul panel yang mengulang isinya.
    section.className = "afl-panel afl-empty";
    const icon = document.createElement("span");
    icon.className = "afl-empty-icon";
    icon.append(createIcon("wallet", { className: "h-6 w-6" }));
    const button = document.createElement("button");
    button.type = "button";
    button.id = "afl_empty_dashboard_button";
    button.className = "afl-soft-btn";
    button.append(createIcon("chain", { className: "h-3.5 w-3.5" }), textNode("span", "", "Bagikan link dari Dashboard"));
    button.addEventListener("click", () => onOpenDashboard?.());
    section.append(
      icon,
      textNode("h2", "text-sm font-bold text-gray-900", "Komisi pertama Anda akan muncul di sini"),
      textNode("p", "max-w-[19rem] text-xs leading-5 text-gray-500", "Tercatat otomatis saat pembeli dari link Anda membayar booking mobil."),
      button,
    );
    return section;
  }

  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  const shownTotal = Math.max(total, ledgers.length);
  section.append(panelHead("Riwayat komisi", `${number(shownTotal)} catatan, terbaru di atas`));

  let index = 0;
  groupLedgersByMonth(ledgers).forEach((group) => {
    const block = document.createElement("div");
    block.className = "afl-month";
    block.dataset.month = group.key;
    const list = document.createElement("ul");
    list.className = "afl-list";
    group.items.forEach((ledger) => {
      list.append(ledgerItem(ledger, index));
      index += 1;
    });
    block.append(textNode("h3", "afl-month-title", group.label), list);
    section.append(block);
  });

  if (canLoadMore || loadError) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "afl_more_button";
    more.className = "afl-more-btn";
    more.disabled = loadingMore;
    const rest = Math.max(0, total - ledgers.length);
    const label = loadingMore ? "Memuat..." : loadError ? "Gagal memuat, coba lagi" : `Tampilkan lebih banyak${rest > 0 ? ` (${number(rest)} lagi)` : ""}`;
    more.append(createIcon(loadError ? "refresh" : "chevronRight", { className: `h-3.5 w-3.5${loadError ? "" : " rotate-90"}` }), textNode("span", "", label));
    more.addEventListener("click", () => onLoadMore?.());
    section.append(more);
  }

  return section;
}

function ledgerItem(ledger, index = 0) {
  const tone = LEDGER_STATUS_TONES[ledger.ledger_status] ?? NEUTRAL_TONE;
  const li = document.createElement("li");
  li.id = `afl_item_${ledger.id}`;
  li.className = `afl-item${ledger.isVoided ? " is-voided" : ""}`;
  li.dataset.ledgerId = String(ledger.id ?? "");
  li.dataset.ledgerStatus = ledger.ledger_status ?? "";
  li.style.setProperty("--afl-tone", tone.color);
  li.style.setProperty("--afl-i", String(Math.min(index, 8)));

  const icon = document.createElement("span");
  icon.className = "afl-item-icon";
  icon.append(createIcon(ENTRY_ICONS[ledger.entryType] ?? "commission", { className: "h-4 w-4" }));

  const body = document.createElement("div");
  body.className = "afl-item-body";
  const title = textNode("p", "afl-item-title", ledger.titleLabel);
  title.title = ledger.titleLabel;
  const amount = textNode("p", "afl-item-amount", ledger.amountLabel);
  if (ledger.isVoided) {
    amount.setAttribute("aria-label", `${ledger.amountLabel}, dibatalkan`);
  }
  const meta = textNode("p", "afl-item-meta", ledger.metaLabel || "Dari admin");
  meta.title = ledger.metaLabel;
  const pill = textNode("span", "afl-pill", ledger.statusLabel);
  body.append(title, amount, meta, pill);

  const chips = document.createElement("div");
  chips.className = "afl-chips";
  if (ledger.ruleLabel) {
    chips.append(chip("percent", ledger.ruleLabel));
  }
  if (ledger.isCarRule) {
    chips.append(chip("tag", "Aturan khusus mobil ini"));
  }
  if (ledger.paymentLabel) {
    chips.append(chip("transaction", ledger.paymentLabel));
  }
  const date = ledgerDateParts(ledger.created_at).date;
  if (date) {
    chips.append(chip("clock", date));
  }
  if (ledger.dueLabel) {
    chips.append(chip("calendar", ledger.dueLabel));
  }
  if (chips.childElementCount) {
    body.append(chips);
  }
  if (ledger.noteLabel) {
    const note = document.createElement("p");
    note.className = "afl-note";
    note.append(createIcon(ledger.isVoided ? "info" : "message", { className: "h-3 w-3 shrink-0" }), textNode("span", "min-w-0", ledger.noteLabel));
    body.append(note);
  }

  li.append(icon, body);
  return li;
}

/* ---------- Memuat ---------- */

export function AffiliateLedgerSkeleton() {
  ensureLedgerStyle();
  const wrap = document.createElement("div");
  wrap.id = "afl_loading";
  wrap.className = "grid min-w-0 gap-4";
  wrap.setAttribute("aria-busy", "true");
  wrap.setAttribute("aria-label", "Memuat komisi");
  const hero = document.createElement("div");
  hero.className = "afl-skeleton h-[9.5rem] rounded-[1.5rem]";
  const panel = document.createElement("div");
  panel.className = "afl-panel grid gap-3 p-4";
  [0, 1, 2].forEach(() => {
    const row = document.createElement("div");
    row.className = "flex items-center gap-3";
    const dot = document.createElement("span");
    dot.className = "afl-skeleton h-9 w-9 shrink-0 rounded-xl";
    const lines = document.createElement("div");
    lines.className = "grid flex-1 gap-1.5";
    const a = document.createElement("span");
    a.className = "afl-skeleton h-3 w-3/5 rounded";
    const b = document.createElement("span");
    b.className = "afl-skeleton h-2.5 w-2/5 rounded";
    lines.append(a, b);
    row.append(dot, lines);
    panel.append(row);
  });
  wrap.append(hero, panel);
  return wrap;
}

/* ---------- Bantuan ---------- */

function panelHead(title, subtitle) {
  const head = document.createElement("div");
  head.className = "grid min-w-0 gap-0.5";
  head.append(textNode("h2", "text-base font-bold text-gray-950", title), textNode("p", "text-xs text-gray-500", subtitle));
  return head;
}

function chip(icon, text) {
  const node = document.createElement("span");
  node.className = "afl-chip";
  node.append(createIcon(icon, { className: "h-3 w-3 shrink-0" }), textNode("span", "min-w-0 truncate", text));
  node.title = text;
  return node;
}

function number(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

/** Gaya bersama halaman Komisi dan Settlement. */
export function ensureLedgerStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afl-hero { position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 1rem; border-radius: 1.5rem; padding: 1.15rem; color: #ffffff;
      background: radial-gradient(120% 90% at 100% 0%, rgba(255, 255, 255, 0.18), transparent 55%), linear-gradient(135deg, var(--pb-btn-primary-from, #1e81b0), var(--pb-btn-primary-to, #0a5f9e));
      box-shadow: 0 18px 36px -22px color-mix(in srgb, var(--pb-btn-primary-to, #0a5f9e) 85%, black); }
    .afl-hero::before { content: ""; position: absolute; right: -3rem; bottom: -4.5rem; z-index: -1; width: 11rem; height: 11rem; border-radius: 9999px; border: 22px solid rgba(255, 255, 255, 0.08); }
    .afl-hero-top { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 0.75rem; }
    .afl-hero-label { font-size: 12px; font-weight: 700; color: rgba(255, 255, 255, 0.82); }
    .afl-hero-value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 1.85rem; font-weight: 800; line-height: 1.15; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
    .afl-hero-sub { font-size: 12px; color: rgba(255, 255, 255, 0.85); }
    .afl-hero-icon { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 1rem; background: rgba(255, 255, 255, 0.18); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.26); }
    .afl-hero-progress { display: grid; gap: 0.4rem; border-radius: 1.1rem; padding: 0.75rem 0.8rem; background: rgba(255, 255, 255, 0.14); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); }
    .afl-hero-progress-label { font-size: 12px; font-weight: 700; color: rgba(255, 255, 255, 0.9); }
    .afl-hero-progress-value { font-size: 0.95rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .afl-hero-track { overflow: hidden; height: 0.5rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.22); }
    .afl-hero-fill { display: block; height: 100%; border-radius: inherit; background: #ffffff; }
    .afl-hero-progress-note { font-size: 11px; color: rgba(255, 255, 255, 0.82); font-variant-numeric: tabular-nums; }

    .afl-panel { border: 1px solid #e8ebf0; border-radius: 1.25rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -18px rgba(15, 23, 42, 0.25); }
    .afl-stack { display: flex; overflow: hidden; gap: 3px; height: 0.6rem; border-radius: 9999px; background: #eef1f5; }
    .afl-stack-part { display: block; height: 100%; border-radius: 9999px; background: var(--afl-tone); }
    .afl-status-list { display: grid; }
    .afl-status { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr) auto; align-items: center; gap: 0.7rem; padding: 0.65rem 0; }
    .afl-status + .afl-status { border-top: 1px solid #f1f3f6; }
    .afl-status-icon { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; color: var(--afl-tone); background: color-mix(in srgb, var(--afl-tone) 12%, white); }
    .afl-status-label { font-size: 0.85rem; font-weight: 700; color: #111827; }
    .afl-status-helper { font-size: 11px; line-height: 1rem; color: #6b7280; }
    .afl-status-amount { font-size: 0.85rem; font-weight: 800; color: #111827; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .afl-status-count { font-size: 11px; color: #6b7280; white-space: nowrap; }
    .afl-status.is-voided .afl-status-amount { color: #9ca3af; text-decoration: line-through; }

    .afl-month { display: grid; gap: 0.15rem; }
    .afl-month + .afl-month { margin-top: 0.35rem; }
    .afl-month-title { position: relative; display: flex; align-items: center; gap: 0.5rem; padding: 0.2rem 0; font-size: 11px; font-weight: 800; color: #6b7280; }
    .afl-month-title::after { content: ""; flex: 1; height: 1px; background: #eef1f5; }
    .afl-list { display: grid; }
    .afl-item { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); gap: 0.7rem; padding: 0.75rem 0; }
    .afl-item + .afl-item { border-top: 1px solid #f1f3f6; }
    .afl-item-icon { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; color: var(--afl-tone); background: color-mix(in srgb, var(--afl-tone) 12%, white); }
    .afl-item-body { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 0.6rem; row-gap: 0.2rem; min-width: 0; }
    .afl-item-title { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 0.875rem; font-weight: 700; line-height: 1.25rem; color: #111827; }
    .afl-item-amount { justify-self: end; font-size: 0.9rem; font-weight: 800; color: #111827; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .afl-item-meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; color: #6b7280; }
    .afl-pill { justify-self: end; border-radius: 9999px; padding: 0.12rem 0.55rem; font-size: 10.5px; font-weight: 700; white-space: nowrap; color: var(--afl-tone); background: color-mix(in srgb, var(--afl-tone) 11%, white); }
    .afl-item.is-voided .afl-item-amount { color: #9ca3af; text-decoration: line-through; }
    .afl-item.is-voided .afl-item-title { color: #4b5563; }
    .afl-chips { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; column-gap: 0.85rem; row-gap: 0.2rem; margin-top: 0.2rem; }
    .afl-chip { display: inline-flex; align-items: center; gap: 0.3rem; max-width: 100%; font-size: 11.5px; line-height: 1.1rem; color: #4b5563; font-variant-numeric: tabular-nums; }
    .afl-chip i { width: 0.8rem; color: #a3abb6; }
    .afl-note { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 0.4rem; margin-top: 0.3rem; border-radius: 0.7rem; padding: 0.45rem 0.6rem; font-size: 11.5px; line-height: 1.1rem; color: #374151; background: #f8fafc; }
    .afl-note i { margin-top: 0.2rem; color: #9aa3af; }
    .afl-item.is-voided .afl-note { color: #9f1d1e; background: color-mix(in srgb, #dc3c3d 7%, white); }
    .afl-item.is-voided .afl-note i { color: #dc3c3d; }

    .afl-more-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; width: 100%; border-radius: 0.9rem; padding: 0.7rem 1rem; font-size: 0.82rem; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 9%, white); transition: background-color 150ms, transform 150ms; }
    .afl-more-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 15%, white); }
    .afl-more-btn:active:not(:disabled) { transform: scale(0.98); }
    .afl-more-btn:disabled { opacity: 0.65; cursor: wait; }
    .afl-empty { display: grid; justify-items: center; gap: 0.4rem; padding: 1.75rem 1.25rem; text-align: center; }
    .afl-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; margin-bottom: 0.2rem; border-radius: 9999px; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 12%, white); }
    .afl-soft-btn { display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.4rem; border-radius: 9999px; padding: 0.5rem 0.9rem; font-size: 12px; font-weight: 700; color: #ffffff; background: linear-gradient(135deg, var(--pb-btn-primary-from, #1e81b0), var(--pb-btn-primary-to, #0a5f9e)); }

    @keyframes aflShimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
    .afl-skeleton { display: block; background: linear-gradient(90deg, #eceff3 25%, #f6f8fa 45%, #eceff3 65%); background-size: 300% 100%; animation: aflShimmer 1.3s linear infinite; }

    @keyframes aflIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes aflGrowX { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    .afl-intro > * { animation: aflIn 520ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
    .afl-intro > :nth-child(2) { animation-delay: 70ms; }
    .afl-intro > :nth-child(3) { animation-delay: 140ms; }
    .afl-intro .afl-grow-x { transform-origin: left center; animation: aflGrowX 900ms cubic-bezier(0.2, 0.7, 0.2, 1) 250ms backwards; }
    .afl-intro .afl-item { animation: aflIn 420ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; animation-delay: calc(200ms + var(--afl-i, 0) * 45ms); }
    @media (prefers-reduced-motion: reduce) {
      .afl-intro > *, .afl-intro .afl-grow-x, .afl-intro .afl-item, .afl-skeleton, .afl-more-btn { animation: none !important; transition: none !important; }
    }
  `;
  document.head.append(style);
}
