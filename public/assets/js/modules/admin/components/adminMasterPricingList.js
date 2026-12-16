import { Badge } from "../../../ui/primitives/badge.js";
import { Button } from "../../../ui/primitives/button.js";
import { DataTable, DataTablePagination } from "../../../ui/composites/dataTable.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { planPriceView } from "../../../utils/planPrice.js";
import { PlanFirstPaymentNote, PlanOriginalPrice } from "../../../ui/primitives/planOriginalPrice.js";
import { marketingLimitText } from "../../../utils/marketingLimit.js";
import { billingOptionLabel, planBillingOptions, planWithBillingOption } from "../../../utils/planBillingOptions.js";

export function AdminMasterPricingList({
  loading = false,
  plans = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  onEdit = null,
  onToggleStatus = null,
  onDelete = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  const icon = document.createElement("span");
  icon.className = "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#1e81b0,#1e81b0)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)]";
  icon.append(createIcon("tag", { className: "h-4 w-4" }));

  const pagination = DataTablePagination({
    page,
    totalPages: Math.max(1, Math.ceil(totalItems / Math.max(1, perPage))),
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

  return DataTable({
    shellId: "admstpr_pricing_table_section",
    title: "Master Harga",
    subtitle: `${totalItems} paket cocok dengan filter aktif`,
    icon,
    columns: [
      { label: "Paket", render: (plan) => planCell(plan) },
      { label: "Harga", render: (plan) => priceCell(plan) },
      { label: "Batas Listing", render: (plan) => textBlock("text-xs text-gray-600", listingLimitLabel(plan)) },
      { label: "Batas Marketing", render: (plan) => textBlock("text-xs text-gray-600", marketingLimitText(plan.marketing_limit)) },
      { label: "Fitur", render: (plan) => textBlock("text-xs text-gray-600", plan.features?.length ? plan.features.join(", ") : "-") },
      { label: "Status", render: (plan) => statusBadge(plan.status) },
      { label: "Aksi", render: (plan) => actionGroup({ plan, onEdit, onToggleStatus, onDelete, idScope: "desktop" }) },
    ],
    loading,
    rows: plans,
    mobileMode: "disclosure",
    emptyTitle: "Paket harga belum tersedia",
    emptyDescription: "Tambahkan paket pertama supaya showroom bisa memilihnya saat mendaftar.",
    mobileCardTitle: (plan) => plan.name,
    mobileCardSubtitle: (plan) => priceText(plan),
    mobileCardBadges: (plan) => [
      statusBadge(plan.status),
      ...(plan.is_recommended ? [Badge({ label: "Rekomendasi", variant: "info" })] : []),
    ],
    mobilePrimaryFields: (plan) => [
      { label: "Harga", value: priceText(plan) },
      ...(otherBillingOptions(plan).length
        ? [{ label: "Durasi lain", value: otherBillingOptions(plan).map((option) => priceText(planWithBillingOption(plan, option))).join("; ") }]
        : []),
      { label: "Status", value: plan.status === "active" ? "Aktif" : "Nonaktif" },
    ],
    mobileDisclosureFields: (plan) => [
      { label: "Batas Listing", value: listingLimitLabel(plan) },
      { label: "Batas Marketing", value: marketingLimitText(plan.marketing_limit) },
      { label: "Fitur", value: plan.features?.length ? plan.features.join(", ") : "-" },
      { label: "Slug", value: plan.slug || "-" },
    ],
    mobileCardActions: (plan) => actionGroup({ plan, onEdit, onToggleStatus, onDelete, idScope: "mobile" }),
    mobileCardId: (plan) => `admstpr_mobile_plan_row_section_${plan.id}`,
    mobileDisclosureButtonLabel: "Lihat detail paket",
    mobileDisclosureCloseLabel: "Tutup detail paket",
    tableMinWidth: "min-w-[960px]",
    getRowKey: (plan) => plan.id,
    pagination,
  });
}

function planCell(plan) {
  const wrap = document.createElement("div");
  wrap.className = "flex min-w-0 items-start gap-3";
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-1";
  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  nameRow.append(textBlock("font-black text-gray-950", plan.name));
  if (plan.is_recommended) {
    nameRow.append(Badge({ label: "Rekomendasi", variant: "info" }));
  }
  copy.append(nameRow, textBlock("text-xs text-gray-500", plan.slug || "-"));
  wrap.append(copy);
  return wrap;
}

function actionGroup({ plan, onEdit, onToggleStatus, onDelete, idScope }) {
  const actions = document.createElement("div");
  actions.className = "flex flex-wrap gap-2";

  const edit = Button({ label: "Edit", variant: "secondary", onClick: () => onEdit?.(plan) });
  edit.id = `admstpr_edit_plan_button_${idScope}_${plan.id}`;
  edit.prepend(createIcon("edit", { className: "h-4 w-4" }));

  const toggle = Button({
    label: plan.status === "active" ? "Nonaktifkan" : "Aktifkan",
    variant: plan.status === "active" ? "secondary" : "primary",
    onClick: () => onToggleStatus?.(plan),
  });
  toggle.id = `admstpr_toggle_plan_button_${idScope}_${plan.id}`;
  toggle.prepend(createIcon(plan.status === "active" ? "eyeSlash" : "eye", { className: "h-4 w-4" }));

  const remove = Button({ label: "Hapus", variant: "secondary", onClick: () => onDelete?.(plan) });
  remove.id = `admstpr_delete_plan_button_${idScope}_${plan.id}`;
  remove.prepend(createIcon("trash", { className: "h-4 w-4" }));

  actions.append(edit, toggle, remove);
  return actions;
}

function statusBadge(status) {
  return Badge({
    label: status === "active" ? "Aktif" : "Nonaktif",
    variant: status === "active" ? "success" : "default",
  });
}

function listingLimitLabel(plan) {
  return plan.listing_limit ? `Maks ${plan.listing_limit} listing` : "Tanpa batas";
}

function priceLabel(plan) {
  return `${formatCurrency(plan.price)}${plan.billing_period ? ` ${plan.billing_period}` : ""}`;
}

/**
 * Teks satu baris untuk kartu mobile: harga dibayar, plus harga asli bila
 * diskon (atau harga perpanjangan bila diskonnya hanya pembayaran pertama).
 */
function priceText(plan) {
  const view = planPriceView(plan);
  if (view.firstPaymentOnly) {
    return `${priceLabel(plan)} (pembayaran pertama, perpanjangan ${formatCurrency(view.originalPrice)})`;
  }
  return view.hasDiscount ? `${priceLabel(plan)} (harga asli ${formatCurrency(view.originalPrice)})` : priceLabel(plan);
}

function priceCell(plan) {
  const cell = document.createElement("div");
  cell.className = "grid gap-1";
  appendPriceLines(cell, plan);
  // Durasi tambahan (mis. Tahunan) di bawah harga utama, dengan harga masing-masing.
  otherBillingOptions(plan).forEach((option) => {
    const optionPlan = planWithBillingOption(plan, option);
    const block = document.createElement("div");
    block.className = "mt-1 grid gap-1 border-t border-[var(--pb-border)] pt-1";
    block.append(textBlock("text-[10px] font-bold uppercase tracking-wide text-gray-500", billingOptionLabel(option)));
    appendPriceLines(block, optionPlan);
    cell.append(block);
  });
  return cell;
}

function appendPriceLines(target, plan) {
  target.append(textBlock("text-xs font-black text-gray-900", priceLabel(plan)));
  const original = PlanOriginalPrice(plan);
  if (original) {
    target.append(original);
  }
  const firstPayment = PlanFirstPaymentNote(plan);
  if (firstPayment) {
    target.append(firstPayment);
  }
}

function otherBillingOptions(plan) {
  return planBillingOptions(plan).filter((option) => !option.is_main);
}

function textBlock(className, text) {
  const node = document.createElement("p");
  node.className = `${className} break-words`;
  node.textContent = text ?? "";
  return node;
}
