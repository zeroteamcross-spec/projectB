import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { SellerListPager } from "./sellerStatTiles.js";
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
  salesReportWorkbook,
  textNode,
  viewTab,
} from "./sellerAffiliateSalesReport.js";

const STYLE_ID = "slrafk_click_report_style";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const PAGE_KIND = {
  car: ["Detail mobil", "info"],
  booking: ["Form booking", "ok"],
  catalog: ["Katalog showroom", "muted"],
  login: ["Halaman login", "muted"],
  other: ["Halaman lain", "muted"],
};
const CAR_PAGES = new Set(["car", "booking"]);

const CAR_STATUS = {
  sold: ["Terjual", "ok"],
  reserved: ["Dipesan", "info"],
  archived: ["Diarsipkan", "muted"],
  draft: ["Draft", "muted"],
};

/**
 * Tab "Report Klik" di Komisi Marketing, satu kartu: saringan periode +
 * Marketing (sama dengan Report Penjualan), 4 angka ringkasan, grafik klik,
 * lalu tab "Per Marketing" / "Mobil" / "Klik terbaru".
 * Klik = pengunjung unik per hari: satu orang dihitung sekali per hari
 * walau membuka banyak halaman.
 *
 * Data baru dimuat saat tab ini dibuka (activate).
 */
export function createSellerAffiliateClickReport({ filters = createReportFilters() } = {}) {
  ensureStyle();
  const state = { view: "affiliates", carPage: 1, recentPage: 1, perPage: 10 };
  const loader = createReportLoader({
    filters,
    fetch: (params, options) => affiliatesResource.sellerClickReport(params, options),
    errorText: "Report klik belum bisa dimuat.",
    onChange: ({ fresh = false } = {}) => {
      if (fresh) {
        state.carPage = 1;
        state.recentPage = 1;
      }
      paint();
    },
  });

  const card = node("section", "slrafk_section", "slrs-card slrafr slrafk");
  card.dataset.ds = "seller.commissions.clickReport";
  const tools = node("div", "slrafk_filter_section", "slrafr-tools");
  const kpis = node("div", "slrafk_summary_stats", "slrafr-kpis");
  kpis.setAttribute("aria-live", "polite");
  const chart = node("div", "slrafk_chart_section", "slrafk-chart");
  const tabs = node("div", "slrafk_view_tabs", "slrafr-subtabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Isi report klik");
  const panel = node("div", "slrafk_content_section", "slrafr-panel");
  panel.setAttribute("role", "tabpanel");
  card.append(tools, kpis, chart, tabs, panel);

  const setFilter = (patch) => {
    filters.set(patch);
    loader.load();
  };
  const setView = (view) => {
    state.view = view;
    paint();
  };

  function paint() {
    const { loading, error, report } = loader.state;
    tools.replaceChildren(...filterTools({ ...filters.get(), report }, {
      onPeriod: (period) => setFilter({ period }),
      onAffiliate: (affiliateId) => setFilter({ affiliateId }),
    }));
    card.classList.toggle("is-busy", loading && Boolean(report));

    if (!report && !error) {
      kpis.replaceChildren(...[0, 1, 2, 3].map(() => textNode("span", "slrafr-skel is-kpi", "")));
      chart.replaceChildren(textNode("span", "slrafr-skel is-chart", ""));
      tabs.replaceChildren();
      panel.replaceChildren(textNode("span", "slrafr-skel", ""), textNode("span", "slrafr-skel", ""));
      return;
    }
    if (!report) {
      kpis.replaceChildren();
      chart.replaceChildren();
      tabs.replaceChildren();
      panel.replaceChildren(errorBlock(error, () => loader.load()));
      return;
    }

    kpis.replaceChildren(...summaryTiles(report));
    if (report.truncated) {
      kpis.append(textNode("p", "slrafk-note", "Periode ini sangat ramai: yang dihitung 50.000 halaman terakhir."));
    }
    chart.replaceChildren(...clickChart(report));
    const affiliates = list(report.affiliates);
    const cars = list(report.cars);
    const recent = list(report.recent);
    tabs.replaceChildren(
      viewTab("affiliates", `Per ${marketingText()}`, affiliates.length, state.view, setView),
      viewTab("cars", "Mobil", cars.length, state.view, setView),
      viewTab("recent", "Klik terbaru", recent.length, state.view, setView),
    );
    if (error) {
      panel.replaceChildren(errorBlock(error, () => loader.load()));
      return;
    }
    panel.setAttribute("aria-labelledby", `slrafr_view_${state.view}`);
    if (state.view === "cars") {
      panel.replaceChildren(carList(cars, {
        page: state.carPage,
        perPage: state.perPage,
        onPage: (page) => { state.carPage = page; paint(); },
        onPerPage: (perPage) => { state.carPage = 1; state.perPage = perPage; paint(); },
      }));
    } else if (state.view === "recent") {
      panel.replaceChildren(recentList(recent, {
        page: state.recentPage,
        perPage: state.perPage,
        onPage: (page) => { state.recentPage = page; paint(); },
        onPerPage: (perPage) => { state.recentPage = 1; state.perPage = perPage; paint(); },
      }));
    } else {
      panel.replaceChildren(affiliateTable(affiliates, report.summary ?? {}, {
        selectedId: filters.get().affiliateId,
        // Klik satu Marketing: saring ke Marketing itu dan lihat kliknya.
        onPick: (id) => {
          state.view = "recent";
          setFilter({ affiliateId: String(id) });
        },
      }));
    }
  }

  paint();

  return {
    node: card,
    activate: () => loader.activate(),
    ensureReport: () => loader.ensure(),
    reload: () => loader.load(),
    dispose: () => loader.dispose(),
  };
}

/* ---------- Ringkasan ---------- */

function summaryTiles(report) {
  const summary = report.summary ?? {};
  return [
    kpiTile({ id: "slrafk_summary_visitors", tone: "main", icon: "link", label: "Klik", value: count(summary.visitors), help: "pengunjung unik per hari" }),
    kpiTile({ id: "slrafk_summary_views", tone: "green", icon: "eye", label: "Halaman dibuka", value: count(summary.page_views), help: "semua halaman" }),
    kpiTile({ id: "slrafk_summary_booking", tone: "orange", icon: "transaction", label: "Booking", value: count(summary.booking_count), help: "Booking Fee dibayar" }),
    kpiTile({ id: "slrafk_summary_rate", tone: "indigo", icon: "percent", label: "Konversi", value: percent(summary.conversion_rate), help: "klik jadi booking" }),
  ];
}

/* ---------- Grafik ---------- */

function clickChart(report) {
  const series = report.series ?? {};
  const monthly = series.unit === "month";
  const points = list(series.points).map((point) => ({ key: String(point.key ?? ""), value: Math.max(0, Number(point.visitors ?? 0)) }));
  const title = monthly ? "Klik per bulan" : "Klik per hari";
  const range = periodRange(report)
    || (points.length ? `${pointLabel(points[0].key, monthly, true)} – ${pointLabel(points.at(-1).key, monthly, true)}` : "Semua waktu");

  const head = node("div", "", "slrafk-chart-head");
  const copy = node("div", "", "slrafk-chart-copy");
  copy.append(textNode("p", "slrafk-chart-title", title), textNode("p", "slrafk-chart-sub", range));
  head.append(copy);

  const max = points.reduce((top, point) => Math.max(top, point.value), 0);
  if (!max) {
    return [head, emptyBlock("slrafk_chart_empty", "chart", "Belum ada klik", `Klik dari link ${marketingText()} di periode ini tampil di grafik ini.`)];
  }

  const peakIndex = points.findIndex((point) => point.value === max);
  head.append(textNode("p", "slrafk-chart-peak", `Tertinggi ${count(max)} klik · ${pointLabel(points[peakIndex].key, monthly)}`));

  const top = niceMax(max);
  const plot = node("div", "slrafk_chart_plot", "slrafk-plot");
  plot.tabIndex = 0;
  plot.setAttribute("role", "group");
  plot.setAttribute("aria-label", `${title}, ${range}. Tekan panah kiri atau kanan untuk melihat angkanya.`);
  plot.style.setProperty("--n", String(points.length));

  const yAxis = node("div", "", "slrafk-y");
  yAxis.setAttribute("aria-hidden", "true");
  const grid = node("div", "", "slrafk-grid");
  grid.setAttribute("aria-hidden", "true");
  const ticks = top % 2 === 0 ? [top, top / 2, 0] : [top, 0];
  ticks.forEach((value) => {
    const label = textNode("span", "", count(value));
    label.style.bottom = `${(value / top) * 100}%`;
    yAxis.append(label);
    const line = textNode("span", value === 0 ? "is-base" : "", "");
    line.style.bottom = `${(value / top) * 100}%`;
    grid.append(line);
  });

  const bars = node("div", "", "slrafk-bars");
  bars.setAttribute("aria-hidden", "true");
  const columns = points.map((point, index) => {
    const column = node("span", "", "slrafk-col");
    column.dataset.index = String(index);
    if (point.value > 0) {
      const bar = textNode("span", "slrafk-bar", "");
      bar.style.height = `${(point.value / top) * 100}%`;
      column.append(bar);
    }
    bars.append(column);
    return column;
  });

  const tip = node("div", "slrafk_chart_tip", "slrafk-tip");
  tip.setAttribute("aria-live", "polite");
  tip.hidden = true;
  let activeIndex = -1;
  const show = (index) => {
    const next = Math.min(Math.max(0, index), points.length - 1);
    columns[activeIndex]?.classList.remove("is-active");
    activeIndex = next;
    columns[next].classList.add("is-active");
    const point = points[next];
    tip.replaceChildren(textNode("span", "slrafk-tip-when", pointLabel(point.key, monthly, true, true)), textNode("strong", "", `${count(point.value)} klik`));
    tip.hidden = false;
    const width = bars.clientWidth || 1;
    // Keterangan diletakkan di atas kolom, tidak keluar dari kotak grafik.
    const centre = area.offsetLeft + ((next + 0.5) * width) / points.length;
    const half = tip.offsetWidth / 2;
    const left = Math.min(Math.max(centre - half, 0), Math.max(0, plot.clientWidth - tip.offsetWidth));
    tip.style.left = `${left}px`;
  };
  const hide = () => {
    columns[activeIndex]?.classList.remove("is-active");
    activeIndex = -1;
    tip.hidden = true;
  };
  const indexAt = (event) => {
    const rect = bars.getBoundingClientRect();
    if (!rect.width || event.clientX < rect.left || event.clientX > rect.right) {
      return -1;
    }
    return Math.min(points.length - 1, Math.floor(((event.clientX - rect.left) / rect.width) * points.length));
  };
  const onPointer = (event) => {
    const index = indexAt(event);
    if (index >= 0) {
      show(index);
    }
  };
  plot.addEventListener("pointermove", onPointer);
  plot.addEventListener("pointerdown", onPointer);
  plot.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") {
      hide();
    }
  });
  plot.addEventListener("focus", () => show(activeIndex >= 0 ? activeIndex : peakIndex));
  plot.addEventListener("blur", hide);
  plot.addEventListener("keydown", (event) => {
    const moves = { ArrowLeft: activeIndex - 1, ArrowRight: activeIndex + 1, Home: 0, End: points.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      show(moves[event.key]);
    } else if (event.key === "Escape") {
      hide();
    }
  });

  const area = node("div", "", "slrafk-area");
  area.append(grid, bars);
  plot.append(yAxis, area, tip);

  return [head, plot, xAxis(points, monthly), chartTable(title, points, monthly)];
}

function xAxis(points, monthly) {
  const axis = node("div", "", "slrafk-x");
  axis.setAttribute("aria-hidden", "true");
  if (monthly && points.length <= 12) {
    axis.classList.add("is-grid");
    axis.style.setProperty("--n", String(points.length));
    points.forEach((point) => axis.append(textNode("span", "", pointLabel(point.key, true, false, false, true))));
    return axis;
  }
  const last = points.length - 1;
  const picks = last > 1 ? [0, Math.round(last / 2), last] : [0, last];
  [...new Set(picks)].forEach((index, order, all) => {
    const label = textNode("span", "", pointLabel(points[index].key, monthly, monthly));
    if (order === 0 && all.length > 1) {
      label.className = "is-start";
    } else if (order === all.length - 1 && all.length > 1) {
      label.className = "is-end";
    } else {
      label.style.left = `${((index + 0.5) / points.length) * 100}%`;
    }
    axis.append(label);
  });
  return axis;
}

/** Tabel tersembunyi untuk pembaca layar: angka grafik per hari/bulan. */
function chartTable(title, points, monthly) {
  const table = document.createElement("table");
  table.className = "slrafk-sr";
  const caption = document.createElement("caption");
  caption.textContent = title;
  table.append(caption);
  const body = document.createElement("tbody");
  points.forEach((point) => {
    const row = document.createElement("tr");
    const when = document.createElement("th");
    when.scope = "row";
    when.textContent = pointLabel(point.key, monthly, true);
    const value = document.createElement("td");
    value.textContent = `${count(point.value)} klik`;
    row.append(when, value);
    body.append(row);
  });
  table.append(body);
  return table;
}

/* ---------- Per Marketing ---------- */

function affiliateTable(rows, summary, { selectedId, onPick }) {
  const word = marketingText();
  if (!rows.length) {
    return emptyBlock("slrafk_affiliates_empty", "affiliate", `Belum ada ${word}`, `${word} yang Anda tambahkan tampil di sini beserta kliknya.`);
  }

  const total = Math.max(0, Number(summary.visitors ?? 0));
  const table = node("div", "slrafk_affiliates_table", "slrafr-table");
  table.setAttribute("role", "table");
  table.setAttribute("aria-label", `Klik per ${word}`);
  const head = node("div", "", "slrafr-trow slrafr-thead slrafk-trow");
  head.setAttribute("role", "row");
  [word, "Klik", "Halaman", "Booking", "Konversi"].forEach((label) => {
    const cellNode = textNode("span", "", label);
    cellNode.setAttribute("role", "columnheader");
    head.append(cellNode);
  });
  table.append(head);

  rows.forEach((row) => {
    const line = document.createElement("button");
    line.type = "button";
    line.id = `slrafk_affiliate_row_${row.id}`;
    line.className = "slrafr-trow slrafr-tbody slrafk-trow";
    line.setAttribute("role", "row");
    line.setAttribute("aria-pressed", String(row.id) === String(selectedId ?? "") ? "true" : "false");
    line.title = `Lihat klik ${row.name}`;
    line.addEventListener("click", () => onPick(row.id));

    const share = total > 0 ? Math.round((Number(row.visitors ?? 0) / total) * 100) : 0;
    const name = node("span", "", "slrafr-name");
    name.setAttribute("role", "cell");
    const who = node("span", "", "slrafr-who");
    who.append(textNode("span", "slrafr-name-text", row.name));
    if (row.status !== "active") {
      who.append(ShowroomPill("Nonaktif", "muted"));
    }
    const bar = node("span", "", "slrafr-share");
    bar.setAttribute("aria-label", `${share}% dari semua klik`);
    const fill = textNode("span", "slrafr-share-fill", "");
    fill.style.width = `${share}%`;
    bar.append(fill);
    const copy = node("span", "", "slrafr-name-copy");
    copy.append(who, bar);
    name.append(textNode("span", "slrafr-avatar", initial(row.name)), copy);

    line.append(
      name,
      cell("Klik", count(row.visitors), "is-strong"),
      cell("Halaman", count(row.page_views)),
      cell("Booking", count(row.booking_count)),
      cell("Konversi", percent(row.conversion_rate)),
    );
    table.append(line);
  });

  return table;
}

/* ---------- Mobil ---------- */

function carList(cars, { page, perPage, onPage, onPerPage }) {
  if (!cars.length) {
    return emptyBlock("slrafk_cars_empty", "car", "Belum ada mobil yang dibuka", `Mobil yang dibuka lewat link ${marketingText()} di periode ini tampil di sini.`);
  }

  const top = Math.max(1, Number(cars[0].visitors ?? 0));
  const size = Math.max(1, perPage);
  const pages = Math.max(1, Math.ceil(cars.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  const wrap = node("div", "slrafk_cars_section", "slrafr-tx-wrap");
  const rows = node("ol", "slrafk_cars_list", "slrafk-cars");
  cars.slice(start, start + size).forEach((car, offset) => {
    const item = node("li", `slrafk_car_row_${car.car_id}`, "slrafk-car");
    const rank = textNode("span", "slrafk-rank", String(start + offset + 1));
    rank.setAttribute("aria-hidden", "true");

    // Nama mobil sebaris penuh; status di baris kedua bersama garis klik.
    const main = node("span", "", "slrafk-car-main");
    const name = textNode("span", "slrafk-car-name", car.car_label || `Mobil #${car.car_id}`);
    name.title = name.textContent;
    const sub = node("span", "", "slrafk-car-sub");
    const [statusLabel, tone] = car.deleted ? ["Dihapus", "bad"] : (CAR_STATUS[car.listing_status] ?? []);
    if (statusLabel) {
      sub.append(ShowroomPill(statusLabel, tone));
    }
    const bar = node("span", "", "slrafr-share");
    const fill = textNode("span", "slrafr-share-fill", "");
    fill.style.width = `${Math.round((Number(car.visitors ?? 0) / top) * 100)}%`;
    bar.append(fill);
    sub.append(bar);
    main.append(name, sub);

    const numbers = node("span", "", "slrafk-car-numbers");
    numbers.append(textNode("span", "slrafk-car-visitors", `${count(car.visitors)} klik`));
    const forms = Number(car.form_visitors ?? 0);
    const formText = textNode("span", "slrafk-car-forms", forms > 0 ? `${count(forms)} buka form booking` : "Belum buka form");
    if (!forms) {
      formText.classList.add("is-none");
    }
    numbers.append(formText);

    item.append(rank, main, numbers);
    rows.append(item);
  });
  wrap.append(rows);

  const pager = SellerListPager({
    prefix: "slrafk_cars",
    page: current,
    perPage: size,
    totalItems: cars.length,
    itemLabel: "mobil",
    onPageChange: onPage,
    onPerPageChange: onPerPage,
  });
  if (pager) {
    wrap.append(pager);
  }
  return wrap;
}

/* ---------- Klik terbaru ---------- */

function recentList(items, { page, perPage, onPage, onPerPage }) {
  if (!items.length) {
    return emptyBlock("slrafk_recent_empty", "history", "Belum ada klik", `Halaman yang dibuka lewat link ${marketingText()} di periode ini tampil di sini.`);
  }

  const size = Math.max(1, perPage);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const wrap = node("div", "slrafk_recent_section", "slrafr-tx-wrap");
  const rows = node("div", "slrafk_recent_list", "slrafr-tx-list");
  const head = node("div", "", "slrafk-hit-head");
  head.setAttribute("aria-hidden", "true");
  ["Halaman", marketingText(), "Waktu", "Jenis"].forEach((label) => head.append(textNode("span", "", label)));
  rows.append(head);

  items.slice((current - 1) * size, current * size).forEach((item, index) => {
    const [kindLabel, tone] = PAGE_KIND[item.page_kind] ?? PAGE_KIND.other;
    const row = node("div", `slrafk_recent_row_${item.id || index}`, "slrafk-hit");
    // Halaman mobil: judul = nama mobil, label = Detail mobil / Form booking.
    // Halaman lain cukup judulnya saja supaya teks tidak dobel.
    const carPage = CAR_PAGES.has(item.page_kind);
    const main = node("span", "", "slrafk-hit-main");
    const title = textNode("span", "slrafk-hit-title", carPage ? (item.car_label || "Mobil tidak ditemukan") : kindLabel);
    title.title = title.textContent;
    main.append(title);
    const meta = node("span", "", "slrafk-hit-meta");
    meta.append(textNode("span", "slrafk-hit-who", item.affiliate_name || "-"), textNode("span", "slrafk-hit-when", dateTime(item.clicked_at)));
    const kind = node("span", "", "slrafk-hit-kind");
    if (carPage) {
      kind.append(ShowroomPill(kindLabel, tone));
    }
    row.append(main, meta, kind);
    rows.append(row);
  });
  wrap.append(rows);

  const pager = SellerListPager({
    prefix: "slrafk_recent",
    page: current,
    perPage: size,
    totalItems: items.length,
    itemLabel: "klik",
    onPageChange: onPage,
    onPerPageChange: onPerPage,
  });
  if (pager) {
    wrap.append(pager);
  }
  if (items.length >= 100) {
    wrap.append(textNode("p", "slrafk-note", "Menampilkan 100 halaman terakhir yang dibuka di periode ini."));
  }
  return wrap;
}

/* ---------- Unduh Excel ---------- */

/** Baris Ringkasan untuk angka klik. */
export function clickSummaryRows(report) {
  const summary = report?.summary ?? {};
  return [
    ["Klik (pengunjung unik per hari)", summary.visitors ?? 0],
    ["Halaman dibuka", summary.page_views ?? 0],
    ["Konversi klik jadi booking", percent(summary.conversion_rate)],
  ];
}

export function clickReportWorkbook(report, { marketing = "Marketing", showroom = "" } = {}) {
  const summary = report?.summary ?? {};
  const period = periodLabel(report);
  const range = periodRange(report);
  const title = [`Report Klik ${marketing}`, [showroom, `Periode: ${period}${range ? ` (${range})` : ""}`].filter(Boolean).join(" · ")];
  const monthly = report?.series?.unit === "month";
  const points = list(report?.series?.points);
  const affiliates = list(report?.affiliates);
  const cars = list(report?.cars);
  const recent = list(report?.recent);

  return [
    {
      name: `Klik per ${marketing}`,
      title,
      columns: [
        { header: marketing, width: 28 },
        { header: "Status", width: 12 },
        { header: "Klik", width: 10, type: "number" },
        { header: "Halaman dibuka", width: 16, type: "number" },
        { header: "Booking", width: 10, type: "number" },
        { header: "Konversi", width: 12 },
        { header: "Klik terakhir", width: 20 },
      ],
      rows: [
        ...affiliates.map((row) => [
          row.name,
          row.status === "active" ? "Aktif" : "Nonaktif",
          row.visitors ?? 0,
          row.page_views ?? 0,
          row.booking_count ?? 0,
          percent(row.conversion_rate),
          row.last_clicked_at ? dateTime(row.last_clicked_at) : "",
        ]),
        { bold: true, cells: ["Total", "", summary.visitors ?? 0, summary.page_views ?? 0, summary.booking_count ?? 0, percent(summary.conversion_rate), ""] },
      ],
    },
    {
      name: monthly ? "Klik per Bulan" : "Klik per Hari",
      title,
      columns: [{ header: monthly ? "Bulan" : "Tanggal", width: 18 }, { header: "Klik", width: 10, type: "number" }],
      rows: [
        ...points.map((point) => [pointLabel(point.key, monthly, true), point.visitors ?? 0]),
        { bold: true, cells: ["Total", points.reduce((sum, point) => sum + Number(point.visitors ?? 0), 0)] },
      ],
    },
    {
      name: "Mobil Diklik",
      title,
      columns: [
        { header: "Mobil", width: 28 },
        { header: "Status", width: 12 },
        { header: "Klik", width: 10, type: "number" },
        { header: "Buka form booking", width: 18, type: "number" },
      ],
      rows: cars.map((car) => [
        car.car_label || `Mobil #${car.car_id}`,
        car.deleted ? "Dihapus" : ((CAR_STATUS[car.listing_status] ?? ["Tayang"])[0]),
        car.visitors ?? 0,
        car.form_visitors ?? 0,
      ]),
    },
    {
      name: "Klik Terbaru",
      title,
      columns: [
        { header: "Waktu", width: 20 },
        { header: marketing, width: 24 },
        { header: "Halaman", width: 16 },
        { header: "Mobil", width: 26 },
      ],
      rows: recent.map((item) => [
        dateTime(item.clicked_at),
        item.affiliate_name || "",
        (PAGE_KIND[item.page_kind] ?? PAGE_KIND.other)[0],
        item.car_label || "",
      ]),
    },
  ];
}

/**
 * Satu file: Report Penjualan (Ringkasan ikut memuat angka klik), Report
 * Klik, lalu (bila ada) tab Booking Fee, Dibagikan, Pelunasan, dan Alur.
 * flowSheets: { summaryRows, sheets } dari sellerAffiliateFlowReport.js.
 */
export function marketingReportWorkbook(sales, clicks, { marketing = "Marketing", showroom = "", flowSheets = null } = {}) {
  const sheets = salesReportWorkbook(sales, { marketing, showroom });
  const [summary, ...rest] = sheets;
  return [
    { ...summary, title: [`Report ${marketing}`, summary.title[1]], rows: [...summary.rows, ...clickSummaryRows(clicks), ...(flowSheets?.summaryRows ?? [])] },
    ...rest,
    ...clickReportWorkbook(clicks, { marketing, showroom }),
    ...(flowSheets?.sheets ?? []),
  ];
}

/* ---------- Bantuan ---------- */

function list(value) {
  return Array.isArray(value) ? value : [];
}

/** 37.5 -> "37,5%"; belum ada klik -> "-". */
export function percent(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "-";
  }
  return `${Number(value).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
}

/** Batas atas sumbu: 1, 2, 4, 5, 10, 20, 40, 50, ... */
export function niceMax(value) {
  const target = Math.max(1, Math.ceil(Number(value) || 0));
  for (let scale = 1; ; scale *= 10) {
    const step = [1, 2, 4, 5, 10].map((base) => base * scale).find((candidate) => candidate >= target);
    if (step) {
      return step;
    }
  }
}

/**
 * "2026-12-05" -> "5 Des" (+ tahun, + nama hari); "2026-12" -> "Des 2026"
 * (short: "Des").
 */
export function pointLabel(key, monthly = false, withYear = false, withDay = false, short = false) {
  const match = String(key ?? "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!match) {
    return String(key ?? "");
  }
  const year = Number(match[1]);
  const month = MONTHS[Number(match[2]) - 1] ?? match[2];
  if (monthly || !match[3]) {
    return short ? month : `${month} ${year}`;
  }
  const day = Number(match[3]);
  const text = `${day} ${month}${withYear ? ` ${year}` : ""}`;
  if (!withDay) {
    return text;
  }
  const weekday = DAYS[new Date(year, Number(match[2]) - 1, day).getDay()];
  return `${weekday}, ${text}`;
}

/** "2026-12-28 10:05:00" -> "28 Des 2026, 10.05" */
export function dateTime(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!match) {
    return String(value ?? "");
  }
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}, ${match[4]}.${match[5]}`;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrafk.is-busy .slrafk-chart { opacity: 0.55; pointer-events: none; }
    .slrafk-chart { display: grid; gap: 0.5rem; min-width: 0; padding: 0.875rem 1rem 0.75rem; border: 1px solid var(--slrs-line, #e7dccd); border-radius: 1rem; background: #ffffff; transition: opacity 160ms ease; }
    .slrafk-chart:empty { display: none; }
    .slrafk-chart .slrafr-empty { padding: 1.25rem 0.5rem; }
    .slrafr-skel.is-chart { height: 13rem; }
    .slrafk-note { grid-column: 1 / -1; margin: 0; font-size: 0.75rem; color: var(--slrs-muted, #6f665e); }
    .slrafk-chart-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.25rem 1rem; min-width: 0; }
    .slrafk-chart-head p { margin: 0; }
    .slrafk-chart-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrafk-chart-title { font-size: 0.9375rem; font-weight: 700; color: var(--pb-text, #1c1917); }
    .slrafk-chart-sub, .slrafk-chart-peak { font-size: 0.75rem; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrafk-chart-peak { font-weight: 600; }

    /* Plot: sumbu kiri + batang; ruang atas untuk keterangan angka. */
    .slrafk-plot { position: relative; display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 0.375rem; height: 11.5rem; padding-top: 2.5rem; touch-action: pan-y; outline: none; border-radius: 0.5rem; }
    .slrafk-plot:focus-visible { box-shadow: 0 0 0 2px var(--pb-form-focus, #1e81b0); }
    .slrafk-y { position: relative; font-size: 0.6875rem; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrafk-y span { position: absolute; right: 0; transform: translateY(50%); line-height: 1; }
    .slrafk-area { position: relative; min-width: 0; }
    .slrafk-grid span { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed #e5e7eb; }
    .slrafk-grid span.is-base { border-top: 1px solid #d6d3d1; }
    .slrafk-bars { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--n, 1), minmax(0, 1fr)); }
    .slrafk-col { position: relative; display: flex; align-items: flex-end; justify-content: center; height: 100%; padding: 0 1px; border-radius: 0.25rem; }
    .slrafk-col.is-active { background: var(--slrs-tint, #eef6fa); }
    .slrafk-bar { display: block; width: 100%; max-width: 2.25rem; min-height: 3px; border-radius: 4px 4px 0 0; background: var(--slrs-c, #1e81b0); transition: background-color 120ms ease; }
    .slrafk-col.is-active .slrafk-bar { background: var(--slrs-c2, #0b5d7f); }
    .slrafk-tip { position: absolute; top: 0; z-index: 2; display: grid; gap: 0.0625rem; padding: 0.3125rem 0.625rem; border-radius: 0.5rem; background: #1c1917; color: #ffffff; font-size: 0.75rem; line-height: 1.3; white-space: nowrap; pointer-events: none; box-shadow: 0 8px 18px -10px rgba(15, 23, 42, 0.6); }
    .slrafk-tip[hidden] { display: none; }
    .slrafk-tip-when { color: rgba(255, 255, 255, 0.78); font-size: 0.6875rem; }
    .slrafk-x { position: relative; height: 1rem; margin-left: 2.375rem; font-size: 0.6875rem; color: var(--slrs-muted, #6f665e); }
    .slrafk-x span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
    .slrafk-x span.is-start { left: 0; transform: none; }
    .slrafk-x span.is-end { right: 0; transform: none; }
    .slrafk-x.is-grid { display: grid; grid-template-columns: repeat(var(--n, 1), minmax(0, 1fr)); }
    .slrafk-x.is-grid span { position: static; transform: none; text-align: center; overflow: hidden; }
    .slrafk-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }

    /* Tabel per Marketing: 4 angka */
    @container slrafr (min-width: 44rem) {
      .slrafk-trow { grid-template-columns: minmax(12rem, 2.4fr) repeat(4, minmax(4.5rem, 0.8fr)); }
    }

    /* Mobil paling banyak diklik */
    .slrafk-cars { display: grid; min-width: 0; margin: 0; padding: 0; list-style: none; }
    .slrafk-car { display: grid; grid-template-columns: 1.75rem minmax(0, 1fr) auto; gap: 0.75rem; align-items: center; padding: 0.75rem 0.25rem; border-bottom: 1px solid var(--slrs-line, #e7dccd); }
    .slrafk-car:last-child { border-bottom: 0; }
    .slrafk-rank { display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 999px; background: var(--slrs-soft, #faf4ed); font-size: 0.75rem; font-weight: 700; color: var(--slrs-ink, #0b4f6c); font-variant-numeric: tabular-nums; }
    .slrafk-car:first-child .slrafk-rank { background: var(--slrs-c, #1e81b0); color: #ffffff; }
    .slrafk-car-main { display: grid; gap: 0.375rem; min-width: 0; }
    .slrafk-car-sub { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrafk-car-sub .slrafr-share { flex: 1 1 auto; max-width: 14rem; }
    .slrafk-car-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.875rem; font-weight: 700; color: var(--pb-text, #1c1917); }
    .slrafk-car-numbers { display: grid; justify-items: end; gap: 0.0625rem; font-variant-numeric: tabular-nums; }
    .slrafk-car-visitors { font-size: 0.875rem; font-weight: 700; color: var(--pb-text, #1c1917); white-space: nowrap; }
    .slrafk-car-forms { font-size: 0.6875rem; font-weight: 600; color: #047857; white-space: nowrap; }
    .slrafk-car-forms.is-none { font-weight: 400; color: var(--slrs-muted, #6f665e); }

    /* Klik terbaru */
    .slrafk-hit-head { display: none; }
    .slrafk-hit { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.75rem; align-items: center; padding: 0.75rem 0.25rem; border-bottom: 1px solid var(--slrs-line, #e7dccd); }
    .slrafk-hit:last-child { border-bottom: 0; }
    .slrafk-hit-main { grid-column: 1; grid-row: 1; min-width: 0; }
    .slrafk-hit-title { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.875rem; font-weight: 700; color: var(--pb-text, #1c1917); }
    .slrafk-hit-meta { grid-column: 1; grid-row: 2; display: flex; flex-wrap: wrap; gap: 0 0.5rem; min-width: 0; font-size: 0.75rem; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrafk-hit-who { font-weight: 600; color: var(--pb-text, #1c1917); }
    .slrafk-hit-kind { grid-column: 2; grid-row: 1 / span 2; justify-self: end; }
    @container slrafr (min-width: 44rem) {
      .slrafk-hit-head, .slrafk-hit { grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr) minmax(9rem, 1fr) 8rem; padding: 0.625rem 0.75rem; }
      .slrafk-hit-head { display: grid; gap: 0.75rem; padding-top: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--slrs-line, #e7dccd); font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.02em; color: var(--slrs-muted, #6f665e); }
      .slrafk-hit-meta { display: contents; }
      .slrafk-hit-main, .slrafk-hit-meta > *, .slrafk-hit-kind { grid-column: auto; grid-row: auto; }
      .slrafk-hit-meta > * { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8125rem; }
      .slrafk-hit-kind { justify-self: start; }
    }
  `;
  document.head.append(style);
}
