import { formatCurrency } from "../../../utils/formatCurrency.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { getTransactionStatusMeta } from "../../../utils/transactionStatus.js";
import { COMPLETION_METHOD_LABELS } from "../../transactions/transactionFlow.js";
import { FlatCard, FlatRows, FlatStatusPill, flatNote } from "./buyerFlatPage.js";

/**
 * Ringkasan pembayaran di Detail Transaksi (gaya rata): judul + satu label
 * status, keterangan singkat, lalu baris nominal. Nomor transaksi ada di
 * blok judul halaman, jadi tidak diulang di sini.
 */
export function PaymentStatusSummary({ transaction } = {}) {
  const statusMeta = getTransactionStatusMeta(transaction?.transaction_status);

  const head = document.createElement("div");
  head.className = "byrf-card__head";
  const title = document.createElement("h2");
  title.className = "byrf-card__title";
  title.textContent = "Pembayaran";
  head.append(title, FlatStatusPill(statusMeta.label, statusMeta.variant));

  const bodyText = statusCopy(transaction?.transaction_status);
  const rows = [
    ["Tipe pembayaran", transaction?.payment_type === "dp" ? "DP" : "Full"],
    ["Harga mobil", formatCurrency(transaction?.car_price)],
    ["Nominal Booking", formatCurrency(primaryAmount(transaction))],
    ["Sisa pembayaran", transaction?.remaining_amount ? formatCurrency(transaction.remaining_amount) : "-"],
  ];
  // Pelunasan dicatat showroom: nominal dan caranya.
  if (transaction?.completion?.amount) {
    rows.push(["Pelunasan", `${formatCurrency(transaction.completion.amount)} (${COMPLETION_METHOD_LABELS[transaction.completion.method] ?? "-"})`]);
  }
  if (transaction?.transaction_status === "pending_payment") {
    rows.push(["Kadaluarsa", transaction?.expires_at ?? "-"]);
  }

  const section = FlatCard({
    id: "buyer_payment_detail_summary",
    children: [head, bodyText ? flatNote(bodyText) : null, FlatRows(rows)],
  });
  applyDesignHook(section, "buyer.payment.summary");
  return section;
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
    // Langkah alur ada di panel perjalanan di atas; di sini tanpa keterangan.
    dp_paid: "",
    paid: "",
    completed: "",
    expired: "Sesi pembayaran sudah kedaluwarsa. Buat transaksi baru atau hubungi operasional.",
    // Dibatalkan: tanpa keterangan (teks lama dihapus atas permintaan).
    cancelled: "",
    returned: "Transaksi diretur oleh showroom. Hubungi showroom untuk informasi lebih lanjut.",
  }[status] ?? "Status transaksi sedang diproses.";
}
