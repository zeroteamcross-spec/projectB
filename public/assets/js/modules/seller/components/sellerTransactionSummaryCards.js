import { formatCurrency } from "../../../utils/formatCurrency.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";
import { ShowroomSectionCard } from "./sellerShowroomView.js";

const ITEMS = [
  { key: "total", label: "Total transaksi", id: "slrtx_summary_total" },
  { key: "pending", label: "Menunggu pembayaran", id: "slrtx_summary_pending" },
  { key: "paid", label: "Pembayaran lunas", id: "slrtx_summary_paid" },
  { key: "totalValue", label: "Total nilai transaksi", id: "slrtx_summary_value" },
];

/**
 * Kartu "Ringkasan" di halaman daftar Transaksi seller. Angkanya dihitung
 * dari transaksi yang sudah dimuat halaman (sama seperti sebelumnya), bukan
 * dari saringan daftar.
 */
export function SellerTransactionSummaryCards({ transactions = [], total = 0 } = {}) {
  const summary = {
    ...sellerTransactionService.summarize(transactions),
    totalValue: transactions.reduce((total, transaction) => total + sellerTransactionService.financials(transaction).total, 0),
  };

  const { card, body } = ShowroomSectionCard({
    id: "slrtx_summary_section",
    icon: "chart",
    title: "Ringkasan",
    // total = meta.total dari server. Kalau yang termuat belum semuanya
    // (misalnya baru data singkat dari Dashboard), katakan apa adanya.
    note: !transactions.length
      ? "Belum ada transaksi untuk dihitung."
      : total > transactions.length
        ? `Dihitung dari ${transactions.length} transaksi terbaru.`
        : `Dihitung dari semua ${transactions.length} transaksi.`,
  });

  const list = document.createElement("dl");
  list.id = "slrtx_summary_list";
  list.className = "slrtx-stats";

  ITEMS.forEach((item) => {
    const stat = document.createElement("div");
    stat.id = item.id;
    stat.className = "slrtx-stat";

    const value = item.key === "totalValue"
      ? formatCurrency(summary.totalValue ?? 0)
      : String(summary[item.key] ?? 0);

    stat.append(textNode("dt", "slrtx-stat-label", item.label), textNode("dd", "slrtx-stat-value", value));
    const help = summaryHelper(item.key, summary);
    if (help) {
      stat.append(textNode("dd", "slrtx-stat-help", help));
    }
    list.append(stat);
  });

  body.append(list);
  return card;
}

function summaryHelper(key, summary) {
  if (key === "paid") {
    return `${summary.dpPaid ?? 0} transaksi DP sudah mengunci mobil`;
  }
  if (key === "pending") {
    return `${summary.attention ?? 0} dibatalkan atau kadaluarsa`;
  }
  if (key === "totalValue") {
    return "Jumlah harga mobil, apa pun statusnya";
  }
  return "";
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
