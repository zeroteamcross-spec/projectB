import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { AdminMasterPricingCard } from "./adminMasterPricingCard.js";
import { AdminCard, AdminCardHead, AdminEmpty, adminAction, adminMessage, adminPagerFor } from "./adminUi.js";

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
  const section = AdminCard({ id: "admstpr_pricing_table_section", className: "adpr-list" });

  const shown = Math.min(plans.length, totalItems);
  let reload = null;
  if (onReload) {
    reload = adminAction({
      id: "admstpr_reload_button",
      label: reloading ? "Memuat..." : "Muat ulang",
      icon: "refresh",
      variant: "netral",
      disabled: reloading || loading,
      onClick: () => onReload(),
    });
    reload.type = "button";
    reload.title = "Muat ulang paket dan jumlah showroom yang memakainya";
  }
  const head = AdminCardHead({ title: "Daftar paket", icon: "tags", tools: [reload] });
  const summary = textNode("p", "adu-card-sub", loading
    ? "Memuat paket..."
    : `Menampilkan ${shown} dari ${totalPlans} paket`);
  summary.id = "admstpr_plan_count_text";
  summary.setAttribute("aria-live", "polite");
  head.querySelector(".adu-card-head-copy")?.append(summary);
  section.append(head);

  const controls = document.createElement("div");
  controls.className = "adpr-controls";
  if (tabs) {
    controls.append(tabs);
  }
  if (toolbar) {
    controls.append(toolbar);
  }
  if (controls.childNodes.length) {
    section.append(controls);
  }
  if (usage?.load_failed && !loading) {
    const notice = adminMessage({ id: "admstpr_usage_failed_text", tone: "warning", text: "Jumlah showroom yang memakai tiap paket gagal dimuat. Paket yang masih dipakai tetap tidak bisa dihapus; tekan Muat ulang untuk mencoba lagi." });
    notice.classList.add("adpr-notice");
    section.append(notice);
  }

  const grid = document.createElement("div");
  grid.id = "admstpr_plan_cards_section";
  grid.className = "adpr-grid";

  if (loading) {
    for (let index = 0; index < 3; index += 1) {
      grid.append(Skeleton({ lines: 6 }));
    }
    section.append(grid);
    return section;
  }

  if (!plans.length) {
    section.append(AdminEmpty(totalPlans
      ? { title: "Tidak ada paket yang cocok", text: "Ubah kata pencarian atau pilih tab lain untuk melihat paket lain.", icon: "tags" }
      : { title: "Paket harga belum tersedia", text: "Tambahkan paket pertama supaya showroom bisa memilihnya saat mendaftar.", icon: "tags" }));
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
    section.append(adminPagerFor("admstpr", { page, perPage, totalItems, itemLabel: "paket", onPageChange, onPerPageChange }));
  }

  return section;
}

function actionGroup({ plan, onEdit, onToggleStatus, onDelete }) {
  const actions = document.createElement("div");
  actions.className = "adpr-card-actions";

  const edit = adminAction({ id: `admstpr_edit_plan_button_card_${plan.id}`, label: "Edit", icon: "edit", variant: "netral", onClick: () => onEdit?.(plan) });
  const active = plan.status === "active";
  const toggle = adminAction({
    id: `admstpr_toggle_plan_button_card_${plan.id}`,
    label: active ? "Nonaktifkan" : "Aktifkan",
    icon: active ? "eyeSlash" : "eye",
    variant: active ? "tidak" : "ya",
    onClick: () => onToggleStatus?.(plan),
  });
  const remove = adminAction({ id: `admstpr_delete_plan_button_card_${plan.id}`, label: "Hapus", icon: "trash", variant: "tidak", onClick: () => onDelete?.(plan) });

  const side = document.createElement("div");
  side.className = "adpr-card-actions-side";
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
