import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";

/*
 * Grafik Dashboard showroom (KPI, tren booking/deal, nilai penjualan,
 * status transaksi, stok mobil). Semua angka dari endpoint statistik server:
 * GET /transactions/stats dan GET /seller/cars/stats.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// Palet tervalidasi (skill dataviz): seri 1 biru, seri 2 hijau-tosca.
const COLOR = {
  series1: "#257de0",
  series2: "#00b894",
  series3: "#f47230",
  series4: "#f2a600",
  grid: "#e5e7eb",
  axis: "#6b7280",
  good: "#0aac23",
  warning: "#fbb315",
  serious: "#f18a59",
  critical: "#dc3c3d",
};

const STYLE_ID = "slr-dash-analytics-style";

// Animasi masuk hanya diputar sekali saat data pertama kali tampil; render
// ulang berikutnya (mis. perubahan store) tampil diam.
let ANIMATE = false;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

export function SellerDashboardAnalytics({ transactionStats = null, carStats = null, state = "loading", onRetry = null, animate = false } = {}) {
  ensureStyle();
  ANIMATE = Boolean(animate) && !prefersReducedMotion();
  const section = document.createElement("section");
  section.id = "slr_dash_analytics_section";
  section.className = `slr-dash grid min-w-0 gap-4${ANIMATE ? " slr-anim" : ""}`;

  if (state === "loading") {
    section.append(skeleton());
    return section;
  }

  if (state === "error" || !transactionStats) {
    section.append(errorCard(onRetry));
    return section;
  }

  const monthly = Array.isArray(transactionStats.monthly) ? transactionStats.monthly : [];
  section.append(kpiRow(monthly, carStats));

  const trendRow = document.createElement("div");
  trendRow.className = "grid min-w-0 gap-4 xl:grid-cols-3";
  const trendCard = card({
    id: "slr_dash_trend_card",
    title: "Booking & deal",
    subtitle: "Jumlah booking masuk dan deal (lunas) per bulan",
    period: "6 bulan terakhir",
    className: "xl:col-span-2",
  });
  trendCard.body.append(legend([["Booking", COLOR.series1], ["Deal", COLOR.series2]]), responsiveChart((width) => groupedBarChart(monthly, width)));
  trendCard.body.append(dataTable(
    "Tabel booking dan deal per bulan",
    ["Bulan", "Booking", "Deal"],
    monthly.map((row) => [monthLong(row.month), String(row.bookings ?? 0), String(row.deals ?? 0)])
  ));

  const statusCard = card({
    id: "slr_dash_status_card",
    title: "Status transaksi",
    subtitle: `Semua transaksi (${number(transactionStats.total)})`,
  });
  statusCard.body.append(statusBreakdown(transactionStats.statuses ?? {}, transactionStats.total ?? 0));
  trendRow.append(trendCard.node, statusCard.node);

  const valueRow = document.createElement("div");
  valueRow.className = "grid min-w-0 gap-4 xl:grid-cols-3";
  const valueCard = card({
    id: "slr_dash_value_card",
    title: "Nilai penjualan",
    subtitle: "Total harga mobil yang deal per bulan",
    period: "6 bulan terakhir",
    className: "xl:col-span-2",
  });
  valueCard.body.append(responsiveChart((width) => areaChart(monthly, width)));
  valueCard.body.append(dataTable(
    "Tabel nilai penjualan per bulan",
    ["Bulan", "Nilai penjualan"],
    monthly.map((row) => [monthLong(row.month), formatCurrency(row.deal_value ?? 0)])
  ));

  const stockCard = card({
    id: "slr_dash_stock_card",
    title: "Stok mobil",
    subtitle: "Status listing dan merek terbanyak",
  });
  stockCard.body.append(stockBreakdown(carStats));
  valueRow.append(valueCard.node, stockCard.node);

  section.append(trendRow, valueRow);
  section.querySelectorAll(".slr-dash-card").forEach((node, index) => node.style.setProperty("--slr-delay", `${index * 70}ms`));
  return section;
}

/* ---------- KPI ---------- */

function kpiRow(monthly, carStats) {
  const current = monthly[monthly.length - 1] ?? {};
  const previous = monthly[monthly.length - 2] ?? null;
  const prevLabel = previous ? MONTHS[monthIndex(previous.month)] : "";
  const statuses = carStats?.statuses ?? null;
  const stockTotal = statuses ? Number(statuses.published ?? 0) + Number(statuses.reserved ?? 0) + Number(statuses.draft ?? 0) : null;

  const row = document.createElement("div");
  row.id = "slr_dash_kpi_section";
  row.className = "grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4";
  row.append(
    kpiTile({
      key: "value",
      icon: "money",
      label: "Nilai penjualan bulan ini",
      value: formatCurrency(current.deal_value ?? 0),
      compactValue: `Rp ${compactRupiah(current.deal_value ?? 0)}`,
      count: { to: Number(current.deal_value ?? 0), format: (v) => formatCurrency(v), compact: (v) => `Rp ${compactRupiah(v)}` },
      delta: previous ? deltaInfo(current.deal_value, previous.deal_value, prevLabel) : null,
    }),
    kpiTile({
      key: "deals",
      icon: "circleCheck",
      label: "Deal bulan ini",
      value: number(current.deals),
      count: { to: Number(current.deals ?? 0), format: (v) => number(v) },
      delta: previous ? deltaInfo(current.deals, previous.deals, prevLabel) : null,
    }),
    kpiTile({
      key: "bookings",
      icon: "transaction",
      label: "Booking bulan ini",
      value: number(current.bookings),
      count: { to: Number(current.bookings ?? 0), format: (v) => number(v) },
      delta: previous ? deltaInfo(current.bookings, previous.bookings, prevLabel) : null,
    }),
    kpiTile({
      key: "published",
      icon: "car",
      label: "Mobil tayang",
      value: statuses ? number(statuses.published) : "-",
      count: statuses ? { to: Number(statuses.published ?? 0), format: (v) => number(v) } : null,
      note: stockTotal === null ? "Data stok belum tersedia" : `dari ${number(stockTotal)} mobil di stok`,
    })
  );
  return row;
}

function kpiTile({ key, icon, label, value, compactValue = "", delta = null, note = "", count = null }) {
  const tile = document.createElement("section");
  tile.id = `slr_dash_kpi_${key}`;
  tile.className = "slr-dash-card grid min-w-0 content-start gap-2 p-4";

  const head = document.createElement("div");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  head.append(textNode("p", "min-w-0 text-xs font-semibold leading-5 text-gray-500", label));
  const badge = document.createElement("span");
  badge.className = "slr-dash-kpi-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg";
  badge.append(createIcon(icon, { className: "h-4 w-4" }));
  head.append(badge);

  const valueNode = document.createElement("p");
  valueNode.className = "min-w-0 truncate text-lg font-bold tracking-tight text-gray-950 sm:text-2xl";
  valueNode.title = value;
  if (compactValue && compactValue !== value) {
    valueNode.append(textNode("span", "sm:hidden", compactValue), textNode("span", "hidden sm:inline", value));
  } else {
    valueNode.textContent = value;
  }
  tile.append(head, valueNode);
  if (ANIMATE && count && count.to > 0) {
    countUp(valueNode, count);
  }

  if (delta) {
    const line = document.createElement("p");
    line.className = "flex min-w-0 flex-wrap items-center gap-1 text-[11px] leading-4 text-gray-500";
    if (delta.direction !== "flat") {
      const chip = document.createElement("span");
      chip.className = `inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold ${delta.direction === "up" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`;
      chip.textContent = `${delta.direction === "up" ? "▲" : "▼"} ${delta.text}`;
      line.append(chip);
    }
    line.append(document.createTextNode(delta.caption));
    tile.append(line);
  } else if (note) {
    tile.append(textNode("p", "text-[11px] leading-4 text-gray-500", note));
  }
  return tile;
}

function deltaInfo(currentValue, previousValue, prevLabel) {
  const current = Number(currentValue ?? 0);
  const previous = Number(previousValue ?? 0);
  if (previous === 0) {
    return current === 0
      ? { direction: "flat", text: "", caption: `Sama dengan ${prevLabel}` }
      : { direction: "flat", text: "", caption: `Belum ada di ${prevLabel}` };
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) {
    return { direction: "flat", text: "", caption: `Sama dengan ${prevLabel}` };
  }
  return { direction: change > 0 ? "up" : "down", text: `${Math.abs(change)}%`, caption: `vs ${prevLabel}` };
}

/* ---------- Grafik batang berkelompok (booking & deal) ---------- */

function groupedBarChart(monthly, width) {
  const height = 240;
  const pad = { top: 16, right: 8, bottom: 28, left: 32 };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const maxValue = Math.max(1, ...monthly.flatMap((row) => [Number(row.bookings ?? 0), Number(row.deals ?? 0)]));
  const ticks = niceTicks(maxValue);
  const top = ticks[ticks.length - 1];
  const y = (value) => pad.top + plotH - (value / top) * plotH;

  const wrap = chartWrap();
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Grafik booking dan deal per bulan" });
  drawGrid(svg, ticks, y, pad.left, width - pad.right, (value) => number(value));

  const step = plotW / Math.max(1, monthly.length);
  const barW = Math.max(4, Math.min(22, (step - 12) / 2));
  const hover = svgNode("rect", { y: pad.top, height: plotH, width: step, rx: 6, fill: "#f8fafc", opacity: 0 });
  svg.append(hover);

  monthly.forEach((row, index) => {
    const cx = pad.left + step * index + step / 2;
    [[Number(row.bookings ?? 0), COLOR.series1, -1], [Number(row.deals ?? 0), COLOR.series2, 1]].forEach(([value, color, side]) => {
      const x = side < 0 ? cx - barW - 1 : cx + 1;
      if (value > 0) {
        const bar = svgNode("path", { d: roundedTopBar(x, y(value), barW, y(0) - y(value)), fill: color, class: "slr-anim-bar" });
        bar.style.setProperty("--slr-delay", `${200 + index * 70 + (side > 0 ? 40 : 0)}ms`);
        svg.append(bar);
      }
    });
    svg.append(textSvg(cx, height - 8, MONTHS[monthIndex(row.month)], { anchor: "middle", fill: COLOR.axis, size: 11 }));

    const hit = svgNode("rect", { x: pad.left + step * index, y: pad.top, width: step, height: plotH, fill: "transparent" });
    hit.style.cursor = "default";
    const show = () => {
      hover.setAttribute("x", String(pad.left + step * index));
      hover.setAttribute("opacity", "1");
      showTooltip(wrap, cx, y(Math.max(Number(row.bookings ?? 0), Number(row.deals ?? 0))), monthLong(row.month), [
        ["Booking", number(row.bookings), COLOR.series1],
        ["Deal", number(row.deals), COLOR.series2],
      ]);
    };
    hit.addEventListener("pointerenter", show);
    hit.addEventListener("pointerdown", show);
    hit.addEventListener("pointerleave", () => {
      hover.setAttribute("opacity", "0");
      hideTooltip(wrap);
    });
    svg.append(hit);
  });

  wrap.append(svg);
  return wrap;
}

/* ---------- Grafik area (nilai penjualan) ---------- */

function areaChart(monthly, width) {
  const height = 220;
  const pad = { top: 16, right: 16, bottom: 28, left: 56 };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const values = monthly.map((row) => Number(row.deal_value ?? 0));
  const ticks = niceTicks(Math.max(1, ...values));
  const top = ticks[ticks.length - 1];
  const y = (value) => pad.top + plotH - (value / top) * plotH;
  const x = (index) => pad.left + (monthly.length <= 1 ? plotW / 2 : (plotW / (monthly.length - 1)) * index);

  const wrap = chartWrap();
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Grafik nilai penjualan per bulan" });
  drawGrid(svg, ticks, y, pad.left, width - pad.right, compactRupiah);

  const defs = svgNode("defs", {});
  const gradient = svgNode("linearGradient", { id: "slrDashAreaFill", x1: 0, y1: 0, x2: 0, y2: 1 });
  gradient.append(
    svgNode("stop", { offset: "0%", "stop-color": COLOR.series1, "stop-opacity": 0.22 }),
    svgNode("stop", { offset: "100%", "stop-color": COLOR.series1, "stop-opacity": 0 })
  );
  defs.append(gradient);
  svg.append(defs);

  if (values.length) {
    const points = values.map((value, index) => [x(index), y(value)]);
    const line = points.map(([px, py], index) => `${index ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
    const area = `${line} L${points[points.length - 1][0].toFixed(1)},${y(0)} L${points[0][0].toFixed(1)},${y(0)} Z`;
    svg.append(
      svgNode("path", { d: area, fill: "url(#slrDashAreaFill)", class: "slr-anim-area" }),
      svgNode("path", { d: line, fill: "none", stroke: COLOR.series1, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, class: "slr-anim-line" })
    );
  }

  const crosshair = svgNode("line", { y1: pad.top, y2: pad.top + plotH, stroke: "#9ca3af", "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 });
  svg.append(crosshair);

  const step = monthly.length <= 1 ? plotW : plotW / (monthly.length - 1);
  monthly.forEach((row, index) => {
    const px = x(index);
    const py = y(values[index]);
    svg.append(textSvg(px, height - 8, MONTHS[monthIndex(row.month)], { anchor: "middle", fill: COLOR.axis, size: 11 }));
    const marker = svgNode("circle", { cx: px, cy: py, r: 4, fill: "#ffffff", stroke: COLOR.series1, "stroke-width": 2, class: "slr-anim-dot" });
    marker.style.setProperty("--slr-delay", `${300 + (900 / Math.max(1, monthly.length)) * index}ms`);
    svg.append(marker);

    const hit = svgNode("rect", { x: px - step / 2, y: pad.top, width: step, height: plotH, fill: "transparent" });
    const show = () => {
      crosshair.setAttribute("x1", String(px));
      crosshair.setAttribute("x2", String(px));
      crosshair.setAttribute("opacity", "1");
      marker.setAttribute("r", "5");
      showTooltip(wrap, px, py, monthLong(row.month), [
        ["Nilai", formatCurrency(values[index]), COLOR.series1],
        ["Deal", `${number(row.deals)} mobil`, null],
      ]);
    };
    hit.addEventListener("pointerenter", show);
    hit.addEventListener("pointerdown", show);
    hit.addEventListener("pointerleave", () => {
      crosshair.setAttribute("opacity", "0");
      marker.setAttribute("r", "4");
      hideTooltip(wrap);
    });
    svg.append(hit);
  });

  wrap.append(svg);
  return wrap;
}

/* ---------- Status transaksi ---------- */

function statusBreakdown(statuses, total) {
  const items = [
    { key: "deal", label: "Lunas (deal)", icon: "circleCheck", color: COLOR.good },
    { key: "waiting", label: "Menunggu pembayaran", icon: "clock", color: COLOR.warning },
    { key: "cancelled", label: "Batal / kedaluwarsa", icon: "circleXmark", color: COLOR.critical },
    { key: "returned", label: "Diretur", icon: "history", color: COLOR.serious },
  ];
  const sum = Math.max(0, Number(total ?? 0));
  const wrap = document.createElement("div");
  wrap.className = "grid gap-4";

  if (sum === 0) {
    wrap.append(emptyNote("Belum ada transaksi."));
    return wrap;
  }

  // Satu batang tersegmentasi sebagai ringkasan komposisi.
  const bar = document.createElement("div");
  bar.className = "flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-gray-100";
  bar.setAttribute("aria-hidden", "true");
  items.forEach((item) => {
    const value = Number(statuses[item.key] ?? 0);
    if (value > 0) {
      const seg = document.createElement("span");
      seg.className = "slr-anim-x h-full";
      seg.style.width = `${(value / sum) * 100}%`;
      seg.style.background = item.color;
      seg.title = `${item.label}: ${number(value)}`;
      bar.append(seg);
    }
  });
  wrap.append(bar);

  const list = document.createElement("ul");
  list.className = "grid gap-3";
  items.forEach((item) => {
    const value = Number(statuses[item.key] ?? 0);
    const percent = Math.round((value / sum) * 100);
    const li = document.createElement("li");
    li.id = `slr_dash_status_${item.key}`;
    li.className = "grid gap-1.5";
    const head = document.createElement("div");
    head.className = "flex items-center justify-between gap-2 text-xs";
    const label = document.createElement("span");
    label.className = "flex min-w-0 items-center gap-2 font-semibold text-gray-700";
    const icon = createIcon(item.icon, { className: "h-3.5 w-3.5 shrink-0" });
    icon.style.color = item.color;
    label.append(icon, document.createTextNode(item.label));
    const count = textNode("span", "shrink-0 tabular-nums text-gray-500", `${number(value)} · ${percent}%`);
    head.append(label, count);
    const track = document.createElement("div");
    track.className = "h-1.5 w-full overflow-hidden rounded-full bg-gray-100";
    const fill = document.createElement("span");
    fill.className = "slr-anim-x block h-full rounded-full";
    fill.style.width = `${percent}%`;
    fill.style.background = item.color;
    track.append(fill);
    li.append(head, track);
    list.append(li);
  });
  wrap.append(list);
  return wrap;
}

/* ---------- Stok mobil ---------- */

function stockBreakdown(carStats) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-5";
  if (!carStats) {
    wrap.append(emptyNote("Data stok belum bisa dimuat."));
    return wrap;
  }

  const statuses = carStats.statuses ?? {};
  const items = [
    { key: "published", label: "Tayang", color: COLOR.series1 },
    { key: "reserved", label: "Terkunci DP", color: COLOR.series3 },
    { key: "draft", label: "Draft", color: COLOR.series4 },
    { key: "sold", label: "Terjual", color: COLOR.series2 },
  ];
  const sum = items.reduce((total, item) => total + Number(statuses[item.key] ?? 0), 0);

  if (sum === 0) {
    wrap.append(emptyNote("Belum ada mobil."));
  } else {
    const bar = document.createElement("div");
    bar.className = "flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-gray-100";
    bar.setAttribute("aria-hidden", "true");
    items.forEach((item) => {
      const value = Number(statuses[item.key] ?? 0);
      if (value > 0) {
        const seg = document.createElement("span");
        seg.className = "slr-anim-x h-full";
        seg.style.width = `${(value / sum) * 100}%`;
        seg.style.background = item.color;
        seg.title = `${item.label}: ${number(value)}`;
        bar.append(seg);
      }
    });

    const grid = document.createElement("dl");
    grid.className = "grid grid-cols-2 gap-x-4 gap-y-2";
    items.forEach((item) => {
      const cell = document.createElement("div");
      cell.id = `slr_dash_stock_${item.key}`;
      cell.className = "flex items-center justify-between gap-2 text-xs";
      const term = document.createElement("dt");
      term.className = "flex min-w-0 items-center gap-2 text-gray-600";
      const dot = document.createElement("span");
      dot.className = "h-2.5 w-2.5 shrink-0 rounded-sm";
      dot.style.background = item.color;
      term.append(dot, document.createTextNode(item.label));
      cell.append(term, textNode("dd", "font-semibold tabular-nums text-gray-900", number(statuses[item.key])));
      grid.append(cell);
    });
    wrap.append(bar, grid);
  }

  const brands = Array.isArray(carStats.top_brands) ? carStats.top_brands : [];
  const brandBlock = document.createElement("div");
  brandBlock.className = "grid gap-3 border-t border-gray-100 pt-4";
  brandBlock.append(textNode("p", "text-xs font-semibold text-gray-700", "Merek terbanyak di stok"));
  if (!brands.length) {
    brandBlock.append(emptyNote("Belum ada stok aktif."));
  } else {
    const max = Math.max(1, ...brands.map((brand) => Number(brand.total ?? 0)));
    const list = document.createElement("ul");
    list.className = "grid gap-2";
    brands.forEach((brand) => {
      const li = document.createElement("li");
      li.className = "slr-dash-brand-row grid items-center gap-2 text-xs";
      const name = textNode("span", "truncate text-gray-600", brand.brand);
      name.title = brand.brand;
      const track = document.createElement("span");
      track.className = "h-2 overflow-hidden rounded-r";
      const fill = document.createElement("span");
      fill.className = "slr-anim-x block h-full rounded-r";
      fill.style.width = `${(Number(brand.total ?? 0) / max) * 100}%`;
      fill.style.background = COLOR.series1;
      track.append(fill);
      li.append(name, track, textNode("span", "text-right font-semibold tabular-nums text-gray-900", number(brand.total)));
      list.append(li);
    });
    brandBlock.append(list);
  }
  wrap.append(brandBlock);
  return wrap;
}

/* ---------- Bagian umum ---------- */

function card({ id, title, subtitle = "", className = "", period = "" }) {
  const node = document.createElement("section");
  node.id = id;
  node.className = `slr-dash-card grid min-w-0 content-start gap-4 p-4 sm:p-5 ${className}`;
  const head = document.createElement("header");
  head.className = "grid gap-0.5";
  const titleRow = document.createElement("div");
  titleRow.className = "flex min-w-0 items-start justify-between gap-2";
  titleRow.append(textNode("h2", "text-sm font-bold text-gray-950", title));
  if (period) {
    titleRow.append(textNode("span", "shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600", period));
  }
  head.append(titleRow);
  if (subtitle) {
    head.append(textNode("p", "text-xs text-gray-500", subtitle));
  }
  const body = document.createElement("div");
  body.className = "grid min-w-0 gap-3";
  node.append(head, body);
  return { node, body };
}

function legend(entries) {
  const list = document.createElement("ul");
  list.className = "flex flex-wrap items-center gap-4 text-xs text-gray-600";
  entries.forEach(([label, color]) => {
    const li = document.createElement("li");
    li.className = "flex items-center gap-1.5";
    const swatch = document.createElement("span");
    swatch.className = "h-2.5 w-2.5 rounded-sm";
    swatch.style.background = color;
    li.append(swatch, document.createTextNode(label));
    list.append(li);
  });
  return list;
}

/** Menggambar ulang grafik mengikuti lebar kartu (desktop & HP). */
function responsiveChart(draw) {
  const host = document.createElement("div");
  host.className = "min-w-0 w-full";
  let lastWidth = 0;
  const animatedHost = ANIMATE;
  const bornAt = Date.now();
  const paint = (width) => {
    const rounded = Math.max(240, Math.floor(width));
    if (rounded === lastWidth) {
      return;
    }
    lastWidth = rounded;
    const previous = ANIMATE;
    ANIMATE = animatedHost && Date.now() - bornAt < 1000;
    host.classList.toggle("slr-anim-static", !ANIMATE);
    host.replaceChildren(draw(rounded));
    ANIMATE = previous;
  };
  host.append(draw(560));

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width ?? 0;
      if (!host.isConnected) {
        observer.disconnect();
        return;
      }
      if (width > 0) {
        paint(width);
      }
    });
    observer.observe(host);
  }
  return host;
}

function chartWrap() {
  const wrap = document.createElement("div");
  wrap.className = "relative w-full select-none";
  const tooltip = document.createElement("div");
  tooltip.className = "slr-dash-tooltip pointer-events-none absolute z-10 hidden min-w-[8.5rem] rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg";
  tooltip.setAttribute("role", "status");
  wrap.append(tooltip);
  return wrap;
}

function showTooltip(wrap, x, y, title, rows) {
  const tooltip = wrap.querySelector(".slr-dash-tooltip");
  if (!tooltip) {
    return;
  }
  tooltip.replaceChildren(textNode("p", "mb-1 font-semibold text-gray-900", title));
  rows.forEach(([label, value, color]) => {
    const line = document.createElement("p");
    line.className = "flex items-center justify-between gap-3 text-gray-600";
    const name = document.createElement("span");
    name.className = "flex items-center gap-1.5";
    if (color) {
      const dot = document.createElement("span");
      dot.className = "h-2 w-2 rounded-sm";
      dot.style.background = color;
      name.append(dot);
    }
    name.append(document.createTextNode(label));
    line.append(name, textNode("span", "font-semibold tabular-nums text-gray-900", value));
    tooltip.append(line);
  });
  tooltip.classList.remove("hidden");
  const width = wrap.clientWidth || 0;
  const tipWidth = tooltip.offsetWidth || 140;
  const left = Math.min(Math.max(0, x - tipWidth / 2), Math.max(0, width - tipWidth));
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${Math.max(0, y - (tooltip.offsetHeight || 60) - 10)}px`;
}

function hideTooltip(wrap) {
  wrap.querySelector(".slr-dash-tooltip")?.classList.add("hidden");
}

function drawGrid(svg, ticks, y, x1, x2, format) {
  ticks.forEach((tick) => {
    const ty = y(tick);
    svg.append(
      svgNode("line", { x1, x2, y1: ty, y2: ty, stroke: COLOR.grid, "stroke-width": 1, "stroke-dasharray": tick === 0 ? "" : "2 4" }),
      textSvg(x1 - 6, ty + 4, format(tick), { anchor: "end", fill: COLOR.axis, size: 10 })
    );
  });
}

function dataTable(caption, headers, rows) {
  const table = document.createElement("table");
  table.className = "sr-only";
  const cap = document.createElement("caption");
  cap.textContent = caption;
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  headers.forEach((header) => headRow.append(textNode("th", "", header)));
  thead.append(headRow);
  const tbody = document.createElement("tbody");
  rows.forEach((cells) => {
    const tr = document.createElement("tr");
    cells.forEach((cell) => tr.append(textNode("td", "", cell)));
    tbody.append(tr);
  });
  table.append(cap, thead, tbody);
  return table;
}

function skeleton() {
  const wrap = document.createElement("div");
  wrap.id = "slr_dash_loading";
  wrap.className = "grid gap-4";
  wrap.setAttribute("aria-busy", "true");
  const kpi = document.createElement("div");
  kpi.className = "grid grid-cols-2 gap-3 xl:grid-cols-4";
  for (let i = 0; i < 4; i += 1) {
    kpi.append(block("h-[6.5rem]"));
  }
  const charts = document.createElement("div");
  charts.className = "grid gap-4 xl:grid-cols-3";
  charts.append(block("h-72 xl:col-span-2"), block("h-72"));
  wrap.append(kpi, charts);
  return wrap;
}

function block(size) {
  const node = document.createElement("div");
  node.className = `slr-dash-card animate-pulse bg-gray-50 ${size}`;
  return node;
}

function errorCard(onRetry) {
  const node = document.createElement("section");
  node.id = "slr_dash_error";
  node.className = "slr-dash-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-gray-600";
  const message = document.createElement("p");
  message.className = "flex items-center gap-2";
  const icon = createIcon("triangleWarning", { className: "h-4 w-4 shrink-0" });
  icon.style.color = COLOR.critical;
  message.append(icon, document.createTextNode("Statistik dashboard belum bisa dimuat."));
  node.append(message);
  if (typeof onRetry === "function") {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "slr_dash_retry_button";
    button.className = "rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50";
    button.textContent = "Coba lagi";
    button.addEventListener("click", onRetry);
    node.append(button);
  }
  return node;
}

function emptyNote(text) {
  return textNode("p", "rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-500", text);
}

/* ---------- Utilitas ---------- */

/** Angka KPI naik dari 0 ke nilai akhir (sekali, saat data pertama tampil). */
function countUp(node, { to, format, compact = null }) {
  const full = node.querySelector(".hidden") ?? null;
  const short = full ? node.querySelector(".sm\\:hidden") : null;
  const paint = (value) => {
    if (full && short) {
      full.textContent = format(value);
      short.textContent = compact ? compact(value) : format(value);
    } else {
      node.textContent = format(value);
    }
  };
  const duration = 1100;
  const start = performance.now() + 150;
  paint(0);
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - (1 - t) ** 3;
    paint(t >= 1 ? to : Math.round(to * eased));
    if (t < 1) {
      requestAnimationFrame(step);
    }
  };
  requestAnimationFrame(step);
}

function niceTicks(max, count = 4) {
  if (max <= count) {
    return Array.from({ length: Math.max(1, Math.ceil(max)) + 1 }, (_, index) => index);
  }
  const raw = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normalized = raw / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10) * magnitude;
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let index = 0; index * step <= top + step / 1000; index += 1) {
    ticks.push(index * step);
  }
  return ticks;
}

function roundedTopBar(x, y, width, height) {
  const r = Math.min(4, width / 2, height);
  const bottom = y + height;
  return `M${x},${bottom} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + width - r},${y} Q${x + width},${y} ${x + width},${y + r} L${x + width},${bottom} Z`;
}

function compactRupiah(value) {
  const amount = Number(value ?? 0);
  const fmt = (num) => num.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  if (amount >= 1e9) return `${fmt(amount / 1e9)} M`;
  if (amount >= 1e6) return `${fmt(amount / 1e6)} jt`;
  if (amount >= 1e3) return `${fmt(amount / 1e3)} rb`;
  return fmt(amount);
}

function monthIndex(key) {
  const month = Number(String(key ?? "").slice(5, 7));
  return Number.isFinite(month) && month >= 1 ? month - 1 : 0;
}

function monthLong(key) {
  return `${MONTHS_LONG[monthIndex(key)]} ${String(key ?? "").slice(0, 4)}`;
}

function number(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

function svgNode(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      node.setAttribute(key, String(value));
    }
  });
  return node;
}

function textSvg(x, y, text, { anchor = "start", fill = "#374151", size = 11 } = {}) {
  const node = svgNode("text", { x, y, "text-anchor": anchor, fill, "font-size": size });
  node.textContent = text;
  return node;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slr-dash-card { border: 1px solid #e5e7eb; border-radius: 1rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); }
    .slr-dash-kpi-icon { color: var(--slr-header-start, #1e81b0); background: color-mix(in srgb, var(--slr-header-start, #1e81b0) 12%, white); }
    .slr-dash .gap-\\[2px\\] { gap: 2px; }
    .slr-dash .gap-x-4 { column-gap: 1rem; }
    .slr-dash .gap-y-2 { row-gap: 0.5rem; }
    .slr-dash .tabular-nums { font-variant-numeric: tabular-nums; }
    .slr-dash .rounded-sm { border-radius: 0.125rem; }
    .slr-dash .rounded-r { border-top-right-radius: 0.25rem; border-bottom-right-radius: 0.25rem; }
    .slr-dash .px-1\\.5 { padding-left: 0.375rem; padding-right: 0.375rem; }
    .slr-dash .min-w-\\[8\\.5rem\\] { min-width: 8.5rem; }
    .slr-dash .h-\\[6\\.5rem\\] { height: 6.5rem; }
    .slr-dash-hero { display: grid; gap: 1rem; }
    @media (min-width: 1024px) {
      .slr-dash-hero { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
      .slr-dash-hero-actions { display: flex; align-items: center; }
      .slr-dash-hero-note { grid-column: 1 / -1; }
    }
    .slr-dash-brand-row { grid-template-columns: minmax(0, 6.5rem) minmax(0, 1fr) 2rem; }
    @keyframes slrFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes slrGrowY { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes slrGrowX { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes slrDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes slrFade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slrPop { 0% { opacity: 0; transform: scale(0); } 70% { opacity: 1; transform: scale(1.3); } 100% { opacity: 1; transform: scale(1); } }
    .slr-dash-card { transition: box-shadow 200ms ease, transform 200ms ease, border-color 200ms ease; }
    .slr-dash #slr_dash_kpi_section > .slr-dash-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08); border-color: color-mix(in srgb, var(--slr-header-start, #1e81b0) 30%, #e5e7eb); }
    .slr-dash-kpi-icon { transition: transform 200ms ease; }
    .slr-dash #slr_dash_kpi_section > .slr-dash-card:hover .slr-dash-kpi-icon { transform: scale(1.08) rotate(-4deg); }
    .slr-anim .slr-dash-card, .slr-anim-intro > .slr-dash-card, .slr-anim-intro > * > .slr-dash-card { animation: slrFadeUp 560ms cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: var(--slr-delay, 0ms); }
    .slr-anim .slr-anim-bar { transform-box: fill-box; transform-origin: bottom; animation: slrGrowY 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--slr-delay, 200ms); }
    .slr-anim .slr-anim-line { stroke-dasharray: 1; animation: slrDraw 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms both; }
    .slr-anim .slr-anim-area { animation: slrFade 900ms ease 700ms both; }
    .slr-anim .slr-anim-dot { transform-box: fill-box; transform-origin: center; animation: slrPop 420ms ease both; animation-delay: var(--slr-delay, 300ms); }
    .slr-anim .slr-anim-x { transform-origin: left; animation: slrGrowX 900ms cubic-bezier(0.2, 0.8, 0.2, 1) 350ms both; }
    .slr-anim .slr-anim-static * { animation: none !important; }
    .slr-dash-tooltip { transition: opacity 120ms ease; }
    @media (prefers-reduced-motion: reduce) {
      .slr-anim *, .slr-anim-intro * { animation: none !important; transition: none !important; }
    }
    .slr-dash svg text { font-family: inherit; font-variant-numeric: tabular-nums; }
  `;
  document.head.append(style);
}
