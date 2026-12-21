import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { LEDGER_STATUS_TONES } from "../../../utils/affiliateLedgerText.js";
import { ensureLedgerStyle, ledgerDateParts } from "./affiliateLedgerView.js";

/*
 * Tampilan halaman Settlement marketing. Memakai kartu, panel, dan baris
 * yang sama dengan halaman Komisi; di sini hanya tambahan khusus pembayaran.
 */

const STYLE_ID = "afs-style";
const STATUS_ICONS = { settled: "bank", pending: "clock", cancelled: "circleXmark" };
const NEUTRAL_TONE = "#6b7280";

/** Kelompokkan pembayaran (terbaru dulu) per bulan diajukan. */
export function groupSettlementsByMonth(settlements = []) {
  const groups = [];
  settlements.forEach((settlement) => {
    const parts = ledgerDateParts(settlement.requested_at || settlement.created_at);
    const last = groups[groups.length - 1];
    if (last && last.key === parts.key) {
      last.items.push(settlement);
    } else {
      groups.push({ key: parts.key, label: parts.month, items: [settlement] });
    }
  });
  return groups;
}

/* ---------- Kepala: sudah dibayarkan ---------- */

export function AffiliateSettlementHero({ summary, settledCount = null } = {}) {
  ensureStyles();
  const hero = document.createElement("section");
  hero.id = "afs_hero";
  hero.className = "afl-hero";

  const top = document.createElement("div");
  top.className = "afl-hero-top";
  const text = document.createElement("div");
  text.className = "grid min-w-0 gap-0.5";
  text.append(
    textNode("p", "afl-hero-label", "Sudah dibayarkan ke Anda"),
    textNode("p", "afl-hero-value", formatCurrency(summary.settledTotal)),
  );
  if (settledCount > 0) {
    text.append(textNode("p", "afl-hero-sub", `dari ${number(settledCount)} pembayaran`));
  }
  const icon = document.createElement("span");
  icon.className = "afl-hero-icon";
  icon.append(createIcon("bank", { className: "h-5 w-5" }));
  top.append(text, icon);
  hero.append(top);

  if (summary.pendingTotal > 0) {
    const note = document.createElement("p");
    note.id = "afs_hero_pending";
    note.className = "afs-hero-note";
    const amount = textNode("strong", "", formatCurrency(summary.pendingTotal));
    note.append(createIcon("clock", { className: "h-3.5 w-3.5 shrink-0" }), amount, document.createTextNode(" sedang diproses admin"));
    hero.append(note);
  }
  return hero;
}

/* ---------- Komisi yang belum dicairkan ---------- */

export function AffiliateSettlementWaiting({ ledgers = [], summary, onOpenLedger = null } = {}) {
  ensureStyles();
  const section = document.createElement("section");
  section.id = "afs_waiting_section";
  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  section.append(panelHead(
    "Belum dicairkan",
    `${number(summary.waitingCount)} komisi senilai ${formatCurrency(summary.waitingTotal)} menunggu dibayarkan admin`,
  ));

  const tone = LEDGER_STATUS_TONES.accrued.color;
  const list = document.createElement("ul");
  list.className = "afl-list";
  ledgers.forEach((ledger, index) => {
    const li = document.createElement("li");
    li.id = `afs_waiting_${ledger.id}`;
    li.className = "afl-item";
    li.dataset.ledgerId = String(ledger.id ?? "");
    li.style.setProperty("--afl-tone", tone);
    li.style.setProperty("--afl-i", String(Math.min(index, 8)));
    const icon = document.createElement("span");
    icon.className = "afl-item-icon";
    icon.append(createIcon("carFront", { className: "h-4 w-4" }));
    const body = document.createElement("div");
    body.className = "afl-item-body";
    const title = textNode("p", "afl-item-title", ledger.titleLabel);
    title.title = ledger.titleLabel;
    const meta = textNode("p", "afl-item-meta afs-span", ledger.metaLabel || "Dari admin");
    meta.title = ledger.metaLabel;
    body.append(title, textNode("p", "afl-item-amount", ledger.amountLabel), meta);
    const date = ledgerDateParts(ledger.created_at).date;
    if (date) {
      const chips = document.createElement("div");
      chips.className = "afl-chips";
      chips.append(chip("clock", date));
      body.append(chips);
    }
    li.append(icon, body);
    list.append(li);
  });
  section.append(list);

  if (summary.waitingCount > ledgers.length) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "afs_waiting_more_button";
    more.className = "afl-more-btn";
    more.append(textNode("span", "", `Lihat ${number(summary.waitingCount - ledgers.length)} lainnya di halaman Komisi`), createIcon("chevronRight", { className: "h-3.5 w-3.5" }));
    more.addEventListener("click", () => onOpenLedger?.());
    section.append(more);
  }
  return section;
}

/* ---------- Riwayat pembayaran ---------- */

export function AffiliateSettlementHistory({ settlements = [], total = 0 } = {}) {
  ensureStyles();
  const section = document.createElement("section");
  section.id = "afs_history_section";

  if (!settlements.length) {
    section.className = "afl-panel afl-empty";
    section.dataset.empty = "1";
    const icon = document.createElement("span");
    icon.className = "afl-empty-icon";
    icon.append(createIcon("bank", { className: "h-6 w-6" }));
    section.append(
      icon,
      textNode("h2", "text-sm font-bold text-gray-900", "Belum ada pembayaran komisi"),
      textNode("p", "max-w-[19rem] text-xs leading-5 text-gray-500", "Setiap pembayaran komisi dari admin akan tercatat di sini."),
    );
    return section;
  }

  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  const shown = Math.max(total, settlements.length);
  section.append(panelHead("Riwayat pembayaran", shown > settlements.length
    ? `${number(settlements.length)} pembayaran terbaru dari ${number(shown)}`
    : `${number(shown)} pembayaran, terbaru di atas`));

  let index = 0;
  groupSettlementsByMonth(settlements).forEach((group) => {
    const block = document.createElement("div");
    block.className = "afl-month";
    block.dataset.month = group.key;
    const list = document.createElement("ul");
    list.className = "afl-list";
    group.items.forEach((settlement) => {
      list.append(settlementItem(settlement, index));
      index += 1;
    });
    block.append(textNode("h3", "afl-month-title", group.label), list);
    section.append(block);
  });
  return section;
}

function settlementItem(settlement, index) {
  const tone = LEDGER_STATUS_TONES[settlement.tone]?.color ?? NEUTRAL_TONE;
  const li = document.createElement("li");
  li.id = `afs_settlement_${settlement.id}`;
  li.className = `afl-item afs-item is-${settlement.status || "unknown"}`;
  li.dataset.settlementId = String(settlement.id ?? "");
  li.dataset.settlementStatus = settlement.status ?? "";
  li.style.setProperty("--afl-tone", tone);
  li.style.setProperty("--afl-i", String(Math.min(index, 8)));

  const icon = document.createElement("span");
  icon.className = "afl-item-icon";
  icon.append(createIcon(STATUS_ICONS[settlement.status] ?? "transaction", { className: "h-4 w-4" }));

  const body = document.createElement("div");
  body.className = "afl-item-body";
  const requested = ledgerDateParts(settlement.requested_at || settlement.created_at).date;
  const meta = [settlement.countLabel, requested ? `diajukan ${requested}` : ""].filter(Boolean).join(" · ");
  body.append(
    textNode("p", "afl-item-title afs-amount", settlement.amountLabel),
    textNode("span", "afl-pill", settlement.statusLabel),
    textNode("p", "afl-item-meta afs-span", meta),
  );

  const chips = document.createElement("div");
  chips.className = "afl-chips";
  if (settlement.methodLabel) {
    chips.append(chip("bank", settlement.methodLabel));
  }
  if (settlement.referenceLabel) {
    chips.append(chip("transaction", `Ref ${settlement.referenceLabel}`));
  }
  if (settlement.status === "settled" && settlement.settled_at) {
    chips.append(chip("circleCheck", `Dibayar ${ledgerDateParts(settlement.settled_at).date}`));
  }
  if (settlement.status === "cancelled" && settlement.cancelled_at) {
    chips.append(chip("circleXmark", `Dibatalkan ${ledgerDateParts(settlement.cancelled_at).date}`));
  }
  if (settlement.codeLabel) {
    chips.append(chip("file", settlement.codeLabel));
  }
  if (chips.childElementCount) {
    body.append(chips);
  }

  settlement.noteLines.forEach((line) => body.append(note("message", line)));
  if (settlement.status === "cancelled") {
    body.append(note("info", "Komisinya kembali menunggu dicairkan.", "afs-muted-note"));
  }

  if (settlement.proofUrl) {
    const proof = document.createElement("a");
    proof.className = "afs-proof";
    proof.href = settlement.proofUrl;
    proof.target = "_blank";
    proof.rel = "noopener";
    proof.append(createIcon("image", { className: "h-3.5 w-3.5" }), textNode("span", "", "Lihat bukti transfer"));
    body.append(proof);
  }

  li.append(icon, body);
  return li;
}

/* ---------- Bantuan ---------- */

function panelHead(title, subtitle) {
  const head = document.createElement("div");
  head.className = "grid min-w-0 gap-0.5";
  head.append(textNode("h2", "text-base font-bold text-gray-950", title), textNode("p", "text-xs leading-5 text-gray-500", subtitle));
  return head;
}

function chip(icon, text) {
  const node = document.createElement("span");
  node.className = "afl-chip";
  node.append(createIcon(icon, { className: "h-3 w-3 shrink-0" }), textNode("span", "min-w-0 truncate", text));
  node.title = text;
  return node;
}

function note(icon, text, extraClass = "") {
  const node = document.createElement("p");
  node.className = `afl-note${extraClass ? ` ${extraClass}` : ""}`;
  node.append(createIcon(icon, { className: "h-3 w-3 shrink-0" }), textNode("span", "min-w-0", text));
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

function ensureStyles() {
  ensureLedgerStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afs-hero-note { display: flex; align-items: center; gap: 0.45rem; border-radius: 1rem; padding: 0.6rem 0.8rem; font-size: 12.5px; color: rgba(255, 255, 255, 0.92); background: rgba(255, 255, 255, 0.14); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); }
    .afs-hero-note strong { font-weight: 800; color: #ffffff; font-variant-numeric: tabular-nums; }
    .afs-span { grid-column: 1 / -1; }
    .afs-amount { font-size: 0.95rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .afs-item.is-cancelled .afs-amount { color: #6b7280; }
    .afl-item .afs-muted-note { color: #6b7280; background: #f6f7f9; }
    .afl-item .afs-muted-note i { color: #9aa3af; }
    .afs-proof { grid-column: 1 / -1; justify-self: start; display: inline-flex; align-items: center; gap: 0.35rem; margin-top: 0.4rem; border-radius: 9999px; padding: 0.38rem 0.75rem; font-size: 12px; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); transition: background-color 150ms; }
    .afs-proof:hover { background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 16%, white); }
  `;
  document.head.append(style);
}
