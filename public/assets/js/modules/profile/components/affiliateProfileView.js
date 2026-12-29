import { createIcon } from "../../../theme/iconRegistry.js";
import { ensureLedgerStyle } from "../../affiliate/components/affiliateLedgerView.js";

/*
 * "Profil Saya" untuk akun marketing. Hanya tampilan: aksi (edit profil,
 * ubah password, logout) datang dari profilePage.js. Kartu dan panelnya
 * sama dengan halaman Komisi dan Settlement; tiap data ditulis sekali.
 */

const STYLE_ID = "afp-style";
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const STATUS = {
  active: { label: "Akun aktif", tone: "ok" },
  pending: { label: "Menunggu persetujuan", tone: "warn" },
  suspended: { label: "Akun nonaktif", tone: "bad" },
};

/** "2026-11-03 09:12:00" -> "3 November 2026". */
export function profileDateLabel(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return "";
  }
  const month = Math.min(11, Math.max(0, Number(match[2]) - 1));
  return `${Number(match[3])} ${MONTHS[month]} ${match[1]}`;
}

export function profileStatus(status) {
  return STATUS[status] ?? { label: "Status belum diketahui", tone: "warn" };
}

/**
 * @param {object} view {name, email, phone, address, initials, status, joinedAt, locked,
 *   marketing: undefined (memuat) | null (gagal) | {showroom, code},
 *   bank: undefined (memuat) | null (gagal) | {bankName, number, holder, complete}}
 */
export function AffiliateProfileView({ view, actions = {}, hiddenNodes = [] }) {
  ensureStyles();
  const frame = document.createElement("div");
  frame.id = "profile_page";
  frame.className = "grid min-w-0 w-full gap-4";
  frame.dataset.ds = "profile.page.affiliate";

  frame.append(heroCard(view, actions));
  if (view.locked) {
    frame.append(lockedNotice());
  }
  frame.append(personalCard(view), bankCard(view, actions), marketingCard(view), logoutButton(actions, hiddenNodes));
  return frame;
}

function heroCard(view, actions) {
  const hero = document.createElement("section");
  hero.id = "profile_identity_card";
  hero.className = "afl-hero afp-hero";

  const top = document.createElement("div");
  top.className = "afp-id";
  const avatar = textNode("span", "afp-avatar", view.initials);
  avatar.setAttribute("aria-hidden", "true");
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(textNode("h2", "afp-name", view.name), textNode("p", "afp-email", view.email || "Email belum diisi"));
  const status = document.createElement("span");
  status.className = `afp-status is-${view.status.tone}`;
  status.append(textNode("span", "afp-status-dot", ""), document.createTextNode(view.status.label));
  copy.append(status);
  top.append(avatar, copy);

  const buttons = document.createElement("div");
  buttons.className = "afp-actions";
  buttons.append(
    heroButton({ id: "profile_edit_button", icon: "edit", label: view.locked ? "Profil dikunci" : "Edit profil", primary: true, disabled: view.locked, onClick: actions.editProfile }),
    heroButton({ id: "profile_change_password_button", icon: "lock", label: view.locked ? "Password dikunci" : "Ubah password", disabled: view.locked, onClick: actions.changePassword }),
  );

  hero.append(top, buttons);
  return hero;
}

function heroButton({ id, icon, label, primary = false, disabled = false, onClick = null }) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = `afp-hero-btn${primary ? " is-primary" : ""}`;
  button.disabled = Boolean(disabled);
  button.append(createIcon(icon, { className: "h-3.5 w-3.5" }), textNode("span", "", label));
  if (!disabled && onClick) {
    button.addEventListener("click", onClick);
  }
  return button;
}

function lockedNotice() {
  const notice = document.createElement("p");
  notice.id = "profile_locked_notice";
  notice.className = "afp-locked";
  notice.append(
    createIcon("lock", { className: "h-3.5 w-3.5 shrink-0" }),
    textNode("span", "", "Anda sedang masuk ke akun ini melalui admin. Profil, rekening, dan password tidak bisa diubah."),
  );
  return notice;
}

function personalCard(view) {
  return panel({
    id: "profile_personal_card",
    title: "Data diri",
    rows: [
      ["phone", "Nomor HP", view.phone],
      ["location", "Alamat", view.address],
    ],
  });
}

/**
 * Rekening komisi (tugas 085): tujuan transfer komisi dari admin. Marketing
 * mengisi atau menggantinya sendiri; dikunci saat admin masuk ke akun ini.
 */
function bankCard(view, actions) {
  const bank = view.bank;
  const loading = bank === undefined;
  const section = panel({
    id: "profile_bank_card",
    title: "Rekening komisi",
    rows: [
      ["bank", "Bank", loading ? null : bank?.bankName ?? ""],
      ["creditCard", "Nomor rekening", loading ? null : bank?.number ?? "", "afp-code"],
      ["idCard", "Atas nama", loading ? null : bank?.holder ?? ""],
    ],
  });
  if (!loading && bank && !bank.complete) {
    const notice = textNode("p", "afp-bank-notice", "Rekening belum diisi. Isi supaya komisi Anda bisa ditransfer.");
    notice.id = "profile_bank_notice";
    section.querySelector("h2")?.after(notice);
  }
  if (!loading && bank && !view.locked && actions.editBank) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "profile_bank_edit_button";
    button.className = "afp-panel-btn";
    button.append(createIcon(bank.complete ? "edit" : "plus", { className: "h-3.5 w-3.5" }), textNode("span", "", bank.complete ? "Ubah rekening" : "Isi rekening"));
    button.addEventListener("click", actions.editBank);
    section.append(button);
  }
  return section;
}

function marketingCard(view) {
  const marketing = view.marketing;
  const loading = marketing === undefined;
  const rows = [];
  if (loading || marketing) {
    rows.push(
      ["showroom", "Showroom", loading ? null : marketing.showroom],
      ["tag", "Kode marketing", loading ? null : marketing.code, "afp-code"],
    );
  }
  rows.push(["calendar", "Bergabung sejak", view.joinedAt]);
  return panel({ id: "profile_marketing_card", title: "Data marketing", rows });
}

function panel({ id, title, rows }) {
  const section = document.createElement("section");
  section.id = id;
  section.className = "afl-panel grid min-w-0 gap-1 p-4";
  section.append(textNode("h2", "text-base font-bold text-gray-950", title));
  const list = document.createElement("dl");
  list.className = "afp-rows";
  rows.forEach(([icon, label, value, extraClass]) => list.append(row(icon, label, value, extraClass)));
  section.append(list);
  return section;
}

/** value null = masih dimuat, "" = belum diisi. */
function row(icon, label, value, extraClass = "") {
  const item = document.createElement("div");
  item.className = "afp-row";
  const tile = document.createElement("span");
  tile.className = "afp-row-icon";
  tile.append(createIcon(icon, { className: "h-3.5 w-3.5" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(textNode("dt", "afp-row-label", label));
  if (value === null) {
    const bar = textNode("dd", "afl-skeleton afp-row-loading", "");
    bar.setAttribute("aria-label", "Memuat");
    copy.append(bar);
  } else {
    const filled = String(value ?? "").trim();
    copy.append(textNode("dd", `afp-row-value${filled ? "" : " is-empty"}${extraClass ? ` ${extraClass}` : ""}`, filled || "Belum diisi"));
  }
  item.append(tile, copy);
  return item;
}

function logoutButton(actions, hiddenNodes) {
  const wrap = document.createElement("div");
  wrap.id = "profile_logout_card";
  wrap.className = "grid min-w-0";
  const button = document.createElement("button");
  button.type = "button";
  button.id = "profile_role_specific_logout_button";
  button.className = "afp-logout";
  button.append(createIcon("logout", { className: "h-4 w-4" }), textNode("span", "", "Logout"));
  if (actions.logout) {
    button.addEventListener("click", actions.logout);
  }
  wrap.append(button, ...hiddenNodes);
  return wrap;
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
    .afp-hero { gap: 1.1rem; }
    .afp-id { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0.9rem; }
    .afp-avatar { display: grid; place-items: center; width: 4rem; height: 4rem; border-radius: 9999px; font-size: 1.35rem; font-weight: 800; color: var(--pb-btn-primary-to, #0a5f9e); background: #ffffff; box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.22); }
    .afp-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 1.2rem; font-weight: 800; line-height: 1.5rem; }
    .afp-email { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: rgba(255, 255, 255, 0.86); }
    .afp-status { justify-self: start; display: inline-flex; align-items: center; gap: 0.35rem; margin-top: 0.3rem; border-radius: 9999px; padding: 0.15rem 0.6rem 0.15rem 0.45rem; font-size: 11px; font-weight: 700; background: rgba(255, 255, 255, 0.18); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22); }
    .afp-status-dot { width: 0.45rem; height: 0.45rem; border-radius: 9999px; background: #7ee2a0; }
    .afp-status.is-warn .afp-status-dot { background: #ffd36b; }
    .afp-status.is-bad .afp-status-dot { background: #ff9a9a; }
    .afp-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
    .afp-hero-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 2.5rem; border-radius: 0.9rem; padding: 0 0.75rem; font-size: 12.5px; font-weight: 700; color: #ffffff; background: rgba(255, 255, 255, 0.16); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28); transition: background-color 150ms, transform 150ms; }
    .afp-hero-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.24); }
    .afp-hero-btn.is-primary { color: var(--pb-btn-primary-to, #0a5f9e); background: #ffffff; box-shadow: none; }
    .afp-hero-btn.is-primary:hover:not(:disabled) { background: #f1f5f9; }
    .afp-hero-btn:active:not(:disabled) { transform: scale(0.98); }
    .afp-hero-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .afp-hero-btn:focus-visible, .afp-logout:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    .afp-locked { display: flex; align-items: flex-start; gap: 0.5rem; border-radius: 1rem; padding: 0.7rem 0.85rem; font-size: 12px; line-height: 1.15rem; color: #8a5a00; background: #fff6e0; box-shadow: inset 0 0 0 1px #f5dfa5; }
    .afp-locked i { margin-top: 0.15rem; }
    .afp-rows { display: grid; }
    .afp-row { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); align-items: center; gap: 0.7rem; padding: 0.65rem 0; }
    .afp-row + .afp-row { border-top: 1px solid #f1f3f6; }
    .afp-row-icon { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); }
    .afp-row-label { font-size: 11px; color: #6b7280; }
    .afp-row-value { overflow-wrap: anywhere; font-size: 0.875rem; font-weight: 700; line-height: 1.25rem; color: #111827; }
    .afp-row-value.is-empty { font-weight: 500; color: #9ca3af; }
    .afp-code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.02em; }
    .afp-bank-notice { border-radius: 0.75rem; padding: 0.55rem 0.75rem; font-size: 12px; line-height: 1.1rem; color: #8a5a00; background: #fff6e0; box-shadow: inset 0 0 0 1px #f5dfa5; }
    .afp-panel-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 2.5rem; margin-top: 0.35rem; border-radius: 0.9rem; padding: 0 0.9rem; font-size: 12.5px; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); transition: background-color 150ms, transform 150ms; }
    .afp-panel-btn:hover { background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 16%, white); }
    .afp-panel-btn:active { transform: scale(0.98); }
    .afp-panel-btn:focus-visible { outline: 2px solid var(--pb-btn-primary-to, #0a5f9e); outline-offset: 2px; }
    .afp-row-loading { width: 9rem; height: 0.9rem; margin-top: 0.15rem; border-radius: 0.35rem; }
    .afp-logout { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 2.75rem; border-radius: 1rem; font-size: 0.85rem; font-weight: 700; color: #c62828; background: #ffffff; box-shadow: inset 0 0 0 1px #f3c7c7; transition: background-color 150ms; }
    .afp-logout:hover { background: #fff5f5; }
    .afp-logout:focus-visible { outline-color: #c62828; }
  `;
  document.head.append(style);
}
