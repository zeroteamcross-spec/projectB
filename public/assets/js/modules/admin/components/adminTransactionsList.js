import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { adminTransactionMonitoringService } from "../services/adminTransactionMonitoringService.js";
import { AdminList, adminAction, adminActions, adminMain, adminPagerFor, adminPill, adminPills, adminStack, formatCount } from "./adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

export function AdminTransactionsList({
  loading = false,
  transactions = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  selectedTransactionId = "",
  onSelect = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  return AdminList({
    id: "adtr_transactions_table_section",
    title: "Daftar transaksi",
    count: `${formatCount(totalItems)} transaksi`,
    loading,
    rows: transactions,
    rowId: (transaction) => `adtr_transaction_row_${transaction.id}`,
    rowClassName: (transaction) => (Number(selectedTransactionId) === Number(transaction.id) ? "is-selected" : ""),
    template: "minmax(0, 1.5fr) minmax(0, 1.3fr) minmax(0, 1.3fr) 9.5rem minmax(0, 1fr) 6.5rem",
    columns: [
      {
        label: "Transaksi",
        render: (transaction) => adminMain({
          lead: { icon: "transaction" },
          title: transaction.transaction_code || `TRX #${transaction.id ?? "-"}`,
          subtitle: carLabel(transaction),
        }),
      },
      {
        label: "Buyer / Showroom",
        render: (transaction) => adminStack(
          transaction.buyer?.name || "Buyer terdaftar",
          [transaction.seller?.name, transaction.showroom?.name].filter(Boolean).join(" · ") || "Showroom terdaftar",
        ),
      },
      {
        label: "Pembayaran",
        render: (transaction) => {
          const financials = adminTransactionMonitoringService.financials(transaction);
          const stack = adminStack(formatCurrency(financials.total), `${financials.dueNowLabel}: ${formatCurrency(financials.dueNow)}`, { strong: true });
          const rest = document.createElement("span");
          rest.className = "adu-stack-sub";
          rest.textContent = `Sisa ${formatCurrency(financials.remaining)}`;
          stack.append(rest);
          return stack;
        },
      },
      {
        label: "Status",
        render: (transaction) => {
          const meta = adminTransactionMonitoringService.statusMeta(transaction.transaction_status);
          return adminPills([
            adminPill(meta.label, TONE[meta.variant] ?? "neutral"),
            adminPill(adminTransactionMonitoringService.paymentTypeLabel(transaction.payment_type), "neutral"),
          ]);
        },
      },
      {
        label: "Waktu",
        render: (transaction) => adminStack(
          formatDate(transaction.created_at),
          transaction.paid_at ? `Dibayar ${formatDate(transaction.paid_at)}` : `Batas bayar ${formatDate(transaction.expires_at)}`,
        ),
      },
      {
        label: "Aksi",
        actions: true,
        render: (transaction) => adminActions([
          adminAction({
            id: `adtr_detail_button_desktop_${transaction.id}`,
            label: Number(selectedTransactionId) === Number(transaction.id) ? "Detail aktif" : "Detail",
            icon: "eye",
            variant: "netral",
            onClick: () => onSelect?.(transaction),
          }),
        ]),
      },
    ],
    emptyTitle: "Transaksi belum tersedia",
    emptyText: "Transaksi muncul setelah ada aktivitas buyer dan showroom, atau saat filter cocok.",
    emptyIcon: "transaction",
    pager: adminPagerFor("adtr", { page, perPage, totalItems, itemLabel: "transaksi", onPageChange, onPerPageChange }),
  });
}

function carLabel(transaction) {
  return [transaction?.car?.brand_name, transaction?.car?.model_name].filter(Boolean).join(" ") || `Mobil #${transaction?.car_id ?? "-"}`;
}
