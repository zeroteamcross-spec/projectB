import { createIcon } from "../../../theme/iconRegistry.js";
import { LEDGER_STATUS_TONES } from "../../../utils/affiliateLedgerText.js";
import { notificationDisplay } from "../../notifications/utils/notificationText.js";
import { notificationDate } from "../../notifications/utils/notificationTime.js";
import { ensureLedgerStyle } from "./affiliateLedgerView.js";

/*
 * Tampilan halaman Notifikasi marketing. Memakai panel dan baris yang sama
 * dengan halaman Komisi dan Settlement; aksinya (filter, tandai dibaca,
 * buka tautan) datang dari notificationsPage.js.
 */

const STYLE_ID = "afn-style";
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const FILTERS = [
  { value: "all", label: "Semua" },
  { value: "unread", label: "Belum dibaca" },
  { value: "read", label: "Sudah dibaca" },
];
const TYPE_TONES = {
  commission_accrued: { color: LEDGER_STATUS_TONES.accrued.color, icon: "commission" },
  settlement_paid: { color: LEDGER_STATUS_TONES.paid_out.color, icon: "bank" },
  // Mitra Carlynk memakai daftar yang sama (/mitra/notifikasi).
  partner_commission_accrued: { color: LEDGER_STATUS_TONES.accrued.color, icon: "commission" },
  partner_showroom_registered: { color: "#257de0", icon: "showroom" },
  partner_payout_transferred: { color: LEDGER_STATUS_TONES.paid_out.color, icon: "bank" },
  dealer_visit_scheduled: { color: "#b45309", icon: "calendar" },
  dealer_visit_visited: { color: "#15803d", icon: "circleCheck" },
};
const DEFAULT_TONE = { color: "#257de0", icon: "bell" };

/** Waktu di baris: "Baru saja", "25 menit lalu", "3 jam lalu", lalu "19 Des, 14.20". */
export function notificationTimeLabel(value, now = new Date()) {
  const date = notificationDate(value);
  if (!date) {
    return "";
  }
  const minutes = Math.floor(Math.max(0, now.getTime() - date.getTime()) / 60000);
  if (minutes < 1) {
    return "Baru saja";
  }
  if (minutes < 60) {
    return `${minutes} menit lalu`;
  }
  if (minutes < 60 * 12 && sameDay(date, now)) {
    return `${Math.floor(minutes / 60)} jam lalu`;
  }
  const clock = `${pad(date.getHours())}.${pad(date.getMinutes())}`;
  const year = date.getFullYear() === now.getFullYear() ? "" : ` ${date.getFullYear()}`;
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}${year}, ${clock}`;
}

/** Kelompok: "Hari ini", "Kemarin", lalu per bulan. Urutan item dipertahankan. */
export function groupNotifications(items = [], now = new Date()) {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const groups = [];
  items.forEach((item) => {
    const date = notificationDate(item.createdAt ?? item.created_at);
    let key = "none";
    let label = "Lainnya";
    if (date && sameDay(date, now)) {
      key = "today";
      label = "Hari ini";
    } else if (date && sameDay(date, yesterday)) {
      key = "yesterday";
      label = "Kemarin";
    } else if (date) {
      key = `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
      label = `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
    }
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label, items: [item] });
    }
  });
  return groups;
}

/* ---------- Filter dan tandai dibaca ---------- */

export function AffiliateNotificationsToolbar({ filter = "all", unreadCount = 0, markingAll = false, onFilter = null, onMarkAll = null } = {}) {
  ensureStyles();
  const bar = document.createElement("section");
  bar.id = "afn_toolbar";
  bar.className = "afn-toolbar";

  const tabs = document.createElement("div");
  tabs.className = "afn-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Filter notifikasi");
  FILTERS.forEach((option) => {
    const active = option.value === filter;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `afn_filter_${option.value}`;
    tab.className = `afn-tab${active ? " is-active" : ""}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.append(textNode("span", "", option.label));
    if (option.value === "unread" && unreadCount > 0) {
      tab.append(textNode("span", "afn-tab-count", unreadCount > 99 ? "99+" : String(unreadCount)));
    }
    tab.addEventListener("click", () => onFilter?.(option.value));
    tabs.append(tab);
  });
  bar.append(tabs);

  if (unreadCount > 0) {
    const markAll = document.createElement("button");
    markAll.type = "button";
    markAll.id = "afn_mark_all_button";
    markAll.className = "afn-mark-all";
    markAll.disabled = Boolean(markingAll);
    markAll.append(createIcon("circleCheck", { className: "h-3.5 w-3.5" }), textNode("span", "", markingAll ? "Memproses..." : "Tandai semua dibaca"));
    markAll.addEventListener("click", () => onMarkAll?.());
    bar.append(markAll);
  }
  return bar;
}

/* ---------- Daftar ---------- */

/** toneFor: pengganti warna/ikon per jenis notifikasi (akun showroom punya jenis sendiri). */
export function AffiliateNotificationsList({ items = [], markingIds = {}, onOpen = null, now = new Date(), toneFor = null } = {}) {
  ensureStyles();
  const section = document.createElement("section");
  section.id = "afn_list";
  section.className = "afl-panel grid min-w-0 gap-1 px-3 py-3";

  let index = 0;
  groupNotifications(items, now).forEach((group) => {
    const block = document.createElement("div");
    block.className = "afl-month";
    block.dataset.group = group.key;
    const list = document.createElement("ul");
    list.className = "afl-list";
    group.items.forEach((item) => {
      list.append(notificationRow(item, { index, marking: Boolean(markingIds[item.id]), onOpen, now, toneFor }));
      index += 1;
    });
    block.append(textNode("h3", "afl-month-title", group.label), list);
    section.append(block);
  });
  return section;
}

function notificationRow(item, { index, marking, onOpen, now, toneFor = null }) {
  const tone = TYPE_TONES[item.type] ?? toneFor?.(item) ?? DEFAULT_TONE;
  const text = notificationDisplay(item);
  const unread = !item.isRead;

  const li = document.createElement("li");
  li.className = "afn-row";

  const button = document.createElement("button");
  button.type = "button";
  button.id = `afn_item_${safeId(item.id)}`;
  button.className = `afl-item afn-item${unread ? " is-unread" : ""}`;
  button.disabled = marking;
  button.dataset.notificationId = String(item.id ?? "");
  button.style.setProperty("--afl-tone", tone.color);
  button.style.setProperty("--afl-i", String(Math.min(index, 8)));
  button.setAttribute("aria-label", `${unread ? "Belum dibaca: " : ""}${text.title}. ${text.summary}`);

  const icon = document.createElement("span");
  icon.className = "afl-item-icon afn-icon";
  icon.append(createIcon(tone.icon, { className: "h-4 w-4" }));
  if (unread) {
    icon.append(textNode("span", "afn-dot", ""));
  }

  const body = document.createElement("span");
  body.className = "afl-item-body";
  body.append(textNode("span", "afl-item-title", text.title));
  if (text.amountLabel) {
    body.append(textNode("span", "afl-item-amount", text.amountLabel));
  }
  const detail = textNode("span", "afn-detail", text.detail);
  detail.title = text.detail;
  body.append(detail);

  const foot = document.createElement("span");
  foot.className = "afn-foot";
  foot.append(textNode("span", "", notificationTimeLabel(item.createdAt ?? item.created_at, now)));
  if (item.linkUrl) {
    foot.append(textNode("span", "afn-open", "Lihat"), createIcon("chevronRight", { className: "h-3 w-3" }));
  }
  body.append(foot);

  button.append(icon, body);
  button.addEventListener("click", () => onOpen?.(item));
  li.append(button);
  return li;
}

/* ---------- Kosong, gagal, memuat ---------- */

const EMPTY_COPY = {
  all: ["Belum ada notifikasi", "Kabar komisi masuk dan komisi yang dibayarkan akan muncul di sini."],
  unread: ["Semua sudah dibaca", "Tidak ada notifikasi baru untuk Anda."],
  read: ["Belum ada yang dibaca", "Notifikasi yang sudah Anda buka akan pindah ke sini."],
};

/** copy: teks pengganti per filter, mis. untuk akun showroom ({ all: [judul, isi] }). */
export function AffiliateNotificationsEmpty({ filter = "all", copy = null } = {}) {
  ensureStyles();
  const [title, description] = copy?.[filter] ?? EMPTY_COPY[filter] ?? EMPTY_COPY.all;
  return statePanel({ id: "afn_empty", icon: filter === "unread" ? "circleCheck" : "bell", title, description });
}

export function AffiliateNotificationsError({ onRetry = null } = {}) {
  ensureStyles();
  const panel = statePanel({ id: "afn_error", icon: "triangleWarning", title: "Notifikasi belum bisa dimuat", description: "Periksa koneksi internet Anda, lalu coba lagi." });
  panel.classList.add("is-error");
  const retry = document.createElement("button");
  retry.type = "button";
  retry.id = "afn_retry_button";
  retry.className = "afl-soft-btn";
  retry.append(createIcon("refresh", { className: "h-3.5 w-3.5" }), textNode("span", "", "Coba lagi"));
  retry.addEventListener("click", () => onRetry?.());
  panel.append(retry);
  return panel;
}

export function AffiliateNotificationsSkeleton() {
  ensureStyles();
  const panel = document.createElement("section");
  panel.id = "afn_loading";
  panel.className = "afl-panel grid gap-4 p-4";
  panel.setAttribute("aria-busy", "true");
  panel.setAttribute("aria-label", "Memuat notifikasi");
  [0, 1, 2, 3].forEach(() => {
    const row = document.createElement("div");
    row.className = "flex items-center gap-3";
    const dot = document.createElement("span");
    dot.className = "afl-skeleton h-9 w-9 shrink-0 rounded-xl";
    const lines = document.createElement("div");
    lines.className = "grid flex-1 gap-1.5";
    const a = document.createElement("span");
    a.className = "afl-skeleton h-3 w-3/5 rounded";
    const b = document.createElement("span");
    b.className = "afl-skeleton h-2.5 w-4/5 rounded";
    lines.append(a, b);
    row.append(dot, lines);
    panel.append(row);
  });
  return panel;
}

export function AffiliateNotificationsMore({ loading = false, onMore = null } = {}) {
  ensureStyles();
  const more = document.createElement("button");
  more.type = "button";
  more.id = "afn_more_button";
  more.className = "afl-more-btn";
  more.disabled = Boolean(loading);
  more.append(textNode("span", "", loading ? "Memuat..." : "Tampilkan notifikasi lama"));
  if (!loading) {
    more.append(createIcon("chevron-down", { className: "h-3.5 w-3.5" }));
  }
  more.addEventListener("click", () => onMore?.());
  return more;
}

/* ---------- Bantuan ---------- */

function statePanel({ id, icon, title, description }) {
  const panel = document.createElement("section");
  panel.id = id;
  panel.className = "afl-panel afl-empty";
  const badge = document.createElement("span");
  badge.className = "afl-empty-icon";
  badge.append(createIcon(icon, { className: "h-6 w-6" }));
  panel.append(
    badge,
    textNode("h2", "text-sm font-bold text-gray-900", title),
    textNode("p", "max-w-[19rem] text-xs leading-5 text-gray-500", description),
  );
  return panel;
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function safeId(value) {
  return String(value ?? "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "unknown";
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
    .afn-toolbar { display: grid; gap: 0.6rem; }
    .afn-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem; border-radius: 9999px; padding: 0.25rem; background: #e6e9ee; }
    .afn-tab { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 2.25rem; border-radius: 9999px; padding: 0 0.5rem; font-size: 12.5px; font-weight: 700; color: #4b5563; white-space: nowrap; transition: background-color 150ms, color 150ms, box-shadow 150ms; }
    .afn-tab:hover:not(.is-active) { color: #111827; }
    .afn-tab.is-active { color: #111827; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08), 0 4px 10px -6px rgba(15, 23, 42, 0.25); }
    .afn-tab:focus-visible, .afn-mark-all:focus-visible, .afn-item:focus-visible { outline: 2px solid var(--pb-btn-primary-from, #1e81b0); outline-offset: 2px; }
    .afn-tab-count { display: inline-grid; place-items: center; min-width: 1.15rem; height: 1.15rem; border-radius: 9999px; padding: 0 0.3rem; font-size: 10.5px; font-weight: 800; color: #ffffff; background: #dc3c3d; font-variant-numeric: tabular-nums; }
    .afn-mark-all { justify-self: end; display: inline-flex; align-items: center; gap: 0.35rem; min-height: 2.5rem; border-radius: 9999px; padding: 0.4rem 0.9rem; font-size: 12px; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); transition: background-color 150ms; }
    .afn-mark-all:hover:not(:disabled) { background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 16%, white); }
    .afn-mark-all:disabled { opacity: 0.65; cursor: wait; }

    .afn-row { margin: 0 0.5rem; }
    .afn-row + .afn-row { border-top: 1px solid #f1f3f6; }
    .afn-item { width: calc(100% + 1rem); margin: 0 -0.5rem; border-radius: 0.9rem; padding: 0.75rem 0.5rem; text-align: left; transition: background-color 150ms; }
    .afn-item:hover:not(:disabled) { background: #f8fafc; }
    .afn-item:disabled { opacity: 0.6; cursor: wait; }
    .afn-item .afl-item-title { color: #4b5563; font-weight: 600; }
    .afn-item.is-unread .afl-item-title { color: #111827; font-weight: 800; }
    .afn-icon { position: relative; }
    .afn-dot { position: absolute; top: -0.15rem; right: -0.15rem; width: 0.65rem; height: 0.65rem; border-radius: 9999px; background: #dc3c3d; box-shadow: 0 0 0 2px #ffffff; }
    .afn-detail { grid-column: 1 / -1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px; line-height: 1.1rem; color: #4b5563; }
    .afn-foot { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.3rem; margin-top: 0.1rem; font-size: 11px; color: #8a93a0; }
    .afn-open { margin-left: auto; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); }
    .afn-foot i { color: var(--pb-btn-primary-to, #0a5f9e); }
    #afn_list .afl-month-title { padding-left: 0.5rem; padding-right: 0.5rem; }
    .afl-empty.is-error .afl-empty-icon { color: #dc3c3d; background: color-mix(in srgb, #dc3c3d 10%, white); }
  `;
  document.head.append(style);
}
