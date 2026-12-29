import { createIcon } from "../../../theme/iconRegistry.js";
import { customerInitials, displayCustomerPhone, formatContactTime } from "../../../utils/customerContactText.js";
import { ensureLedgerStyle } from "./affiliateLedgerView.js";

/*
 * Tampilan halaman Pelanggan akun Marketing (tugas 093). Isinya mengikuti
 * Data Pelanggan showroom (nama, nomor WhatsApp, jumlah chat, chat terakhir,
 * tombol Chat), dengan gaya halaman Komisi marketing (afl-*). Nomor hanya
 * tampil untuk chat ke WA Marketing sendiri; chat yang dialihkan ke WA
 * showroom tampil tanpa nomor dan tanpa tombol Chat.
 */

const STYLE_ID = "afc-style";

export function AffiliateCustomersHero({ summary }) {
  ensureCustomersStyle();
  const hero = document.createElement("section");
  hero.id = "afc_hero";
  hero.className = "afl-hero";

  const top = document.createElement("div");
  top.className = "afl-hero-top";
  const text = document.createElement("div");
  text.className = "grid min-w-0 gap-0.5";
  text.append(
    textNode("p", "afl-hero-label", "Total pelanggan"),
    textNode("p", "afl-hero-value", number(summary.total)),
    textNode("p", "afl-hero-sub", "dari link Anda"),
  );
  const icon = document.createElement("span");
  icon.className = "afl-hero-icon";
  icon.append(createIcon("addressBook", { className: "h-5 w-5" }));
  top.append(text, icon);

  const stats = document.createElement("dl");
  stats.id = "afc_hero_stats";
  stats.className = "afc-hero-stats";
  const items = [
    ["afc_stat_chats", "Total chat", summary.chats],
    ["afc_stat_recent", "7 hari terakhir", summary.recent],
  ];
  if (summary.redirected > 0) {
    items.push(["afc_stat_redirected", "Dialihkan", summary.redirected]);
  }
  stats.style.setProperty("--afc-cols", String(items.length));
  items.forEach(([id, label, value]) => {
    const cell = document.createElement("div");
    cell.id = id;
    cell.className = "afc-hero-stat";
    cell.append(textNode("dt", "afc-hero-stat-label", label), textNode("dd", "afc-hero-stat-value", number(value)));
    stats.append(cell);
  });
  hero.append(top, stats);
  return hero;
}

/** Kotak cari + daftar. listHost diisi ulang oleh halaman setiap kata kunci berubah. */
export function AffiliateCustomersPanel({ total, searchInput, listHost }) {
  ensureCustomersStyle();
  const section = document.createElement("section");
  section.id = "afc_list_section";
  section.className = "afl-panel grid min-w-0 gap-3 p-4";
  const head = document.createElement("header");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  head.append(textNode("h2", "text-base font-bold text-gray-950", "Daftar pelanggan"));
  const count = textNode("span", "afc-count", `${number(total)} pelanggan`);
  count.id = "afc_count";
  head.append(count);
  section.append(head, searchBox(searchInput), listHost);
  return section;
}

export function AffiliateCustomersSearchInput({ value = "", onInput }) {
  const input = document.createElement("input");
  input.id = "afc_search_input";
  input.type = "search";
  input.className = "afc-search-input";
  input.placeholder = "Cari nama atau nomor WhatsApp";
  input.autocomplete = "off";
  input.value = value;
  input.setAttribute("aria-label", "Cari pelanggan");
  input.addEventListener("input", () => onInput?.(input.value));
  return input;
}

export function AffiliateCustomerList({ contacts = [], visible = 10, keyword = "", manyShowrooms = false, onMore, onChat, animate = false }) {
  ensureCustomersStyle();
  const wrap = document.createElement("div");
  wrap.id = "afc_list";
  wrap.className = "grid min-w-0 gap-3";
  if (!contacts.length) {
    const note = textNode("p", "afc-no-result", `Tidak ada pelanggan yang cocok dengan "${String(keyword).trim()}".`);
    note.id = "afc_no_result";
    wrap.append(note);
    return wrap;
  }

  const list = document.createElement("ul");
  list.className = "afl-list";
  contacts.slice(0, visible).forEach((contact, index) => {
    list.append(customerItem(contact, animate ? index : 0, manyShowrooms, onChat));
  });
  wrap.append(list);

  const rest = contacts.length - visible;
  if (rest > 0) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "afc_more_button";
    more.className = "afl-more-btn";
    more.append(createIcon("chevronRight", { className: "h-3.5 w-3.5 rotate-90" }), document.createTextNode(`Tampilkan ${number(Math.min(rest, 10))} lagi`));
    more.addEventListener("click", () => onMore?.());
    wrap.append(more);
  }
  return wrap;
}

export function AffiliateCustomersEmpty() {
  ensureCustomersStyle();
  const section = document.createElement("section");
  section.id = "afc_empty";
  section.className = "afl-panel afl-empty";
  const icon = document.createElement("span");
  icon.className = "afl-empty-icon";
  icon.append(createIcon("addressBook", { className: "h-5 w-5" }));
  section.append(
    icon,
    textNode("p", "text-sm font-bold text-gray-950", "Belum ada pelanggan"),
    textNode("p", "max-w-xs text-xs leading-5 text-gray-500", "Pelanggan tampil di sini saat pembeli dari link Anda menekan Chat lalu mengisi nama dan nomor WhatsApp."),
  );
  return section;
}

function customerItem(contact, index, manyShowrooms, onChat) {
  const id = contact?.id ?? "unknown";
  const name = String(contact?.customer_name ?? "").trim();
  const mine = contact?.is_chat_target !== false && Boolean(contact?.customer_phone);
  const item = document.createElement("li");
  item.id = `afc_customer_${id}`;
  item.className = `afl-item afc-item${mine ? "" : " is-redirected"}`;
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
  copy.append(textNode("p", "afl-item-title", name || "Tanpa nama"));
  if (mine) {
    const phone = textNode("p", "afc-phone", displayCustomerPhone(contact.customer_phone));
    phone.id = `afc_phone_${id}`;
    copy.append(phone);
  }
  body.append(copy, mine ? chatButton(contact, name, onChat) : redirectedPill(id));

  const chips = document.createElement("div");
  chips.className = "afl-chips";
  chips.append(
    chip("clock", formatContactTime(contact?.last_contacted_at)),
    chip("message", `${number(contact?.contact_count)} chat`),
  );
  if (manyShowrooms && contact?.showroom_name) {
    chips.append(chip("showroom", String(contact.showroom_name)));
  }
  body.append(chips);
  if (!mine) {
    const note = document.createElement("p");
    note.id = `afc_redirected_note_${id}`;
    note.className = "afl-note";
    note.append(createIcon("lock", { className: "h-3 w-3 shrink-0" }), document.createTextNode("Chat akan dikelola oleh Admin Showroom, Anda tetap mendapatkan komisi penuh saat transaksi berhasil."));
    body.append(note);
  }

  item.append(avatar, body);
  return item;
}

function chatButton(contact, name, onChat) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = `afc_chat_button_${contact?.id ?? "unknown"}`;
  button.className = "afc-chat";
  button.setAttribute("aria-label", name ? `Chat WhatsApp ${name}` : "Chat WhatsApp");
  button.title = "Chat WhatsApp";
  button.append(createIcon("whatsapp", { className: "h-4 w-4" }));
  button.addEventListener("click", () => onChat?.(contact));
  return button;
}

function redirectedPill(id) {
  const pill = textNode("span", "afl-pill", "Ke showroom");
  pill.id = `afc_redirected_${id}`;
  pill.style.setProperty("--afl-tone", "#6b7280");
  return pill;
}

function searchBox(input) {
  const box = document.createElement("label");
  box.className = "afc-search";
  box.setAttribute("for", input.id);
  const icon = createIcon("search", { className: "h-3.5 w-3.5" });
  icon.classList.add("afc-search-icon");
  box.append(icon, input);
  return box;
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

export function ensureCustomersStyle() {
  ensureLedgerStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afc-hero-stats { display: grid; grid-template-columns: repeat(var(--afc-cols, 2), minmax(0, 1fr)); gap: 0.5rem; margin: 0; }
    .afc-hero-stat { display: grid; gap: 0.1rem; min-width: 0; border-radius: 1rem; padding: 0.6rem 0.7rem; background: rgba(255, 255, 255, 0.14); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); }
    .afc-hero-stat-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 700; color: rgba(255, 255, 255, 0.85); }
    .afc-hero-stat-value { margin: 0; font-size: 1.05rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .afc-count { flex-shrink: 0; border-radius: 9999px; padding: 0.15rem 0.6rem; font-size: 11px; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); font-variant-numeric: tabular-nums; }
    .afc-search { position: relative; display: block; min-width: 0; }
    .afc-search-icon { position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: #9aa3af; pointer-events: none; }
    .afc-search-input { width: 100%; min-width: 0; border: 1px solid #dfe3ea; border-radius: 0.9rem; background: #f8fafc; padding: 0.62rem 0.9rem 0.62rem 2.2rem; font-size: 0.875rem; color: #111827; transition: border-color 150ms, box-shadow 150ms, background-color 150ms; }
    .afc-search-input::placeholder { color: #9aa3af; }
    .afc-search-input:focus { outline: none; border-color: var(--pb-form-focus, #1e81b0); background: #ffffff; box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    .afc-avatar { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 9999px; font-size: 12px; font-weight: 800; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 13%, white); }
    .afc-item.is-redirected .afc-avatar { color: #6b7280; background: #f1f3f6; }
    .afc-phone { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: #4b5563; font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }
    .afc-chat { display: grid; place-items: center; justify-self: end; width: 2.25rem; height: 2.25rem; border-radius: 9999px; color: #ffffff; background: #16a34a; box-shadow: 0 8px 16px -10px #16a34a; transition: transform 150ms, background-color 150ms; }
    .afc-chat:hover { background: #15803d; }
    .afc-chat:active { transform: scale(0.94); }
    .afc-chat:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .afc-no-result { padding: 0.75rem 0; text-align: center; font-size: 12px; color: #6b7280; }
    @media (prefers-reduced-motion: reduce) { .afc-chat, .afc-search-input { transition: none !important; } }
  `;
  document.head.append(style);
}
