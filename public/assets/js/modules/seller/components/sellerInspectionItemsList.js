import { createIcon } from "../../../theme/iconRegistry.js";
import { ensureCarInspectionStyle } from "./sellerCarInspectionStyle.js";

const STATUS_OPTIONS = [
  { value: "good", label: "Baik", icon: "circleCheck" },
  { value: "fair", label: "Kurang baik", icon: "triangleWarning" },
  { value: "bad", label: "Tidak baik", icon: "circleXmark" },
  { value: "not_available", label: "Tidak tersedia", icon: "eyeSlash" },
];
const DONE = new Set(STATUS_OPTIONS.map((option) => option.value));

/**
 * Item inspeksi per kelompok (Road Test, Exterior, ...). Tiap item: nama,
 * keterangan, 4 tombol kondisi (2x2 di HP, sebaris di layar lebar), lalu
 * tombol kecil untuk catatan.
 */
export function SellerInspectionItemsList({
  items = [],
  busyItemId = null,
  onStatusChange = null,
  onNotesChange = null,
} = {}) {
  ensureCarInspectionStyle();
  const list = document.createElement("div");
  list.id = "slrinsp_items_section";
  list.className = "slrci-groups";
  list.setAttribute("data-ds", "seller.inspection.items");
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "slrs-card slrci-card slrci-hint";
    empty.textContent = "Item inspeksi belum ada untuk mobil ini.";
    list.append(empty);
    return list;
  }
  groupItems(items).forEach(([category, group]) => {
    list.append(groupCard(category, group, { busyItemId, onStatusChange, onNotesChange }));
  });
  return list;
}

function groupCard(category, items, handlers) {
  const completed = items.filter((item) => DONE.has(item.result_status)).length;
  const key = safeId(category);
  const section = document.createElement("section");
  section.id = `slrinsp_section_${key}`;
  section.className = "slrs-card slrci-group";

  const head = document.createElement("div");
  head.id = `slrinsp_section_header_${key}`;
  head.className = "slrci-group-head";
  const title = document.createElement("h2");
  title.className = "slrci-group-title";
  title.textContent = sectionLabel(category);
  const done = document.createElement("span");
  done.className = completed === items.length ? "slrci-group-count is-done" : "slrci-group-count";
  if (completed === items.length) {
    done.append(createIcon("circleCheck"));
  }
  done.append(document.createTextNode(`${completed}/${items.length} terisi`));
  head.append(title, done);

  const body = document.createElement("ol");
  body.id = `slrinsp_section_items_${key}`;
  body.className = "slrci-items";
  items.forEach((item) => body.append(itemRow(item, handlers)));

  section.append(head, body);
  return section;
}

function itemRow(item, { busyItemId, onStatusChange, onNotesChange }) {
  const key = safeId(item.template_id);
  const row = document.createElement("li");
  row.id = `slrinsp_item_${key}_section`;
  row.className = DONE.has(item.result_status) ? "slrci-item is-done" : "slrci-item";

  const name = document.createElement("h3");
  name.className = "slrci-item-name";
  name.textContent = item.item_name_snapshot || item.template?.item_name || "Item inspeksi";
  row.append(name);
  if (String(item.description ?? "").trim()) {
    const description = document.createElement("p");
    description.className = "slrci-item-desc";
    description.textContent = item.description;
    row.append(description);
  }
  row.append(statusButtons(item, { busyItemId, onStatusChange }), notesPanel(item, onNotesChange));
  return row;
}

function statusButtons(item, { busyItemId, onStatusChange }) {
  const key = safeId(item.template_id);
  const group = document.createElement("div");
  group.id = `slrinsp_condition_group_${key}_section`;
  group.className = "slrci-conds";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", `Kondisi ${item.item_name_snapshot || "item"}`);
  const isBusy = busyItemId !== null && busyItemId !== undefined && String(busyItemId) === String(item.id);

  STATUS_OPTIONS.forEach((option) => {
    const active = item.result_status === option.value;
    const button = document.createElement("button");
    button.id = `slrinsp_condition_${key}_${option.value}_button`;
    button.type = "button";
    button.disabled = isBusy;
    button.className = `slrci-cond is-${option.value}${active ? " is-active" : ""}`;
    button.setAttribute("aria-pressed", String(active));
    button.append(createIcon(option.icon), document.createTextNode(option.label));
    button.addEventListener("click", () => onStatusChange?.(item, option.value));
    group.append(button);
  });
  return group;
}

function notesPanel(item, onNotesChange) {
  const key = safeId(item.template_id);
  const section = document.createElement("div");
  section.id = `slrinsp_notes_panel_${key}_section`;
  section.className = "slrci-notes";

  const hasNotes = Boolean(String(item.notes ?? "").trim());
  const toggle = document.createElement("button");
  toggle.id = `slrinsp_notes_toggle_${key}_button`;
  toggle.type = "button";
  toggle.className = "slrci-notes-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.append(createIcon(hasNotes ? "edit" : "plus"), document.createTextNode(hasNotes ? "Ubah catatan" : "Tambah catatan"));

  const textarea = document.createElement("textarea");
  textarea.id = `slrinsp_notes_${key}_input`;
  textarea.className = "slrci-notes-input";
  textarea.hidden = true;
  textarea.rows = 2;
  textarea.placeholder = "Tulis catatan singkat";
  textarea.setAttribute("aria-label", `Catatan ${item.item_name_snapshot || "item"}`);
  textarea.value = item.notes ?? "";
  textarea.addEventListener("input", (event) => onNotesChange?.(item, event.target.value));

  toggle.addEventListener("click", () => {
    textarea.hidden = !textarea.hidden;
    toggle.setAttribute("aria-expanded", String(!textarea.hidden));
    if (!textarea.hidden) {
      textarea.focus();
    }
  });

  section.append(toggle, textarea);
  return section;
}

function groupItems(items) {
  const groups = new Map();
  items.forEach((item) => {
    const category = item.template?.category_name || "general";
    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category).push(item);
  });
  return Array.from(groups.entries());
}

function sectionLabel(value) {
  if (!value || value === "general") {
    return "Umum";
  }
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function safeId(value) {
  return String(value ?? "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "item";
}
