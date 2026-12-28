import { Button } from "../../../ui/primitives/button.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { createIcon } from "../../../theme/iconRegistry.js";

/*
 * Kit tampilan halaman admin: judul, petak ringkasan berwarna, saringan,
 * daftar (baris berkolom di layar lebar, kartu di layar sempit), pagination,
 * tombol aksi ringkas, dan label status. Polanya sama dengan Approval Queue
 * (adminApprovalsStyle.js), supaya semua halaman admin terlihat satu keluarga.
 *
 * Tata letak mengikuti lebar area konten (container query), bukan lebar
 * layar, karena sidebar admin memakan sebagian layar.
 *
 * Warna petak ringkasan sudah diuji >= 4.5:1 terhadap teks putih.
 */

const STYLE_ID = "adu-style";

export function ensureAdminUiStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = ADMIN_UI_CSS;
  document.head.append(style);
}

/** Wadah satu halaman admin. */
export function AdminPage({ id = "", ds = "", className = "" } = {}) {
  ensureAdminUiStyle();
  const section = document.createElement("section");
  if (id) {
    section.id = id;
  }
  if (ds) {
    section.dataset.ds = ds;
  }
  section.className = ["adu", className].filter(Boolean).join(" ");
  return section;
}

/** Judul halaman, keterangan singkat, dan tombol di kanan. */
export function AdminPageHeader({ id = "", title = "", subtitle = "", actions = [] } = {}) {
  ensureAdminUiStyle();
  const header = document.createElement("header");
  if (id) {
    header.id = id;
  }
  header.className = "adu-head";
  const copy = document.createElement("div");
  copy.className = "adu-head-copy";
  copy.append(text("h1", "adu-title", title));
  if (subtitle) {
    copy.append(text("p", "adu-sub", subtitle));
  }
  header.append(copy);
  const buttons = actions.filter(Boolean);
  if (buttons.length) {
    const tools = document.createElement("div");
    tools.className = "adu-head-actions";
    tools.append(...buttons);
    header.append(tools);
  }
  return header;
}

/**
 * Petak ringkasan berwarna.
 * @param {{id?: string, items: Array<{id?: string, label: string, value: string|number, icon?: string, tone?: string, hint?: string}>}} options
 * tone: brand | orange | violet | green | amber | sky | rose | slate
 */
export function AdminStats({ id = "", items = [], loading = false } = {}) {
  ensureAdminUiStyle();
  const list = document.createElement("dl");
  if (id) {
    list.id = id;
  }
  list.className = "adu-stats";
  list.dataset.count = String(Math.min(items.length, 5));
  items.forEach((item) => {
    const tile = document.createElement("div");
    if (item.id) {
      tile.id = item.id;
    }
    tile.className = "adu-stat";
    tile.dataset.tone = item.tone || "brand";
    const label = document.createElement("dt");
    label.className = "adu-stat-label";
    if (item.icon) {
      const badge = document.createElement("span");
      badge.className = "adu-stat-icon";
      badge.setAttribute("aria-hidden", "true");
      badge.append(createIcon(item.icon));
      label.append(badge);
    }
    label.append(text("span", "", item.label));
    const shown = typeof item.value === "number" ? formatCount(item.value) : String(item.value ?? "–");
    const value = text("dd", "adu-stat-value", loading ? "–" : shown);
    // Nominal rupiah panjang ("Rp 29.775.000") dikecilkan supaya tetap satu baris.
    if (!loading && shown.length > 9) {
      value.classList.add("is-long");
    }
    if (item.onClick) {
      tile.classList.add("is-link");
      tile.tabIndex = 0;
      tile.setAttribute("role", "link");
      tile.addEventListener("click", item.onClick);
      tile.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          item.onClick(event);
        }
      });
    }
    tile.append(label, value);
    if (item.hint) {
      tile.append(text("dd", "adu-stat-hint", item.hint));
    }
    if (item.icon) {
      const mark = document.createElement("span");
      mark.className = "adu-stat-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.append(createIcon(item.icon));
      tile.append(mark);
    }
    list.append(tile);
  });
  return list;
}

/** Kartu putih biasa. */
export function AdminCard({ id = "", ds = "", className = "", tag = "section" } = {}) {
  ensureAdminUiStyle();
  const card = document.createElement(tag);
  if (id) {
    card.id = id;
  }
  if (ds) {
    card.dataset.ds = ds;
  }
  card.className = ["adu-card", className].filter(Boolean).join(" ");
  return card;
}

/** Judul bagian di dalam kartu: judul, keterangan, label jumlah, alat di kanan. */
export function AdminCardHead({ title = "", subtitle = "", count = "", icon = "", tools = [] } = {}) {
  const head = document.createElement("div");
  head.className = "adu-card-head";
  const copy = document.createElement("div");
  copy.className = "adu-card-head-copy";
  const titleRow = document.createElement("div");
  titleRow.className = "adu-card-title-row";
  if (icon) {
    const badge = document.createElement("span");
    badge.className = "adu-card-icon";
    badge.setAttribute("aria-hidden", "true");
    badge.append(createIcon(icon));
    titleRow.append(badge);
  }
  titleRow.append(text("h2", "adu-card-title", title));
  if (count !== "" && count !== null && count !== undefined) {
    titleRow.append(adminPill(String(count), "count"));
  }
  copy.append(titleRow);
  if (subtitle) {
    copy.append(text("p", "adu-card-sub", subtitle));
  }
  head.append(copy);
  const extra = tools.filter(Boolean);
  if (extra.length) {
    const right = document.createElement("div");
    right.className = "adu-card-tools";
    right.append(...extra);
    head.append(right);
  }
  return head;
}

/**
 * Saringan: kotak cari dengan ikon, pilihan, Terapkan dan Reset. Enter di
 * kotak cari = Terapkan.
 * @param {object} options
 * @param {{id: string, value?: string, placeholder?: string, name?: string}} [options.search]
 * @param {Array<{id: string, name?: string, label: string, value?: string, options: Array<{value: string, label: string}>}>} [options.selects]
 * @param {(values: Record<string, string>) => void} options.onApply nilai per name (atau id)
 * @param {(values: Record<string, string>) => void} [options.onReset] default: onApply dengan nilai kosong
 */
export function AdminFilterBar({
  id = "",
  ds = "",
  search = null,
  selects = [],
  applyId = "",
  resetId = "",
  onApply = null,
  onReset = null,
  before = null,
} = {}) {
  ensureAdminUiStyle();
  const form = document.createElement("form");
  if (id) {
    form.id = id;
  }
  if (ds) {
    form.dataset.ds = ds;
  }
  form.className = "adu-card adu-filter";
  form.dataset.selects = String(selects.length);
  form.setAttribute("role", "search");
  form.noValidate = true;

  const controls = [];
  if (before) {
    const lead = document.createElement("div");
    lead.className = "adu-filter-lead";
    lead.append(before);
    form.append(lead);
  }
  if (search) {
    const wrap = document.createElement("label");
    wrap.className = "adu-search";
    const input = document.createElement("input");
    input.id = search.id;
    input.name = search.name || search.id;
    input.type = "search";
    input.value = search.value ?? "";
    input.placeholder = search.placeholder ?? "Cari";
    input.setAttribute("aria-label", search.placeholder ?? "Cari");
    input.className = `${tw.form.control} adu-control`;
    wrap.append(createIcon("search"), input);
    form.append(wrap);
    controls.push(input);
  }
  if (selects.length) {
    const group = document.createElement("div");
    group.className = "adu-selects";
    selects.forEach((field) => {
      const select = document.createElement("select");
      select.id = field.id;
      select.name = field.name || field.id;
      select.className = `${tw.form.control} adu-control`;
      select.setAttribute("aria-label", field.label);
      select.title = field.label;
      (field.options ?? []).forEach((option) => {
        const node = document.createElement("option");
        node.value = option.value;
        node.textContent = option.label;
        node.selected = String(option.value) === String(field.value ?? "");
        select.append(node);
      });
      group.append(select);
      controls.push(select);
    });
    form.append(group);
  }

  const values = () => Object.fromEntries(controls.map((control) => [control.name, control.tagName === "INPUT" ? control.value.trim() : control.value]));
  const actions = document.createElement("div");
  actions.className = "adu-filter-actions";
  const apply = Button({ label: "Terapkan", variant: "ya" });
  if (applyId) {
    apply.id = applyId;
  }
  apply.type = "submit";
  apply.prepend(createIcon("search", { className: "h-4 w-4" }));
  const reset = Button({ label: "Reset", variant: "tidak" });
  if (resetId) {
    reset.id = resetId;
  }
  reset.type = "button";
  reset.addEventListener("click", () => {
    controls.forEach((control) => {
      control.value = control.tagName === "SELECT" ? (control.options[0]?.value ?? "") : "";
    });
    const cleared = values();
    if (onReset) {
      onReset(cleared);
    } else {
      onApply?.(cleared);
    }
  });
  actions.append(apply, reset);
  form.append(actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onApply?.(values());
  });
  return form;
}

/**
 * Daftar berkolom.
 *
 * Di area lebar (>= 760px) setiap baris adalah grid dengan kolom `template`
 * dan ada baris judul kolom; di area sempit setiap baris jadi kartu: kolom
 * pertama di atas, kolom lain bertanda labelnya, kolom aksi paling bawah.
 *
 * @param {object} options
 * @param {Array<{label: string, render: (row: any) => Node|string, className?: string, align?: "end"|"center", actions?: boolean, hideLabel?: boolean}>} options.columns
 * @param {string} options.template grid-template-columns untuk area lebar
 */
export function AdminList({
  id = "",
  ds = "",
  title = "",
  subtitle = "",
  count = "",
  icon = "",
  tools = [],
  columns = [],
  template = "",
  rows = [],
  rowId = null,
  rowClassName = null,
  loading = false,
  emptyTitle = "Belum ada data",
  emptyText = "",
  emptyIcon = "list",
  pager = null,
  before = null,
} = {}) {
  ensureAdminUiStyle();
  const card = AdminCard({ id, ds, className: "adu-list" });
  if (title) {
    card.append(AdminCardHead({ title, subtitle, count, icon, tools }));
  }
  if (before) {
    card.append(before);
  }
  const cols = template || columns.map((column) => (column.actions ? "auto" : "minmax(0, 1fr)")).join(" ");
  card.style.setProperty("--adu-cols", cols);

  if (loading) {
    const wrap = document.createElement("div");
    wrap.className = "adu-loading";
    wrap.setAttribute("aria-busy", "true");
    wrap.setAttribute("aria-label", "Memuat data");
    for (let index = 0; index < 4; index += 1) {
      wrap.append(text("div", "adu-skeleton", ""));
    }
    card.append(wrap);
    return card;
  }

  if (!rows.length) {
    card.append(AdminEmpty({ title: emptyTitle, text: emptyText, icon: emptyIcon }));
    return card;
  }

  const head = document.createElement("div");
  head.className = "adu-cols";
  head.setAttribute("aria-hidden", "true");
  columns.forEach((column) => {
    const cell = text("span", ["adu-col", column.align ? `is-${column.align}` : "", column.actions ? "is-actions" : ""].filter(Boolean).join(" "), column.label);
    head.append(cell);
  });
  card.append(head);

  const list = document.createElement("ul");
  list.className = "adu-rows";
  rows.forEach((row, index) => {
    const item = document.createElement("li");
    const rowElementId = rowId?.(row, index);
    if (rowElementId) {
      item.id = rowElementId;
    }
    item.className = ["adu-row", rowClassName?.(row) ?? ""].filter(Boolean).join(" ");
    columns.forEach((column, columnIndex) => {
      const cell = document.createElement("div");
      cell.className = [
        "adu-cell",
        columnIndex === 0 ? "is-main" : "",
        column.actions ? "is-actions" : "",
        column.align ? `is-${column.align}` : "",
        column.className ?? "",
      ].filter(Boolean).join(" ");
      if (columnIndex > 0 && !column.actions && !column.hideLabel) {
        cell.dataset.label = column.label;
      }
      const content = column.render(row, index);
      if (content instanceof Node) {
        cell.append(content);
      } else if (content !== null && content !== undefined && content !== "") {
        cell.append(text("span", "adu-cell-text", String(content)));
      } else {
        cell.classList.add("is-empty");
      }
      item.append(cell);
    });
    list.append(item);
  });
  card.append(list);
  if (pager) {
    card.append(pager);
  }
  return card;
}

export function AdminEmpty({ title = "Belum ada data", text: body = "", icon = "list" } = {}) {
  ensureAdminUiStyle();
  const box = document.createElement("div");
  box.className = "adu-empty";
  const badge = document.createElement("span");
  badge.className = "adu-empty-icon";
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  box.append(badge, text("p", "adu-empty-title", title));
  if (body) {
    box.append(text("p", "adu-empty-text", body));
  }
  return box;
}

/**
 * Pagination ringkas: "1–10 dari 54 brand", jumlah baris, nomor halaman.
 * ids: { previous, next, page(n, isCurrent), perPage }
 */
export function AdminPager({
  id = "",
  page = 1,
  totalPages = null,
  totalItems = 0,
  perPage = 10,
  pageSizeOptions = [10, 20, 50, 100],
  itemLabel = "data",
  onChange = null,
  onPerPageChange = null,
  ids = {},
} = {}) {
  ensureAdminUiStyle();
  const total = Math.max(0, Number(totalItems) || 0);
  const size = Math.max(1, Number(perPage) || 10);
  const pages = Math.max(1, Number(totalPages) || Math.ceil(total / size) || 1);
  const current = Math.min(Math.max(1, Number(page) || 1), pages);
  const nav = document.createElement("nav");
  if (id) {
    nav.id = id;
  }
  nav.className = "adu-pager";
  nav.setAttribute("aria-label", "Halaman");

  const from = total ? (current - 1) * size + 1 : 0;
  const to = Math.min(total, current * size);
  nav.append(text("p", "adu-pager-info", total ? `${from}–${to} dari ${formatCount(total)} ${itemLabel}` : `0 ${itemLabel}`));

  const tools = document.createElement("div");
  tools.className = "adu-pager-tools";
  const select = document.createElement("select");
  if (ids.perPage) {
    select.id = ids.perPage;
  }
  select.className = "adu-pager-size";
  select.setAttribute("aria-label", "Jumlah baris per halaman");
  pageSizeOptions.forEach((option) => {
    const node = document.createElement("option");
    node.value = String(option);
    node.textContent = `${option} baris`;
    node.selected = Number(option) === size;
    select.append(node);
  });
  select.addEventListener("change", () => onPerPageChange?.(Number(select.value)));
  tools.append(select);

  const numbers = document.createElement("div");
  numbers.className = "adu-pages";
  numbers.append(pageArrow({ id: ids.previous, label: "Halaman sebelumnya", previous: true, disabled: current <= 1, onClick: () => onChange?.(current - 1) }));
  pageWindow(current, pages).forEach((item) => {
    if (item === "...") {
      numbers.append(text("span", "adu-page-gap", "…"));
      return;
    }
    const isCurrent = item === current;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `adu-page${isCurrent ? " is-current" : ""}`;
    button.textContent = String(item);
    const pageId = typeof ids.page === "function" ? ids.page(item, isCurrent) : "";
    if (pageId) {
      button.id = pageId;
    }
    if (isCurrent) {
      button.setAttribute("aria-current", "page");
      button.disabled = true;
    } else {
      button.setAttribute("aria-label", `Halaman ${item}`);
      button.addEventListener("click", () => onChange?.(item));
    }
    numbers.append(button);
  });
  numbers.append(pageArrow({ id: ids.next, label: "Halaman berikutnya", previous: false, disabled: current >= pages, onClick: () => onChange?.(current + 1) }));
  tools.append(numbers);
  nav.append(tools);
  return nav;
}

/**
 * Tombol aksi ringkas untuk baris daftar. Warna tetap mengikuti aturan
 * tombol (hijau Ya, merah Tidak, biru netral). iconOnly: hanya ikon, label
 * jadi aria-label dan tooltip.
 */
export function adminAction({ id = "", label, icon = "", variant = "", onClick = null, disabled = false, iconOnly = false } = {}) {
  ensureAdminUiStyle();
  const button = Button({ label, variant: variant || "primary", onClick, disabled });
  if (id) {
    button.id = id;
  }
  button.classList.add("adu-btn");
  if (icon) {
    button.prepend(createIcon(icon));
  }
  if (iconOnly) {
    button.classList.add("is-icon");
    button.setAttribute("aria-label", label);
    button.title = label;
    if (button.lastChild?.nodeType === Node.TEXT_NODE) {
      button.lastChild.remove();
    }
  }
  return button;
}

/**
 * Edit, Aktifkan/Nonaktifkan, dan Hapus untuk satu baris master.
 * Id: `${idPrefix}_{edit|toggle|delete}_${noun}_button_desktop_${id}` (sama dengan id lama).
 */
export function adminCrudActions({ idPrefix, noun, id, active = true, onEdit = null, onToggle = null, onDelete = null, toggleLabels = ["Nonaktifkan", "Aktifkan"] } = {}) {
  return adminActions([
    onEdit ? adminAction({ id: `${idPrefix}_edit_${noun}_button_desktop_${id}`, label: "Edit", icon: "edit", variant: "netral", onClick: onEdit }) : null,
    onToggle ? adminAction({
      id: `${idPrefix}_toggle_${noun}_button_desktop_${id}`,
      label: active ? toggleLabels[0] : toggleLabels[1],
      icon: active ? "eyeSlash" : "eye",
      variant: active ? "tidak" : "ya",
      onClick: onToggle,
    }) : null,
    onDelete ? adminAction({ id: `${idPrefix}_delete_${noun}_button_desktop_${id}`, label: "Hapus", icon: "trash", variant: "tidak", onClick: onDelete, iconOnly: true }) : null,
  ]);
}

/** Label Aktif / Nonaktif. */
export function adminStatusPill(status, labels = ["Aktif", "Nonaktif"]) {
  return adminPill(status === "active" ? labels[0] : labels[1], status === "active" ? "success" : "neutral");
}

/** Pagination dengan id lama: `${prefix}_pagination_{previous|next}_button`, `${prefix}_rows_per_page_input`. */
export function adminPagerFor(prefix, { page, perPage, totalItems, itemLabel, onPageChange, onPerPageChange, pageSizeOptions } = {}) {
  return AdminPager({
    id: `${prefix}_pagination_section`,
    page,
    perPage,
    totalItems,
    itemLabel,
    pageSizeOptions,
    onChange: onPageChange,
    onPerPageChange,
    ids: {
      previous: `${prefix}_pagination_previous_button`,
      next: `${prefix}_pagination_next_button`,
      page: (target, isCurrent) => (isCurrent ? `${prefix}_pagination_page_current_${target}` : `${prefix}_pagination_page_button_${target}`),
      perPage: `${prefix}_rows_per_page_input`,
    },
  });
}

/** Kelompok tombol aksi baris. */
export function adminActions(buttons = []) {
  const wrap = document.createElement("div");
  wrap.className = "adu-actions";
  wrap.append(...buttons.filter(Boolean));
  return wrap;
}

/** Label status kecil. tone: success | warning | danger | info | violet | neutral | count */
export function adminPill(label, tone = "neutral") {
  ensureAdminUiStyle();
  const pill = text("span", `adu-pill is-${tone}`, label);
  return pill;
}

export function adminPills(pills = []) {
  const wrap = document.createElement("div");
  wrap.className = "adu-pills";
  wrap.append(...pills.filter(Boolean));
  return wrap;
}

/**
 * Isi kolom pertama: ikon/gambar/inisial, judul, baris kecil di bawahnya.
 * lead: { icon } | { image, alt } | { initials }
 */
export function adminMain({ lead = null, title = "", subtitle = "", meta = [], extra = null } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "adu-main";
  if (lead) {
    const badge = document.createElement("span");
    badge.className = "adu-lead";
    if (lead.image) {
      badge.classList.add("is-image");
      const image = document.createElement("img");
      image.src = lead.image;
      image.alt = lead.alt ?? "";
      image.loading = "lazy";
      image.decoding = "async";
      // Gambar yang gagal dimuat diganti ikon, bukan kotak putih kosong.
      image.addEventListener("error", () => {
        badge.classList.remove("is-image");
        badge.classList.add("is-missing");
        badge.replaceChildren(createIcon(lead.fallbackIcon || "image"));
      }, { once: true });
      badge.append(image);
    } else if (lead.initials) {
      badge.classList.add("is-initials");
      badge.textContent = lead.initials;
    } else if (lead.icon) {
      badge.append(createIcon(lead.icon));
      if (lead.placeholder) {
        badge.classList.add("is-missing");
        badge.append(text("span", "adu-lead-text", lead.placeholder));
      }
    }
    if (lead.wide) {
      badge.classList.add("is-wide");
    }
    wrap.append(badge);
  }
  const copy = document.createElement("div");
  copy.className = "adu-main-copy";
  copy.append(text("p", "adu-main-title", title));
  if (subtitle) {
    // Satu baris; teks lengkap (mis. email panjang) tetap terbaca lewat tooltip.
    const sub = text("p", "adu-main-sub", subtitle);
    sub.title = subtitle;
    copy.append(sub);
  }
  // Item meta boleh berupa { icon, text }: baris berikon tidak memakai titik
  // pemisah, jadi tetap rapi saat terlipat ke baris berikutnya.
  const metaItems = meta.filter((item) => item !== null && item !== undefined && item !== "" && !(typeof item === "object" && !(item instanceof Node) && !item.text));
  if (metaItems.length) {
    const line = document.createElement("p");
    line.className = "adu-meta";
    metaItems.forEach((item) => {
      if (item instanceof Node) {
        line.append(item);
      } else if (typeof item === "object") {
        line.classList.add("has-icons");
        const part = document.createElement("span");
        part.className = "adu-meta-item";
        if (item.icon) {
          part.append(createIcon(item.icon));
        }
        part.append(text("span", "", String(item.text)));
        line.append(part);
      } else {
        line.append(text("span", "", String(item)));
      }
    });
    copy.append(line);
  }
  if (extra) {
    copy.append(extra);
  }
  wrap.append(copy);
  return wrap;
}

/** Dua baris teks dalam satu sel: utama dan keterangan. */
export function adminStack(primary = "", secondary = "", { strong = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "adu-stack";
  wrap.append(text("span", strong ? "adu-stack-main is-strong" : "adu-stack-main", primary || "-"));
  if (secondary) {
    wrap.append(text("span", "adu-stack-sub", secondary));
  }
  return wrap;
}

/** Pesan galat / info di atas daftar. */
export function adminMessage({ id = "", text: body = "", tone = "danger" } = {}) {
  ensureAdminUiStyle();
  const box = text("p", `adu-msg is-${tone}`, body);
  if (id) {
    box.id = id;
  }
  box.setAttribute("role", tone === "danger" ? "alert" : "status");
  return box;
}

/** Inisial nama untuk avatar. */
export function adminInitials(value = "") {
  const source = String(value || "").trim();
  if (!source) {
    return "?";
  }
  const words = source.replace(/@.*$/, "").split(/[\s._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

export function formatCount(value) {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
}

function pageArrow({ id, label, previous, disabled, onClick }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `adu-page-arrow${previous ? " is-prev" : ""}`;
  if (id) {
    button.id = id;
  }
  button.disabled = disabled;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createIcon("chevronRight"));
  if (!disabled) {
    button.addEventListener("click", onClick);
  }
  return button;
}

/** 1 … 4 5 6 … 20: halaman pertama, terakhir, dan dua di sekitar halaman ini. */
function pageWindow(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) {
    items.push("...");
  }
  for (let value = start; value <= end; value += 1) {
    items.push(value);
  }
  if (end < total - 1) {
    items.push("...");
  }
  items.push(total);
  return items;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

const ADMIN_UI_CSS = `
  .adu {
    --adu-c: var(--pb-brand-primary, #1e81b0);
    --adu-text: #111827; --adu-muted: #6b7280; --adu-line: #eee8e1; --adu-soft: #f6f3ef;
    display: grid; gap: 1rem; min-width: 0; container: adu / inline-size; color: var(--adu-text);
  }

  /* Judul halaman */
  .adu-head { display: grid; gap: 0.875rem; padding: 0.25rem 0.125rem 0; }
  .adu-head-copy { min-width: 0; }
  .adu-title { margin: 0; font-size: 1.5rem; line-height: 1.2; font-weight: 800; letter-spacing: -0.01em; }
  .adu-sub { margin: 0.375rem 0 0; max-width: 46rem; font-size: 0.8125rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-head-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .adu-head-actions > button, .adu-head-actions > a { flex: 1 1 auto; min-height: 2.625rem; }

  .adu-card {
    min-width: 0; background: #ffffff; border: 1px solid var(--adu-line); border-radius: 1.25rem;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 18px 40px -28px rgba(15, 23, 42, 0.28);
  }
  .adu-card-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem 0.75rem; padding: 1rem 1rem 0.875rem; }
  .adu-card-head-copy { display: grid; gap: 0.25rem; min-width: 0; }
  .adu-card-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
  .adu-card-icon {
    display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem; flex: none; font-size: 0.8125rem;
    color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 11%, #ffffff);
  }
  .adu-card-title { margin: 0; font-size: 0.9375rem; line-height: 1.35; font-weight: 700; }
  .adu-card-sub { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-card-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .adu-card-body { display: grid; gap: 0.875rem; padding: 0 1rem 1rem; }

  /* Ringkasan: petak berwarna, dua kolom di area sempit. */
  .adu-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; margin: 0; }
  .adu-stat {
    position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 0.375rem; align-content: start;
    min-width: 0; margin: 0; padding: 0.875rem 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
    background: linear-gradient(135deg, var(--adu-from) 0%, var(--adu-to) 100%);
    box-shadow: 0 14px 26px -18px var(--adu-from);
  }
  .adu-stat[data-tone="brand"] { --adu-from: color-mix(in srgb, var(--adu-c) 78%, #000000); --adu-to: var(--adu-c); }
  .adu-stat[data-tone="orange"] { --adu-from: #c2410c; --adu-to: #e11d48; }
  .adu-stat[data-tone="violet"] { --adu-from: #4338ca; --adu-to: #7c3aed; }
  .adu-stat[data-tone="green"] { --adu-from: #047857; --adu-to: #0f766e; }
  .adu-stat[data-tone="amber"] { --adu-from: #92400e; --adu-to: #b45309; }
  .adu-stat[data-tone="sky"] { --adu-from: #075985; --adu-to: #0369a1; }
  .adu-stat[data-tone="rose"] { --adu-from: #9f1239; --adu-to: #be123c; }
  .adu-stat[data-tone="slate"] { --adu-from: #1f2937; --adu-to: #475569; }
  .adu-stat::before {
    content: ""; position: absolute; z-index: -1; top: -4.5rem; right: -3rem; width: 10rem; height: 10rem; border-radius: 999px;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%); pointer-events: none;
  }
  .adu-stat-label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.75rem; line-height: 1.3; font-weight: 600; }
  .adu-stat-icon {
    flex: none; display: grid; place-items: center; width: 1.625rem; height: 1.625rem; border-radius: 0.5rem;
    background: rgba(255, 255, 255, 0.2); font-size: 0.75rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
  }
  .adu-stat-value { margin: 0; font-size: 1.5rem; line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  /* Lebar petak = wadah: nominal panjang mengecil mengikuti lebar petak. */
  .adu-stat { container-type: inline-size; }
  .adu-stat-value.is-long { font-size: clamp(0.9375rem, 10cqi, 1.375rem); line-height: 1.4; white-space: nowrap; overflow-wrap: normal; }
  .adu-stat.is-link { cursor: pointer; transition: transform 150ms, box-shadow 150ms; }
  .adu-stat.is-link:hover { transform: translateY(-1px); box-shadow: 0 18px 30px -18px var(--adu-from); }
  .adu-stat.is-link:focus-visible { outline: 3px solid color-mix(in srgb, var(--adu-from) 45%, #ffffff); outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { .adu-stat.is-link:hover { transform: none; } }
  .adu-stat-hint { margin: 0; font-size: 0.6875rem; line-height: 1.4; opacity: 0.88; }
  .adu-stat-mark {
    position: absolute; z-index: -1; right: -0.5rem; bottom: -1rem; font-size: 4.25rem; line-height: 1;
    color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
  }

  /* Saring */
  .adu-filter { display: grid; gap: 0.625rem; padding: 0.875rem; }
  .adu-filter-lead { min-width: 0; }
  .adu-search { position: relative; min-width: 0; }
  .adu-search > i { position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%); color: var(--adu-muted); font-size: 0.8125rem; pointer-events: none; }
  .adu-search > input { padding-left: 2.375rem; }
  .adu .adu-control { min-height: 2.75rem; max-height: none; font-size: 0.8125rem; }
  .adu-selects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
  .adu-filter[data-selects="1"] .adu-selects { grid-template-columns: minmax(0, 1fr); }
  .adu-filter-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
  .adu-filter-actions > button { min-height: 2.75rem; }

  /* Pilihan berbentuk tab (mis. level user, status paket). */
  .adu-tabs { display: flex; flex-wrap: wrap; gap: 0.375rem; min-width: 0; }
  .adu-tab {
    display: inline-flex; align-items: center; gap: 0.4rem; min-height: 2.25rem; padding: 0 0.875rem; border-radius: 999px;
    border: 1px solid var(--adu-line); background: #ffffff; color: #374151; font-size: 0.75rem; font-weight: 600; cursor: pointer;
    transition: background-color 150ms, color 150ms, border-color 150ms;
  }
  .adu-tab:hover { background: var(--adu-soft); }
  .adu-tab.is-active { border-color: transparent; color: #ffffff; background: var(--adu-c); }
  .adu-tab-count {
    display: inline-grid; place-items: center; min-width: 1.25rem; height: 1.25rem; padding: 0 0.3rem; border-radius: 999px;
    font-size: 0.625rem; font-weight: 700; background: var(--adu-soft); color: #44403c;
  }
  .adu-tab.is-active .adu-tab-count { background: rgba(255, 255, 255, 0.22); color: #ffffff; }

  /* Label status */
  .adu-pills { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.375rem; min-width: 0; }
  .adu-pills.is-column { flex-direction: column; flex-wrap: nowrap; }
  .adu-pill {
    display: inline-flex; align-items: center; gap: 0.3rem; min-height: 1.5rem; padding: 0 0.5625rem; border-radius: 999px;
    font-size: 0.6875rem; line-height: 1.2; font-weight: 600; white-space: nowrap; background: var(--adu-soft); color: #44403c;
  }
  .adu-pill.is-success { background: #e7f6ee; color: #166534; }
  .adu-pill.is-warning { background: #fff1e6; color: #9a3412; }
  .adu-pill.is-danger { background: #fdecec; color: #991b1b; }
  .adu-pill.is-info { background: #e8f3fa; color: #075985; }
  .adu-pill.is-violet { background: #eef0ff; color: #3730a3; }
  .adu-pill.is-count { background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); color: color-mix(in srgb, var(--adu-c) 80%, #000000); }

  /* Daftar */
  .adu-list { container: adulist / inline-size; overflow: hidden; }
  .adu-cols { display: none; }
  .adu-rows { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--adu-line); }
  .adu-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.625rem; padding: 0.875rem 1rem; border-bottom: 1px solid var(--adu-line); transition: background-color 150ms; }
  .adu-row:last-child { border-bottom: 0; }
  .adu-row:hover { background: #fcfbf9; }
  .adu-row.is-muted .adu-main-title { color: #6b7280; }
  .adu-row.is-selected { background: color-mix(in srgb, var(--adu-c) 7%, #ffffff); box-shadow: inset 3px 0 0 var(--adu-c); }
  .adu-cell { min-width: 0; font-size: 0.8125rem; line-height: 1.45; overflow-wrap: anywhere; }
  .adu-cell[data-label] { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
  .adu-cell[data-label]::before { content: attr(data-label); font-size: 0.75rem; color: var(--adu-muted); }
  .adu-cell.is-empty[data-label] { display: none; }
  .adu-cell.is-actions { padding-top: 0.125rem; }
  .adu-cell-text { display: block; }
  .adu-cell > .adu-pill { justify-self: start; width: fit-content; }
  .adu-main { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.75rem; align-items: center; min-width: 0; }
  .adu-main:not(:has(.adu-lead)) { grid-template-columns: minmax(0, 1fr); }
  .adu-lead {
    display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem; flex: none; overflow: hidden;
    font-size: 0.875rem; color: color-mix(in srgb, var(--adu-c) 82%, #000000); background: color-mix(in srgb, var(--adu-c) 11%, #ffffff);
  }
  .adu-lead.is-initials { border-radius: 999px; font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.02em; }
  .adu-lead.is-image { background: var(--adu-soft); box-shadow: inset 0 0 0 1px var(--adu-line); }
  .adu-lead.is-image img { width: 100%; height: 100%; object-fit: contain; padding: 0.25rem; }
  .adu-lead.is-wide { width: 5rem; height: 3.25rem; border-radius: 0.625rem; }
  .adu-lead.is-wide img { object-fit: cover; padding: 0; }
  .adu-lead.is-missing { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.1875rem; color: #a8a29e; background: var(--adu-soft); box-shadow: inset 0 0 0 1px var(--adu-line); }
  .adu-lead-text { font-size: 0.5625rem; line-height: 1.1; font-weight: 600; text-align: center; color: #8a817a; }
  .adu-main-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .adu-main-title {
    margin: 0; font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .adu-main-sub { margin: 0; font-size: 0.75rem; line-height: 1.4; color: var(--adu-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .adu-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.125rem 0.5rem; margin: 0.125rem 0 0; font-size: 0.75rem; color: var(--adu-muted); }
  .adu-meta > * + *::before { content: "·"; margin-right: 0.5rem; color: #c4bcb2; }
  .adu-meta.has-icons { gap: 0.1875rem 0.875rem; }
  .adu-meta.has-icons > * + *::before { content: none; }
  .adu-meta-item { display: inline-flex; align-items: center; gap: 0.3125rem; min-width: 0; }
  .adu-meta-item > i { flex: none; font-size: 0.625rem; color: #a8a29e; }
  .adu-stack { display: grid; gap: 0.125rem; min-width: 0; }
  .adu-stack-main { font-size: 0.8125rem; color: var(--adu-text); }
  .adu-stack-main.is-strong { font-weight: 700; }
  .adu-stack-sub { font-size: 0.75rem; color: var(--adu-muted); }
  .adu-actions { display: flex; flex-wrap: wrap; gap: 0.375rem; min-width: 0; }
  .adu-empty { display: grid; justify-items: center; gap: 0.375rem; padding: 2.5rem 1.25rem; text-align: center; border-top: 1px solid var(--adu-line); }
  .adu-empty-icon {
    display: grid; place-items: center; width: 3rem; height: 3rem; margin-bottom: 0.25rem; border-radius: 999px;
    color: color-mix(in srgb, var(--adu-c) 80%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); font-size: 1.125rem;
  }
  .adu-empty-title { margin: 0; font-size: 0.9375rem; font-weight: 700; }
  .adu-empty-text { margin: 0; max-width: 28rem; font-size: 0.8125rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-loading { border-top: 1px solid var(--adu-line); padding: 0.375rem 0; }
  .adu-skeleton { height: 3.75rem; margin: 0.625rem 1rem; border-radius: 0.875rem; background: var(--adu-soft); animation: adu-pulse 1.4s ease-in-out infinite; }
  @keyframes adu-pulse { 50% { opacity: 0.55; } }
  @media (prefers-reduced-motion: reduce) { .adu-skeleton { animation: none; } }

  /* Tombol aksi ringkas (di atas kelas tombol bawaan). */
  .adu .adu-btn, .adu-btn.adu-btn { min-height: 2rem; padding: 0 0.75rem; gap: 0.375rem; border-radius: 0.625rem; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
  .adu .adu-btn > i, .adu-btn.adu-btn > i { font-size: 0.6875rem; }
  .adu .adu-btn.is-icon, .adu-btn.adu-btn.is-icon { width: 2rem; padding: 0; }

  /* Pagination */
  .adu-pager {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem 0.75rem;
    padding: 0.75rem 1rem; border-top: 1px solid var(--adu-line); font-size: 0.75rem; color: var(--adu-muted);
  }
  .adu-pager-info { margin: 0; font-variant-numeric: tabular-nums; }
  .adu-pager-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .adu-pager-size {
    min-height: 2.125rem; padding: 0 1.75rem 0 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.75rem;
    background-color: #ffffff; font-size: 0.75rem; color: var(--adu-text);
  }
  .adu-pages { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
  .adu-page, .adu-page-arrow {
    display: grid; place-items: center; min-width: 2.125rem; height: 2.125rem; padding: 0 0.5rem; border-radius: 999px; border: 0;
    font-size: 0.75rem; font-weight: 600; font-variant-numeric: tabular-nums; color: #374151; background: transparent; cursor: pointer;
    transition: background-color 150ms, color 150ms, opacity 150ms;
  }
  .adu-page:hover:not(:disabled) { background: var(--adu-soft); }
  .adu-page.is-current { color: #ffffff; background: var(--adu-c); cursor: default; }
  .adu-page-arrow { color: #ffffff; background: var(--adu-c); padding: 0; width: 2.125rem; }
  .adu-page-arrow:disabled { opacity: 0.35; cursor: not-allowed; }
  .adu-page-arrow.is-prev i { transform: scaleX(-1); }
  .adu-page-gap { padding: 0 0.125rem; color: #9ca3af; }
  .adu-page:focus-visible, .adu-page-arrow:focus-visible, .adu-tab:focus-visible, .adu-pager-size:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 2px; }

  .adu-msg { margin: 0; padding: 0.75rem 1rem; border-radius: 0.875rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; }
  .adu-msg.is-danger { background: #fdecec; color: #991b1b; }
  .adu-msg.is-warning { background: #fff7ed; color: #9a3412; }
  .adu-msg.is-info { background: #e8f3fa; color: #075985; }
  .adu-msg.is-success { background: #e7f6ee; color: #166534; }

  /* Formulir di dalam kartu */
  .adu-form-grid { display: grid; gap: 0.875rem; min-width: 0; }
  .adu-field { display: grid; gap: 0.375rem; min-width: 0; font-size: 0.75rem; font-weight: 600; color: #374151; }
  .adu-field-hint { margin: 0; font-size: 0.6875rem; font-weight: 400; line-height: 1.45; color: var(--adu-muted); }
  .adu-form-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; padding-top: 0.875rem; border-top: 1px solid var(--adu-line); }
  .adu-form-actions > button { min-height: 2.625rem; }

  /* Isi sel yang lebih tenang (keterangan panjang). */
  .adu-cell.is-soft { font-size: 0.75rem; color: var(--adu-muted); }
  .adu-stack-section { display: grid; gap: 1rem; min-width: 0; }

  /* Urutan menu (Master Sidebar): kartu yang bisa digeser. */
  .adu-reorder { display: grid; gap: 0.5rem; padding: 0 1rem 1rem; }
  .adu-reorder[hidden] { display: none; }
  .adu-reorder-item {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.75rem;
    padding: 0.625rem 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff;
    text-align: left; cursor: grab; transition: box-shadow 150ms, opacity 150ms;
  }
  .adu-reorder-item:hover { box-shadow: 0 6px 16px -10px rgba(15, 23, 42, 0.35); }
  .adu-reorder-item:active { cursor: grabbing; }
  .adu-reorder-item.is-dragging { opacity: 0.5; }
  .adu-reorder-item.is-over { box-shadow: 0 0 0 2px color-mix(in srgb, var(--adu-c) 40%, #ffffff); }
  .adu-reorder-handle {
    display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem; font-size: 0.75rem;
    color: color-mix(in srgb, var(--adu-c) 82%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff);
  }
  .adu-reorder-copy { display: grid; gap: 0.0625rem; min-width: 0; }
  .adu-reorder-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8125rem; font-weight: 700; }
  .adu-reorder-route { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.6875rem; color: var(--adu-muted); }
  .adu-reorder-empty { margin: 0; padding: 1.25rem 1rem; border: 1px dashed var(--adu-line); border-radius: 0.875rem; font-size: 0.75rem; color: var(--adu-muted); }

  /* Slider: tombol naik/turun di kolom Urutan. Font ikon tidak punya panah
     atas/bawah, jadi panah kiri/kanan diputar. */
  .adsl-order { display: inline-flex; align-items: center; gap: 0.375rem; }
  .adsl-order-value { min-width: 1.5rem; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
  .adsl-move.is-up i, .adsl-move.is-down i { transform: rotate(90deg); }
  /* Konfigurasi WEB */
  .awc-grid { display: grid; gap: 1rem; align-items: start; min-width: 0; }
  .awc-icon {
    display: grid; place-items: center; width: 6rem; height: 6rem; flex-shrink: 0; overflow: hidden;
    border: 1px solid var(--adu-line); border-radius: 1.25rem; background: #ffffff; font-size: 1.75rem; color: #9ca3af;
  }
  .awc-icon img { width: 100%; height: 100%; object-fit: contain; padding: 0.5rem; }
  .awc-icon.is-small { width: 3.5rem; height: 3.5rem; border-radius: 1rem; font-size: 1.25rem; }
  /* Logo dan favicon berdampingan di layar lebar */
  .awc-uploads { display: grid; gap: 0.75rem; min-width: 0; }
  .awc-icon.is-favicon { width: 4.5rem; height: 4.5rem; border-radius: 1rem; }
  .awc-icon.is-favicon img { padding: 0.375rem; }
  @container adu (min-width: 760px) {
    .awc-uploads { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .awc-uploads .awc-drop { flex-direction: column; align-items: flex-start; }
    .awc-uploads .awc-drop-copy { flex: none; width: 100%; }
  }
  .awc-drop {
    display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; padding: 1rem;
    border: 1.5px dashed color-mix(in srgb, var(--adu-c) 30%, #ffffff); border-radius: 1.125rem;
    background: color-mix(in srgb, var(--adu-c) 4%, #ffffff); transition: background 150ms, border-color 150ms;
  }
  .awc-drop.is-drag { border-color: var(--adu-c); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); }
  .awc-drop-copy { display: grid; gap: 0.375rem; flex: 1 1 16rem; min-width: 0; }
  .awc-drop-title { margin: 0; font-size: 0.875rem; font-weight: 700; color: var(--adu-text); }
  .awc-drop-text { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .awc-drop-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; padding-top: 0.25rem; }
  .awc-preview-body { gap: 0.75rem; }
  .awc-preview-brand { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
  .awc-preview-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .awc-preview-name { margin: 0; font-size: 1rem; font-weight: 800; color: var(--adu-text); overflow-wrap: anywhere; }
  .awc-preview-tagline { margin: 0; font-size: 0.75rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .awc-preview-line {
    display: inline-flex; align-items: center; gap: 0.5rem; width: fit-content; margin: 0; padding: 0.5rem 0.875rem; border-radius: 999px;
    background: #16a34a; font-size: 0.75rem; font-weight: 700; color: #ffffff;
  }
  .awc-preview-line > i { font-size: 0.875rem; }
  .awc-preview-block { display: grid; gap: 0.375rem; min-width: 0; padding-bottom: 0.75rem; border-bottom: 1px dashed var(--adu-line); }
  .awc-preview-block:last-child { padding-bottom: 0; border-bottom: 0; }
  .awc-preview-label { margin: 0; font-size: 0.6875rem; font-weight: 600; color: var(--adu-muted); }
  .awc-tabbar { display: flex; padding: 0.375rem 0.5rem 0; border-radius: 0.625rem 0.625rem 0 0; background: #e7e2dc; }
  .awc-tab {
    display: flex; align-items: center; gap: 0.5rem; min-width: 0; max-width: 15rem; padding: 0.4375rem 0.625rem;
    border-radius: 0.5rem 0.5rem 0 0; background: #ffffff; font-size: 0.75rem; color: #374151;
  }
  .awc-tab > i { flex: none; font-size: 0.625rem; color: #a8a29e; }
  .awc-tab-icon { flex: none; display: grid; place-items: center; width: 1rem; height: 1rem; overflow: hidden; font-size: 0.75rem; color: var(--adu-c); }
  .awc-tab-icon img { width: 100%; height: 100%; object-fit: contain; }
  .awc-tab-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .awc-preview .adu-card-head .adu-pill[hidden] { display: none; }
  /* Meta halaman utama: gambar 1200 x 630, judul, deskripsi */
  .awc-meta { display: grid; gap: 0.875rem; min-width: 0; padding-top: 1rem; border-top: 1px solid var(--adu-line); }
  .awc-meta-head { display: grid; gap: 0.25rem; min-width: 0; }
  .awc-meta-title { margin: 0; font-size: 0.9375rem; font-weight: 800; color: var(--adu-text); }
  .awc-meta-note { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .awc-share-thumb {
    display: grid; place-items: center; flex-shrink: 0; width: min(100%, 15rem); aspect-ratio: 1200 / 630; overflow: hidden;
    border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff; font-size: 1.75rem; color: #9ca3af;
  }
  .awc-share-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .awc-textarea { min-height: 5rem; resize: vertical; line-height: 1.5; }
  .awc-counter { justify-self: end; font-variant-numeric: tabular-nums; }
  .awc-wa { display: grid; gap: 0.375rem; max-width: 20rem; padding: 0.25rem 0.25rem 0.5rem; border-radius: 0.75rem; background: #d9fdd3; }
  .awc-wa-card { display: grid; overflow: hidden; border-radius: 0.5rem; background: #cfe9c7; }
  .awc-wa-image { aspect-ratio: 1200 / 630; overflow: hidden; background: #e5e7eb; }
  .awc-wa-image[hidden] { display: none; }
  .awc-wa-image img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .awc-wa-copy { display: grid; gap: 0.125rem; min-width: 0; padding: 0.5rem 0.625rem; }
  .awc-wa-title { margin: 0; font-size: 0.8125rem; font-weight: 700; color: #111b21; overflow-wrap: anywhere; }
  .awc-wa-desc {
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    margin: 0; font-size: 0.75rem; line-height: 1.4; color: #3b4a54; overflow-wrap: anywhere;
  }
  .awc-wa-domain { margin: 0; font-size: 0.6875rem; color: #667781; }
  .awc-wa-link { margin: 0; padding: 0 0.375rem; font-size: 0.75rem; color: #027eb5; overflow-wrap: anywhere; }
  @container adu (min-width: 900px) {
    .awc-grid { grid-template-columns: minmax(0, 1.7fr) minmax(16rem, 1fr); }
  }

  /* Tautan yang tampil seperti tombol kecil (bukti transfer). */
  .adu-linkbtn {
    display: inline-flex; align-items: center; gap: 0.375rem; width: fit-content; max-width: 100%; margin-top: 0.25rem;
    padding: 0.3125rem 0.625rem; border-radius: 0.625rem; font-size: 0.75rem; font-weight: 600; text-decoration: none;
    color: color-mix(in srgb, var(--adu-c) 86%, #000000); background: color-mix(in srgb, var(--adu-c) 9%, #ffffff);
  }
  .adu-linkbtn:hover { background: color-mix(in srgb, var(--adu-c) 15%, #ffffff); }
  .adu-linkbtn:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 2px; }
  .adu-main-copy > .adu-pills { margin-top: 0.375rem; }

  /* User Management: kolom kontak + modal Detail (di luar .adu, jadi variabelnya diulang) */
  .adusr-showroom { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adud {
    --adu-c: var(--pb-brand-primary, #1e81b0);
    --adu-text: #111827; --adu-muted: #6b7280; --adu-line: #eee8e1; --adu-soft: #f6f3ef;
    display: grid; gap: 0.875rem; min-width: 0; color: var(--adu-text);
  }
  .adud-head { display: flex; align-items: flex-start; gap: 0.875rem; min-width: 0; }
  .adud-avatar {
    flex: none; display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px;
    font-size: 0.9375rem; font-weight: 700; color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 12%, #ffffff);
  }
  .adud-head-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .adud-head-copy > .adu-pills { margin-top: 0.375rem; }
  .adud-name { margin: 0; font-size: 1.0625rem; line-height: 1.3; font-weight: 700; overflow-wrap: anywhere; }
  .adud-email { margin: 0; font-size: 0.8125rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .adud-block { display: grid; gap: 0.5rem; padding: 0.875rem 1rem; border: 1px solid var(--adu-line); border-radius: 1rem; background: #ffffff; }
  .adud-block-title { margin: 0; font-size: 0.75rem; font-weight: 700; color: #57534e; }
  .adud-facts { display: grid; gap: 0.625rem 1.25rem; margin: 0; }
  .adud-fact { display: grid; gap: 0.0625rem; min-width: 0; }
  .adud-fact dt { font-size: 0.75rem; color: var(--adu-muted); }
  .adud-fact dd { margin: 0; font-size: 0.8125rem; font-weight: 600; overflow-wrap: anywhere; }
  .adud-actions { display: grid; gap: 0.625rem; }
  .adud-buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .adud-buttons > .adu-btn { min-height: 2.5rem; padding: 0 1rem; font-size: 0.8125rem; }
  .adud-note { margin: 0; padding: 0.5rem 0.75rem; border-radius: 0.625rem; background: #fff7e6; font-size: 0.75rem; line-height: 1.5; color: #92400e; }
  @media (min-width: 560px) {
    .adud-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .adud-fact.is-wide { grid-column: 1 / -1; }
  }

  /* Settlements */
  .adst-clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adst-clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }

  /* Tagihan Berulang */
  .admdue-warn { font-size: 0.75rem; font-weight: 600; color: #b91c1c; }
  .admdue-row.is-inactive { background: #fcfbfa; }
  .admdue-row.is-inactive .adu-lead { color: #9ca3af; background: #f1efec; }
  .admdue-total { margin-top: 0.125rem; font-size: 0.8125rem; font-weight: 700; color: var(--adu-text); }
  .admdue-quote { font-size: 0.75rem; font-style: italic; color: #57534e; overflow-wrap: anywhere; }
  .admdue-late { width: fit-content; margin-top: 0.125rem; font-size: 0.75rem; font-weight: 600; color: #b45309; }
  .admdue-late.is-bad { color: #b91c1c; }
  .admdue-notes {
    grid-column: 1 / -1; display: grid; gap: 0.25rem; min-width: 0; padding: 0.5rem 0.75rem; border-radius: 0.625rem;
    background: #fdf2f2; box-shadow: inset 3px 0 0 #dc2626; font-size: 0.75rem; line-height: 1.5; color: #7f1d1d;
  }
  .admdue-notes p { margin: 0; overflow-wrap: anywhere; }
  .admdue-notes strong { font-weight: 700; }
  /* Di HP (satu kolom) alasan tampil sebelum tombol, bukan sesudahnya. */
  @container adulist (max-width: 759.98px) {
    .admdue-notes { order: 1; }
    .adu-row:has(> .admdue-notes) > .adu-cell.is-actions { order: 2; }
    .admdue-history-panel { order: 3; }
  }
  .admdue-history-panel { grid-column: 1 / -1; min-width: 0; }
  .admdue-history { display: grid; gap: 0.5rem; padding: 0.75rem; border-radius: 0.875rem; background: var(--adu-soft); }
  .admdue-history-empty { margin: 0; font-size: 0.75rem; color: var(--adu-muted); }
  .admdue-history-row {
    display: grid; gap: 0.25rem; padding: 0.625rem 0.75rem 0.625rem 0.9375rem; border: 1px solid var(--adu-line); border-radius: 0.75rem;
    background: #ffffff; font-size: 0.75rem; color: #4b5563; box-shadow: inset 3px 0 0 var(--admdue-tone, #d6d3d1);
  }
  .admdue-history-row[data-tone="ok"] { --admdue-tone: #16a34a; }
  .admdue-history-row[data-tone="bad"] { --admdue-tone: #dc2626; }
  .admdue-history-row p { margin: 0; }
  .admdue-history-row .is-strong { font-weight: 700; color: var(--adu-text); }
  .admdue-history-row .is-soft { color: var(--adu-muted); }
  .admdue-history-top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; }
  .admdue-history-title { font-size: 0.8125rem; font-weight: 700; color: var(--adu-text); }
  @container adu (min-width: 900px) {
    .admdue-history { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .adcars-note { margin: 0.25rem 0 0; font-size: 0.75rem; font-weight: 600; color: color-mix(in srgb, var(--adu-c) 80%, #000000); }

  /* Profil Saya (admin) */
  .prf-grid { display: grid; gap: 1rem; align-items: start; min-width: 0; }
  .prf-identity { display: grid; gap: 1rem; padding: 1.25rem; }
  .prf-identity-top { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; min-width: 0; }
  .prf-identity-copy { display: grid; gap: 0.25rem; flex: 1 1 10rem; min-width: 0; }
  .prf-identity-copy > .adu-pills { margin-top: 0.375rem; }
  .prf-identity-name { margin: 0; font-size: 1.125rem; font-weight: 800; line-height: 1.3; color: var(--adu-text); overflow-wrap: anywhere; }
  .prf-identity-email { margin: 0; font-size: 0.8125rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .prf-dates { display: grid; gap: 0.5rem; margin: 0; padding: 0.75rem 0.875rem; border-radius: 0.875rem; background: var(--adu-soft); }
  .prf-date { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 0.75rem; font-size: 0.75rem; }
  .prf-date dt { display: inline-flex; align-items: center; gap: 0.4375rem; color: var(--adu-muted); }
  .prf-date dt > i { font-size: 0.6875rem; color: #a8a29e; }
  .prf-date dd { margin: 0; font-weight: 600; color: #374151; font-variant-numeric: tabular-nums; }
  .prf-identity-foot { display: flex; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--adu-line); }
  .prf-identity-foot > button:not([hidden]) { min-height: 2.375rem; padding-inline: 1rem; }
  .prf-details { display: grid; gap: 1rem; min-width: 0; }
  .prf-facts { margin: 0; display: grid; gap: 0.75rem; }
  .prf-fact {
    display: flex; align-items: center; gap: 0.75rem; min-width: 0; padding: 0.75rem 0.875rem;
    border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff;
  }
  .prf-fact-icon {
    flex: none; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; font-size: 0.8125rem;
    color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff);
  }
  .prf-fact-copy { display: grid; gap: 0.0625rem; min-width: 0; }
  .prf-fact dt { font-size: 0.75rem; color: var(--adu-muted); }
  .prf-fact dd { margin: 0; font-size: 0.875rem; font-weight: 600; color: var(--adu-text); overflow-wrap: anywhere; }
  @container adu (min-width: 640px) {
    .prf-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container adu (min-width: 900px) {
    .prf-grid { grid-template-columns: minmax(16rem, 21rem) minmax(0, 1fr); }
    .prf-identity-top { flex-direction: column; align-items: flex-start; }
    .prf-identity-copy { flex: none; width: 100%; }
  }

  /* Master Harga */
  .adpr-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0 1rem 1rem; }
  .adpr-search-form { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 0.5rem; flex: 1 1 22rem; max-width: 34rem; min-width: 0; }
  .adpr-search-form > button { min-height: 2.75rem; }
  .adpr-notice { margin: 0 1rem 1rem; }
  .adpr-grid { display: grid; gap: 1rem; padding: 0 1rem 1rem; }
  .adpr-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; width: 100%; }
  .adpr-card-actions-side { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-left: auto; }
  .adpr-addon-grid { display: grid; gap: 1rem; }
  .adpr-destination-actions { justify-content: space-between; align-items: center; }
  .adpr-destination-preview {
    display: flex; flex-wrap: wrap; gap: 0.25rem 0.5rem; flex: 1 1 18rem; margin: 0; padding: 0.5rem 0.75rem;
    border-radius: 0.75rem; background: var(--adu-soft); font-size: 0.75rem; color: #57534e;
  }
  .adpr-destination-preview-label { font-weight: 600; color: var(--adu-muted); }
  .adpr-destination-preview-value { font-weight: 600; color: var(--adu-text); }
  .adpr-destination-preview-empty { font-style: italic; color: #9ca3af; }
  .adpm-form { display: grid; gap: 0.75rem; align-items: end; }
  .adpm-form > button { min-height: 2.75rem; }
  @container adu (min-width: 640px) {
    .adu-reorder { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 0 1.25rem 1.25rem; }
    .adpr-controls, .adpr-grid { padding-inline: 1.25rem; }
    .adpr-notice { margin-inline: 1.25rem; }
    .adpr-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-bottom: 1.25rem; }
    .adpr-destination-fields { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .adpm-form { grid-template-columns: minmax(0, 28rem) auto; justify-content: start; }
  }
  @container adu (min-width: 900px) {
    .adu-reorder { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .adpr-addon-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container adu (min-width: 1200px) {
    .adpr-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    /* Tiga jenis add-on (listing, marketing, slider) sebaris. */
    .adpr-addon-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @container adu (min-width: 640px) {
    .adu-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
    .adu-head-actions > button, .adu-head-actions > a { flex: 0 0 auto; }
    .adu-title { font-size: 1.75rem; }
    .adu-stats { grid-template-columns: repeat(var(--adu-stat-cols, 4), minmax(0, 1fr)); }
    .adu-stats[data-count="2"] { --adu-stat-cols: 2; }
    .adu-stats[data-count="3"] { --adu-stat-cols: 3; }
    .adu-stats[data-count="5"] { --adu-stat-cols: 5; }
    .adu-stat-value { font-size: 1.75rem; }
    .adu-filter { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: 1rem; }
    .adu-filter-lead, .adu-search { grid-column: 1 / -1; }
    .adu-card-head { padding: 1.125rem 1.25rem 0.875rem; }
    .adu-card-body { padding: 0 1.25rem 1.25rem; }
    .adu-pager { padding: 0.75rem 1.25rem; }
    .adu-form-grid.is-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .adu-form-grid.is-2 > .is-full { grid-column: 1 / -1; }
  }
  @container adu (min-width: 900px) {
    .adu-filter { grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; }
    .adu-filter:not(:has(.adu-search)) { grid-template-columns: minmax(0, 1fr) auto; }
    .adu-filter-lead { grid-column: 1 / -1; }
    .adu-search { grid-column: auto; }
    .adu-selects { display: flex; }
    .adu-selects > select { width: auto; min-width: 11rem; max-width: 15rem; }
    .adu-filter-actions { grid-template-columns: repeat(2, auto); }
    .adu-filter-actions > button { padding-inline: 1.25rem; }
    /* Tiga pilihan atau lebih: kotak cari tetap lega, pilihan ikut menyempit. */
    .adu-filter[data-selects="3"], .adu-filter[data-selects="4"] { grid-template-columns: minmax(14rem, 1fr) minmax(0, 1.6fr) auto; }
    .adu-filter[data-selects="3"] .adu-selects > select, .adu-filter[data-selects="4"] .adu-selects > select { flex: 1 1 0; min-width: 0; max-width: none; }
  }
  @container adu (max-width: 899.98px) {
    .adu-filter[data-selects="0"] .adu-filter-actions { grid-column: 1 / -1; }
  }
  @container adulist (min-width: 760px) {
    .adu-cols, .adu-row { grid-template-columns: var(--adu-cols); column-gap: 1rem; align-items: center; }
    .adu-cols {
      display: grid; padding: 0.625rem 1.25rem; border-top: 1px solid var(--adu-line); background: #faf8f5;
      font-size: 0.6875rem; font-weight: 600; color: var(--adu-muted);
    }
    .adu-rows { border-top: 1px solid var(--adu-line); }
    .adu-row { padding: 0.75rem 1.25rem; }
    .adu-cell[data-label] { display: block; }
    .adu-cell[data-label]::before { content: none; }
    .adu-cell.is-empty[data-label] { display: block; }
    .adu-cell.is-empty::after { content: "–"; color: #c4bcb2; }
    .adu-cell.is-end, .adu-col.is-end { text-align: right; justify-self: end; }
    .adu-cell.is-center, .adu-col.is-center { text-align: center; justify-self: center; }
    .adu-cell.is-actions { padding-top: 0; justify-self: end; }
    .adu-col.is-actions { text-align: right; }
    .adu-cell.is-actions .adu-actions { justify-content: flex-end; }
    /* Katalog Mobil: ikon aksi rata kiri, jadi Edit/Foto/Inspeksi/Pratinjau selalu di posisi yang sama */
    #slrc_cars_table_section .adu-cell.is-actions { justify-self: stretch; }
    #slrc_cars_table_section .adu-col.is-actions { text-align: left; }
    #slrc_cars_table_section .adu-cell.is-actions .adu-actions { justify-content: flex-start; }
  }
`;
