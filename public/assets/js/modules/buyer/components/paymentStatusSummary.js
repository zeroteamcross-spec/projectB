import { Badge } from "../../../ui/primitives/badge.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { getTransactionStatusMeta } from "../../../utils/transactionStatus.js";

export function PaymentStatusSummary({ transaction } = {}) {
  const section = document.createElement("section");
  section.id = "buyer_payment_detail_summary";
  section.className = `grid gap-5 rounded-3xl border bg-white/95 p-5 shadow-card backdrop-blur ${statusBorder(transaction?.transaction_status)}`;
  applyDesignHook(section, "buyer.payment.summary");

  const header = document.createElement("div");
  header.className = "grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start";

  const copy = document.createElement("div");
  copy.className = "grid gap-2";
  const eyebrow = document.createElement("p");
  eyebrow.className = `text-[10px] font-semibold uppercase tracking-[0.16em] ${statusText(transaction?.transaction_status)}`;
  eyebrow.textContent = nextStepTitle(transaction?.transaction_status);
  const title = document.createElement("h1");
  title.className = "break-words text-xl font-bold tracking-normal text-gray-950 sm:text-2xl";
  title.textContent = transaction?.transaction_code ?? `Transaksi #${transaction?.id ?? "-"}`;
  copy.append(eyebrow, title);
  const bodyText = statusCopy(transaction?.transaction_status);
  if (bodyText) {
    const body = document.createElement("p");
    body.className = "text-xs leading-6 text-gray-600";
    body.textContent = bodyText;
    copy.append(body);
  }

  const statusMeta = getTransactionStatusMeta(transaction?.transaction_status);
  const badge = Badge({ label: statusMeta.label, variant: statusMeta.variant });
  badge.classList.add("justify-self-start", "px-3", "py-2", "text-xs", "sm:justify-self-end");
  header.append(copy, badge);

  const grid = document.createElement("div");
  grid.className = `grid gap-2 ${tw.surface.insetGrid} sm:grid-cols-2`;
  grid.append(
    row("Tipe pembayaran", transaction?.payment_type === "dp" ? "DP" : "Full"),
    row("Harga mobil", formatCurrency(transaction?.car_price)),
    row("Nominal Booking", formatCurrency(primaryAmount(transaction))),
    row("DP", transaction?.dp_amount ? formatCurrency(transaction.dp_amount) : "-"),
    row("Sisa pembayaran", transaction?.remaining_amount ? formatCurrency(transaction.remaining_amount) : "-")
  );
  if (transaction?.transaction_status === "pending_payment") {
    grid.append(row("Kadaluarsa", transaction?.expires_at ?? "-"));
  }

  section.append(header, grid);
  return section;
}

function row(label, value) {
  const node = document.createElement("div");
  node.className = "flex flex-col gap-1 rounded-2xl bg-white/90 px-3 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3";
  const caption = document.createElement("span");
  caption.className = "break-words text-gray-500";
  caption.textContent = label;
  const content = document.createElement("span");
  content.className = "break-words text-left font-semibold text-gray-900 sm:text-right";
  content.textContent = value;
  node.append(caption, content);
  return node;
}

function primaryAmount(transaction) {
  if (!transaction) {
    return 0;
  }
  return transaction.payment_type === "dp" ? transaction.dp_amount ?? 0 : transaction.car_price ?? 0;
}

function statusCopy(status) {
  return {
    pending_payment: "Pembayaran belum selesai. Ikuti instruksi pembayaran di atas; status diperiksa otomatis setelah Anda membayar.",
    dp_paid: "Pembayaran sudah diterima dan transaksi ini dianggap selesai.",
    paid: "Pembayaran sudah diterima dan transaksi ini dianggap selesai.",
    expired: "Sesi pembayaran sudah kedaluwarsa. Buat transaksi baru atau hubungi operasional.",
    // Dibatalkan: tanpa keterangan (teks lama dihapus atas permintaan).
    cancelled: "",
    returned: "Transaksi diretur oleh showroom. Hubungi showroom untuk informasi lebih lanjut.",
  }[status] ?? "Status transaksi sedang diproses.";
}

function nextStepTitle(status) {
  return {
    pending_payment: "Menunggu pembayaran",
    dp_paid: "Lunas",
    paid: "Lunas",
    expired: "Sesi kedaluwarsa",
    cancelled: "Transaksi batal",
    returned: "Transaksi diretur",
  }[status] ?? "Status pembayaran";
}

function statusBorder(status) {
  return {
    pending_payment: "border-[color-mix(in_srgb,var(--pb-warning)_26%,white)] bg-gradient-to-br from-white to-[color-mix(in_srgb,var(--pb-warning)_8%,white)]",
    dp_paid: "border-[color-mix(in_srgb,var(--pb-brand-primary)_26%,white)] bg-gradient-to-br from-white to-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)]",
    paid: "border-[color-mix(in_srgb,var(--pb-success)_26%,white)] bg-gradient-to-br from-white to-[color-mix(in_srgb,var(--pb-success)_8%,white)]",
    expired: "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-gradient-to-br from-white to-[color-mix(in_srgb,var(--pb-danger)_8%,white)]",
    cancelled: "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-gradient-to-br from-white to-[color-mix(in_srgb,var(--pb-danger)_8%,white)]",
  }[status] ?? "border-gray-200";
}

function statusText(status) {
  return {
    pending_payment: "text-[color-mix(in_srgb,var(--pb-warning)_84%,black)]",
    dp_paid: "text-[color-mix(in_srgb,var(--pb-brand-primary)_84%,black)]",
    paid: "text-[color-mix(in_srgb,var(--pb-success)_84%,black)]",
    expired: "text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
    cancelled: "text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
  }[status] ?? tw.brand.mark;
}
