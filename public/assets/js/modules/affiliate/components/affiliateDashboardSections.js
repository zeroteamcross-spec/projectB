import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { ShowroomInfoCard } from "../../public/components/showroomInfoCard.js";
import { LEDGER_STATUS_LABELS, LEDGER_STATUS_TONES, ledgerActivityNote, ledgerCarLabel } from "../../../utils/affiliateLedgerText.js";

/*
 * Bagian Dashboard marketing di luar grafik: kepala (sapaan + link
 * marketing), komisi terbaru, dan kartu showroom.
 */

const STYLE_ID = "afd-sections-style";
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/* ---------- Kepala dashboard ---------- */

export function AffiliateDashboardHero({
  affiliate = null,
  landingUrl = "",
  statusMeta = { label: "-", variant: "default" },
  copying = false,
  onCopy = null,
  onShare = null,
  onOpen = null,
} = {}) {
  ensureStyle();
  const name = String(affiliate?.user?.name ?? affiliate?.name ?? "").trim() || "Marketing";
  const firstName = name.split(/\s+/)[0] || name;
  const now = new Date();

  const hero = document.createElement("section");
  hero.id = "afd_hero";
  hero.className = "afd-hero";

  const top = document.createElement("div");
  top.className = "afd-hero-top";
  const avatar = textNode("span", "afd-hero-avatar", initials(name));
  avatar.setAttribute("aria-hidden", "true");
  const who = document.createElement("div");
  who.className = "grid min-w-0 gap-0.5";
  who.append(
    textNode("p", "afd-hero-eyebrow", `${MONTHS_LONG[now.getMonth()]} ${now.getFullYear()}`),
    textNode("h2", "afd-hero-title", `Halo, ${firstName}`),
  );
  const status = textNode("span", `afd-hero-status is-${statusMeta.variant === "success" ? "on" : "off"}`, statusMeta.label);
  top.append(avatar, who, status);

  const linkBox = document.createElement("div");
  linkBox.className = "afd-hero-link";
  // Kode marketing sudah terbaca di dalam link, jadi tidak ditulis lagi.
  const linkHead = textNode("p", "afd-hero-link-label", "Link marketing Anda");
  const url = textNode("p", "afd-hero-url", landingUrl ? landingUrl.replace(/^https?:\/\//, "") : "Link belum tersedia");
  url.title = landingUrl;

  const actions = document.createElement("div");
  actions.className = "afd-hero-actions";
  actions.append(
    heroButton({ id: "aff_copy_link_button", icon: "clipboard", label: copying ? "Menyalin..." : "Salin", primary: true, disabled: copying || !landingUrl, onClick: onCopy }),
    heroButton({ id: "aff_share_link_button", icon: "chain", label: "Bagikan", disabled: !landingUrl, onClick: onShare }),
    heroButton({ id: "aff_open_landing_button", icon: "globe", label: "Buka", disabled: !landingUrl, onClick: onOpen }),
  );
  linkBox.append(linkHead, url, actions);

  hero.append(top, linkBox);
  return hero;
}

function heroButton({ id, icon, label, primary = false, disabled = false, onClick = null }) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = `afd-hero-btn${primary ? " is-primary" : ""}`;
  button.disabled = disabled;
  button.append(createIcon(icon, { className: "h-3.5 w-3.5 shrink-0" }), textNode("span", "", label));
  button.addEventListener("click", () => onClick?.());
  return button;
}

/* ---------- Komisi terbaru ---------- */

export function AffiliateDashboardRecent({ ledgers = [], total = 0, onOpenLedger = null } = {}) {
  ensureStyle();
  const section = document.createElement("section");
  section.id = "affiliate-activity-panel";
  section.className = "afd-panel grid min-w-0 gap-3 p-4";

  const head = document.createElement("div");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  const titles = document.createElement("div");
  titles.className = "grid min-w-0 gap-0.5";
  titles.append(
    textNode("h2", "text-base font-bold text-gray-950", "Komisi terbaru"),
    textNode("p", "text-xs text-gray-500", total > 0 ? `${number(total)} catatan komisi` : "Belum ada catatan komisi"),
  );
  head.append(titles);
  if (total > 0) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "afd_recent_more_button";
    more.className = "afd-link-btn";
    more.append(textNode("span", "", "Lihat semua"), createIcon("chevronRight", { className: "h-3.5 w-3.5" }));
    more.addEventListener("click", () => onOpenLedger?.());
    head.append(more);
  }
  section.append(head);

  if (!Array.isArray(ledgers) || ledgers.length === 0) {
    const empty = document.createElement("div");
    empty.className = "afd-empty";
    const icon = document.createElement("span");
    icon.className = "afd-empty-icon";
    icon.append(createIcon("wallet", { className: "h-5 w-5" }));
    empty.append(icon, textNode("p", "font-semibold text-gray-800", "Komisi pertama Anda akan muncul di sini"), textNode("p", "text-xs leading-5 text-gray-500", "Komisi tercatat saat pembeli dari link Anda membayar booking mobil."));
    section.append(empty);
    return section;
  }

  const list = document.createElement("ul");
  list.className = "afd-timeline";
  ledgers.forEach((ledger) => {
    const tone = LEDGER_STATUS_TONES[ledger.ledger_status] ?? { color: "#6b7280", icon: "commission" };
    const li = document.createElement("li");
    li.className = "afd-timeline-item";
    li.style.setProperty("--afd-tone", tone.color);
    const dot = document.createElement("span");
    dot.className = "afd-timeline-dot";
    dot.append(createIcon(tone.icon, { className: "h-3.5 w-3.5" }));
    const body = document.createElement("div");
    body.className = "grid min-w-0 gap-0.5";
    const first = document.createElement("div");
    first.className = "flex min-w-0 items-center justify-between gap-2";
    const amount = ledger.entry_type === "payout" ? -Number(ledger.amount ?? 0) : Number(ledger.amount ?? 0);
    first.append(
      textNode("p", "min-w-0 truncate text-sm font-semibold text-gray-900", ledgerCarLabel(ledger) || ledgerActivityNote(ledger) || "Komisi"),
      textNode("p", `shrink-0 text-sm font-bold tabular-nums ${ledger.ledger_status === "voided" ? "text-gray-400 line-through" : "text-gray-950"}`, formatCurrency(amount)),
    );
    const second = document.createElement("div");
    second.className = "flex min-w-0 items-center justify-between gap-2";
    second.append(
      textNode("span", "afd-pill", LEDGER_STATUS_LABELS[ledger.ledger_status] ?? (ledger.ledger_status || "Komisi")),
      textNode("span", "shrink-0 text-[11px] text-gray-500", formatDate(ledger.created_at)),
    );
    body.append(first, second);
    li.append(dot, body);
    list.append(li);
  });
  section.append(list);
  return section;
}

/* ---------- Kartu showroom ---------- */

export function AffiliateDashboardShowroom({ affiliate = null } = {}) {
  const showroom = affiliate?.showroom ?? null;
  const seller = affiliate?.seller ?? null;
  return ShowroomInfoCard({
    id: "afd_showroom",
    title: "Showroom Anda",
    showroom: showroom ?? { name: seller?.name ?? "" },
    ownerName: seller?.name || "-",
    phone: showroom?.phone_number || seller?.phone_number || "-",
  });
}

/* ---------- Utilitas ---------- */

function initials(name) {
  const parts = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (parts[0] ?? "M").slice(0, 2).toUpperCase();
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

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afd-hero { position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 1rem; border-radius: 1.5rem; padding: 1.1rem; color: #ffffff;
      background: radial-gradient(120% 90% at 100% 0%, rgba(255, 255, 255, 0.18), transparent 55%), linear-gradient(135deg, var(--pb-btn-primary-from, #1e81b0), var(--pb-btn-primary-to, #0a5f9e));
      box-shadow: 0 18px 36px -22px color-mix(in srgb, var(--pb-btn-primary-to, #0a5f9e) 85%, black); }
    .afd-hero::before { content: ""; position: absolute; right: -3rem; bottom: -4rem; z-index: -1; width: 11rem; height: 11rem; border-radius: 9999px; border: 22px solid rgba(255, 255, 255, 0.08); }
    .afd-hero::after { content: ""; position: absolute; left: 45%; top: -3.5rem; z-index: -1; width: 7rem; height: 7rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.07); }
    .afd-hero-top { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.75rem; }
    .afd-hero-avatar { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 1rem; background: rgba(255, 255, 255, 0.2); font-size: 1rem; font-weight: 800; letter-spacing: 0.02em; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28); }
    .afd-hero-eyebrow { font-size: 11px; font-weight: 600; color: rgba(255, 255, 255, 0.78); }
    .afd-hero-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 1.3rem; font-weight: 800; line-height: 1.2; letter-spacing: -0.01em; }
    .afd-hero-status { align-self: start; border-radius: 9999px; padding: 0.2rem 0.6rem; font-size: 11px; font-weight: 700; background: rgba(255, 255, 255, 0.2); }
    .afd-hero-status.is-on::before { content: ""; display: inline-block; width: 0.45rem; height: 0.45rem; margin-right: 0.35rem; border-radius: 9999px; background: #6ef0a8; box-shadow: 0 0 0 3px rgba(110, 240, 168, 0.25); vertical-align: 0.05rem; }
    .afd-hero-status.is-off { background: rgba(0, 0, 0, 0.18); }
    .afd-hero-link { display: grid; gap: 0.55rem; border-radius: 1.1rem; padding: 0.8rem; background: rgba(255, 255, 255, 0.14); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); backdrop-filter: blur(6px); }
    .afd-hero-link-label { font-size: 11px; font-weight: 700; color: rgba(255, 255, 255, 0.85); }
    .afd-hero-url { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.9rem; font-weight: 700; }
    .afd-hero-actions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.45rem; }
    .afd-hero-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-width: 0; border-radius: 0.8rem; padding: 0.55rem 0.5rem; font-size: 12px; font-weight: 700; color: #ffffff; background: rgba(255, 255, 255, 0.16); transition: background-color 150ms, transform 150ms; }
    .afd-hero-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.26); }
    .afd-hero-btn:active:not(:disabled) { transform: scale(0.97); }
    .afd-hero-btn.is-primary { color: var(--pb-btn-primary-to, #0a5f9e); background: #ffffff; }
    .afd-hero-btn.is-primary:hover:not(:disabled) { background: #f1f5f9; }
    .afd-hero-btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .afd-panel { border: 1px solid #e8ebf0; border-radius: 1.25rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -18px rgba(15, 23, 42, 0.25); }
    .afd-panel .gap-2\\.5 { gap: 0.625rem; }

    .afd-link-btn { display: inline-flex; flex-shrink: 0; align-items: center; gap: 0.15rem; border-radius: 9999px; padding: 0.3rem 0.6rem; font-size: 12px; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 10%, white); }
    .afd-timeline { display: grid; gap: 0; }
    .afd-timeline-item { position: relative; display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 0.7rem; padding: 0.6rem 0; }
    .afd-timeline-item + .afd-timeline-item { border-top: 1px solid #f1f3f6; }
    .afd-timeline-dot { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.7rem; color: var(--afd-tone); background: color-mix(in srgb, var(--afd-tone) 13%, white); }
    .afd-pill { border-radius: 9999px; padding: 0.1rem 0.5rem; font-size: 10.5px; font-weight: 700; color: var(--afd-tone); background: color-mix(in srgb, var(--afd-tone) 11%, white); }
    .afd-empty { display: grid; justify-items: center; gap: 0.35rem; border-radius: 1rem; background: #f8fafc; padding: 1.25rem 1rem; text-align: center; font-size: 0.85rem; }
    .afd-empty-icon { display: grid; place-items: center; width: 2.6rem; height: 2.6rem; margin-bottom: 0.25rem; border-radius: 9999px; color: var(--pb-btn-primary-to, #0a5f9e); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 12%, white); }


    @keyframes afdSectionIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    /* Grafik (.afd) punya animasi masuknya sendiri. */
    .afd-intro > :not(.afd) { animation: afdSectionIn 560ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; animation-delay: var(--afd-intro-delay, 0ms); }
    @media (prefers-reduced-motion: reduce) {
      .afd-intro > :not(.afd), .afd-hero-btn { animation: none !important; transition: none !important; }
    }
  `;
  document.head.append(style);
}
