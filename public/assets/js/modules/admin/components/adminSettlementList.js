import { formatDate } from "../../../utils/formatDate.js";
import { adminSettlementService } from "../services/adminSettlementService.js";
import { AdminList, adminAction, adminActions, adminPagerFor, adminPill, adminStack, formatCount } from "./adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

export function AdminSettlementList({
  loading = false,
  settlements = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  isUpdatingId = null,
  onView = null,
  onMarkSettled = null,
  onCancel = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  return AdminList({
    id: "adst_settlements_table_section",
    title: "Batch settlement",
    count: `${formatCount(totalItems)} batch`,
    loading,
    rows: settlements,
    rowId: (settlement) => `adst_settlement_row_${settlement.id}`,
    rowClassName: (settlement) => (settlement.status === "cancelled" ? "is-muted" : ""),
    template: `6.5rem minmax(0, 1.2fr) minmax(0, 1.5fr) 8.5rem minmax(0, 1fr) ${settlements.some((settlement) => settlement.status === "pending") ? "13rem" : "6.5rem"}`,
    columns: [
      {
        label: "Batch",
        render: (settlement) => adminStack(`Batch #${settlement.id}`, `${formatCount(settlement.ledger_count ?? 0)} ledger`, { strong: true }),
      },
      { label: "Marketing", render: (settlement) => adminStack(settlement.affiliateLabel || "-", settlement.affiliate?.referral_code || "") },
      { label: "Nominal", render: (settlement) => adminStack(settlement.requestedAmountLabel, settlement.notes || "Tidak ada catatan", { strong: true }) },
      {
        label: "Status",
        render: (settlement) => {
          const meta = adminSettlementService.statusMeta(settlement.status);
          return adminPill(meta.label, TONE[meta.variant] ?? "neutral");
        },
      },
      {
        label: "Waktu",
        render: (settlement) => adminStack(
          formatDate(settlement.requested_at),
          settlement.settled_at
            ? `Dibayar ${formatDate(settlement.settled_at)}`
            : settlement.cancelled_at
              ? `Dibatalkan ${formatDate(settlement.cancelled_at)}`
              : "Menunggu finalisasi",
        ),
      },
      {
        label: "Aksi",
        actions: true,
        render: (settlement) => actionGroup({ settlement, isUpdatingId, onView, onMarkSettled, onCancel }),
      },
    ],
    emptyTitle: "Batch settlement belum tersedia",
    emptyText: "Batch settlement marketing muncul di sini setelah dicatat admin, atau saat filter cocok.",
    emptyIcon: "commission",
    pager: adminPagerFor("adst", { page, perPage, totalItems, itemLabel: "batch", onPageChange, onPerPageChange }),
  });
}

function actionGroup({ settlement, isUpdatingId, onView, onMarkSettled, onCancel }) {
  const detail = adminAction({
    id: `adst_detail_button_desktop_${settlement.id}`,
    label: "Detail",
    icon: "eye",
    variant: "netral",
    onClick: () => onView?.(settlement),
  });

  if (settlement.status !== "pending") {
    return adminActions([detail]);
  }

  const isBusy = Number(isUpdatingId) === Number(settlement.id);
  return adminActions([
    detail,
    adminAction({
      id: `adst_mark_settled_button_desktop_${settlement.id}`,
      label: isBusy ? "Memproses..." : "Tandai dibayar",
      icon: "circleCheck",
      variant: "ya",
      disabled: isBusy,
      onClick: () => onMarkSettled?.(settlement),
    }),
    adminAction({
      id: `adst_cancel_button_desktop_${settlement.id}`,
      label: isBusy ? "Memproses..." : "Batalkan",
      icon: "circleXmark",
      variant: "tidak",
      disabled: isBusy,
      onClick: () => onCancel?.(settlement),
    }),
  ]);
}
