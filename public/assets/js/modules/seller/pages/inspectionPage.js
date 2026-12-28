import { createPageLifecycle } from "../../../core/lifecycle.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { appStore } from "../../../state/store.js";
import { SELLER_MASTER_INSPECTION_MENU_KEY, isMenuHidden, menuTitleNode } from "../state/sellerMenuLabels.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerState } from "../state/sellerState.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerInspectionStyle } from "../components/sellerInspectionStyle.js";
import { SellerListPager, SellerStatTiles } from "../components/sellerStatTiles.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import {
  INSPECTION_FILE_ACCEPT,
  INSPECTION_MAX_FILES,
  checkInspectionFiles,
  fileSizeText,
  inspectionMode,
  skippedFilesMessage,
} from "../../../utils/inspectionFiles.js";
import { inspectionCategoryLabel } from "../../../utils/inspectionLabels.js";
import { CAR_PHOTO_LARGE, CAR_PHOTO_SMALL, inspectionPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { openPhotoViewer } from "../../public/components/publicPhotoViewer.js";

const RUNTIME_KEY = "sellerInspection";
const INSPECTION_MODAL_KEY = "seller-inspection-workspace-modal";
const ITEM_STATUS_OPTIONS = [
  ["good", "Baik"],
  ["fair", "Kurang baik"],
  ["bad", "Tidak baik"],
  ["not_available", "Tidak tersedia"],
];
const ITEM_STATUS_ALIASES = {
  good: "good",
  baik: "good",
  fair: "fair",
  kurang_baik: "fair",
  bad: "bad",
  tidak_baik: "bad",
  not_available: "not_available",
  tidak_tersedia: "not_available",
};
const ITEM_STATUS_TONES = { good: "ok", fair: "warn", bad: "bad", not_available: "muted" };
const STATUS_FILTERS = [
  ["", "Semua"],
  ["not_checked", "Belum dicek"],
  ["partial", "Sebagian"],
  ["completed", "Selesai"],
];
// Versi upload: saringan menurut ada tidaknya file inspeksi.
const UPLOAD_FILTERS = [
  ["", "Semua"],
  ["missing", "Belum upload"],
  ["uploaded", "Sudah upload"],
];
const MODE_OPTIONS = [
  ["input", "Input checklist", "Isi kondisi tiap bagian mobil dari Master Inspeksi.", "clipboard"],
  ["upload", "Upload file", "Unggah gambar atau PDF hasil inspeksi.", "upload"],
];
const SUMMARY_STATUS_TONES = { not_checked: "muted", partial: "warn", completed: "ok" };
// Sama dengan label status stok di dasbor seller (sellerDashboardAnalytics.js).
const LISTING_LABELS = {
  draft: "Draft",
  published: "Tayang",
  reserved: "Terkunci DP",
  sold: "Terjual",
  view_sold: "Terjual",
  archived: "Diarsipkan",
};
const TRANSMISSION_LABELS = { manual: "Manual", automatic: "Otomatis", cvt: "CVT" };
const DEFAULT_RUNTIME = {
  selectedCarId: null,
  saving: false,
  creating: false,
  publishing: false,
  modeSaving: false,
  uploadingCarId: null,
  deletingFileId: null,
  confirmDeleteFileId: null,
  error: "",
  notice: "",
  // Halaman daftar mobil: diatur di frontend (applyKeywordFilter).
  page: 1,
  perPage: 10,
  filters: {
    keyword: "",
    status: "",
  },
};
// The modal is rebuilt when a validation message updates the page runtime.
// Keep the visible form draft outside the server-backed overview so values
// typed by the seller survive that rebuild.
const reportFormDrafts = new Map();
// Progres unggah file inspeksi. Diperbarui langsung di DOM (bukan lewat
// store) supaya modal tidak dibuat ulang di setiap persen.
const uploadProgress = { carId: null, done: 0, total: 0, percent: 0 };

export function SellerInspectionPage() {
  let root = null;
  let unsubscribe = null;
  let pageRouter = null;

  return createPageLifecycle({
    mount({ router } = {}) {
      pageRouter = router ?? null;
      ensureRuntime();
      reportFormDrafts.clear();
      root = document.createElement("div");
      render(root, pageRouter);
      return root;
    },
    hydrate({ router } = {}) {
      pageRouter = router ?? pageRouter;
      render(root, pageRouter);
    },
    bindEvents({ router } = {}) {
      pageRouter = router ?? pageRouter;
      // Ketikan di kolom cari disaring langsung di daftar yang sudah tampil
      // (applyKeywordFilter), bukan lewat render ulang, supaya kolomnya tidak
      // dibuat ulang di tengah ketikan dan keyboard HP tidak terganggu.
      unsubscribe = appStore.subscribe((state, action) => {
        if (!["seller:inspection-filter-draft"].includes(action)) {
          render(root, pageRouter);
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      closeInspectionModal();
      reportFormDrafts.clear();
      unsubscribe = null;
      pageRouter = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, router = null) {
  if (!root) {
    return;
  }

  ensureShowroomPageStyle();
  ensureSellerInspectionStyle();

  const focus = captureFocus(root);
  const snapshotOverview = sellerState.snapshot("inspectionOverview", emptyOverview());
  const workingNode = appStore.get("working.sellerInspection.overview", null);
  const overview = normalizeOverview(workingNode?.data ?? snapshotOverview);
  const runtime = runtimeState();
  const selectedCar = overview.cars.find((car) => Number(car.id) === Number(runtime.selectedCarId)) ?? null;
  const isHydrated = Boolean(workingNode?.hydratedAt);
  const showroomId = currentShowroomId(overview);
  const modes = overview.inspection_modes_by_showroom_id;
  // Versi inspeksi baru pasti setelah data server tiba (data simpanan lama
  // belum membawanya), supaya halaman tidak berganti versi di depan mata.
  const ready = (isHydrated || overview.cars.length > 0) && (isHydrated || Object.keys(modes).length > 0);
  const mode = inspectionMode(modes[String(showroomId)]);
  const templates = Object.values(overview.templates_by_showroom_id ?? {}).flat();
  const isOwner = (appStore.get("auth.role", "") || "") === "seller";
  // Versi upload tidak memakai checklist. Master Inspeksi disembunyikan
  // lewat Master Menu (juga saat ikut Inspeksi): peringatan checklist dan
  // kartu "Checklist showroom" tidak ditampilkan, daftar mobil memakai lebar
  // penuh.
  const showMaster = mode === "input" && !isMenuHidden(appStore, SELLER_MASTER_INSPECTION_MENU_KEY);

  const layout = node("section", "slrinsp_page_section", "slrs slri");
  layout.dataset.ds = "seller.inspection.page";
  layout.dataset.mode = mode;
  layout.append(pageHeader(router));

  if (ready) {
    layout.append(modeSection({ mode, isOwner, showroomId, saving: Boolean(runtime.modeSaving) }));
  }

  if (showMaster && ready && overview.cars.length && !templates.length) {
    layout.append(noMasterNotice(isOwner, router));
  }

  layout.append(
    messageSection("notice", runtime.notice),
    messageSection("error", runtime.error),
  );

  if (!ready) {
    layout.append(loadingSection());
  } else {
    layout.append(summarySection(overview, isHydrated, mode), workspaceSection({ overview, filters: runtime.filters, templates, isOwner, router, showMaster, mode }));
  }

  root.replaceChildren(layout);
  restoreFocus(root, focus);

  if (selectedCar && ready) {
    openInspectionModal({ car: selectedCar, overview, runtime, mode });
  } else {
    closeInspectionModal();
  }
}

/**
 * Pilihan versi inspeksi showroom: input (checklist) atau upload (file).
 * Hanya pemilik showroom yang bisa mengubahnya; data versi lain tetap
 * tersimpan, hanya tidak tampil untuk pembeli.
 */
function modeSection({ mode, isOwner, showroomId, saving }) {
  const { card, body } = ShowroomSectionCard({
    id: "slrinsp_mode_section",
    icon: "settings",
    title: "Versi inspeksi",
    note: isOwner ? "Pembeli melihat inspeksi dari versi yang dipilih." : "Diatur oleh pemilik showroom.",
  });
  card.dataset.ds = "seller.inspection.mode";

  const group = node("div", "slrinsp_mode_options", "slri-modes");
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", "Versi inspeksi");
  MODE_OPTIONS.forEach(([value, label, help, icon]) => {
    const active = value === mode;
    const option = document.createElement("button");
    option.type = "button";
    option.id = `slrinsp_mode_${value}_button`;
    option.className = active ? "slri-mode is-active" : "slri-mode";
    option.setAttribute("role", "radio");
    option.setAttribute("aria-checked", active ? "true" : "false");
    option.disabled = !isOwner || saving || !showroomId;
    const tile = textNode("span", "slri-mode-icon", "");
    tile.append(createIcon(icon));
    const copy = textNode("span", "slri-mode-copy", "");
    copy.append(textNode("span", "slri-mode-label", label), textNode("span", "slri-mode-help", help));
    const mark = textNode("span", "slri-mode-mark", "");
    mark.setAttribute("aria-hidden", "true");
    if (active) {
      mark.append(createIcon("circleCheck"));
    }
    option.append(tile, copy, mark);
    option.addEventListener("click", () => {
      if (!active) {
        changeInspectionMode(showroomId, value);
      }
    });
    group.append(option);
  });
  body.append(group);
  return card;
}

async function changeInspectionMode(showroomId, mode) {
  if (!showroomId || runtimeState().modeSaving) {
    return;
  }

  setRuntime({ modeSaving: true, error: "", notice: "", filters: { ...runtimeState().filters, status: "" }, page: 1 });

  try {
    const saved = await inspectionsResource.updateMode(showroomId, mode);
    const current = currentOverview();
    commitOverview(normalizeOverview({
      ...current,
      inspection_modes_by_showroom_id: { ...current.inspection_modes_by_showroom_id, [String(showroomId)]: saved },
    }));
    patchSellerCarsSnapshot((car) => Number(car.showroom_id) === Number(showroomId), { inspection_mode: saved });
    setRuntime({ modeSaving: false });
    showToast(saved === "upload" ? "Versi upload dipakai. Pembeli melihat file inspeksi." : "Versi input dipakai. Pembeli melihat laporan checklist.", { type: "success" });
  } catch (error) {
    const message = apiErrorMessage(error, "Versi inspeksi gagal disimpan.");
    setRuntime({ modeSaving: false, error: message });
    showToast(message, { type: "error" });
  }
}

function pageHeader(router) {
  const header = node("header", "slrinsp_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrinsp_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => router?.navigate("/seller"));
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.inspection", "Inspeksi"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.inspection", "Inspeksi Kendaraan"),
  );
  return header;
}

function noMasterNotice(isOwner, router) {
  const section = node("section", "slrinsp_no_master_notice_section", "slri-alert");
  section.setAttribute("role", "status");
  const copy = node("div", "slrinsp_no_master_notice_copy", "slri-alert-copy");
  copy.append(
    textNode("p", "slri-alert-title", "Checklist showroom belum dibuat"),
    textNode("p", "", isOwner
      ? "Inspeksi baru bisa diisi setelah Anda membuat checklist di Master Inspeksi."
      : "Inspeksi baru bisa diisi setelah pemilik showroom membuat checklist di Master Inspeksi."),
  );
  section.append(createIcon("triangleWarning", { className: "slri-alert-icon" }), copy);
  if (isOwner) {
    section.append(masterInspectionButton(router, "slrinsp_no_master_open_button"));
  }
  return section;
}

function summarySection(overview, isHydrated, mode = "input") {
  const upload = mode === "upload";
  const counts = upload ? uploadCounts(overview) : statusCounts(overview);
  const total = counts[""];
  const done = upload ? counts.uploaded : counts.completed;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const legacy = upload ? 0 : overview.cars.filter((car) => inspectionState(car, overview).legacy).length;
  const { card, body } = ShowroomSectionCard({
    id: "slrinsp_hero_section",
    icon: "chart",
    title: "Ringkasan",
    note: isHydrated ? "" : "Memuat data terbaru...",
  });
  card.dataset.ds = "seller.inspection.hero";
  const note = card.querySelector(".slrs-sec-note");
  if (note) {
    note.id = "slrinsp_hydrate_status_section";
  }

  const bar = node("div", "slrinsp_progress_bar", "slrst-bar");
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", upload ? "Mobil yang sudah punya file inspeksi" : "Mobil selesai diinspeksi");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", String(total));
  bar.setAttribute("aria-valuenow", String(done));
  const fill = document.createElement("span");
  fill.className = "slrst-bar-fill";
  fill.style.width = `${percent}%`;
  bar.append(fill);

  if (upload) {
    body.append(SellerStatTiles({
      id: "slrinsp_summary_section",
      items: [
        {
          id: "slrinsp_summary_progress",
          tone: "main",
          icon: "upload",
          label: "Progres upload",
          value: `${percent}%`,
          help: total ? `${number(done)} dari ${number(total)} mobil sudah punya file inspeksi` : "Belum ada mobil untuk diinspeksi",
          extra: bar,
        },
        { id: "slrinsp_summary_missing", tone: "orange", icon: "clock", label: "Belum upload", value: number(counts.missing) },
        {
          id: "slrinsp_summary_uploaded",
          tone: "green",
          icon: "circleCheck",
          label: "Sudah upload",
          value: number(done),
          help: `${number(counts.files)} file inspeksi`,
        },
      ],
    }));
    return card;
  }

  body.append(SellerStatTiles({
    id: "slrinsp_summary_section",
    items: [
      {
        id: "slrinsp_summary_progress",
        tone: "main",
        icon: "clipboard",
        label: "Progres inspeksi",
        value: `${percent}%`,
        help: total ? `${number(done)} dari ${number(total)} mobil selesai diinspeksi` : "Belum ada mobil untuk diinspeksi",
        extra: bar,
      },
      {
        id: "slrinsp_summary_not_checked",
        tone: "orange",
        icon: "clock",
        label: "Belum dicek",
        value: number(counts.not_checked),
        help: legacy ? `${number(legacy)} wajib inspeksi ulang` : "",
      },
      { id: "slrinsp_summary_partial", tone: "indigo", icon: "list", label: "Sebagian", value: number(counts.partial) },
      {
        id: "slrinsp_summary_completed",
        tone: "green",
        icon: "circleCheck",
        label: "Selesai",
        value: number(done),
        help: `${number(counts.published)} laporan diterbitkan untuk pembeli`,
      },
    ],
  }));
  return card;
}

function workspaceSection({ overview, filters, templates, isOwner, router, showMaster = true, mode = "input" }) {
  const section = node("section", "slrinsp_workspace_section", showMaster ? "slri-layout" : "slri-layout is-single");
  section.append(carQueueSection({ overview, filters, router, mode }));
  if (showMaster) {
    const side = node("div", "slrinsp_workspace_side", "slri-side");
    side.append(masterSection(templates, isOwner, router));
    section.append(side);
  }
  return section;
}

function carQueueSection({ overview, filters, router, mode = "input" }) {
  const upload = mode === "upload";
  const counts = upload ? uploadCounts(overview) : statusCounts(overview);
  const filterOptions = upload ? UPLOAD_FILTERS : STATUS_FILTERS;
  // Saringan versi lain (mis. "Sebagian" setelah pindah ke versi upload) diabaikan.
  const status = filterOptions.some(([value]) => value === String(filters.status ?? "")) ? String(filters.status ?? "") : "";
  const cars = overview.cars.filter((car) => !status || carStatus(car, overview, mode) === status);
  const countPill = ShowroomPill(`${cars.length} mobil`);
  countPill.id = "slrinsp_queue_count";

  const { card, body } = ShowroomSectionCard({
    id: "slrinsp_queue_section",
    icon: "car",
    title: "Daftar mobil",
    aside: countPill,
  });
  card.dataset.ds = "seller.inspection.queue";

  if (!overview.cars.length) {
    body.append(emptyBlock({
      id: "slrinsp_queue_empty_section",
      icon: "car",
      title: "Belum ada mobil",
      text: "Tambahkan mobil di Katalog dulu, lalu kembali ke sini untuk inspeksi.",
      action: (() => {
        const button = Button({ label: "Buka Katalog", variant: "netral", onClick: () => router?.navigate("/seller/cars") });
        button.id = "slrinsp_open_catalog_button";
        return button;
      })(),
    }));
    return card;
  }

  body.append(toolbarSection({ ...filters, status }, counts, filterOptions));

  const list = node("div", "slrinsp_queue_list_section", "slri-cars");
  cars.forEach((car) => list.append(upload ? uploadCarCard(car, overview) : carInspectionCard(car, overview)));
  const reset = Button({
    label: "Tampilkan semua mobil",
    variant: "netral",
    onClick: () => {
      setRuntime({ filters: { keyword: "", status: "" }, page: 1 });
    },
  });
  reset.id = "slrinsp_reset_filter_button";
  list.append(emptyBlock({
    id: "slrinsp_queue_empty_section",
    icon: "search",
    title: "Tidak ada mobil yang cocok",
    text: "Coba kata kunci lain atau pilih status yang berbeda.",
    action: reset,
  }));
  body.append(list, node("div", "slrinsp_pager_host", "slri-pager-host"));
  applyKeywordFilter(card, filters.keyword);
  return card;
}

function toolbarSection(filters, counts, filterOptions = STATUS_FILTERS) {
  const section = node("div", "slrinsp_toolbar_section", "slri-tools");
  section.dataset.ds = "seller.inspection.toolbar";

  const searchWrap = document.createElement("label");
  searchWrap.className = "slri-search";
  const search = document.createElement("input");
  search.id = "slrinsp_search_input";
  search.type = "search";
  search.value = filters.keyword ?? "";
  search.placeholder = "Cari merek, model, plat, atau lokasi";
  search.autocomplete = "off";
  search.setAttribute("aria-label", "Cari mobil");
  search.addEventListener("input", () => {
    const current = runtimeState();
    appStore.patchState(`runtime.${RUNTIME_KEY}`, {
      ...current,
      page: 1,
      filters: { ...current.filters, keyword: search.value },
    }, "seller:inspection-filter-draft");
    applyKeywordFilter(search.closest("#slrinsp_queue_section"), search.value);
  });
  searchWrap.append(createIcon("search"), search);

  const chips = node("div", "slrinsp_status_filter_section", "slri-chips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status inspeksi");
  filterOptions.forEach(([value, label]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrinsp_status_filter_${value || "all"}`;
    const active = value === String(filters.status ?? "");
    chip.className = active ? "slri-chip is-active" : "slri-chip";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    chip.append(document.createTextNode(label), textNode("span", "slri-chip-count", String(counts[value] ?? 0)));
    chip.addEventListener("click", () => {
      if (!active) {
        setRuntime({ filters: { ...runtimeState().filters, status: value }, page: 1 });
      }
    });
    chips.append(chip);
  });

  section.append(searchWrap, chips);
  return section;
}

/**
 * Saring daftar yang sudah tampil menurut kata kunci, lalu tampilkan satu
 * halaman, tanpa render ulang. Status sudah disaring saat daftar dibuat
 * (carQueueSection).
 */
function applyKeywordFilter(card, keyword) {
  if (!card) {
    return;
  }
  const runtime = runtimeState();
  const needle = String(keyword ?? "").trim().toLowerCase();
  const rows = Array.from(card.querySelectorAll(".slri-car"));
  const matched = rows.filter((row) => !needle || (row.dataset.search ?? "").includes(needle));
  const perPage = Math.max(1, Number(runtime.perPage) || DEFAULT_RUNTIME.perPage);
  const totalPages = Math.max(1, Math.ceil(matched.length / perPage));
  const page = Math.min(Math.max(1, Number(runtime.page) || 1), totalPages);
  const shown = new Set(matched.slice((page - 1) * perPage, page * perPage));
  rows.forEach((row) => {
    row.hidden = !shown.has(row);
  });
  const empty = card.querySelector("#slrinsp_queue_empty_section");
  if (empty) {
    empty.hidden = matched.length > 0;
  }
  const count = card.querySelector("#slrinsp_queue_count");
  if (count) {
    count.textContent = `${matched.length} mobil`;
  }
  const host = card.querySelector("#slrinsp_pager_host");
  if (host) {
    const pager = SellerListPager({
      prefix: "slrinsp",
      page,
      perPage,
      totalItems: matched.length,
      itemLabel: "mobil",
      onPageChange: (next) => changeListPage(card, { page: next }),
      onPerPageChange: (size) => changeListPage(card, { page: 1, perPage: size }),
    });
    host.replaceChildren(...(pager ? [pager] : []));
  }
}

/**
 * Pindah halaman tanpa render ulang (sama seperti kolom cari), lalu
 * kembalikan fokus ke tombol yang sama dan gulir ke awal daftar.
 */
function changeListPage(card, patch) {
  const focusedId = document.activeElement?.id ?? "";
  appStore.patchState(`runtime.${RUNTIME_KEY}`, { ...runtimeState(), ...patch }, "seller:inspection-filter-draft");
  applyKeywordFilter(card, runtimeState().filters?.keyword ?? "");
  const target = focusedId ? card.querySelector(`#${CSS.escape(focusedId)}`) : null;
  (target && !target.disabled ? target : card.querySelector("#slrinsp_pagination_section button:not([disabled])"))?.focus({ preventScroll: true });
  if (card.getBoundingClientRect().top < 0) {
    card.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

function carInspectionCard(car, overview) {
  const cardId = slugify(car.id);
  const state = inspectionState(car, overview);
  const row = node("article", `slrinsp_car_card_section_${cardId}`, "slri-car");
  row.dataset.search = carSearchText(car);

  // Satu baris = satu tombol (pola sama dengan kartu Cabang Showroom), jadi
  // seluruh baris bisa disentuh di HP tanpa tombol besar di tiap mobil.
  const open = document.createElement("button");
  open.type = "button";
  open.id = `slrinsp_car_open_button_${cardId}`;
  open.className = "slri-car-btn";
  open.addEventListener("click", () => setRuntime({ selectedCarId: car.id, error: "", notice: "" }));

  const tone = SUMMARY_STATUS_TONES[state.status] ?? "muted";
  const icon = node("span", `slrinsp_car_card_icon_${cardId}`, `slri-car-icon is-${tone}`);
  icon.append(createIcon(state.status === "completed" ? "circleCheck" : state.status === "partial" ? "clock" : "carFront"));

  const copy = node("span", `slrinsp_car_card_copy_section_${cardId}`, "slri-car-copy");
  copy.append(
    textNode("span", "slri-car-title", carTitle(car)),
    textNode("span", "slri-car-meta", [car.license_plate_number, car.location_name, transmissionLabel(car.transmission)].filter(Boolean).join(" · ") || "Data mobil belum lengkap"),
  );
  const tags = node("span", `slrinsp_car_card_badges_section_${cardId}`, "slri-car-tags");
  tags.append(...statusPills(state));
  tags.append(textNode("span", "slri-tag", `Iklan: ${listingLabel(car.listing_status)}`));
  copy.append(tags);

  const label = state.report ? "Kelola checklist" : state.legacy ? "Inspeksi ulang" : "Mulai inspeksi";
  const go = node("span", `slrinsp_car_card_actions_section_${cardId}`, "slri-car-go");
  go.append(textNode("span", "slri-car-go-label", label), createIcon("chevronRight"));

  open.append(icon, copy, go);
  row.append(open);
  return row;
}

/** Baris mobil versi upload: jumlah file inspeksinya, buka modal unggah. */
function uploadCarCard(car, overview) {
  const cardId = slugify(car.id);
  const count = filesForCar(overview, car.id).length;
  const row = node("article", `slrinsp_car_card_section_${cardId}`, "slri-car");
  row.dataset.search = carSearchText(car);

  const open = document.createElement("button");
  open.type = "button";
  open.id = `slrinsp_car_open_button_${cardId}`;
  open.className = "slri-car-btn";
  open.addEventListener("click", () => setRuntime({ selectedCarId: car.id, error: "", notice: "", confirmDeleteFileId: null }));

  const icon = node("span", `slrinsp_car_card_icon_${cardId}`, `slri-car-icon is-${count ? "ok" : "muted"}`);
  icon.append(createIcon(count ? "circleCheck" : "upload"));

  const copy = node("span", `slrinsp_car_card_copy_section_${cardId}`, "slri-car-copy");
  copy.append(
    textNode("span", "slri-car-title", carTitle(car)),
    textNode("span", "slri-car-meta", [car.license_plate_number, car.location_name, transmissionLabel(car.transmission)].filter(Boolean).join(" · ") || "Data mobil belum lengkap"),
  );
  const tags = node("span", `slrinsp_car_card_badges_section_${cardId}`, "slri-car-tags");
  tags.append(uploadPill(count), textNode("span", "slri-tag", `Iklan: ${listingLabel(car.listing_status)}`));
  copy.append(tags);

  const go = node("span", `slrinsp_car_card_actions_section_${cardId}`, "slri-car-go");
  go.append(textNode("span", "slri-car-go-label", count ? "Kelola file" : "Upload inspeksi"), createIcon("chevronRight"));

  open.append(icon, copy, go);
  row.append(open);
  return row;
}

function uploadPill(count) {
  return count ? ShowroomPill(`${number(count)} file inspeksi`, "ok") : ShowroomPill("Belum upload", "muted");
}

function masterSection(templates, isOwner, router) {
  const groups = groupTemplates(templates);
  const { card, body } = ShowroomSectionCard({
    id: "slrinsp_master_section",
    icon: "list",
    title: "Checklist showroom",
    note: templates.length
      ? `${templates.length} item di ${groups.length} bagian, diperiksa di setiap mobil.`
      : "Bagian yang diperiksa di setiap mobil.",
  });
  card.dataset.ds = "seller.inspection.master";

  if (groups.length) {
    const list = node("ul", "slrinsp_master_group_list_section", "slri-cats");
    groups.forEach(([category, group], index) => {
      const item = node("li", `slrinsp_master_group_section_${slugify(category || index)}`, "slri-cat");
      item.append(textNode("span", "", categoryLabel(category)), textNode("span", "slri-cat-count", `${group.length} item`));
      list.append(item);
    });
    body.append(list);
  } else {
    body.append(textNode("p", "slrs-sec-note", "Checklist showroom belum dibuat."));
  }

  const foot = node("div", "slrinsp_master_foot", "slri-master-foot");
  if (isOwner) {
    foot.append(masterInspectionButton(router, "slrinsp_master_open_button"));
  } else {
    foot.append(textNode("p", "slrs-hint", "Checklist diatur oleh pemilik showroom."));
  }
  body.append(foot);
  return card;
}

function masterInspectionButton(router, id) {
  const button = Button({ label: "Kelola Master Inspeksi", variant: "netral", onClick: () => router?.navigate("/seller/master-inspection") });
  button.id = id;
  button.prepend(createIcon("settings", { className: "h-4 w-4" }));
  return button;
}

function openInspectionModal({ car, overview, runtime, mode = "input" }) {
  if (mode === "upload") {
    openUploadModal({ car, overview, runtime });
    return;
  }
  const report = reportForCar(overview, car.id);
  const legacyReport = rawReportForCar(overview, car.id);
  const templates = templatesForCar(overview, car);
  const content = node("section", "slrinsp_modal_content_section", "slri-modal");
  content.dataset.ds = "seller.inspection.modal";
  content.append(modalCarSummarySection(car, overview));

  if (!report) {
    content.append(emptyReportSection({ car, templates, runtime, legacyReport }));
  } else {
    content.append(reportFormSection({
      car,
      report,
      templates,
      runtime,
      draft: reportFormDrafts.get(Number(car.id)) ?? null,
    }));
  }

  openModal(content, {
    key: INSPECTION_MODAL_KEY,
    title: carTitle(car),
    description: "Pilih kondisi tiap bagian mobil, lalu simpan. Laporan yang diterbitkan tampil untuk pembeli saat iklan mobilnya tayang.",
    size: "xl",
    footer: null,
    panelId: "slrinsp_modal_panel_section",
    headerId: "slrinsp_modal_header_section",
    bodyId: "slrinsp_modal_body_section",
    closeButtonId: "slrinsp_modal_close_button",
    panelClassName: "md:min-w-[920px]",
    onClose: () => {
      reportFormDrafts.delete(Number(car.id));
      setRuntime({ selectedCarId: null, error: "", notice: "" });
    },
  });
}

/** Modal versi upload: unggah, lihat, dan hapus file inspeksi satu mobil. */
function openUploadModal({ car, overview, runtime }) {
  const files = filesForCar(overview, car.id);
  const content = node("section", "slrinsp_modal_content_section", "slri-modal");
  content.dataset.ds = "seller.inspection.upload_modal";
  content.append(modalCarSummarySection(car, overview, "upload"), uploadPanelSection({ car, files, runtime }));

  openModal(content, {
    key: INSPECTION_MODAL_KEY,
    title: carTitle(car),
    description: "Gambar atau PDF hasil inspeksi. Langsung tampil untuk pembeli selama iklan mobil ini tayang.",
    size: "xl",
    footer: null,
    panelId: "slrinsp_modal_panel_section",
    headerId: "slrinsp_modal_header_section",
    bodyId: "slrinsp_modal_body_section",
    closeButtonId: "slrinsp_modal_close_button",
    panelClassName: "md:min-w-[720px]",
    onClose: () => {
      setRuntime({ selectedCarId: null, error: "", notice: "", confirmDeleteFileId: null });
    },
  });
}

function uploadPanelSection({ car, files, runtime }) {
  const section = node("section", "slrinsp_upload_section", "slri-upload");
  const busy = Boolean(runtime.uploadingCarId);
  const full = files.length >= INSPECTION_MAX_FILES;

  const input = document.createElement("input");
  input.type = "file";
  input.id = "slrinsp_upload_input";
  input.accept = INSPECTION_FILE_ACCEPT;
  input.multiple = true;
  input.hidden = true;
  input.addEventListener("change", () => {
    const picked = Array.from(input.files ?? []);
    input.value = "";
    if (picked.length) {
      uploadInspectionFiles(car, picked);
    }
  });

  const drop = node("div", "slrinsp_upload_drop", full ? "slri-drop is-full" : "slri-drop");
  const dropIcon = textNode("span", "slri-drop-icon", "");
  dropIcon.append(createIcon("upload"));
  const pick = Button({
    label: busy ? "Mengunggah..." : "Pilih file",
    variant: "netral",
    disabled: busy || full,
    onClick: () => input.click(),
  });
  pick.id = "slrinsp_upload_pick_button";
  drop.append(
    dropIcon,
    textNode("p", "slri-drop-title", full ? `Sudah ${INSPECTION_MAX_FILES} file` : "Upload gambar atau PDF"),
    textNode("p", "slri-drop-note", full
      ? "Hapus file lama untuk menambah yang baru."
      : `JPG, PNG, WebP, atau PDF. Maksimal 10 MB per file, ${INSPECTION_MAX_FILES} file per mobil.`),
    pick,
    input,
  );
  if (!busy && !full) {
    drop.addEventListener("dragover", (event) => {
      event.preventDefault();
      drop.classList.add("is-over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", (event) => {
      event.preventDefault();
      drop.classList.remove("is-over");
      const dropped = Array.from(event.dataTransfer?.files ?? []);
      if (dropped.length) {
        uploadInspectionFiles(car, dropped);
      }
    });
  }

  const head = node("div", "slrinsp_upload_files_head", "slri-files-head");
  const count = textNode("span", "slri-files-count", `${files.length}/${INSPECTION_MAX_FILES}`);
  count.id = "slrinsp_upload_files_count";
  head.append(textNode("h3", "slri-box-title", "File inspeksi"), count);

  const error = messageSection("upload_error", runtime.error);
  error.classList.add("is-error");
  error.setAttribute("role", "alert");

  const list = files.length
    ? fileGridSection(car, files, runtime)
    : textNode("p", "slri-files-empty", "Belum ada file. Pembeli belum melihat inspeksi mobil ini.");
  if (!files.length) {
    list.id = "slrinsp_upload_files_empty";
  }

  const close = Button({ label: "Tutup", onClick: () => closeModal() });
  close.id = "slrinsp_upload_close_button";
  const actions = node("div", "slrinsp_upload_actions_section", "slri-actions-row slri-upload-actions");
  actions.append(close);

  section.append(drop, uploadProgressSection(car), error, head, list, actions);
  return section;
}

function uploadProgressSection(car) {
  const active = Number(uploadProgress.carId) === Number(car.id) && uploadProgress.total > 0;
  const wrap = node("div", "slrinsp_upload_progress", "slri-progress");
  wrap.hidden = !active;
  wrap.setAttribute("role", "status");
  const text = textNode("p", "slri-progress-text", progressText());
  text.id = "slrinsp_upload_progress_text";
  const bar = node("div", "slrinsp_upload_progress_bar", "slri-progress-bar");
  const fill = node("span", "slrinsp_upload_progress_fill", "slri-progress-fill");
  fill.style.width = `${progressPercent()}%`;
  bar.append(fill);
  wrap.append(text, bar);
  return wrap;
}

function progressText() {
  const current = Math.min(uploadProgress.done + 1, Math.max(1, uploadProgress.total));
  return `Mengunggah ${number(current)} dari ${number(uploadProgress.total)} file · ${uploadProgress.percent}%`;
}

/** Progres keseluruhan: file yang selesai ditambah bagian file yang sedang diunggah. */
function progressPercent() {
  if (!uploadProgress.total) {
    return 0;
  }
  return Math.min(100, Math.round(((uploadProgress.done + uploadProgress.percent / 100) / uploadProgress.total) * 100));
}

function setUploadProgress(patch) {
  Object.assign(uploadProgress, patch);
  const text = document.getElementById("slrinsp_upload_progress_text");
  if (text) {
    text.textContent = progressText();
  }
  const fill = document.getElementById("slrinsp_upload_progress_fill");
  if (fill) {
    fill.style.width = `${progressPercent()}%`;
  }
  const wrap = document.getElementById("slrinsp_upload_progress");
  if (wrap) {
    wrap.hidden = !uploadProgress.total;
  }
}

function fileGridSection(car, files, runtime) {
  const grid = node("div", "slrinsp_file_list", "slri-files");
  const images = files.filter((file) => !isPdfFile(file));
  const imageUrls = images.map((file) => inspectionPhotoUrl(file.file_path, CAR_PHOTO_LARGE));
  let imageNumber = 0;
  let pdfNumber = 0;
  files.forEach((file) => {
    const pdf = isPdfFile(file);
    const label = String(file.original_name ?? "").trim() || (pdf ? `PDF ${++pdfNumber}` : `Gambar ${++imageNumber}`);
    grid.append(fileCard({ car, file, pdf, label, imageIndex: pdf ? -1 : images.indexOf(file), imageUrls, runtime }));
  });
  return grid;
}

function fileCard({ car, file, pdf, label, imageIndex, imageUrls, runtime }) {
  const key = slugify(file.id);
  const card = node("article", `slrinsp_file_${key}`, pdf ? "slri-file is-pdf" : "slri-file");

  let preview;
  if (pdf) {
    preview = document.createElement("a");
    preview.href = file.file_path;
    preview.target = "_blank";
    preview.rel = "noopener";
    preview.setAttribute("aria-label", `Buka ${label}`);
    preview.append(createIcon("file"), textNode("span", "slri-file-badge", "PDF"));
  } else {
    preview = document.createElement("button");
    preview.type = "button";
    preview.setAttribute("aria-label", `Lihat ${label} layar penuh`);
    const image = document.createElement("img");
    image.src = inspectionPhotoUrl(file.file_path, CAR_PHOTO_SMALL);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    preview.append(image);
    preview.addEventListener("click", () => openPhotoViewer({ urls: imageUrls, index: imageIndex, alt: "Gambar inspeksi" }));
  }
  preview.id = `slrinsp_file_open_${key}`;
  preview.className = "slri-file-thumb";

  const meta = node("div", `slrinsp_file_meta_${key}`, "slri-file-meta");
  meta.append(
    textNode("span", "slri-file-name", label),
    textNode("span", "slri-file-size", [pdf ? "PDF" : "Gambar", fileSizeText(file.file_size)].filter(Boolean).join(" · ")),
  );

  if (Number(runtime.confirmDeleteFileId) === Number(file.id)) {
    const deleting = Number(runtime.deletingFileId) === Number(file.id);
    const ask = node("div", `slrinsp_file_confirm_${key}`, "slri-file-confirm");
    ask.setAttribute("role", "group");
    ask.setAttribute("aria-label", `Hapus ${label}?`);
    const row = node("div", `slrinsp_file_confirm_row_${key}`, "slri-file-confirm-row");
    const no = Button({ label: "Tidak", variant: "tidak", disabled: deleting, onClick: () => setRuntime({ confirmDeleteFileId: null }) });
    no.id = `slrinsp_file_delete_no_${key}`;
    const yes = Button({ label: deleting ? "Menghapus..." : "Ya", variant: "ya", disabled: deleting, onClick: () => deleteInspectionFile(car, file) });
    yes.id = `slrinsp_file_delete_yes_${key}`;
    row.append(no, yes);
    ask.append(textNode("p", "slri-file-confirm-text", "Hapus file ini?"), row);
    card.append(preview, meta, ask);
    return card;
  }

  const remove = document.createElement("button");
  remove.type = "button";
  remove.id = `slrinsp_file_delete_${key}`;
  remove.className = "slri-file-del";
  remove.setAttribute("aria-label", `Hapus ${label}`);
  remove.disabled = Boolean(runtime.uploadingCarId) || Boolean(runtime.deletingFileId);
  remove.append(createIcon("trash"));
  remove.addEventListener("click", () => setRuntime({ confirmDeleteFileId: file.id, error: "" }));
  card.append(preview, meta, remove);
  return card;
}

async function uploadInspectionFiles(car, picked) {
  if (!car?.id || runtimeState().uploadingCarId) {
    return;
  }

  const existing = filesForCar(currentOverview(), car.id).length;
  const { accepted, skipped } = checkInspectionFiles(picked, existing);
  const skippedText = skippedFilesMessage(skipped);
  // Pesan gagal tampil di dalam modal (bukan notifikasi), supaya tidak dobel.
  if (!accepted.length) {
    setRuntime({ error: skippedText, notice: "" });
    return;
  }

  uploadProgress.carId = car.id;
  uploadProgress.done = 0;
  uploadProgress.total = accepted.length;
  uploadProgress.percent = 0;
  setRuntime({ uploadingCarId: car.id, confirmDeleteFileId: null, error: "", notice: "" });

  const failed = [];
  for (const file of accepted) {
    setUploadProgress({ percent: 0 });
    try {
      const saved = await inspectionsResource.uploadFile(car.id, file, {
        onProgress: (percent) => setUploadProgress({ percent: Math.min(99, Number(percent) || 0) }),
      });
      if (saved) {
        setFilesForCar(car.id, [...filesForCar(currentOverview(), car.id).filter((item) => Number(item.id) !== Number(saved.id)), saved]);
      }
    } catch (error) {
      failed.push(`${file.name}: ${apiErrorMessage(error, "gagal diunggah.")}`);
    }
    setUploadProgress({ done: uploadProgress.done + 1, percent: 0 });
  }

  const uploaded = accepted.length - failed.length;
  uploadProgress.carId = null;
  uploadProgress.done = 0;
  uploadProgress.total = 0;
  uploadProgress.percent = 0;
  const errorText = [failed.length ? `${number(failed.length)} file gagal diunggah. ${failed[0]}` : "", skippedText].filter(Boolean).join(" ");
  setRuntime({ uploadingCarId: null, error: errorText, notice: "" });
  if (uploaded) {
    showToast(`${number(uploaded)} file inspeksi diunggah.`, { type: "success" });
  }
}

async function deleteInspectionFile(car, file) {
  if (runtimeState().deletingFileId) {
    return;
  }

  setRuntime({ deletingFileId: file.id, error: "" });
  try {
    await inspectionsResource.deleteFile(car.id, file.id);
    setFilesForCar(car.id, filesForCar(currentOverview(), car.id).filter((item) => Number(item.id) !== Number(file.id)));
    setRuntime({ deletingFileId: null, confirmDeleteFileId: null });
    showToast("File inspeksi dihapus.", { type: "success" });
  } catch (error) {
    setRuntime({ deletingFileId: null, error: apiErrorMessage(error, "File inspeksi gagal dihapus.") });
  }
}

function modalCarSummarySection(car, overview, mode = "input") {
  const state = inspectionState(car, overview);
  const section = node("section", "slrinsp_modal_car_summary_section", "slri-unit");
  const meta = node("div", "slrinsp_modal_car_summary_copy_section", "slri-unit-meta");
  [
    ["tag", car.license_plate_number],
    ["calendar", formatDate(car.registration_date)],
    ["gauge", car.mileage_km ? `${Number(car.mileage_km).toLocaleString("id-ID")} km` : ""],
  ].forEach(([icon, value]) => {
    if (value) {
      const item = document.createElement("span");
      item.append(createIcon(icon), document.createTextNode(value));
      meta.append(item);
    }
  });
  const badges = node("div", "slrinsp_modal_car_summary_badges_section", "slri-unit-tags");
  badges.append(
    ...(mode === "upload" ? [uploadPill(filesForCar(overview, car.id).length)] : statusPills(state)),
    ShowroomPill(`Iklan: ${listingLabel(car.listing_status)}`, "muted"),
  );
  section.append(meta, badges);
  return section;
}

function emptyReportSection({ car, templates, runtime, legacyReport }) {
  const section = node("section", "slrinsp_empty_report_section", "slri-start");
  const action = Button({ label: runtime.creating ? "Menyiapkan checklist..." : "Buat checklist", disabled: runtime.creating || !templates.length, onClick: () => createReportFromTemplates(car, templates) });
  action.id = "slrinsp_create_report_button";
  action.prepend(createIcon("plus", { className: "h-4 w-4" }));
  const close = Button({ label: "Tutup", onClick: () => closeModal() });
  close.id = "slrinsp_empty_close_button";
  const actions = node("div", "slrinsp_empty_report_actions_section", "slri-actions-row");
  actions.append(close, action);
  const title = templates.length
    ? (legacyReport ? "Inspeksi lama perlu dibuat ulang" : "Checklist belum dibuat")
    : "Checklist showroom belum dibuat";
  const description = templates.length
    ? (legacyReport
      ? "Laporan lama dibuat dengan checklist yang berbeda dari checklist showroom ini, jadi tidak bisa dipakai lagi. Buat checklist baru untuk mobil ini."
      : `Checklist dibuat dari ${templates.length} item checklist showroom. Semua item awalnya bernilai Baik, lalu ubah yang perlu.`)
    : "Pengisian belum bisa dimulai sampai pemilik showroom membuat checklist di Master Inspeksi.";
  const icon = textNode("span", "slri-empty-icon", "");
  icon.append(createIcon(legacyReport ? "history" : "clipboard"));
  section.append(
    icon,
    textNode("p", "slri-empty-title", title),
    textNode("p", "slri-empty-text", description),
    actions,
  );
  return section;
}

function reportFormSection({ car, report, templates, runtime, draft = null }) {
  const form = document.createElement("form");
  form.id = "slrinsp_report_form_section";
  form.className = "grid min-w-0 gap-4";
  const rememberDraft = () => rememberReportFormDraft(car.id, new FormData(form));
  form.addEventListener("input", rememberDraft);
  form.addEventListener("change", rememberDraft);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveReportForm(car, report, templates, false);
  });

  const summarySection = node("section", "slrinsp_report_summary_section", "slri-box");
  const summaryLabel = document.createElement("label");
  summaryLabel.setAttribute("for", "slrinsp_summary_notes_input");
  summaryLabel.className = "slri-label";
  summaryLabel.textContent = "Catatan ringkas";
  const summary = document.createElement("textarea");
  summary.id = "slrinsp_summary_notes_input";
  summary.name = "summary_notes";
  summary.rows = 3;
  summary.value = draftField(draft, "summary_notes", report.summary_notes ?? "");
  summary.placeholder = "Contoh: Unit siap jual, minor baret di bumper belakang.";
  summary.className = "slri-field";
  summarySection.append(summaryLabel, summary, textNode("p", "slri-box-note", "Wajib diisi minimal 10 karakter sebelum laporan diterbitkan."));

  const itemsSection = node("section", "slrinsp_report_items_section", "grid min-w-0 gap-3");
  groupTemplates(templates).forEach(([category, group]) => {
    itemsSection.append(templateGroupSection(category, group, report, draft));
  });
  itemsSection.append(nonCanonItemsNoticeSection(report, templates));

  const actions = node("section", "slrinsp_report_actions_section", "slri-actions");
  const isPublished = report.report_status === "published";
  const row = node("div", "slrinsp_report_actions_row", "slri-actions-row");
  // Di HP tombol ini disembunyikan (CSS .slri-close) supaya bilah tombol
  // tetap pendek; tombol silang di kepala modal tetap ada.
  const close = Button({ label: "Tutup", onClick: () => closeModal() });
  close.id = "slrinsp_report_close_button";
  close.classList.add("slri-close");
  const save = Button({ label: runtime.saving ? "Menyimpan..." : "Simpan checklist", disabled: runtime.saving || runtime.publishing });
  save.id = "slrinsp_save_report_button";
  save.type = "submit";
  save.prepend(createIcon("clipboard", { className: "h-4 w-4" }));
  const publish = Button({
    label: runtime.publishing ? "Menerbitkan..." : isPublished ? "Sudah terbit" : "Terbitkan",
    variant: "ya",
    disabled: runtime.saving || runtime.publishing || isPublished,
    onClick: () => saveReportForm(car, report, templates, true),
  });
  publish.id = "slrinsp_publish_report_button";
  publish.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  row.append(close, save, publish);
  actions.append(row);

  form.append(summarySection, itemsSection, actions);
  return form;
}

function templateGroupSection(category, templates, report, draft = null) {
  const section = node("section", `slrinsp_item_group_section_${slugify(category)}`, "slri-box");
  const head = node("header", `slrinsp_item_group_header_${slugify(category)}`, "slri-box-head");
  head.append(
    textNode("h3", "slri-box-title", categoryLabel(category)),
    textNode("p", "slri-box-note", `${templates.length} item`),
  );
  const list = node("div", `slrinsp_item_group_list_${slugify(category)}`, "slri-items");
  templates.forEach((template) => {
    list.append(templateItemSection(template, report, draft));
  });
  section.append(head, list);
  return section;
}

function templateItemSection(template, report, draft = null) {
  const item = (report.items ?? []).find((entry) => Number(entry.template_id) === Number(template.id));
  const key = slugify(template.id);
  const section = node("section", `slrinsp_item_section_${key}`, "slri-item");
  section.dataset.itemId = item?.id ? String(item.id) : "";
  section.dataset.templateId = String(template.id);
  const nameId = `slrinsp_item_name_${key}`;
  const name = textNode("h4", "slri-item-name", template.item_name);
  name.id = nameId;
  const description = document.createElement("input");
  description.type = "hidden";
  description.id = `slrinsp_item_description_input_${key}`;
  description.name = `description_${template.id}`;
  description.value = draftField(draft, `description_${template.id}`, item?.description ?? template.description ?? "");

  const statusWrap = node("div", `slrinsp_item_status_section_${key}`, "slri-options");
  statusWrap.setAttribute("role", "radiogroup");
  statusWrap.setAttribute("aria-labelledby", nameId);
  ITEM_STATUS_OPTIONS.forEach(([value, label]) => {
    const optionId = `slrinsp_item_status_input_${key}_${value}`;
    const labelNode = document.createElement("label");
    labelNode.className = `slri-option is-${value}`;
    // Sengaja TIDAK memakai for=/id pasangan di sini -- ensureControlId()
    // (utils/controlIds.js) menjamin id UNIK global dan bisa mengganti id
    // input ini ke id lain begitu re-render membuat elemen baru sementara id
    // lama masih "dimiliki" elemen lama yang sudah lepas dari DOM. Kalau
    // labelNode punya for= yang menunjuk id yang sudah tidak cocok lagi,
    // spesifikasi HTML memaksa klik label mencari elemen lewat for= itu --
    // BUKAN lewat kontrol yang bersarang di dalamnya -- jadi klik di mana pun
    // pada label selain tepat di atas radio-nya tidak melakukan apa-apa.
    // input tetap bersarang langsung di dalam labelNode di bawah, jadi tanpa
    // for= browser otomatis memakai hubungan bersarang itu dan klik di mana
    // pun pada card ini selalu memilih radio-nya, kebal dari id yang berubah.
    const input = document.createElement("input");
    input.id = optionId;
    input.name = `status_${template.id}`;
    input.type = "radio";
    input.value = value;
    input.checked = normalizeItemStatus(draftField(draft, `status_${template.id}`, item?.result_status)) === value;
    labelNode.append(input, document.createTextNode(label));
    statusWrap.append(labelNode);
  });

  const notesWrap = node("div", `slrinsp_item_notes_section_${key}`, "slri-notes");
  const notesLabel = document.createElement("label");
  notesLabel.setAttribute("for", `slrinsp_item_notes_input_${key}`);
  notesLabel.className = "slri-notes-label";
  notesLabel.textContent = "Catatan (opsional)";
  const notes = document.createElement("textarea");
  notes.id = `slrinsp_item_notes_input_${key}`;
  notes.name = `notes_${template.id}`;
  notes.rows = 1;
  notes.value = draftField(draft, `notes_${template.id}`, item?.notes ?? "");
  notes.placeholder = "Tulis bila ada yang perlu dicatat";
  notes.className = "slri-field";
  notesWrap.append(notesLabel, notes);

  section.append(
    name,
    textNode("p", "slri-item-desc", template.description ?? "Keterangan item belum diisi."),
    description,
    statusWrap,
    notesWrap,
  );
  return section;
}

function nonCanonItemsNoticeSection(report, templates) {
  const knownTemplateIds = new Set(templates.map((template) => Number(template.id)));
  const items = (report.items ?? []).filter((item) => !knownTemplateIds.has(Number(item.template_id)));
  if (!items.length) {
    return document.createDocumentFragment();
  }

  const section = node("section", "slrinsp_non_canon_items_section", "slri-box slri-legacy");
  section.append(
    textNode("h3", "slri-box-title", "Item lama di luar checklist"),
    textNode("p", "slri-box-note", `${items.length} item lama tidak ada di checklist showroom sekarang, jadi hanya bisa dilihat.`),
  );

  items.forEach((item) => {
    section.append(nonCanonItemSection(item));
  });

  return section;
}

function nonCanonItemSection(item) {
  const key = slugify(item.id);
  const section = node("section", `slrinsp_non_canon_item_section_${key}`, "slri-legacy-item");
  section.dataset.itemId = String(item.id);
  const status = normalizeItemStatus(item.result_status, "");
  const label = ITEM_STATUS_OPTIONS.find(([value]) => value === status)?.[1] ?? normalizeStatus(item.result_status);
  const pillRow = document.createElement("div");
  pillRow.append(ShowroomPill(label, ITEM_STATUS_TONES[status] ?? "muted"));
  section.append(
    textNode("h4", "slri-item-name", item.item_name_snapshot || item.template?.item_name || "Item lama"),
    pillRow,
    textNode("p", "slri-item-desc", item.notes || item.description || "Tidak ada catatan."),
  );
  return section;
}

async function createReportFromTemplates(car, templates) {
  if (!car?.id || !templates.length) {
    return;
  }

  setRuntime({ creating: true, error: "", notice: "" });

  try {
    const report = await inspectionsResource.createReport(car.id, {
      report_status: "draft",
      summary_notes: "",
      inspected_at: sqlDateTimeNow(),
      items: templates.map((template) => ({
        template_id: template.id,
        result_status: "good",
        description: template.description ?? null,
        notes: null,
      })),
    });
    applyReportToOverview(car.id, report);
    setRuntime({ creating: false, notice: "Checklist inspeksi siap diisi." });
    showToast("Checklist inspeksi siap diisi.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Checklist inspeksi gagal dibuat.";
    setRuntime({ creating: false, error: message });
    showToast(message, { type: "error" });
  }
}

async function saveReportForm(car, report, templates, publish) {
  if (!report?.id) {
    return;
  }

  const form = document.getElementById("slrinsp_report_form_section");
  if (!form) {
    return;
  }
  const formData = new FormData(form);
  rememberReportFormDraft(car.id, formData);

  if (publish) {
    const guardMessage = publishGuardMessage({ formData, report, templates });

    if (guardMessage) {
      setRuntime({ error: guardMessage, notice: "" });
      showToast(guardMessage, { type: "error" });
      return;
    }
  }

  setRuntime({ saving: !publish, publishing: publish, error: "", notice: "" });

  try {
    let updated = await inspectionsResource.updateReport(report.id, {
      report_status: publish ? "published" : "completed",
      summary_notes: textValue(formData, "summary_notes"),
      inspected_at: report.inspected_at ?? sqlDateTimeNow(),
    });
    const currentItems = new Map((updated?.items ?? report.items ?? []).map((item) => [Number(item.template_id), item]));

    for (const template of templates) {
      const existing = currentItems.get(Number(template.id));
      const payload = {
        template_id: Number(template.id),
        result_status: normalizeItemStatus(textValue(formData, `status_${template.id}`)),
        description: nullableText(formData, `description_${template.id}`) ?? template.description ?? null,
        notes: nullableText(formData, `notes_${template.id}`),
      };

      updated = existing?.id
        ? await inspectionsResource.updateItem(updated.id, existing.id, payload)
        : await inspectionsResource.createItem(updated.id, payload);
    }

    reportFormDrafts.delete(Number(car.id));
    applyReportToOverview(car.id, updated);
    const message = publish ? "Laporan inspeksi berhasil diterbitkan." : "Checklist inspeksi berhasil disimpan.";
    setRuntime({
      saving: false,
      publishing: false,
      notice: message,
    });
    showToast(message, { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Checklist inspeksi gagal disimpan.";
    setRuntime({ saving: false, publishing: false, error: message });
    showToast(message, { type: "error" });
  }
}

function applyReportToOverview(carId, report) {
  const current = currentOverview();
  const status = report?.report_status === "published" || report?.report_status === "completed" ? "completed" : "partial";
  commitOverview(normalizeOverview({
    ...current,
    cars: current.cars.map((car) => Number(car.id) === Number(carId) ? { ...car, inspection_summary_status: status } : car),
    reports_by_car_id: {
      ...current.reports_by_car_id,
      [carId]: report,
    },
  }));
  patchSellerCarsSnapshot((car) => Number(car.id) === Number(carId), { inspection_summary_status: status });
}

/** File inspeksi satu mobil di overview, plus jumlahnya di data Katalog. */
function setFilesForCar(carId, files) {
  const current = currentOverview();
  commitOverview(normalizeOverview({
    ...current,
    inspection_files_by_car_id: { ...current.inspection_files_by_car_id, [String(carId)]: files },
  }));
  patchSellerCarsSnapshot((car) => Number(car.id) === Number(carId), { inspection_file_count: files.length });
}

function currentOverview() {
  return normalizeOverview(sellerState.working("sellerInspection", "overview", sellerState.snapshot("inspectionOverview", emptyOverview())));
}

function commitOverview(next) {
  appStore.patchState("working.sellerInspection.overview", {
    data: next,
    hydratedAt: Date.now(),
  }, "seller:inspection-overview-sync");
  appStore.patchState("snapshot.seller.inspectionOverview", {
    data: compactOverview(next, 10),
    fetchedAt: Date.now(),
    ttl: 120,
    version: "seller-inspection-overview-v1",
    stale: false,
  }, "seller:inspection-overview-snapshot-sync");
}

function patchSellerCarsSnapshot(matches, patch) {
  ["snapshot.seller.cars", "working.sellerCars.cars"].forEach((path) => {
    const current = appStore.get(path, null);
    const cars = current?.data?.cars ?? [];

    if (!cars.length) {
      return;
    }

    appStore.patchState(path, {
      ...current,
      data: {
        ...current.data,
        cars: cars.map((car) => matches(car) ? { ...car, ...patch } : car),
      },
      fetchedAt: current.fetchedAt ?? Date.now(),
      hydratedAt: current.hydratedAt ?? Date.now(),
      stale: false,
    }, "seller:inspection-car-status-sync");
  });
}

function closeInspectionModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === INSPECTION_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function loadingSection() {
  const section = node("section", "slrinsp_loading_section", "grid gap-3");
  section.append(Skeleton({ lines: 3 }), Skeleton({ lines: 8 }));
  return section;
}

function messageSection(type, text) {
  const section = node("section", `slrinsp_${type}_section`, `slri-msg is-${type}`);
  section.setAttribute("role", type === "error" ? "alert" : "status");
  section.textContent = text;
  section.hidden = !text;
  return section;
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = node("div", id, "slri-empty");
  const tile = textNode("span", "slri-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slri-empty-title", title), textNode("p", "slri-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

/**
 * Status inspeksi satu mobil untuk tampilan dan saringan. Laporan yang dibuat
 * dengan checklist lain (bukan checklist showroom mobil itu) dihitung belum
 * dicek, sama seperti InspectionService::overviewSummary() di server.
 */
function inspectionState(car, overview) {
  const report = reportForCar(overview, car.id);
  const legacy = !report && Boolean(rawReportForCar(overview, car.id));
  const carStatus = String(car.inspection_summary_status ?? "");
  const status = report && (carStatus === "completed" || carStatus === "partial") ? carStatus : "not_checked";
  return { report, legacy, status, published: report?.report_status === "published" };
}

function statusCounts(overview) {
  const counts = { "": overview.cars.length, not_checked: 0, partial: 0, completed: 0, published: 0 };
  overview.cars.forEach((car) => {
    const state = inspectionState(car, overview);
    counts[state.status] += 1;
    if (state.published) {
      counts.published += 1;
    }
  });
  return counts;
}

/** Versi upload: jumlah mobil yang sudah/belum punya file, dan jumlah file. */
function uploadCounts(overview) {
  const counts = { "": overview.cars.length, missing: 0, uploaded: 0, files: 0 };
  overview.cars.forEach((car) => {
    const total = filesForCar(overview, car.id).length;
    counts[total ? "uploaded" : "missing"] += 1;
    counts.files += total;
  });
  return counts;
}

function carStatus(car, overview, mode) {
  if (mode === "upload") {
    return filesForCar(overview, car.id).length ? "uploaded" : "missing";
  }
  return inspectionState(car, overview).status;
}

function filesForCar(overview, carId) {
  const files = overview.inspection_files_by_car_id?.[String(carId)];
  return Array.isArray(files) ? files : [];
}

function isPdfFile(file) {
  return file?.kind === "pdf" || file?.mime_type === "application/pdf";
}

/**
 * Showroom (cabang) yang sedang dikelola: cabang aktif, lalu showroom
 * pertama di overview (sama dengan cabang pertama yang dimuat seller).
 */
function currentShowroomId(overview) {
  const active = Number(activeShowroom.id() ?? 0);
  if (active > 0) {
    return active;
  }
  const known = Object.keys(overview.inspection_modes_by_showroom_id ?? {}).map(Number).filter((id) => id > 0).sort((a, b) => a - b);
  return known[0] ?? (Number(overview.cars[0]?.showroom_id ?? 0) || 0);
}

function statusPills(state) {
  if (state.legacy) {
    return [ShowroomPill("Wajib inspeksi ulang", "warn")];
  }
  if (state.status === "completed") {
    return [state.published ? ShowroomPill("Diterbitkan", "ok") : ShowroomPill("Selesai, belum diterbitkan", "info")];
  }
  if (state.status === "partial") {
    return [ShowroomPill("Sebagian", "warn")];
  }
  return [ShowroomPill("Belum dicek", "muted")];
}

function carSearchText(car) {
  return [
    car.brand_name,
    car.model_name,
    car.sub_model_name,
    car.license_plate_number,
    car.location_name,
    car.transmission,
    transmissionLabel(car.transmission),
    car.primary_color,
  ].filter(Boolean).join(" ").toLowerCase();
}

function listingLabel(value) {
  return LISTING_LABELS[value] ?? normalizeStatus(value);
}

function transmissionLabel(value) {
  return TRANSMISSION_LABELS[value] ?? (value ? normalizeStatus(value) : "");
}

function formatDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * render() membuat ulang seluruh halaman; kembalikan fokus ke kontrol yang
 * sama (misalnya tombol saringan yang baru diklik) supaya pengguna keyboard
 * tidak terlempar ke awal halaman.
 */
function captureFocus(root) {
  const active = document.activeElement;
  if (!active || !active.id || !root.contains(active)) {
    return null;
  }
  return {
    id: active.id,
    start: typeof active.selectionStart === "number" ? active.selectionStart : null,
    end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
  };
}

function restoreFocus(root, focus) {
  if (!focus) {
    return;
  }
  const target = root.querySelector(`#${CSS.escape(focus.id)}`);
  if (!target) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    target.setSelectionRange(focus.start, focus.end ?? focus.start);
  }
}

function normalizeOverview(overview = {}) {
  const cars = Array.isArray(overview.cars) ? overview.cars : [];
  const reportsByCarId = overview.reports_by_car_id ?? {};
  const templates = Array.isArray(overview.templates) ? overview.templates : [];
  const masterSections = Array.isArray(overview.master_sections) ? overview.master_sections : [];
  return {
    cars,
    reports_by_car_id: reportsByCarId,
    templates,
    templates_by_showroom_id: overview.templates_by_showroom_id && typeof overview.templates_by_showroom_id === "object"
      ? overview.templates_by_showroom_id
      : {},
    master_sections: masterSections,
    inspection_modes_by_showroom_id: plainObject(overview.inspection_modes_by_showroom_id),
    inspection_files_by_car_id: plainObject(overview.inspection_files_by_car_id),
    summary: {
      total_cars: cars.length,
      completed: cars.filter((car) => car.inspection_summary_status === "completed").length,
      partial: cars.filter((car) => car.inspection_summary_status === "partial").length,
      not_checked: cars.filter((car) => car.inspection_summary_status === "not_checked").length,
      published_reports: Object.values(reportsByCarId).filter((report) => report?.is_current_master === true && report?.report_status === "published").length,
      ...(overview.summary ?? {}),
    },
  };
}

function compactOverview(overview, limit = 10) {
  const cars = overview.cars.slice(0, limit);
  const ids = new Set(cars.map((car) => String(car.id)));
  const reports = Object.fromEntries(Object.entries(overview.reports_by_car_id ?? {}).filter(([carId]) => ids.has(String(carId))));
  const files = Object.fromEntries(Object.entries(overview.inspection_files_by_car_id ?? {}).filter(([carId]) => ids.has(String(carId))));
  return normalizeOverview({
    ...overview,
    cars,
    reports_by_car_id: reports,
    inspection_files_by_car_id: files,
  });
}

/** Objek biasa; array kosong dari server (PHP mengirim [] untuk daftar kosong) dianggap {}. */
function plainObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function emptyOverview() {
  return normalizeOverview({
    cars: [],
    reports_by_car_id: {},
    templates: [],
    templates_by_showroom_id: {},
    summary: {},
  });
}

function reportForCar(overview, carId) {
  const report = rawReportForCar(overview, carId);
  return report?.is_current_master === true ? report : null;
}

function rawReportForCar(overview, carId) {
  return overview.reports_by_car_id?.[carId] ?? overview.reports_by_car_id?.[String(carId)] ?? null;
}

function templatesForCar(overview, car) {
  const showroomId = Number(car?.showroom_id ?? 0);
  if (!showroomId) {
    return [];
  }

  return Array.isArray(overview.templates_by_showroom_id?.[showroomId])
    ? overview.templates_by_showroom_id[showroomId]
    : Array.isArray(overview.templates_by_showroom_id?.[String(showroomId)])
      ? overview.templates_by_showroom_id[String(showroomId)]
      : [];
}

function groupTemplates(templates = []) {
  const groups = new Map();
  templates.forEach((template) => {
    const category = template.category_name || "general";
    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category).push(template);
  });
  return Array.from(groups.entries());
}

function categoryLabel(category) {
  return inspectionCategoryLabel(category);
}

function carTitle(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].filter(Boolean).join(" ") || "Mobil seller";
}

function normalizeStatus(value) {
  return String(value ?? "-").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function textValue(formData, key) {
  return String(formData.get(key) ?? "").trim();
}

function draftField(draft, key, fallback = "") {
  return draft && Object.prototype.hasOwnProperty.call(draft, key)
    ? String(draft[key] ?? "")
    : fallback;
}

function rememberReportFormDraft(carId, formData) {
  const draft = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      draft[key] = value;
    }
  }
  reportFormDrafts.set(Number(carId), draft);
}

function nullableText(formData, key) {
  const value = textValue(formData, key);
  return value === "" ? null : value;
}

function normalizeItemStatus(value, fallback = "good") {
  return ITEM_STATUS_ALIASES[String(value ?? "").trim()] ?? fallback;
}

function hasValidItemStatus(value) {
  return Object.prototype.hasOwnProperty.call(ITEM_STATUS_ALIASES, String(value ?? "").trim());
}

function publishGuardMessage({ formData, report, templates }) {
  if (!templates.length) {
    return "Checklist showroom belum dibuat. Laporan belum bisa diterbitkan.";
  }

  const summaryNotes = textValue(formData, "summary_notes");
  if (summaryNotes.length < 10) {
    return "Catatan ringkas wajib diisi minimal 10 karakter sebelum laporan diterbitkan.";
  }

  for (const template of templates) {
    if (!hasValidItemStatus(formData.get(`status_${template.id}`))) {
      return `Kondisi item "${template.item_name}" wajib dipilih sebelum laporan diterbitkan.`;
    }

    const description = nullableText(formData, `description_${template.id}`) ?? template.description ?? "";
    if (!String(description).trim()) {
      return `Keterangan item "${template.item_name}" wajib tersedia sebelum laporan diterbitkan.`;
    }
  }

  return "";
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  element.id = id;
  element.className = className;
  return element;
}

function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text ?? "";
  return element;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:inspection-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:inspection-runtime");
}

function slugify(value) {
  return String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "item";
}

function sqlDateTimeNow() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}
