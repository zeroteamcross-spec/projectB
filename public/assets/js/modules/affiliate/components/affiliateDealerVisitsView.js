import { createIcon } from "../../../theme/iconRegistry.js";
import { customerInitials } from "../../../utils/customerContactText.js";
import { localDateValue, visitTimeLabel, visitTimeMs } from "../../../utils/dealerVisitTime.js";
import { ensureCustomersStyle } from "./affiliateCustomersView.js";

/*
 * Tab Visit Dealer di halaman Pelanggan akun Marketing: pelanggan dari link
 * Marketing ini yang menjadwalkan atau sudah datang ke showroom. Hanya lihat;
 * yang mencatat datang/tidak datang adalah showroom. Nomor, catatan, dan foto
 * bukti tidak dikirim server ke Marketing.
 */

const STYLE_ID = "afdv-style";
const STATUS = {
  scheduled: { label: "Terjadwal", tone: "#b45309" },
  visited: { label: "Datang", tone: "#15803d" },
  no_show: { label: "Tidak datang", tone: "#b91c1c" },
};

/** Tab Chat | Visit Dealer di kepala halaman Pelanggan. */
export function AffiliateCustomerTabs({ active = "chat", onChange }) {
  ensureVisitsStyle();
  const bar = document.createElement("div");
  bar.id = "afc_tabs";
  bar.className = "afdv-tabs";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Bagian Pelanggan");
  [
    ["chat", "Chat", "message"],
    ["visit", "Visit Dealer", "calendar"],
  ].forEach(([key, label, icon]) => {
    const selected = key === active;
    const button = document.createElement("button");
    button.type = "button";
    button.id = `afc_tab_${key}`;
    button.className = selected ? "afdv-tab is-active" : "afdv-tab";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", selected ? "true" : "false");
    button.append(createIcon(icon, { className: "h-3.5 w-3.5" }), document.createTextNode(label));
    button.addEventListener("click", () => {
      if (!selected) {
        onChange?.(key);
      }
    });
    bar.append(button);
  });
  return bar;
}

export function affiliateVisitSummary(visits = [], now = new Date()) {
  const list = Array.isArray(visits) ? visits : [];
  const month = localDateValue(now).slice(0, 7);
  return {
    visited: list.filter((visit) => visit.visit_status === "visited").length,
    month: list.filter((visit) => visit.visit_status === "visited" && String(visit.visited_at ?? "").slice(0, 7) === month).length,
    upcoming: list.filter((visit) => visit.visit_status === "scheduled" && visitTimeMs(visit.scheduled_at) >= now.getTime() - 3600000).length,
  };
}

export function AffiliateDealerVisitsHero({ summary }) {
  ensureVisitsStyle();
  const hero = document.createElement("section");
  hero.id = "afdv_hero";
  hero.className = "afl-hero";
  const top = document.createElement("div");
  top.className = "afl-hero-top";
  const text = document.createElement("div");
  text.className = "grid min-w-0 gap-0.5";
  text.append(
    textNode("p", "afl-hero-label", "Pelanggan datang ke dealer"),
    textNode("p", "afl-hero-value", number(summary.visited)),
    textNode("p", "afl-hero-sub", "dari link Anda, dicatat showroom"),
  );
  const icon = document.createElement("span");
  icon.className = "afl-hero-icon";
  icon.append(createIcon("calendar", { className: "h-5 w-5" }));
  top.append(text, icon);

  const stats = document.createElement("dl");
  stats.id = "afdv_hero_stats";
  stats.className = "afc-hero-stats";
  stats.style.setProperty("--afc-cols", "2");
  [
    ["afdv_stat_month", "Datang bulan ini", summary.month],
    ["afdv_stat_upcoming", "Jadwal mendatang", summary.upcoming],
  ].forEach(([id, label, value]) => {
    const cell = document.createElement("div");
    cell.id = id;
    cell.className = "afc-hero-stat";
    cell.append(textNode("dt", "afc-hero-stat-label", label), textNode("dd", "afc-hero-stat-value", number(value)));
    stats.append(cell);
  });
  hero.append(top, stats);
  return hero;
}

export function AffiliateDealerVisitList({ visits = [], visible = 10, manyShowrooms = false, onMore, animate = false }) {
  ensureVisitsStyle();
  const section = document.createElement("section");
  section.id = "afdv_list_section";
  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  const head = document.createElement("header");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  head.append(textNode("h2", "text-base font-bold text-gray-950", "Daftar kunjungan"));
  const count = textNode("span", "afc-count", `${number(visits.length)} kunjungan`);
  count.id = "afdv_count";
  head.append(count);

  const list = document.createElement("ul");
  list.id = "afdv_list";
  list.className = "afl-list";
  visits.slice(0, visible).forEach((visit, index) => list.append(visitItem(visit, animate ? index : 0, manyShowrooms)));
  section.append(head, list);

  const rest = visits.length - visible;
  if (rest > 0) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "afdv_more_button";
    more.className = "afl-more-btn";
    more.append(createIcon("chevronRight", { className: "h-3.5 w-3.5 rotate-90" }), document.createTextNode(`Tampilkan ${number(Math.min(rest, 10))} lagi`));
    more.addEventListener("click", () => onMore?.());
    section.append(more);
  }
  return section;
}

export function AffiliateDealerVisitsEmpty() {
  ensureVisitsStyle();
  const section = document.createElement("section");
  section.id = "afdv_empty";
  section.className = "afl-panel afl-empty";
  const icon = document.createElement("span");
  icon.className = "afl-empty-icon";
  icon.append(createIcon("calendar", { className: "h-5 w-5" }));
  section.append(
    icon,
    textNode("p", "text-sm font-bold text-gray-950", "Belum ada Visit Dealer"),
    textNode("p", "max-w-xs text-xs leading-5 text-gray-500", "Kunjungan tampil di sini saat pembeli dari link Anda menjadwalkan Visit Dealer, atau saat showroom mencatat pelanggan yang Anda bawa."),
  );
  return section;
}

function visitItem(visit, index, manyShowrooms) {
  const status = STATUS[visit?.visit_status] ?? STATUS.scheduled;
  const name = String(visit?.customer_name ?? "").trim();
  const item = document.createElement("li");
  item.id = `afdv_visit_${visit?.id ?? "unknown"}`;
  item.className = "afl-item";
  item.style.setProperty("--afl-i", String(Math.min(index, 10)));

  const avatar = document.createElement("span");
  avatar.className = "afc-avatar";
  avatar.setAttribute("aria-hidden", "true");
  const letters = customerInitials(name);
  if (letters) {
    avatar.textContent = letters;
  } else {
    avatar.append(createIcon("user", { className: "h-4 w-4" }));
  }

  const body = document.createElement("div");
  body.className = "afl-item-body";
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(textNode("p", "afl-item-title", name || "Pelanggan"));
  copy.append(textNode("p", "afc-phone", visit?.car_label || "Mobil belum dipilih"));
  const pill = textNode("span", "afl-pill", status.label);
  pill.style.setProperty("--afl-tone", status.tone);
  body.append(copy, pill);

  const chips = document.createElement("div");
  chips.className = "afl-chips";
  if (visit?.visited_at) {
    chips.append(chip("circleCheck", `Datang ${visitTimeLabel(visit.visited_at)}`));
  } else if (visit?.scheduled_at) {
    chips.append(chip("calendar", `Jadwal ${visitTimeLabel(visit.scheduled_at)}`));
  }
  if (manyShowrooms && visit?.showroom_name) {
    chips.append(chip("showroom", String(visit.showroom_name)));
  }
  body.append(chips);
  item.append(avatar, body);
  return item;
}

function chip(icon, text) {
  const node = document.createElement("span");
  node.className = "afl-chip";
  node.append(createIcon(icon, { className: "h-3 w-3" }), document.createTextNode(text));
  return node;
}

function number(value) {
  return (Number(value ?? 0) || 0).toLocaleString("id-ID");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

function ensureVisitsStyle() {
  ensureCustomersStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afdv-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 0.25rem; padding: 0.25rem; border: 1px solid #e8ebf0; border-radius: 1rem; background: #f4f6f9; }
    .afdv-tab { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 2.5rem; border-radius: 0.8rem; font-size: 0.82rem; font-weight: 700; color: #4b5563; transition: background-color 150ms, color 150ms; }
    .afdv-tab.is-active { color: var(--pb-btn-primary-to, #0a5f9e); background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08), 0 6px 14px -12px rgba(15, 23, 42, 0.4); }
    .afdv-tab:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .afdv-tab { transition: none !important; } }
  `;
  document.head.append(style);
}
