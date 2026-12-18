import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { DataTablePagination } from "../../../ui/composites/dataTable.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { AdminMasterPricingCard } from "./adminMasterPricingCard.js";

/**
 * Daftar paket Master Harga sebagai kisi kartu, bukan tabel: paket jarang
 * lebih dari belasan, dan kartu memperlihatkan paket seperti yang dilihat
 * showroom. Pencarian (`toolbar`) duduk di kepala daftar, tab Semua/Aktif/
 * Nonaktif/Dipakai showroom (`tabs`) di bawahnya. Navigasi halaman baru
 * muncul kalau paketnya memang lebih dari satu halaman.
 *
 * `usage`: { plans: [{ plan_name, showroom_count, billing_periods }],
 * load_failed } dari GET /api/showrooms/plan-usage, untuk "Dipakai N
 * showroom" di tiap kartu.
 */
export function AdminMasterPricingList({
  loading = false,
  plans = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  totalPlans = totalItems,
  usage = null,
  reloading = false,
  onReload = null,
  tabs = null,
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
  const shown = Math.min(plans.length, totalItems);
  const summary = textNode("p", "text-xs text-gray-500", loading
    ? "Memuat paket..."
    : `Menampilkan ${shown} dari ${totalPlans} paket`);
  summary.id = "admstpr_plan_count_text";
  summary.setAttribute("aria-live", "polite");
  copy.append(textNode("h2", "text-base font-black text-gray-950", "Daftar paket"), summary);
  title.append(icon, copy);
  if (onReload) {
    const reload = Button({
      label: reloading ? "Memuat..." : "Muat ulang",
      variant: "secondary",
      disabled: reloading || loading,
      onClick: () => onReload(),
    });
    reload.id = "admstpr_reload_button";
    reload.type = "button";
    reload.title = "Muat ulang paket dan jumlah showroom yang memakainya";
    reload.classList.add("!min-h-8", "!px-3", "!text-[11px]", "ml-auto", "xl:ml-0");
    reload.prepend(createIcon("refresh", { className: "h-3.5 w-3.5" }));
    title.append(reload);
  }
  head.append(title);
  if (toolbar) {
    head.append(toolbar);
  }
  section.append(head);
  if (tabs) {
    section.append(tabs);
  }
  if (usage?.load_failed && !loading) {
    const notice = textNode("p", "rounded-xl bg-[#fff7e8] px-3 py-2 text-[11px] font-semibold text-[#8a5a00]", "Jumlah showroom yang memakai tiap paket gagal dimuat. Paket yang masih dipakai tetap tidak bisa dihapus; tekan Muat ulang untuk mencoba lagi.");
    notice.id = "admstpr_usage_failed_text";
    section.append(notice);
  }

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
      ? { title: "Tidak ada paket yang cocok", description: "Ubah kata pencarian atau pilih tab lain untuk melihat paket lain." }
      : { title: "Paket harga belum tersedia", description: "Tambahkan paket pertama supaya showroom bisa memilihnya saat mendaftar." }));
    return section;
  }

  plans.forEach((plan) => {
    grid.append(AdminMasterPricingCard({
      plan,
      usage: usage && !usage.load_failed ? planUsage(usage, plan.name) : null,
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

function planUsage(usage, planName) {
  const found = (usage?.plans ?? []).find((item) => item.plan_name === planName);
  return {
    showroom_count: Number(found?.showroom_count) || 0,
    billing_periods: Array.isArray(found?.billing_periods) ? found.billing_periods : [],
  };
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
