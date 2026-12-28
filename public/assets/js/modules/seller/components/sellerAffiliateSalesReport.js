import { appStore } from "../../../state/store.js";
import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDateOnly } from "../../../utils/formatDate.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { xlsxBlob } from "../../../utils/xlsxWorkbook.js";
import { downloadBlobFile } from "../../transactions/paymentDownload.js";
import { menuLabel, menuTitleNode } from "../state/sellerMenuLabels.js";
import { sellerState } from "../state/sellerState.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";
import { SellerListPager, SellerStatTiles } from "./sellerStatTiles.js";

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
 * Report Penjualan Marketing di atas halaman Komisi Marketing: kartu
 * ringkasan berwarna, tabel per Marketing, dan daftar transaksi dari link
 * Marketing, dengan saringan periode dan Marketing serta unduh Excel.
 * Terjual dihitung saat pelunasan; Booking saat Booking Fee dibayar.
 *
 * Satu node dipakai ulang di setiap render halaman (halaman membuat ulang
 * isinya setiap ada perubahan store), jadi pilihan saringan tidak hilang.
 */
export function createSellerAffiliateSalesReport({ router = null } = {}) {
  ensureStyle();
  const state = {
    period: "this_month",
    affiliateId: "",
    loading: true,
    error: "",
    report: null,
    page: 1,
    perPage: 10,
  };
  let controller = null;
  let sequence = 0;

  const { card, body } = ShowroomSectionCard({
    id: "slrafr_section",
    icon: "chart",
    title: "Report Penjualan Marketing",
  });
  card.dataset.ds = "seller.commissions.salesReport";
  card.classList.add("slrafr");
  card.querySelector(".slrs-sec-title")?.replaceChildren("Report Penjualan ", menuTitleNode(appStore, "span", "", MARKETING_KEY, "Marketing"));

  const tools = node("div", "slrafr_filter_section", "slrafr-tools");
  const content = node("div", "slrafr_content_section", "slrafr-content");
  content.setAttribute("aria-live", "polite");
  body.append(tools, content);

  const load = async () => {
    controller?.abort();
    controller = typeof AbortController === "function" ? new AbortController() : null;
    const ticket = ++sequence;
    state.loading = true;
    state.error = "";
    paint();
    try {
      const report = await affiliatesResource.sellerSalesReport({
        period: state.period,
        affiliate_id: state.affiliateId,
      }, controller ? { signal: controller.signal } : {});
      if (ticket !== sequence) {
        return;
      }
      state.report = report;
      state.loading = false;
      state.page = 1;
    } catch (error) {
      if (ticket !== sequence || error?.name === "AbortError") {
        return;
      }
      state.loading = false;
      state.error = apiErrorMessage(error, "Report penjualan belum bisa dimuat.");
    }
    paint();
  };

  const setFilter = (patch) => {
    Object.assign(state, patch);
    load();
  };

  function paint() {
    tools.replaceChildren(...filterTools(state, {
      onPeriod: (period) => setFilter({ period }),
      onAffiliate: (affiliateId) => setFilter({ affiliateId }),
      onDownload: () => downloadReport(state.report),
    }));

    if (state.loading && !state.report) {
      content.replaceChildren(loadingBlock());
      return;
    }
    if (state.error) {
      const retry = Button({ id: "slrafr_retry_button", label: "Coba lagi", variant: "netral", onClick: () => load() });
      const box = node("div", "slrafr_error_section", "slrafr-error");
      box.append(textNode("p", "", state.error), retry);
      content.replaceChildren(box);
      return;
    }

    const report = state.report ?? emptyReport();
    content.classList.toggle("is-busy", state.loading);
    content.replaceChildren(
      summaryTiles(report),
      affiliateTable(report, {
        selectedId: state.affiliateId,
        onPick: (id) => setFilter({ affiliateId: String(id) }),
      }),
      transactionList(report, {
        page: state.page,
        perPage: state.perPage,
        onOpen: (id) => router?.navigate(`/seller/transactions/${encodeURIComponent(id)}`),
        onPage: (page) => { state.page = page; paint(); },
        onPerPage: (perPage) => { state.page = 1; state.perPage = perPage; paint(); },
      }),
    );
  }

  paint();
  load();

  return {
    node: card,
    reload: load,
    dispose() {
      controller?.abort();
      sequence += 1;
    },
  };
}

/* ---------- Saringan ---------- */

function filterTools(state, { onPeriod, onAffiliate, onDownload }) {
  const chips = node("div", "slrafr_period_filter_section", "slraf-chips slrafr-periods");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Periode report");
  SALES_REPORT_PERIODS.forEach(([value, label]) => {
    const active = state.period === value;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrafr_period_${value}`;
    chip.className = active ? "slraf-chip is-active" : "slraf-chip";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    chip.textContent = label;
    chip.addEventListener("click", () => {
      if (!active) {
        onPeriod(value);
      }
    });
    chips.append(chip);
  });

  const word = marketingText();
  const selectWrap = document.createElement("label");
  selectWrap.className = "slraf-select slrafr-select";
  selectWrap.append(document.createTextNode(word));
  const select = document.createElement("select");
  select.id = "slrafr_affiliate_filter";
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
  selectWrap.append(select);

  const download = Button({
    id: "slrafr_download_button",
    label: "Unduh Excel",
    variant: "netral",
    disabled: state.loading || !state.report,
    onClick: onDownload,
  });
  download.classList.add("slrafr-download");
  download.prepend(createIcon("download", { className: "h-4 w-4" }));

  const side = node("div", "slrafr_filter_side", "slrafr-side");
  side.append(selectWrap, download);
  return [chips, side];
}

/* ---------- Ringkasan ---------- */

function summaryTiles(report) {
  const summary = report.summary ?? {};
  const period = periodLabel(report);
  return SellerStatTiles({
    id: "slrafr_summary_stats",
    ds: "seller.commissions.salesReport.summary",
    items: [
      { id: "slrafr_summary_value", tone: "main", icon: "money", label: "Nilai penjualan", value: formatCurrency(summary.sales_value ?? 0), help: period },
      { id: "slrafr_summary_sold", tone: "green", icon: "circleCheck", label: "Terjual", value: count(summary.sold_count), help: "unit lunas" },
      { id: "slrafr_summary_booking", tone: "orange", icon: "transaction", label: "Booking", value: count(summary.booking_count), help: "Booking Fee dibayar" },
      { id: "slrafr_summary_commission", tone: "indigo", icon: "commission", label: "Komisi", value: formatCurrency(summary.commission_amount ?? 0), help: "dari unit terjual" },
    ],
  });
}

/* ---------- Per Marketing ---------- */

function affiliateTable(report, { selectedId, onPick }) {
  const word = marketingText();
  const wrap = node("section", "slrafr_affiliates_section", "slrafr-block");
  wrap.append(textNode("h3", "slrafr-block-title", `Per ${word}`));
  const rows = Array.isArray(report.affiliates) ? report.affiliates : [];
  if (!rows.length) {
    wrap.append(emptyLine("slrafr_affiliates_empty", `Belum ada ${word} di showroom ini.`));
    return wrap;
  }

  const table = node("div", "slrafr_affiliates_table", "slrafr-table");
  table.setAttribute("role", "table");
  table.setAttribute("aria-label", `Penjualan per ${word}`);
  const head = node("div", "", "slrafr-trow slrafr-thead");
  head.setAttribute("role", "row");
  [word, "Terjual", "Nilai penjualan", "Booking", "Komisi"].forEach((label) => {
    const cell = textNode("span", "", label);
    cell.setAttribute("role", "columnheader");
    head.append(cell);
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
    line.title = picked ? "" : `Lihat transaksi ${row.name}`;
    if (!picked) {
      line.addEventListener("click", () => onPick(row.id));
    }

    const name = node("span", "", "slrafr-name");
    name.setAttribute("role", "cell");
    name.append(textNode("span", "slrafr-avatar", initial(row.name)), textNode("span", "slrafr-name-text", row.name));
    if (row.status !== "active") {
      name.append(ShowroomPill("Nonaktif", "muted"));
    }
    line.append(
      name,
      cell("Terjual", count(row.sold_count)),
      cell("Nilai penjualan", formatCurrency(row.sales_value ?? 0), "is-strong"),
      cell("Booking", count(row.booking_count)),
      cell("Komisi", formatCurrency(row.commission_amount ?? 0)),
    );
    table.append(line);
  });

  wrap.append(table);
  return wrap;
}

function cell(label, value, extra = "") {
  const node = document.createElement("span");
  node.className = `slrafr-cell ${extra}`.trim();
  node.setAttribute("role", "cell");
  node.dataset.label = label;
  node.textContent = value;
  return node;
}

/* ---------- Transaksi ---------- */

function transactionList(report, { page, perPage, onOpen, onPage, onPerPage }) {
  const wrap = node("section", "slrafr_transactions_section", "slrafr-block");
  const transactions = Array.isArray(report.transactions) ? report.transactions : [];
  const title = textNode("h3", "slrafr-block-title", "Transaksi");
  title.append(textNode("span", "slrafr-block-count", count(transactions.length)));
  wrap.append(title);
  if (!transactions.length) {
    wrap.append(emptyLine("slrafr_transactions_empty", `Belum ada mobil terjual atau booking dari link ${marketingText()} di periode ini.`));
    return wrap;
  }

  const size = Math.max(1, perPage);
  const pages = Math.max(1, Math.ceil(transactions.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const list = node("div", "slrafr_transactions_list", "slrafr-tx-list");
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
  const top = node("span", "", "slrafr-tx-top");
  top.append(textNode("span", "slrafr-tx-car", item.car_label || "Mobil"), ShowroomPill(label, tone));

  const meta = [
    item.transaction_code || `#${item.id}`,
    item.affiliate_name,
    item.sold_in_period && item.sold_at ? `Terjual ${formatDateOnly(item.sold_at)}` : "",
    item.booked_in_period && item.booked_at ? `Booking ${formatDateOnly(item.booked_at)}` : "",
  ].filter(Boolean).join(" · ");

  const money = node("span", "", "slrafr-tx-money");
  money.append(textNode("span", "slrafr-tx-price", formatCurrency(item.car_price ?? 0)));
  if (item.sold_in_period) {
    money.append(textNode("span", "slrafr-tx-commission", `Komisi ${formatCurrency(item.commission_amount ?? 0)}`));
  }

  row.append(top, textNode("span", "slrafr-tx-meta", meta), money);
  return row;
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

function downloadReport(report) {
  if (!report) {
    return;
  }
  try {
    const marketing = marketingText();
    const showroom = sellerState.snapshot("showroom", null)?.name ?? "";
    const blob = xlsxBlob(salesReportWorkbook(report, { marketing, showroom }));
    downloadBlobFile(blob, salesReportFileName(report, marketing));
  } catch (error) {
    showToast("File Excel gagal dibuat. Coba lagi.", { type: "error" });
  }
}

export function salesReportFileName(report, marketing = "Marketing", now = new Date()) {
  const slug = (value) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  return `report-penjualan-${slug(marketing) || "marketing"}-${slug(periodLabel(report)) || "periode"}-${stamp}.xlsx`;
}

/* ---------- Bantuan ---------- */

function periodLabel(report) {
  const key = report?.period?.key;
  return report?.period?.label || (SALES_REPORT_PERIODS.find(([value]) => value === key)?.[1] ?? "Bulan ini");
}

function periodRange(report) {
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
  return `${formatDateOnly(from)} – ${formatDateOnly(`${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`)}`;
}

function emptyReport() {
  return { summary: {}, affiliates: [], transactions: [], affiliate_options: [] };
}

function marketingText() {
  return menuLabel(appStore, MARKETING_KEY, "Marketing");
}

function count(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

function initial(name) {
  return String(name ?? "?").trim().charAt(0).toUpperCase() || "?";
}

function loadingBlock() {
  const box = node("div", "slrafr_loading_section", "slrafr-loading");
  box.setAttribute("aria-busy", "true");
  box.append(textNode("span", "slrafr-skel is-tall", ""), textNode("span", "slrafr-skel", ""), textNode("span", "slrafr-skel", ""));
  return box;
}

function emptyLine(id, text) {
  const line = textNode("p", "slrafr-empty", text);
  line.id = id;
  return line;
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  if (className) {
    element.className = className;
  }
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

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrafr-tools { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.75rem; min-width: 0; }
    .slrafr-side { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.5rem; min-width: 0; }
    .slrafr-select { min-width: 11rem; }
    .slrafr-download { white-space: nowrap; }
    .slrafr-content { display: grid; gap: 1.25rem; min-width: 0; margin-top: 1rem; transition: opacity 160ms ease; }
    .slrafr-content.is-busy { opacity: 0.55; pointer-events: none; }
    .slrafr-block { display: grid; gap: 0.5rem; min-width: 0; }
    .slrafr-block-title { display: flex; align-items: center; gap: 0.5rem; margin: 0; font-size: 0.875rem; font-weight: 700; color: var(--slrs-ink, #111827); }
    .slrafr-block-count { min-width: 1.5rem; padding: 0 0.45rem; border-radius: 999px; background: var(--slrs-soft, #f3f4f6); font-size: 0.6875rem; line-height: 1.25rem; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
    .slrafr-empty { margin: 0; padding: 0.875rem 1rem; border: 1px dashed var(--slrs-line, #e5e7eb); border-radius: 0.75rem; font-size: 0.8125rem; color: var(--slrs-muted, #6b7280); }
    .slrafr-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.75rem; background: #fef2f2; color: #991b1b; font-size: 0.8125rem; }
    .slrafr-error p { margin: 0; }
    .slrafr-loading { display: grid; gap: 0.75rem; }
    .slrafr-skel { display: block; height: 3rem; border-radius: 0.75rem; background: linear-gradient(90deg, #f3f4f6, #e5e7eb, #f3f4f6); background-size: 200% 100%; animation: slrafrShine 1.2s ease-in-out infinite; }
    .slrafr-skel.is-tall { height: 7rem; }
    @keyframes slrafrShine { from { background-position: 100% 0; } to { background-position: -100% 0; } }

    .slrafr-table { display: grid; min-width: 0; border: 1px solid var(--slrs-line, #e5e7eb); border-radius: 0.875rem; overflow: hidden; container: slrafr-table / inline-size; }
    .slrafr-trow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.75rem; align-items: center; width: 100%; padding: 0.75rem 0.875rem; border: 0; border-top: 1px solid var(--slrs-line, #e5e7eb); background: #ffffff; font: inherit; text-align: left; color: var(--slrs-ink, #111827); }
    .slrafr-thead { display: none; }
    .slrafr-table > .slrafr-trow:nth-child(2) { border-top: 0; }
    button.slrafr-tbody { cursor: pointer; transition: background-color 140ms ease; }
    button.slrafr-tbody:hover { background: var(--slrs-tint, #f0fdf4); }
    button.slrafr-tbody:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    button.slrafr-tbody[aria-pressed="true"] { background: var(--slrs-tint, #f0fdf4); cursor: default; box-shadow: inset 3px 0 0 var(--slrs-c, #0f9f7a); }
    .slrafr-name { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-weight: 600; font-size: 0.875rem; }
    .slrafr-name-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .slrafr-avatar { display: grid; flex: none; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 999px; background: var(--slrs-c, #0f9f7a); color: #ffffff; font-size: 0.75rem; font-weight: 700; }
    .slrafr-cell { font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
    .slrafr-cell::before { content: attr(data-label); margin-right: 0.375rem; color: var(--slrs-muted, #6b7280); font-weight: 400; }
    .slrafr-cell.is-strong { font-weight: 700; }
    @container slrafr-table (min-width: 40rem) {
      .slrafr-trow { grid-template-columns: minmax(10rem, 2fr) minmax(4rem, 0.7fr) minmax(8rem, 1.4fr) minmax(4rem, 0.7fr) minmax(7rem, 1.2fr); }
      .slrafr-thead { display: grid; background: var(--slrs-soft, #f9fafb); font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted, #6b7280); }
      .slrafr-thead > :not(:first-child), .slrafr-cell { text-align: right; }
      .slrafr-name { grid-column: auto; }
      .slrafr-cell::before { content: none; }
      .slrafr-table > .slrafr-trow:nth-child(2) { border-top: 1px solid var(--slrs-line, #e5e7eb); }
    }

    .slrafr-tx-list { display: grid; min-width: 0; border: 1px solid var(--slrs-line, #e5e7eb); border-radius: 0.875rem; overflow: hidden; }
    .slrafr-tx { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.75rem; width: 100%; padding: 0.75rem 0.875rem; border: 0; border-top: 1px solid var(--slrs-line, #e5e7eb); background: #ffffff; font: inherit; text-align: left; color: var(--slrs-ink, #111827); cursor: pointer; transition: background-color 140ms ease; }
    .slrafr-tx:first-child { border-top: 0; }
    .slrafr-tx:hover { background: var(--slrs-tint, #f0fdf4); }
    .slrafr-tx:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    .slrafr-tx-top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrafr-tx-car { min-width: 0; font-size: 0.875rem; font-weight: 600; }
    .slrafr-tx-meta { grid-column: 1; min-width: 0; font-size: 0.75rem; color: var(--slrs-muted, #6b7280); }
    .slrafr-tx-money { grid-column: 2; grid-row: 1 / span 2; display: grid; justify-items: end; align-content: center; gap: 0.125rem; font-variant-numeric: tabular-nums; }
    .slrafr-tx-price { font-size: 0.875rem; font-weight: 700; }
    .slrafr-tx-commission { font-size: 0.75rem; font-weight: 600; color: #047857; }
    @media (max-width: 30rem) {
      .slrafr-side { width: 100%; }
      .slrafr-select { flex: 1 1 10rem; }
      .slrafr-tx { grid-template-columns: minmax(0, 1fr); }
      .slrafr-tx-money { grid-column: 1; grid-row: auto; justify-items: start; grid-auto-flow: column; gap: 0.75rem; align-items: baseline; }
    }
    @media (prefers-reduced-motion: reduce) { .slrafr-skel { animation: none; } }
  `;
  document.head.append(style);
}
