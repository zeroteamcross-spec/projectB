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

/**
 * marketingWord: () => Node nama Marketing pilihan showroom (Master Menu).
 * onOpenSalesReport: kartu hijau "Penjualan Marketing bulan ini" bisa diklik
 * ke Report Penjualan Marketing (hanya pemilik showroom).
 */
export function SellerDashboardAnalytics({ transactionStats = null, carStats = null, state = "loading", onRetry = null, animate = false, marketingWord = null, onOpenSalesReport = null, hideKpis = false } = {}) {
  ensureStyle();
  ANIMATE = Boolean(animate) && !prefersReducedMotion();
  const section = document.createElement("section");
  section.id = "slr_dash_analytics_section";
  section.className = `slr-dash grid min-w-0 gap-5${ANIMATE ? " slr-anim" : ""}`;

  if (state === "loading") {
    section.append(skeleton({ kpis: !hideKpis }));
    return section;
  }

  if (state === "error" || !transactionStats) {
    section.append(errorCard(onRetry));
    return section;
  }

  const monthly = Array.isArray(transactionStats.monthly) ? transactionStats.monthly : [];
  const statuses = transactionStats.statuses ?? {};
  const total = Number(transactionStats.total ?? 0);

  // Kartu angka di atas, grafik di bawahnya. Pemilik showroom memakai kartu
  // Ringkasan Marketing (SellerMarketingKpis) di atas bagian ini.
  if (!hideKpis) {
    section.append(kpiRow(monthly, carStats, { marketingWord, onOpenSalesReport }));
  }
  section.append(
    chartSlider([
      {
        key: "trend",
        tab: "Booking",
        title: "Booking & deal",
        subtitle: "Jumlah booking masuk dan deal (lunas) per bulan",
        period: "6 bulan terakhir",
        build: () => [
          legend([["Booking", COLOR.series1], ["Deal", COLOR.series2]]),
          responsiveChart((width) => groupedBarChart(monthly, width)),
          dataTable("Tabel booking dan deal per bulan", ["Bulan", "Booking", "Deal"],
            monthly.map((row) => [monthLong(row.month), String(row.bookings ?? 0), String(row.deals ?? 0)])),
        ],
      },
      {
        key: "status",
        tab: "Status",
        title: "Status transaksi",
        subtitle: `Komposisi semua transaksi (${number(total)})`,
        period: "Semua waktu",
        build: () => [statusSlide(statuses, total)],
      },
      {
        key: "value",
        tab: "Penjualan",
        title: "Nilai penjualan",
        subtitle: "Total harga mobil yang deal per bulan",
        period: "6 bulan terakhir",
        build: () => [
          responsiveChart((width) => areaChart(monthly, width)),
          dataTable("Tabel nilai penjualan per bulan", ["Bulan", "Nilai penjualan"],
            monthly.map((row) => [monthLong(row.month), formatCurrency(row.deal_value ?? 0)])),
        ],
      },
      {
        key: "stock",
        tab: "Stok",
        title: "Stok mobil",
        subtitle: "Status listing dan merek terbanyak di stok",
        period: "Saat ini",
        build: () => [stockBreakdown(carStats, { wide: true })],
      },
    ])
  );
  section.querySelectorAll(".slr-dash-card").forEach((node, index) => node.style.setProperty("--slr-delay", `${index * 80}ms`));
  return section;
}

/* ---------- Slider grafik (berganti tiap 3 detik) ---------- */

const SLIDE_INTERVAL = 3000;

function chartSlider(slides) {
  const root = document.createElement("section");
  root.id = "slr_dash_slider";
  root.className = "slr-dash-card slr-slider grid min-w-0 gap-4 p-4 sm:p-5";
  root.setAttribute("aria-roledescription", "carousel");
  root.setAttribute("aria-label", "Grafik dashboard showroom");
  root.tabIndex = -1;

  const header = document.createElement("div");
  header.className = "flex min-w-0 items-start justify-between gap-3";
  const titleBox = document.createElement("div");
  titleBox.className = "slr-slider-title grid min-w-0 gap-0.5";
  const title = textNode("h2", "truncate text-base font-bold text-gray-950", "");
  title.id = "slr_dash_slider_title";
  const subtitle = textNode("p", "text-xs text-gray-500", "");
  titleBox.append(title, subtitle);

  const controls = document.createElement("div");
  controls.className = "flex shrink-0 items-center gap-2";
  const period = textNode("span", "hidden rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600 sm:inline", "");
  const prev = sliderButton("slr_dash_slider_prev", "Grafik sebelumnya", true);
  const next = sliderButton("slr_dash_slider_next", "Grafik berikutnya", false);
  controls.append(period, prev, next);
  header.append(titleBox, controls);

  const viewport = document.createElement("div");
  viewport.className = "slr-slider-viewport";
  const slideNodes = slides.map((slide, index) => {
    const node = document.createElement("div");
    node.id = `slr_dash_slide_${slide.key}`;
    node.className = "slr-slide grid min-w-0 gap-3";
    node.setAttribute("role", "group");
    node.setAttribute("aria-roledescription", "slide");
    node.setAttribute("aria-label", `${index + 1} dari ${slides.length}: ${slide.title}`);
    node.append(...slide.build());
    viewport.append(node);
    return node;
  });

  const tabsBox = document.createElement("div");
  tabsBox.className = "slr-slider-tabs";
  tabsBox.setAttribute("role", "tablist");
  const tabs = slides.map((slide, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `slr_dash_slider_tab_${slide.key}`;
    tab.className = "slr-slider-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", slideNodes[index].id);
    const track = document.createElement("span");
    track.className = "slr-slider-track";
    const fill = document.createElement("span");
    fill.className = "slr-slider-fill";
    track.append(fill);
    tab.append(track, textNode("span", "truncate", slide.tab));
    tab.addEventListener("click", () => show(index));
    tabsBox.append(tab);
    return tab;
  });

  root.append(header, viewport, tabsBox);

  const reduce = prefersReducedMotion();
  let active = -1;
  let timer = null;
  let startedAt = 0;
  let remaining = SLIDE_INTERVAL;
  let paused = false;

  const schedule = (ms) => {
    clearTimeout(timer);
    startedAt = Date.now();
    remaining = ms;
    timer = setTimeout(() => {
      if (!root.isConnected) {
        clearTimeout(timer);
        return;
      }
      show(active + 1);
    }, ms);
  };

  function show(index) {
    const target = (index + slides.length) % slides.length;
    slideNodes.forEach((node, i) => {
      const on = i === target;
      node.classList.toggle("is-active", on);
      node.setAttribute("aria-hidden", String(!on));
      node.inert = !on;
      node.classList.remove("slr-play");
      if (on && !reduce) {
        void node.offsetWidth;
        node.classList.add("slr-play");
      }
    });
    tabs.forEach((tab, i) => {
      const on = i === target;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      const fill = tab.querySelector(".slr-slider-fill");
      fill.style.animation = "none";
      void fill.offsetWidth;
      fill.style.animation = "";
    });
    const slide = slides[target];
    titleBox.classList.remove("is-changing");
    void titleBox.offsetWidth;
    titleBox.classList.add("is-changing");
    title.textContent = slide.title;
    subtitle.textContent = slide.subtitle;
    period.textContent = slide.period;
    active = target;
    if (paused) {
      remaining = SLIDE_INTERVAL;
    } else {
      schedule(SLIDE_INTERVAL);
    }
  }

  const pause = () => {
    if (paused) return;
    paused = true;
    clearTimeout(timer);
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
    root.classList.add("is-paused");
  };
  const resume = () => {
    if (!paused) return;
    paused = false;
    root.classList.remove("is-paused");
    schedule(Math.max(400, remaining));
  };

  root.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") pause(); });
  root.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") resume(); });
  root.addEventListener("focusin", pause);
  root.addEventListener("focusout", (event) => { if (!root.contains(event.relatedTarget)) resume(); });
  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(active + 1);
    if (event.key === "ArrowLeft") show(active - 1);
  });
  prev.addEventListener("click", () => show(active - 1));
  next.addEventListener("click", () => show(active + 1));

  let swipeX = null;
  viewport.addEventListener("pointerdown", (event) => { swipeX = event.clientX; });
  viewport.addEventListener("pointerup", (event) => {
    if (swipeX === null) return;
    const dx = event.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 45) show(active + (dx < 0 ? 1 : -1));
  });

  show(0);
  return root;
}

function sliderButton(id, label, back) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = "slr-slider-btn";
  button.setAttribute("aria-label", label);
  const icon = createIcon("chevronRight", { className: "h-4 w-4" });
  if (back) icon.style.transform = "rotate(180deg)";
  button.append(icon);
  return button;
}

/* ---------- Slide status: donat + rincian ---------- */

function statusSlide(statuses, total) {
  const wrap = document.createElement("div");
  wrap.className = "slr-slide-split";
  const items = [
    { key: "deal", color: COLOR.good },
    { key: "booked", color: COLOR.series1 },
    { key: "waiting", color: COLOR.warning },
    { key: "cancelled", color: COLOR.critical },
    { key: "returned", color: COLOR.serious },
  ];
  const sum = Math.max(0, Number(total ?? 0));
  const size = 176;
  const radius = 68;
  const svg = svgNode("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, role: "img", "aria-label": "Diagram donat status transaksi" });
  const group = svgNode("g", { class: "slr-anim-donut" });
  group.append(svgNode("circle", { cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: "#f3f4f6", "stroke-width": 18 }));
  let offset = 0;
  const visible = items.filter((item) => Number(statuses[item.key] ?? 0) > 0);
  const gap = visible.length > 1 ? 1.2 : 0;
  visible.forEach((item) => {
    const pct = (Number(statuses[item.key]) / Math.max(1, sum)) * 100;
    const length = Math.max(0.1, pct - gap);
    group.append(svgNode("circle", {
      cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: item.color, "stroke-width": 18,
      pathLength: 100, "stroke-dasharray": `${length} ${100 - length}`, "stroke-dashoffset": -offset,
      transform: `rotate(-90 ${size / 2} ${size / 2})`,
    }));
    offset += pct;
  });
  svg.append(group);
  const center = document.createElement("div");
  center.className = "slr-donut-center";
  center.append(textNode("p", "text-2xl font-bold tabular-nums text-gray-950", number(sum)), textNode("p", "text-[11px] text-gray-500", "transaksi"));
  const donut = document.createElement("div");
  donut.className = "slr-donut";
  donut.append(svg, center);

  wrap.append(donut, statusBreakdown(statuses, total));
  return wrap;
}

/* ---------- KPI ---------- */

function kpiRow(monthly, carStats, { marketingWord = null, onOpenSalesReport = null } = {}) {
  const current = monthly[monthly.length - 1] ?? {};
  const previous = monthly[monthly.length - 2] ?? null;
  const prevLabel = previous ? MONTHS[monthIndex(previous.month)] : "";
  const statuses = carStats?.statuses ?? null;
  const stockTotal = statuses ? Number(statuses.published ?? 0) + Number(statuses.reserved ?? 0) + Number(statuses.draft ?? 0) : null;

  const row = document.createElement("div");
  row.id = "slr_dash_kpi_section";
  row.className = "grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4";
  row.append(
    // Hijau: penjualan (pelunasan) dari link Marketing bulan ini.
    kpiTile({
      key: "value",
      icon: "money",
      label: salesLabel(marketingWord),
      value: formatCurrency(current.affiliate_deal_value ?? 0),
      compactValue: `Rp ${compactRupiah(current.affiliate_deal_value ?? 0)}`,
      count: { to: Number(current.affiliate_deal_value ?? 0), format: (v) => formatCurrency(v), compact: (v) => `Rp ${compactRupiah(v)}` },
      delta: previous ? deltaInfo(current.affiliate_deal_value, previous.affiliate_deal_value, prevLabel) : null,
      onClick: onOpenSalesReport,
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

/* ---------- Ringkasan Marketing (tugas 086) ---------- */

export const MARKETING_SUMMARY_PERIODS = Object.freeze([
  ["this_month", "Bulan ini"],
  ["last_month", "Bulan lalu"],
  ["last_30_days", "30 hari"],
  ["this_year", "Tahun ini"],
  ["all", "Semua"],
]);

/**
 * 6 kartu Dashboard pemilik showroom, semuanya dari link Marketing kecuali
 * Listing: hijau Listing, biru Leads (klik), orange Booking, ungu Pelunasan,
 * kuning emas Total Komisi, merah muda Total Visit. Periode bawaan 1 bulan
 * (Bulan ini), dibandingkan dengan periode sebelumnya.
 *
 * links: { listing, leads, bookings, paidOff, commission, visits } -> fungsi
 * buka halaman (null = kartu tidak bisa diklik).
 */
export function SellerMarketingKpis({ summary = null, carStats = null, state = "loading", period = "this_month", busy = false, onPeriod = null, onRetry = null, animate = false, marketingWord = null, links = {} } = {}) {
  ensureStyle();
  ANIMATE = Boolean(animate) && !prefersReducedMotion();
  const section = document.createElement("section");
  section.id = "slr_dash_marketing_section";
  section.className = `slr-dash slr-mkt grid min-w-0 gap-3${ANIMATE ? " slr-anim" : ""}${busy ? " is-busy" : ""}`;
  section.setAttribute("aria-busy", state === "loading" || busy ? "true" : "false");

  const word = typeof marketingWord === "function" ? marketingWord() : null;
  const head = document.createElement("div");
  head.className = "flex min-w-0 flex-wrap items-center justify-between gap-2";
  const title = textNode("h2", "slr-mkt-title min-w-0 text-sm font-bold text-gray-950 sm:text-base", "");
  title.append("Ringkasan ", word instanceof Node ? word.cloneNode(true) : "Marketing");
  head.append(title, periodSelect(period, onPeriod));
  section.append(head);

  if (state === "loading") {
    const grid = document.createElement("div");
    grid.className = "slr-mkt-grid grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-3";
    for (let i = 0; i < 6; i += 1) {
      grid.append(block("h-[7.25rem]"));
    }
    section.append(grid);
    return section;
  }
  if (state === "error" || !summary) {
    section.append(errorCard(onRetry, "Ringkasan Marketing belum bisa dimuat."));
    return section;
  }

  const current = summary.current ?? {};
  const previous = summary.previous ?? null;
  const prevLabel = summary.previous_period?.label ?? "";
  const delta = (key) => (previous ? deltaInfo(current[key], previous[key], prevLabel) : null);
  const statuses = carStats?.statuses ?? null;
  const stockTotal = statuses ? Number(statuses.published ?? 0) + Number(statuses.reserved ?? 0) + Number(statuses.draft ?? 0) : null;
  const money = (key) => ({
    value: formatCurrency(current[key] ?? 0),
    compactValue: `Rp ${compactRupiah(current[key] ?? 0)}`,
    count: { to: Number(current[key] ?? 0), format: (v) => formatCurrency(v), compact: (v) => `Rp ${compactRupiah(v)}` },
  });
  const plain = (key) => ({ value: number(current[key]), count: { to: Number(current[key] ?? 0), format: (v) => number(v) } });
  const commissionLabel = document.createDocumentFragment();
  commissionLabel.append("Total Komisi ", word instanceof Node ? word.cloneNode(true) : "Marketing");

  const grid = document.createElement("div");
  grid.id = "slr_dash_kpi_section";
  grid.className = "slr-mkt-grid grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-3";
  grid.append(
    kpiTile({
      key: "listing",
      icon: "car",
      label: "Listing",
      value: statuses ? number(statuses.published) : "-",
      count: statuses ? { to: Number(statuses.published ?? 0), format: (v) => number(v) } : null,
      note: stockTotal === null ? "Data stok belum tersedia" : `tayang, dari ${number(stockTotal)} mobil di stok`,
      onClick: links.listing,
      chevron: true,
    }),
    kpiTile({ key: "leads", icon: "link", label: "Leads (klik)", ...plain("leads"), sub: "pengunjung unik per hari", delta: delta("leads"), onClick: links.leads, chevron: true }),
    kpiTile({ key: "bookings", icon: "transaction", label: "Booking", ...plain("booking_count"), sub: "Booking Fee dibayar", delta: delta("booking_count"), onClick: links.bookings, chevron: true }),
    kpiTile({ key: "paidoff", icon: "circleCheck", label: "Pelunasan", ...money("paid_off_value"), sub: `${number(current.paid_off_count)} unit lunas`, delta: delta("paid_off_value"), onClick: links.paidOff, chevron: true }),
    kpiTile({ key: "commission", icon: "commission", label: commissionLabel, ...money("commission_amount"), sub: "dari unit lunas", delta: delta("commission_amount"), onClick: links.commission, chevron: true }),
    kpiTile({ key: "visits", icon: "eye", label: "Total Visit", ...plain("visits"), sub: "link yang dibuka pembeli", delta: delta("visits"), onClick: links.visits, chevron: true }),
  );
  section.append(grid);
  grid.querySelectorAll(".slr-dash-card").forEach((node, index) => node.style.setProperty("--slr-delay", `${index * 60}ms`));
  return section;
}

function periodSelect(period, onPeriod) {
  const wrap = document.createElement("label");
  wrap.className = "slr-mkt-period";
  const icon = createIcon("calendar", { className: "h-3.5 w-3.5" });
  icon.setAttribute("aria-hidden", "true");
  const select = document.createElement("select");
  select.id = "slr_dash_period_select";
  select.setAttribute("aria-label", "Periode ringkasan");
  MARKETING_SUMMARY_PERIODS.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    option.selected = value === period;
    select.append(option);
  });
  select.addEventListener("change", () => onPeriod?.(select.value));
  const chevron = createIcon("chevron-down", { className: "slr-mkt-chevron h-3 w-3" });
  chevron.setAttribute("aria-hidden", "true");
  wrap.append(icon, select, chevron);
  return wrap;
}

function salesLabel(marketingWord) {
  const label = document.createDocumentFragment();
  const word = typeof marketingWord === "function" ? marketingWord() : null;
  label.append("Penjualan ", word instanceof Node ? word : "Marketing", " bulan ini");
  return label;
}

function kpiTile({ key, icon, label, value, compactValue = "", delta = null, note = "", sub = "", count = null, onClick = null, chevron = false }) {
  const clickable = typeof onClick === "function";
  const tile = document.createElement(clickable ? "button" : "section");
  tile.id = `slr_dash_kpi_${key}`;
  tile.className = `slr-dash-card slr-kpi slr-kpi-${key} grid min-w-0 content-start gap-2 p-4${clickable ? " slr-kpi-link w-full text-left" : ""}`;
  if (clickable) {
    tile.type = "button";
    tile.addEventListener("click", () => onClick());
  }
  const deco = document.createElement("span");
  deco.className = "slr-kpi-deco";
  deco.setAttribute("aria-hidden", "true");
  deco.append(createIcon(icon, { className: "h-full w-full" }));
  tile.append(deco);

  const head = document.createElement("div");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  const labelNode = textNode("p", "min-w-0 text-xs font-semibold leading-5 text-gray-500", typeof label === "string" ? label : "");
  if (label instanceof Node) {
    labelNode.append(label);
  }
  if (clickable && chevron) {
    // Penanda kartu bisa dibuka, tanpa teks "Lihat report" berulang di setiap kartu.
    tile.setAttribute("aria-label", `${labelNode.textContent}: buka rinciannya`);
    labelNode.append(createIcon("chevronRight", { className: "slr-kpi-go ml-1 inline h-2.5 w-2.5" }));
  }
  head.append(labelNode);
  const badge = document.createElement("span");
  badge.className = "slr-dash-kpi-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg";
  badge.append(createIcon(icon, { className: "h-4 w-4" }));
  head.append(badge);

  const valueNode = document.createElement("p");
  valueNode.className = "min-w-0 truncate text-lg font-bold tracking-tight text-gray-950 sm:text-2xl";
  valueNode.title = value;
  if (compactValue && compactValue !== value) {
    // Angka singkat (Rp 430 jt) bila kartu sempit, angka lengkap bila muat
    // (diatur lebar kartu, bukan lebar layar: 4 kartu sebaris di desktop juga sempit).
    valueNode.append(textNode("span", "slr-kpi-short", compactValue), textNode("span", "slr-kpi-full", value));
  } else {
    valueNode.textContent = value;
  }
  tile.append(head, valueNode);
  if (ANIMATE && count && count.to > 0) {
    countUp(valueNode, count);
  }
  if (sub) {
    tile.append(textNode("p", "slr-kpi-sub min-w-0 text-[11px] font-semibold leading-4", sub));
  }

  if (delta) {
    const line = document.createElement("p");
    line.className = "flex min-w-0 flex-wrap items-center gap-1 text-[11px] leading-4 text-gray-500";
    if (delta.direction !== "flat") {
      const chip = document.createElement("span");
      chip.className = "slr-kpi-chip inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold";
      chip.textContent = `${delta.direction === "up" ? "▲" : "▼"} ${delta.text}`;
      line.append(chip);
    }
    line.append(document.createTextNode(delta.caption));
    tile.append(line);
  } else if (note) {
    tile.append(textNode("p", "text-[11px] leading-4 text-gray-500", note));
  }
  if (clickable && !chevron) {
    const more = textNode("p", "slr-kpi-more inline-flex items-center gap-1 text-[11px] font-semibold leading-4", "Lihat report");
    more.append(createIcon("chevronRight", { className: "h-3 w-3" }));
    tile.append(more);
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
    { key: "booked", label: "Menunggu pelunasan", icon: "wallet", color: COLOR.series1 },
    { key: "waiting", label: "Menunggu Booking Fee", icon: "clock", color: COLOR.warning },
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

function stockBreakdown(carStats, { wide = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = `grid gap-5${wide ? " slr-stock-wide" : ""}`;
  if (!carStats) {
    wrap.append(emptyNote("Data stok belum bisa dimuat."));
    return wrap;
  }

  const statuses = carStats.statuses ?? {};
  const items = [
    { key: "published", label: "Tayang", color: COLOR.series1 },
    { key: "reserved", label: "Dipesan", color: COLOR.series3 },
    { key: "draft", label: "Draft", color: COLOR.series4 },
    { key: "sold", label: "Terjual", color: COLOR.series2 },
  ];
  const sum = items.reduce((total, item) => total + Number(statuses[item.key] ?? 0), 0);
  if (wide) {
    wrap.append(textNode("p", "text-xs font-semibold text-gray-700", `Status listing (${number(sum)} mobil)`));
  }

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
  const paint = (width) => {
    const rounded = Math.max(240, Math.floor(width));
    if (rounded === lastWidth) {
      return;
    }
    lastWidth = rounded;
    host.replaceChildren(draw(rounded));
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

function skeleton({ kpis = true } = {}) {
  const wrap = document.createElement("div");
  wrap.id = "slr_dash_loading";
  wrap.className = "grid gap-5";
  wrap.setAttribute("aria-busy", "true");
  if (kpis) {
    const kpi = document.createElement("div");
    kpi.className = "grid grid-cols-2 gap-3 xl:grid-cols-4";
    for (let i = 0; i < 4; i += 1) {
      kpi.append(block("h-[6.5rem]"));
    }
    wrap.append(kpi);
  }
  wrap.append(block("h-72"));
  return wrap;
}

function block(size) {
  const node = document.createElement("div");
  node.className = `slr-dash-card animate-pulse bg-gray-50 ${size}`;
  return node;
}

function errorCard(onRetry, text = "Statistik dashboard belum bisa dimuat.") {
  const node = document.createElement("section");
  node.id = "slr_dash_error";
  node.className = "slr-dash-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-gray-600";
  const message = document.createElement("p");
  message.className = "flex items-center gap-2";
  const icon = createIcon("triangleWarning", { className: "h-4 w-4 shrink-0" });
  icon.style.color = COLOR.critical;
  message.append(icon, document.createTextNode(text));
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
  const full = node.querySelector(".slr-kpi-full") ?? null;
  const short = full ? node.querySelector(".slr-kpi-short") : null;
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
    .slr-anim .slr-dash-card, .slr-anim-intro > .slr-dash-card, .slr-anim-intro > * > .slr-dash-card { animation: slrFadeUp 560ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; animation-delay: var(--slr-delay, 0ms); }
    .slr-play .slr-anim-bar { transform-box: fill-box; transform-origin: bottom; animation: slrGrowY 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--slr-delay, 200ms); }
    .slr-play .slr-anim-line { stroke-dasharray: 1; animation: slrDraw 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms both; }
    .slr-play .slr-anim-area { animation: slrFade 900ms ease 700ms both; }
    .slr-play .slr-anim-dot { transform-box: fill-box; transform-origin: center; animation: slrPop 420ms ease both; animation-delay: var(--slr-delay, 300ms); }
    .slr-play .slr-anim-x { transform-origin: left; animation: slrGrowX 900ms cubic-bezier(0.2, 0.8, 0.2, 1) 350ms both; }
    .slr-dash-tooltip { transition: opacity 120ms ease; }
    @keyframes slrDonut { from { opacity: 0; transform: rotate(-140deg) scale(0.6); } to { opacity: 1; transform: none; } }
    @keyframes slrProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes slrTitleIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    .slr-play .slr-anim-donut { transform-box: fill-box; transform-origin: center; animation: slrDonut 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
    .slr-slider-title.is-changing { animation: slrTitleIn 420ms ease both; }
    .slr-slider-viewport { display: grid; min-width: 0; touch-action: pan-y; }
    .slr-slide { grid-area: 1 / 1; min-width: 0; opacity: 0; visibility: hidden; transform: translateX(32px); transition: opacity 450ms ease, transform 550ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s linear 550ms; }
    .slr-slide.is-active { opacity: 1; visibility: visible; transform: none; transition: opacity 450ms ease, transform 550ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s; }
    .slr-slider-btn { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 9999px; border: 1px solid #e5e7eb; background: #ffffff; color: #374151; transition: background-color 150ms, border-color 150ms; }
    .slr-slider-btn:hover { background: #f9fafb; border-color: #d1d5db; }
    .slr-slider-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; }
    .slr-slider-tab { display: grid; gap: 0.4rem; min-width: 0; padding-top: 0.25rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #9ca3af; transition: color 200ms; }
    .slr-slider-tab:hover, .slr-slider-tab.is-active { color: #111827; }
    .slr-slider-track { display: block; height: 4px; overflow: hidden; border-radius: 9999px; background: #eef0f3; }
    .slr-slider-fill { display: block; height: 100%; width: 100%; transform: scaleX(0); transform-origin: left; border-radius: 9999px; background: linear-gradient(90deg, var(--slr-header-start, #1e81b0), var(--slr-header-end, #0a5f9e)); }
    .slr-slider-tab.is-active .slr-slider-fill { animation: slrProgress ${SLIDE_INTERVAL}ms linear forwards; }
    .slr-slider.is-paused .slr-slider-fill { animation-play-state: paused; }
    .slr-slide-split { display: grid; gap: 1.5rem; align-items: center; }
    .slr-donut { position: relative; justify-self: center; width: 148px; height: 148px; }
    .slr-donut svg { width: 100%; height: 100%; }
    .slr-slide { align-content: center; }
    .slr-slide-split > .grid > [aria-hidden="true"] { display: none; }
    .slr-stock-wide > * { align-self: start; }
    .slr-donut-center { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
    @media (min-width: 768px) {
      .slr-slide-split { grid-template-columns: 200px minmax(0, 1fr); padding: 0.5rem 1rem; }
      .slr-donut { width: 176px; height: 176px; }
      .slr-stock-wide { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: 2.5rem; row-gap: 1rem; align-items: start; padding: 0.5rem 0; }
      .slr-stock-wide > :last-child { grid-column: 2; grid-row: 1 / span 3; border-top: 0; padding-top: 0; border-left: 1px solid #f3f4f6; padding-left: 2.5rem; }
    }

    /* Kartu KPI warna-warni 3D */
    .slr-dash-card.slr-kpi { position: relative; isolation: isolate; overflow: hidden; border: 0; border-radius: 1rem; color: #ffffff; background: var(--slr-kpi-bg); box-shadow: none; transition: transform 200ms ease; }
    .slr-dash-card.slr-kpi::after { content: ""; position: absolute; right: -2rem; top: -2rem; z-index: -1; width: 6.5rem; height: 6.5rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.12); }
    .slr-dash-card.slr-kpi:hover { transform: translateY(-2px); }
    .slr-dash-card.slr-kpi { container-type: inline-size; }
    .slr-kpi-full { display: none; }
    @container (min-width: 17.5rem) {
      .slr-kpi-short { display: none; }
      .slr-kpi-full { display: inline; }
    }
    .slr-kpi-link { cursor: pointer; font: inherit; }
    .slr-kpi-link:focus-visible { outline: 3px solid rgba(15, 159, 122, 0.45); outline-offset: 2px; }
    .slr-kpi-more { color: #ffffff; opacity: 0.95; }
    .slr-kpi-deco { position: absolute; right: 0.75rem; bottom: 0.5rem; z-index: -1; width: 3rem; height: 3rem; color: rgba(255, 255, 255, 0.14); }
    .slr-kpi .text-gray-500 { color: rgba(255, 255, 255, 0.88); }
    .slr-kpi .text-gray-950 { color: #ffffff; }
    .slr-kpi .slr-dash-kpi-icon { color: #ffffff; background: rgba(255, 255, 255, 0.2); }
    .slr-kpi .slr-kpi-chip { color: #ffffff; background: rgba(255, 255, 255, 0.2); }
    .slr-kpi-value { --slr-kpi-bg: #0f9f7a; }
    .slr-kpi-deals { --slr-kpi-bg: #3567e0; }
    .slr-kpi-bookings { --slr-kpi-bg: #ec5a3c; }
    .slr-kpi-published { --slr-kpi-bg: #7c4ddb; }
    /* Ringkasan Marketing (tugas 086) */
    .slr-kpi-listing { --slr-kpi-bg: #0f9f7a; }
    .slr-kpi-leads { --slr-kpi-bg: #3567e0; }
    .slr-kpi-paidoff { --slr-kpi-bg: #7c4ddb; }
    .slr-kpi-commission { --slr-kpi-bg: #a16207; }
    .slr-kpi-visits { --slr-kpi-bg: #db2777; }
    .slr-kpi-sub { color: rgba(255, 255, 255, 0.92); }
    .slr-kpi-go { opacity: 0.85; vertical-align: middle; }
    .slr-mkt.is-busy .slr-mkt-grid { opacity: 0.55; pointer-events: none; transition: opacity 160ms ease; }
    .slr-mkt-period { position: relative; display: inline-flex; align-items: center; }
    .slr-mkt-period > i { position: absolute; left: 0.75rem; color: #6b7280; pointer-events: none; }
    .slr-mkt-period > i.slr-mkt-chevron { left: auto; right: 0.75rem; width: auto; height: auto; font-size: 0.625rem; }
    .slr-mkt-period select { -webkit-appearance: none; appearance: none; min-height: 2.25rem; padding: 0.375rem 1.875rem 0.375rem 2rem; border: 1px solid var(--pb-form-border, #e5e7eb); border-radius: 999px; background-color: #ffffff; font: inherit; font-size: 0.8125rem; font-weight: 600; color: #1f2937; cursor: pointer; }
    .slr-mkt-period select:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) {
      .slr-anim *, .slr-anim-intro * { animation: none !important; transition: none !important; }
    }
    .slr-dash svg text { font-family: inherit; font-variant-numeric: tabular-nums; }
  `;
  document.head.append(style);
}
