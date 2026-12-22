import { createIcon } from "../../../theme/iconRegistry.js";
import { AdminCard, AdminCardHead, AdminList, adminAction, adminActions, adminMain, adminPagerFor, adminPill, adminPills, formatCount } from "./adminUi.js";

const ROLE_LABEL = { admin: "Admin", seller: "Showroom", affiliate: "Marketing" };

export function AdminMasterSidebarList({
  loading = false,
  items = [],
  reorderItems = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  onEdit = null,
  onToggleVisible = null,
  onDelete = null,
  onReorder = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  const wrap = document.createElement("section");
  wrap.id = "admst_sidebar_operational_section";
  wrap.className = "adu-stack-section";

  wrap.append(reorderBoard({ items: reorderItems, onReorder }));

  wrap.append(AdminList({
    id: "admst_sidebar_table_section",
    title: "Daftar menu",
    count: `${formatCount(totalItems)} menu`,
    loading,
    rows: items,
    rowId: (item) => `admst_sidebar_row_${item.id}`,
    rowClassName: (item) => (item.is_visible && item.is_active ? "" : "is-muted"),
    template: "minmax(0, 1.6fr) 6rem minmax(0, 1fr) 4rem minmax(0, 1.4fr) 15rem",
    columns: [
      {
        label: "Menu",
        render: (item) => adminMain({
          lead: { icon: item.icon || "bars" },
          title: item.label,
          subtitle: item.route || "Menu induk",
          meta: [item.key],
        }),
      },
      { label: "Level user", render: (item) => adminPill(ROLE_LABEL[item.role] ?? item.role ?? "-", "info") },
      { label: "Induk", render: (item) => item.parent_key || "" },
      { label: "Urutan", render: (item) => String(item.order ?? 0) },
      {
        label: "Status",
        render: (item) => adminPills([
          adminPill(item.is_visible ? "Tampil" : "Disembunyikan", item.is_visible ? "success" : "neutral"),
          adminPill(item.is_active ? "Aktif" : "Nonaktif", item.is_active ? "info" : "neutral"),
          adminPill(item.is_parent ? "Induk" : "Submenu", "neutral"),
        ]),
      },
      {
        label: "Aksi",
        actions: true,
        render: (item) => adminActions([
          adminAction({ id: `admst_edit_sidebar_button_desktop_${item.id}`, label: "Edit", icon: "edit", variant: "netral", onClick: () => onEdit?.(item) }),
          adminAction({
            id: `admst_toggle_sidebar_button_desktop_${item.id}`,
            label: item.is_visible ? "Sembunyikan" : "Tampilkan",
            icon: item.is_visible ? "eyeSlash" : "eye",
            variant: item.is_visible ? "tidak" : "ya",
            onClick: () => onToggleVisible?.(item),
          }),
          adminAction({ id: `admst_delete_sidebar_button_desktop_${item.id}`, label: "Hapus", icon: "trash", variant: "tidak", iconOnly: true, onClick: () => onDelete?.(item) }),
        ]),
      },
    ],
    emptyTitle: "Menu sidebar belum tersedia",
    emptyText: "Tambahkan menu pertama atau jalankan seed Master Sidebar.",
    emptyIcon: "bars",
    pager: adminPagerFor("admst_sidebar", { page, perPage, totalItems, itemLabel: "menu", onPageChange, onPerPageChange }),
  }));

  return wrap;
}

function reorderBoard({ items = [], onReorder = null }) {
  const section = AdminCard({ id: "admst_sidebar_reorder_section", ds: "admin.master.sidebar.reorder" });
  let visible = false;

  const toggle = adminAction({ id: "admst_sidebar_reorder_toggle_button", label: "Tampilkan", icon: "sort", variant: "netral" });
  toggle.type = "button";
  section.append(AdminCardHead({
    title: "Urutan menu",
    subtitle: "Geser kartu menu untuk mengubah urutan level user yang sedang dipilih.",
    count: `${items.length} menu utama`,
    icon: "sort",
    tools: [toggle],
  }));

  const list = document.createElement("section");
  list.id = "admst_sidebar_reorder_list_section";
  list.className = "adu-reorder";
  list.hidden = true;
  toggle.addEventListener("click", () => {
    visible = !visible;
    list.hidden = !visible;
    toggle.lastChild.textContent = visible ? "Sembunyikan" : "Tampilkan";
  });

  if (!items.length) {
    const empty = document.createElement("p");
    empty.id = "admst_sidebar_reorder_empty_section";
    empty.className = "adu-reorder-empty";
    empty.textContent = "Pilih level user Admin, Showroom, atau Marketing untuk mengatur urutan menu.";
    list.append(empty);
    section.append(list);
    return section;
  }

  let dragId = "";
  items.forEach((item, index) => {
    const card = document.createElement("button");
    card.id = `admst_sidebar_reorder_item_button_${item.id}`;
    card.type = "button";
    card.draggable = true;
    card.dataset.itemId = item.id;
    card.className = "adu-reorder-item";
    const handle = document.createElement("span");
    handle.className = "adu-reorder-handle";
    handle.append(createIcon("bars"));
    const copy = document.createElement("span");
    copy.className = "adu-reorder-copy";
    const title = document.createElement("span");
    title.className = "adu-reorder-title";
    title.textContent = item.label;
    const route = document.createElement("span");
    route.className = "adu-reorder-route";
    route.textContent = item.route || item.key;
    copy.append(title, route);
    const order = document.createElement("span");
    order.className = "adu-pill";
    order.textContent = `#${index + 1}`;
    card.append(handle, copy, order);

    card.addEventListener("dragstart", (event) => {
      dragId = item.id;
      card.classList.add("is-dragging");
      event.dataTransfer?.setData("text/plain", item.id);
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
      }
    });
    card.addEventListener("dragend", () => {
      dragId = "";
      card.classList.remove("is-dragging");
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      card.classList.add("is-over");
    });
    card.addEventListener("dragleave", () => {
      card.classList.remove("is-over");
    });
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("is-over");
      const sourceId = event.dataTransfer?.getData("text/plain") || dragId;
      const targetId = item.id;
      if (!sourceId || sourceId === targetId) {
        return;
      }
      onReorder?.(moveId(items.map((entry) => entry.id), sourceId, targetId));
    });
    list.append(card);
  });

  section.append(list);
  return section;
}

function moveId(ids, sourceId, targetId) {
  const next = ids.filter((id) => id !== sourceId);
  const targetIndex = next.indexOf(targetId);
  next.splice(targetIndex < 0 ? next.length : targetIndex, 0, sourceId);
  return next;
}
