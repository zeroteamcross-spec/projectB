import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { ModalHeaderFormActions } from "../../../ui/composites/modalHeaderFormActions.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerMasterInspectionStyle } from "../components/sellerMasterInspectionStyle.js";
import { SellerStatTiles } from "../components/sellerStatTiles.js";
import {
  groupInspectionTemplates,
  nextInspectionItemOrder,
  sortInspectionTemplates,
} from "../inspectionTemplateOrdering.js";

const RUNTIME_KEY = "sellerMasterInspection";
const EDITOR_MODAL_KEY = "seller-master-inspection-editor";
const SECTION_OPTIONS = [
  ["road_test", "Pemeriksaan tes jalan"],
  ["exterior", "Eksterior"],
  ["interior", "Interior"],
  ["underbody_engine", "Bawah body dan bawah kap depan"],
  ["documents", "Dokumen dan kelengkapan"],
];
const SECTION_LABELS = Object.fromEntries(SECTION_OPTIONS);
const STATUS_FILTERS = [
  ["", "Semua"],
  ["active", "Aktif"],
  ["inactive", "Nonaktif"],
];
// page dan pageSize tidak dipakai lagi sejak semua item tampil sekaligus,
// tetapi bentuk runtime dibiarkan sama.
const DEFAULT_RUNTIME = {
  query: { keyword: "", section: "", status: "", page: 1, pageSize: 10 },
  saving: false,
  ordering: false,
  savingOrder: false,
  orderDraft: null,
  copying: false,
  error: "",
};
const DESCRIPTION_REQUIRED_MESSAGE = "Keterangan item inspeksi wajib diisi.";
// Halaman dirender ulang pada setiap perubahan store, termasuk yang tidak
// ada hubungannya (misalnya toast yang hilang). Kalau itu terjadi saat item
// sedang diseret, daftarnya dibuat ulang, pointer capture hilang, dan
// bayangan baris tertinggal di layar. Jadi selama seretan render ditunda
// dan dijalankan begitu seretan selesai (bindOrderDrag).
const orderDrag = { active: false, deferred: null };

export function SellerMasterInspectionPage() {
  let root = null;
  let unsubscribe = null;
  let context = null;

  const actions = {
    applyFilters(next = {}) {
      setRuntime({ query: { ...runtimeState().query, ...next, page: 1 } });
      render(root, context, actions);
    },
    startOrdering() {
      setRuntime({ ordering: true, savingOrder: false, orderDraft: createOrderDraft(currentTemplates()), error: "" });
      render(root, context, actions);
    },
    cancelOrdering() {
      setRuntime({ ordering: false, savingOrder: false, orderDraft: null, error: "" });
      render(root, context, actions);
    },
    moveOrder(categoryName, templateId, targetTemplateId, before = true) {
      const currentDraft = runtimeState().orderDraft ?? createOrderDraft(currentTemplates());
      const nextDraft = Object.fromEntries(
        Object.entries(currentDraft).map(([category, ids]) => [category, [...ids]]),
      );
      const ids = nextDraft[categoryName];
      if (!Array.isArray(ids) || templateId === targetTemplateId) {
        return;
      }

      const sourceIndex = ids.indexOf(Number(templateId));
      if (sourceIndex < 0) {
        return;
      }
      ids.splice(sourceIndex, 1);
      const targetIndex = ids.indexOf(Number(targetTemplateId));
      if (targetIndex < 0) {
        return;
      }
      ids.splice(targetIndex + (before ? 0 : 1), 0, Number(templateId));
      setRuntime({ orderDraft: nextDraft });
      render(root, context, actions);
    },
    async saveOrder() {
      const showroom = currentShowroom();
      if (!showroom?.id || runtimeState().savingOrder) {
        return;
      }

      setRuntime({ savingOrder: true, error: "" });
      render(root, context, actions);
      try {
        const sections = orderDraftPayload(runtimeState().orderDraft ?? createOrderDraft(currentTemplates()));
        const templates = await inspectionsResource.reorderShowroomTemplates(showroom.id, sections);
        patchTemplates(templates);
        setRuntime({ ordering: false, savingOrder: false, orderDraft: null, error: "" });
        showToast("Urutan item inspeksi berhasil disimpan.", { type: "success" });
      } catch (error) {
        const message = firstApiError(error) || "Urutan item inspeksi gagal disimpan.";
        setRuntime({ savingOrder: false, error: message });
        showToast(message, { type: "error" });
      }
      render(root, context, actions);
    },
    selectBranch(showroomId) {
      if (!showroomId || Number(showroomId) === Number(activeShowroom.id())) {
        return;
      }
      activeShowroom.set(Number(showroomId));
      window.location.reload();
    },
    openCreate() {
      openEditor(null, actions);
    },
    openEdit(template) {
      openEditor(template, actions);
    },
    async save(template, form) {
      const showroom = currentShowroom();
      if (!showroom?.id) {
        return;
      }

      showEditorError(form, "");
      const payload = readEditorForm(form);
      if (!payload.description) {
        setRuntime({ saving: false, error: DESCRIPTION_REQUIRED_MESSAGE });
        showToast(DESCRIPTION_REQUIRED_MESSAGE, { type: "error" });
        render(root, context, actions);
        showEditorError(form, DESCRIPTION_REQUIRED_MESSAGE, "slrminsp_editor_description_input");
        return;
      }

      setRuntime({ saving: true, error: "" });
      render(root, context, actions);
      try {
        const result = template?.id
          ? await inspectionsResource.updateShowroomTemplate(showroom.id, template.id, payload)
          : await inspectionsResource.createShowroomTemplate(showroom.id, payload);
        const templates = await inspectionsResource.showroomTemplates(showroom.id);
        patchTemplates(templates);
        closeModal({ notify: false });
        showToast(template?.id ? "Item checklist berhasil diperbarui." : "Item checklist berhasil ditambahkan.", { type: "success" });
        setRuntime({ saving: false, error: "" });
      } catch (error) {
        const message = firstApiError(error) || "Item checklist gagal disimpan.";
        setRuntime({ saving: false, error: message });
        showToast(message, { type: "error" });
        showEditorError(form, message);
      }
      render(root, context, actions);
    },
    async copy(sourceShowroomId) {
      const target = currentShowroom();
      if (!target?.id || !sourceShowroomId || Number(sourceShowroomId) === Number(target.id)) {
        showToast("Pilih cabang sumber yang berbeda dari cabang ini.", { type: "error" });
        return;
      }

      setRuntime({ copying: true, error: "" });
      render(root, context, actions);
      try {
        const result = await inspectionsResource.copyShowroomTemplates(target.id, sourceShowroomId);
        patchTemplates(result?.templates ?? []);
        showToast(`Checklist digabung: ${result?.created_count ?? 0} item baru ditambahkan, ${result?.skipped_count ?? 0} item sudah ada.`, { type: "success" });
      } catch (error) {
        const message = firstApiError(error) || "Checklist gagal disalin.";
        setRuntime({ error: message });
        showToast(message, { type: "error" });
      } finally {
        setRuntime({ copying: false });
        render(root, context, actions);
      }
    },
  };

  return createPageLifecycle({
    bootstrap(nextContext) {
      context = nextContext;
      ensureRuntime();
    },
    mount(nextContext) {
      context = nextContext;
      ensureRuntime();
      orderDrag.active = false;
      orderDrag.deferred = null;
      root = document.createElement("div");
      render(root, context, actions);
      return root;
    },
    hydrate(nextContext) {
      context = nextContext;
      render(root, context, actions);
    },
    bindEvents(nextContext) {
      context = nextContext;
      // Ketikan di kolom cari disimpan lewat setRuntime (aksi
      // "seller-master-inspection:runtime" yang tidak memicu render) lalu
      // disaring langsung di daftar yang sudah tampil (applyKeywordFilter),
      // jadi kolomnya tidak dibuat ulang di tengah ketikan.
      unsubscribe = appStore.subscribe((state, action) => {
        if (action !== "seller-master-inspection:runtime") {
          render(root, context, actions);
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      orderDrag.active = false;
      orderDrag.deferred = null;
      document.querySelectorAll(".slrmi-order-row.is-floating").forEach((element) => element.remove());
      closeModal({ notify: false });
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, context, actions) {
  if (!root || !context) {
    return;
  }
  if (orderDrag.active) {
    orderDrag.deferred = () => render(root, context, actions);
    return;
  }

  ensureShowroomPageStyle();
  ensureSellerMasterInspectionStyle();

  const focus = captureFocus(root);
  const router = context.router ?? null;
  const showroom = currentShowroom();
  const branches = currentBranches();
  const templates = currentTemplates();
  const runtime = runtimeState();
  const layout = node("section", "slrminsp_page_section", "slrs slrmi");
  layout.dataset.ds = "seller.master.inspection.page";
  layout.append(pageHeader(router, actions, showroom));

  if (runtime.error) {
    const error = node("p", "slrminsp_error_section", "slrmi-msg");
    error.setAttribute("role", "alert");
    error.textContent = runtime.error;
    layout.append(error);
  }

  if (!showroom?.id) {
    const empty = node("section", "slrminsp_empty_showroom_section", "slrs-card slrs-empty");
    empty.append(EmptyState({
      title: "Showroom belum tersedia",
      description: "Master Inspeksi bisa diatur setelah akun Anda punya showroom aktif.",
    }));
    layout.append(empty);
    root.replaceChildren(layout);
    restoreFocus(root, focus);
    return;
  }

  layout.append(summarySection(showroom, branches, templates, actions));

  if (runtime.ordering) {
    layout.append(orderEditorSection(templates, runtime, actions));
  } else {
    const workspace = node("div", "slrminsp_workspace_section", "slrmi-layout");
    const side = node("div", "slrminsp_workspace_side", "slrmi-side");
    side.append(copySection(showroom, branches, runtime, actions));
    workspace.append(listSection(templates, runtime.query, actions), side);
    layout.append(workspace);
  }

  root.replaceChildren(layout);
  restoreFocus(root, focus);
}

function pageHeader(router, actions, showroom) {
  const wrap = node("div", "slrminsp_header", "slrmi-head");
  const header = node("header", "slrminsp_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrminsp_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => router?.navigate("/seller"));
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.master_inspection", "Master Inspeksi"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.master_inspection", "Master Inspeksi"),
  );
  wrap.append(header);
  // Tombol utama di samping judul, sama seperti Marketing dan Komisi
  // Marketing. Item baru masuk ke cabang yang dipilih di kartu Checklist.
  if (showroom?.id) {
    const createButton = Button({ id: "slrminsp_create_button", label: "Tambah Item", onClick: actions.openCreate, designHook: "shared.button.primary" });
    createButton.classList.add("slrmi-btn", "slrmi-main-btn");
    createButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
    wrap.append(createButton);
  }
  return wrap;
}

function summarySection(showroom, branches, templates, actions) {
  const active = templates.filter((template) => template.is_active).length;
  const sections = new Set(templates.map((template) => template.category_name)).size;
  const { card, body } = ShowroomSectionCard({
    id: "slrminsp_hero_section",
    icon: "clipboard",
    title: "Checklist showroom",
    note: templates.length ? "Perubahan berlaku untuk inspeksi baru." : "Belum ada item di checklist cabang ini.",
  });
  card.dataset.ds = "seller.master.inspection.hero";

  body.append(SellerStatTiles({
    id: "slrminsp_summary_section",
    items: [
      { id: "slrminsp_summary_total", tone: "main", icon: "clipboard", label: "Item checklist", value: number(templates.length), help: `${number(sections)} bagian diperiksa di setiap mobil` },
      { id: "slrminsp_summary_active", tone: "green", icon: "circleCheck", label: "Aktif", value: number(active) },
      { id: "slrminsp_summary_inactive", tone: "slate", icon: "eyeSlash", label: "Nonaktif", value: number(templates.length - active), help: "Tidak ikut diperiksa" },
      { id: "slrminsp_summary_sections", tone: "indigo", icon: "list", label: "Bagian", value: number(sections) },
    ],
  }));

  const manage = node("div", "slrminsp_manage_section", "slrmi-manage");
  const branchSelect = selectControl(
    "slrminsp_active_branch_input",
    branches.map((branch) => [branch.id, branch.name || `Showroom #${branch.id}`]),
    showroom?.id,
  );
  branchSelect.addEventListener("change", () => actions.selectBranch(branchSelect.value));
  manage.append(field("Cabang yang dikelola", branchSelect));
  body.append(manage);
  return card;
}

function listSection(templates, query, actions) {
  // Tanpa item tidak ada yang bisa diurutkan, jadi tombolnya tidak dipasang.
  let orderButton = null;
  if (templates.length) {
    orderButton = Button({
      id: "slrminsp_order_items_button",
      label: "Atur Urutan",
      variant: "ghost",
      onClick: actions.startOrdering,
    });
    orderButton.classList.add("slrs-btn-quiet", "slrmi-btn");
    orderButton.prepend(createIcon("sort", { className: "h-4 w-4" }));
  }

  const { card, body } = ShowroomSectionCard({
    id: "slrminsp_list_section",
    icon: "list",
    title: "Daftar item",
    note: templates.length
      ? "Ketuk item untuk mengubahnya. Urutannya sama dengan urutan saat inspeksi."
      : "Item yang diperiksa di setiap mobil akan tampil di sini.",
    aside: orderButton,
  });
  card.dataset.ds = "seller.master.inspection.list";

  if (!templates.length) {
    body.append(emptyBlock({
      id: "slrminsp_list_empty_section",
      icon: "clipboard",
      title: "Checklist showroom belum dibuat",
      text: "Tambah item pertama, atau salin checklist dari cabang lain.",
    }));
    return card;
  }

  body.append(toolbarSection(templates, query, actions));

  // Bagian dan status disaring saat daftar dibuat; kata kunci disaring di
  // tempat oleh applyKeywordFilter.
  const shown = filterTemplates(templates, { ...query, keyword: "" });
  const groups = node("div", "slrminsp_item_groups_section", "slrmi-groups");
  groupInspectionTemplates(shown).forEach(([category, items], index) => {
    groups.append(itemGroupSection(category, items, index, actions));
  });

  const reset = Button({
    id: "slrminsp_reset_filter_button",
    label: "Tampilkan semua item",
    variant: "netral",
    onClick: () => actions.applyFilters({ keyword: "", section: "", status: "" }),
  });
  reset.classList.add("slrmi-btn");
  groups.append(emptyBlock({
    id: "slrminsp_filter_empty_section",
    icon: "search",
    title: "Tidak ada item yang cocok",
    text: "Coba kata kunci lain, atau pilih bagian dan status yang berbeda.",
    action: reset,
  }));
  body.append(groups);
  applyKeywordFilter(card, query.keyword);
  return card;
}

function toolbarSection(templates, query, actions) {
  const section = node("div", "slrminsp_filter_section", "slrmi-tools");
  section.dataset.ds = "seller.master.inspection.toolbar";

  const searchWrap = document.createElement("label");
  searchWrap.className = "slrmi-search";
  const search = inputControl("slrminsp_keyword_input", query.keyword ?? "", "Cari nama atau keterangan item");
  search.type = "search";
  search.autocomplete = "off";
  search.setAttribute("aria-label", "Cari item");
  search.addEventListener("input", () => {
    setRuntime({ query: { ...runtimeState().query, keyword: search.value } });
    applyKeywordFilter(search.closest("#slrminsp_list_section"), search.value);
  });
  searchWrap.append(createIcon("search"), search);

  const row = node("div", "slrminsp_filter_row", "slrmi-filter-row");
  const sectionSelect = selectControl("slrminsp_section_input", [["", "Semua bagian"], ...sectionOptions(templates)], query.section ?? "");
  sectionSelect.setAttribute("aria-label", "Saring bagian");
  sectionSelect.addEventListener("change", () => actions.applyFilters({ section: sectionSelect.value }));

  // Jumlah di tiap status mengikuti bagian yang sedang dipilih.
  const inSection = filterTemplates(templates, { section: query.section ?? "" });
  const counts = {
    "": inSection.length,
    active: inSection.filter((template) => template.is_active).length,
    inactive: inSection.filter((template) => !template.is_active).length,
  };
  const chips = node("div", "slrminsp_status_filter_section", "slrmi-chips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status item");
  STATUS_FILTERS.forEach(([value, label]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrminsp_status_filter_${value || "all"}`;
    const active = value === String(query.status ?? "");
    chip.className = active ? "slrmi-chip is-active" : "slrmi-chip";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    chip.append(document.createTextNode(label), textNode("span", "slrmi-chip-count", String(counts[value] ?? 0)));
    chip.addEventListener("click", () => {
      if (!active) {
        actions.applyFilters({ status: value });
      }
    });
    chips.append(chip);
  });

  row.append(sectionSelect, chips);
  section.append(searchWrap, row);
  return section;
}

function itemGroupSection(category, items, index, actions) {
  const group = node("section", `slrminsp_section_${index}_table_section`, "slrmi-group");
  const head = node("header", `slrminsp_section_${index}_head`, "slrmi-group-head");
  const title = textNode("h3", "slrmi-group-title", sectionLabel(category));
  const count = textNode("span", "slrs-count", `${items.length} item`);
  count.dataset.groupCount = "true";
  head.append(title, count);
  const list = node("ul", `slrminsp_section_${index}_list`, "slrmi-items");
  items.forEach((template) => list.append(itemRow(template, actions)));
  group.append(head, list);
  return group;
}

function itemRow(template, actions) {
  const row = node("li", `slrminsp_item_${template.id}_section`, template.is_active ? "slrmi-item" : "slrmi-item is-off");
  row.dataset.search = [template.category_name, sectionLabel(template.category_name), template.item_name, template.description]
    .filter(Boolean).join(" ").toLowerCase();

  // Satu baris = satu tombol, seperti daftar mobil di halaman Inspeksi, jadi
  // tidak ada deretan tombol di tiap item.
  const open = document.createElement("button");
  open.type = "button";
  open.id = `slrminsp_edit_${template.id}_button`;
  open.className = "slrmi-item-btn";
  open.addEventListener("click", () => actions.openEdit(template));

  const copy = textNode("span", "slrmi-item-copy", "");
  copy.append(
    textNode("span", "slrmi-item-name", template.item_name),
    textNode("span", "slrmi-item-desc", template.description || "Keterangan belum diisi."),
  );

  const side = textNode("span", "slrmi-item-side", "");
  if (!template.is_active) {
    side.append(ShowroomPill("Nonaktif", "muted"));
  }
  const go = textNode("span", "slrmi-item-go", "");
  go.append(textNode("span", "slrmi-item-go-label", "Ubah"), createIcon("chevronRight"));
  side.append(go);

  open.append(copy, side);
  row.append(open);
  return row;
}

/**
 * Saring daftar yang sudah tampil menurut kata kunci, tanpa render ulang.
 * Bagian dan status sudah disaring saat daftar dibuat (listSection).
 */
function applyKeywordFilter(card, keyword) {
  if (!card) {
    return;
  }
  const needle = String(keyword ?? "").trim().toLowerCase();
  let total = 0;
  card.querySelectorAll(".slrmi-group").forEach((group) => {
    let visible = 0;
    group.querySelectorAll(".slrmi-item").forEach((row) => {
      const match = !needle || (row.dataset.search ?? "").includes(needle);
      row.hidden = !match;
      if (match) {
        visible += 1;
      }
    });
    group.hidden = visible === 0;
    const count = group.querySelector("[data-group-count]");
    if (count) {
      count.textContent = `${visible} item`;
    }
    total += visible;
  });
  const empty = card.querySelector("#slrminsp_filter_empty_section");
  if (empty) {
    empty.hidden = total > 0;
  }
}

function copySection(target, branches, runtime, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrminsp_copy_section",
    icon: "sitemap",
    title: "Salin dari cabang lain",
    note: "Item dari cabang sumber ditambahkan ke cabang ini. Item yang sudah ada tidak diubah atau dihapus.",
  });
  card.dataset.ds = "seller.master.inspection.copy";

  const form = node("form", "slrminsp_copy_form_section", "slrmi-copy");
  const others = branches.filter((branch) => Number(branch.id) !== Number(target?.id));
  const source = selectControl("slrminsp_copy_source_input", others.map((branch) => [branch.id, branch.name || `Showroom #${branch.id}`]), "");
  source.required = true;
  const button = Button({
    id: "slrminsp_copy_button",
    label: runtime.copying ? "Menyalin..." : "Salin & Gabung",
    variant: "netral",
    disabled: runtime.copying || branches.length < 2,
  });
  button.type = "submit";
  button.classList.add("slrmi-btn");
  // Dengan satu cabang tidak ada sumber untuk dipilih: tampilkan alasannya
  // saja, tombolnya tetap ada dalam keadaan nonaktif.
  form.append(
    others.length ? field("Cabang sumber", source) : textNode("p", "slrs-hint", "Butuh minimal dua cabang showroom untuk menyalin checklist."),
    button,
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const sourceId = new FormData(form).get("source_showroom_id") || source.value;
    actions.copy(sourceId);
  });
  body.append(form);
  return card;
}

function orderEditorSection(templates, runtime, actions) {
  const controls = node("div", "slrminsp_order_actions", "slrmi-order-actions");
  const cancel = Button({
    id: "slrminsp_cancel_order_button",
    label: "Batal",
    variant: "ghost",
    disabled: runtime.savingOrder,
    onClick: actions.cancelOrdering,
  });
  cancel.classList.add("slrs-btn-quiet", "slrmi-btn");
  const save = Button({
    id: "slrminsp_save_order_button",
    label: runtime.savingOrder ? "Menyimpan..." : "Simpan Urutan",
    variant: "ya",
    disabled: runtime.savingOrder,
    onClick: actions.saveOrder,
  });
  save.classList.add("slrmi-btn");
  controls.append(cancel, save);

  const { card, body } = ShowroomSectionCard({
    id: "slrminsp_order_editor_section",
    icon: "sort",
    title: "Atur urutan item",
    note: "Seret tombol garis di kiri item untuk memindahnya. Item hanya bisa dipindah di dalam bagiannya.",
    aside: controls,
  });
  card.dataset.ds = "seller.master.inspection.order";

  const groups = node("div", "slrminsp_order_groups_section", "slrmi-groups");
  groupInspectionTemplates(templates).forEach(([category, items]) => {
    const byId = new Map(items.map((template) => [template.id, template]));
    const orderedIds = runtime.orderDraft?.[category] ?? items.map((template) => template.id);
    const orderedItems = orderedIds.map((id) => byId.get(Number(id))).filter(Boolean);
    const groupKey = String(category).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const group = node("section", `slrminsp_order_${groupKey}_section`, "slrmi-order-group");
    const head = node("header", `slrminsp_order_${groupKey}_head`, "slrmi-group-head");
    head.append(
      textNode("h3", "slrmi-group-title", sectionLabel(category)),
      textNode("span", "slrs-count", `${orderedItems.length} item`),
    );

    const list = node("div", `slrminsp_order_${groupKey}_list`, "slrmi-order-list");
    orderedItems.forEach((template) => list.append(orderRow(template, category, runtime, actions)));
    bindOrderDrag(list, category, runtime, actions);
    group.append(head, list);
    groups.append(group);
  });

  body.append(groups);
  return card;
}

function orderRow(template, category, runtime, actions) {
  const row = document.createElement("article");
  row.dataset.inspectionTemplateId = String(template.id);
  row.className = "slrmi-order-row";

  const handle = document.createElement("button");
  handle.type = "button";
  // Id tetap supaya fokus kembali ke tombol ini setelah item dipindah
  // dengan panah (render() membuat ulang daftarnya).
  handle.id = `slrminsp_order_handle_${template.id}_button`;
  handle.dataset.orderDragHandle = "true";
  handle.className = "slrmi-handle";
  handle.setAttribute("aria-label", `Geser ${template.item_name} untuk mengubah urutan`);
  handle.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");
  handle.title = "Seret untuk mengubah urutan, atau tekan panah atas/bawah";
  handle.append(createIcon("bars"));
  handle.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }
    const ids = (runtime.orderDraft?.[category] ?? []).map(Number);
    const index = ids.indexOf(template.id);
    const targetIndex = index + (event.key === "ArrowUp" ? -1 : 1);
    if (index < 0 || targetIndex < 0 || targetIndex >= ids.length) {
      return;
    }
    event.preventDefault();
    actions.moveOrder(category, template.id, ids[targetIndex], event.key === "ArrowUp");
  });

  const content = textNode("div", "slrmi-item-copy", "");
  content.append(
    textNode("p", "slrmi-item-name", template.item_name),
    textNode("p", "slrmi-item-desc", template.description || "Keterangan belum diisi."),
  );

  row.append(handle, content);
  if (!template.is_active) {
    row.append(ShowroomPill("Nonaktif", "muted"));
  }
  return row;
}

function bindOrderDrag(list, category, runtime, actions) {
  let draggedId = null;
  let activePointerId = null;
  let dropTarget = null;
  let highlightedCard = null;
  let floatingCard = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  const placeFloatingCard = (event) => {
    if (!floatingCard) {
      return;
    }

    floatingCard.style.transform = `translate3d(${event.clientX - dragOffsetX}px, ${event.clientY - dragOffsetY}px, 0) scale(1.02)`;
  };

  const clearHighlight = () => {
    if (highlightedCard) {
      highlightedCard.querySelector("[data-drop-indicator]")?.remove();
      highlightedCard = null;
    }
  };

  const showDropIndicator = (card, before) => {
    const indicator = document.createElement("span");
    indicator.dataset.dropIndicator = "true";
    indicator.setAttribute("aria-hidden", "true");
    indicator.style.position = "absolute";
    indicator.style.left = "0";
    indicator.style.right = "0";
    indicator.style.height = "4px";
    indicator.style.borderRadius = "9999px";
    indicator.style.backgroundColor = "var(--slrs-c, #1e81b0)";
    indicator.style.boxShadow = "0 0 0 1px rgba(255,255,255,.95)";
    indicator.style.zIndex = "20";
    if (before) {
      indicator.style.top = "-2px";
    } else {
      indicator.style.bottom = "-2px";
    }
    card.append(indicator);
  };

  const cardAtPoint = (event) => {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const card = target instanceof Element ? target.closest("[data-inspection-template-id]") : null;
    return card && list.contains(card) ? card : null;
  };

  const resetDrag = () => {
    clearHighlight();
    list.querySelectorAll("[data-inspection-template-id]").forEach((card) => {
      card.classList.remove("is-dragging");
    });
    floatingCard?.remove();
    floatingCard = null;
    draggedId = null;
    activePointerId = null;
    dropTarget = null;
  };

  // Mengakhiri seretan dan mengembalikan render yang tertunda selama
  // seretan berlangsung (lihat orderDrag), kalau ada.
  const finishDrag = () => {
    resetDrag();
    const deferred = orderDrag.deferred;
    orderDrag.active = false;
    orderDrag.deferred = null;
    return deferred;
  };

  const cancelDrag = () => {
    if (draggedId === null) {
      return;
    }
    finishDrag()?.();
  };

  list.addEventListener("pointerdown", (event) => {
    const handle = event.target instanceof Element ? event.target.closest("[data-order-drag-handle]") : null;
    const card = handle?.closest("[data-inspection-template-id]");
    if (!card || runtime.savingOrder || (event.pointerType !== "touch" && event.button !== 0)) {
      return;
    }

    draggedId = Number(card.dataset.inspectionTemplateId);
    activePointerId = event.pointerId;
    orderDrag.active = true;
    orderDrag.deferred = null;
    const rect = card.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;
    card.classList.add("is-dragging");
    floatingCard = card.cloneNode(true);
    floatingCard.removeAttribute("data-inspection-template-id");
    floatingCard.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    floatingCard.querySelector("[data-drop-indicator]")?.remove();
    floatingCard.classList.remove("is-dragging");
    floatingCard.classList.add("is-floating");
    floatingCard.setAttribute("aria-hidden", "true");
    Object.assign(floatingCard.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: `${rect.width}px`,
      margin: "0",
      pointerEvents: "none",
      zIndex: "10000",
      willChange: "transform",
      transition: "none",
    });
    document.body.append(floatingCard);
    placeFloatingCard(event);
    list.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  list.addEventListener("pointermove", (event) => {
    if (draggedId === null || event.pointerId !== activePointerId) {
      return;
    }

    placeFloatingCard(event);
    const target = cardAtPoint(event);
    clearHighlight();
    if (!target) {
      dropTarget = null;
      return;
    }

    const rect = target.getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    showDropIndicator(target, before);
    highlightedCard = target;
    dropTarget = { id: Number(target.dataset.inspectionTemplateId), before };
  });

  list.addEventListener("pointerup", (event) => {
    if (draggedId === null || event.pointerId !== activePointerId) {
      return;
    }
    const target = cardAtPoint(event);
    const result = target
      ? { id: Number(target.dataset.inspectionTemplateId), before: event.clientY < target.getBoundingClientRect().top + target.getBoundingClientRect().height / 2 }
      : dropTarget;
    const sourceId = draggedId;
    const deferred = finishDrag();
    if (result && result.id !== sourceId) {
      // moveOrder sudah merender ulang, jadi render tertunda tidak perlu.
      actions.moveOrder(category, sourceId, result.id, result.before);
    } else {
      deferred?.();
    }
  });

  list.addEventListener("pointercancel", cancelDrag);
  list.addEventListener("lostpointercapture", cancelDrag);
}

function openEditor(template, actions) {
  const formId = "slrminsp_editor_form";
  const form = document.createElement("form");
  form.id = formId;
  form.noValidate = true;
  form.className = "slrmi-modal";
  form.dataset.ds = "seller.master.inspection.editor";

  const error = node("p", "slrminsp_editor_error_section", "slrmi-msg");
  error.setAttribute("role", "alert");
  error.hidden = true;

  const section = selectControl("slrminsp_editor_section_input", sectionOptions(currentTemplates()), template?.category_name ?? "road_test");
  const item = inputControl("slrminsp_editor_item_name_input", template?.item_name ?? "", "Contoh: Rem dan kemudi");
  const description = document.createElement("textarea");
  description.id = "slrminsp_editor_description_input";
  description.name = "description";
  description.rows = 4;
  description.value = template?.description ?? "";
  description.required = true;
  description.minLength = 1;
  description.setAttribute("aria-required", "true");
  description.placeholder = "Jelaskan apa yang diperiksa, misalnya: rem pakem dan setir tidak bergetar.";
  description.className = "slrmi-input";
  description.addEventListener("input", () => description.removeAttribute("aria-invalid"));
  const order = inputControl("slrminsp_editor_sort_order_input", String(template?.sort_order ?? nextInspectionItemOrder(currentTemplates(), section.value)), "Urutan dalam section");
  order.type = "hidden";
  section.addEventListener("change", () => {
    order.value = section.value === template?.category_name
      ? String(template?.sort_order ?? 0)
      : String(nextInspectionItemOrder(currentTemplates(), section.value));
  });

  const active = document.createElement("input");
  active.id = "slrminsp_editor_active_input";
  active.name = "is_active";
  active.type = "checkbox";
  active.checked = template?.is_active !== false;
  const activeWrap = document.createElement("label");
  activeWrap.className = "slrmi-check";
  const activeCopy = textNode("span", "slrmi-check-copy", "");
  activeCopy.append(
    textNode("span", "slrmi-check-title", "Aktif"),
    textNode("span", "slrmi-hint", "Item nonaktif tidak muncul di checklist saat mobil diinspeksi."),
  );
  activeWrap.append(active, activeCopy);

  const pair = node("div", "slrminsp_editor_pair_section", "slrmi-modal-pair");
  pair.append(field("Bagian", section), field("Nama item", item));
  form.append(error, pair, field("Keterangan", description, { need: "wajib" }), order, activeWrap);

  if (template?.id) {
    const note = node("p", "slrminsp_editor_note_section", "slrmi-note");
    note.append(
      createIcon("info"),
      textNode("span", "", "Laporan inspeksi lama tetap menyimpan nama item, tetapi bagian dan urutannya ikut checklist ini. Mengubah bagian atau urutan juga mengubah tampilan laporan lama."),
    );
    form.append(note);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    actions.save(template, form);
  });
  openModal(form, {
    key: EDITOR_MODAL_KEY,
    title: template?.id ? "Ubah item checklist" : "Tambah item checklist",
    size: "lg",
    panelId: "slrminsp_editor_modal_section",
    bodyId: "slrminsp_editor_modal_body_section",
    headerId: "slrminsp_editor_modal_header_section",
    footerNode: () => ModalHeaderFormActions({
      formId,
      idPrefix: "slrminsp_editor_modal",
      submitLabel: "Simpan Item",
      saving: runtimeState().saving,
      onCancel: () => closeModal(),
    }),
    onClose: () => setRuntime({ error: "" }),
  });
}

/**
 * Pesan galat di dalam modal, di samping toast, supaya pengguna tahu apa
 * yang perlu diperbaiki tanpa menutup modal. fieldId: kolom yang ditandai
 * dan difokuskan.
 */
function showEditorError(form, message, fieldId = "") {
  const box = form?.querySelector("#slrminsp_editor_error_section");
  if (!box) {
    return;
  }
  box.textContent = message;
  box.hidden = !message;
  if (!fieldId) {
    return;
  }
  const target = form.querySelector(`#${CSS.escape(fieldId)}`);
  if (target) {
    target.setAttribute("aria-invalid", "true");
    target.focus();
  }
}

function currentShowroom() {
  return appStore.get("working.sellerMasterInspection.showroom.data", null)
    ?? currentBranches().find((branch) => Number(branch.id) === Number(activeShowroom.id()))
    ?? currentBranches()[0]
    ?? null;
}

function currentBranches() {
  const value = appStore.get("working.sellerMasterInspection.branches.data", []);
  return Array.isArray(value) ? value : [];
}

function currentTemplates() {
  const value = appStore.get("working.sellerMasterInspection.templates.data", []);
  return normalizeTemplates(Array.isArray(value) ? value : []);
}

function patchTemplates(templates) {
  appStore.patchState("working.sellerMasterInspection.templates", { data: normalizeTemplates(templates), hydratedAt: Date.now() }, "seller-master-inspection:templates");
}

function normalizeTemplates(templates) {
  const normalized = templates.map((template) => ({
    id: Number(template.id),
    showroom_id: template.showroom_id == null ? null : Number(template.showroom_id),
    category_name: String(template.category_name ?? "general"),
    item_name: String(template.item_name ?? "").trim(),
    description: String(template.description ?? "").trim(),
    sort_order: Number(template.sort_order ?? 0),
    is_active: template.is_active !== false,
  })).filter((template) => template.id > 0 && template.item_name);
  return sortInspectionTemplates(normalized, SECTION_OPTIONS.map(([key]) => key));
}

function createOrderDraft(templates) {
  return Object.fromEntries(
    groupInspectionTemplates(templates).map(([category, items]) => [category, items.map((template) => template.id)]),
  );
}

function orderDraftPayload(orderDraft = {}) {
  return Object.entries(orderDraft).map(([categoryName, templateIds]) => ({
    category_name: categoryName,
    template_ids: templateIds.map(Number),
  }));
}

function sectionOptions(templates) {
  const known = new Set(SECTION_OPTIONS.map(([key]) => key));
  const custom = [...new Set(templates.map((template) => template.category_name))]
    .filter((key) => !known.has(key))
    .sort()
    .map((key) => [key, sectionLabel(key)]);
  return [...SECTION_OPTIONS, ...custom];
}

function filterTemplates(templates, query) {
  const keyword = String(query.keyword ?? "").trim().toLowerCase();
  return templates.filter((template) => {
    if (query.section && template.category_name !== query.section) return false;
    if (query.status === "active" && !template.is_active) return false;
    if (query.status === "inactive" && template.is_active) return false;
    if (!keyword) return true;
    return [template.category_name, sectionLabel(template.category_name), template.item_name, template.description]
      .filter(Boolean).join(" ").toLowerCase().includes(keyword);
  });
}

function readEditorForm(form) {
  const data = new FormData(form);
  return {
    category_name: String(data.get("category_name") ?? "road_test"),
    item_name: String(data.get("item_name") ?? "").trim(),
    description: String(data.get("description") ?? "").trim(),
    sort_order: Number(data.get("sort_order") ?? 0),
    is_active: data.get("is_active") === "on",
  };
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller-master-inspection:runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, { ...runtimeState(), ...patch }, "seller-master-inspection:runtime");
}

/**
 * render() membuat ulang seluruh halaman; kembalikan fokus ke kontrol yang
 * sama (tombol saringan, pilihan bagian, tombol geser urutan) supaya
 * pengguna keyboard tidak terlempar ke awal halaman.
 */
function captureFocus(root) {
  const active = document.activeElement;
  if (!active?.id || !root.contains(active)) {
    return null;
  }
  const hasSelection = typeof active.selectionStart === "number";
  return {
    id: active.id,
    start: hasSelection ? active.selectionStart : null,
    end: hasSelection ? active.selectionEnd : null,
  };
}

function restoreFocus(root, focus) {
  if (!focus) {
    return;
  }
  const target = root.querySelector(`#${CSS.escape(focus.id)}`);
  if (!target || target.disabled) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    try {
      target.setSelectionRange(focus.start, focus.end ?? focus.start);
    } catch {
      // Beberapa jenis input tidak mendukung seleksi.
    }
  }
}

function inputControl(id, value, placeholder = "") {
  const input = document.createElement("input");
  input.id = id;
  input.name = id.includes("keyword") ? "keyword" : id.includes("item_name") ? "item_name" : id.includes("sort_order") ? "sort_order" : "value";
  input.value = value ?? "";
  input.placeholder = placeholder;
  input.className = "slrmi-input";
  return input;
}

function selectControl(id, options, selected = "") {
  const select = document.createElement("select");
  select.id = id;
  if (id.includes("section")) select.name = "category_name";
  if (id.includes("source")) select.name = "source_showroom_id";
  if (id.includes("status")) select.name = "status";
  if (id.includes("branch")) select.name = "showroom_id";
  select.className = "slrmi-input";
  options.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = String(value ?? "");
    option.textContent = label;
    option.selected = String(value ?? "") === String(selected ?? "");
    select.append(option);
  });
  return select;
}

/** Label di atas kontrol, dengan tanda "wajib" dan petunjuk bila ada. */
function field(label, control, { hint = "", need = "" } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "slrmi-field";
  const labelNode = document.createElement("label");
  labelNode.className = "slrmi-label";
  labelNode.htmlFor = control.id;
  labelNode.textContent = label;
  if (need) {
    labelNode.append(document.createTextNode(" "), textNode("span", "slrmi-label-need", `(${need})`));
  }
  wrap.append(labelNode, control);
  if (hint) {
    const hintNode = textNode("p", "slrmi-hint", hint);
    hintNode.id = `${control.id}_hint`;
    control.setAttribute("aria-describedby", hintNode.id);
    wrap.append(hintNode);
  }
  return wrap;
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = node("div", id, "slrmi-empty");
  const tile = textNode("span", "slrmi-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slrmi-empty-title", title), textNode("p", "slrmi-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

function sectionLabel(value) {
  return SECTION_LABELS[value] ?? String(value ?? "General").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function firstApiError(error) {
  const errors = error?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors)[0];
    if (typeof first === "string" && first) return first;
  }
  return error?.message ?? "";
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  element.id = id;
  element.className = className;
  return element;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text ?? "";
  return element;
}
