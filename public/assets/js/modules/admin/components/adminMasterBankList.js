import { AdminList, adminCrudActions, adminMain, adminPagerFor, adminStatusPill, formatCount } from "./adminUi.js";

export function AdminMasterBankList({
  loading = false,
  banks = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  onEdit = null,
  onToggleStatus = null,
  onDelete = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  return AdminList({
    id: "admstbk_bank_table_section",
    title: "Daftar bank",
    count: `${formatCount(totalItems)} bank`,
    loading,
    rows: banks,
    rowId: (bank) => `admstbk_bank_row_${bank.id}`,
    rowClassName: (bank) => (bank.status === "active" ? "" : "is-muted"),
    template: "minmax(0, 2fr) 7rem 7rem 14.5rem",
    columns: [
      {
        label: "Bank",
        render: (bank) => adminMain({
          lead: bank.icon_path ? { image: bank.icon_path, alt: `Logo ${bank.bank_name || "bank"}` } : { icon: "bank" },
          title: bank.bank_name,
          subtitle: bank.slug || "",
        }),
      },
      { label: "Kode", render: (bank) => bank.bank_code || "" },
      { label: "Status", render: (bank) => adminStatusPill(bank.status) },
      {
        label: "Aksi",
        actions: true,
        render: (bank) => adminCrudActions({
          idPrefix: "admstbk",
          noun: "bank",
          id: bank.id,
          active: bank.status === "active",
          onEdit: () => onEdit?.(bank),
          onToggle: () => onToggleStatus?.(bank),
          onDelete: () => onDelete?.(bank),
        }),
      },
    ],
    emptyTitle: "Bank belum tersedia",
    emptyText: "Tambahkan bank pertama beserta kode dan logonya.",
    emptyIcon: "bank",
    pager: adminPagerFor("admstbk", { page, perPage, totalItems, itemLabel: "bank", onPageChange, onPerPageChange }),
  });
}
