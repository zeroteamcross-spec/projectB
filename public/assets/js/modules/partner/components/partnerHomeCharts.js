import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { text } from "./partnerAccountLayout.js";

/*
 * Grafik Beranda Mitra (/mitra): klik link 30 hari, komisi 6 bulan, dan
 * alur klik → mendaftar → bayar. Angkanya dari GET /api/partner/me/stats
 * dan /summary. Tiap grafik punya tooltip (sentuh, arahkan, atau panah
 * keyboard) dan tabel tersembunyi untuk pembaca layar.
 *
 * Warna lolos uji palet (mode terang, permukaan putih): biru #257de0 dan
 * hijau #008a17 untuk dua seri komisi; gradasi biru #84b9f3 → #1757ac
 * untuk tahap alur; hijau #008a17 dan kuning #f2a600 untuk status showroom;
 * garis tren kotak angka biru, oranye, hijau tosca, kuning (urutan palet).
 * Warna yang kontrasnya di bawah 3:1 selalu disertai angka tertulis dan
 * tabel tersembunyi. Teks tidak pernah memakai warna seri.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export const PMH_COLOR = {
  clicks: "#257de0",
  clicksActive: "#1757ac",
  accrued: "#257de0",
  paid_out: "#008a17",
  grid: "#ece7e0",
  baseline: "#c9c0b5",
  stub: "#e7e0d6",
  ink: "#2f2a26",
  ink2: "#6f665e",
};
const FUNNEL_COLORS = ["#84b9f3", "#338ced", "#1757ac"];
const STATUS_COLORS = { paid: "#008a17", unpaid: "#f2a600" };

/** Warna garis tren di kotak angka Beranda. */
export const PMH_TREND = { clicks: "#257de0", registered: "#f47230", paid: "#00b894", month: "#f2a600" };

/** Nada hiasan kartu: latar ikon (gradasi) dan cahaya lembut di pojok kartu. */
export const PMH_TONES = {
  blue: { chip: "linear-gradient(135deg,#43a3e8,#17698f)", tint: "rgba(37,125,224,.16)", glow: "rgba(23,105,143,.45)", soft: "#eaf3fd", ink: "#17598f" },
  orange: { chip: "linear-gradient(135deg,#f9a06d,#d2541a)", tint: "rgba(244,114,48,.15)", glow: "rgba(210,84,26,.4)", soft: "#fef0e7", ink: "#9a3d0b" },
  green: { chip: "linear-gradient(135deg,#34c9a2,#00866b)", tint: "rgba(0,184,148,.16)", glow: "rgba(0,134,107,.4)", soft: "#e6f7f2", ink: "#00664f" },
  gold: { chip: "linear-gradient(135deg,#f7c552,#cf8a04)", tint: "rgba(242,166,0,.17)", glow: "rgba(207,138,4,.4)", soft: "#fdf4dc", ink: "#7a4f00" },
  navy: { chip: "linear-gradient(135deg,#1e81b0,#0d3f58)", tint: "rgba(13,63,88,.13)", glow: "rgba(13,63,88,.45)", soft: "#e8eff4", ink: "#0d3f58" },
  sand: { chip: "linear-gradient(135deg,#eec08a,#c0843d)", tint: "rgba(234,182,118,.24)", glow: "rgba(192,132,61,.4)", soft: "#fbf1e4", ink: "#7d5220" },
};

const STYLE_ID = "pmh-style";

/** Gaya dan animasi Beranda Mitra, dipasang sekali. */
export function ensurePartnerHomeStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
/* Kartu (.pmh-rise) diam di bingkai awal sampai terlihat di layar (.pmh-in),
   lalu semua animasi di dalamnya jalan. Hanya opacity dan transform. */
.pmh-anim .pmh-rise:not(.pmh-in), .pmh-anim .pmh-rise:not(.pmh-in)::after,
.pmh-anim .pmh-rise:not(.pmh-in) * { animation-play-state: paused !important; }
.pmh-anim .pmh-rise { animation: pmh-rise .4s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: var(--pmh-cd, 0ms); }
@keyframes pmh-rise { from { opacity: 0; transform: translateY(14px) scale(.985); } }
.pmh-anim .pmh-item { animation: pmh-rise .32s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + 60ms + var(--pmh-i, 0) * 35ms); }
.pmh-bar { transform-box: fill-box; transform-origin: 50% 100%; transition: fill .18s ease; }
.pmh-anim .pmh-bar { animation: pmh-grow .5s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 0ms)); }
@keyframes pmh-grow { from { transform: scaleY(0); } }
.pmh-anim .pmh-cap { animation: pmh-fade .3s ease backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 0ms)); }
@keyframes pmh-fade { from { opacity: 0; } }
.pmh-funnel-fill { transform-origin: 0 50%; }
.pmh-anim .pmh-funnel-fill { animation: pmh-grow-x .55s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 0ms)); }
@keyframes pmh-grow-x { from { transform: scaleX(0); } }
.pmh-hero { position: relative; isolation: isolate; overflow: hidden; color: #fff;
  background: radial-gradient(120% 90% at 100% 0%, rgba(234,182,118,.28), transparent 55%),
              linear-gradient(150deg, #0d3f58 0%, #145a7c 48%, #1e81b0 100%); }
.pmh-hero::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.16) 46%, transparent 62%);
  transform: translateX(-120%); }
.pmh-anim .pmh-hero::after { animation: pmh-sheen 1s .25s cubic-bezier(.4,0,.2,1) backwards; }
@keyframes pmh-sheen { from { transform: translateX(-120%); } to { transform: translateX(120%); } }
.pmh-route { position: absolute; inset: auto 0 0 0; z-index: -1; width: 100%; height: 70%; pointer-events: none; }
.pmh-route path { fill: none; stroke: rgba(234,182,118,.42); stroke-width: 1.25; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; }
.pmh-route path + path { stroke: rgba(255,255,255,.12); }
.pmh-anim .pmh-route path { animation: pmh-draw 1.2s .1s cubic-bezier(.45,0,.2,1) backwards; }
@keyframes pmh-draw { from { stroke-dashoffset: 1; } }
.pmh-tile { transition: transform .18s ease, box-shadow .18s ease; }
.pmh-tile:active { transform: scale(.98); }
.pmh-tip { position: absolute; z-index: 5; min-width: 9.5rem; max-width: 14rem; pointer-events: none;
  border-radius: .9rem; border: 1px solid rgba(11,11,11,.08); background: #fff; padding: .55rem .7rem;
  box-shadow: 0 12px 28px rgba(15,23,42,.16); font-size: .72rem; line-height: 1.35; color: ${PMH_COLOR.ink};
  transition: opacity .12s ease; }
.pmh-tip[hidden] { display: none; }
.pmh-tip-row { display: flex; align-items: center; gap: .45rem; margin-top: .2rem; color: ${PMH_COLOR.ink2}; }
.pmh-tip-row strong { color: ${PMH_COLOR.ink}; font-weight: 800; }
.pmh-key { display: inline-block; width: .75rem; height: 2px; border-radius: 2px; flex: none; }
.pmh-chart svg { display: block; overflow: visible; touch-action: pan-y; }
.pmh-chart svg:focus { outline: none; }
.pmh-chart svg:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 4px; border-radius: .5rem; }
.pmh-num { font-variant-numeric: tabular-nums; }
.pmh-card { position: relative; overflow: hidden; isolation: isolate; }
.pmh-card::before { content: ""; position: absolute; z-index: -1; top: -90px; right: -70px; width: 240px; height: 240px; border-radius: 9999px;
  background: radial-gradient(closest-side, var(--pmh-tint, rgba(30,129,176,.12)), transparent); pointer-events: none; }
.pmh-chip { display: grid; place-items: center; flex: none; color: #fff; background: var(--pmh-chip-bg);
  box-shadow: 0 8px 16px -8px var(--pmh-chip-glow, rgba(23,105,143,.5)), inset 0 1px 0 rgba(255,255,255,.28); }
.pmh-mark { position: absolute; right: -6px; bottom: -10px; opacity: .09; pointer-events: none; }
.pmh-line { stroke-dasharray: 1; stroke-dashoffset: 0; }
.pmh-anim .pmh-line { animation: pmh-draw .8s cubic-bezier(.45,0,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 120ms)); }
.pmh-anim .pmh-area { animation: pmh-fade .45s ease backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 120ms) + 300ms); }
.pmh-dot { transform-box: fill-box; transform-origin: center; }
.pmh-anim .pmh-dot { animation: pmh-pop .35s cubic-bezier(.2,.8,.2,1.4) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 120ms) + 700ms); }
@keyframes pmh-pop { from { transform: scale(0); } }
.pmh-anim .pmh-ring-arc { animation: pmh-ring .8s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 120ms)); }
@keyframes pmh-ring { from { stroke-dashoffset: 100; } }
.pmh-seg { transform-origin: 0 50%; }
.pmh-anim .pmh-seg { animation: pmh-grow-x .5s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--pmh-cd, 0ms) + var(--pmh-d, 100ms)); }
.pmh-seg:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .pmh-anim .pmh-rise, .pmh-anim .pmh-item, .pmh-anim .pmh-bar, .pmh-anim .pmh-cap, .pmh-anim .pmh-funnel-fill,
  .pmh-anim .pmh-hero::after, .pmh-anim .pmh-route path, .pmh-anim .pmh-line, .pmh-anim .pmh-area,
  .pmh-anim .pmh-dot, .pmh-anim .pmh-ring-arc, .pmh-anim .pmh-seg { animation: none !important; }
}`;
  document.head.append(style);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

const pendingCounts = new WeakMap();

/**
 * Angka naik dari 0 ke nilainya. Nilai akhirnya langsung ditulis; hitungan
 * baru diputar saat kartunya terlihat (revealOnView), sekali saja.
 */
export function countUp(node, to, format, { animate = true, delay = 60, duration = 650 } = {}) {
  const target = Number(to) || 0;
  node.textContent = format(target);
  if (!animate || target === 0 || typeof requestAnimationFrame !== "function") {
    return;
  }
  node.setAttribute("data-pmh-count", "");
  pendingCounts.set(node, (extraDelay = 0) => {
    const start = performance.now() + delay + extraDelay;
    node.textContent = format(0);
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - (1 - t) ** 3;
      node.textContent = format(t >= 1 ? target : Math.round(target * eased));
      if (t < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  });
}

function runCounts(container, extraDelay) {
  container.querySelectorAll("[data-pmh-count]").forEach((node) => {
    node.removeAttribute("data-pmh-count");
    const run = pendingCounts.get(node);
    pendingCounts.delete(node);
    run?.(extraDelay);
  });
}

/**
 * Memutar animasi tiap kartu (.pmh-rise) saat kartu itu masuk layar. Kartu
 * yang terlihat bersamaan muncul berurutan dengan jeda 45 ms. Satu
 * IntersectionObserver untuk semua kartu; kartu yang sudah tampil tidak
 * diamati lagi. Mengembalikan fungsi untuk berhenti mengamati.
 */
export function revealOnView(root) {
  const cards = [...root.querySelectorAll(".pmh-rise")];
  const show = (card, order) => {
    const delay = Math.min(order, 4) * 45;
    card.style.setProperty("--pmh-cd", `${delay}ms`);
    card.classList.add("pmh-in");
    runCounts(card, delay);
  };
  if (typeof IntersectionObserver !== "function") {
    cards.forEach((card) => show(card, 0));
    return () => {};
  }
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      .forEach((entry, order) => {
        observer.unobserve(entry.target);
        show(entry.target, order);
      });
  }, { threshold: 0.01 });
  cards.forEach((card) => observer.observe(card));
  return () => observer.disconnect();
}

export function formatCount(value) {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
}

/** 1.500.000 → "1,5 jt", 50.000 → "50 rb". Untuk sumbu dan label di atas batang. */
export function compactRupiah(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) {
    return `${trimDecimal(n / 1_000_000)} jt`;
  }
  if (n >= 1_000) {
    return `${trimDecimal(n / 1_000)} rb`;
  }
  return formatCount(n);
}

function trimDecimal(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value);
}

export function shortDay(value) {
  const parts = dateParts(value);
  return parts ? `${parts.d} ${MONTHS[parts.m]}` : "-";
}

export function longDay(value) {
  const parts = dateParts(value);
  if (!parts) {
    return "-";
  }
  const weekday = new Date(Date.UTC(parts.y, parts.m, parts.d)).getUTCDay();
  return `${DAYS[weekday]}, ${parts.d} ${MONTHS_LONG[parts.m]} ${parts.y}`;
}

function monthShort(key) {
  const match = /^(\d{4})-(\d{2})/.exec(String(key ?? ""));
  return match ? MONTHS[Number(match[2]) - 1] : "-";
}

export function monthLong(key) {
  const match = /^(\d{4})-(\d{2})/.exec(String(key ?? ""));
  return match ? `${MONTHS_LONG[Number(match[2]) - 1]} ${match[1]}` : "-";
}

function dateParts(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  return match ? { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) } : null;
}

/* ---------- Grafik klik 30 hari ---------- */

/** Kartu "Klik link 30 hari terakhir": satu batang per hari. */
export function clicksChartCard(daily = [], { animate = false } = {}) {
  const rows = Array.isArray(daily) ? daily : [];
  const total = rows.reduce((sum, row) => sum + (Number(row.clicks) || 0), 0);
  const registered = rows.reduce((sum, row) => sum + (Number(row.registered) || 0), 0);
  const range = rows.length ? `${shortDay(rows[0].date)} – ${shortDay(rows[rows.length - 1].date)}` : "";

  const card = chartCard({
    id: "partner_home_clicks_chart",
    icon: "link",
    tone: "blue",
    title: "Klik link 30 hari terakhir",
    caption: range,
    value: `${formatCount(total)} klik`,
    valueId: "partner_home_clicks_chart_total",
  });
  const note = total === 0
    ? "Belum ada yang membuka link Anda dalam 30 hari terakhir. Bagikan link di atas untuk mulai."
    : `${formatCount(registered)} showroom mendaftar dalam periode yang sama. Sentuh grafik untuk melihat rincian per hari.`;

  card.body.append(responsiveChart((width) => drawClicks(rows, width, animate), "Grafik klik link Mitra per hari, 30 hari terakhir"));
  card.append(
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", note),
    dataTable("Klik link per hari", ["Tanggal", "Klik", "Mendaftar", "Lunas bayar"], rows.map((row) => [
      longDay(row.date), formatCount(row.clicks), formatCount(row.registered), formatCount(row.paid),
    ])),
  );
  return card;
}

function drawClicks(rows, width, animate) {
  const pad = { top: 24, right: 12, bottom: 24, left: 30 };
  const plotH = 140;
  const height = pad.top + plotH + pad.bottom;
  const plotW = Math.max(120, width - pad.left - pad.right);
  const values = rows.map((row) => Number(row.clicks) || 0);
  const max = Math.max(0, ...values);
  const ticks = niceTicks(Math.max(1, max), 3);
  const top = ticks[ticks.length - 1] || 1;
  const base = pad.top + plotH;
  const y = (value) => base - (value / top) * plotH;
  const step = plotW / Math.max(1, rows.length - 1);
  const x = (index) => pad.left + step * index;
  const points = values.map((value, index) => [x(index), y(value)]);

  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img" });
  const gradientId = `pmh_clicks_wash_${Math.random().toString(36).slice(2, 8)}`;
  const defs = svgNode("defs");
  const gradient = svgNode("linearGradient", { id: gradientId, x1: 0, x2: 0, y1: 0, y2: 1 });
  gradient.append(svgNode("stop", { offset: "0%", "stop-color": PMH_COLOR.clicks, "stop-opacity": 0.2 }), svgNode("stop", { offset: "100%", "stop-color": PMH_COLOR.clicks, "stop-opacity": 0 }));
  defs.append(gradient);
  svg.append(defs);
  drawGrid(svg, ticks, y, pad.left, pad.left + plotW, formatCount);

  const delay = animate ? "100ms" : "0ms";
  if (rows.length > 1) {
    const line = smoothPath(points);
    const area = svgNode("path", { d: `${line} L${x(rows.length - 1).toFixed(1)},${base} L${x(0).toFixed(1)},${base} Z`, fill: `url(#${gradientId})`, class: "pmh-area" });
    area.style.setProperty("--pmh-d", delay);
    const stroke = svgNode("path", { d: line, fill: "none", stroke: PMH_COLOR.clicks, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, class: "pmh-line" });
    stroke.style.setProperty("--pmh-d", delay);
    svg.append(area, stroke);
  }
  svg.append(svgNode("line", { x1: pad.left, x2: pad.left + plotW, y1: base, y2: base, stroke: PMH_COLOR.baseline, "stroke-width": 1 }));

  // Titik akhir (hari ini) dan titik tertinggi, dengan cincin putih 2px.
  const marks = [rows.length - 1];
  const maxIndex = values.indexOf(max);
  if (max > 0 && maxIndex !== rows.length - 1) marks.push(maxIndex);
  marks.forEach((index) => {
    if (index < 0) return;
    const dot = svgNode("circle", { cx: x(index), cy: y(values[index]), r: 4, fill: PMH_COLOR.clicks, stroke: "#fff", "stroke-width": 2, class: "pmh-dot" });
    dot.style.setProperty("--pmh-d", delay);
    svg.append(dot);
  });
  if (max > 0) {
    const cap = svgNode("text", {
      x: Math.min(Math.max(x(maxIndex), pad.left + 10), pad.left + plotW - 6),
      y: y(max) - 9,
      "text-anchor": "middle",
      "font-size": 10.5,
      "font-weight": 800,
      fill: PMH_COLOR.ink,
      class: "pmh-cap",
    });
    cap.textContent = formatCount(max);
    cap.style.setProperty("--pmh-d", animate ? "650ms" : "0ms");
    svg.append(cap);
  }

  const labelAt = [0, 10, 20, rows.length - 1].filter((index, position, list) => index >= 0 && index < rows.length && list.indexOf(index) === position);
  labelAt.forEach((index) => {
    const anchor = index === 0 ? "start" : index === rows.length - 1 ? "end" : "middle";
    const label = svgNode("text", { x: x(index), y: height - 6, "text-anchor": anchor, "font-size": 10, fill: PMH_COLOR.ink2 });
    label.textContent = index === rows.length - 1 ? "Hari ini" : shortDay(rows[index].date);
    svg.append(label);
  });

  // Garis bantu tegak dan titik yang mengikuti jari atau penunjuk.
  const crosshair = svgNode("line", { x1: 0, x2: 0, y1: pad.top, y2: base, stroke: PMH_COLOR.ink2, "stroke-width": 1, opacity: 0 });
  const focusDot = svgNode("circle", { cx: 0, cy: 0, r: 4.5, fill: PMH_COLOR.clicksActive, stroke: "#fff", "stroke-width": 2, opacity: 0 });
  svg.append(crosshair, focusDot);

  return attachHover(svg, {
    count: rows.length,
    slotRect: (index) => ({ x: x(index) - step / 2, width: step, top: pad.top, height: plotH }),
    anchor: (index) => ({ x: x(index), y: y(values[index]) }),
    onActive: (index) => {
      const on = index !== null && index !== undefined;
      crosshair.setAttribute("opacity", on ? "0.35" : "0");
      focusDot.setAttribute("opacity", on ? "1" : "0");
      if (on) {
        crosshair.setAttribute("x1", x(index));
        crosshair.setAttribute("x2", x(index));
        focusDot.setAttribute("cx", x(index));
        focusDot.setAttribute("cy", y(values[index]));
      }
    },
    content: (index) => {
      const row = rows[index];
      return {
        title: longDay(row.date),
        rows: [
          { color: PMH_COLOR.clicks, value: formatCount(row.clicks), label: "klik" },
          { value: formatCount(row.registered), label: "showroom mendaftar" },
          { value: formatCount(row.paid), label: "lunas bayar" },
        ],
      };
    },
    initial: rows.length - 1,
  });
}

/* ---------- Grafik komisi 6 bulan ---------- */

/** Kartu "Komisi 6 bulan terakhir": batang bertumpuk per bulan tercatat. */
export function commissionChartCard(monthly = [], { animate = false } = {}) {
  const rows = Array.isArray(monthly) ? monthly : [];
  const sum = (row) => (Number(row.accrued) || 0) + (Number(row.paid_out) || 0);
  const total = rows.reduce((acc, row) => acc + sum(row), 0);
  const range = rows.length ? `${monthShort(rows[0].month)} – ${monthShort(rows[rows.length - 1].month)} ${String(rows[rows.length - 1].month).slice(0, 4)}` : "";

  const card = chartCard({
    id: "partner_home_commission_chart",
    icon: "wallet",
    tone: "green",
    title: "Komisi 6 bulan",
    caption: range,
    value: formatCurrency(total),
    valueId: "partner_home_commission_chart_total",
  });
  card.body.append(
    legend([
      { color: PMH_COLOR.accrued, label: "Belum ditransfer" },
      { color: PMH_COLOR.paid_out, label: "Sudah ditransfer" },
    ]),
    responsiveChart((width) => drawCommission(rows, width, animate), "Grafik komisi Mitra per bulan, 6 bulan terakhir"),
  );
  card.append(
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", total === 0
      ? "Komisi muncul di sini setelah showroom dari link Anda membayar paket pertamanya."
      : "Komisi dihitung pada bulan pembayaran showroom. Sentuh batang untuk melihat rinciannya."),
    dataTable("Komisi per bulan", ["Bulan", "Belum ditransfer", "Sudah ditransfer", "Jumlah komisi"], rows.map((row) => [
      monthLong(row.month), formatCurrency(row.accrued), formatCurrency(row.paid_out), formatCount(row.count),
    ])),
  );
  return card;
}

function drawCommission(rows, width, animate) {
  const pad = { top: 22, right: 6, bottom: 24, left: 40 };
  const plotH = 132;
  const height = pad.top + plotH + pad.bottom;
  const plotW = Math.max(120, width - pad.left - pad.right);
  const totals = rows.map((row) => (Number(row.accrued) || 0) + (Number(row.paid_out) || 0));
  const max = Math.max(0, ...totals);
  const ticks = niceTicks(Math.max(1, max), 3);
  const top = ticks[ticks.length - 1] || 1;
  const y = (value) => pad.top + plotH - (value / top) * plotH;
  const slot = plotW / Math.max(1, rows.length);
  const barW = Math.min(24, Math.max(8, slot * 0.42));
  const base = pad.top + plotH;

  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img" });
  drawGrid(svg, ticks, y, pad.left, pad.left + plotW, compactRupiah);

  const groups = [];
  rows.forEach((row, index) => {
    const paidOut = Number(row.paid_out) || 0;
    const accrued = Number(row.accrued) || 0;
    const x = pad.left + slot * index + (slot - barW) / 2;
    const delay = animate ? `${60 + index * 50}ms` : "0ms";
    const group = svgNode("g", { class: "pmh-bar" });
    group.style.setProperty("--pmh-d", delay);
    if (paidOut + accrued <= 0) {
      svg.append(svgNode("rect", { x, y: base - 2, width: barW, height: 2, rx: 1, fill: PMH_COLOR.stub }));
      return;
    }
    // Sudah ditransfer di bawah, belum ditransfer di atasnya, dipisah celah 2px.
    const paidTop = y(paidOut);
    const gap = paidOut > 0 && accrued > 0 ? 2 : 0;
    if (paidOut > 0) {
      const heightPaid = base - paidTop;
      group.append(accrued > 0
        ? svgNode("rect", { x, y: paidTop, width: barW, height: Math.max(1, heightPaid), fill: PMH_COLOR.paid_out })
        : svgNode("path", { d: roundedTopBar(x, paidTop, barW, heightPaid), fill: PMH_COLOR.paid_out }));
    }
    if (accrued > 0) {
      const accruedTop = y(paidOut + accrued);
      const bottom = paidOut > 0 ? paidTop - gap : base;
      group.append(svgNode("path", { d: roundedTopBar(x, accruedTop, barW, Math.max(1, bottom - accruedTop)), fill: PMH_COLOR.accrued }));
    }
    svg.append(group);
    groups[index] = group;
  });

  // Label di atas batang: hanya bulan tertinggi dan bulan ini.
  const maxIndex = totals.indexOf(max);
  [...new Set([maxIndex, rows.length - 1])].forEach((index) => {
    if (index < 0 || !(totals[index] > 0)) {
      return;
    }
    const cap = svgNode("text", {
      x: pad.left + slot * index + slot / 2,
      y: y(totals[index]) - 7,
      "text-anchor": "middle",
      "font-size": 10.5,
      "font-weight": 800,
      fill: PMH_COLOR.ink,
      class: "pmh-cap",
    });
    cap.textContent = compactRupiah(totals[index]);
    cap.style.setProperty("--pmh-d", animate ? "450ms" : "0ms");
    svg.append(cap);
  });

  svg.append(svgNode("line", { x1: pad.left, x2: pad.left + plotW, y1: base, y2: base, stroke: PMH_COLOR.baseline, "stroke-width": 1 }));
  rows.forEach((row, index) => {
    const label = svgNode("text", { x: pad.left + slot * index + slot / 2, y: height - 6, "text-anchor": "middle", "font-size": 10, fill: PMH_COLOR.ink2 });
    label.textContent = monthShort(row.month);
    svg.append(label);
  });

  return attachHover(svg, {
    count: rows.length,
    slotRect: (index) => ({ x: pad.left + slot * index, width: slot, top: pad.top, height: plotH }),
    anchor: (index) => ({ x: pad.left + slot * index + slot / 2, y: y(totals[index]) }),
    onActive: (index) => groups.forEach((group, i) => group?.setAttribute("opacity", index === null || i === index ? "1" : "0.55")),
    content: (index) => {
      const row = rows[index];
      return {
        title: `${monthLong(row.month)} · ${formatCurrency(totals[index])}`,
        rows: [
          { color: PMH_COLOR.accrued, value: formatCurrency(row.accrued), label: "belum ditransfer" },
          { color: PMH_COLOR.paid_out, value: formatCurrency(row.paid_out), label: "sudah ditransfer" },
          { value: formatCount(row.count), label: "komisi" },
        ],
      };
    },
    initial: rows.length - 1,
  });
}

/* ---------- Alur klik → mendaftar → bayar ---------- */

/** Kartu alur: berapa klik yang menjadi showroom mendaftar dan membayar. */
export function funnelCard(summary = {}, { animate = false } = {}) {
  const steps = [
    { key: "clicks", label: "Klik link", value: Number(summary.total_clicks) || 0 },
    { key: "registered", label: "Showroom mendaftar", value: Number(summary.showrooms_registered) || 0 },
    { key: "paid", label: "Sudah bayar paket", value: Number(summary.showrooms_paid) || 0 },
  ];
  const max = Math.max(1, ...steps.map((step) => step.value));
  const clicks = steps[0].value;

  const card = document.createElement("section");
  card.id = "partner_home_funnel_card";
  card.className = cardClass();
  tintCard(card, "navy");
  const head = sectionTitle({ icon: "chart", tone: "navy", title: "Dari klik sampai bayar", subtitle: "Sejak akun Mitra Anda dibuat" });
  const registered = steps[1].value;
  const rings = document.createElement("div");
  rings.id = "partner_home_funnel_rings";
  rings.className = "grid min-w-0 grid-cols-2 gap-2.5";
  [
    { key: "click_to_signup", label: "Showroom mendaftar", ratio: clicks > 0 ? registered / clicks : 0, note: `${formatCount(registered)} dari ${formatCount(clicks)} klik`, color: FUNNEL_COLORS[1] },
    { key: "signup_to_paid", label: "Transaksi Sukses", ratio: registered > 0 ? steps[2].value / registered : 0, note: `${formatCount(steps[2].value)} dari ${formatCount(registered)} showroom`, color: FUNNEL_COLORS[2] },
  ].forEach((item, index) => {
    const box = document.createElement("div");
    box.id = `partner_home_funnel_ring_${item.key}`;
    box.className = "pmh-item grid min-w-0 justify-items-center gap-2 rounded-[1.1rem] bg-[#eef5fd] px-2 py-3.5 text-center";
    box.style.setProperty("--pmh-i", String(index));
    const words = document.createElement("div");
    words.className = "grid min-w-0 gap-0.5";
    words.append(text("span", "text-xs font-black leading-tight text-[var(--pb-text-strong)]", item.label), text("span", "text-[11px] leading-tight text-[var(--pb-text-muted)]", item.note));
    box.append(ring({ ratio: item.ratio, color: item.color, track: "#cce3fd", size: 66, stroke: 7, label: percent(item.ratio), animate, delay: 120 + index * 100 }), words);
    rings.append(box);
  });
  const list = document.createElement("ol");
  list.className = "grid min-w-0 gap-3";
  steps.forEach((step, index) => {
    const item = document.createElement("li");
    item.id = `partner_home_funnel_${step.key}`;
    item.className = "pmh-item grid min-w-0 gap-1.5";
    item.style.setProperty("--pmh-i", String(index + 2));
    const top = document.createElement("div");
    top.className = "flex min-w-0 items-baseline justify-between gap-3";
    const share = index > 0 && clicks > 0 ? `${percent(step.value / clicks)} dari klik` : "";
    const label = document.createElement("span");
    label.className = "min-w-0 truncate text-xs font-bold text-[var(--pb-text)]";
    label.textContent = step.label;
    const value = document.createElement("span");
    value.className = "flex shrink-0 items-baseline gap-2";
    const number = text("strong", "text-base font-black text-[var(--pb-text-strong)]", "");
    countUp(number, step.value, formatCount, { animate, delay: 80 + index * 80 });
    value.append(number);
    if (share) {
      value.append(text("span", "text-[11px] font-semibold text-[var(--pb-text-muted)]", share));
    }
    top.append(label, value);

    const track = document.createElement("div");
    track.className = "h-3 min-w-0 overflow-hidden rounded-[4px] bg-[#f1ebe3]";
    const fill = document.createElement("div");
    fill.className = "pmh-funnel-fill h-full rounded-r-[4px]";
    const ratio = step.value > 0 ? Math.max(0.02, step.value / max) : 0;
    fill.style.width = `${(ratio * 100).toFixed(1)}%`;
    fill.style.background = FUNNEL_COLORS[index];
    fill.style.setProperty("--pmh-d", animate ? `${100 + index * 90}ms` : "0ms");
    track.append(fill);
    item.append(top, track);
    list.append(item);
  });

  const conversion = steps[1].value > 0 ? `${percent(steps[2].value / steps[1].value)} showroom yang mendaftar sudah membayar paket.` : "Belum ada showroom yang mendaftar dari link Anda.";
  card.append(
    head,
    rings,
    list,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", conversion),
    dataTable("Alur klik sampai bayar", ["Tahap", "Jumlah"], steps.map((step) => [step.label, formatCount(step.value)])),
  );
  return card;
}

function percent(ratio) {
  const value = Math.max(0, Number(ratio) || 0) * 100;
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: value > 0 && value < 10 ? 1 : 0 }).format(value)}%`;
}

/* ---------- Bagian umum ---------- */

export function cardClass() {
  return "pmh-rise pmh-card grid min-w-0 gap-3.5 rounded-[1.5rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-5 shadow-[0_12px_32px_rgba(47,42,38,0.08)]";
}

/** Cahaya lembut berwarna di pojok kanan atas kartu. */
export function tintCard(card, tone = "blue") {
  card.style.setProperty("--pmh-tint", (PMH_TONES[tone] ?? PMH_TONES.blue).tint);
  return card;
}

/** Ikon dalam kotak bergradasi. */
export function toneChip(icon, tone = "blue", size = "md") {
  const colors = PMH_TONES[tone] ?? PMH_TONES.blue;
  const chip = document.createElement("span");
  chip.className = `pmh-chip ${size === "sm" ? "h-8 w-8 rounded-[0.7rem]" : size === "lg" ? "h-11 w-11 rounded-[0.95rem]" : "h-9 w-9 rounded-[0.8rem]"}`;
  chip.style.setProperty("--pmh-chip-bg", colors.chip);
  chip.style.setProperty("--pmh-chip-glow", colors.glow);
  chip.setAttribute("aria-hidden", "true");
  chip.append(createIcon(icon, { className: size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4" }));
  return chip;
}

/** Judul kartu: ikon bergradasi, judul, keterangan, dan isi kanan (angka atau tautan). */
export function sectionTitle({ icon, tone = "blue", title, subtitle = "", aside = null }) {
  const head = document.createElement("div");
  head.className = "flex min-w-0 items-center gap-3";
  const titles = document.createElement("div");
  titles.className = "grid min-w-0 flex-1 gap-0.5";
  titles.append(text("h2", "truncate text-sm font-black text-[var(--pb-text-strong)]", title));
  if (subtitle) {
    titles.append(text("p", "truncate text-xs text-[var(--pb-text-muted)]", subtitle));
  }
  head.append(toneChip(icon, tone), titles);
  if (aside) {
    head.append(aside);
  }
  return head;
}

function chartCard({ id, icon = "chart", tone = "blue", title, caption, value, valueId }) {
  const card = document.createElement("section");
  card.id = id;
  card.className = cardClass();
  tintCard(card, tone);
  const figure = text("strong", "shrink-0 text-base font-black text-[var(--pb-text-strong)]", value);
  figure.id = valueId;
  const head = sectionTitle({ icon, tone, title, subtitle: caption, aside: figure });
  const body = document.createElement("div");
  body.className = "pmh-chart grid min-w-0 gap-2";
  card.append(head, body);
  card.body = body;
  return card;
}

function legend(entries) {
  const list = document.createElement("ul");
  list.className = "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1";
  entries.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "flex items-center gap-1.5 text-[11px] font-semibold text-[var(--pb-text-muted)]";
    const swatch = document.createElement("span");
    swatch.className = "inline-block h-2.5 w-2.5 rounded-[3px]";
    swatch.style.background = entry.color;
    item.append(swatch, text("span", "", entry.label));
    list.append(item);
  });
  return list;
}

/**
 * Grafik SVG yang mengikuti lebar kartunya: digambar ulang saat lebar
 * berubah (tanpa animasi lagi).
 */
function responsiveChart(draw, label) {
  const wrap = document.createElement("div");
  wrap.className = "relative min-w-0";
  let lastWidth = 0;
  let drawn = false;
  let animateOnce = true;
  const paint = () => {
    const width = Math.round(wrap.clientWidth);
    if (!width || width === lastWidth) {
      return;
    }
    lastWidth = width;
    const node = draw(width);
    node.setAttribute("aria-label", label);
    if (drawn && !animateOnce) {
      node.querySelectorAll(".pmh-bar, .pmh-cap, .pmh-line, .pmh-area, .pmh-dot").forEach((el) => el.style.setProperty("animation", "none"));
    }
    animateOnce = false;
    drawn = true;
    wrap.replaceChildren(node);
  };
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => {
      if (!wrap.isConnected) {
        observer.disconnect();
        return;
      }
      paint();
    });
    observer.observe(wrap);
  } else {
    requestAnimationFrame(paint);
  }
  return wrap;
}

/**
 * Tooltip satu batang: arahkan atau sentuh batangnya (area sentuh selebar
 * slot), atau fokus grafiknya lalu tekan panah kiri/kanan.
 */
function attachHover(svg, { count, slotRect, anchor, content, onActive, initial }) {
  const frame = document.createElement("div");
  frame.className = "relative min-w-0";
  const tip = document.createElement("div");
  tip.className = "pmh-tip";
  tip.hidden = true;
  tip.setAttribute("role", "status");
  let active = null;
  let pinned = false;

  const show = (index) => {
    if (index === null || index < 0 || index >= count) {
      return;
    }
    active = index;
    onActive?.(index);
    const data = content(index);
    const title = document.createElement("div");
    title.className = "font-extrabold";
    title.textContent = data.title;
    tip.replaceChildren(title, ...data.rows.map((row) => {
      const line = document.createElement("div");
      line.className = "pmh-tip-row";
      if (row.color) {
        const key = document.createElement("span");
        key.className = "pmh-key";
        key.style.background = row.color;
        line.append(key);
      }
      const value = document.createElement("strong");
      value.textContent = row.value;
      line.append(value, document.createTextNode(row.label));
      return line;
    }));
    tip.hidden = false;
    const point = anchor(index);
    const width = Number(svg.getAttribute("width")) || frame.clientWidth;
    const tipWidth = tip.offsetWidth || 160;
    const left = Math.min(Math.max(point.x - tipWidth / 2, 0), Math.max(0, width - tipWidth));
    tip.style.left = `${left}px`;
    tip.style.top = `${Math.max(0, point.y - (tip.offsetHeight || 64) - 12)}px`;
  };
  const hide = () => {
    active = null;
    pinned = false;
    onActive?.(null);
    tip.hidden = true;
  };

  for (let index = 0; index < count; index += 1) {
    const rect = slotRect(index);
    const hit = svgNode("rect", { x: rect.x, y: rect.top - 16, width: rect.width, height: rect.height + 16, fill: "transparent" });
    hit.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") show(index);
    });
    hit.addEventListener("pointerdown", (event) => {
      pinned = event.pointerType !== "mouse";
      show(index);
    });
    svg.append(hit);
  }
  svg.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !pinned) hide();
  });
  svg.setAttribute("tabindex", "0");
  svg.addEventListener("focus", () => show(active ?? initial));
  svg.addEventListener("blur", hide);
  svg.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const next = (active ?? initial) + (event.key === "ArrowLeft" ? -1 : 1);
      show(Math.min(count - 1, Math.max(0, next)));
    } else if (event.key === "Escape") {
      hide();
    }
  });
  // Sentuhan di luar grafik menutup tooltip yang dibuka dengan jari.
  const outside = (event) => {
    if (!frame.isConnected) {
      document.removeEventListener("pointerdown", outside, true);
      return;
    }
    if (pinned && !frame.contains(event.target)) hide();
  };
  document.addEventListener("pointerdown", outside, true);

  frame.append(svg, tip);
  return frame;
}

function drawGrid(svg, ticks, y, x1, x2, format) {
  ticks.forEach((tick) => {
    const yy = y(tick);
    if (tick > 0) {
      svg.append(svgNode("line", { x1, x2, y1: yy, y2: yy, stroke: PMH_COLOR.grid, "stroke-width": 1 }));
    }
    const label = svgNode("text", { x: x1 - 6, y: yy + 3.5, "text-anchor": "end", "font-size": 10, fill: PMH_COLOR.ink2, class: "pmh-num" });
    label.textContent = format(tick);
    svg.append(label);
  });
}

function dataTable(caption, headers, rows) {
  const table = document.createElement("table");
  table.className = "sr-only";
  const cap = document.createElement("caption");
  cap.textContent = caption;
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  headers.forEach((header) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = header;
    headRow.append(cell);
  });
  head.append(headRow);
  const body = document.createElement("tbody");
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    row.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      tr.append(cell);
    });
    body.append(tr);
  });
  table.append(cap, head, body);
  return table;
}

function niceTicks(max, count = 3) {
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

function svgNode(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === "class") {
      node.setAttribute("class", value);
    } else if (value !== undefined && value !== null) {
      node.setAttribute(key, String(value));
    }
  });
  return node;
}

/* ---------- Garis tren kecil, cincin, hari ramai, status showroom ---------- */

/** Garis tren kecil untuk kotak angka: garis 2px, cahaya tipis, titik akhir. */
export function sparkline(values = [], color = PMH_COLOR.clicks, { animate = false, label = "", delay = 150, height = 40, bleed = false } = {}) {
  const wrap = responsiveChart((width) => drawSpark(values, color, width, height, animate, delay, bleed), label);
  wrap.classList.add("pointer-events-none");
  return wrap;
}

function drawSpark(values, color, width, height, animate, delay, bleed = false) {
  const nums = (Array.isArray(values) ? values : []).map((value) => Number(value) || 0);
  const max = Math.max(0, ...nums);
  // bleed: garis menempel ke tepi kiri dan bawah kartu, isinya gradasi.
  const padLeft = bleed ? 0 : 5;
  const padRight = bleed ? 8 : 5;
  const padY = bleed ? 8 : 6;
  const bottom = bleed ? height - 6 : height - 2;
  const floor = bleed ? height : bottom;
  const x = (index) => padLeft + (nums.length <= 1 ? 0 : (index * (width - padLeft - padRight)) / (nums.length - 1));
  const y = (value) => (max > 0 ? padY + (bottom - padY) * (1 - value / max) : bottom - 1);
  const points = nums.map((value, index) => [x(index), y(value)]);
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img" });
  let fill = color;
  let fillOpacity = 0.12;
  if (bleed) {
    const id = `pmh_spark_${Math.random().toString(36).slice(2, 8)}`;
    const defs = svgNode("defs");
    const gradient = svgNode("linearGradient", { id, x1: 0, x2: 0, y1: 0, y2: 1 });
    gradient.append(svgNode("stop", { offset: "0%", "stop-color": color, "stop-opacity": 0.28 }), svgNode("stop", { offset: "100%", "stop-color": color, "stop-opacity": 0.02 }));
    defs.append(gradient);
    svg.append(defs);
    fill = `url(#${id})`;
    fillOpacity = 1;
  }
  if (points.length > 1) {
    const line = smoothPath(points);
    const area = svgNode("path", { d: `${line} L${x(nums.length - 1).toFixed(1)},${floor} L${x(0).toFixed(1)},${floor} Z`, fill, "fill-opacity": fillOpacity, class: "pmh-area" });
    const stroke = svgNode("path", { d: line, fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, class: "pmh-line" });
    const end = points[points.length - 1];
    const dot = svgNode("circle", { cx: end[0], cy: end[1], r: 4, fill: color, stroke: "#fff", "stroke-width": 2, class: "pmh-dot" });
    [area, stroke, dot].forEach((node) => node.style.setProperty("--pmh-d", animate ? `${delay}ms` : "0ms"));
    svg.append(area, stroke, dot);
  }
  return svg;
}

/** Cincin persen (0–1) dengan angka di tengah. */
export function ring({ ratio = 0, color = PMH_COLOR.clicks, track = "#e7e0d6", size = 60, stroke = 7, label = "", labelColor = PMH_COLOR.ink, animate = false, delay = 120 } = {}) {
  const value = Math.max(0, Math.min(1, Number(ratio) || 0));
  const center = size / 2;
  const radius = (size - stroke) / 2;
  const svg = svgNode("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true", class: "shrink-0" });
  svg.append(svgNode("circle", { cx: center, cy: center, r: radius, fill: "none", stroke: track, "stroke-width": stroke }));
  if (value > 0) {
    const arc = svgNode("circle", {
      cx: center, cy: center, r: radius, fill: "none", stroke: color, "stroke-width": stroke, "stroke-linecap": "round",
      pathLength: 100, "stroke-dasharray": 100, "stroke-dashoffset": (100 - value * 100).toFixed(2),
      transform: `rotate(-90 ${center} ${center})`, class: "pmh-ring-arc",
    });
    arc.style.setProperty("--pmh-d", animate ? `${delay}ms` : "0ms");
    svg.append(arc);
  }
  if (label) {
    const caption = svgNode("text", { x: center, y: center + size * 0.075, "text-anchor": "middle", "font-size": Math.round(size * 0.22), "font-weight": 800, fill: labelColor });
    caption.textContent = label;
    svg.append(caption);
  }
  return svg;
}

const WEEK = [
  { day: 1, short: "Sen", long: "Senin" },
  { day: 2, short: "Sel", long: "Selasa" },
  { day: 3, short: "Rab", long: "Rabu" },
  { day: 4, short: "Kam", long: "Kamis" },
  { day: 5, short: "Jum", long: "Jumat" },
  { day: 6, short: "Sab", long: "Sabtu" },
  { day: 0, short: "Min", long: "Minggu" },
];

/** Kartu "Hari paling ramai": jumlah klik per hari dalam seminggu, 30 hari terakhir. */
export function weekdayCard(daily = [], { animate = false } = {}) {
  const rows = WEEK.map((item) => ({ ...item, clicks: 0, days: 0 }));
  (Array.isArray(daily) ? daily : []).forEach((row) => {
    const parts = dateParts(row.date);
    if (!parts) return;
    const weekday = new Date(Date.UTC(parts.y, parts.m, parts.d)).getUTCDay();
    const target = rows.find((item) => item.day === weekday);
    target.clicks += Number(row.clicks) || 0;
    target.days += 1;
  });
  const max = Math.max(0, ...rows.map((row) => row.clicks));
  const topIndex = max > 0 ? rows.findIndex((row) => row.clicks === max) : -1;
  const figure = text("strong", "shrink-0 text-base font-black text-[var(--pb-text-strong)]", topIndex >= 0 ? rows[topIndex].long : "-");
  figure.id = "partner_home_weekday_top";

  const card = document.createElement("section");
  card.id = "partner_home_weekday_chart";
  card.className = cardClass();
  tintCard(card, "orange");
  const body = document.createElement("div");
  body.className = "pmh-chart grid min-w-0 gap-2";
  body.append(responsiveChart((width) => drawWeekdays(rows, topIndex, width, animate), "Grafik klik link per hari dalam seminggu, 30 hari terakhir"));
  card.append(
    sectionTitle({ icon: "calendar", tone: "orange", title: "Hari paling ramai", subtitle: "Klik per hari dalam seminggu, 30 hari", aside: figure }),
    body,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", topIndex >= 0
      ? `Link Anda paling sering dibuka hari ${rows[topIndex].long}. Bagikan ulang link di hari itu agar lebih banyak yang melihat.`
      : "Hari paling ramai muncul setelah link Anda dibuka."),
    dataTable("Klik per hari dalam seminggu", ["Hari", "Klik", "Jumlah hari"], rows.map((row) => [row.long, formatCount(row.clicks), formatCount(row.days)])),
  );
  return card;
}

function drawWeekdays(rows, topIndex, width, animate) {
  const pad = { top: 22, right: 4, bottom: 22, left: 4 };
  const plotH = 96;
  const height = pad.top + plotH + pad.bottom;
  const plotW = Math.max(120, width - pad.left - pad.right);
  const max = Math.max(1, ...rows.map((row) => row.clicks));
  const base = pad.top + plotH;
  const y = (value) => base - (value / max) * plotH;
  const slot = plotW / rows.length;
  const barW = Math.min(24, Math.max(10, slot * 0.46));
  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img" });
  const bars = [];
  rows.forEach((row, index) => {
    const bx = pad.left + slot * index + (slot - barW) / 2;
    // Hari teramai berwarna, hari lain abu-abu hangat (sorotan satu batang).
    const fill = index === topIndex ? PMH_COLOR.clicks : "#ddd4c8";
    if (row.clicks > 0) {
      const barTop = y(row.clicks);
      const bar = svgNode("path", { d: roundedTopBar(bx, barTop, barW, base - barTop), fill, class: "pmh-bar" });
      bar.style.setProperty("--pmh-d", animate ? `${60 + index * 40}ms` : "0ms");
      svg.append(bar);
      bars[index] = { bar, fill };
    } else {
      svg.append(svgNode("rect", { x: bx, y: base - 2, width: barW, height: 2, rx: 1, fill: PMH_COLOR.stub }));
    }
    const label = svgNode("text", { x: pad.left + slot * index + slot / 2, y: height - 5, "text-anchor": "middle", "font-size": 10, "font-weight": index === topIndex ? 800 : 500, fill: index === topIndex ? PMH_COLOR.ink : PMH_COLOR.ink2 });
    label.textContent = row.short;
    svg.append(label);
  });
  if (topIndex >= 0) {
    const cap = svgNode("text", { x: pad.left + slot * topIndex + slot / 2, y: y(rows[topIndex].clicks) - 7, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: PMH_COLOR.ink, class: "pmh-cap" });
    cap.textContent = formatCount(rows[topIndex].clicks);
    cap.style.setProperty("--pmh-d", animate ? "450ms" : "0ms");
    svg.append(cap);
  }
  svg.append(svgNode("line", { x1: pad.left, x2: pad.left + plotW, y1: base, y2: base, stroke: PMH_COLOR.baseline, "stroke-width": 1 }));
  return attachHover(svg, {
    count: rows.length,
    slotRect: (index) => ({ x: pad.left + slot * index, width: slot, top: pad.top, height: plotH }),
    anchor: (index) => ({ x: pad.left + slot * index + slot / 2, y: y(rows[index].clicks) }),
    onActive: (index) => bars.forEach((item, i) => item?.bar.setAttribute("fill", i === index ? PMH_COLOR.clicksActive : item.fill)),
    content: (index) => {
      const row = rows[index];
      const average = row.days ? row.clicks / row.days : 0;
      return {
        title: row.long,
        rows: [
          { color: PMH_COLOR.clicks, value: formatCount(row.clicks), label: `klik dari ${formatCount(row.days)} hari` },
          { value: new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(average), label: "klik rata-rata per hari" },
        ],
      };
    },
    initial: topIndex >= 0 ? topIndex : 0,
  });
}

/**
 * Batang status showroom bawaan: sudah bayar dan belum bayar, satu batang
 * utuh dibagi dua (angkanya tertulis di dalam bila muat).
 */
export function showroomStatusBar(summary = {}, { animate = false } = {}) {
  const registered = Number(summary?.showrooms_registered) || 0;
  const paid = Math.min(registered, Number(summary?.showrooms_paid) || 0);
  if (registered <= 0) {
    return null;
  }
  const parts = [
    { key: "paid", label: "Sudah bayar", value: paid, color: STATUS_COLORS.paid, ink: "#ffffff" },
    { key: "unpaid", label: "Belum bayar", value: registered - paid, color: STATUS_COLORS.unpaid, ink: "#0b0b0b" },
  ];
  const wrap = document.createElement("div");
  wrap.id = "partner_home_showroom_status";
  wrap.className = "grid min-w-0 gap-2";
  const bar = document.createElement("div");
  bar.className = "flex h-7 min-w-0 gap-[2px]";
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", parts.map((part) => `${part.label}: ${formatCount(part.value)} showroom (${percent(part.value / registered)})`).join(", "));
  parts.forEach((part, index) => {
    if (part.value <= 0) return;
    const share = part.value / registered;
    const block = document.createElement("div");
    block.id = `partner_home_showroom_status_${part.key}`;
    block.className = "pmh-seg flex min-w-0 items-center rounded-[4px] px-2.5 text-xs font-black";
    block.style.flex = `${part.value} 1 0`;
    block.style.background = part.color;
    block.style.color = part.ink;
    block.style.setProperty("--pmh-d", animate ? `${100 + index * 90}ms` : "0ms");
    block.tabIndex = 0;
    block.title = `${part.label}: ${formatCount(part.value)} showroom (${percent(share)})`;
    if (share >= 0.16) {
      block.textContent = formatCount(part.value);
    }
    bar.append(block);
  });
  const legendNode = legend(parts.filter((part) => part.value > 0).map((part) => ({ color: part.color, label: part.label })));
  wrap.append(bar, legendNode);
  return wrap;
}

/**
 * Garis melengkung halus lewat titik data (kurva monoton): tidak pernah
 * melewati nilai di atas atau bawah titiknya, jadi puncaknya tetap jujur.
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
    const third = dx[i] / 3;
    d += ` C${(x0 + third).toFixed(1)},${(y0 + tangent[i] * third).toFixed(1)} ${(x1 - third).toFixed(1)},${(y1 - tangent[i + 1] * third).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
}

/* Untuk tes unit. */
export const __test = { niceTicks, percent };
