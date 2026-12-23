import { Button } from "../../../ui/primitives/button.js";
import { transmissionLabel } from "../../../utils/transmissionLabel.js";
import { Input } from "../../../ui/primitives/input.js";
import { enableThousandsSeparator, rawNumericValue } from "../../../ui/primitives/numericInput.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { appStore } from "../../../state/store.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { mobileRules } from "../../../layout/mobileFrame.js";

const FILTER_MODAL_KEY = "pub-local-filter-modal";

export function PublicFilterBottomSheet({
  open = false,
  filters = {},
  options = {},
  onApply = null,
  onClose = null,
  onReset = null,
} = {}) {
  const host = document.createElement("span");
  host.hidden = true;

  if (!open) {
    closePublicFilterModal();
    return host;
  }

  ensureFilterSheetStyles();
  const content = document.createElement("section");
  content.id = "pub_filter_modal_content";
  content.className = "grid min-w-0 gap-5";
  const draft = {
    brands: selectedBrands(filters),
  };

  content.append(
    filterGroup("Merek", withEmptyOption(options.brands ?? [], "Semua merek").map((item) => ({
      label: item.label,
      value: item.value,
      icon: "car",
      active: item.value === "" ? draft.brands.length === 0 : draft.brands.includes(item.value),
      onClick: (button, siblings) => {
        if (item.value === "") {
          draft.brands = [];
        } else {
          draft.brands = toggleValue(draft.brands, item.value);
        }
        syncMultiOptionButtons(siblings, draft.brands);
      },
    }))),
    filterGroup("Transmisi", withEmptyOption(options.transmissions ?? [], "Semua transmisi").map((item) => ({
      label: item.value ? transmissionLabel(item.value) : item.label,
      value: item.value,
      icon: "sort",
      active: String(filters.transmission ?? "") === item.value,
      onClick: (button, siblings) => syncSingleOptionButtons(button, siblings),
    })), "transmission"),
    // Filter Lokasi dihapus atas permintaan; filter lokasi lama ikut
    // dikosongkan saat Terapkan (lihat location_names di bawah).
    numericFields(filters),
  );

  const actions = document.createElement("section");
  actions.id = "pub_filter_modal_actions";
  actions.className = "grid grid-cols-2 gap-3";

  const resetButton = Button({
    label: "Reset",
    variant: "secondary",
    onClick: () => {
      closeModal({ notify: false });
      onReset?.();
    },
    designHook: "shared.button.secondary",
  });
  resetButton.id = "pub_filter_reset_button";
  resetButton.classList.add("w-full", "min-h-11", "px-4", "py-2", "text-xs");

  const applyButton = Button({
    label: "Terapkan",
    onClick: () => {
      closeModal({ notify: false });
      const values = collectFilterValues(content);
      onApply?.({
        ...values,
        brand_name: "",
        brand_names: [...draft.brands],
        location_name: "",
        location_names: [],
      });
    },
    designHook: "shared.button.primary",
  });
  applyButton.id = "pub_filter_apply_button";
  applyButton.classList.add("w-full", "min-h-11", "px-4", "py-2", "text-xs");

  actions.append(resetButton, applyButton);
  content.append(actions);

  openModal(content, {
    key: FILTER_MODAL_KEY,
    title: "Filter Mobil",
    size: "lg",
    footer: null,
    panelId: "pub_filter_modal",
    headerId: "pub_filter_modal_header",
    bodyId: "pub_filter_modal_body",
    closeButtonId: "pub_filter_modal_close_button",
    onClose,
  });

  return host;
}

const FILTER_STYLE_ID = "pb-public-filter-sheet-style";

/**
 * Tinggi modal mengikuti isi: tidak ada ruang kosong, tidak lebih tinggi
 * dari layar yang benar-benar terlihat (dvh), dan tombol Reset/Terapkan
 * selalu terlihat di bawah walau isinya perlu digulir.
 */
function ensureFilterSheetStyles() {
  if (document.getElementById(FILTER_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = FILTER_STYLE_ID;
  style.textContent = `
    #pub_filter_modal { height: auto; max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); }
    #pub_filter_modal_body { padding-bottom: 0; }
    #pub_filter_modal_actions {
      position: sticky; bottom: 0; z-index: 1;
      margin: 0 -20px; padding: 12px 20px 16px;
      background: rgba(255, 255, 255, 0.94);
      border-top: 1px solid var(--pb-border);
    }
    ${mobileRules("(max-width: 767px)", `
      #pub_filter_modal_header { padding-top: 14px; padding-bottom: 12px; }
      #pub_filter_modal_header p { line-height: 1.45; }
      #pub_filter_modal_body { padding-top: 14px; }
      #pub_filter_modal_content { gap: 16px; }
      #pub_filter_modal_content > section { gap: 8px; }
      #pub_filter_modal_content button[data-active] { min-height: 40px; padding-top: 4px; padding-bottom: 4px; }
      #pub_filter_modal_content button[data-active] > span:first-child { width: 24px; height: 24px; }
    `)}
  `;
  document.head.append(style);
}

function closePublicFilterModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === FILTER_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function numericFields(filters) {
  const section = document.createElement("section");
  section.className = "grid gap-4";
  const minPrice = Input({
    name: "min_price_cash",
    type: "number",
    label: "Harga minimum",
    value: filters.min_price_cash ?? "",
    placeholder: "Contoh 100.000.000",
  });
  const maxPrice = Input({
    name: "max_price_cash",
    type: "number",
    label: "Harga maksimum",
    value: filters.max_price_cash ?? "",
    placeholder: "Contoh 300.000.000",
  });
  // Tampil "100.000.000"; collectFilterValues mengirim angka utuh.
  [minPrice, maxPrice].forEach((field) => enableThousandsSeparator(field.querySelector("input")));
  section.append(minPrice, maxPrice);
  return section;
}

function collectFilterValues(content) {
  const values = {
    transmission: "",
    location_name: "",
    min_price_cash: "",
    max_price_cash: "",
  };

  content.querySelectorAll("[data-filter-name]").forEach((button) => {
    if (button.dataset.active === "true") {
      values[button.dataset.filterName] = button.dataset.value ?? "";
    }
  });

  content.querySelectorAll("input").forEach((input) => {
    values[input.name] = input.dataset.numericFormatted === "thousands"
      ? rawNumericValue(input.value)
      : input.value ?? "";
  });

  return values;
}

function filterGroup(title, options, filterName = "") {
  const section = document.createElement("section");
  section.className = "grid min-w-0 gap-3";
  const heading = document.createElement("h3");
  heading.className = "text-xs font-black text-[var(--pb-text)]";
  heading.textContent = title;

  const grid = document.createElement("section");
  grid.className = "grid grid-cols-2 gap-2 sm:grid-cols-3";
  const buttons = [];
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = optionButtonClassName(option.active);
    button.dataset.active = option.active ? "true" : "false";
    button.dataset.value = option.value ?? "";
    if (filterName) {
      button.dataset.filterName = filterName;
    }
    button.append(
      iconBox({ icon: option.icon }),
      textNode("span", "min-w-0 truncate text-left", option.label),
    );
    button.addEventListener("click", () => option.onClick(button, buttons));
    buttons.push(button);
    grid.append(button);
  });

  section.append(heading, grid);
  return section;
}

function optionButtonClassName(active) {
  return active
    ? "inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[color-mix(in_srgb,var(--pb-brand-primary)_30%,var(--pb-border))] bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-xs font-black text-[var(--pb-brand-secondary)]"
    : "inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] px-3 py-2 text-xs font-bold text-[var(--pb-text-strong)] transition hover:bg-[var(--pb-surface-muted)]";
}

function syncMultiOptionButtons(siblings, activeValues) {
  const activeSet = new Set(activeValues.map(String));
  siblings.forEach((button) => {
    const value = String(button.dataset.value ?? "");
    const active = value === "" ? activeSet.size === 0 : activeSet.has(value);
    button.dataset.active = active ? "true" : "false";
    button.className = optionButtonClassName(active);
  });
}

function syncSingleOptionButtons(activeButton, siblings) {
  siblings.forEach((button) => {
    const active = button === activeButton;
    button.dataset.active = active ? "true" : "false";
    button.className = optionButtonClassName(active);
  });
}

function selectedBrands(filters) {
  if (Array.isArray(filters?.brand_names)) {
    return [...new Set(filters.brand_names.map(String).filter(Boolean))];
  }
  const legacyBrand = String(filters?.brand_name ?? "");
  return legacyBrand ? [legacyBrand] : [];
}

function toggleValue(values, value) {
  const current = new Set((Array.isArray(values) ? values : []).map(String).filter(Boolean));
  if (current.has(value)) {
    current.delete(value);
  } else {
    current.add(value);
  }
  return [...current];
}

function iconBox({ icon = "info" } = {}) {
  const wrap = document.createElement("span");
  wrap.className = "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--pb-brand-secondary)]";
  wrap.append(createIcon(icon, { className: "h-4 w-4" }));
  return wrap;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

function withEmptyOption(values, label) {
  return [
    { value: "", label },
    ...values.filter(Boolean).map((value) => ({ value, label: value })),
  ];
}
