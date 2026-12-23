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
 * untuk tahap alur. Teks tidak pernah memakai warna seri.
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

const STYLE_ID = "pmh-style";

/** Gaya dan animasi Beranda Mitra, dipasang sekali. */
export function ensurePartnerHomeStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
.pmh-anim .pmh-rise { animation: pmh-rise .62s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--pmh-d, 0ms); }
@keyframes pmh-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.pmh-bar { transform-box: fill-box; transform-origin: 50% 100%; transition: fill .18s ease; }
.pmh-anim .pmh-bar { animation: pmh-grow .75s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--pmh-d, 0ms); }
@keyframes pmh-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.pmh-anim .pmh-cap { animation: pmh-fade .4s ease both; animation-delay: var(--pmh-d, 0ms); }
@keyframes pmh-fade { from { opacity: 0; } to { opacity: 1; } }
.pmh-funnel-fill { transform-origin: 0 50%; }
.pmh-anim .pmh-funnel-fill { animation: pmh-grow-x .9s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--pmh-d, 0ms); }
@keyframes pmh-grow-x { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.pmh-hero { position: relative; isolation: isolate; overflow: hidden; color: #fff;
  background: radial-gradient(120% 90% at 100% 0%, rgba(234,182,118,.28), transparent 55%),
              linear-gradient(150deg, #0d3f58 0%, #145a7c 48%, #1e81b0 100%); }
.pmh-hero::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.16) 46%, transparent 62%);
  transform: translateX(-120%); }
.pmh-anim .pmh-hero::after { animation: pmh-sheen 1.6s .5s cubic-bezier(.4,0,.2,1) both; }
@keyframes pmh-sheen { to { transform: translateX(120%); } }
.pmh-route { position: absolute; inset: auto 0 0 0; z-index: -1; width: 100%; height: 70%; pointer-events: none; }
.pmh-route path { fill: none; stroke: rgba(234,182,118,.42); stroke-width: 1.25; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; }
.pmh-route path + path { stroke: rgba(255,255,255,.12); }
.pmh-anim .pmh-route path { animation: pmh-draw 2.2s .2s cubic-bezier(.45,0,.2,1) both; }
@keyframes pmh-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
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
@media (prefers-reduced-motion: reduce) {
  .pmh-anim .pmh-rise, .pmh-anim .pmh-bar, .pmh-anim .pmh-cap, .pmh-anim .pmh-funnel-fill,
  .pmh-anim .pmh-hero::after, .pmh-anim .pmh-route path { animation: none !important; }
}`;
  document.head.append(style);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

/** Angka naik dari 0 ke nilainya (sekali, saat data pertama tampil). */
export function countUp(node, to, format, { animate = true, delay = 120, duration = 1000 } = {}) {
  const target = Number(to) || 0;
  if (!animate || target === 0 || typeof requestAnimationFrame !== "function") {
    node.textContent = format(target);
    return;
  }
  const start = performance.now() + delay;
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
    title: "Klik link 30 hari terakhir",
    caption: range,
    value: `${formatCount(total)} klik`,
    valueId: "partner_home_clicks_chart_total",
  });
  const note = total === 0
    ? "Belum ada yang membuka link Anda dalam 30 hari terakhir. Bagikan link di atas untuk mulai."
    : `${formatCount(registered)} showroom mendaftar dalam periode yang sama. Sentuh batang untuk melihat rinciannya.`;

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
  const pad = { top: 22, right: 6, bottom: 24, left: 30 };
  const plotH = 132;
  const height = pad.top + plotH + pad.bottom;
  const plotW = Math.max(120, width - pad.left - pad.right);
  const max = Math.max(0, ...rows.map((row) => Number(row.clicks) || 0));
  const ticks = niceTicks(Math.max(1, max), 3);
  const top = ticks[ticks.length - 1] || 1;
  const y = (value) => pad.top + plotH - (value / top) * plotH;
  const slot = plotW / Math.max(1, rows.length);
  const barW = Math.max(3, Math.min(24, slot - Math.max(2, slot * 0.34)));

  const svg = svgNode("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img" });
  drawGrid(svg, ticks, y, pad.left, pad.left + plotW, formatCount);

  const bars = [];
  const maxIndex = rows.reduce((best, row, index) => ((Number(row.clicks) || 0) > (Number(rows[best]?.clicks) || 0) ? index : best), 0);
  rows.forEach((row, index) => {
    const value = Number(row.clicks) || 0;
    const x = pad.left + slot * index + (slot - barW) / 2;
    const delay = animate ? `${180 + index * 22}ms` : "0ms";
    if (value > 0) {
      const barTop = y(value);
      const bar = svgNode("path", { d: roundedTopBar(x, barTop, barW, pad.top + plotH - barTop), fill: PMH_COLOR.clicks, class: "pmh-bar" });
      bar.style.setProperty("--pmh-d", delay);
      svg.append(bar);
      bars[index] = bar;
    } else {
      // Hari tanpa klik tetap terlihat sebagai garis pendek di dasar.
      svg.append(svgNode("rect", { x, y: pad.top + plotH - 2, width: barW, height: 2, rx: 1, fill: PMH_COLOR.stub }));
    }
  });

  if (max > 0) {
    const row = rows[maxIndex];
    const cx = pad.left + slot * maxIndex + slot / 2;
    const cap = svgNode("text", {
      x: Math.min(Math.max(cx, pad.left + 10), pad.left + plotW - 10),
      y: y(Number(row.clicks)) - 7,
      "text-anchor": "middle",
      "font-size": 10.5,
      "font-weight": 800,
      fill: PMH_COLOR.ink,
      class: "pmh-cap",
    });
    cap.textContent = formatCount(row.clicks);
    cap.style.setProperty("--pmh-d", animate ? "900ms" : "0ms");
    svg.append(cap);
  }

  svg.append(svgNode("line", { x1: pad.left, x2: pad.left + plotW, y1: pad.top + plotH, y2: pad.top + plotH, stroke: PMH_COLOR.baseline, "stroke-width": 1 }));
  const labelAt = [0, 10, 20, rows.length - 1].filter((index, position, list) => index >= 0 && index < rows.length && list.indexOf(index) === position);
  labelAt.forEach((index) => {
    const cx = pad.left + slot * index + slot / 2;
    const anchor = index === 0 ? "start" : index === rows.length - 1 ? "end" : "middle";
    const label = svgNode("text", {
      x: anchor === "start" ? pad.left : anchor === "end" ? pad.left + plotW : cx,
      y: height - 6,
      "text-anchor": anchor,
      "font-size": 10,
      fill: PMH_COLOR.ink2,
    });
    label.textContent = index === rows.length - 1 ? "Hari ini" : shortDay(rows[index].date);
    svg.append(label);
  });

  return attachHover(svg, {
    count: rows.length,
    slotRect: (index) => ({ x: pad.left + slot * index, width: slot, top: pad.top, height: plotH }),
    anchor: (index) => ({ x: pad.left + slot * index + slot / 2, y: y(Number(rows[index].clicks) || 0) }),
    onActive: (index) => bars.forEach((bar, i) => bar?.setAttribute("fill", i === index ? PMH_COLOR.clicksActive : PMH_COLOR.clicks)),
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
  const range = rows.length ? `${monthLong(rows[0].month)} – ${monthLong(rows[rows.length - 1].month)}` : "";

  const card = chartCard({
    id: "partner_home_commission_chart",
    title: "Komisi 6 bulan terakhir",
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
    const delay = animate ? `${200 + index * 90}ms` : "0ms";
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
    cap.style.setProperty("--pmh-d", animate ? "900ms" : "0ms");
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
  const head = document.createElement("div");
  head.className = "grid min-w-0 gap-0.5";
  head.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Dari klik sampai bayar"),
    text("p", "text-xs text-[var(--pb-text-muted)]", "Sejak akun Mitra Anda dibuat"),
  );
  const list = document.createElement("ol");
  list.className = "grid min-w-0 gap-3";
  steps.forEach((step, index) => {
    const item = document.createElement("li");
    item.id = `partner_home_funnel_${step.key}`;
    item.className = "grid min-w-0 gap-1.5";
    const top = document.createElement("div");
    top.className = "flex min-w-0 items-baseline justify-between gap-3";
    const share = index > 0 && clicks > 0 ? `${percent(step.value / clicks)} dari klik` : "";
    const label = document.createElement("span");
    label.className = "min-w-0 truncate text-xs font-bold text-[var(--pb-text)]";
    label.textContent = step.label;
    const value = document.createElement("span");
    value.className = "flex shrink-0 items-baseline gap-2";
    const number = text("strong", "text-base font-black text-[var(--pb-text-strong)]", "");
    countUp(number, step.value, formatCount, { animate, delay: 250 + index * 120 });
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
    fill.style.setProperty("--pmh-d", animate ? `${250 + index * 140}ms` : "0ms");
    track.append(fill);
    item.append(top, track);
    list.append(item);
  });

  const conversion = steps[1].value > 0 ? `${percent(steps[2].value / steps[1].value)} showroom yang mendaftar sudah membayar paket.` : "Belum ada showroom yang mendaftar dari link Anda.";
  card.append(
    head,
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
  return "pmh-rise grid min-w-0 gap-3 rounded-[1.5rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-5 shadow-[0_10px_30px_rgba(47,42,38,0.07)]";
}

function chartCard({ id, title, caption, value, valueId }) {
  const card = document.createElement("section");
  card.id = id;
  card.className = cardClass();
  const head = document.createElement("div");
  head.className = "flex min-w-0 items-start justify-between gap-3";
  const titles = document.createElement("div");
  titles.className = "grid min-w-0 gap-0.5";
  titles.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", title),
    text("p", "truncate text-xs text-[var(--pb-text-muted)]", caption),
  );
  const figure = text("strong", "shrink-0 text-base font-black text-[var(--pb-text-strong)]", value);
  figure.id = valueId;
  head.append(titles, figure);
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
      node.querySelectorAll(".pmh-bar, .pmh-cap").forEach((el) => el.style.setProperty("animation", "none"));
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

/* Untuk tes unit. */
export const __test = { niceTicks, percent };
