import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { notificationRelativeTime } from "../../notifications/utils/notificationTime.js";

/*
 * Grafik Dashboard marketing: kartu angka, slider grafik (klik harian,
 * komisi bulanan, posisi pembeli saat ini, data pelanggan) dan kartu
 * Perjalanan pembeli (Visit dealer sampai Pencairan fee). Visit = pelanggan
 * dari link ini yang datang ke dealer (Visit Dealer), bukan klik link.
 * Semua angka dari GET /affiliate/me/stats (AffiliateDashboardStats.php).
 * Bentuk dan animasinya mengikuti grafik Dashboard showroom.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

// Palet yang sama dengan grafik Dashboard showroom.
const COLOR = {
  clicks: "#257de0",
  commission: "#00b894",
  transactions: "#f47230",
  grid: "#e5e7eb",
  axis: "#6b7280",
  pending: "#f2a600",
  accrued: "#257de0",
  paid_out: "#0aac23",
  voided: "#dc3c3d",
  // Tahap pembeli, sama dengan warna kartu Dashboard showroom.
  paidoff: "#7c4ddb",
  delivered: "#0f9f7a",
  fee: "#a16207",
  // Slide Data pelanggan.
  customers: "#0891b2",
  customersLight: "#22b8d6",
};

const STYLE_ID = "afd-analytics-style";
const SLIDE_INTERVAL = 3500;

// Animasi masuk hanya diputar sekali, saat data pertama kali tampil.
let ANIMATE = false;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

export function AffiliateDashboardAnalytics({ stats = null, state = "loading", onRetry = null, animate = false } = {}) {
  ensureStyle();
  ANIMATE = Boolean(animate) && !prefersReducedMotion();
  const section = document.createElement("section");
  section.id = "afd_analytics_section";
  section.className = `afd grid min-w-0 gap-4${ANIMATE ? " afd-anim" : ""}`;

  if (state === "loading") {
    section.append(skeleton());
    return section;
  }

  if (state === "error" || !stats) {
    section.append(errorCard(onRetry));
    return section;
  }

  const monthly = Array.isArray(stats.monthly) ? stats.monthly : [];
  const daily = Array.isArray(stats.daily_clicks) ? stats.daily_clicks : [];
  const statuses = stats.commission_statuses ?? {};
  const customers = stats.customers ?? { total: 0, daily: [] };
  const totals = stats.totals ?? {};
  const journey = stats.journey ?? { visits: 0, today_visits: 0 };

  section.append(
    kpiRow(monthly, statuses),
    chartSlider([
      {
        key: "clicks",
        tab: "Klik",
        title: "Klik link marketing",
        subtitle: "Jumlah klik per hari dari link Anda",
        period: "14 hari",
        build: () => clicksSlide(daily, totals),
      },
      {
        key: "commission",
        tab: "Komisi",
        title: "Komisi per bulan",
        subtitle: "Nilai komisi yang masuk tiap bulan",
        period: "6 bulan",
        build: () => [
          legend([["Komisi", COLOR.commission], ["Transaksi", COLOR.transactions]]),
          responsiveChart((width) => commissionChart(monthly, width)),
          dataTable("Tabel komisi per bulan", ["Bulan", "Komisi", "Transaksi"],
            monthly.map((row) => [monthLong(row.month), formatCurrency(row.commission ?? 0), number(row.transactions)])),
        ],
      },
      {
        key: "status",
        tab: "Status",
        title: "Posisi pembeli",
        subtitle: "Tahap pembeli dari link Anda saat ini",
        period: "Saat ini",
        build: () => [stageSlide(journey, stats.generated_at)],
      },
      {
        key: "customers",
        tab: "Pelanggan",
        title: "Data pelanggan",
        subtitle: "Pelanggan baru per hari dari link Anda",
        period: "14 hari",
        build: () => customersSlide(customers),
      },
    ]),
    funnelCard(journey),
  );
  section.querySelectorAll(".afd-card").forEach((node, index) => node.style.setProperty("--afd-delay", `${index * 70}ms`));
  return section;
}

/* ---------- Kartu angka ---------- */

function kpiRow(monthly, statuses) {
  const current = monthly[monthly.length - 1] ?? {};
  const previous = monthly[monthly.length - 2] ?? null;
  const prevLabel = previous ? MONTHS[monthIndex(previous.month)] : "";
  const unpaid = Number(statuses.accrued?.amount ?? 0);
  const paid = Number(statuses.paid_out?.amount ?? 0);

  const row = document.createElement("div");
  row.id = "afd_kpi_section";
  row.className = "grid min-w-0 grid-cols-2 gap-3";
  row.append(
    kpiTile({
      key: "clicks",
      icon: "link",
      label: "Klik bulan ini",
      value: number(current.clicks),
      count: { to: Number(current.clicks ?? 0), format: number },
      delta: previous ? deltaInfo(current.clicks, previous.clicks, prevLabel) : null,
    }),
    kpiTile({
      key: "transactions",
      icon: "transaction",
      label: "Transaksi bulan ini",
      value: number(current.transactions),
      count: { to: Number(current.transactions ?? 0), format: number },
      delta: previous ? deltaInfo(current.transactions, previous.transactions, prevLabel) : null,
    }),
    kpiTile({
      key: "commission",
      icon: "money",
      label: "Komisi bulan ini",
      value: formatCurrency(current.commission ?? 0),
      count: { to: Number(current.commission ?? 0), format: (value) => formatCurrency(value) },
      delta: previous ? deltaInfo(current.commission, previous.commission, prevLabel) : null,
    }),
    kpiTile({
      key: "unpaid",
      icon: "wallet",
      label: "Belum dibayar",
      value: formatCurrency(unpaid),
      count: { to: unpaid, format: (value) => formatCurrency(value) },
      note: `Sudah dibayar ${formatCurrency(paid)}`,
    }),
  );
  return row;
}

function kpiTile({ key, icon, label, value, delta = null, note = "", count = null }) {
  const tile = document.createElement("section");
  tile.id = `afd_kpi_${key}`;
  tile.className = `afd-card afd-kpi afd-kpi-${key} grid min-w-0 content-start gap-2 p-4`;
  const deco = document.createElement("span");
  deco.className = "afd-kpi-deco";
  deco.setAttribute("aria-hidden", "true");
  deco.append(createIcon(icon, { className: "h-full w-full" }));

  const head = document.createElement("div");
  head.className = "flex min-w-0 items-center justify-between gap-2";
  head.append(textNode("p", "afd-kpi-label min-w-0 text-xs font-semibold leading-5", label));
  const badge = document.createElement("span");
  badge.className = "afd-kpi-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg";
  badge.append(createIcon(icon, { className: "h-4 w-4" }));
  head.append(badge);

  const valueNode = textNode("p", "afd-kpi-value min-w-0 truncate text-lg font-bold tracking-tight", value);
  valueNode.title = value;
  tile.append(deco, head, valueNode);
  if (ANIMATE && count && count.to > 0) {
    countUp(valueNode, count);
  }

  const line = document.createElement("p");
  line.className = "afd-kpi-note flex min-w-0 flex-wrap items-center gap-1 text-[11px] leading-4";
  if (delta) {
    if (delta.direction !== "flat") {
      line.append(textNode("span", "afd-kpi-chip inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold", `${delta.direction === "up" ? "▲" : "▼"} ${delta.text}`));
    }
    line.append(document.createTextNode(delta.caption));
  } else {
    line.textContent = note;
  }
  tile.append(line);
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

/* ---------- Slider grafik ---------- */

function chartSlider(slides) {
  const root = document.createElement("section");
  root.id = "afd_slider";
  root.className = "afd-card afd-slider grid min-w-0 gap-4 p-4";
  root.setAttribute("aria-roledescription", "carousel");
  root.setAttribute("aria-label", "Grafik dashboard marketing");
  root.tabIndex = -1;

  const header = document.createElement("div");
  header.className = "flex min-w-0 items-start justify-between gap-3";
  const titleBox = document.createElement("div");
  titleBox.className = "afd-slider-title grid min-w-0 gap-0.5";
  const title = textNode("h2", "truncate text-base font-bold text-gray-950", "");
  title.id = "afd_slider_title";
  const subtitle = textNode("p", "text-xs text-gray-500", "");
  titleBox.append(title, subtitle);

  const controls = document.createElement("div");
  controls.className = "flex shrink-0 items-center gap-1.5";
  const period = textNode("span", "afd-period", "");
  const prev = sliderButton("afd_slider_prev", "Grafik sebelumnya", true);
  const next = sliderButton("afd_slider_next", "Grafik berikutnya", false);
  controls.append(period, prev, next);
  header.append(titleBox, controls);

  const viewport = document.createElement("div");
  viewport.className = "afd-slider-viewport";
  const slideNodes = slides.map((slide, index) => {
    const node = document.createElement("div");
    node.id = `afd_slide_${slide.key}`;
    node.className = "afd-slide grid min-w-0 gap-3";
    node.setAttribute("role", "group");
    node.setAttribute("aria-roledescription", "slide");
    node.setAttribute("aria-label", `${index + 1} dari ${slides.length}: ${slide.title}`);
    node.append(...slide.build());
    viewport.append(node);
    return node;
  });

  const tabsBox = document.createElement("div");
  tabsBox.className = "afd-slider-tabs";
  tabsBox.setAttribute("role", "tablist");
  const tabs = slides.map((slide, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `afd_slider_tab_${slide.key}`;
    tab.className = "afd-slider-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", slideNodes[index].id);
    const track = document.createElement("span");
    track.className = "afd-slider-track";
    const fill = document.createElement("span");
    fill.className = "afd-slider-fill";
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
      node.classList.remove("afd-play");
      if (on && !reduce) {
        void node.offsetWidth;
        node.classList.add("afd-play");
        node.querySelectorAll("[data-afd-count]").forEach((el) => countUp(el, { to: Number(el.dataset.afdCount) || 0, format: number }));
      }
    });
    tabs.forEach((tab, i) => {
      const on = i === target;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      const fill = tab.querySelector(".afd-slider-fill");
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
  button.className = "afd-slider-btn";
  button.setAttribute("aria-label", label);
  const icon = createIcon("chevronRight", { className: "h-4 w-4" });
  if (back) icon.style.transform = "rotate(180deg)";
  button.append(icon);
  return button;
}

/* ---------- Slide klik harian ---------- */

function clicksSlide(daily, totals) {
  const sum = daily.reduce((total, row) => total + Number(row.clicks ?? 0), 0);
  const today = daily[daily.length - 1] ?? null;
  const best = daily.reduce((top, row) => (Number(row.clicks ?? 0) > Number(top?.clicks ?? 0) ? row : top), null);

  const stats = document.createElement("dl");
  stats.className = "afd-mini-stats";
  [
    ["Hari ini", number(today?.clicks ?? totals.today_clicks ?? 0)],
    ["Total", number(sum)],
    ["Terbanyak", best && Number(best.clicks) > 0 ? `${number(best.clicks)} · ${dayShort(best.date)}` : "-"],
  ].forEach(([label, value]) => {
    const cell = document.createElement("div");
    cell.className = "afd-mini-stat";
    cell.append(textNode("dt", "", label), textNode("dd", "", value));
    stats.append(cell);
  });

  const nodes = [stats];
  if (sum === 0) {
    nodes.push(emptyNote("Belum ada klik dalam 14 hari terakhir. Bagikan link Anda supaya calon pembeli mulai datang."));
  } else {
    nodes.push(responsiveChart((width) => dailyBarChart(daily, width, CLICK_BARS)));
  }
  nodes.push(dataTable("Tabel klik per hari", ["Tanggal", "Klik"], daily.map((row) => [dayLong(row.date), number(row.clicks)])));
  return nodes;
}

const CLICK_BARS = Object.freeze({ key: "clicks", label: "Klik", aria: "Grafik klik per hari", color: COLOR.clicks, light: "#4f9bf0", gradientId: "afdBarFill" });
const CUSTOMER_BARS = Object.freeze({ key: "count", label: "Pelanggan baru", aria: "Grafik pelanggan baru per hari", color: COLOR.customers, light: COLOR.customersLight, gradientId: "afdCustomerFill", height: 150 });

/** Batang per hari; bars: kunci nilai, label tooltip, dan warnanya. Hari ini oranye. */
function dailyBarChart(daily, width, bars) {
  const height = bars.height ?? 190;
  const pad = { top: 14, right: 4, bottom: 26, left: 28 };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const maxValue = Math.max(1, ...daily.map((row) => Number(row[bars.key] ?? 0)));
  const ticks = niceTicks(maxValue);
  const top = ticks[ticks.length - 1];
  const y = (value) => pad.top + plotH - (value / top) * plotH;

  const wrap = chartWrap();
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": bars.aria });
  const defs = svgNode("defs", {});
  const gradient = svgNode("linearGradient", { id: bars.gradientId, x1: 0, y1: 0, x2: 0, y2: 1 });
  gradient.append(
    svgNode("stop", { offset: "0%", "stop-color": bars.light }),
    svgNode("stop", { offset: "100%", "stop-color": bars.color }),
  );
  defs.append(gradient);
  svg.append(defs);
  drawGrid(svg, ticks, y, pad.left, width - pad.right, number);

  const step = plotW / Math.max(1, daily.length);
  const barW = Math.max(4, Math.min(18, step - 6));
  const hover = svgNode("rect", { y: pad.top, height: plotH, width: step, rx: 6, fill: "#f1f5f9", opacity: 0 });
  svg.append(hover);

  daily.forEach((row, index) => {
    const value = Number(row[bars.key] ?? 0);
    const cx = pad.left + step * index + step / 2;
    const isToday = index === daily.length - 1;
    if (value > 0) {
      const bar = svgNode("path", { d: roundedTopBar(cx - barW / 2, y(value), barW, y(0) - y(value)), fill: isToday ? COLOR.transactions : `url(#${bars.gradientId})`, class: "afd-anim-bar" });
      bar.style.setProperty("--afd-delay", `${150 + index * 45}ms`);
      svg.append(bar);
    }
    // Label tanggal tiap dua hari, dihitung dari hari ini ke belakang.
    if ((daily.length - 1 - index) % 2 === 0) {
      svg.append(textSvg(cx, height - 8, String(Number(String(row.date).slice(8, 10))), { anchor: "middle", fill: isToday ? "#111827" : COLOR.axis, size: 10, weight: isToday ? 700 : 400 }));
    }

    const hit = svgNode("rect", { x: pad.left + step * index, y: pad.top, width: step, height: plotH, fill: "transparent" });
    const showTip = () => {
      hover.setAttribute("x", String(pad.left + step * index));
      hover.setAttribute("opacity", "1");
      showTooltip(wrap, cx, y(value), dayLong(row.date), [[bars.label, number(value), isToday ? COLOR.transactions : bars.color]]);
    };
    hit.addEventListener("pointerenter", showTip);
    hit.addEventListener("pointerdown", showTip);
    hit.addEventListener("pointerleave", () => {
      hover.setAttribute("opacity", "0");
      hideTooltip(wrap);
    });
    svg.append(hit);
  });

  wrap.append(svg);
  return wrap;
}

/* ---------- Slide komisi bulanan ---------- */

function commissionChart(monthly, width) {
  const height = 210;
  const pad = { top: 16, right: 30, bottom: 28, left: 48 };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const values = monthly.map((row) => Number(row.commission ?? 0));
  const counts = monthly.map((row) => Number(row.transactions ?? 0));
  const ticks = niceTicks(Math.max(1, ...values));
  const top = ticks[ticks.length - 1];
  const countTop = Math.max(1, ...counts);
  const y = (value) => pad.top + plotH - (value / top) * plotH;
  const yCount = (value) => pad.top + plotH - (value / countTop) * plotH * 0.55;
  const step = plotW / Math.max(1, monthly.length);
  const x = (index) => pad.left + step * index + step / 2;

  const wrap = chartWrap();
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Grafik komisi dan transaksi per bulan" });
  drawGrid(svg, ticks, y, pad.left, width - pad.right, compactRupiah);

  const defs = svgNode("defs", {});
  const gradient = svgNode("linearGradient", { id: "afdAreaFill", x1: 0, y1: 0, x2: 0, y2: 1 });
  gradient.append(
    svgNode("stop", { offset: "0%", "stop-color": COLOR.commission, "stop-opacity": 0.28 }),
    svgNode("stop", { offset: "100%", "stop-color": COLOR.commission, "stop-opacity": 0 }),
  );
  defs.append(gradient);
  svg.append(defs);

  // Transaksi: batang tipis di belakang garis komisi.
  const barW = Math.max(6, Math.min(16, step * 0.28));
  counts.forEach((count, index) => {
    if (count > 0) {
      const bar = svgNode("path", { d: roundedTopBar(x(index) - barW / 2, yCount(count), barW, y(0) - yCount(count)), fill: COLOR.transactions, opacity: 0.85, class: "afd-anim-bar" });
      bar.style.setProperty("--afd-delay", `${200 + index * 70}ms`);
      // Angka di dasar batang (putih): garis komisi jarang lewat di sana.
      const inside = y(0) - yCount(count) >= 18;
      const label = textSvg(x(index), inside ? y(0) - 6 : yCount(count) - 5, number(count), { anchor: "middle", fill: inside ? "#ffffff" : COLOR.transactions, size: 10, weight: 700 });
      label.setAttribute("class", "afd-anim-fade");
      svg.append(bar, label);
    }
  });

  if (values.length) {
    const points = values.map((value, index) => [x(index), y(value)]);
    const line = smoothPath(points);
    const area = `${line} L${points[points.length - 1][0].toFixed(1)},${y(0)} L${points[0][0].toFixed(1)},${y(0)} Z`;
    svg.append(
      svgNode("path", { d: area, fill: "url(#afdAreaFill)", class: "afd-anim-area" }),
      svgNode("path", { d: line, fill: "none", stroke: COLOR.commission, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, class: "afd-anim-line" }),
    );
  }

  const crosshair = svgNode("line", { y1: pad.top, y2: pad.top + plotH, stroke: "#9ca3af", "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 });
  svg.append(crosshair);

  monthly.forEach((row, index) => {
    const px = x(index);
    const py = y(values[index]);
    svg.append(textSvg(px, height - 8, MONTHS[monthIndex(row.month)], { anchor: "middle", fill: index === monthly.length - 1 ? "#111827" : COLOR.axis, size: 11, weight: index === monthly.length - 1 ? 700 : 400 }));
    const marker = svgNode("circle", { cx: px, cy: py, r: 4, fill: "#ffffff", stroke: COLOR.commission, "stroke-width": 2, class: "afd-anim-dot" });
    marker.style.setProperty("--afd-delay", `${400 + 140 * index}ms`);
    svg.append(marker);

    const hit = svgNode("rect", { x: px - step / 2, y: pad.top, width: step, height: plotH, fill: "transparent" });
    const showTip = () => {
      crosshair.setAttribute("x1", String(px));
      crosshair.setAttribute("x2", String(px));
      crosshair.setAttribute("opacity", "1");
      marker.setAttribute("r", "5.5");
      showTooltip(wrap, px, py, monthLong(row.month), [
        ["Komisi", formatCurrency(values[index]), COLOR.commission],
        ["Transaksi", number(counts[index]), COLOR.transactions],
      ]);
    };
    hit.addEventListener("pointerenter", showTip);
    hit.addEventListener("pointerdown", showTip);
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

/* ---------- Slide posisi pembeli saat ini (tugas 090) ---------- */

/**
 * Posisi pembeli dari link Marketing sekarang: Visit dealer (pelanggan yang
 * tercatat datang ke dealer),
 * Booking Fee (sudah bayar Booking Fee, belum lunas), dan Pelunasan (sudah
 * lunas, termasuk yang unitnya sudah diserahkan). Dihitung ulang setiap
 * dashboard dibuka; jam hitungnya ikut tampil.
 */
function stageSlide(journey, generatedAt) {
  const wrap = document.createElement("div");
  wrap.className = "grid min-w-0 gap-3";
  const awaiting = Number(journey.awaiting_delivery ?? 0);
  const stages = [
    { key: "visit", label: "Visit dealer", icon: "showroom", color: COLOR.clicks, value: Number(journey.visits ?? 0), note: `${number(journey.today_visits)} datang hari ini` },
    { key: "booking", label: "Booking Fee", icon: "transaction", color: COLOR.transactions, value: Number(journey.booking_fee_waiting ?? 0), note: "Menunggu pelunasan" },
    { key: "paidoff", label: "Pelunasan", icon: "circleCheck", color: COLOR.paidoff, value: Number(journey.paid_off ?? 0), note: awaiting > 0 ? `${number(awaiting)} menunggu serah terima` : "Sudah lunas" },
  ];

  const list = document.createElement("ol");
  list.className = "afd-stages";
  stages.forEach((stage, index) => {
    const li = document.createElement("li");
    li.id = `afd_stage_${stage.key}`;
    li.className = "afd-stage afd-anim-stage";
    li.style.setProperty("--afd-step", stage.color);
    li.style.setProperty("--afd-delay", `${120 + index * 140}ms`);
    const icon = document.createElement("span");
    icon.className = "afd-stage-icon";
    icon.append(createIcon(stage.icon, { className: "h-4 w-4" }));
    const value = textNode("p", "afd-stage-value", number(stage.value));
    if (ANIMATE && stage.value > 0) {
      countUp(value, { to: stage.value, format: number });
    }
    li.append(icon, textNode("p", "afd-stage-label", stage.label), value, textNode("p", "afd-stage-note", stage.note));
    list.append(li);
  });
  wrap.append(list);

  const time = clockText(generatedAt);
  if (time) {
    const updated = document.createElement("p");
    updated.id = "afd_stage_updated";
    updated.className = "afd-stage-time";
    updated.append(createIcon("refresh", { className: "h-3 w-3 shrink-0" }), document.createTextNode(`Diperbarui pukul ${time}`));
    wrap.append(updated);
  }
  return wrap;
}

/** "2026-12-29 10:15:03" (waktu server, WIB) -> "10.15". */
function clockText(value) {
  const match = String(value ?? "").match(/\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/);
  return match ? `${match[1]}.${match[2]}` : "";
}

/* ---------- Slide data pelanggan ---------- */

/** Angka slide Data pelanggan (GET /affiliate/me/stats: customers). */
export function customerSummary(customers) {
  const daily = Array.isArray(customers?.daily) ? customers.daily : [];
  const sum = daily.reduce((total, row) => total + Number(row.count ?? 0), 0);
  const today = Number(daily[daily.length - 1]?.count ?? 0);
  const last = customers?.last_contacted_at ? String(customers.last_contacted_at) : "";
  return { total: Number(customers?.total ?? 0), chats: Number(customers?.chats ?? 0), last, sum, today, daily };
}

/**
 * Pelanggan = Data Pelanggan Marketing ini (sama dengan halaman Pelanggan):
 * kartu total + chat terakhir, dua angka kecil, lalu grafik pelanggan baru
 * per hari. Tanpa pelanggan baru, grafik bayangan bergelombang dengan pesan.
 */
function customersSlide(customers) {
  const summary = customerSummary(customers);

  const top = document.createElement("div");
  top.className = "afd-cust-top";
  top.append(customerHero(summary), customerChips(summary));

  const head = document.createElement("div");
  head.className = "afd-cust-head";
  const more = document.createElement("a");
  more.id = "afd_customers_more_link";
  more.href = "/affiliate/pelanggan";
  more.className = "afd-more";
  more.append(textNode("span", "", "Lihat semua"), createIcon("chevronRight", { className: "h-3.5 w-3.5" }));
  head.append(legend([["Pelanggan baru", COLOR.customers], ["Hari ini", COLOR.transactions]]), more);

  const chart = summary.sum === 0
    ? customerGhostChart(summary.total)
    : responsiveChart((width) => dailyBarChart(summary.daily, width, CUSTOMER_BARS));
  return [
    top,
    head,
    chart,
    dataTable("Tabel pelanggan baru per hari", ["Tanggal", "Pelanggan baru"], summary.daily.map((row) => [dayLong(row.date), number(row.count)])),
  ];
}

function customerHero(summary) {
  const hero = document.createElement("div");
  hero.id = "afd_customer_total";
  hero.className = "afd-cust-hero afd-anim-stage";
  hero.style.setProperty("--afd-delay", "40ms");

  const head = document.createElement("div");
  head.className = "afd-cust-hero-head";
  const icon = document.createElement("span");
  icon.className = "afd-cust-hero-icon";
  icon.append(createIcon("addressBook", { className: "h-4 w-4" }));
  head.append(icon, textNode("p", "afd-cust-hero-label", "Total pelanggan"));

  const valueRow = document.createElement("div");
  valueRow.className = "afd-cust-hero-row";
  const value = textNode("p", "afd-cust-hero-value", number(summary.total));
  value.id = "afd_customer_total_value";
  value.dataset.afdCount = String(summary.total);
  valueRow.append(value);
  if (summary.today > 0) {
    const chip = textNode("span", "afd-cust-hero-chip", `+${number(summary.today)} hari ini`);
    chip.id = "afd_customer_today";
    valueRow.append(chip);
  }

  const note = document.createElement("p");
  note.id = "afd_customer_last";
  note.className = "afd-cust-hero-note";
  const when = summary.last ? notificationRelativeTime(summary.last) : "";
  note.append(createIcon("clock", { className: "h-3 w-3 shrink-0" }), document.createTextNode(when ? `Chat terakhir ${when}` : "Belum ada chat"));

  hero.append(head, valueRow, note);
  return hero;
}

function customerChips(summary) {
  const side = document.createElement("div");
  side.className = "afd-cust-side";
  [
    { id: "afd_customer_14d", icon: "sparkles", label: "Baru 14 hari", value: summary.sum, tone: COLOR.customers },
    { id: "afd_customer_chats", icon: "message", label: "Total chat", value: summary.chats, tone: COLOR.pending },
  ].forEach((item, index) => {
    const chip = document.createElement("div");
    chip.id = item.id;
    chip.className = "afd-cust-chip afd-anim-stage";
    chip.style.setProperty("--afd-tone", item.tone);
    chip.style.setProperty("--afd-delay", `${140 + index * 110}ms`);
    const icon = document.createElement("span");
    icon.className = "afd-cust-chip-icon";
    icon.append(createIcon(item.icon, { className: "h-3.5 w-3.5" }));
    const body = document.createElement("div");
    body.className = "grid min-w-0";
    const value = textNode("p", "afd-cust-chip-value", number(item.value));
    value.dataset.afdCount = String(item.value);
    body.append(textNode("p", "afd-cust-chip-label", item.label), value);
    chip.append(icon, body);
    side.append(chip);
  });
  return side;
}

/** Belum ada pelanggan baru 14 hari: batang bayangan bergelombang + pesan. */
function customerGhostChart(total) {
  const wrap = document.createElement("div");
  wrap.id = "afd_customer_empty";
  wrap.className = "afd-cust-ghost";
  const bars = document.createElement("div");
  bars.className = "afd-cust-ghost-bars";
  bars.setAttribute("aria-hidden", "true");
  [34, 52, 40, 68, 46, 30, 60, 44, 74, 38, 56, 42, 64, 50].forEach((height, index) => {
    const bar = document.createElement("span");
    bar.className = "afd-cust-ghost-bar";
    bar.style.height = `${height}%`;
    bar.style.setProperty("--afd-i", String(index));
    bars.append(bar);
  });

  const overlay = document.createElement("div");
  overlay.className = "afd-cust-ghost-overlay";
  const note = document.createElement("div");
  note.className = "afd-cust-ghost-note afd-anim-stage";
  note.style.setProperty("--afd-delay", "260ms");
  const icon = document.createElement("span");
  icon.className = "afd-cust-ghost-icon";
  icon.append(createIcon("users", { className: "h-4 w-4" }));
  note.append(
    icon,
    textNode("p", "afd-cust-ghost-title", "Belum ada pelanggan baru"),
    textNode("p", "afd-cust-ghost-text", total > 0
      ? "Dalam 14 hari terakhir. Bagikan link Anda lagi supaya calon pembeli chat."
      : "Calon pembeli yang chat lewat link Anda akan muncul di sini."),
  );
  overlay.append(note);
  wrap.append(bars, overlay);
  return wrap;
}

/* ---------- Perjalanan pembeli (tugas 091) ---------- */

/**
 * Alur pembeli dari link Marketing, semua waktu: Visit dealer -> Booking Fee ->
 * Pelunasan (rincian Cash / Kredit (DP)) -> Pengiriman unit -> Pencairan fee.
 * Batang dibanding langkah terbesar; persen dari langkah sebelumnya, untuk
 * Pencairan fee dari Pelunasan (komisi cair sejak pelunasan, bukan sejak
 * serah terima). Persen paling tinggi 100%.
 */
function funnelCard(journey) {
  const node = document.createElement("section");
  node.id = "afd_funnel";
  node.className = "afd-card grid min-w-0 gap-4 p-4";
  const head = document.createElement("header");
  head.className = "flex min-w-0 items-start justify-between gap-2";
  const titles = document.createElement("div");
  titles.className = "grid min-w-0 gap-0.5";
  titles.append(
    textNode("h2", "text-base font-bold text-gray-950", "Perjalanan pembeli"),
    textNode("p", "text-xs text-gray-500", "Dari datang ke dealer sampai fee dicairkan"),
  );
  head.append(titles, textNode("span", "afd-period", "Semua waktu"));
  node.append(head);

  const visits = Number(journey.visits ?? 0);
  const booking = Number(journey.booking_fee ?? 0);
  const paidOff = Number(journey.paid_off ?? 0);
  const delivered = Number(journey.delivered ?? 0);
  const feePaid = Number(journey.fee_paid ?? 0);
  if (visits === 0 && booking === 0 && paidOff === 0) {
    node.append(emptyNote("Belum ada pelanggan. Angka di sini terisi begitu pembeli dari link Anda datang ke dealer atau membayar Booking Fee."));
    return node;
  }

  const share = (part, whole) => percentText(Math.min(100, (part / whole) * 100));
  const fromPaidOff = (value) => (paidOff > 0 ? [share(value, paidOff), " dari pelunasan"] : "Belum ada pelunasan");
  const steps = [
    { key: "visits", label: "Visit dealer", value: visits, icon: "showroom", color: COLOR.clicks, caption: "Pelanggan Anda yang datang ke dealer" },
    { key: "booking", label: "Booking Fee", value: booking, icon: "transaction", color: COLOR.transactions, caption: visits > 0 ? [share(booking, visits), " dari visit dealer"] : "Belum ada visit dealer" },
    { key: "paidoff", label: "Pelunasan", value: paidOff, icon: "circleCheck", color: COLOR.paidoff, caption: booking > 0 ? [share(paidOff, booking), " dari Booking Fee"] : "Belum ada Booking Fee", detail: paidOffDetail(journey) },
    { key: "delivered", label: "Pengiriman unit", value: delivered, icon: "truck", color: COLOR.delivered, caption: fromPaidOff(delivered) },
    { key: "fee", label: "Pencairan fee", value: feePaid, icon: "wallet", color: COLOR.fee, caption: fromPaidOff(feePaid) },
  ];
  const base = Math.max(1, ...steps.map((step) => step.value));
  const list = document.createElement("ol");
  list.className = "afd-funnel";
  steps.forEach((step, index) => {
    const li = document.createElement("li");
    li.id = `afd_funnel_${step.key}`;
    li.className = "afd-funnel-step";
    li.style.setProperty("--afd-step", step.color);

    const icon = document.createElement("span");
    icon.className = "afd-funnel-icon";
    icon.append(createIcon(step.icon, { className: "h-4 w-4" }));

    const body = document.createElement("div");
    body.className = "grid min-w-0 gap-1.5";
    const top = document.createElement("div");
    top.className = "flex min-w-0 items-baseline justify-between gap-3";
    top.append(
      textNode("span", "min-w-0 truncate text-[13px] font-semibold text-gray-800", step.label),
      textNode("strong", "shrink-0 text-base font-bold tabular-nums text-gray-950", number(step.value)),
    );
    const track = document.createElement("div");
    track.className = "afd-funnel-track";
    const fill = document.createElement("span");
    fill.className = "afd-funnel-fill afd-anim-x";
    fill.style.width = `${Math.min(100, (step.value / base) * 100)}%`;
    fill.style.setProperty("--afd-delay", `${250 + index * 130}ms`);
    track.append(fill);
    const caption = document.createElement("p");
    caption.className = "afd-funnel-caption";
    if (Array.isArray(step.caption)) {
      caption.append(textNode("strong", "", step.caption[0]), document.createTextNode(step.caption[1]));
    } else {
      caption.textContent = step.caption;
    }
    body.append(top, track, caption);
    if (step.detail) {
      const detail = textNode("p", "afd-funnel-detail", step.detail);
      detail.id = `afd_funnel_${step.key}_detail`;
      body.append(detail);
    }
    li.append(icon, body);
    list.append(li);
  });
  node.append(list);
  return node;
}

/** "3 Cash · 2 Kredit (DP)", ditambah "· N tanpa jenis" untuk data lama. */
function paidOffDetail(journey) {
  const paidOff = Number(journey.paid_off ?? 0);
  if (paidOff <= 0) {
    return "";
  }
  const cash = Number(journey.paid_off_cash ?? 0);
  const credit = Number(journey.paid_off_credit ?? 0);
  const unknown = Math.max(0, paidOff - cash - credit);
  return [`${number(cash)} Cash`, `${number(credit)} Kredit (DP)`, unknown > 0 ? `${number(unknown)} tanpa jenis` : ""].filter(Boolean).join(" · ");
}

/* ---------- Bagian umum ---------- */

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

/** Menggambar ulang grafik mengikuti lebar kartu. */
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
  host.append(draw(400));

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
  tooltip.className = "afd-tooltip pointer-events-none absolute z-10 hidden rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg";
  tooltip.setAttribute("role", "status");
  wrap.append(tooltip);
  return wrap;
}

function showTooltip(wrap, x, y, title, rows) {
  const tooltip = wrap.querySelector(".afd-tooltip");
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
  wrap.querySelector(".afd-tooltip")?.classList.add("hidden");
}

function drawGrid(svg, ticks, y, x1, x2, format) {
  ticks.forEach((tick) => {
    const ty = y(tick);
    svg.append(
      svgNode("line", { x1, x2, y1: ty, y2: ty, stroke: COLOR.grid, "stroke-width": 1, "stroke-dasharray": tick === 0 ? "" : "2 4" }),
      textSvg(x1 - 6, ty + 4, format(tick), { anchor: "end", fill: COLOR.axis, size: 10 }),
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
  wrap.id = "afd_loading";
  wrap.className = "grid gap-4";
  wrap.setAttribute("aria-busy", "true");
  const kpi = document.createElement("div");
  kpi.className = "grid grid-cols-2 gap-3";
  for (let i = 0; i < 4; i += 1) {
    kpi.append(block("afd-skel-kpi"));
  }
  wrap.append(kpi, block("afd-skel-chart"));
  return wrap;
}

function block(className) {
  const node = document.createElement("div");
  node.className = `afd-card afd-skel ${className}`;
  return node;
}

function errorCard(onRetry) {
  const node = document.createElement("section");
  node.id = "afd_error";
  node.className = "afd-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-gray-600";
  const message = document.createElement("p");
  message.className = "flex items-center gap-2";
  const icon = createIcon("triangleWarning", { className: "h-4 w-4 shrink-0" });
  icon.style.color = COLOR.voided;
  message.append(icon, document.createTextNode("Statistik marketing belum bisa dimuat."));
  node.append(message);
  if (typeof onRetry === "function") {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "afd_retry_button";
    button.className = "rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50";
    button.textContent = "Coba lagi";
    button.addEventListener("click", onRetry);
    node.append(button);
  }
  return node;
}

function emptyNote(text) {
  return textNode("p", "rounded-xl bg-gray-50 px-3 py-5 text-center text-xs leading-5 text-gray-500", text);
}

/* ---------- Utilitas ---------- */

/** Angka kartu naik dari 0 ke nilai akhir (sekali, saat data pertama tampil). */
function countUp(node, { to, format }) {
  const duration = 1100;
  const start = performance.now() + 150;
  node.textContent = format(0);
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - (1 - t) ** 3;
    node.textContent = format(t >= 1 ? to : Math.round(to * eased));
    if (t < 1) {
      requestAnimationFrame(step);
    }
  };
  requestAnimationFrame(step);
}

/**
 * Garis melengkung halus lewat titik-titik data (kurva monoton
 * Fritsch-Carlson): tidak pernah melewati nilai di atas/bawah titik data,
 * jadi puncak grafik tetap sama dengan angka sebenarnya.
 */
function smoothPath(points) {
  const line = (pts) => pts.map(([px, py], index) => `${index ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  if (points.length < 3) {
    return line(points);
  }
  const n = points.length;
  const dx = [];
  const slope = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx[i] = points[i + 1][0] - points[i][0];
    slope[i] = dx[i] === 0 ? 0 : (points[i + 1][1] - points[i][1]) / dx[i];
  }
  const tangent = [slope[0]];
  for (let i = 1; i < n - 1; i += 1) {
    tangent[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  tangent[n - 1] = slope[n - 2];
  for (let i = 0; i < n - 1; i += 1) {
    if (slope[i] === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / slope[i];
    const b = tangent[i + 1] / slope[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      tangent[i] = (3 * a * slope[i]) / h;
      tangent[i + 1] = (3 * b * slope[i]) / h;
    }
  }
  let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const step = dx[i] / 3;
    d += ` C${(x0 + step).toFixed(1)},${(y0 + tangent[i] * step).toFixed(1)} ${(x1 - step).toFixed(1)},${(y1 - tangent[i + 1] * step).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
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

export function compactRupiah(value) {
  const amount = Number(value ?? 0);
  const fmt = (num) => num.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  if (amount >= 1e9) return `${fmt(amount / 1e9)} M`;
  if (amount >= 1e6) return `${fmt(amount / 1e6)} jt`;
  if (amount >= 1e3) return `${fmt(amount / 1e3)} rb`;
  return fmt(amount);
}

function percentText(value) {
  return `${Number(value ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
}

function monthIndex(key) {
  const month = Number(String(key ?? "").slice(5, 7));
  return Number.isFinite(month) && month >= 1 ? month - 1 : 0;
}

function monthLong(key) {
  return `${MONTHS_LONG[monthIndex(key)]} ${String(key ?? "").slice(0, 4)}`;
}

function parseDay(value) {
  const [year, month, day] = String(value ?? "").slice(0, 10).split("-").map(Number);
  return Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day) ? new Date(year, month - 1, day) : null;
}

function dayLong(value) {
  const date = parseDay(value);
  return date ? `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}` : String(value ?? "");
}

function dayShort(value) {
  const date = parseDay(value);
  return date ? `${date.getDate()} ${MONTHS[date.getMonth()]}` : String(value ?? "");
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

function textSvg(x, y, text, { anchor = "start", fill = "#374151", size = 11, weight = 400 } = {}) {
  const node = svgNode("text", { x, y, "text-anchor": anchor, fill, "font-size": size, "font-weight": weight });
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
    .afd-card { border: 1px solid #e8ebf0; border-radius: 1.25rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -18px rgba(15, 23, 42, 0.25); }
    .afd .tabular-nums { font-variant-numeric: tabular-nums; }
    .afd .rounded-sm { border-radius: 0.125rem; }
    .afd .px-1\\.5 { padding-left: 0.375rem; padding-right: 0.375rem; }
    .afd .gap-2\\.5 { gap: 0.625rem; }
    .afd-period { flex-shrink: 0; border-radius: 9999px; background: #f3f4f6; padding: 0.2rem 0.55rem; font-size: 11px; font-weight: 600; color: #4b5563; white-space: nowrap; }

    /* Kartu angka warna-warni */
    .afd-card.afd-kpi { position: relative; isolation: isolate; overflow: hidden; border: 0; color: #ffffff; background: var(--afd-kpi-bg); box-shadow: 0 12px 24px -16px var(--afd-kpi-shadow, rgba(15, 23, 42, 0.5)); transition: transform 200ms ease; }
    .afd-card.afd-kpi::after { content: ""; position: absolute; right: -2rem; top: -2rem; z-index: -1; width: 6.5rem; height: 6.5rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.13); }
    .afd-card.afd-kpi::before { content: ""; position: absolute; left: -1.5rem; bottom: -2.5rem; z-index: -1; width: 5rem; height: 5rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.07); }
    .afd-card.afd-kpi:hover { transform: translateY(-2px); }
    .afd-kpi-deco { position: absolute; right: 0.75rem; bottom: 0.55rem; z-index: -1; width: 2.75rem; height: 2.75rem; color: rgba(255, 255, 255, 0.14); }
    .afd-kpi-label, .afd-kpi-note { color: rgba(255, 255, 255, 0.88); }
    .afd-kpi-value { color: #ffffff; }
    .afd-kpi-icon { color: #ffffff; background: rgba(255, 255, 255, 0.2); }
    .afd-kpi-chip { color: #ffffff; background: rgba(255, 255, 255, 0.22); }
    .afd-kpi-clicks { --afd-kpi-bg: linear-gradient(140deg, #3f7ff0, #2f5fd6); --afd-kpi-shadow: rgba(47, 95, 214, 0.7); }
    .afd-kpi-transactions { --afd-kpi-bg: linear-gradient(140deg, #f26a45, #e0472f); --afd-kpi-shadow: rgba(224, 71, 47, 0.7); }
    .afd-kpi-commission { --afd-kpi-bg: linear-gradient(140deg, #14b38a, #0c8f6e); --afd-kpi-shadow: rgba(12, 143, 110, 0.7); }
    .afd-kpi-unpaid { --afd-kpi-bg: linear-gradient(140deg, #8b5cf0, #6a3fd0); --afd-kpi-shadow: rgba(106, 63, 208, 0.7); }

    /* Slider grafik */
    .afd-slider-title.is-changing { animation: afdTitleIn 420ms ease both; }
    .afd-slider-viewport { display: grid; min-width: 0; touch-action: pan-y; }
    .afd-slide { grid-area: 1 / 1; min-width: 0; align-content: start; opacity: 0; visibility: hidden; transform: translateX(28px); transition: opacity 450ms ease, transform 550ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s linear 550ms; }
    .afd-slide.is-active { opacity: 1; visibility: visible; transform: none; transition: opacity 450ms ease, transform 550ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s; }
    .afd-slider-btn { display: grid; place-items: center; width: 1.9rem; height: 1.9rem; border-radius: 9999px; border: 1px solid #e5e7eb; background: #ffffff; color: #374151; transition: background-color 150ms, border-color 150ms; }
    .afd-slider-btn:hover { background: #f9fafb; border-color: #d1d5db; }
    /* Tab = tombol kapsul, semua memakai warna utama tema: yang aktif penuh,
       yang lain warna yang sama tapi pucat. Garis putih tipis di dalam tombol
       aktif menunjukkan sisa waktu sebelum grafik berganti. */
    /* Lebar sama, tapi tab tidak lebih sempit dari teksnya ("Pelanggan" tidak terpotong di HP). */
    .afd-slider-tabs { display: flex; gap: 0.4rem; }
    .afd-slider-tab { position: relative; display: flex; flex: 1 1 0; min-width: max-content; min-height: 2.35rem; align-items: center; justify-content: center; overflow: hidden; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 28%, transparent); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 9%, #ffffff); padding: 0.4rem 0.5rem 0.5rem; font-size: 0.75rem; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); transition: background-color 180ms, color 180ms, box-shadow 180ms, transform 180ms; }
    .afd-slider-tab:hover { background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 16%, #ffffff); }
    .afd-slider-tab:active { transform: scale(0.97); }
    .afd-slider-tab:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .afd-slider-tab.is-active { border-color: transparent; background: linear-gradient(135deg, var(--pb-btn-primary-from, #1e81b0), var(--pb-btn-primary-to, #0a5f9e)); color: #ffffff; box-shadow: 0 10px 18px -12px var(--pb-btn-primary-to, #0a5f9e); }
    .afd-slider-track { position: absolute; left: 0.9rem; right: 0.9rem; bottom: 0.3rem; height: 2px; overflow: hidden; border-radius: 9999px; }
    .afd-slider-tab.is-active .afd-slider-track { background: rgba(255, 255, 255, 0.3); }
    .afd-slider-fill { display: block; height: 100%; width: 100%; transform: scaleX(0); transform-origin: left; border-radius: 9999px; background: #ffffff; }
    .afd-slider-tab.is-active .afd-slider-fill { animation: afdProgress ${SLIDE_INTERVAL}ms linear forwards; }
    .afd-slider.is-paused .afd-slider-fill { animation-play-state: paused; }

    .afd-mini-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem; }
    .afd-mini-stat { display: grid; gap: 0.1rem; min-width: 0; border-radius: 0.85rem; background: #f6f8fb; padding: 0.5rem 0.65rem; }
    .afd-mini-stat dt { font-size: 10.5px; font-weight: 600; color: #6b7280; }
    .afd-mini-stat dd { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.9rem; font-weight: 700; color: #111827; font-variant-numeric: tabular-nums; }

    .afd-stages { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.65rem; }
    .afd-stage { position: relative; display: grid; min-width: 0; justify-items: center; align-content: start; gap: 0.15rem; padding: 0.9rem 0.45rem 0.8rem; border-radius: 1rem; text-align: center; background: color-mix(in srgb, var(--afd-step) 7%, #ffffff); border: 1px solid color-mix(in srgb, var(--afd-step) 22%, transparent); }
    .afd-stage:not(:last-child)::after { content: ""; position: absolute; z-index: 1; top: 1.85rem; right: -0.6rem; width: 0.5rem; height: 0.5rem; border-top: 2px solid #c3cad5; border-right: 2px solid #c3cad5; transform: rotate(45deg); }
    .afd-stage-icon { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; margin-bottom: 0.3rem; border-radius: 0.8rem; color: #ffffff; background: var(--afd-step); box-shadow: 0 8px 16px -10px var(--afd-step); }
    .afd-stage-label { max-width: 100%; font-size: 11px; font-weight: 700; line-height: 1rem; color: #374151; }
    .afd-stage-value { max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: 1.35rem; font-weight: 800; line-height: 1.8rem; color: #0f172a; font-variant-numeric: tabular-nums; }
    .afd-stage-note { font-size: 10.5px; line-height: 0.9rem; color: #6b7280; }
    .afd-stage-time { display: flex; align-items: center; justify-content: flex-end; gap: 0.3rem; font-size: 11px; color: #6b7280; }
    .afd-funnel-detail { font-size: 11px; font-weight: 600; color: #4b5563; font-variant-numeric: tabular-nums; }

    /* Slide Data pelanggan */
    .afd-cust-top { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 0.5rem; }
    .afd-cust-hero { position: relative; isolation: isolate; overflow: hidden; display: grid; align-content: space-between; gap: 0.3rem; min-width: 0; border-radius: 1.1rem; padding: 0.7rem 0.8rem 0.75rem; color: #ffffff; background: linear-gradient(140deg, #16b6d2, #0e7490); box-shadow: 0 14px 24px -18px rgba(14, 116, 144, 0.9); }
    .afd-cust-hero::before { content: ""; position: absolute; right: -1.7rem; top: -1.9rem; z-index: -1; width: 5.5rem; height: 5.5rem; border-radius: 9999px; background: rgba(255, 255, 255, 0.12); }
    .afd-cust-hero::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(105deg, transparent 35%, rgba(255, 255, 255, 0.3) 50%, transparent 65%); transform: translateX(-120%); pointer-events: none; }
    .afd-play .afd-cust-hero::after { animation: afdShine 1300ms ease 520ms both; }
    .afd-cust-hero-head { display: flex; min-width: 0; align-items: center; gap: 0.45rem; }
    .afd-cust-hero-icon { display: grid; flex-shrink: 0; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.65rem; background: rgba(255, 255, 255, 0.2); }
    .afd-cust-hero-label { min-width: 0; font-size: 11px; font-weight: 700; color: rgba(255, 255, 255, 0.92); }
    .afd-cust-hero-row { display: flex; min-width: 0; flex-wrap: wrap; align-items: center; gap: 0.2rem 0.45rem; }
    .afd-cust-hero-value { font-size: 1.75rem; font-weight: 800; line-height: 2rem; font-variant-numeric: tabular-nums; }
    .afd-cust-hero-chip { border-radius: 9999px; background: rgba(255, 255, 255, 0.22); padding: 0.1rem 0.45rem; font-size: 10px; font-weight: 700; white-space: nowrap; }
    .afd-cust-hero-note { display: flex; min-width: 0; align-items: flex-start; gap: 0.3rem; font-size: 10.5px; line-height: 0.85rem; color: rgba(255, 255, 255, 0.9); }
    .afd-cust-hero-note svg { margin-top: 0.05rem; }
    .afd-cust-side { display: grid; min-width: 0; gap: 0.5rem; }
    .afd-cust-chip { display: grid; grid-template-columns: 1.85rem minmax(0, 1fr); align-items: center; gap: 0.5rem; min-width: 0; border-radius: 0.95rem; border: 1px solid color-mix(in srgb, var(--afd-tone) 18%, white); background: color-mix(in srgb, var(--afd-tone) 8%, white); padding: 0.5rem 0.6rem; }
    .afd-cust-chip-icon { display: grid; place-items: center; width: 1.85rem; height: 1.85rem; border-radius: 0.6rem; color: var(--afd-tone); background: color-mix(in srgb, var(--afd-tone) 16%, white); }
    .afd-cust-chip-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; font-weight: 600; color: #6b7280; }
    .afd-cust-chip-value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.95rem; font-weight: 800; line-height: 1.2rem; color: #0f172a; font-variant-numeric: tabular-nums; }
    .afd-cust-head { display: flex; min-width: 0; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .afd-more { display: inline-flex; flex-shrink: 0; align-items: center; gap: 0.2rem; min-height: 2rem; padding: 0.3rem 0.75rem; border-radius: 999px; font-size: 12px; font-weight: 700; color: #0e7490; background: color-mix(in srgb, ${COLOR.customers} 11%, white); text-decoration: none; transition: background-color 150ms; }
    .afd-more svg { transition: transform 160ms ease; }
    .afd-more:hover { background: color-mix(in srgb, ${COLOR.customers} 18%, white); }
    .afd-more:hover svg { transform: translateX(2px); }
    .afd-more:focus-visible { outline: 2px solid ${COLOR.customers}; outline-offset: 2px; }
    .afd-cust-ghost { position: relative; height: 150px; overflow: hidden; border-radius: 1rem; background: linear-gradient(180deg, #f7fbfc, #eef6f8); }
    .afd-cust-ghost-bars { position: absolute; inset: 0.9rem 0.85rem 1rem; display: flex; align-items: flex-end; gap: 6px; }
    .afd-cust-ghost-bar { flex: 1 1 0; min-width: 0; border-radius: 6px 6px 2px 2px; background: linear-gradient(180deg, color-mix(in srgb, ${COLOR.customers} 24%, white), color-mix(in srgb, ${COLOR.customers} 9%, white)); transform-origin: bottom; }
    .afd-slide.is-active .afd-cust-ghost-bar { animation: afdGhostWave 2400ms ease-in-out infinite; animation-delay: calc(var(--afd-i) * 110ms); }
    .afd-cust-ghost-overlay { position: absolute; inset: 0; display: grid; place-items: center; padding: 0.9rem; }
    .afd-cust-ghost-note { display: grid; justify-items: center; gap: 0.2rem; max-width: 16rem; border-radius: 0.95rem; background: rgba(255, 255, 255, 0.9); padding: 0.65rem 0.85rem; text-align: center; box-shadow: 0 12px 26px -18px rgba(15, 23, 42, 0.45); backdrop-filter: blur(3px); }
    .afd-cust-ghost-icon { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 9999px; color: ${COLOR.customers}; background: color-mix(in srgb, ${COLOR.customers} 14%, white); }
    .afd-cust-ghost-title { font-size: 12.5px; font-weight: 800; color: #0f172a; }
    .afd-cust-ghost-text { font-size: 11px; line-height: 1rem; color: #6b7280; }

    .afd-funnel { display: grid; min-width: 0; gap: 1rem; }
    .afd-funnel-step { position: relative; display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); gap: 0.75rem; align-items: start; min-width: 0; }
    /* Garis penghubung antar ikon langkah. */
    .afd-funnel-step:not(:last-child)::after { content: ""; position: absolute; left: calc(1.125rem - 1px); top: 2.6rem; bottom: -0.85rem; width: 2px; border-radius: 2px; background: #e8ebf0; }
    .afd-funnel-icon { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.8rem; color: #ffffff; background: var(--afd-step); box-shadow: 0 8px 16px -10px var(--afd-step); }
    .afd-funnel-track { height: 8px; overflow: hidden; border-radius: 9999px; background: #f0f2f5; }
    .afd-funnel-fill { display: block; height: 100%; border-radius: 9999px; background: var(--afd-step); }
    .afd-funnel-caption { font-size: 11px; color: #6b7280; }
    .afd-funnel-caption strong { color: var(--afd-step); font-weight: 700; }

    .afd-skel { background: linear-gradient(90deg, #f3f4f6 25%, #eceff3 37%, #f3f4f6 63%); background-size: 400% 100%; animation: afdShimmer 1.3s ease infinite; border: 0; }
    .afd-skel-kpi { height: 6.75rem; }
    .afd-skel-chart { height: 18rem; }

    @keyframes afdFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes afdGrowY { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes afdGrowX { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes afdDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes afdFade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes afdPop { 0% { opacity: 0; transform: scale(0); } 70% { opacity: 1; transform: scale(1.3); } 100% { opacity: 1; transform: scale(1); } }
    @keyframes afdStageIn { from { opacity: 0; transform: translateY(12px) scale(0.92); } to { opacity: 1; transform: none; } }
    @keyframes afdProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes afdTitleIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes afdShine { from { transform: translateX(-120%); } to { transform: translateX(120%); } }
    @keyframes afdGhostWave { 0%, 100% { transform: scaleY(0.55); opacity: 0.55; } 50% { transform: scaleY(1); opacity: 1; } }
    @keyframes afdShimmer { from { background-position: 100% 50%; } to { background-position: 0 50%; } }
    .afd-anim .afd-card { animation: afdFadeUp 560ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; animation-delay: var(--afd-delay, 0ms); }
    .afd-play .afd-anim-bar { transform-box: fill-box; transform-origin: bottom; animation: afdGrowY 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--afd-delay, 200ms); }
    .afd-play .afd-anim-line { stroke-dasharray: 1; animation: afdDraw 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms both; }
    .afd-play .afd-anim-area { animation: afdFade 900ms ease 700ms both; }
    .afd-play .afd-anim-fade { animation: afdFade 500ms ease 900ms both; }
    .afd-play .afd-anim-dot { transform-box: fill-box; transform-origin: center; animation: afdPop 420ms ease both; animation-delay: var(--afd-delay, 300ms); }
    .afd-play .afd-anim-x, .afd-anim #afd_funnel .afd-anim-x { transform-origin: left; animation: afdGrowX 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--afd-delay, 350ms); }
    .afd-play .afd-anim-stage { animation: afdStageIn 620ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--afd-delay, 120ms); }
    .afd-tooltip { min-width: 8.5rem; transition: opacity 120ms ease; }
    .afd svg text { font-family: inherit; font-variant-numeric: tabular-nums; }
    @media (prefers-reduced-motion: reduce) {
      .afd *, .afd { animation: none !important; transition: none !important; }
    }
  `;
  document.head.append(style);
}
