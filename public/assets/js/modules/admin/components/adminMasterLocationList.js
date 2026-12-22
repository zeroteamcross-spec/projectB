import { AdminList, adminCrudActions, adminMain, adminPagerFor, adminStatusPill, formatCount } from "./adminUi.js";

export function AdminMasterLocationList({
  loading = false,
  cities = [],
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
    id: "admstloc_location_table_section",
    title: "Daftar kota",
    count: `${formatCount(totalItems)} kota`,
    loading,
    rows: cities,
    rowId: (city) => `admstloc_city_row_${city.id}`,
    rowClassName: (city) => (city.status === "active" ? "" : "is-muted"),
    template: "minmax(0, 1.6fr) minmax(0, 1fr) 7rem 14.5rem",
    columns: [
      {
        label: "Kota",
        render: (city) => adminMain({ lead: { icon: "location" }, title: cityLabel(city.name), subtitle: cityLabel(city.slug) }),
      },
      { label: "Provinsi", render: (city) => city.province_name || "" },
      { label: "Status", render: (city) => adminStatusPill(city.status) },
      {
        label: "Aksi",
        actions: true,
        render: (city) => adminCrudActions({
          idPrefix: "admstloc",
          noun: "city",
          id: city.id,
          active: city.status === "active",
          onEdit: () => onEdit?.(city),
          onToggle: () => onToggleStatus?.(city),
          onDelete: () => onDelete?.(city),
        }),
      },
    ],
    emptyTitle: "Kota belum tersedia",
    emptyText: "Tambahkan kota pertama beserta provinsinya.",
    emptyIcon: "location",
    pager: adminPagerFor("admstloc", { page, perPage, totalItems, itemLabel: "kota", onPageChange, onPerPageChange }),
  });
}

function cityLabel(value) {
  return String(value ?? "").trim().replace(/^kabupaten(?:\s+|-)+/i, "");
}
