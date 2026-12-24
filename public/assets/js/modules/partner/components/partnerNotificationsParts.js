import { createIcon } from "../../../theme/iconRegistry.js";
import { text } from "./partnerAccountLayout.js";
import { ensurePartnerHomeStyle, formatCount } from "./partnerHomeCharts.js";
import { heroCard } from "./partnerPageParts.js";

/*
 * Halaman Notifikasi Mitra (/mitra/notifikasi) memakai daftar yang sama
 * dengan Marketing (affiliateNotificationsView.js). Di sini: kartu biru
 * ringkasan di atasnya, dan gaya khusus yang hanya berlaku di dalam
 * #partner_notifications_page (ikon bergradasi, panel bernuansa Mitra),
 * supaya halaman Marketing tidak berubah.
 */

const STYLE_ID = "pmn-style";

export function ensurePartnerNotificationsStyle() {
  ensurePartnerHomeStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
#partner_notifications_page .afn-tabs { background: #efe7dc; }
#partner_notifications_page .afn-tab { color: var(--pb-text-muted, #6f665e); font-weight: 800; }
#partner_notifications_page .afn-tab.is-active { color: var(--pb-text-strong, #2f2a26); }
#partner_notifications_page .afl-panel { border-color: var(--pb-border, #e7dccd); border-radius: 1.5rem; box-shadow: 0 12px 32px rgba(47,42,38,.08); }
#partner_notifications_page .afl-item { grid-template-columns: 2.5rem minmax(0, 1fr); }
#partner_notifications_page .afl-item-icon { width: 2.5rem; height: 2.5rem; border-radius: .85rem; color: #fff;
  background: linear-gradient(135deg, color-mix(in srgb, var(--afl-tone) 58%, white), var(--afl-tone));
  box-shadow: 0 8px 16px -9px var(--afl-tone), inset 0 1px 0 rgba(255,255,255,.28); }
#partner_notifications_page .afn-item.is-unread { background: linear-gradient(90deg, color-mix(in srgb, var(--afl-tone) 8%, white), rgba(255,255,255,0) 75%); }
#partner_notifications_page .afn-item:hover:not(:disabled) { background: var(--pb-surface-muted, #faf4ed); }
#partner_notifications_page .afn-row + .afn-row { border-top-color: #f1ebe3; }
#partner_notifications_page .afl-month-title { color: var(--pb-text-muted, #6f665e); }
#partner_notifications_page .afl-month-title::after { background: #efe7dc; }
#partner_notifications_page .afl-empty-icon { color: #fff; background: linear-gradient(135deg, #43a3e8, #17698f); box-shadow: 0 10px 20px -10px rgba(23,105,143,.6); }
#partner_notifications_page .afn-mark-all { color: var(--pb-brand-secondary, #17698f); }
.pmn-intro { animation: pmh-rise .4s cubic-bezier(.2,.8,.2,1) backwards; }
@media (prefers-reduced-motion: reduce) { .pmn-intro { animation: none !important; } }
`;
  document.head.append(style);
}

/** Kartu biru di atas daftar: jumlah notifikasi belum dibaca. */
export function partnerNotificationsSummary({ unreadCount = 0, animate = false } = {}) {
  const card = heroCard("partner_notifications_summary");
  card.classList.remove("pmh-rise", "gap-4");
  card.classList.add("gap-3");
  if (animate) {
    card.classList.add("pmn-intro");
  }
  const row = document.createElement("div");
  row.className = "flex min-w-0 items-center gap-3.5";
  const bell = document.createElement("span");
  bell.className = "relative grid h-12 w-12 shrink-0 place-items-center rounded-[1rem] bg-white/15 ring-1 ring-white/25";
  bell.setAttribute("aria-hidden", "true");
  bell.append(createIcon("bell", { className: "h-5 w-5 text-white" }));
  if (unreadCount > 0) {
    const dot = document.createElement("span");
    dot.className = "absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-[#ff5a5a] ring-2 ring-[#145a7c]";
    bell.append(dot);
  }
  const words = document.createElement("div");
  words.className = "grid min-w-0 flex-1 gap-0.5";
  const title = text("strong", "truncate text-base font-black text-white", unreadCount > 0 ? `${formatCount(unreadCount)} belum dibaca` : "Semua sudah dibaca");
  title.id = "partner_notifications_summary_title";
  words.append(title, text("span", "truncate text-xs font-semibold text-white/70", "Showroom baru, komisi, dan transfer"));
  row.append(bell, words);
  card.append(row);
  return card;
}
