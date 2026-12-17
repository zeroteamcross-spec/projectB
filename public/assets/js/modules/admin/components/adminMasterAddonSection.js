import { Button } from "../../../ui/primitives/button.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { enableThousandsSeparator, numericInputValue } from "../../../ui/primitives/numericInput.js";
import { titipkanAksiModal } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { ADDON_TYPES, MAX_ADDON_QUANTITY, addonLabel, addonTypeLabel, planAllowsAddon } from "../../../utils/planAddons.js";

const TYPE_TEXT = {
  listing: {
    icon: "car",
    note: "Menambah batas listing mobil. Tidak berlaku untuk paket tanpa batas listing.",
  },
  marketing: {
    icon: "users",
    note: "Menambah batas marketing aktif. Tidak berlaku untuk paket tanpa batas marketing.",
  },
};

/**
 * Bagian "Add-on" di Master Harga: pilihan Add-on Listing dan Add-on
 * Marketing (jumlah 1-20, harga per bulan) yang bisa dibeli showroom di
 * halaman Langganan. Paket mana yang boleh membeli diatur lewat centang di
 * form paket; daftar paketnya ditampilkan di sini supaya Admin tidak perlu
 * membuka setiap paket.
 */
export function AdminMasterAddonSection({
  loading = false,
  addons = [],
  plans = [],
  saving = false,
  onCreate = null,
  onEdit = null,
  onToggleStatus = null,
  onDelete = null,
} = {}) {
  const section = document.createElement("section");
  section.id = "admstpr_addon_section";
  section.dataset.ds = "admin.master.pricing.addons";
  section.className = "grid min-w-0 gap-4 rounded-[1.75rem] border border-[var(--pb-card-border)] bg-white/86 p-4 shadow-[0_22px_70px_rgba(15,23,42,0.07)] backdrop-blur-xl sm:p-5";

  const head = document.createElement("header");
  head.className = "flex min-w-0 items-start gap-3";
  const icon = document.createElement("span");
  icon.className = "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#e7f3f8] text-[#1e81b0]";
  icon.append(createIcon("plus", { className: "h-4 w-4" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("h2", "text-base font-black text-gray-950", "Add-on"),
    textNode("p", "text-xs leading-5 text-gray-500", "Showroom membeli add-on di halaman Langganan untuk menambah batas paketnya. Harga diisi per bulan. Pembelian di tengah masa aktif dibayar sebanyak sisa bulan paket, dan saat perpanjangan add-on ikut ditagih bersama paket dengan harga terbaru di sini."),
  );
  head.append(icon, copy);
  section.append(head);

  const grid = document.createElement("div");
  grid.className = "grid min-w-0 gap-4 lg:grid-cols-2";
  ADDON_TYPES.forEach((type) => {
    grid.append(typePanel({
      type,
      loading,
      options: addons.filter((addon) => addon.type === type),
      plans,
      saving,
      onCreate,
      onEdit,
      onToggleStatus,
      onDelete,
    }));
  });
  section.append(grid);
  return section;
}

function typePanel({ type, loading, options, plans, saving, onCreate, onEdit, onToggleStatus, onDelete }) {
  const panel = document.createElement("article");
  panel.id = `admstpr_addon_${type}_section`;
  panel.className = "grid min-w-0 content-start gap-3 rounded-[1.25rem] border border-[var(--pb-border)] bg-white p-4";

  const top = document.createElement("div");
  top.className = "flex min-w-0 flex-wrap items-start justify-between gap-3";
  const title = document.createElement("div");
  title.className = "flex min-w-0 items-start gap-2.5";
  const chip = document.createElement("span");
  chip.className = "grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f5f8fa] text-[#0b5c68]";
  chip.append(createIcon(TYPE_TEXT[type].icon, { className: "text-xs" }));
  const titleCopy = document.createElement("div");
  titleCopy.className = "grid min-w-0 gap-0.5";
  titleCopy.append(
    textNode("h3", "text-sm font-black text-gray-950", addonTypeLabel(type)),
    textNode("p", "text-[11px] leading-5 text-gray-500", TYPE_TEXT[type].note),
  );
  title.append(chip, titleCopy);

  const add = Button({ label: "Tambah pilihan", variant: "primary", disabled: saving || loading, onClick: () => onCreate?.(type) });
  add.id = `admstpr_addon_${type}_create_button`;
  add.type = "button";
  add.prepend(createIcon("plus", { className: "h-3.5 w-3.5" }));
  add.classList.add("!min-h-8", "!gap-1.5", "!px-3", "!text-[11px]");
  top.append(title, add);
  panel.append(top);

  const allowed = plans.filter((plan) => planAllowsAddon(plan, type));
  const plansLine = document.createElement("p");
  plansLine.id = `admstpr_addon_${type}_plans`;
  plansLine.className = "rounded-xl bg-[#f5f8fa] px-3 py-2 text-[11px] leading-5 text-gray-600";
  if (allowed.length) {
    plansLine.append(
      textNode("span", "font-bold text-gray-500", "Bisa dibeli paket: "),
      textNode("span", "font-semibold text-gray-900", allowed.map((plan) => plan.name).join(", ")),
    );
  } else {
    plansLine.append(textNode("span", "italic text-gray-500", "Belum ada paket yang boleh membeli. Centang di form paket, bagian Batas paket."));
  }
  panel.append(plansLine);

  if (loading) {
    panel.append(Skeleton({ lines: 3 }));
    return panel;
  }

  const list = document.createElement("ul");
  list.id = `admstpr_addon_${type}_list`;
  list.className = "grid gap-2";
  if (!options.length) {
    list.append(textNode("li", "rounded-xl border border-dashed border-[var(--pb-border)] px-3 py-4 text-center text-xs text-gray-400", "Belum ada pilihan. Tekan Tambah pilihan."));
  }
  options.forEach((addon) => {
    list.append(optionRow({ addon, saving, onEdit, onToggleStatus, onDelete }));
  });
  panel.append(list);
  return panel;
}

function optionRow({ addon, saving, onEdit, onToggleStatus, onDelete }) {
  const active = addon.status !== "inactive";
  const row = document.createElement("li");
  row.id = `admstpr_addon_row_${addon.id}`;
  // HP: tombol di baris sendiri di bawah nama & harga, supaya teksnya tidak terjepit.
  row.className = `flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--pb-border)] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 ${active ? "bg-white" : "bg-gray-50"}`;

  const info = document.createElement("div");
  info.className = "grid min-w-0 gap-0.5";
  const name = document.createElement("p");
  name.className = "flex min-w-0 flex-wrap items-center gap-2";
  name.append(textNode("span", `text-sm font-black ${active ? "text-gray-950" : "text-gray-500"}`, addonLabel(addon.type, addon.quantity)));
  if (!active) {
    name.append(textNode("span", "rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-600", "Nonaktif"));
  }
  const price = document.createElement("p");
  price.className = "flex flex-wrap items-baseline gap-1";
  price.append(
    textNode("span", `text-xs font-black ${active ? "text-[#0b5c68]" : "text-gray-500"}`, formatCurrency(addon.monthly_price)),
    textNode("span", "text-[11px] font-semibold text-gray-500", "/bulan"),
  );
  info.append(name, price);

  const actions = document.createElement("div");
  actions.className = "flex flex-wrap items-center gap-1.5";
  const edit = Button({ label: "Edit", variant: "secondary", disabled: saving, onClick: () => onEdit?.(addon) });
  edit.id = `admstpr_addon_edit_button_${addon.id}`;
  edit.prepend(createIcon("edit", { className: "h-3.5 w-3.5" }));
  const toggle = Button({ label: active ? "Nonaktifkan" : "Aktifkan", variant: active ? "secondary" : "primary", disabled: saving, onClick: () => onToggleStatus?.(addon) });
  toggle.id = `admstpr_addon_toggle_button_${addon.id}`;
  toggle.prepend(createIcon(active ? "eyeSlash" : "eye", { className: "h-3.5 w-3.5" }));
  const remove = Button({ label: "Hapus", variant: "secondary", disabled: saving, onClick: () => onDelete?.(addon) });
  remove.id = `admstpr_addon_delete_button_${addon.id}`;
  remove.prepend(createIcon("trash", { className: "h-3.5 w-3.5" }));
  [edit, toggle, remove].forEach((button) => {
    button.type = "button";
    button.classList.add("!min-h-8", "!gap-1.5", "!px-2.5", "!text-[11px]");
  });
  actions.append(edit, toggle, remove);

  row.append(info, actions);
  return row;
}

/**
 * Form tambah/edit satu pilihan add-on. Jenis dan jumlah yang sama tidak
 * boleh dua kali, supaya showroom tidak melihat dua pilihan kembar.
 */
export function AdminMasterAddonForm({
  addon,
  mode = "create",
  addons = [],
  saving = false,
  onSubmit = null,
  onCancel = null,
} = {}) {
  const draft = { ...addon };
  const form = document.createElement("form");
  form.id = "admstpr_addon_form_section";
  form.className = "grid gap-4";
  form.dataset.ds = "admin.master.pricing.addon_form";
  form.noValidate = true;

  const type = document.createElement("select");
  type.id = "admstpr_addon_type_input";
  type.className = controlClass();
  ADDON_TYPES.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = addonTypeLabel(value);
    option.selected = value === draft.type;
    type.append(option);
  });

  const quantity = document.createElement("select");
  quantity.id = "admstpr_addon_quantity_input";
  quantity.className = controlClass();
  const fillQuantity = () => {
    const current = Number(quantity.value || draft.quantity) || 1;
    quantity.replaceChildren();
    for (let value = 1; value <= MAX_ADDON_QUANTITY; value += 1) {
      const option = document.createElement("option");
      option.value = String(value);
      option.textContent = addonLabel(type.value, value);
      option.selected = value === current;
      quantity.append(option);
    }
  };
  fillQuantity();
  type.addEventListener("change", fillQuantity);

  const price = document.createElement("input");
  price.id = "admstpr_addon_price_input";
  price.className = controlClass();
  price.placeholder = "Contoh: 100.000";
  price.value = String(draft.monthly_price ?? "");
  enableThousandsSeparator(price);

  const status = document.createElement("select");
  status.id = "admstpr_addon_status_input";
  status.className = controlClass();
  [["active", "Aktif"], ["inactive", "Nonaktif"]].forEach(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    option.selected = value === (draft.status ?? "active");
    status.append(option);
  });

  const fields = document.createElement("div");
  fields.className = "grid gap-3 sm:grid-cols-2";
  fields.append(
    field("Jenis add-on", type),
    field(`Jumlah tambahan (maks ${MAX_ADDON_QUANTITY})`, quantity),
    field("Harga per bulan", price, "Rp 0 = gratis, langsung aktif tanpa pembayaran."),
    field("Status", status, "Pilihan nonaktif tidak tampil untuk showroom dan berhenti saat perpanjangan berikutnya."),
  );

  const example = document.createElement("p");
  example.id = "admstpr_addon_form_example";
  example.className = "rounded-2xl bg-[#f5f8fa] px-3 py-2 text-[11px] leading-5 text-gray-600";
  const renderExample = () => {
    const monthly = Number(numericInputValue(price)) || 0;
    example.replaceChildren(
      textNode("span", "font-bold text-gray-500", "Contoh tagihan: "),
      document.createTextNode(`${addonLabel(type.value, quantity.value)} dibeli saat sisa masa aktif paket 7 bulan = ${formatCurrency(monthly * 7)}. Saat perpanjangan paket 12 bulan = ${formatCurrency(monthly * 12)}.`),
    );
  };
  const error = document.createElement("p");
  error.id = "admstpr_addon_form_error";
  error.className = "hidden rounded-xl bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
  error.setAttribute("role", "alert");
  // Peringatan lama hilang begitu isian diubah.
  const onEdit = () => {
    renderExample();
    error.classList.add("hidden");
  };
  [type, quantity, price].forEach((control) => {
    control.addEventListener("input", onEdit);
    control.addEventListener("change", onEdit);
  });
  renderExample();

  form.append(fields, example, error);

  const actions = document.createElement("div");
  actions.className = "flex shrink-0 items-center gap-2";
  const cancel = Button({ label: "Batal", variant: "secondary", disabled: saving, onClick: onCancel });
  cancel.id = "admstpr_addon_cancel_button";
  cancel.type = "button";
  const submit = Button({ label: saving ? "Menyimpan..." : "Simpan Add-on", disabled: saving });
  submit.id = "admstpr_addon_save_button";
  submit.type = "submit";
  submit.setAttribute("form", form.id);
  submit.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  actions.append(cancel, submit);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = numericInputValue(price);
    const next = {
      ...draft,
      type: type.value,
      quantity: Number(quantity.value),
      monthly_price: raw === "" ? NaN : Number(raw),
      status: status.value,
    };
    const message = !Number.isFinite(next.monthly_price)
      ? "Isi harga per bulan. Tulis 0 kalau add-on ini gratis."
      : addons.some((item) => item.id !== draft.id && item.type === next.type && item.quantity === next.quantity)
      ? `Pilihan ${addonLabel(next.type, next.quantity)} sudah ada. Ubah pilihan yang sudah ada atau pilih jumlah lain.`
      : "";
    error.textContent = message;
    error.classList.toggle("hidden", !message);
    if (message) {
      (Number.isFinite(next.monthly_price) ? quantity : price).focus();
      return;
    }
    onSubmit?.(next, mode);
  });

  return titipkanAksiModal(form, actions);
}

function field(label, control, hint = "") {
  const wrap = document.createElement("div");
  wrap.className = "grid content-start gap-1";
  const labelNode = document.createElement("label");
  labelNode.className = "text-xs font-semibold text-gray-700";
  labelNode.htmlFor = control.id;
  labelNode.textContent = label;
  wrap.append(labelNode, control);
  if (hint) {
    const hintNode = textNode("span", "text-[11px] font-medium leading-5 text-gray-500", hint);
    hintNode.id = `${control.id}_hint`;
    control.setAttribute("aria-describedby", hintNode.id);
    wrap.append(hintNode);
  }
  return wrap;
}

function controlClass() {
  return "min-h-11 w-full min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
