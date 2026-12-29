import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { notificationService } from "../services/notificationService.js";
import { NotificationIcon } from "./notificationIcon.js";
import { navigateToLink } from "../utils/navigateToLink.js";
import { notificationRelativeTime } from "../utils/notificationTime.js";

export function NotificationsPageList({
  items = [],
  markingIds = {},
  onNavigate = null,
  onChange = null,
  variant = "default",
} = {}) {
  const list = document.createElement("section");
  list.className = variant === "buyer"
    ? "grid min-w-0 content-start gap-3"
    : "grid min-w-0 content-start overflow-hidden rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] shadow-[var(--pb-shadow-card)]";

  items.forEach((item) => {
    list.append(NotificationPageItem({ item, marking: Boolean(markingIds[item.id]), onNavigate, onChange, variant }));
  });

  return list;
}

function NotificationPageItem({ item, marking = false, onNavigate = null, onChange = null, variant = "default" } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = itemClassName({ read: item.isRead, variant });
  button.disabled = marking;
  button.id = `ntf_page_item_${safeId(item.id)}`;

  const dot = document.createElement("span");
  dot.className = item.isRead
    ? "mt-1.5 h-2 w-2 rounded-full bg-[var(--pb-danger)] opacity-0"
    : "mt-1.5 h-2 w-2 rounded-full bg-[var(--pb-danger)]";
  dot.setAttribute("aria-hidden", "true");

  const content = document.createElement("section");
  content.className = variant === "buyer" ? "grid min-w-0 gap-1" : "grid min-w-0 gap-2";

  const titleRow = document.createElement("section");
  titleRow.className = "flex min-w-0 flex-wrap items-center gap-2";
  const title = document.createElement("h2");
  const isBuyer = variant === "buyer";
  title.className = isBuyer
    ? `min-w-0 break-words text-[13.5px] leading-tight tracking-normal text-[#111111] ${item.isRead ? "font-bold" : "font-extrabold"}`
    : "min-w-0 break-words text-sm font-black leading-tight tracking-normal text-[var(--pb-text)]";
  title.textContent = item.title || "Notifikasi";
  // Pembeli (gaya rata): titik merah sudah menandai belum dibaca, jadi label
  // "Belum dibaca"/"Dibaca" tidak diulang.
  titleRow.append(...(isBuyer ? [title] : [title, statusBadge(item.isRead)]));

  const body = document.createElement("p");
  body.className = isBuyer
    ? "break-words text-xs leading-5 text-[#6b6b6b]"
    : "break-words text-xs font-semibold leading-6 text-[var(--pb-text-muted)]";
  body.textContent = item.body || "Aktivitas baru tersedia.";

  const meta = document.createElement("section");
  meta.className = isBuyer
    ? "flex min-w-0 flex-wrap items-center gap-2 text-[10px] text-[#8a8a8a]"
    : "flex min-w-0 flex-wrap items-center gap-2 text-[10px] font-bold text-[var(--pb-text-muted)]";
  meta.append(textNode("span", relativeTime(item.createdAt)), typeBadge(item, isBuyer));

  content.append(titleRow, body, meta);

  const action = document.createElement("span");
  action.className = variant === "buyer"
    ? "inline-flex h-8 w-6 shrink-0 items-center justify-center self-center text-[#b3b3b3]"
    : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--pb-text-muted)]";
  action.append(createIcon(item.linkUrl ? "chevronRight" : "bell", { className: "block h-4 w-4 leading-none" }));

  button.append(dot, NotificationIcon({ item }), content, action);
  button.addEventListener("click", async () => {
    try {
      if (!item.isRead) {
        await notificationService.markRead(item.id);
        onChange?.();
      }

      if (item.linkUrl) {
        navigateToLink(item.linkUrl, onNavigate);
      }
    } catch (error) {
      showToast(error.message || "Gagal menandai notifikasi.", { type: "error" });
    }
  });

  return button;
}

function itemClassName({ read, variant }) {
  if (variant === "buyer") {
    // Kartu putih rata seperti Riwayat; yang belum dibaca ditandai titik.
    return "grid min-w-0 grid-cols-[8px_34px_minmax(0,1fr)_auto] items-start gap-2.5 rounded-[9px] border-0 bg-white py-3 pl-2.5 pr-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)]";
  }

  return "grid min-h-[104px] min-w-0 grid-cols-[12px_54px_minmax(0,1fr)_auto] items-center gap-4 border-b border-[var(--pb-border)] bg-transparent px-4 py-4 text-left transition last:border-b-0 hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--pb-form-focus)] sm:grid-cols-[12px_58px_minmax(0,1fr)_auto] sm:px-5";
}

function statusBadge(read) {
  const badge = document.createElement("span");
  badge.className = read
    ? "inline-flex rounded-full bg-[var(--pb-badge-neutral-bg)] px-2.5 py-1 text-[10px] font-black text-[var(--pb-text-strong)]"
    : "inline-flex rounded-full bg-[color-mix(in_srgb,var(--pb-danger)_12%,white)] px-2.5 py-1 text-[10px] font-black text-[var(--pb-danger)]";
  badge.textContent = read ? "Dibaca" : "Belum dibaca";
  return badge;
}

const TYPE_LABELS = {
  transaction_paid: "Pembayaran",
  transaction_new: "Transaksi",
  transaction_processing: "Transaksi",
  transaction_completed: "Transaksi",
  transaction_returned: "Transaksi",
  message_new: "Pesan",
  offer: "Penawaran",
  listing_approved: "Iklan mobil",
  listing_rejected: "Iklan mobil",
  inspection_needed: "Inspeksi",
  commission_accrued: "Komisi",
  settlement_paid: "Pencairan komisi",
  security_alert: "Keamanan",
  system_message: "Info",
  manual_transfer_submitted: "Transfer manual",
  manual_transfer_rejected: "Transfer manual",
  subscription_proof_submitted: "Langganan",
  subscription_payment_confirmed: "Langganan",
  subscription_payment_rejected: "Langganan",
  subscription_suspended: "Langganan",
  custom_domain_verified: "Domain",
  addon_proof_submitted: "Add-on",
  addon_payment_confirmed: "Add-on",
  addon_payment_rejected: "Add-on",
  subscription_limit_reduced: "Langganan",
  affiliate_application_new: "Pendaftar Marketing",
  dealer_visit_scheduled: "Visit Dealer",
  dealer_visit_visited: "Visit Dealer",
};

function typeBadge(item, flat = false) {
  const badge = document.createElement("span");
  badge.className = flat
    ? "inline-flex rounded-full bg-[#eceff1] px-2 py-0.5 text-[10px] font-semibold text-[#475569]"
    : "inline-flex rounded-full border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[var(--pb-text-strong)]";
  const type = String(item.type ?? "system_message");
  badge.textContent = TYPE_LABELS[type] ?? type.replace(/_/g, " ");
  return badge;
}


// Sama dengan daftar lonceng: "25 menit lalu", "20 jam lalu", "3 hari lalu", "2 Des".
function relativeTime(value) {
  return notificationRelativeTime(value) || "Waktu tidak tersedia";
}

function textNode(tagName, text) {
  const node = document.createElement(tagName);
  node.textContent = text ?? "";
  return node;
}

function safeId(value) {
  return String(value ?? "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "unknown";
}
