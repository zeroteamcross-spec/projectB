import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDateOnly } from "../../../utils/formatDate.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { SellerListPager } from "./sellerStatTiles.js";
import { dateTime } from "./sellerAffiliateClickReport.js";
import {
  cell,
  count,
  createReportFilters,
  createReportLoader,
  emptyBlock,
  errorBlock,
  filterTools,
  initial,
  kpiTile,
  marketingText,
  node,
  periodLabel,
  periodRange,
  textNode,
  viewTab,
} from "./sellerAffiliateSalesReport.js";

const STYLE_ID = "slrafl_flow_report_style";

/** Kunci ?tab= di Komisi Marketing untuk keempat tab ini. */
export const FLOW_TABS = Object.freeze({
  booking: "booking-fee",
  shared: "dibagikan",
  payoff: "pelunasan",
  flow: "alur",
});

/** Status transaksi sekarang, dilihat dari alur penjualan. */
const STATUS_NOW = {
  dp_paid: ["Menunggu pelunasan", "info"],
  paid: ["Menunggu serah terima", "warn"],
  completed: ["Unit diserahkan", "ok"],
  returned: ["Diretur", "bad"],
  cancelled: ["Dibatalkan", "muted"],
  expired: ["Dibatalkan", "muted"],
};

const CAR_STATUS = {
  sold: ["Terjual", "ok"],
  reserved: ["Dipesan", "info"],
  archived: ["Diarsipkan", "muted"],
  draft: ["Draft", "muted"],
};

/**
 * Tahap per transaksi di tab Alur. Visit = pembelinya datang ke dealer
 * (Visit Dealer: akun atau nomor WA yang sama), boleh dilewati.
 */
const STEPS = [
  ["visit", "Visit", "visited_at"],
  ["booking", "Booking Fee", "booked_at"],
  ["paid_off", "Lunas", "paid_off_at"],
  ["delivered", "Diserahkan", "delivered_at"],
  ["commission_paid", "Komisi cair", "commission_paid_at"],
];

/**
 * Tab Booking Fee (080), Dibagikan (081), Pelunasan (082), dan Alur (083)
 * di Komisi Marketing. Keempatnya memakai satu data
 * (GET /seller/affiliate-flow-report) dan saringan periode + Marketing yang
 * sama dengan Report Penjualan dan Report Klik.
 *
 * Hasil: { booking, shared, payoff, flow } (masing-masing { node, activate }),
 * ensureReport() untuk Unduh Excel, dan dispose().
 */
export function createSellerAffiliateFlowReports({ router = null, filters = createReportFilters() } = {}) {
  ensureStyle();
  const views = [];
  const loader = createReportLoader({
    filters,
    fetch: (params, options) => affiliatesResource.sellerFlowReport(params, options),
    errorText: "Report belum bisa dimuat.",
    onChange: ({ fresh = false } = {}) => views.forEach((view) => view.paint(fresh)),
  });
  const context = {
    loader,
    filters,
    views,
    openTransaction: (id) => router?.navigate(`/seller/transactions/${encodeURIComponent(id)}`),
  };

  const booking = createView(context, {
    id: "slraflb",
    ds: "seller.commissions.bookingReport",
    tiles: bookingTiles,
    body: bookingBody,
  });
  const shared = createView(context, {
    id: "slrafls",
    ds: "seller.commissions.sharedReport",
    tiles: sharedTiles,
    body: sharedBody,
  });
  const payoff = createView(context, {
    id: "slraflp",
    ds: "seller.commissions.payoffReport",
    tiles: payoffTiles,
    body: payoffBody,
  });
  const flow = createView(context, {
    id: "slraflf",
    ds: "seller.commissions.flowReport",
    tiles: flowTiles,
    body: flowBody,
    five: true,
  });

  return {
    booking,
    shared,
    payoff,
    flow,
    ensureReport: () => loader.ensure(),
    reload: () => loader.load(),
    dispose: () => loader.dispose(),
  };
}

/** Satu kartu: saringan, angka ringkasan, (tab isi), lalu daftar. */
function createView(context, { id, ds, tiles, body, five = false }) {
  const state = { page: 1, perPage: 10, view: "affiliates" };
  const card = node("section", `${id}_section`, "slrs-card slrafr slrafl");
  card.dataset.ds = ds;
  const tools = node("div", `${id}_filter_section`, "slrafr-tools");
  const kpis = node("div", `${id}_summary_stats`, five ? "slrafr-kpis slrafl-kpis is-five" : "slrafr-kpis slrafl-kpis");
  kpis.setAttribute("aria-live", "polite");
  const tabs = node("div", `${id}_view_tabs`, "slrafr-subtabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Isi report");
  const panel = node("div", `${id}_content_section`, "slrafr-panel");
  panel.setAttribute("role", "tabpanel");
  card.append(tools, kpis, tabs, panel);

  const setFilter = (patch) => {
    context.filters.set(patch);
    context.loader.load();
  };

  const view = {
    node: card,
    activate: () => context.loader.activate(),
    paint(fresh = false) {
      if (fresh) {
        state.page = 1;
      }
      const { loading, error, report } = context.loader.state;
      tools.replaceChildren(...filterTools({ ...context.filters.get(), report }, {
        onPeriod: (period) => setFilter({ period }),
        onAffiliate: (affiliateId) => setFilter({ affiliateId }),
      }));
      card.classList.toggle("is-busy", loading && Boolean(report));

      if (!report && !error) {
        kpis.replaceChildren(...Array.from({ length: five ? 5 : 4 }, () => textNode("span", "slrafr-skel is-kpi", "")));
        tabs.replaceChildren();
        panel.replaceChildren(textNode("span", "slrafr-skel", ""), textNode("span", "slrafr-skel", ""));
        return;
      }
      if (!report) {
        kpis.replaceChildren();
        tabs.replaceChildren();
        panel.replaceChildren(errorBlock(error, () => context.loader.load()));
        return;
      }

      kpis.replaceChildren(...tiles(report));
      if (report.truncated) {
        kpis.append(textNode("p", "slrafl-note", "Periode ini sangat ramai: sebagian data terlama tidak ikut dihitung. Pilih periode yang lebih pendek."));
      }
      if (error) {
        tabs.replaceChildren();
        panel.replaceChildren(errorBlock(error, () => context.loader.load()));
        return;
      }
      body(report, {
        id,
        state,
        tabs,
        panel,
        repaint: () => view.paint(),
        setFilter,
        openTransaction: context.openTransaction,
      });
    },
  };
  context.views.push(view);
  view.paint();
  return view;
}

/* ---------- 080 Booking Fee ---------- */

function bookingTiles(report) {
  const summary = report.bookings?.summary ?? {};
  return [
    kpiTile({ id: "slraflb_summary_total", tone: "main", icon: "money", label: "Booking Fee dibayar", value: formatCurrency(summary.booking_fee_total ?? 0), help: periodRange(report) || "Semua waktu", money: true }),
    kpiTile({ id: "slraflb_summary_count", tone: "orange", icon: "transaction", label: "Booking", value: count(summary.count), help: "Booking Fee dibayar" }),
    kpiTile({ id: "slraflb_summary_paid_off", tone: "green", icon: "circleCheck", label: "Sudah lunas", value: count(summary.paid_off_count), help: "dari booking ini" }),
    kpiTile({ id: "slraflb_summary_cancelled", tone: "indigo", icon: "circleXmark", label: "Diretur / batal", value: count(summary.cancelled_count), help: "dari booking ini" }),
  ];
}

function bookingBody(report, { state, tabs, panel, repaint, openTransaction }) {
  tabs.replaceChildren();
  const items = list(report.bookings?.items);
  panel.replaceChildren(pagedList(items, {
    prefix: "slraflb_bookings",
    state,
    repaint,
    itemLabel: "booking",
    head: ["Mobil · Pembeli", marketingText(), "Tanggal bayar", "Status sekarang", "Booking Fee"],
    empty: () => emptyBlock("slraflb_bookings_empty", "transaction", "Belum ada Booking Fee", `Pembeli yang membayar Booking Fee lewat link ${marketingText()} di periode ini tampil di sini.`),
    row: (item) => transactionRow(item, {
      id: `slraflb_booking_row_${item.id}`,
      date: item.booked_at ? formatDateOnly(item.booked_at) : "-",
      price: formatCurrency(item.booking_fee ?? 0),
      sub: `Harga ${formatCurrency(item.car_price ?? 0)}`,
      onOpen: openTransaction,
    }),
  }));
}

/* ---------- 081 Dibagikan ---------- */

function sharedTiles(report) {
  const summary = report.shared_cars?.summary ?? {};
  return [
    kpiTile({ id: "slrafls_summary_cars", tone: "main", icon: "car", label: "Mobil dibuka", value: count(summary.car_count), help: periodRange(report) || "Semua waktu" }),
    kpiTile({ id: "slrafls_summary_visitors", tone: "pink", icon: "eye", label: "Pengunjung", value: count(summary.visitors), help: "unik per hari" }),
    kpiTile({ id: "slrafls_summary_forms", tone: "orange", icon: "list", label: "Buka form booking", value: count(summary.form_visitors), help: "pengunjung" }),
    kpiTile({ id: "slrafls_summary_bookings", tone: "green", icon: "transaction", label: "Booking", value: count(summary.booking_count), help: "Booking Fee dibayar" }),
  ];
}

function sharedBody(report, { state, tabs, panel, repaint }) {
  tabs.replaceChildren();
  const items = list(report.shared_cars?.items);
  panel.replaceChildren(pagedList(items, {
    prefix: "slrafls_cars",
    state,
    repaint,
    itemLabel: "baris",
    head: ["Mobil", marketingText(), "Terakhir dibuka", "Pengunjung", "Form · Booking"],
    empty: () => emptyBlock("slrafls_cars_empty", "chain", "Belum ada mobil yang dibuka", `Mobil yang dibuka pembeli dari link ${marketingText()} di periode ini tampil di sini.`),
    row: (item) => sharedRow(item),
  }));
}

function sharedRow(item) {
  const row = node("div", `slrafls_car_row_${item.car_id}_${item.affiliate_id}`, "slrafr-tx is-static");
  const main = node("span", "", "slrafr-tx-main");
  const name = textNode("span", "slrafr-tx-car", item.car_label || `Mobil #${item.car_id}`);
  name.title = name.textContent;
  const sub = node("span", "", "slrafl-car-sub");
  const [statusLabel, tone] = item.deleted ? ["Dihapus", "bad"] : (CAR_STATUS[item.listing_status] ?? ["Tayang", "info"]);
  sub.append(ShowroomPill(statusLabel, tone));
  main.append(name, sub);

  const meta = node("span", "", "slrafr-tx-meta");
  meta.append(
    textNode("span", "slrafr-tx-who", item.affiliate_name || "-"),
    textNode("span", "slrafr-tx-date", item.last_opened_at ? dateTime(item.last_opened_at) : "-"),
  );

  const visitors = textNode("span", "slrafr-tx-status slrafl-visitors", `${count(item.visitors)} pengunjung`);
  const numbers = node("span", "", "slrafr-tx-money");
  const forms = Number(item.form_visitors ?? 0);
  const bookings = Number(item.booking_count ?? 0);
  numbers.append(
    textNode("span", forms ? "slrafl-num" : "slrafl-num is-none", forms ? `${count(forms)} buka form` : "Belum buka form"),
    textNode("span", bookings ? "slrafr-tx-commission" : "slrafr-tx-commission is-none", bookings ? `${count(bookings)} booking` : "Belum booking"),
  );
  row.append(main, meta, visitors, numbers);
  return row;
}

/* ---------- 082 Pelunasan ---------- */

function payoffTiles(report) {
  const summary = report.payoffs?.summary ?? {};
  const waiting = Math.max(0, Number(summary.count ?? 0) - Number(summary.delivered_count ?? 0));
  return [
    kpiTile({ id: "slraflp_summary_value", tone: "main", icon: "money", label: "Nilai pelunasan", value: formatCurrency(summary.value ?? 0), help: periodRange(report) || "Semua waktu", money: true }),
    kpiTile({ id: "slraflp_summary_count", tone: "indigo", icon: "circleCheck", label: "Lunas", value: count(summary.count), help: "transaksi lunas" }),
    kpiTile({ id: "slraflp_summary_delivered", tone: "green", icon: "truck", label: "Unit diserahkan", value: count(summary.delivered_count), help: "dari yang lunas" }),
    kpiTile({ id: "slraflp_summary_waiting", tone: "orange", icon: "clock", label: "Menunggu serah terima", value: count(waiting), help: "dari yang lunas" }),
  ];
}

function payoffBody(report, { state, tabs, panel, repaint, openTransaction }) {
  tabs.replaceChildren();
  const items = list(report.payoffs?.items);
  panel.replaceChildren(pagedList(items, {
    prefix: "slraflp_payoffs",
    state,
    repaint,
    itemLabel: "transaksi",
    head: ["Mobil · Pembeli", marketingText(), "Tanggal lunas", "Status sekarang", "Harga · Komisi"],
    empty: () => emptyBlock("slraflp_payoffs_empty", "circleCheck", "Belum ada yang lunas", `Transaksi dari link ${marketingText()} yang lunas di periode ini tampil di sini.`),
    row: (item) => transactionRow(item, {
      id: `slraflp_payoff_row_${item.id}`,
      date: item.paid_off_at ? formatDateOnly(item.paid_off_at) : "-",
      price: formatCurrency(item.car_price ?? 0),
      sub: Number(item.commission_amount ?? 0) > 0 ? `Komisi ${formatCurrency(item.commission_amount)}` : "Belum ada komisi",
      subTone: Number(item.commission_amount ?? 0) > 0 ? "ok" : "none",
      onOpen: openTransaction,
    }),
  }));
}

/* ---------- 083 Alur ---------- */

function flowTiles(report) {
  const summary = report.flow?.summary ?? {};
  return [
    kpiTile({ id: "slraflf_summary_visits", tone: "pink", icon: "showroom", label: "1. Visit dealer", value: count(summary.visits), help: "pelanggan datang ke dealer" }),
    kpiTile({ id: "slraflf_summary_bookings", tone: "orange", icon: "transaction", label: "2. Booking Fee", value: count(summary.booking_count), help: "Booking Fee dibayar" }),
    kpiTile({ id: "slraflf_summary_paid_off", tone: "indigo", icon: "circleCheck", label: "3. Lunas", value: count(summary.paid_off_count), help: "transaksi lunas" }),
    kpiTile({ id: "slraflf_summary_delivered", tone: "green", icon: "truck", label: "4. Unit diserahkan", value: count(summary.delivered_count), help: "serah terima unit" }),
    kpiTile({ id: "slraflf_summary_commission", tone: "gold", icon: "wallet", label: "5. Komisi cair", value: formatCurrency(summary.commission_paid_amount ?? 0), help: `${count(summary.commission_paid_count)} transaksi`, money: true }),
  ];
}

function flowBody(report, { state, tabs, panel, repaint, setFilter, openTransaction }) {
  const affiliates = list(report.flow?.affiliates);
  const transactions = list(report.flow?.transactions);
  const setView = (view) => {
    state.view = view;
    state.page = 1;
    repaint();
  };
  tabs.replaceChildren(
    viewTab("affiliates", `Per ${marketingText()}`, affiliates.length, state.view, setView),
    viewTab("transactions", "Per Transaksi", transactions.length, state.view, setView),
  );
  panel.setAttribute("aria-labelledby", `slrafr_view_${state.view}`);
  if (state.view === "transactions") {
    panel.replaceChildren(pagedList(transactions, {
      prefix: "slraflf_transactions",
      state,
      repaint,
      itemLabel: "transaksi",
      head: null,
      empty: () => emptyBlock("slraflf_transactions_empty", "sitemap", "Belum ada transaksi", `Transaksi dari link ${marketingText()} yang melewati salah satu tahap di periode ini tampil di sini.`),
      row: (item) => stepRow(item, openTransaction),
    }));
    return;
  }
  panel.replaceChildren(flowTable(affiliates, report.flow?.summary ?? {}, {
    selectedId: "",
    // Klik satu Marketing: saring ke Marketing itu dan lihat transaksinya.
    onPick: (id) => {
      state.view = "transactions";
      setFilter({ affiliateId: String(id) });
    },
  }));
}

function flowTable(rows, summary, { onPick }) {
  const word = marketingText();
  if (!rows.length) {
    return emptyBlock("slraflf_affiliates_empty", "affiliate", `Belum ada ${word}`, `${word} yang Anda tambahkan tampil di sini beserta alurnya.`);
  }
  const top = Math.max(1, Number(summary.visits ?? 0));
  const table = node("div", "slraflf_affiliates_table", "slrafr-table slrafl-table");
  table.setAttribute("role", "table");
  table.setAttribute("aria-label", `Alur per ${word}`);
  const head = node("div", "", "slrafr-trow slrafr-thead");
  head.setAttribute("role", "row");
  [word, "Visit dealer", "Booking Fee", "Lunas", "Diserahkan", "Komisi cair"].forEach((label) => {
    const cellNode = textNode("span", "", label);
    cellNode.setAttribute("role", "columnheader");
    head.append(cellNode);
  });
  table.append(head);

  rows.forEach((row) => {
    const line = document.createElement("button");
    line.type = "button";
    line.id = `slraflf_affiliate_row_${row.id}`;
    line.className = "slrafr-trow slrafr-tbody";
    line.setAttribute("role", "row");
    line.title = `Lihat transaksi ${row.name}`;
    line.addEventListener("click", () => onPick(row.id));

    const name = node("span", "", "slrafr-name");
    name.setAttribute("role", "cell");
    const who = node("span", "", "slrafr-who");
    who.append(textNode("span", "slrafr-name-text", row.name));
    if (row.status !== "active") {
      who.append(ShowroomPill("Nonaktif", "muted"));
    }
    const bar = node("span", "", "slrafr-share");
    const share = Math.round((Number(row.visits ?? 0) / top) * 100);
    bar.setAttribute("aria-label", `${share}% dari Visit dealer`);
    const fill = textNode("span", "slrafr-share-fill", "");
    fill.style.width = `${share}%`;
    bar.append(fill);
    const copy = node("span", "", "slrafr-name-copy");
    copy.append(who, bar);
    name.append(textNode("span", "slrafr-avatar", initial(row.name)), copy);

    line.append(
      name,
      cell("Visit dealer", count(row.visits)),
      cell("Booking Fee", count(row.booking_count)),
      cell("Lunas", count(row.paid_off_count), "is-strong"),
      cell("Diserahkan", count(row.delivered_count)),
      cell("Komisi cair", formatCurrency(row.commission_paid_amount ?? 0)),
    );
    table.append(line);
  });
  return table;
}

/** Satu transaksi dengan kelima tahapnya; tahap di periode ini disorot. */
function stepRow(item, onOpen) {
  const row = document.createElement("button");
  row.type = "button";
  row.id = `slraflf_transaction_row_${item.id}`;
  row.className = "slrafl-step-row";
  row.title = "Buka detail transaksi";
  row.addEventListener("click", () => onOpen(item.id));

  const head = node("span", "", "slrafl-step-head");
  const main = node("span", "", "slrafr-tx-main");
  main.append(
    textNode("span", "slrafr-tx-car", item.car_label || "Mobil"),
    textNode("span", "slrafr-tx-code", [item.transaction_code || `#${item.id}`, item.buyer_name, item.affiliate_name].filter(Boolean).join(" · ")),
  );
  const [label, tone] = STATUS_NOW[item.transaction_status] ?? ["-", "muted"];
  const status = node("span", "", "slrafr-tx-status");
  status.append(ShowroomPill(label, tone));
  head.append(main, status);

  const steps = node("span", "", "slrafl-steps");
  const inPeriod = item.stages_in_period ?? {};
  const stopped = ["returned", "cancelled", "expired"].includes(item.transaction_status);
  STEPS.forEach(([key, name, field]) => {
    const date = item[field];
    const step = node("span", "", "slrafl-step");
    step.dataset.state = date ? (inPeriod[key] ? "now" : "done") : (key === "visit" ? "skipped" : (stopped ? "stopped" : "todo"));
    // Visit boleh dilewati (pembeli langsung booking): "Tidak visit", bukan "Belum".
    const text = date ? formatDateOnly(date) : (key === "visit" ? "Tidak visit" : (stopped && key !== "booking" ? "Berhenti" : "Belum"));
    step.append(textNode("span", "slrafl-step-dot", ""), textNode("span", "slrafl-step-name", name), textNode("span", "slrafl-step-date", text));
    steps.append(step);
  });
  row.append(head, steps);
  return row;
}

/* ---------- Bersama ---------- */

/** Baris transaksi gaya Report Penjualan: mobil · pembeli, Marketing, tanggal, status, angka. */
function transactionRow(item, { id, date, price, sub, subTone = "muted", onOpen }) {
  const row = document.createElement("button");
  row.type = "button";
  row.id = id;
  row.className = "slrafr-tx";
  row.title = "Buka detail transaksi";
  row.addEventListener("click", () => onOpen(item.id));

  const [label, tone] = STATUS_NOW[item.transaction_status] ?? ["-", "muted"];
  const main = node("span", "", "slrafr-tx-main");
  main.append(
    textNode("span", "slrafr-tx-car", item.car_label || "Mobil"),
    textNode("span", "slrafr-tx-code", [item.transaction_code || `#${item.id}`, item.buyer_name].filter(Boolean).join(" · ")),
  );
  const meta = node("span", "", "slrafr-tx-meta");
  meta.append(textNode("span", "slrafr-tx-who", item.affiliate_name || "-"), textNode("span", "slrafr-tx-date", date));
  const status = node("span", "", "slrafr-tx-status");
  status.append(ShowroomPill(label, tone));
  const money = node("span", "", "slrafr-tx-money");
  money.append(textNode("span", "slrafr-tx-price", price));
  const subNode = textNode("span", "slrafr-tx-commission", sub);
  if (subTone !== "ok") {
    subNode.classList.add("is-none");
  }
  money.append(subNode);
  row.append(main, meta, status, money);
  return row;
}

function pagedList(items, { prefix, state, repaint, itemLabel, head, empty, row }) {
  if (!items.length) {
    return empty();
  }
  const wrap = node("div", `${prefix}_section`, "slrafr-tx-wrap");
  const size = Math.max(1, state.perPage);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, state.page), pages);
  const listNode = node("div", `${prefix}_list`, "slrafr-tx-list");
  if (head) {
    // Kepala kolom hanya tampil saat kartu cukup lebar.
    const headRow = node("div", "", "slrafr-tx-head");
    headRow.setAttribute("aria-hidden", "true");
    head.forEach((label) => headRow.append(textNode("span", "", label)));
    listNode.append(headRow);
  }
  items.slice((current - 1) * size, current * size).forEach((item) => listNode.append(row(item)));
  wrap.append(listNode);
  const pager = SellerListPager({
    prefix,
    page: current,
    perPage: size,
    totalItems: items.length,
    itemLabel,
    onPageChange: (page) => {
      state.page = page;
      repaint();
    },
    onPerPageChange: (perPage) => {
      state.page = 1;
      state.perPage = perPage;
      repaint();
    },
  });
  if (pager) {
    wrap.append(pager);
  }
  return wrap;
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function statusText(status) {
  return (STATUS_NOW[status] ?? ["-"])[0];
}

function dateText(value) {
  return value ? formatDateOnly(value) : "";
}

/* ---------- Unduh Excel ---------- */

/** Baris tambahan di sheet Ringkasan. */
export function flowSummaryRows(report) {
  return [
    ["Total Booking Fee dibayar (Rp)", report?.bookings?.summary?.booking_fee_total ?? 0],
    ["Unit diserahkan", report?.flow?.summary?.delivered_count ?? 0],
    ["Komisi dicairkan (Rp)", report?.flow?.summary?.commission_paid_amount ?? 0],
  ];
}

/** Sheet Booking Fee, Dibagikan, Pelunasan, dan Alur untuk satu file Excel. */
export function flowReportWorkbook(report, { marketing = "Marketing", showroom = "" } = {}) {
  const period = periodLabel(report);
  const range = periodRange(report);
  const subtitle = [showroom, `Periode: ${period}${range ? ` (${range})` : ""}`].filter(Boolean).join(" · ");
  const bookings = list(report?.bookings?.items);
  const payoffs = list(report?.payoffs?.items);
  const shared = list(report?.shared_cars?.items);
  const affiliates = list(report?.flow?.affiliates);
  const transactions = list(report?.flow?.transactions);
  const bookingSummary = report?.bookings?.summary ?? {};
  const payoffSummary = report?.payoffs?.summary ?? {};
  const sharedSummary = report?.shared_cars?.summary ?? {};
  const flowSummary = report?.flow?.summary ?? {};

  return [
    {
      name: "Booking Fee",
      title: [`Booking Fee dari link ${marketing}`, subtitle],
      columns: [
        { header: "Kode transaksi", width: 22 },
        { header: "Tanggal bayar", width: 16 },
        { header: "Pembeli", width: 24 },
        { header: "Mobil", width: 26 },
        { header: marketing, width: 24 },
        { header: "Booking Fee (Rp)", width: 18, type: "number" },
        { header: "Harga mobil (Rp)", width: 18, type: "number" },
        { header: "Status sekarang", width: 22 },
      ],
      rows: [
        ...bookings.map((item) => [
          item.transaction_code || `#${item.id}`,
          dateText(item.booked_at),
          item.buyer_name || "",
          item.car_label || "",
          item.affiliate_name || "",
          item.booking_fee ?? 0,
          item.car_price ?? 0,
          statusText(item.transaction_status),
        ]),
        { bold: true, cells: [`Total ${count(bookingSummary.count)} booking`, "", "", "", "", bookingSummary.booking_fee_total ?? 0, "", ""] },
      ],
    },
    {
      name: "Dibagikan",
      title: [`Mobil dibuka dari link ${marketing}`, subtitle],
      columns: [
        { header: "Mobil", width: 26 },
        { header: "Status mobil", width: 14 },
        { header: marketing, width: 24 },
        { header: "Pengunjung", width: 12, type: "number" },
        { header: "Halaman dibuka", width: 16, type: "number" },
        { header: "Buka form booking", width: 18, type: "number" },
        { header: "Booking", width: 10, type: "number" },
        { header: "Terakhir dibuka", width: 20 },
      ],
      rows: [
        ...shared.map((item) => [
          item.car_label || `Mobil #${item.car_id}`,
          item.deleted ? "Dihapus" : ((CAR_STATUS[item.listing_status] ?? ["Tayang"])[0]),
          item.affiliate_name || "",
          item.visitors ?? 0,
          item.page_views ?? 0,
          item.form_visitors ?? 0,
          item.booking_count ?? 0,
          item.last_opened_at ? dateTime(item.last_opened_at) : "",
        ]),
        { bold: true, cells: [`Total ${count(sharedSummary.car_count)} mobil`, "", "", sharedSummary.visitors ?? 0, sharedSummary.page_views ?? 0, sharedSummary.form_visitors ?? 0, sharedSummary.booking_count ?? 0, ""] },
      ],
    },
    {
      name: "Pelunasan",
      title: [`Pelunasan dari link ${marketing}`, subtitle],
      columns: [
        { header: "Kode transaksi", width: 22 },
        { header: "Tanggal lunas", width: 16 },
        { header: "Pembeli", width: 24 },
        { header: "Mobil", width: 26 },
        { header: marketing, width: 24 },
        { header: "Harga mobil (Rp)", width: 18, type: "number" },
        { header: "Komisi (Rp)", width: 16, type: "number" },
        { header: "Status sekarang", width: 22 },
        { header: "Tanggal serah terima", width: 20 },
      ],
      rows: [
        ...payoffs.map((item) => [
          item.transaction_code || `#${item.id}`,
          dateText(item.paid_off_at),
          item.buyer_name || "",
          item.car_label || "",
          item.affiliate_name || "",
          item.car_price ?? 0,
          item.commission_amount ?? 0,
          statusText(item.transaction_status),
          dateText(item.delivered_at),
        ]),
        { bold: true, cells: [`Total ${count(payoffSummary.count)} lunas`, "", "", "", "", payoffSummary.value ?? 0, payoffSummary.commission_amount ?? 0, "", ""] },
      ],
    },
    {
      name: `Alur per ${marketing}`,
      title: [`Alur ${marketing}: Visit dealer, Booking Fee, Lunas, Unit diserahkan, Komisi cair`, subtitle],
      columns: [
        { header: marketing, width: 28 },
        { header: "Status", width: 12 },
        { header: "Visit dealer", width: 14, type: "number" },
        { header: "Booking Fee", width: 12, type: "number" },
        { header: "Lunas", width: 10, type: "number" },
        { header: "Unit diserahkan", width: 16, type: "number" },
        { header: "Komisi cair", width: 12, type: "number" },
        { header: "Komisi cair (Rp)", width: 18, type: "number" },
      ],
      rows: [
        ...affiliates.map((row) => [
          row.name,
          row.status === "active" ? "Aktif" : "Nonaktif",
          row.visits ?? 0,
          row.booking_count ?? 0,
          row.paid_off_count ?? 0,
          row.delivered_count ?? 0,
          row.commission_paid_count ?? 0,
          row.commission_paid_amount ?? 0,
        ]),
        { bold: true, cells: ["Total", "", flowSummary.visits ?? 0, flowSummary.booking_count ?? 0, flowSummary.paid_off_count ?? 0, flowSummary.delivered_count ?? 0, flowSummary.commission_paid_count ?? 0, flowSummary.commission_paid_amount ?? 0] },
      ],
    },
    {
      name: "Alur per Transaksi",
      title: [`Alur transaksi dari link ${marketing}`, subtitle],
      columns: [
        { header: "Kode transaksi", width: 22 },
        { header: "Mobil", width: 26 },
        { header: "Pembeli", width: 24 },
        { header: marketing, width: 24 },
        { header: "Visit dealer", width: 16 },
        { header: "Booking Fee dibayar", width: 18 },
        { header: "Lunas", width: 16 },
        { header: "Unit diserahkan", width: 16 },
        { header: "Komisi cair", width: 16 },
        { header: "Status sekarang", width: 22 },
      ],
      rows: transactions.map((item) => [
        item.transaction_code || `#${item.id}`,
        item.car_label || "",
        item.buyer_name || "",
        item.affiliate_name || "",
        dateText(item.visited_at),
        dateText(item.booked_at),
        dateText(item.paid_off_at),
        dateText(item.delivered_at),
        dateText(item.commission_paid_at),
        statusText(item.transaction_status),
      ]),
    },
  ];
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Warna tambahan kartu angka: Visit merah muda, Komisi cair kuning emas (sama dengan Dashboard). */
    .slrafl .slrafr-kpi[data-tone="pink"] { --k1: #db2777; --k2: #be185d; }
    .slrafl .slrafr-kpi[data-tone="gold"] { --k1: #b45309; --k2: #a16207; }
    .slrafl-note { grid-column: 1 / -1; margin: 0; font-size: 0.75rem; color: var(--slrs-muted, #6f665e); }
    /* Alur: 5 tahap. Sempit 2 kolom (Komisi cair selebar baris), lebar 5 sebaris. */
    @container slrafr (min-width: 52rem) {
      .slrafl-kpis.is-five { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }

    .slrafr-tx.is-static { cursor: default; }
    .slrafr-tx.is-static:hover { background: transparent; }
    .slrafl-car-sub { display: flex; align-items: center; gap: 0.375rem; min-width: 0; }
    .slrafl-visitors { font-size: 0.8125rem; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .slrafl-num { font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
    .slrafl-num.is-none { font-weight: 400; color: var(--slrs-muted, #6f665e); }

    /* Tabel Alur per Marketing: 6 kolom di layar lebar. */
    @container slrafr (min-width: 44rem) {
      .slrafl-table .slrafr-trow { grid-template-columns: minmax(11rem, 2fr) repeat(4, minmax(4rem, 0.7fr)) minmax(8rem, 1.1fr); }
    }
    @container slrafr (max-width: 43.99rem) {
      .slrafl-table .slrafr-trow { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }

    /* Alur per Transaksi: kepala + 4 tahap. */
    .slrafl-step-row { display: grid; gap: 0.625rem; width: 100%; padding: 0.875rem 0.25rem; border: 0; border-bottom: 1px solid var(--slrs-line, #e7dccd); background: transparent; font: inherit; text-align: left; color: var(--pb-text, #1c1917); cursor: pointer; transition: background-color 140ms ease; }
    .slrafl-step-row:last-child { border-bottom: 0; }
    .slrafl-step-row:hover { background: var(--slrs-tint, #eef6fa); }
    .slrafl-step-row:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: -2px; }
    .slrafl-step-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; align-items: start; min-width: 0; }
    .slrafl-step-head .slrafr-tx-main, .slrafl-step-head .slrafr-tx-status { grid-column: auto; grid-row: auto; }
    .slrafl-steps { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.25rem; min-width: 0; }
    .slrafl-steps::before { content: ""; position: absolute; top: 0.3125rem; left: 12.5%; right: 12.5%; height: 2px; background: var(--slrs-line, #e7dccd); }
    .slrafl-step { position: relative; display: grid; justify-items: center; gap: 0.125rem; min-width: 0; text-align: center; }
    .slrafl-step-dot { width: 0.75rem; height: 0.75rem; border-radius: 999px; border: 2px solid var(--slrs-line, #e7dccd); background: #ffffff; }
    .slrafl-step-name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted, #6f665e); }
    .slrafl-step-date { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.6875rem; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrafl-step[data-state="done"] .slrafl-step-dot { border-color: var(--slrs-c, #1e81b0); background: var(--slrs-c, #1e81b0); }
    .slrafl-step[data-state="done"] .slrafl-step-date { color: var(--pb-text, #1c1917); }
    .slrafl-step[data-state="now"] .slrafl-step-dot { border-color: #047857; background: #047857; box-shadow: 0 0 0 3px color-mix(in srgb, #047857 22%, transparent); }
    .slrafl-step[data-state="now"] .slrafl-step-name, .slrafl-step[data-state="now"] .slrafl-step-date { color: #047857; font-weight: 700; }
    .slrafl-step[data-state="stopped"] .slrafl-step-dot { border-style: dashed; }
    .slrafl-step[data-state="skipped"] .slrafl-step-dot { border-style: dotted; opacity: 0.7; }
    @container slrafr (min-width: 44rem) {
      .slrafl-step-row { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.6fr); align-items: center; padding: 0.75rem; }
      .slrafl-step-name, .slrafl-step-date { font-size: 0.75rem; }
    }
  `;
  document.head.append(style);
}
