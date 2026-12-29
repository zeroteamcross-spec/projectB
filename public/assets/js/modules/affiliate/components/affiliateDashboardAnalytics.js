import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { LEDGER_STATUS_LABELS } from "../../../utils/affiliateLedgerText.js";

/*
 * Grafik Dashboard marketing: kartu angka, slider grafik (klik harian,
 * komisi bulanan, status komisi, link terpopuler) dan corong konversi.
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
};

const STATUS_ITEMS = [
  { key: "accrued", icon: "wallet" },
  { key: "pending", icon: "clock" },
  { key: "paid_out", icon: "circleCheck" },
  { key: "voided", icon: "circleXmark" },
];

const STYLE_ID = "afd-analytics-style";
const SLIDE_INTERVAL = 3500;

// Animasi masuk hanya diputar sekali, saat data pertama kali tampil.
let ANIMATE = false;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

export function AffiliateDashboardAnalytics({ stats = null, state = "loading", onRetry = null, animate = false, landingPath = "" } = {}) {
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
  const landings = Array.isArray(stats.top_landings) ? stats.top_landings : [];
  const totals = stats.totals ?? {};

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
        title: "Status komisi",
        subtitle: "Komposisi nilai semua komisi Anda",
        period: "Semua waktu",
        build: () => [statusSlide(statuses)],
      },
      {
        key: "links",
        tab: "Link",
        title: "Link terpopuler",
        subtitle: "Halaman yang paling sering dibuka dari link Anda",
        period: "Semua waktu",
        build: () => [landingList(landings, landingPath)],
      },
    ]),
    funnelCard(totals, statuses),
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
    nodes.push(responsiveChart((width) => dailyBarChart(daily, width)));
  }
  nodes.push(dataTable("Tabel klik per hari", ["Tanggal", "Klik"], daily.map((row) => [dayLong(row.date), number(row.clicks)])));
  return nodes;
}

function dailyBarChart(daily, width) {
  const height = 190;
  const pad = { top: 14, right: 4, bottom: 26, left: 28 };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const maxValue = Math.max(1, ...daily.map((row) => Number(row.clicks ?? 0)));
  const ticks = niceTicks(maxValue);
  const top = ticks[ticks.length - 1];
  const y = (value) => pad.top + plotH - (value / top) * plotH;

  const wrap = chartWrap();
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Grafik klik per hari" });
  const defs = svgNode("defs", {});
  const gradient = svgNode("linearGradient", { id: "afdBarFill", x1: 0, y1: 0, x2: 0, y2: 1 });
  gradient.append(
    svgNode("stop", { offset: "0%", "stop-color": "#4f9bf0" }),
    svgNode("stop", { offset: "100%", "stop-color": COLOR.clicks }),
  );
  defs.append(gradient);
  svg.append(defs);
  drawGrid(svg, ticks, y, pad.left, width - pad.right, number);

  const step = plotW / Math.max(1, daily.length);
  const barW = Math.max(4, Math.min(18, step - 6));
  const hover = svgNode("rect", { y: pad.top, height: plotH, width: step, rx: 6, fill: "#f1f5f9", opacity: 0 });
  svg.append(hover);

  daily.forEach((row, index) => {
    const value = Number(row.clicks ?? 0);
    const cx = pad.left + step * index + step / 2;
    const isToday = index === daily.length - 1;
    if (value > 0) {
      const bar = svgNode("path", { d: roundedTopBar(cx - barW / 2, y(value), barW, y(0) - y(value)), fill: isToday ? COLOR.transactions : "url(#afdBarFill)", class: "afd-anim-bar" });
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
      showTooltip(wrap, cx, y(value), dayLong(row.date), [["Klik", number(value), isToday ? COLOR.transactions : COLOR.clicks]]);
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

/* ---------- Slide status komisi ---------- */

function statusSlide(statuses) {
  const wrap = document.createElement("div");
  wrap.className = "afd-split";
  const items = STATUS_ITEMS.map((item) => ({
    ...item,
    label: LEDGER_STATUS_LABELS[item.key] ?? item.key,
    color: COLOR[item.key],
    amount: Number(statuses[item.key]?.amount ?? 0),
    count: Number(statuses[item.key]?.count ?? 0),
  }));
  const sum = items.reduce((total, item) => total + item.amount, 0);
  const count = items.reduce((total, item) => total + item.count, 0);

  const size = 132;
  const radius = 52;
  const svg = svgNode("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, role: "img", "aria-label": "Diagram donat status komisi" });
  const group = svgNode("g", { class: "afd-anim-donut" });
  group.append(svgNode("circle", { cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: "#f3f4f6", "stroke-width": 14 }));
  let offset = 0;
  const visible = items.filter((item) => item.amount > 0);
  const gap = visible.length > 1 ? 1.2 : 0;
  visible.forEach((item) => {
    const pct = (item.amount / Math.max(1, sum)) * 100;
    const length = Math.max(0.1, pct - gap);
    group.append(svgNode("circle", {
      cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: item.color, "stroke-width": 14, "stroke-linecap": "butt",
      pathLength: 100, "stroke-dasharray": `${length} ${100 - length}`, "stroke-dashoffset": -offset,
      transform: `rotate(-90 ${size / 2} ${size / 2})`,
    }));
    offset += pct;
  });
  svg.append(group);
  const center = document.createElement("div");
  center.className = "afd-donut-center";
  center.append(
    textNode("p", "text-base font-bold tabular-nums text-gray-950", `Rp ${compactRupiah(sum)}`),
    textNode("p", "text-[11px] text-gray-500", `${number(count)} komisi`),
  );
  const donut = document.createElement("div");
  donut.className = "afd-donut";
  donut.append(svg, center);

  const list = document.createElement("ul");
  list.className = "grid min-w-0 gap-2.5";
  if (sum === 0) {
    list.append(emptyNote("Belum ada komisi. Komisi tercatat saat pembeli dari link Anda membayar booking."));
  }
  items.forEach((item) => {
    if (sum === 0) return;
    const percent = Math.round((item.amount / sum) * 100);
    const li = document.createElement("li");
    li.id = `afd_status_${item.key}`;
    li.className = "grid min-w-0 gap-1.5";
    const head = document.createElement("div");
    head.className = "flex min-w-0 items-center justify-between gap-2 text-xs";
    const label = document.createElement("span");
    label.className = "flex min-w-0 items-center gap-1.5 font-semibold leading-4 text-gray-700";
    const icon = createIcon(item.icon, { className: "h-3.5 w-3.5 shrink-0" });
    icon.style.color = item.color;
    label.append(icon, textNode("span", "min-w-0 break-words", item.label));
    head.append(label, textNode("span", "shrink-0 font-semibold tabular-nums text-gray-900", `${percent}%`));
    const amount = textNode("p", "text-[11px] tabular-nums text-gray-500", `${formatCurrency(item.amount)} · ${number(item.count)} komisi`);
    const track = document.createElement("div");
    track.className = "h-1.5 w-full overflow-hidden rounded-full bg-gray-100";
    const fill = document.createElement("span");
    fill.className = "afd-anim-x block h-full rounded-full";
    fill.style.width = `${percent}%`;
    fill.style.background = item.color;
    track.append(fill);
    li.append(head, track, amount);
    list.append(li);
  });

  wrap.append(donut, list);
  return wrap;
}

/* ---------- Slide link terpopuler ---------- */

function landingList(landings, landingPath) {
  const wrap = document.createElement("div");
  wrap.className = "grid min-w-0 gap-3";
  if (!landings.length) {
    wrap.append(emptyNote("Belum ada link yang diklik."));
    return wrap;
  }
  const rows = mergeLandings(landings, landingPath);
  const max = Math.max(1, ...rows.map((row) => Number(row.clicks ?? 0)));
  const palette = [COLOR.clicks, COLOR.commission, COLOR.transactions, "#7c4ddb", COLOR.pending];
  const list = document.createElement("ol");
  list.className = "grid min-w-0 gap-3";
  rows.forEach((row, index) => {
    const meta = row.meta;
    const li = document.createElement("li");
    li.id = `afd_landing_${index + 1}`;
    li.className = "afd-landing grid min-w-0 items-center gap-3";
    const rank = textNode("span", "afd-landing-rank", String(index + 1));
    rank.style.setProperty("--afd-rank", palette[index % palette.length]);
    const body = document.createElement("div");
    body.className = "grid min-w-0 gap-1";
    const head = document.createElement("div");
    head.className = "flex min-w-0 items-center justify-between gap-2 text-xs";
    const name = textNode("span", "min-w-0 truncate font-semibold text-gray-800", meta.label);
    name.title = row.landing_url;
    head.append(name, textNode("span", "shrink-0 font-semibold tabular-nums text-gray-900", `${number(row.clicks)} klik`));
    const track = document.createElement("div");
    track.className = "h-2 w-full overflow-hidden rounded-full bg-gray-100";
    const fill = document.createElement("span");
    fill.className = "afd-anim-x block h-full rounded-full";
    fill.style.width = `${Math.max(4, (Number(row.clicks ?? 0) / max) * 100)}%`;
    fill.style.background = palette[index % palette.length];
    fill.style.setProperty("--afd-delay", `${300 + index * 90}ms`);
    track.append(fill);
    body.append(head, track);
    if (meta.detail) {
      body.append(textNode("span", "truncate text-[11px] text-gray-400", meta.detail));
    }
    li.append(rank, body);
    list.append(li);
  });
  wrap.append(list);
  return wrap;
}

/**
 * Link yang sama dengan parameter berbeda (mis. ?utm=wa) dihitung satu
 * baris: jumlah kliknya digabung, lalu diurutkan lagi.
 */
export function mergeLandings(landings, landingPath = "") {
  const byKey = new Map();
  (Array.isArray(landings) ? landings : []).forEach((row) => {
    const meta = describeLanding(row.landing_url, landingPath);
    const key = meta.detail || meta.label;
    const current = byKey.get(key);
    if (current) {
      current.clicks += Number(row.clicks ?? 0);
    } else {
      byKey.set(key, { landing_url: row.landing_url, clicks: Number(row.clicks ?? 0), meta });
    }
  });
  return [...byKey.values()].sort((a, b) => b.clicks - a.clicks);
}

/** Nama yang mudah dibaca untuk link yang diklik (link utama / link mobil). */
export function describeLanding(url, landingPath = "") {
  let path = String(url ?? "");
  try {
    path = decodeURIComponent(new URL(path, "https://carlynk.id").pathname);
  } catch (error) {
    // Biarkan teks aslinya.
  }
  const base = (() => {
    try {
      return decodeURIComponent(String(landingPath ?? ""));
    } catch (error) {
      return String(landingPath ?? "");
    }
  })().replace(/\/+$/, "");
  const clean = path.replace(/\/+$/, "") || "/";
  const car = clean.match(/\/cars\/([^/]+)$/);
  if (car) {
    return { label: `Detail mobil #${car[1]}`, detail: clean };
  }
  if (base && clean === base) {
    return { label: "Katalog (link utama)", detail: clean };
  }
  return { label: clean, detail: "" };
}

/* ---------- Corong konversi ---------- */

function funnelCard(totals, statuses) {
  const node = document.createElement("section");
  node.id = "afd_funnel";
  node.className = "afd-card grid min-w-0 gap-4 p-4";
  const head = document.createElement("header");
  head.className = "flex min-w-0 items-start justify-between gap-2";
  const titles = document.createElement("div");
  titles.className = "grid min-w-0 gap-0.5";
  titles.append(
    textNode("h2", "text-base font-bold text-gray-950", "Perjalanan pembeli"),
    textNode("p", "text-xs text-gray-500", "Dari klik link sampai komisi dibayar"),
  );
  head.append(titles, textNode("span", "afd-period", "Semua waktu"));
  node.append(head);

  const clicks = Number(totals.clicks ?? 0);
  const transactions = Number(totals.transactions ?? 0);
  const paid = Number(statuses.paid_out?.count ?? 0);
  if (clicks === 0 && transactions === 0) {
    node.append(emptyNote("Belum ada klik. Angka di sini terisi begitu link Anda mulai dibuka."));
    return node;
  }

  const steps = [
    { key: "clicks", label: "Klik link", value: clicks, icon: "link", color: COLOR.clicks },
    { key: "transactions", label: "Transaksi", value: transactions, icon: "transaction", color: COLOR.transactions },
    { key: "paid", label: "Komisi dibayar", value: paid, icon: "circleCheck", color: COLOR.paid_out },
  ];
  // Tiap langkah satu baris yang rata: ikon, nama, angka, lalu batang yang
  // panjangnya dibanding jumlah klik, dan persentase dari langkah sebelumnya.
  // Persen paling tinggi 100%: transaksi bisa lebih banyak dari klik (satu
  // pembeli bertransaksi berkali-kali, atau transaksi dicatat showroom).
  const share = (part, whole) => percentText(Math.min(100, (part / whole) * 100));
  const captions = [
    () => "Berapa kali link Anda dibuka",
    () => (clicks > 0 ? [share(transactions, clicks), " dari klik"] : "Belum ada klik"),
    () => (transactions > 0 ? [share(paid, transactions), " dari transaksi"] : "Belum ada transaksi"),
  ];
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
    const head = document.createElement("div");
    head.className = "flex min-w-0 items-baseline justify-between gap-3";
    head.append(
      textNode("span", "min-w-0 truncate text-[13px] font-semibold text-gray-800", step.label),
      textNode("strong", "shrink-0 text-base font-bold tabular-nums text-gray-950", number(step.value)),
    );
    const track = document.createElement("div");
    track.className = "afd-funnel-track";
    const fill = document.createElement("span");
    fill.className = "afd-funnel-fill afd-anim-x";
    fill.style.width = `${clicks > 0 ? Math.min(100, (step.value / clicks) * 100) : 0}%`;
    fill.style.setProperty("--afd-delay", `${250 + index * 150}ms`);
    track.append(fill);
    const caption = document.createElement("p");
    caption.className = "afd-funnel-caption";
    const text = captions[index]();
    if (Array.isArray(text)) {
      caption.append(textNode("strong", "", text[0]), document.createTextNode(text[1]));
    } else {
      caption.textContent = text;
    }
    body.append(head, track, caption);
    li.append(icon, body);
    list.append(li);
  });
  node.append(list);
  return node;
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
    .afd-slider-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.4rem; }
    .afd-slider-tab { position: relative; display: flex; min-width: 0; min-height: 2.35rem; align-items: center; justify-content: center; overflow: hidden; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 28%, transparent); background: color-mix(in srgb, var(--pb-btn-primary-from, #1e81b0) 9%, #ffffff); padding: 0.4rem 0.5rem 0.5rem; font-size: 0.75rem; font-weight: 700; color: var(--pb-btn-primary-to, #0a5f9e); transition: background-color 180ms, color 180ms, box-shadow 180ms, transform 180ms; }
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

    .afd-split { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 1rem; align-items: center; }
    .afd-donut { position: relative; justify-self: center; width: 132px; height: 132px; }
    @media (max-width: 359px) { .afd-split { grid-template-columns: minmax(0, 1fr); } }
    .afd-donut svg { width: 100%; height: 100%; }
    .afd-donut-center { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }

    .afd-landing { grid-template-columns: 1.75rem minmax(0, 1fr); }
    .afd-landing-rank { display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.6rem; font-size: 12px; font-weight: 800; color: var(--afd-rank); background: color-mix(in srgb, var(--afd-rank) 13%, white); }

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
    @keyframes afdDonut { from { opacity: 0; transform: rotate(-140deg) scale(0.6); } to { opacity: 1; transform: none; } }
    @keyframes afdProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes afdTitleIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes afdShimmer { from { background-position: 100% 50%; } to { background-position: 0 50%; } }
    .afd-anim .afd-card { animation: afdFadeUp 560ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards; animation-delay: var(--afd-delay, 0ms); }
    .afd-play .afd-anim-bar { transform-box: fill-box; transform-origin: bottom; animation: afdGrowY 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--afd-delay, 200ms); }
    .afd-play .afd-anim-line { stroke-dasharray: 1; animation: afdDraw 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms both; }
    .afd-play .afd-anim-area { animation: afdFade 900ms ease 700ms both; }
    .afd-play .afd-anim-fade { animation: afdFade 500ms ease 900ms both; }
    .afd-play .afd-anim-dot { transform-box: fill-box; transform-origin: center; animation: afdPop 420ms ease both; animation-delay: var(--afd-delay, 300ms); }
    .afd-play .afd-anim-x, .afd-anim #afd_funnel .afd-anim-x { transform-origin: left; animation: afdGrowX 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--afd-delay, 350ms); }
    .afd-play .afd-anim-donut { transform-box: fill-box; transform-origin: center; animation: afdDonut 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
    .afd-tooltip { min-width: 8.5rem; transition: opacity 120ms ease; }
    .afd svg text { font-family: inherit; font-variant-numeric: tabular-nums; }
    @media (prefers-reduced-motion: reduce) {
      .afd *, .afd { animation: none !important; transition: none !important; }
    }
  `;
  document.head.append(style);
}
