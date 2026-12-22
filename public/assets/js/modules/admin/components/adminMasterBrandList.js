import { AdminList, adminCrudActions, adminMain, adminPagerFor, adminStatusPill, formatCount } from "./adminUi.js";

export function AdminMasterBrandList({
  loading = false,
  brands = [],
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
    id: "admst_brand_table_section",
    title: "Daftar brand",
    count: `${formatCount(totalItems)} brand`,
    loading,
    rows: brands,
    rowId: (brand) => `admst_brand_row_${brand.id}`,
    rowClassName: (brand) => (brand.status === "active" ? "" : "is-muted"),
    template: "minmax(0, 1.2fr) 6rem 6rem minmax(0, 2fr) 14.5rem",
    columns: [
      {
        label: "Brand",
        render: (brand) => adminMain({ lead: { icon: "car" }, title: brand.name, subtitle: brand.slug || "" }),
      },
      { label: "Model", render: (brand) => `${formatCount(brand.models?.length ?? 0)} model` },
      { label: "Status", render: (brand) => adminStatusPill(brand.status) },
      { label: "Keterangan", render: (brand) => brand.description || "", className: "is-soft" },
      {
        label: "Aksi",
        actions: true,
        render: (brand) => adminCrudActions({
          idPrefix: "admst",
          noun: "brand",
          id: brand.id,
          active: brand.status === "active",
          onEdit: () => onEdit?.(brand),
          onToggle: () => onToggleStatus?.(brand),
          onDelete: () => onDelete?.(brand),
        }),
      },
    ],
    emptyTitle: "Brand belum tersedia",
    emptyText: "Tambahkan brand pertama agar katalog mobil punya referensi merek dan model.",
    emptyIcon: "car",
    pager: adminPagerFor("admst", { page, perPage, totalItems, itemLabel: "brand", onPageChange, onPerPageChange }),
  });
}
