import { appStore } from "../../../state/store.js";
import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDateOnly } from "../../../utils/formatDate.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { menuLabel } from "../state/sellerMenuLabels.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { SellerListPager } from "./sellerStatTiles.js";

const STYLE_ID = "slrafr_sales_report_style";
const MARKETING_KEY = "seller.affiliates";

export const SALES_REPORT_PERIODS = Object.freeze([
  ["this_month", "Bulan ini"],
  ["last_month", "Bulan lalu"],
  ["last_30_days", "30 hari"],
  ["this_year", "Tahun ini"],
  ["all", "Semua"],
]);

const STATUS_VIEW = {
  paid: ["Terjual", "ok"],
  completed: ["Terjual", "ok"],
  dp_paid: ["Dipesan", "info"],
  returned: ["Diretur", "bad"],
  cancelled: ["Dibatalkan", "muted"],
  expired: ["Dibatalkan", "muted"],
};

/**
 * Saringan periode + Marketing yang dipakai bersama tab Report Penjualan dan
 * Report Klik: pindah tab tetap memakai periode dan Marketing yang sama.
 */
export function createReportFilters(initial = {}) {
  const value = { period: "this_month", affiliateId: "", ...initial };
  return {
    get: () => ({ ...value }),
    set(patch = {}) {
      Object.assign(value, patch);
    },
    key: () => `${value.period}|${value.affiliateId}`,
  };
}

/**
 * Pemuat data report bersama: hanya hasil permintaan terakhir yang dipakai,
 * ensure() menunggu data untuk saringan yang sedang dipilih (Unduh Excel).
 */
export function createReportLoader({ filters, fetch, onChange, errorText = "Report belum bisa dimuat." }) {
  const state = { loading: false, error: "", report: null, key: "", loadingKey: "" };
  let controller = null;
  let sequence = 0;
  let pending = null;

  const load = () => {
    controller?.abort();
    controller = typeof AbortController === "function" ? new AbortController() : null;
    const ticket = ++sequence;
    const key = filters.key();
    const { period, affiliateId } = filters.get();
    state.loading = true;
    state.loadingKey = key;
    state.error = "";
    onChange();
    pending = fetch({ period, affiliate_id: affiliateId }, controller ? { signal: controller.signal } : {})
      .then((report) => {
        if (ticket === sequence) {
          state.report = report;
          state.key = key;
          state.loading = false;
          onChange({ fresh: true });
        }
        return report;
      }, (error) => {
        if (ticket === sequence && error?.name !== "AbortError") {
          state.loading = false;
          state.error = apiErrorMessage(error, errorText);
          onChange();
        }
        throw error;
      });
    pending.catch(() => {});
    return pending;
  };

  return {
    state,
    load,
    /** Muat bila belum ada data untuk saringan sekarang. */
    activate() {
      if (!state.loading && (state.key !== filters.key() || (!state.report && !state.error))) {
        load();
      }
    },
    async ensure() {
      if (state.report && state.key === filters.key() && !state.loading) {
        return state.report;
      }
      return state.loading && pending && state.loadingKey === filters.key() ? pending : load();
    },
    dispose() {
      controller?.abort();
      sequence += 1;
    },
  };
}

/**
 * Tab "Report Penjualan" di Komisi Marketing, satu kartu:
 * saringan periode + Marketing, 4 angka ringkasan sebaris, lalu tab
 * "Per Marketing" / "Transaksi" (satu tampil, bukan ditumpuk).
 * Terjual dihitung saat pelunasan; Booking saat Booking Fee dibayar.
 *
 * node: kartu report, dipakai ulang di setiap render halaman supaya
 * saringan dan data tidak hilang. activate(): muat ulang bila saringan
 * diganti di tab lain. ensureReport(): data untuk Unduh Excel.
 */
export function createSellerAffiliateSalesReport({ router = null, filters = createReportFilters() } = {}) {
  ensureStyle();
  const state = {
    view: "affiliates",
    page: 1,
    perPage: 10,
  };
  const loader = createReportLoader({
    filters,
    fetch: (params, options) => affiliatesResource.sellerSalesReport(params, options),
    errorText: "Report penjualan belum bisa dimuat.",
    onChange: ({ fresh = false } = {}) => {
      if (fresh) {
        state.page = 1;
      }
      paint();
    },
  });

  const card = node("section", "slrafr_section", "slrs-card slrafr");
  card.dataset.ds = "seller.commissions.salesReport";
  const tools = node("div", "slrafr_filter_section", "slrafr-tools");
  const kpis = node("div", "slrafr_summary_stats", "slrafr-kpis");
  kpis.setAttribute("aria-live", "polite");
  const tabs = node("div", "slrafr_view_tabs", "slrafr-subtabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Isi report");
  const panel = node("div", "slrafr_content_section", "slrafr-panel");
  panel.setAttribute("role", "tabpanel");
  card.append(tools, kpis, tabs, panel);

  const load = () => loader.load();
  const setFilter = (patch) => {
    filters.set(patch);
    load();
  };

  function paint() {
    const { loading, error, report: loaded } = loader.state;
    tools.replaceChildren(...filterTools({ ...filters.get(), report: loaded }, {
      onPeriod: (period) => setFilter({ period }),
      onAffiliate: (affiliateId) => setFilter({ affiliateId }),
    }));
    card.classList.toggle("is-busy", loading && Boolean(loaded));

    if (loading && !loaded) {
      kpis.replaceChildren(...[0, 1, 2, 3].map(() => textNode("span", "slrafr-skel is-kpi", "")));
      tabs.replaceChildren();
      panel.replaceChildren(textNode("span", "slrafr-skel", ""), textNode("span", "slrafr-skel", ""));
      return;
    }
    if (error && !loaded) {
      kpis.replaceChildren();
      tabs.replaceChildren();
      panel.replaceChildren(errorBlock(error, load));
      return;
    }

    const report = loaded ?? emptyReport();
    kpis.replaceChildren(...summaryTiles(report));
    const affiliates = Array.isArray(report.affiliates) ? report.affiliates : [];
    const transactions = Array.isArray(report.transactions) ? report.transactions : [];
    tabs.replaceChildren(
      viewTab("affiliates", `Per ${marketingText()}`, affiliates.length, state.view, (view) => { state.view = view; paint(); }),
      viewTab("transactions", "Transaksi", transactions.length, state.view, (view) => { state.view = view; paint(); }),
    );
    if (error) {
      panel.replaceChildren(errorBlock(error, load));
      return;
    }
    panel.setAttribute("aria-labelledby", `slrafr_view_${state.view}`);
    panel.replaceChildren(state.view === "transactions"
      ? transactionList(transactions, {
        page: state.page,
        perPage: state.perPage,
        onOpen: (id) => router?.navigate(`/seller/transactions/${encodeURIComponent(id)}`),
        onPage: (page) => { state.page = page; paint(); },
        onPerPage: (perPage) => { state.page = 1; state.perPage = perPage; paint(); },
      })
      : affiliateTable(affiliates, report.summary ?? {}, {
        selectedId: filters.get().affiliateId,
        // Klik satu Marketing: saring ke Marketing itu dan lihat transaksinya.
        onPick: (id) => {
          state.view = "transactions";
          setFilter({ affiliateId: String(id) });
        },
      }));
  }

  paint();
  load();

  return {
    node: card,
    reload: load,
    activate: () => loader.activate(),
    ensureReport: () => loader.ensure(),
    dispose: () => loader.dispose(),
  };
}

/**
 * Tab utama halaman Komisi Marketing: Report Penjualan | Report Klik |
 * Booking Fee | Dibagikan | Pelunasan | Alur | Aturan Komisi.
 * tabs: [{ key, label, icon }]. Bila tidak muat (HP), baris tab digeser dan
 * tab yang aktif dibawa ke tengah.
 */
export function SellerPageTabs({ id = "slrafc_tabs", tabs = [], active = "", label = "", onChange = null } = {}) {
  ensureStyle();
  const bar = node("div", id, "slrafr-tabs");
  bar.setAttribute("role", "tablist");
  if (label) {
    bar.setAttribute("aria-label", label);
  }
  tabs.forEach((tab) => {
    const selected = tab.key === active;
    const button = document.createElement("button");
    button.type = "button";
    button.id = `${id}_${tab.key}`;
    button.className = selected ? "slrafr-tab is-active" : "slrafr-tab";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", selected ? "true" : "false");
    button.append(createIcon(tab.icon || "chart", { className: "h-4 w-4" }), textNode("span", "", tab.label));
    button.addEventListener("click", () => {
      if (!selected) {
        onChange?.(tab.key);
      }
    });
    bar.append(button);
  });
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      const activeTab = bar.querySelector(".slrafr-tab.is-active");
      if (activeTab && bar.scrollWidth > bar.clientWidth) {
        const offset = activeTab.getBoundingClientRect().left - bar.getBoundingClientRect().left;
        bar.scrollLeft += offset - (bar.clientWidth - activeTab.offsetWidth) / 2;
      }
    });
  }
  return bar;
}

/* ---------- Saringan ---------- */

/** state: { period, affiliateId, report } (report.affiliate_options untuk pilihan Marketing). */
export function filterTools(state, { onPeriod, onAffiliate }) {
  const chips = node("div", "slrafr_period_filter_section", "slrafr-periods");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Periode report");
  SALES_REPORT_PERIODS.forEach(([value, label]) => {
    const active = state.period === value;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrafr_period_${value}`;
    chip.className = active ? "slrafr-period is-active" : "slrafr-period";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    chip.textContent = label;
    chip.addEventListener("click", () => {
      if (!active) {
        onPeriod(value);
      }
    });
    chips.append(chip);
  });

  const periodWrap = document.createElement("label");
  periodWrap.className = "slrafr-select slrafr-period-select";
  const periodIcon = createIcon("calendar", { className: "h-4 w-4" });
  periodIcon.setAttribute("aria-hidden", "true");
  const periodSelect = document.createElement("select");
  periodSelect.id = "slrafr_period_select";
  periodSelect.setAttribute("aria-label", "Periode report");
  SALES_REPORT_PERIODS.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    option.selected = state.period === value;
    periodSelect.append(option);
  });
  periodSelect.addEventListener("change", () => onPeriod(periodSelect.value));
  periodWrap.append(periodIcon, periodSelect, selectChevron());

  const word = marketingText();
  const selectWrap = document.createElement("label");
  selectWrap.className = "slrafr-select";
  const icon = createIcon("affiliate", { className: "h-4 w-4" });
  icon.setAttribute("aria-hidden", "true");
  const select = document.createElement("select");
  select.id = "slrafr_affiliate_filter";
  select.setAttribute("aria-label", `Saring ${word}`);
  const options = [["", `Semua ${word}`], ...(state.report?.affiliate_options ?? []).map((item) => [
    String(item.id),
    item.status === "active" ? item.name : `${item.name} (nonaktif)`,
  ])];
  if (state.affiliateId && !options.some(([value]) => value === state.affiliateId)) {
    options.push([state.affiliateId, `${word} #${state.affiliateId}`]);
  }
  options.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    option.selected = value === String(state.affiliateId ?? "");
    select.append(option);
  });
  select.addEventListener("change", () => onAffiliate(select.value));
  selectWrap.append(icon, select, selectChevron());

  return [chips, periodWrap, selectWrap];
}

/* ---------- Ringkasan ---------- */

function summaryTiles(report) {
  const summary = report.summary ?? {};
  return [
    kpiTile({ id: "slrafr_summary_value", tone: "main", icon: "money", label: "Nilai penjualan", value: formatCurrency(summary.sales_value ?? 0), help: periodRange(report) || "Semua waktu", money: true }),
    kpiTile({ id: "slrafr_summary_sold", tone: "green", icon: "circleCheck", label: "Terjual", value: count(summary.sold_count), help: "unit lunas" }),
    kpiTile({ id: "slrafr_summary_booking", tone: "orange", icon: "transaction", label: "Booking", value: count(summary.booking_count), help: "Booking Fee dibayar" }),
    kpiTile({ id: "slrafr_summary_commission", tone: "indigo", icon: "commission", label: "Komisi", value: formatCurrency(summary.commission_amount ?? 0), help: "dari unit terjual", money: true }),
  ];
}

export function kpiTile({ id, tone, icon, label, value, help, money = false }) {
  const tile = node("div", id, "slrafr-kpi");
  tile.dataset.tone = tone;
  if (money) {
    tile.dataset.money = "true";
  }
  const head = textNode("p", "slrafr-kpi-label", "");
  const badge = textNode("span", "slrafr-kpi-icon", "");
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  head.append(badge, textNode("span", "", label));
  const valueNode = textNode("p", "slrafr-kpi-value", value);
  valueNode.title = value;
  // Ukuran huruf mengikuti panjang angka supaya Rupiah utuh di kartu sempit.
  valueNode.style.setProperty("--chars", String(Math.max(4, String(value).length)));
  tile.append(head, valueNode, textNode("p", "slrafr-kpi-help", help));
  return tile;
}

export function viewTab(key, label, total, active, onChange) {
  const selected = key === active;
  const tab = document.createElement("button");
  tab.type = "button";
  tab.id = `slrafr_view_${key}`;
  tab.className = selected ? "slrafr-subtab is-active" : "slrafr-subtab";
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-selected", selected ? "true" : "false");
  tab.append(textNode("span", "", label), textNode("span", "slrafr-subtab-count", count(total)));
  tab.addEventListener("click", () => {
    if (!selected) {
      onChange(key);
    }
  });
  return tab;
}

/* ---------- Per Marketing ---------- */

function affiliateTable(rows, summary, { selectedId, onPick }) {
  const word = marketingText();
  if (!rows.length) {
    return emptyBlock("slrafr_affiliates_empty", "affiliate", `Belum ada ${word}`, `${word} yang Anda tambahkan tampil di sini beserta penjualannya.`);
  }

  const totalValue = Math.max(0, Number(summary.sales_value ?? 0));
  const table = node("div", "slrafr_affiliates_table", "slrafr-table");
  table.setAttribute("role", "table");
  table.setAttribute("aria-label", `Penjualan per ${word}`);
  const head = node("div", "", "slrafr-trow slrafr-thead");
  head.setAttribute("role", "row");
  [word, "Terjual", "Nilai penjualan", "Booking", "Komisi"].forEach((label) => {
    const cellNode = textNode("span", "", label);
    cellNode.setAttribute("role", "columnheader");
    head.append(cellNode);
  });
  table.append(head);

  rows.forEach((row) => {
    const line = document.createElement("button");
    line.type = "button";
    line.id = `slrafr_affiliate_row_${row.id}`;
    line.className = "slrafr-trow slrafr-tbody";
    line.setAttribute("role", "row");
    const picked = String(row.id) === String(selectedId ?? "");
    line.setAttribute("aria-pressed", picked ? "true" : "false");
    line.title = `Lihat transaksi ${row.name}`;
    line.addEventListener("click", () => onPick(row.id));

    const share = totalValue > 0 ? Math.round((Number(row.sales_value ?? 0) / totalValue) * 100) : 0;
    const name = node("span", "", "slrafr-name");
    name.setAttribute("role", "cell");
    const who = node("span", "", "slrafr-who");
    who.append(textNode("span", "slrafr-name-text", row.name));
    if (row.status !== "active") {
      who.append(ShowroomPill("Nonaktif", "muted"));
    }
    const bar = node("span", "", "slrafr-share");
    bar.setAttribute("aria-label", `${share}% dari nilai penjualan`);
    const fill = textNode("span", "slrafr-share-fill", "");
    fill.style.width = `${share}%`;
    bar.append(fill);
    const copy = node("span", "", "slrafr-name-copy");
    copy.append(who, bar);
    name.append(textNode("span", "slrafr-avatar", initial(row.name)), copy);

    line.append(
      name,
      cell("Terjual", count(row.sold_count)),
      cell("Nilai penjualan", formatCurrency(row.sales_value ?? 0), "is-strong"),
      cell("Booking", count(row.booking_count)),
      cell("Komisi", formatCurrency(row.commission_amount ?? 0)),
    );
    table.append(line);
  });

  return table;
}

export function cell(label, value, extra = "") {
  const element = document.createElement("span");
  element.className = `slrafr-cell ${extra}`.trim();
  element.setAttribute("role", "cell");
  element.dataset.label = label;
  element.textContent = value;
  return element;
}

/* ---------- Transaksi ---------- */

function transactionList(transactions, { page, perPage, onOpen, onPage, onPerPage }) {
  if (!transactions.length) {
    return emptyBlock("slrafr_transactions_empty", "transaction", "Belum ada transaksi", `Mobil terjual dan booking dari link ${marketingText()} di periode ini tampil di sini.`);
  }

  const wrap = node("div", "slrafr_transactions_section", "slrafr-tx-wrap");
  const size = Math.max(1, perPage);
  const pages = Math.max(1, Math.ceil(transactions.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const list = node("div", "slrafr_transactions_list", "slrafr-tx-list");
  // Kepala kolom hanya tampil saat kartu cukup lebar.
  const head = node("div", "", "slrafr-tx-head");
  head.setAttribute("aria-hidden", "true");
  ["Mobil", marketingText(), "Tanggal", "Status", "Harga · Komisi"].forEach((label) => head.append(textNode("span", "", label)));
  list.append(head);
  transactions.slice((current - 1) * size, current * size).forEach((item) => list.append(transactionRow(item, onOpen)));
  wrap.append(list);

  const pager = SellerListPager({
    prefix: "slrafr_transactions",
    page: current,
    perPage: size,
    totalItems: transactions.length,
    itemLabel: "transaksi",
    onPageChange: onPage,
    onPerPageChange: onPerPage,
  });
  if (pager) {
    wrap.append(pager);
  }
  return wrap;
}

function transactionRow(item, onOpen) {
  const row = document.createElement("button");
  row.type = "button";
  row.id = `slrafr_transaction_row_${item.id}`;
  row.className = "slrafr-tx";
  row.title = "Buka detail transaksi";
  row.addEventListener("click", () => onOpen(item.id));

  const [label, tone] = STATUS_VIEW[item.transaction_status] ?? ["-", "muted"];
  const main = node("span", "", "slrafr-tx-main");
  main.append(
    textNode("span", "slrafr-tx-car", item.car_label || "Mobil"),
    textNode("span", "slrafr-tx-code", item.transaction_code || `#${item.id}`),
  );

  const who = textNode("span", "slrafr-tx-who", item.affiliate_name || "-");
  const status = node("span", "", "slrafr-tx-status");
  status.append(ShowroomPill(label, tone));

  const date = item.sold_in_period && item.sold_at
    ? `Terjual ${formatDateOnly(item.sold_at)}`
    : (item.booked_at ? `Booking ${formatDateOnly(item.booked_at)}` : "-");
  const when = textNode("span", "slrafr-tx-date", date);

  const money = node("span", "", "slrafr-tx-money");
  money.append(textNode("span", "slrafr-tx-price", formatCurrency(item.car_price ?? 0)));
  money.append(textNode("span", "slrafr-tx-commission", item.sold_in_period ? `Komisi ${formatCurrency(item.commission_amount ?? 0)}` : "Belum ada komisi"));
  if (!item.sold_in_period) {
    money.lastChild.classList.add("is-none");
  }

  const meta = node("span", "", "slrafr-tx-meta");
  meta.append(who, when);
  row.append(main, meta, status, money);
  return row;
}

export function selectChevron() {
  const chevron = createIcon("chevron-down", { className: "slrafr-chevron h-3 w-3" });
  chevron.setAttribute("aria-hidden", "true");
  return chevron;
}

export function errorBlock(message, retry) {
  const box = node("div", "slrafr_error_section", "slrafr-error");
  const button = Button({ id: "slrafr_retry_button", label: "Coba lagi", variant: "netral", onClick: () => retry() });
  box.append(textNode("p", "", message), button);
  return box;
}

export function emptyBlock(id, icon, title, text) {
  const box = node("div", id, "slrafr-empty");
  const badge = textNode("span", "slrafr-empty-icon", "");
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  box.append(badge, textNode("p", "slrafr-empty-title", title), textNode("p", "slrafr-empty-text", text));
  return box;
}

/* ---------- Unduh Excel ---------- */

export function salesReportWorkbook(report, { marketing = "Marketing", showroom = "" } = {}) {
  const summary = report?.summary ?? {};
  const period = periodLabel(report);
  const range = periodRange(report);
  const title = [`Report Penjualan ${marketing}`, [showroom, `Periode: ${period}${range ? ` (${range})` : ""}`].filter(Boolean).join(" · ")];
  const affiliates = Array.isArray(report?.affiliates) ? report.affiliates : [];
  const transactions = Array.isArray(report?.transactions) ? report.transactions : [];

  return [
    {
      name: "Ringkasan",
      title,
      columns: [{ header: "Keterangan", width: 26 }, { header: "Nilai", width: 20, type: "number" }],
      rows: [
        ["Nilai penjualan (Rp)", summary.sales_value ?? 0],
        ["Terjual (unit lunas)", summary.sold_count ?? 0],
        ["Booking (Booking Fee dibayar)", summary.booking_count ?? 0],
        ["Komisi (Rp)", summary.commission_amount ?? 0],
      ],
    },
    {
      name: `Per ${marketing}`,
      title,
      columns: [
        { header: marketing, width: 28 },
        { header: "Status", width: 12 },
        { header: "Terjual", width: 10, type: "number" },
        { header: "Nilai penjualan (Rp)", width: 20, type: "number" },
        { header: "Booking", width: 10, type: "number" },
        { header: "Komisi (Rp)", width: 16, type: "number" },
      ],
      rows: [
        ...affiliates.map((row) => [row.name, row.status === "active" ? "Aktif" : "Nonaktif", row.sold_count ?? 0, row.sales_value ?? 0, row.booking_count ?? 0, row.commission_amount ?? 0]),
        { bold: true, cells: ["Total", "", summary.sold_count ?? 0, summary.sales_value ?? 0, summary.booking_count ?? 0, summary.commission_amount ?? 0] },
      ],
    },
    {
      name: "Transaksi",
      title,
      columns: [
        { header: "Kode transaksi", width: 22 },
        { header: "Mobil", width: 26 },
        { header: marketing, width: 24 },
        { header: "Status", width: 12 },
        { header: "Tanggal booking", width: 16 },
        { header: "Tanggal terjual", width: 16 },
        { header: "Harga mobil (Rp)", width: 18, type: "number" },
        { header: "Komisi (Rp)", width: 16, type: "number" },
      ],
      rows: transactions.map((item) => [
        item.transaction_code || `#${item.id}`,
        item.car_label || "",
        item.affiliate_name || "",
        (STATUS_VIEW[item.transaction_status] ?? ["-"])[0],
        item.booked_at ? formatDateOnly(item.booked_at) : "",
        item.sold_at ? formatDateOnly(item.sold_at) : "",
        item.car_price ?? 0,
        item.sold_in_period ? (item.commission_amount ?? 0) : "",
      ]),
    },
  ];
}

/** Satu file Excel berisi Report Penjualan dan Report Klik. */
export function marketingReportFileName(report, marketing = "Marketing", now = new Date()) {
  const slug = (value) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  return `report-${slug(marketing) || "marketing"}-${slug(periodLabel(report)) || "periode"}-${stamp}.xlsx`;
}

/* ---------- Bantuan ---------- */

export function periodLabel(report) {
  const key = report?.period?.key;
  return report?.period?.label || (SALES_REPORT_PERIODS.find(([value]) => value === key)?.[1] ?? "Bulan ini");
}

export function periodRange(report) {
  const from = report?.period?.from;
  const to = report?.period?.to;
  if (!from || !to) {
    return "";
  }
  // "to" adalah awal hari sesudah periode; tampilkan hari terakhirnya.
  const match = String(to).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return "";
  }
  const end = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) - 1);
  const pad = (value) => String(value).padStart(2, "0");
  const last = formatDateOnly(`${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`);
  const first = formatDateOnly(from);
  // "1 Des – 31 Des 2026" bila tahunnya sama.
  const sameYear = String(from).slice(0, 4) === String(end.getFullYear());
  return `${sameYear ? first.replace(/\s\d{4}$/, "") : first} – ${last}`;
}

function emptyReport() {
  return { summary: {}, affiliates: [], transactions: [], affiliate_options: [] };
}

export function marketingText() {
  return menuLabel(appStore, MARKETING_KEY, "Marketing");
}

export function count(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export function initial(name) {
  return String(name ?? "?").trim().charAt(0).toUpperCase() || "?";
}

export function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  if (className) {
    element.className = className;
  }
  return element;
}

export function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text ?? "";
  return element;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Tab utama halaman Komisi Marketing (7 tab). Lebar tab mengikuti
       teksnya. Di HP tab turun ke baris berikutnya dan mengisi barisnya
       (tanpa ikon), jadi semua tab terlihat tanpa digeser. */
    .slrafr-tabs { display: flex; gap: 0.125rem; min-width: 0; max-width: 100%; padding: 0.3125rem; overflow-x: auto; scrollbar-width: none; border: 1px solid var(--slrs-line, #e7dccd); border-radius: 999px; background: var(--pb-surface-card, #ffffff); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); }
    .slrafr-tabs::-webkit-scrollbar { display: none; }
    .slrafr-tab { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-width: 0; min-height: 2.75rem; padding: 0.5rem 0.875rem; border: 0; border-radius: 999px; background: transparent; font: inherit; font-size: 0.875rem; font-weight: 600; color: var(--slrs-muted, #6f665e); cursor: pointer; white-space: nowrap; transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease; }
    .slrafr-tab:hover { color: var(--slrs-ink, #0b4f6c); background: var(--slrs-tint, #eef6fa); }
    .slrafr-tab.is-active { background: var(--slrs-c, #1e81b0); color: #ffffff; box-shadow: 0 8px 18px -10px var(--slrs-c, #1e81b0); cursor: default; }
    .slrafr-tab:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    @container slrs (max-width: 30rem) {
      .slrafr-tabs { flex-wrap: wrap; gap: 0.25rem; overflow: visible; border-radius: 1.375rem; }
      .slrafr-tab { flex: 1 1 auto; gap: 0.375rem; padding: 0.5rem 0.75rem; font-size: 0.8125rem; }
      .slrafr-tab > i { display: none !important; }
    }
    @container slrs (min-width: 640px) {
      .slrafr-tabs { justify-self: start; }
    }

    /* Kartu report */
    .slrafr { display: grid; gap: 1rem; min-width: 0; padding: 1rem; container: slrafr / inline-size; }
    .slrafr.is-busy .slrafr-kpis, .slrafr.is-busy .slrafr-panel { opacity: 0.55; pointer-events: none; }
    .slrafr-kpis, .slrafr-panel { transition: opacity 160ms ease; }
    .slrafr-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem; min-width: 0; }
    .slrafr-periods { display: flex; gap: 0.25rem; min-width: 0; max-width: 100%; padding: 0.25rem; overflow-x: auto; border-radius: 999px; background: var(--slrs-soft, #faf4ed); scrollbar-width: none; }
    .slrafr-periods::-webkit-scrollbar { display: none; }
    .slrafr-period { flex: none; min-height: 2.25rem; padding: 0.375rem 0.875rem; border: 0; border-radius: 999px; background: transparent; font: inherit; font-size: 0.8125rem; font-weight: 500; color: var(--slrs-muted, #6f665e); cursor: pointer; white-space: nowrap; transition: background-color 140ms ease, color 140ms ease; }
    .slrafr-period:hover { color: var(--slrs-ink, #0b4f6c); }
    .slrafr-period.is-active { background: #ffffff; color: var(--slrs-ink, #0b4f6c); font-weight: 700; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12); cursor: default; }
    .slrafr-period:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 1px; }
    .slrafr-select { position: relative; display: flex; align-items: center; min-width: 0; flex: 0 1 15rem; }
    .slrafr-select > i { position: absolute; left: 0.875rem; color: var(--slrs-muted, #6f665e); pointer-events: none; }
    .slrafr-select > i.slrafr-chevron { left: auto; right: 0.875rem; width: auto; height: auto; font-size: 0.6875rem; }
    .slrafr-select select { -webkit-appearance: none; appearance: none; width: 100%; min-height: 2.75rem; padding: 0.5rem 2rem 0.5rem 2.25rem; text-overflow: ellipsis; border: 1px solid var(--pb-form-border, #e7dccd); border-radius: 999px; background-color: var(--pb-form-input-bg, #ffffff); font: inherit; font-size: 0.8125rem; font-weight: 600; color: var(--pb-text, #1c1917); }
    .slrafr-select select:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrafr-download { white-space: nowrap; }
    .slrafr-download:disabled { opacity: 0.7; cursor: progress; }
    .slrafr-tools { display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 0.5rem; }
    .slrafr-periods { display: none; }
    .slrafr-select { flex: none; }
    @container slrafr (max-width: 20rem) {
      .slrafr-tools { grid-template-columns: minmax(0, 1fr); }
    }
    @container slrafr (min-width: 34rem) {
      .slrafr-tools { display: flex; }
      .slrafr-periods { display: flex; }
      .slrafr-period-select { display: none; }
      .slrafr-select { flex: 0 1 15rem; }
    }

    /* 4 angka ringkasan. Sempit: kartu Rupiah selebar baris, Terjual dan
       Booking berdampingan. Lebar: keempatnya sebaris. */
    .slrafr-kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
    .slrafr-kpi { position: relative; isolation: isolate; overflow: hidden; display: grid; align-content: start; gap: 0.25rem; min-width: 0; padding: 0.875rem 1rem; border-radius: 1rem; color: #ffffff; background: linear-gradient(135deg, var(--k1) 0%, var(--k2) 100%); box-shadow: 0 14px 26px -20px var(--k1); container-type: inline-size; }
    .slrafr-kpi::before { content: ""; position: absolute; z-index: -1; top: -4rem; right: -3rem; width: 9rem; height: 9rem; border-radius: 999px; background: radial-gradient(circle, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0) 70%); }
    .slrafr-kpi[data-tone="main"] { --k1: var(--slrs-c, #1e81b0); --k2: var(--slrs-c2, #0b5d7f); }
    .slrafr-kpi[data-tone="green"] { --k1: #047857; --k2: #0f766e; }
    .slrafr-kpi[data-tone="orange"] { --k1: #c2410c; --k2: #e11d48; }
    .slrafr-kpi[data-tone="indigo"] { --k1: #4338ca; --k2: #7c3aed; }
    .slrafr-kpi p { margin: 0; }
    .slrafr-kpi-label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.75rem; font-weight: 600; line-height: 1.3; }
    .slrafr-kpi-icon { flex: none; display: grid; place-items: center; width: 1.625rem; height: 1.625rem; border-radius: 0.5rem; background: rgba(255, 255, 255, 0.2); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28); font-size: 0.75rem; }
    .slrafr-kpi-value { margin-top: 0.25rem !important; font-size: clamp(0.8125rem, calc(100cqi / (var(--chars, 10) * 0.62)), 1.75rem); line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .slrafr-kpi-help { font-size: 0.6875rem; line-height: 1.35; color: rgba(255, 255, 255, 0.9); }
    .slrafr-kpi[data-money] { grid-column: 1 / -1; }
    @container slrafr (min-width: 52rem) {
      .slrafr-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; }
      .slrafr-kpi { padding: 1rem 1.125rem; }
      .slrafr-kpi[data-money] { grid-column: auto; }
    }

    /* Tab isi: Per Marketing | Transaksi */
    .slrafr-subtabs { display: flex; gap: 1.25rem; min-width: 0; margin-top: 0.25rem; border-bottom: 1px solid var(--slrs-line, #e7dccd); overflow-x: auto; scrollbar-width: none; }
    .slrafr-subtabs:empty { display: none; }
    .slrafr-subtab { flex: none; display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: -1px; padding: 0.625rem 0.125rem; border: 0; border-bottom: 2px solid transparent; background: none; font: inherit; font-size: 0.875rem; font-weight: 600; color: var(--slrs-muted, #6f665e); cursor: pointer; white-space: nowrap; }
    .slrafr-subtab:hover { color: var(--slrs-ink, #0b4f6c); }
    .slrafr-subtab.is-active { border-bottom-color: var(--slrs-c, #1e81b0); color: var(--slrs-ink, #0b4f6c); cursor: default; }
    .slrafr-subtab:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrafr-subtab-count { min-width: 1.375rem; padding: 0 0.4rem; border-radius: 999px; background: var(--slrs-soft, #faf4ed); font-size: 0.6875rem; line-height: 1.25rem; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
    .slrafr-subtab.is-active .slrafr-subtab-count { background: var(--slrs-tint, #eef6fa); }
    .slrafr-panel { display: grid; gap: 0.75rem; min-width: 0; }
    @container slrafr (max-width: 26rem) {
      .slrafr-subtabs { gap: 0.875rem; }
      .slrafr-subtab { gap: 0.375rem; font-size: 0.8125rem; }
    }
    /* HP kecil (360px): angka di tab disembunyikan supaya ketiga tab muat. */
    @container slrafr (max-width: 19.5rem) {
      .slrafr-subtabs { gap: 0.75rem; }
      .slrafr-subtab-count { display: none; }
    }

    .slrafr-skel { display: block; height: 3.25rem; border-radius: 0.875rem; background: linear-gradient(90deg, #f3f4f6, #e5e7eb, #f3f4f6); background-size: 200% 100%; animation: slrafrShine 1.2s ease-in-out infinite; }
    .slrafr-skel.is-kpi { height: 5.75rem; border-radius: 1rem; }
    @keyframes slrafrShine { from { background-position: 100% 0; } to { background-position: -100% 0; } }
    .slrafr-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: #fef2f2; color: #991b1b; font-size: 0.8125rem; }
    .slrafr-error p { margin: 0; }
    .slrafr-empty { display: grid; justify-items: center; gap: 0.375rem; padding: 2rem 1rem; text-align: center; }
    .slrafr-empty p { margin: 0; }
    .slrafr-empty-icon { display: grid; place-items: center; width: 3rem; height: 3rem; margin-bottom: 0.25rem; border-radius: 999px; background: var(--slrs-tint, #eef6fa); color: var(--slrs-ink, #0b4f6c); font-size: 1.125rem; }
    .slrafr-empty-title { font-size: 0.9375rem; font-weight: 700; color: var(--pb-text, #1c1917); }
    .slrafr-empty-text { max-width: 26rem; font-size: 0.8125rem; color: var(--slrs-muted, #6f665e); }

    /* Tabel per Marketing */
    .slrafr-table { display: grid; min-width: 0; }
    .slrafr-trow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.375rem 0.75rem; align-items: center; width: 100%; padding: 0.875rem 0.25rem; border: 0; border-bottom: 1px solid var(--slrs-line, #e7dccd); background: transparent; font: inherit; text-align: left; color: var(--pb-text, #1c1917); }
    .slrafr-thead { display: none; }
    button.slrafr-tbody { cursor: pointer; border-radius: 0; transition: background-color 140ms ease; }
    button.slrafr-tbody:last-child { border-bottom: 0; }
    button.slrafr-tbody:hover { background: var(--slrs-tint, #eef6fa); }
    button.slrafr-tbody:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    button.slrafr-tbody[aria-pressed="true"] { background: var(--slrs-tint, #eef6fa); box-shadow: inset 3px 0 0 var(--slrs-c, #1e81b0); }
    .slrafr-name { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.625rem; min-width: 0; }
    .slrafr-name-copy { display: grid; gap: 0.375rem; flex: 1 1 auto; min-width: 0; }
    .slrafr-who { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrafr-name-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.875rem; font-weight: 700; }
    .slrafr-avatar { flex: none; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 999px; background: linear-gradient(135deg, var(--slrs-c, #1e81b0), var(--slrs-c2, #0b5d7f)); color: #ffffff; font-size: 0.8125rem; font-weight: 700; }
    .slrafr-share { display: block; height: 0.3125rem; max-width: 14rem; overflow: hidden; border-radius: 999px; background: var(--slrs-soft, #faf4ed); }
    .slrafr-share-fill { display: block; height: 100%; min-width: 0; border-radius: inherit; background: var(--slrs-c, #1e81b0); }
    .slrafr-cell { font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
    .slrafr-cell::before { content: attr(data-label) " "; color: var(--slrs-muted, #6f665e); font-weight: 400; }
    .slrafr-cell.is-strong { font-weight: 700; }
    @container slrafr (min-width: 44rem) {
      .slrafr-trow { grid-template-columns: minmax(12rem, 2.2fr) minmax(4.5rem, 0.7fr) minmax(9rem, 1.3fr) minmax(4.5rem, 0.7fr) minmax(8rem, 1.1fr); padding: 0.75rem 0.75rem; }
      .slrafr-thead { display: grid; padding-top: 0.5rem; padding-bottom: 0.5rem; font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.02em; color: var(--slrs-muted, #6f665e); }
      .slrafr-thead > :not(:first-child), .slrafr-cell { text-align: right; }
      .slrafr-name { grid-column: auto; }
      .slrafr-cell::before { content: none; }
    }

    /* Daftar transaksi */
    .slrafr-tx-wrap { display: grid; gap: 0.25rem; min-width: 0; }
    .slrafr-tx-list { display: grid; min-width: 0; }
    .slrafr-tx-head { display: none; }
    .slrafr-tx { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.75rem; align-items: center; width: 100%; padding: 0.875rem 0.25rem; border: 0; border-bottom: 1px solid var(--slrs-line, #e7dccd); background: transparent; font: inherit; text-align: left; color: var(--pb-text, #1c1917); cursor: pointer; transition: background-color 140ms ease; }
    .slrafr-tx:last-child { border-bottom: 0; }
    .slrafr-tx:hover { background: var(--slrs-tint, #eef6fa); }
    .slrafr-tx:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    .slrafr-tx-main { grid-column: 1; grid-row: 1; display: grid; gap: 0.125rem; min-width: 0; }
    .slrafr-tx-car { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.875rem; font-weight: 700; }
    .slrafr-tx-code { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.6875rem; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrafr-tx-status { grid-column: 2; grid-row: 1; justify-self: end; }
    .slrafr-tx-meta { grid-column: 1; grid-row: 2; display: flex; flex-wrap: wrap; gap: 0 0.5rem; min-width: 0; font-size: 0.75rem; color: var(--slrs-muted, #6f665e); }
    .slrafr-tx-meta > :first-child { font-weight: 600; color: var(--pb-text, #1c1917); }
    .slrafr-tx-money { grid-column: 2; grid-row: 2; display: grid; justify-items: end; gap: 0.0625rem; font-variant-numeric: tabular-nums; }
    .slrafr-tx-price { font-size: 0.875rem; font-weight: 700; white-space: nowrap; }
    .slrafr-tx-commission { font-size: 0.6875rem; font-weight: 600; color: #047857; white-space: nowrap; }
    .slrafr-tx-commission.is-none { font-weight: 400; color: var(--slrs-muted, #6f665e); }
    @container slrafr (min-width: 44rem) {
      .slrafr-tx-head, .slrafr-tx { grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr) minmax(7.5rem, 1fr) 6.5rem minmax(9.5rem, 1fr); padding: 0.75rem; }
      .slrafr-tx-head { display: grid; gap: 0.75rem; padding-top: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--slrs-line, #e7dccd); font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.02em; color: var(--slrs-muted, #6f665e); }
      .slrafr-tx-head > :last-child { text-align: right; }
      .slrafr-tx-meta { display: contents; }
      .slrafr-tx-main, .slrafr-tx-meta > *, .slrafr-tx-status, .slrafr-tx-money { grid-column: auto; grid-row: auto; }
      .slrafr-tx-meta > * { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8125rem; }
      .slrafr-tx-meta > :last-child { color: var(--slrs-muted, #6f665e); }
      .slrafr-tx-status { justify-self: start; }
    }

    /* Tab Aturan Komisi: 4 angka ringkasan sebaris di layar lebar */
    @container slrs (min-width: 860px) {
      #slrafc_summary_stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      #slrafc_summary_stats .slrst-tile[data-tone="main"] { grid-column: auto; }
    }
    @media (prefers-reduced-motion: reduce) { .slrafr-skel { animation: none; } }
  `;
  document.head.append(style);
}
