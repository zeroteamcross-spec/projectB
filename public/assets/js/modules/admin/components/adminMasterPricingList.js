import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { DataTablePagination } from "../../../ui/composites/dataTable.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { AdminMasterPricingCard } from "./adminMasterPricingCard.js";

/**
 * Daftar paket Master Harga sebagai kisi kartu, bukan tabel: paket jarang
 * lebih dari belasan, dan kartu memperlihatkan paket seperti yang dilihat
 * showroom. Pencarian/status (`toolbar`) duduk di kepala daftar. Navigasi
 * halaman baru muncul kalau paketnya memang lebih dari satu halaman.
 */
export function AdminMasterPricingList({
  loading = false,
  plans = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  totalPlans = totalItems,
  toolbar = null,
  onEdit = null,
  onToggleStatus = null,
  onDelete = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  const section = document.createElement("section");
  section.id = "admstpr_pricing_table_section";
  section.className = "grid min-w-0 gap-5 rounded-[1.75rem] border border-[var(--pb-card-border)] bg-white/86 p-3 shadow-[0_22px_70px_rgba(15,23,42,0.09)] backdrop-blur-xl sm:p-5";

  const head = document.createElement("header");
  head.className = "flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between";
  const title = document.createElement("div");
  title.className = "flex min-w-0 items-center gap-3";
  const icon = document.createElement("span");
  icon.className = "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#1e81b0] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)]";
  icon.append(createIcon("tags", { className: "h-4 w-4" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("h2", "text-base font-black text-gray-950", "Daftar paket"),
    textNode("p", "text-xs text-gray-500", loading
      ? "Memuat paket..."
      : totalItems === totalPlans
      ? `${totalPlans} paket`
      : `${totalItems} dari ${totalPlans} paket cocok dengan pencarian`),
  );
  title.append(icon, copy);
  head.append(title);
  if (toolbar) {
    head.append(toolbar);
  }
  section.append(head);

  const grid = document.createElement("div");
  grid.id = "admstpr_plan_cards_section";
  grid.className = "grid gap-4 md:grid-cols-2 2xl:grid-cols-3";

  if (loading) {
    for (let index = 0; index < 3; index += 1) {
      grid.append(Skeleton({ lines: 6 }));
    }
    section.append(grid);
    return section;
  }

  if (!plans.length) {
    section.append(EmptyState(totalPlans
      ? { title: "Tidak ada paket yang cocok", description: "Ubah kata pencarian atau status untuk melihat paket lain." }
      : { title: "Paket harga belum tersedia", description: "Tambahkan paket pertama supaya showroom bisa memilihnya saat mendaftar." }));
    return section;
  }

  plans.forEach((plan) => {
    grid.append(AdminMasterPricingCard({
      plan,
      id: `admstpr_plan_card_section_${plan.id}`,
      actions: actionGroup({ plan, onEdit, onToggleStatus, onDelete }),
    }));
  });
  section.append(grid);

  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));
  if (totalPages > 1 || page > 1) {
    const pagination = DataTablePagination({
      page,
      totalPages,
      totalItems,
      perPage,
      pageSizeOptions: [10, 20, 50, 100],
      itemLabel: "paket",
      onChange: onPageChange,
      onPerPageChange,
      onJump: onPageChange,
      buttonIds: {
        previous: "admstpr_pagination_previous_button",
        next: "admstpr_pagination_next_button",
        jump: "admstpr_pagination_jump_button",
        page: (targetPage, isCurrent) => isCurrent
          ? `admstpr_pagination_page_current_${targetPage}`
          : `admstpr_pagination_page_button_${targetPage}`,
      },
      inputIds: {
        perPage: "admstpr_rows_per_page_input",
        jump: "admstpr_jump_page_input",
      },
    });
    if (pagination) {
      section.append(pagination);
    }
  }

  return section;
}

function actionGroup({ plan, onEdit, onToggleStatus, onDelete }) {
  const actions = document.createElement("div");
  actions.className = "flex w-full flex-wrap items-center gap-1.5 sm:gap-2";

  const edit = Button({ label: "Edit", variant: "secondary", onClick: () => onEdit?.(plan) });
  edit.id = `admstpr_edit_plan_button_card_${plan.id}`;
  edit.prepend(createIcon("edit", { className: "h-4 w-4" }));

  const toggle = Button({
    label: plan.status === "active" ? "Nonaktifkan" : "Aktifkan",
    variant: plan.status === "active" ? "secondary" : "primary",
    onClick: () => onToggleStatus?.(plan),
  });
  toggle.id = `admstpr_toggle_plan_button_card_${plan.id}`;
  toggle.prepend(createIcon(plan.status === "active" ? "eyeSlash" : "eye", { className: "h-4 w-4" }));

  const remove = Button({ label: "Hapus", variant: "secondary", onClick: () => onDelete?.(plan) });
  remove.id = `admstpr_delete_plan_button_card_${plan.id}`;
  remove.prepend(createIcon("trash", { className: "h-4 w-4" }));

  [edit, toggle, remove].forEach((button) => button.classList.add("!min-h-8", "!gap-1.5", "!px-2.5", "sm:!px-3", "!text-[11px]"));
  const side = document.createElement("div");
  side.className = "ml-auto flex flex-wrap items-center gap-1.5 sm:gap-2";
  side.append(toggle, remove);

  actions.append(edit, side);
  return actions;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
