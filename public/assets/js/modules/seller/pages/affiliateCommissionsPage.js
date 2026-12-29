import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { carsResource } from "../../../resources/carsResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { sellerState } from "../state/sellerState.js";
import { sellerAffiliateCommissionService } from "../services/sellerAffiliateCommissionService.js";
import { SellerCommissionValueField, formatCommissionInput } from "../components/sellerCommissionValueField.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerMarketingStyle } from "../components/sellerMarketingStyle.js";
import { SellerStatTiles } from "../components/sellerStatTiles.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import {
  SALES_REPORT_PERIODS,
  SellerPageTabs,
  createReportFilters,
  createSellerAffiliateSalesReport,
  marketingReportFileName,
  marketingText,
} from "../components/sellerAffiliateSalesReport.js";
import { createSellerAffiliateClickReport, marketingReportWorkbook } from "../components/sellerAffiliateClickReport.js";
import { FLOW_TABS, createSellerAffiliateFlowReports, flowReportWorkbook, flowSummaryRows } from "../components/sellerAffiliateFlowReport.js";
import { xlsxBlob } from "../../../utils/xlsxWorkbook.js";
import { downloadBlobFile } from "../../transactions/paymentDownload.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";

const RUNTIME_KEY = "sellerAffiliateCommissions";
// Tab halaman: Report Penjualan (bawaan), Report Klik (?tab=klik), Booking
// Fee, Dibagikan, Pelunasan, Alur (?tab=booking-fee|dibagikan|pelunasan|alur,
// tugas 080-083), dan Aturan Komisi (?tab=aturan). Modal aturan (mode=...)
// selalu berada di tab Aturan Komisi.
const PAGE_PATH = "/seller/affiliate-commissions";
const RULES_TAB = "aturan";
const RULES_PATH = `${PAGE_PATH}?tab=${RULES_TAB}`;
const CLICKS_TAB = "klik";
// ?tab= -> bagian report di createSellerAffiliateFlowReports().
const FLOW_VIEWS = {
  [FLOW_TABS.booking]: "booking",
  [FLOW_TABS.shared]: "shared",
  [FLOW_TABS.payoff]: "payoff",
  [FLOW_TABS.flow]: "flow",
};
// Pindah tab = navigasi baru (halaman dibuat ulang oleh router), jadi
// periode + Marketing yang dipilih dibawa ke halaman berikutnya.
let carriedFilters = null;
const COMMISSION_MODAL_KEY = "slrafc-commission-modal";
const DEFAULT_RUNTIME = {
  globalSaving: false,
  overrideSaving: false,
  globalError: "",
  overrideError: "",
  globalPending: null,
  overridePending: null,
  query: {
    keyword: "",
    status: "",
    type: "",
    period: "",
    page: 1,
    pageSize: 10,
  },
};
// Ketikan di kolom cari disimpan dengan aksi ini dan disaring langsung di
// daftar yang sudah tampil, tanpa render ulang (lihat bindEvents).
const FILTER_DRAFT_ACTION = "seller-affiliate-commissions:filter-draft";
const STATUS_FILTERS = [
  ["", "Semua"],
  ["active", "Aktif"],
  ["inactive", "Nonaktif"],
];
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
// Sama dengan label status iklan di Inspeksi dan dasbor seller.
const LISTING_LABELS = {
  draft: "Draft",
  published: "Tayang",
  reserved: "Dipesan",
  sold: "Terjual",
  view_sold: "Terjual",
  archived: "Diarsipkan",
};

export function SellerAffiliateCommissionsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  // Report Penjualan dan Report Klik: satu node masing-masing untuk seluruh
  // umur halaman, dipasang ulang di setiap render supaya saringan dan datanya
  // tidak hilang. Saringan periode + Marketing dipakai bersama.
  let reports = null;

  const rerender = () => render(root, currentContext, actions, reports);

  const actions = {
    openGlobalRule() {
      runtimeReset();
      currentContext?.router?.navigate(buildPath({ mode: "global" }));
    },
    createOverride() {
      runtimeReset();
      currentContext?.router?.navigate(buildPath({ mode: "create" }));
    },
    detailOverride(rule) {
      runtimeReset();
      currentContext?.router?.navigate(buildPath({ ruleId: rule.id, mode: "detail" }));
    },
    editOverride(rule) {
      runtimeReset();
      currentContext?.router?.navigate(buildPath({ ruleId: rule.id, mode: "edit" }));
    },
    closeDetail() {
      runtimeReset();
      currentContext?.router?.navigate(RULES_PATH);
    },
    switchTab(tab) {
      carriedFilters = reports ? { values: reports.filters.get(), at: Date.now() } : null;
      currentContext?.router?.navigate(tab === "report" ? PAGE_PATH : `${PAGE_PATH}?tab=${encodeURIComponent(tab)}`);
    },
    applyFilters(nextFilters) {
      setRuntime({
        query: {
          ...runtimeState().query,
          ...nextFilters,
          page: 1,
        },
      });
    },
    changePage(nextPage) {
      setRuntime({
        query: {
          ...runtimeState().query,
          page: nextPage,
        },
      });
    },
    changePerPage(nextPageSize) {
      setRuntime({
        query: {
          ...runtimeState().query,
          page: 1,
          pageSize: nextPageSize,
        },
      });
    },
    async saveGlobalRule(payload) {
      setRuntime({ globalSaving: true, globalError: "", globalPending: payload });

      try {
        await sellerAffiliateCommissionService.saveGlobalRule(payload);
        await refreshWorkingState(currentContext, currentContext?.query?.rule_id ?? null);
        syncCommissionSnapshot();
        setRuntime({ globalSaving: false, globalError: "", globalPending: null });
        showToast("Aturan komisi umum berhasil disimpan.", { type: "success" });
        currentContext?.router?.navigate(RULES_PATH);
      } catch (error) {
        const message = apiErrorMessage(error, "Aturan komisi umum gagal disimpan.");
        setRuntime({
          globalSaving: false,
          globalError: message,
        });
        showToast(message, { type: "error" });
      }
    },
    async saveOverride(payload) {
      const mode = modeFromQuery(currentContext?.query);
      const ruleId = currentContext?.query?.rule_id ?? "";
      setRuntime({ overrideSaving: true, overrideError: "", overridePending: payload });

      try {
        const rule = mode === "edit" && ruleId
          ? await sellerAffiliateCommissionService.updateOverride(ruleId, payload)
          : await sellerAffiliateCommissionService.createOverride(payload);

        await refreshWorkingState(currentContext, rule?.id ?? null);
        syncCommissionSnapshot();
        setRuntime({ overrideSaving: false, overrideError: "", overridePending: null });
        showToast(mode === "edit" ? "Aturan khusus berhasil diperbarui." : "Aturan khusus berhasil dibuat.", { type: "success" });
        currentContext?.router?.navigate(buildPath({ ruleId: rule?.id, mode: "detail" }));
      } catch (error) {
        const message = apiErrorMessage(error, "Aturan khusus gagal disimpan.");
        setRuntime({
          overrideSaving: false,
          overrideError: message,
        });
        showToast(message, { type: "error" });
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      ensureRuntime();
      runtimeReset();
    },
    mount(context) {
      currentContext = context;
      ensureRuntime();
      root = document.createElement("div");
      disposeReports(reports);
      reports = createReports(context?.router, liveHashQuery().period);
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      // Ketikan di kolom cari disaring langsung di daftar yang sudah tampil
      // (applyOverrideListView), bukan lewat render ulang, supaya kolomnya
      // tidak dibuat ulang di tengah ketikan dan keyboard HP tidak terganggu.
      unsubscribe = appStore.subscribe((state, action) => {
        if (action !== FILTER_DRAFT_ACTION) {
          rerender();
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      closeCommissionModal();
      disposeReports(reports);
      reports = null;
      unsubscribe = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function createReports(router, period = "") {
  // Dari kartu Dashboard: ?period=... ikut periode yang dipilih di sana.
  const fromLink = SALES_REPORT_PERIODS.some(([key]) => key === period) ? { period } : {};
  const carried = carriedFilters && Date.now() - carriedFilters.at < 10000 ? carriedFilters.values : fromLink;
  carriedFilters = null;
  const filters = createReportFilters(carried);
  const sales = createSellerAffiliateSalesReport({ router, filters });
  const clicks = createSellerAffiliateClickReport({ filters });
  const flow = createSellerAffiliateFlowReports({ router, filters });
  const downloadButton = Button({
    id: "slrafr_download_button",
    label: "Unduh Excel",
    variant: "netral",
    onClick: () => downloadReports(downloadButton, sales, clicks, flow),
  });
  downloadButton.classList.add("slraf-main-btn", "slrafr-download");
  downloadButton.prepend(createIcon("download", { className: "h-4 w-4" }));
  return { filters, sales, clicks, flow, downloadButton };
}

function disposeReports(reports) {
  reports?.sales.dispose();
  reports?.clicks.dispose();
  reports?.flow.dispose();
}

/** Satu file Excel: semua tab report untuk saringan yang dipilih. */
async function downloadReports(button, sales, clicks, flow) {
  if (button.disabled) {
    return;
  }
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  try {
    const [salesData, clickData, flowData] = await Promise.all([sales.ensureReport(), clicks.ensureReport(), flow.ensureReport()]);
    const marketing = marketingText();
    const showroom = sellerState.snapshot("showroom", null)?.name ?? "";
    const flowSheets = { summaryRows: flowSummaryRows(flowData), sheets: flowReportWorkbook(flowData, { marketing, showroom }) };
    const blob = xlsxBlob(marketingReportWorkbook(salesData, clickData, { marketing, showroom, flowSheets }));
    downloadBlobFile(blob, marketingReportFileName(salesData, marketing));
  } catch (error) {
    showToast("File Excel gagal dibuat. Coba lagi.", { type: "error" });
  } finally {
    button.disabled = false;
    button.removeAttribute("aria-busy");
  }
}

function render(root, context, actions, reports = null) {
  if (!root || !context) {
    return;
  }

  ensureShowroomPageStyle();
  ensureSellerMarketingStyle();

  const focus = captureFocus(root);
  const snapshotPayload = sellerState.snapshot("affiliateCommissionRules", { global_rule: null, overrides: [], meta: {} });
  const workingPayload = sellerState.working("sellerAffiliateCommissions", "rules", snapshotPayload);
  const carsSnapshot = sellerState.snapshot("cars", { cars: [] });
  const carsPayload = sellerState.working("sellerAffiliateCommissions", "cars", carsSnapshot);
  const payload = workingPayload ?? snapshotPayload ?? { global_rule: null, overrides: [], meta: {} };
  const overrides = payload.overrides ?? [];
  const globalRule = payload.global_rule ?? null;
  const cars = carsPayload?.cars ?? carsSnapshot?.cars ?? [];
  const rulesHydratedAt = appStore.get("working.sellerAffiliateCommissions.rules.hydratedAt", 0) ?? 0;
  const carsHydratedAt = appStore.get("working.sellerAffiliateCommissions.cars.hydratedAt", 0) ?? 0;
  const runtime = runtimeState();
  const query = runtime.query ?? DEFAULT_RUNTIME.query;
  // Status, jenis, dan periode disaring saat daftar dibuat. Kata kunci dan
  // halaman disaring di daftar yang sudah tampil (applyOverrideListView)
  // supaya kolom cari tidak dibuat ulang setiap ketikan.
  const filteredOverrides = filterOverrides(overrides, { ...query, keyword: "" });
  const summary = sellerAffiliateCommissionService.summary({ globalRule, overrides });
  // Dibaca langsung dari hash, bukan context.query: menutup modal
  // (closeModal() -> onClose() -> router.navigate() -> uiStore.closeModal())
  // memicu appStore.subscribe() di sini beberapa kali secara sinkron, SEBELUM
  // event hashchange sungguhan sempat diproses dan memperbarui context yang
  // dipegang halaman ini. Kalau mode masih dibaca dari context yang basi itu,
  // render ini menyimpulkan modal "seharusnya masih terbuka" dan membukanya
  // lagi -- persis kedipan yang dilaporkan. window.location.hash sendiri
  // sudah berubah sinkron begitu router.navigate() dipanggil, jadi ini selalu
  // mencerminkan tujuan navigasi yang sebenarnya, bukan yang basi.
  const routeQuery = liveHashQuery();
  const mode = modeFromQuery(routeQuery);
  const selectedOverride = sellerAffiliateCommissionService.resolveSelectedOverride({
    overrides,
    ruleId: routeQuery.rule_id ?? "",
  });
  const availableCars = sellerAffiliateCommissionService.eligibleCars(cars, overrides, routeQuery.rule_id ?? "");
  const rulesLoading = !rulesHydratedAt && !(snapshotPayload?.global_rule || snapshotPayload?.overrides?.length);

  const tab = activeTab(routeQuery, reports);
  const frame = node("section", "slrafc_page", "slrs slraf slrafc");
  frame.dataset.ds = "seller.commissions.page";
  frame.dataset.tab = tab;
  frame.append(
    pageHead(context.router, actions, tab === RULES_TAB ? null : reports?.downloadButton),
    SellerPageTabs({
      id: "slrafc_tabs",
      label: "Isi halaman Komisi",
      active: tab,
      tabs: [
        { key: "report", label: "Report Penjualan", icon: "chart" },
        { key: CLICKS_TAB, label: "Report Klik", icon: "link" },
        { key: FLOW_TABS.booking, label: "Booking Fee", icon: "transaction" },
        { key: FLOW_TABS.shared, label: "Dibagikan", icon: "chain" },
        { key: FLOW_TABS.payoff, label: "Pelunasan", icon: "circleCheck" },
        { key: FLOW_TABS.flow, label: "Alur", icon: "sitemap" },
        { key: RULES_TAB, label: "Aturan Komisi", icon: "commission" },
      ],
      onChange: (next) => actions.switchTab(next),
    }),
  );

  if (tab === "report" || tab === CLICKS_TAB || FLOW_VIEWS[tab]) {
    const report = FLOW_VIEWS[tab] ? reports.flow[FLOW_VIEWS[tab]] : (tab === CLICKS_TAB ? reports.clicks : reports.sales);
    frame.append(report.node);
    // Muat ulang bila periode/Marketing diganti di tab report lainnya.
    report.activate();
  } else {
    frame.append(applyDesignHook(summarySection({ summary, globalRule, actions }), "seller.commissions.summary"));
    const layout = node("div", "slrafc_content_section", "slraf-stack");
    layout.append(applyDesignHook(overridesSection({
      overrides: filteredOverrides,
      allOverrides: overrides,
      query,
      loading: rulesLoading,
      actions,
    }), "seller.commissions.overrides"));
    frame.append(layout);
  }

  root.replaceChildren(frame);
  restoreFocus(root, focus);

  if (mode === "detail" && selectedOverride) {
    openDetailModal({ rule: selectedOverride, actions });
  } else if (mode === "global") {
    openGlobalRuleModal({ globalRule, runtime, actions });
  } else if (mode === "create" || mode === "edit") {
    openOverrideFormModal({
      mode,
      selectedOverride,
      availableCars,
      carsSnapshot,
      carsHydratedAt,
      runtime,
      actions,
    });
  } else {
    closeCommissionModal();
  }
}

function activeTab(query, reports) {
  if (!reports?.sales || query?.tab === RULES_TAB || query?.mode || query?.rule_id) {
    return RULES_TAB;
  }
  if (query?.tab === CLICKS_TAB || FLOW_VIEWS[query?.tab]) {
    return query.tab;
  }
  return "report";
}

/** Tombol kanan atas mengikuti tab: Unduh Excel di kedua Report, Tambah aturan di Aturan Komisi. */
function pageHead(router, actions, reportAction = null) {
  const wrap = node("div", "slrafc_header", "slraf-head");
  wrap.dataset.ds = "seller.commissions.hero";

  const header = node("header", "slrafc_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrafc_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => router?.navigate("/seller"));
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.affiliate_commissions", "Komisi Marketing"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.affiliate_commissions", "Komisi Marketing"),
  );

  wrap.append(header, reportAction ?? createOverrideButton(() => actions.createOverride()));
  return wrap;
}

function createOverrideButton(onClick, id = "slrafc_create_button") {
  const button = Button({ id, label: "Tambah aturan khusus", onClick, designHook: "shared.button.primary" });
  button.classList.add("slraf-main-btn");
  button.prepend(createIcon("plus", { className: "h-4 w-4" }));
  return button;
}

function summarySection({ summary, globalRule, actions }) {
  const { card, body } = ShowroomSectionCard({
    id: "slrafc_summary_section",
    icon: "commission",
    title: "Ringkasan komisi",
  });

  // Petak berwarna seperti Ringkasan di Marketing: komisi umum jadi kotak
  // utama berwarna showroom, statusnya di bawah angka.
  const globalType = summary.hasGlobalRule ? sellerAffiliateCommissionService.typeMeta(globalRule?.commission_type).label : "";
  const globalStatus = summary.activeGlobalRule ? "Aktif" : "Nonaktif";
  const inactiveOverrides = Math.max(0, summary.totalOverrides - summary.activeOverrides);
  const stats = SellerStatTiles({
    id: "slrafc_summary_stats",
    items: [
      {
        id: "slrafc_summary_aturan_umum_section",
        tone: "main",
        icon: "commission",
        label: "Komisi umum",
        value: summary.hasGlobalRule ? formatRuleValue(globalRule) : "Belum diatur",
        help: summary.hasGlobalRule ? [globalType, globalStatus].filter(Boolean).join(" · ") : "Belum ada aturan umum",
      },
      { id: "slrafc_summary_khusus_aktif_section", tone: "green", icon: "circleCheck", label: "Aturan khusus aktif", value: summary.activeOverrides.toLocaleString("id-ID"), help: "per mobil" },
      { id: "slrafc_summary_khusus_nonaktif_section", tone: "slate", icon: "eyeSlash", label: "Aturan khusus nonaktif", value: inactiveOverrides.toLocaleString("id-ID") },
      { id: "slrafc_summary_total_khusus_section", tone: "indigo", icon: "car", label: "Total aturan khusus", value: summary.totalOverrides.toLocaleString("id-ID") },
    ],
  });

  const foot = node("div", "slrafc_priority_section", "slraf-card-foot");
  applyDesignHook(foot, "seller.commissions.priority");
  const global = Button({ id: "slrafc_global_rule_button", label: "Atur komisi umum", onClick: () => actions.openGlobalRule(), designHook: "shared.button.primary" });
  global.classList.add("slraf-main-btn");
  global.prepend(createIcon("settings", { className: "h-4 w-4" }));
  foot.append(textNode("p", "slraf-hint", sellerAffiliateCommissionService.priorityCopy()), global);

  body.append(stats, foot);
  return card;
}

function overridesSection({ overrides, allOverrides, query, loading, actions }) {
  const countPill = allOverrides.length ? ShowroomPill(`${overrides.length} aturan`) : null;
  if (countPill) {
    countPill.id = "slrafc_list_count";
  }
  const { card, body } = ShowroomSectionCard({
    id: "slrafc_list_section",
    icon: "car",
    title: "Aturan khusus per mobil",
    aside: countPill,
  });

  if (loading) {
    body.append(loadingBlock("slrafc_list_loading_section"));
    return card;
  }

  if (!allOverrides.length) {
    body.append(emptyBlock({
      id: "slrafc_list_empty_section",
      icon: "car",
      title: "Belum ada aturan khusus",
      text: "Tambahkan aturan khusus bila mobil tertentu perlu komisi yang berbeda dari aturan umum.",
      action: createOverrideButton(() => actions.createOverride(), "slrafc_empty_create_button"),
    }));
    return card;
  }

  const applyView = (nextQuery) => applyOverrideListView(card, nextQuery, actions);

  body.append(listTools({
    query,
    overrides: allOverrides,
    onKeyword: (keyword) => {
      const current = runtimeState();
      const nextQuery = {
        ...(current.query ?? DEFAULT_RUNTIME.query),
        keyword,
        page: 1,
      };
      appStore.patchState(`runtime.${RUNTIME_KEY}`, { ...current, query: nextQuery }, FILTER_DRAFT_ACTION);
      applyView(nextQuery);
    },
    onChange: (nextFilters) => actions.applyFilters(nextFilters),
  }));

  const list = node("div", "slrafc_commissions_table", "slraf-rows");
  overrides.forEach((rule) => list.append(overrideRow(rule, actions)));

  const reset = Button({
    id: "slrafc_reset_filter_button",
    label: "Tampilkan semua aturan",
    variant: "netral",
    onClick: () => actions.applyFilters({ keyword: "", status: "", type: "", period: "" }),
  });
  reset.classList.add("slraf-main-btn");
  list.append(emptyBlock({
    id: "slrafc_list_empty_section",
    icon: "search",
    title: "Tidak ada aturan yang cocok",
    text: "Ubah kata kunci, status, jenis, atau periode untuk melihat aturan lain.",
    action: reset,
  }));

  const pages = node("div", "slrafc_pagination_section", "slraf-pages");
  body.append(list, pages);
  applyView(query);
  return card;
}

function listTools({ query, overrides, onKeyword, onChange }) {
  const section = node("div", "slrafc_filter_section", "slraf-tools");
  section.dataset.ds = "seller.commissions.filters";

  const searchWrap = document.createElement("label");
  searchWrap.className = "slraf-search";
  const search = document.createElement("input");
  search.id = "slrafc_search_input";
  search.type = "search";
  search.value = query.keyword ?? "";
  search.placeholder = "Cari merek atau model mobil";
  search.autocomplete = "off";
  search.setAttribute("aria-label", "Cari aturan komisi");
  search.addEventListener("input", () => onKeyword(search.value));
  searchWrap.append(createIcon("search"), search);

  const filters = node("div", "slrafc_filter_row", "slraf-filters");
  const chips = node("div", "slrafc_status_filter_section", "slraf-chips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status aturan");
  const chipCounts = {
    "": overrides.length,
    active: overrides.filter((rule) => rule.status === "active").length,
    inactive: overrides.filter((rule) => rule.status === "inactive").length,
  };
  STATUS_FILTERS.forEach(([value, label]) => {
    chips.append(filterChip({
      id: `slrafc_status_filter_${value || "all"}`,
      label,
      count: chipCounts[value] ?? 0,
      active: value === String(query.status ?? ""),
      onClick: () => onChange({ status: value }),
    }));
  });

  const selects = node("div", "slrafc_select_filters", "slraf-selects");
  selects.append(
    filterSelect({
      id: "slrafc_type_filter",
      label: "Jenis",
      value: query.type,
      options: [["", "Semua jenis"], ["percent", "Persentase"], ["flat", "Nominal"]],
      onChange: (type) => onChange({ type }),
    }),
    filterSelect({
      id: "slrafc_period_filter",
      label: "Diubah dalam",
      value: query.period,
      options: [["", "Semua waktu"], ["30", "30 hari"], ["90", "90 hari"], ["365", "12 bulan"]],
      onChange: (period) => onChange({ period }),
    }),
  );

  filters.append(chips, selects);
  section.append(searchWrap, filters);
  return section;
}

function filterChip({ id, label, count, active, onClick }) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.id = id;
  chip.className = active ? "slraf-chip is-active" : "slraf-chip";
  chip.setAttribute("aria-pressed", active ? "true" : "false");
  chip.append(document.createTextNode(label), textNode("span", "slraf-chip-count", String(count)));
  chip.addEventListener("click", () => {
    if (!active) {
      onClick();
    }
  });
  return chip;
}

function filterSelect({ id, label, value, options, onChange }) {
  const wrap = document.createElement("label");
  wrap.className = "slraf-select";
  wrap.append(document.createTextNode(label));
  const select = document.createElement("select");
  select.id = id;
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    option.selected = String(value ?? "") === optionValue;
    select.append(option);
  });
  select.addEventListener("change", () => onChange(select.value));
  wrap.append(select);
  return wrap;
}

/**
 * Saring daftar yang sudah tampil menurut kata kunci lalu tampilkan halaman
 * yang dipilih, tanpa render ulang. Status, jenis, dan periode sudah
 * disaring saat daftar dibuat. Pencocokan sama dengan filterOverrides().
 */
function applyOverrideListView(card, query, actions) {
  if (!card) {
    return;
  }

  const needle = String(query?.keyword ?? "").trim().toLowerCase();
  const rows = Array.from(card.querySelectorAll(".slraf-row"));
  const matched = rows.filter((row) => !needle || (row.dataset.search ?? "").includes(needle));
  const pageSize = Math.max(1, Number(query?.pageSize || 10));
  const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
  const page = Math.min(Math.max(1, Number(query?.page || 1)), totalPages);
  const shown = new Set(matched.slice((page - 1) * pageSize, page * pageSize));
  rows.forEach((row) => {
    row.hidden = !shown.has(row);
  });

  const empty = card.querySelector("#slrafc_list_empty_section");
  if (empty) {
    empty.hidden = matched.length > 0;
  }
  const count = card.querySelector("#slrafc_list_count");
  if (count) {
    count.textContent = `${matched.length} aturan`;
  }
  const pages = card.querySelector("#slrafc_pagination_section");
  if (pages) {
    // Pilihan jumlah per halaman tetap tampil selama daftar lebih panjang
    // dari pilihan terkecil, supaya pengguna bisa kembali ke 10.
    const paged = matched.length > PAGE_SIZE_OPTIONS[0];
    pages.hidden = !paged;
    pages.replaceChildren(...(paged ? listPager({
      prefix: "slrafc",
      page,
      totalPages,
      pageSize,
      onChange: (nextPage) => actions.changePage(nextPage),
      onPerPageChange: (nextPageSize) => actions.changePerPage(nextPageSize),
    }) : []));
  }
}

function listPager({ prefix, page, totalPages, pageSize, onChange, onPerPageChange }) {
  const size = document.createElement("label");
  size.className = "slraf-pages-size";
  const select = document.createElement("select");
  select.id = `${prefix}_pagination_page_size_input`;
  PAGE_SIZE_OPTIONS.forEach((option) => {
    const item = document.createElement("option");
    item.value = String(option);
    item.textContent = String(option);
    item.selected = Number(option) === Number(pageSize);
    select.append(item);
  });
  select.addEventListener("change", () => onPerPageChange(Number(select.value)));
  size.append(document.createTextNode("Tampilkan"), select, document.createTextNode("per halaman"));

  const pager = node("div", `${prefix}_pagination_controls`, "slraf-pager");
  const previous = pagerButton({
    id: `${prefix}_pagination_previous_button`,
    icon: "arrowLeft",
    label: "Halaman sebelumnya",
    disabled: page <= 1,
    onClick: () => onChange(page - 1),
  });
  const label = textNode("span", "slraf-pager-label", `Halaman ${page} dari ${totalPages}`);
  label.id = `${prefix}_pagination_label`;
  const next = pagerButton({
    id: `${prefix}_pagination_next_button`,
    icon: "arrowRight",
    label: "Halaman berikutnya",
    disabled: page >= totalPages,
    onClick: () => onChange(page + 1),
  });
  pager.append(previous, label, next);
  if (totalPages <= 1) {
    return [size];
  }
  return [size, pager];
}

function pagerButton({ id, icon, label, disabled, onClick }) {
  const button = Button({ id, label: "", variant: "ghost", disabled, onClick });
  button.classList.add("slrs-btn-quiet");
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createIcon(icon, { className: "h-4 w-4" }));
  return button;
}

function overrideRow(rule, actions) {
  const ruleId = rule?.id ?? "unknown";
  const row = node("article", `slrafc_commission_row_${ruleId}_section`, "slraf-row slrafc-row");
  row.dataset.search = overrideSearchText(rule);

  // Seluruh baris membuka detail aturan; Edit di sampingnya.
  const main = document.createElement("button");
  main.type = "button";
  main.id = `slrafc_detail_button_${ruleId}`;
  main.className = "slraf-row-main";
  main.title = "Lihat detail aturan";
  main.addEventListener("click", () => actions.detailOverride(rule));

  const head = node("span", `slrafc_rule_car_${ruleId}_section`, "slraf-row-head");
  head.append(textNode("span", "slraf-row-name", sellerAffiliateCommissionService.carLabel(rule?.car)));
  const value = textNode("span", "slrafc-value", formatRuleValue(rule));
  value.id = `slrafc_rule_value_${ruleId}_section`;
  const meta = [
    rule?.car?.price_cash ? `Harga cash ${formatCurrency(rule.car.price_cash)}` : "",
    rule?.car?.listing_status ? `Iklan: ${listingLabel(rule.car.listing_status)}` : "",
    `Diubah ${formatDate(rule?.updated_at || rule?.created_at)}`,
  ].filter(Boolean).join(" · ");
  const pill = ruleStatusPill(rule?.status);
  pill.classList.add("slrafc-pill");
  head.append(pill);
  main.append(head, value, textNode("span", "slraf-row-sub", meta));

  const tools = node("div", `slrafc_rule_actions_${ruleId}_section`, "slraf-tools-row");
  const edit = Button({ id: `slrafc_edit_button_${ruleId}`, label: "Edit", variant: "netral", onClick: () => actions.editOverride(rule) });
  edit.classList.add("slraf-row-btn");
  edit.prepend(createIcon("edit", { className: "h-4 w-4" }));
  tools.append(edit);

  row.append(main, tools);
  return row;
}

function ruleStatusPill(status) {
  const meta = sellerAffiliateCommissionService.statusMeta(status);
  return ShowroomPill(meta.label, status === "active" ? "ok" : "muted");
}

function ruleTypePill(type) {
  return ShowroomPill(sellerAffiliateCommissionService.typeMeta(type).label, "info");
}

/** "1,5%" atau "Rp 3.000.000" -- angka ditulis gaya Indonesia. */
function formatRuleValue(rule) {
  if (!rule) {
    return "-";
  }
  return rule.commission_type === "percent"
    ? `${formatCommissionInput(rule.commission_value ?? 0)}%`
    : formatCurrency(rule.commission_value ?? 0);
}

function listingLabel(value) {
  return LISTING_LABELS[value] ?? String(value ?? "-").replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = node("div", id, "slraf-empty");
  const tile = textNode("span", "slraf-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slraf-empty-title", title), textNode("p", "slraf-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

function loadingBlock(id, label = "") {
  const section = node("div", id, "slraf-loading");
  section.setAttribute("aria-busy", "true");
  if (label) {
    section.append(textNode("p", "slraf-hint", label));
  }
  section.append(Skeleton({ lines: 3 }), Skeleton({ lines: 3 }));
  return section;
}

function messageNode(id, tone, text) {
  const message = node("p", id, `slraf-msg is-${tone}`);
  message.setAttribute("role", tone === "error" ? "alert" : "status");
  message.textContent = text;
  return message;
}

async function refreshWorkingState(context, selectedRuleId = null) {
  const [rules, cars] = await Promise.all([
    sellerAffiliateCommissionService.list({ limit: 50 }),
    carsResource.sellerList({ limit: 100 }).catch(() => ({ cars: [] })),
  ]);

  appStore.patchState("working.sellerAffiliateCommissions.rules", {
    data: rules,
    hydratedAt: Date.now(),
  }, "seller-affiliate-commissions:refresh-rules");
  appStore.patchState("working.sellerAffiliateCommissions.cars", {
    data: cars,
    hydratedAt: Date.now(),
  }, "seller-affiliate-commissions:refresh-cars");

  const ruleId = selectedRuleId ?? context?.query?.rule_id ?? null;
  if (ruleId && !rules.overrides?.some((rule) => Number(rule.id) === Number(ruleId))) {
    context?.router?.navigate(RULES_PATH);
  }
}

function syncCommissionSnapshot() {
  const workingPayload = appStore.get("working.sellerAffiliateCommissions.rules.data", { global_rule: null, overrides: [], meta: {} }) ?? { global_rule: null, overrides: [], meta: {} };
  appStore.patchState("snapshot.seller.affiliateCommissionRules", {
    data: workingPayload,
    fetchedAt: Date.now(),
    ttl: 120,
    version: "seller-affiliate-commission-rules-v1",
    stale: false,
  }, "seller-affiliate-commissions:snapshot-sync");
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller-affiliate-commissions:runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller-affiliate-commissions:runtime");
}

function runtimeReset() {
  setRuntime({
    globalSaving: false,
    overrideSaving: false,
    globalError: "",
    overrideError: "",
    globalPending: null,
    overridePending: null,
  });
}

function buildPath({ ruleId = "", mode = "" } = {}) {
  const params = new URLSearchParams();

  if (ruleId) {
    params.set("rule_id", String(ruleId));
  }

  if (mode) {
    params.set("mode", mode);
  }

  params.set("tab", RULES_TAB);
  return `${PAGE_PATH}?${params.toString()}`;
}

function modeFromQuery(query) {
  const mode = String(query?.mode ?? "");
  if (mode === "global" || mode === "create" || mode === "edit" || mode === "detail") {
    return mode;
  }

  return query?.rule_id ? "detail" : "list";
}

/**
 * router.navigate() cuma mengubah window.location.pathname/search -- itu
 * berlaku sinkron seketika. Yang ASINKRON adalah reaksi Router-nya:
 * leaveActivePage(), mountPage() dengan context baru, semuanya menunggu
 * event popstate yang baru diproses giliran berikutnya. Membaca query
 * langsung di sini (bukan context.query milik modul ini, yang baru
 * diperbarui setelah popstate itu selesai) berarti render() selalu melihat
 * tujuan navigasi yang sebenarnya, bahkan saat dipanggil dari tengah
 * rentetan render sinkron yang dipicu closeModal().
 */
function liveHashQuery() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

function ensureSelectedCar(cars, selectedCar) {
  const list = Array.isArray(cars) ? [...cars] : [];

  if (!selectedCar || list.some((car) => Number(car.id) === Number(selectedCar.id))) {
    return list;
  }

  return [
    {
      id: selectedCar.id,
      brand_name: selectedCar.brand_name,
      model_name: selectedCar.model_name,
      sub_model_name: selectedCar.sub_model_name,
      listing_status: selectedCar.listing_status,
      price_cash: selectedCar.price_cash,
    },
    ...list,
  ];
}

function openDetailModal({ rule, actions }) {
  const content = document.createElement("section");
  content.id = "slrafc_detail_modal_content_section";
  content.className = "slraf-modal";
  content.append(commissionDetailPanel({
    rule,
    onEdit: () => actions.editOverride(rule),
  }));

  openModal(content, {
    key: `${COMMISSION_MODAL_KEY}-detail`,
    title: "Detail komisi marketing",
    description: "Rincian aturan komisi yang sedang berlaku.",
    size: "lg",
    footer: null,
    panelId: "slrafc_detail_modal",
    headerId: "slrafc_detail_modal_header_section",
    bodyId: "slrafc_detail_modal_body_section",
    closeButtonId: "slrafc_detail_modal_close_button",
    onClose: () => actions.closeDetail(),
  });
}

function openGlobalRuleModal({ globalRule, runtime, actions }) {
  const content = document.createElement("section");
  content.id = "slrafc_global_modal_content_section";
  content.className = "slraf-modal";
  content.append(applyDesignHook(globalRuleFormView({
    rule: globalRule,
    saving: runtime.globalSaving,
    error: runtime.globalError,
    pending: runtime.globalPending,
    onSubmit: (payload) => actions.saveGlobalRule(payload),
  }), "seller.commissions.global_form"));

  openModal(content, {
    key: `${COMMISSION_MODAL_KEY}-global`,
    title: "Aturan komisi umum",
    description: "Atur komisi dasar yang dipakai saat mobil tidak memiliki aturan khusus.",
    size: "lg",
    footer: null,
    panelId: "slrafc_global_rule_modal",
    headerId: "slrafc_global_rule_modal_header_section",
    bodyId: "slrafc_global_rule_modal_body_section",
    closeButtonId: "slrafc_global_rule_modal_close_button",
    onClose: () => actions.closeDetail(),
    preserveContentOnSameSignature: true,
    contentSignature: [
      "global",
      globalRule?.id ?? "new",
      runtime.globalSaving ? "saving" : "idle",
      runtime.globalError ?? "",
    ].join("|"),
  });
}

function openOverrideFormModal({ mode, selectedOverride, availableCars, carsSnapshot, carsHydratedAt, runtime, actions }) {
  const content = document.createElement("section");
  content.id = mode === "edit" ? "slrafc_edit_modal_content_section" : "slrafc_create_modal_content_section";
  content.className = "slraf-modal";

  if (!carsHydratedAt && !(carsSnapshot?.cars?.length)) {
    content.append(loadingBlock("slrafc_cars_loading_section", "Memuat daftar mobil showroom..."));
  } else {
    content.append(applyDesignHook(overrideFormView({
      rule: mode === "edit" ? selectedOverride : null,
      cars: mode === "edit" && selectedOverride?.car
        ? ensureSelectedCar(availableCars, selectedOverride.car)
        : availableCars,
      mode,
      saving: runtime.overrideSaving,
      error: runtime.overrideError,
      pending: runtime.overridePending,
      onSubmit: (payload) => actions.saveOverride(payload),
      onCreateNew: () => actions.createOverride(),
    }), "seller.commissions.override_form"));
  }

  openModal(content, {
    key: `${COMMISSION_MODAL_KEY}-${mode}`,
    title: mode === "edit" ? "Edit aturan khusus" : "Tambah aturan khusus",
    description: "Atur komisi yang berbeda untuk satu mobil tertentu.",
    size: "lg",
    footer: null,
    panelId: mode === "edit" ? "slrafc_edit_modal" : "slrafc_create_modal",
    headerId: "slrafc_override_modal_header_section",
    bodyId: "slrafc_override_modal_body_section",
    closeButtonId: "slrafc_override_modal_close_button",
    onClose: () => actions.closeDetail(),
    preserveContentOnSameSignature: true,
    contentSignature: [
      mode,
      selectedOverride?.id ?? "new",
      runtime.overrideSaving ? "saving" : "idle",
      runtime.overrideError ?? "",
      carsHydratedAt ? "cars-ready" : "cars-loading",
    ].join("|"),
  });
}

function closeCommissionModal() {
  const modal = appStore.get("ui.modal", null);
  if (String(modal?.key ?? "").startsWith(COMMISSION_MODAL_KEY)) {
    closeModal({ notify: false });
  }
}

function commissionDetailPanel({ rule, onEdit }) {
  const section = node("section", "slrafc_detail_panel_section", "slraf-stack");

  const identity = node("div", "slrafc_detail_identity_section", "slraf-id");
  const tags = node("div", "slrafc_detail_tags_section", "slraf-id-tags");
  tags.append(ruleStatusPill(rule.status), ruleTypePill(rule.commission_type));
  identity.append(
    textNode("p", "slraf-id-name", sellerAffiliateCommissionService.carLabel(rule.car)),
    textNode("p", "slraf-id-sub", "Berlaku untuk transaksi lewat link marketing pada mobil ini."),
    tags,
  );

  const actions = node("div", "slrafc_detail_actions_section", "slraf-detail-actions");
  const edit = Button({ id: "slrafc_detail_edit_button", label: "Edit aturan", variant: "primary", onClick: onEdit, designHook: "shared.button.primary" });
  edit.classList.add("slraf-main-btn");
  edit.prepend(createIcon("edit", { className: "h-4 w-4" }));
  actions.append(edit);

  const facts = factRows("slrafc_detail", [
    ["value", "Nilai komisi", formatRuleValue(rule)],
    ["type", "Jenis komisi", sellerAffiliateCommissionService.typeMeta(rule.commission_type).label],
    ["status", "Status", sellerAffiliateCommissionService.statusMeta(rule.status).label],
    ["car", "Mobil", sellerAffiliateCommissionService.carLabel(rule.car)],
    ["price", "Harga cash", rule.car?.price_cash ? formatCurrency(rule.car.price_cash) : ""],
    ["marketing", "Marketing", "Semua marketing showroom"],
    ["referral", "Link marketing", "Mengikuti link marketing yang dipakai pembeli"],
    ["created_at", "Dibuat", rule.created_at ? formatDate(rule.created_at) : ""],
    ["updated_at", "Diubah", rule.updated_at ? formatDate(rule.updated_at) : ""],
    ["settlement", "Pencairan komisi", "Mengikuti catatan komisi setelah transaksi dibayar."],
  ]);

  section.append(identity, actions, facts);
  return section;
}

/** items: [kunci id, label, nilai]. Nilai kosong ditulis "-". */
function factRows(prefix, items) {
  const list = node("dl", `${prefix}_facts_section`, "slrs-rows");
  items.forEach(([key, label, value]) => {
    const item = node("div", `${prefix}_fact_${key}_section`, "slrs-row");
    item.append(
      textNode("dt", "slrs-label", label),
      textNode("dd", value ? "slrs-value" : "slrs-value is-empty", value || "-"),
    );
    list.append(item);
  });
  return list;
}

const VALUE_HINTS = {
  global: {
    percent: "Gunakan angka 0 sampai 100 untuk persen komisi.",
    flat: "Gunakan nominal rupiah tetap yang berlaku untuk seluruh mobil showroom.",
  },
  override: {
    percent: "Gunakan angka 0 sampai 100 untuk persen komisi.",
    flat: "Gunakan nominal rupiah tetap untuk mobil ini.",
  },
};

/**
 * Form aturan komisi umum. Nama kolom, isi yang dikirim, dan isian yang
 * tetap tampil setelah gagal (pending) sama dengan SellerCommissionGlobalForm.
 */
function globalRuleFormView({ rule = null, saving = false, error = "", pending = null, onSubmit = null } = {}) {
  const saved = rule ?? sellerAffiliateCommissionService.emptyGlobalRule();
  // Isian terakhir yang dikirim tetap tampil selama menyimpan dan setelah
  // gagal, jadi pengguna tidak perlu mengetik ulang.
  const draft = pending ? { ...saved, ...pending } : saved;
  const wrap = node("section", "slrafc_global_form_section", "slraf-stack");

  const identity = node("div", "slrafc_global_current_section", "slraf-id");
  const tags = node("div", "slrafc_global_current_tags", "slraf-id-tags");
  if (rule) {
    tags.append(ruleStatusPill(saved.status ?? "inactive"), ruleTypePill(saved.commission_type));
    if (saved.created_at) {
      tags.append(textNode("span", "slraf-hint", `Dibuat ${formatDate(saved.created_at)}`));
    }
  }
  identity.append(
    textNode("p", "slraf-id-sub", "Komisi umum saat ini"),
    textNode("p", "slraf-id-name", rule ? formatRuleValue(rule) : "Belum diatur"),
  );
  if (rule) {
    identity.append(tags);
  } else {
    identity.append(textNode("p", "slraf-id-sub", "Isi jenis dan nilai komisi di bawah, lalu simpan."));
  }
  wrap.append(identity);

  if (error) {
    wrap.append(messageNode("slrafc_global_form_error", "error", error));
  }

  const form = document.createElement("form");
  form.id = "slrafc_global_form";
  form.className = "slraf-form";

  const grid = node("div", "slrafc_global_value_grid", "slraf-grid2");
  const typeField = selectField({
    id: "slrafc_global_commission_type_input",
    name: "commission_type",
    label: "Jenis komisi",
    value: draft.commission_type ?? "percent",
    options: [["percent", "Persentase"], ["flat", "Nominal tetap"]],
  });
  const valueControl = SellerCommissionValueField({
    id: "slrafc_global_commission_value_input",
    errorId: "slrafc_global_commission_value_error",
    value: draft.commission_value ?? 0,
    placeholder: "Contoh: 5 atau 500.000",
  });
  grid.append(typeField, styleValueField(valueControl.field));

  const valueHint = textNode("p", "slraf-field-note", draft.commission_type === "percent" ? VALUE_HINTS.global.percent : VALUE_HINTS.global.flat);
  valueHint.id = "slrafc_global_value_hint";
  const typeSelect = typeField.querySelector("select");
  typeSelect?.addEventListener("change", () => {
    valueHint.textContent = typeSelect.value === "percent" ? VALUE_HINTS.global.percent : VALUE_HINTS.global.flat;
  });

  const statusField = selectField({
    id: "slrafc_global_status_input",
    name: "status",
    label: "Status aturan umum",
    value: draft.status ?? "active",
    options: [["active", "Aktif"], ["inactive", "Nonaktif"]],
  });

  const actions = node("div", "slrafc_global_actions_section", "slraf-modal-actions");
  const submitButton = Button({
    id: "slrafc_global_submit_button",
    label: saving ? "Menyimpan..." : "Simpan aturan umum",
    disabled: saving,
    designHook: "shared.button.primary",
    onClick: () => form.requestSubmit(),
  });
  submitButton.classList.add("slraf-main-btn");
  actions.append(submitButton);

  form.append(
    grid,
    valueHint,
    statusField,
    textNode("p", "slraf-field-note", sellerAffiliateCommissionService.priorityCopy()),
    actions,
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const commissionValue = valueControl.read();
    if (commissionValue === null) {
      return;
    }
    const formData = new FormData(form);
    onSubmit?.({
      commission_type: String(formData.get("commission_type") ?? "percent"),
      commission_value: commissionValue,
      status: String(formData.get("status") ?? "active"),
    });
  });

  wrap.append(form);
  return wrap;
}

/**
 * Form aturan khusus per mobil. Nama kolom, isi yang dikirim, dan isian yang
 * tetap tampil setelah gagal (pending) sama dengan SellerCommissionOverrideForm.
 */
function overrideFormView({
  rule = null,
  cars = [],
  mode = "create",
  saving = false,
  error = "",
  pending = null,
  onSubmit = null,
  onCreateNew = null,
} = {}) {
  const wrap = node("section", "slrafc_override_form_section", "slraf-stack");

  if (mode === "edit" && !rule) {
    wrap.append(messageNode("slrafc_override_missing_section", "warn", "Aturan khusus tidak ditemukan. Pilih salah satu aturan dari daftar untuk melihat dan mengubah komisinya."));
    return wrap;
  }

  const saved = rule ?? sellerAffiliateCommissionService.emptyOverride();
  // Isian terakhir yang dikirim tetap tampil selama menyimpan dan setelah
  // gagal, jadi pengguna tidak perlu mengetik ulang.
  const draft = pending ? { ...saved, ...pending } : saved;

  if (mode === "edit" && rule) {
    const identity = node("div", "slrafc_override_current_section", "slraf-id");
    const tags = node("div", "slrafc_override_current_tags", "slraf-id-tags");
    tags.append(
      ruleStatusPill(rule.status),
      ruleTypePill(rule.commission_type),
      textNode("span", "slraf-hint", `Diubah ${formatDate(rule.updated_at || rule.created_at)}`),
    );
    identity.append(
      textNode("p", "slraf-id-name", sellerAffiliateCommissionService.carLabel(rule.car)),
      textNode("p", "slraf-id-sub", `Komisi saat ini ${formatRuleValue(rule)}`),
      tags,
    );
    wrap.append(identity);
  }

  if (error) {
    wrap.append(messageNode("slrafc_override_form_error", "error", error));
  }

  const form = document.createElement("form");
  form.id = "slrafc_override_form";
  form.className = "slraf-form";

  const carOptions = cars.length
    ? cars.map((car) => [String(car.id), sellerAffiliateCommissionService.carLabel(car)])
    : [["", "Tidak ada mobil yang bisa dipilih"]];
  const selectedCarId = cars.length
    ? String(cars.find((car) => Number(draft.car_id ?? draft.car?.id) === Number(car.id))?.id ?? "")
    : "";
  const carField = selectField({
    id: "slrafc_override_car_input",
    name: "car_id",
    label: "Mobil",
    value: selectedCarId,
    options: carOptions,
  });
  carField.append(textNode("span", "slraf-field-note", "Mobil yang sudah punya aturan khusus tidak muncul di sini."));

  const grid = node("div", "slrafc_override_value_grid", "slraf-grid2");
  const typeField = selectField({
    id: "slrafc_override_commission_type_input",
    name: "commission_type",
    label: "Jenis komisi",
    value: draft.commission_type ?? "percent",
    options: [["percent", "Persentase"], ["flat", "Nominal tetap"]],
  });
  const valueControl = SellerCommissionValueField({
    id: "slrafc_override_commission_value_input",
    errorId: "slrafc_override_commission_value_error",
    value: draft.commission_value ?? 0,
    placeholder: "Contoh: 7,5 atau 750.000",
  });
  grid.append(typeField, styleValueField(valueControl.field));

  const valueHint = textNode("p", "slraf-field-note", (draft.commission_type ?? "percent") === "percent" ? VALUE_HINTS.override.percent : VALUE_HINTS.override.flat);
  valueHint.id = "slrafc_override_value_hint";
  const typeSelect = typeField.querySelector("select");
  typeSelect?.addEventListener("change", () => {
    valueHint.textContent = typeSelect.value === "percent" ? VALUE_HINTS.override.percent : VALUE_HINTS.override.flat;
  });

  const statusField = selectField({
    id: "slrafc_override_status_input",
    name: "status",
    label: "Status aturan khusus",
    value: draft.status ?? "active",
    options: [["active", "Aktif"], ["inactive", "Nonaktif"]],
  });

  const isEdit = mode === "edit";
  const actions = node("div", "slrafc_override_actions_section", isEdit ? "slraf-modal-actions has-two" : "slraf-modal-actions");
  if (isEdit) {
    const newButton = Button({
      id: "slrafc_override_new_button",
      label: "Aturan baru",
      variant: "ghost",
      disabled: saving,
      onClick: () => onCreateNew?.(),
    });
    newButton.classList.add("slrs-btn-quiet", "slraf-main-btn");
    newButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
    actions.append(newButton);
  }
  const submitButton = Button({
    id: "slrafc_override_submit_button",
    label: saving ? "Menyimpan..." : isEdit ? "Simpan aturan" : "Buat aturan",
    disabled: saving || !cars.length,
    designHook: "shared.button.primary",
    onClick: () => form.requestSubmit(),
  });
  submitButton.classList.add("slraf-main-btn");
  actions.append(submitButton);

  form.append(
    carField,
    grid,
    valueHint,
    statusField,
    textNode("p", "slraf-field-note", "Bila aturan khusus nonaktif, komisi mobil ini kembali memakai aturan umum showroom (bila aktif)."),
    actions,
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const commissionValue = valueControl.read();
    if (commissionValue === null) {
      return;
    }
    const formData = new FormData(form);
    onSubmit?.({
      car_id: Number(formData.get("car_id") ?? 0),
      commission_type: String(formData.get("commission_type") ?? "percent"),
      commission_value: commissionValue,
      status: String(formData.get("status") ?? "active"),
    });
  });

  wrap.append(form);
  return wrap;
}

/** Kolom "Nilai komisi" (SellerCommissionValueField) memakai gaya form modal ini. */
function styleValueField(field) {
  field.classList.add("slraf-field");
  field.querySelector("input")?.classList.add("slraf-input");
  field.querySelector("p")?.classList.add("slraf-field-error");
  return field;
}

function selectField({ id, name, label, value, options }) {
  const wrap = document.createElement("label");
  wrap.className = "slraf-field";
  wrap.append(document.createTextNode(label));
  const select = document.createElement("select");
  select.id = id;
  select.name = name;
  select.className = "slraf-input";
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    option.selected = String(value ?? "") === optionValue;
    select.append(option);
  });
  wrap.append(select);
  return wrap;
}

function filterOverrides(overrides, query) {
  const keyword = String(query.keyword ?? "").trim().toLowerCase();
  const status = String(query.status ?? "");
  const type = String(query.type ?? "");
  const periodDays = Number(query.period || 0);
  const minTime = periodDays > 0 ? Date.now() - (periodDays * 24 * 60 * 60 * 1000) : 0;

  return overrides.filter((rule) => {
    const statusMatch = !status || rule.status === status;
    const typeMatch = !type || rule.commission_type === type;
    const keywordMatch = !keyword || overrideSearchText(rule).includes(keyword);
    const dateValue = Date.parse(rule.updated_at || rule.created_at || "");
    const periodMatch = !minTime || (Number.isFinite(dateValue) && dateValue >= minTime);
    return statusMatch && typeMatch && keywordMatch && periodMatch;
  });
}

function overrideSearchText(rule) {
  return [
    sellerAffiliateCommissionService.carLabel(rule?.car),
    rule?.car?.listing_status,
    rule?.status,
    rule?.commission_type,
    sellerAffiliateCommissionService.formatValue(rule),
  ].filter(Boolean).join(" ").toLowerCase();
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  element.className = className;
  return element;
}

function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text ?? "";
  return element;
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
  if (!target || target === document.activeElement) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    try {
      target.setSelectionRange(focus.start, focus.end ?? focus.start);
    } catch {
      // input type="search" tertentu tidak mendukung seleksi.
    }
  }
}
