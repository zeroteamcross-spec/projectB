import { Button } from "../../../ui/primitives/button.js";

const STYLE_ID = "pb-buyer-transaction-recap-style";
const LOAD_FAILED_NOTE = "Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";
const SVG_NS = "http://www.w3.org/2000/svg";
const SIZE = 132;
const STROKE = 18;
// Lama animasi pembuka seluruhnya (cincin + baris + hitungan), ms.
const PLAY_MS = 1700;

/**
 * Lima bagian donat, urut alur transaksi. Warnanya lolos uji palet
 * (buta warna, termasuk pasangan ujung-pangkal cincin Batal ↔ Menunggu
 * Pembayaran); nama + jumlah di sampingnya menjadi label tetapnya.
 */
export const RECAP_PARTS = [
  { key: "waiting", label: "Menunggu Pembayaran", color: "#f2a600" },
  { key: "booking", label: "Menunggu Pelunasan", color: "#257de0" },
  { key: "paid", label: "Lunas", color: "#00b894" },
  { key: "done", label: "Selesai", color: "#008a17" },
  { key: "cancel", label: "Batal", color: "#ec4647" },
];

const STATUS_PART = {
  pending_payment: "waiting",
  dp_paid: "booking",
  paid: "paid",
  completed: "done",
  cancelled: "cancel",
  expired: "cancel",
  returned: "cancel",
};

// Animasi pembuka diputar sekali per isi rekap; gambar ulang Beranda
// (favorit atau koleksi selesai dimuat) melanjutkannya, tidak mengulang.
const started = new Map();

/**
 * Rekap per bagian. Menunggu Pembayaran yang batas bayarnya lewat dihitung
 * Batal (di Riwayat tampil "Pembayaran Kadaluarsa"); status lain tidak
 * dihitung.
 */
export function summarizeTransactionRecap(transactions = [], now = Date.now()) {
  const counts = Object.fromEntries(RECAP_PARTS.map((part) => [part.key, 0]));
  (Array.isArray(transactions) ? transactions : []).forEach((transaction) => {
    let key = STATUS_PART[String(transaction?.transaction_status ?? "").toLowerCase()];
    if (key === "waiting" && isPast(transaction?.expires_at, now)) {
      key = "cancel";
    }
    if (key) {
      counts[key] += 1;
    }
  });
  const parts = RECAP_PARTS.map((part) => ({ ...part, count: counts[part.key] }));
  return { total: parts.reduce((sum, part) => sum + part.count, 0), parts };
}

/** Persen bulat; bagian kecil yang bukan nol tampil "<1%". */
export function recapPercent(count, total) {
  if (!total || !count) {
    return "0%";
  }
  const value = Math.round((count / total) * 100);
  return value === 0 ? "<1%" : `${value}%`;
}

/**
 * Kartu Rekap Transaksi di Beranda buyer: donat 5 status + daftar jumlah.
 * Ketuk bagian donat atau barisnya untuk menyorot; ketuk lagi untuk kembali.
 */
export function BuyerTransactionRecap({ transactions = [], loading = false, failed = false, onOpenHistory = null, onOpenCatalog = null } = {}) {
  ensureStyles();
  const summary = summarizeTransactionRecap(transactions);

  const section = document.createElement("section");
  section.id = "byrm_trx_recap";
  section.className = "byrm-section";
  section.append(sectionHead(summary.total > 0 ? onOpenHistory : null));

  const card = document.createElement("div");
  card.id = "byrm_trx_recap_card";
  card.className = "byrr";
  section.append(card);

  if (loading && !summary.total) {
    card.classList.add("byrr--loading");
    card.setAttribute("aria-busy", "true");
    card.append(chartBox(null), skeletonLegend());
    return section;
  }
  if (failed && !summary.total) {
    const note = document.createElement("p");
    note.className = "byrr-note";
    note.textContent = LOAD_FAILED_NOTE;
    card.append(note);
    return section;
  }

  if (!summary.total) {
    card.classList.add("byrr--empty");
    card.append(chartBox(summary), emptyBody(onOpenCatalog));
  } else {
    card.append(chartBox(summary), legend(summary));
    wireSelection(card, summary);
  }
  animate(card, JSON.stringify(summary.parts.map((part) => part.count)));
  return section;
}

function sectionHead(onOpenHistory) {
  const head = document.createElement("div");
  head.className = "byrm-section__head";
  const title = document.createElement("h2");
  title.className = "byrm-section__title";
  title.textContent = "Rekap Transaksi";
  head.append(title);
  if (onOpenHistory) {
    const link = document.createElement("button");
    link.id = "byrm_trx_recap_more_button";
    link.type = "button";
    link.className = "byrm-section__link";
    link.textContent = "Lihat Riwayat >";
    link.addEventListener("click", () => onOpenHistory());
    head.append(link);
  }
  return head;
}

/* ---------- Donat ---------- */

function chartBox(summary) {
  const box = document.createElement("div");
  box.className = "byrr-chart";
  const c = SIZE / 2;
  const r = (SIZE - STROKE) / 2;
  const svg = svgNode("svg", { width: SIZE, height: SIZE, viewBox: `0 0 ${SIZE} ${SIZE}` });
  const ring = svgNode("g", { class: "byrr-ring" });
  ring.append(svgNode("circle", { class: "byrr-track", cx: c, cy: c, r, fill: "none", "stroke-width": STROKE }));

  if (summary?.total) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Donat rekap transaksi: ${summary.parts.filter((part) => part.count).map((part) => `${part.count} ${part.label}`).join(", ")}`);
    const shown = summary.parts.filter((part) => part.count > 0);
    // Celah 2px antarbagian, dalam satuan pathLength 100.
    const gap = shown.length > 1 ? (2 / (2 * Math.PI * r)) * 100 : 0;
    let offset = 0;
    let delay = 260;
    shown.forEach((part) => {
      const share = (part.count / summary.total) * 100;
      const length = Math.max(0.6, share - gap);
      const arc = svgNode("circle", {
        class: "byrr-seg",
        cx: c,
        cy: c,
        r,
        fill: "none",
        stroke: part.color,
        "stroke-width": STROKE,
        pathLength: 100,
        "stroke-dasharray": `${length.toFixed(2)} 100`,
        transform: `rotate(${(-90 + offset * 3.6).toFixed(2)} ${c} ${c})`,
        "data-part": part.key,
      });
      arc.style.setProperty("--seg", length.toFixed(2));
      arc.style.setProperty("--d", `${delay}ms`);
      delay += Math.round(140 + share * 3);
      offset += share;
      ring.append(arc);
    });
  } else {
    svg.setAttribute("aria-hidden", "true");
  }
  svg.append(ring);

  const center = document.createElement("div");
  center.className = "byrr-center";
  if (summary) {
    const value = document.createElement("strong");
    value.id = "byrm_trx_recap_total";
    value.className = "byrr-total";
    value.dataset.count = String(summary.total);
    value.textContent = number(summary.total);
    const caption = document.createElement("span");
    caption.id = "byrm_trx_recap_caption";
    caption.className = "byrr-caption";
    caption.textContent = "transaksi";
    center.append(value, caption);
  }
  box.append(svg, center);
  return box;
}

/* ---------- Daftar jumlah (label tetap + tabel kecilnya) ---------- */

function legend(summary) {
  const list = document.createElement("ul");
  list.id = "byrm_trx_recap_legend";
  list.className = "byrr-legend";
  summary.parts.forEach((part, index) => {
    const item = document.createElement("li");
    const row = document.createElement("button");
    row.type = "button";
    row.id = `byrm_trx_recap_${part.key}`;
    row.className = "byrr-row";
    row.dataset.part = part.key;
    row.disabled = part.count === 0;
    row.setAttribute("aria-pressed", "false");
    row.style.setProperty("--c", part.color);
    row.style.setProperty("--i", String(index));
    row.style.setProperty("--w", `${part.count ? Math.max(3, (part.count / summary.total) * 100) : 0}%`);

    const dot = document.createElement("span");
    dot.className = "byrr-dot";
    dot.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.className = "byrr-name";
    name.textContent = part.label;
    const value = document.createElement("span");
    value.className = "byrr-value";
    const count = document.createElement("b");
    count.dataset.count = String(part.count);
    count.textContent = number(part.count);
    const pct = document.createElement("small");
    pct.textContent = recapPercent(part.count, summary.total);
    value.append(count, pct);
    const bar = document.createElement("span");
    bar.className = "byrr-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.append(document.createElement("i"));

    row.append(dot, name, value, bar);
    item.append(row);
    list.append(item);
  });
  return list;
}

function skeletonLegend() {
  const list = document.createElement("div");
  list.className = "byrr-legend";
  list.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 4; i += 1) {
    const line = document.createElement("span");
    line.className = "byrr-skeleton";
    list.append(line);
  }
  return list;
}

function emptyBody(onOpenCatalog) {
  const box = document.createElement("div");
  box.className = "byrr-empty";
  const text = document.createElement("p");
  text.id = "byrm_trx_recap_empty";
  text.textContent = "Belum ada transaksi";
  box.append(text);
  if (onOpenCatalog) {
    box.append(Button({ id: "byrm_trx_recap_catalog_button", label: "Cari Mobil", onClick: () => onOpenCatalog(), designHook: "shared.button.primary" }));
  }
  return box;
}

/* ---------- Sorot bagian ---------- */

function wireSelection(card, summary) {
  const total = card.querySelector("#byrm_trx_recap_total");
  const caption = card.querySelector("#byrm_trx_recap_caption");
  let selected = "";
  const select = (key) => {
    selected = selected === key ? "" : key;
    const part = summary.parts.find((item) => item.key === selected);
    card.toggleAttribute("data-selected", Boolean(part));
    card.querySelectorAll("[data-part]").forEach((node) => {
      const on = node.dataset.part === selected;
      node.classList.toggle("is-sel", on);
      if (node.tagName === "BUTTON") {
        node.setAttribute("aria-pressed", on ? "true" : "false");
      }
    });
    total.textContent = number(part ? part.count : summary.total);
    caption.textContent = part ? part.label : "transaksi";
    total.classList.remove("byrr-pop");
    void total.offsetWidth;
    total.classList.add("byrr-pop");
  };
  card.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-part]") : null;
    if (target && !target.disabled) {
      select(target.dataset.part);
    }
  });
}

/* ---------- Animasi pembuka ---------- */

function animate(card, signature) {
  if (reduceMotion()) {
    return;
  }
  const startedAt = started.get(signature);
  if (startedAt !== undefined) {
    const elapsed = Date.now() - startedAt;
    if (elapsed < PLAY_MS) {
      play(card, elapsed);
    }
    return;
  }
  card.classList.add("byrr--armed");
  const start = () => {
    if (!started.has(signature)) {
      started.set(signature, Date.now());
    }
    play(card, Date.now() - started.get(signature));
  };
  if (typeof IntersectionObserver !== "function") {
    requestAnimationFrame(start);
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      start();
    }
  }, { threshold: 0.35 });
  observer.observe(card);
  card.dispose = () => observer.disconnect();
}

function play(card, elapsed) {
  card.style.setProperty("--shift", `${-Math.round(elapsed)}ms`);
  card.classList.remove("byrr--armed");
  card.classList.add("byrr--play");
  card.querySelectorAll("[data-count]").forEach((node, index) => {
    countUp(node, Number(node.dataset.count) || 0, index === 0 ? 260 : 420 + index * 70, elapsed);
  });
}

function countUp(node, to, delay, elapsed) {
  const duration = 900;
  const begin = performance.now() - Math.max(0, elapsed - delay);
  const wait = Math.max(0, delay - elapsed);
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - begin - wait) / duration));
    const eased = 1 - (1 - t) ** 3;
    // Selama pengguna menyorot bagian, angka tengah tidak ditimpa.
    if (!(node.id === "byrm_trx_recap_total" && node.closest(".byrr")?.hasAttribute("data-selected"))) {
      node.textContent = number(Math.round(to * eased));
    }
    // Kartu hasil gambar ulang belum terpasang saat hitungan dimulai; hitungan
    // tetap jalan sampai selesai (paling lama PLAY_MS).
    if (t < 1) {
      requestAnimationFrame(step);
    }
  };
  step(performance.now());
}

/* ---------- Bantuan ---------- */

function isPast(value, now) {
  if (!value) {
    return false;
  }
  const time = Date.parse(value);
  return Number.isFinite(time) && time < now;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function reduceMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

function svgNode(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  return node;
}

function ensureStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byrr {
      position: relative;
      display: grid;
      grid-template-columns: ${SIZE}px minmax(0, 1fr);
      align-items: center;
      gap: 16px;
      padding: 16px;
      border-radius: 14px;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.05);
      overflow: hidden;
    }
    .byrr-chart { position: relative; width: ${SIZE}px; height: ${SIZE}px; }
    .byrr-chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .byrr-ring { transform-box: fill-box; transform-origin: center; }
    .byrr-track { stroke: #eef0f3; }
    .byrr-seg { cursor: pointer; transition: opacity 180ms ease, stroke-width 180ms ease; }
    .byrr[data-selected] .byrr-seg:not(.is-sel) { opacity: 0.22; }
    .byrr-seg.is-sel { stroke-width: ${STROKE + 5}; }
    .byrr-center {
      position: absolute;
      inset: ${STROKE + 4}px;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 2px;
      text-align: center;
      pointer-events: none;
    }
    .byrr-total { font-size: 26px; font-weight: 800; line-height: 1; color: #111111; font-variant-numeric: tabular-nums; }
    .byrr-caption { max-width: 78px; font-size: 10px; font-weight: 600; line-height: 1.25; color: #6b6b6b; }
    .byrr-pop { animation: byrrPop 260ms cubic-bezier(0.3, 1.5, 0.5, 1); }

    .byrr-legend { display: grid; gap: 2px; min-width: 0; margin: 0; padding: 0; list-style: none; }
    .byrr-row {
      display: grid;
      grid-template-columns: 8px minmax(0, 1fr) auto;
      align-items: center;
      column-gap: 7px;
      row-gap: 4px;
      width: 100%;
      margin: 0;
      padding: 5px 7px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      font: inherit;
      text-align: left;
      color: #111111;
      cursor: pointer;
      transition: background-color 160ms ease, opacity 160ms ease;
    }
    .byrr-row:disabled { cursor: default; opacity: 0.5; }
    .byrr-row.is-sel { background: #f3f5f8; }
    .byrr[data-selected] .byrr-row:not(.is-sel):not(:disabled) { opacity: 0.55; }
    .byrr-row:focus-visible { outline: 2px solid #1f5b60; outline-offset: 1px; }
    .byrr-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--c); }
    .byrr-name { min-width: 0; font-size: 11px; font-weight: 600; line-height: 1.25; color: #333333; }
    .byrr-value { display: inline-flex; align-items: baseline; gap: 4px; white-space: nowrap; }
    .byrr-value b { font-size: 12px; font-weight: 800; color: #111111; font-variant-numeric: tabular-nums; }
    .byrr-value small { min-width: 26px; font-size: 10px; text-align: right; color: #6b6b6b; font-variant-numeric: tabular-nums; }
    .byrr-bar { grid-column: 2 / 4; height: 3px; border-radius: 999px; background: #f1f2f4; overflow: hidden; }
    .byrr-bar i { display: block; width: var(--w); height: 100%; border-radius: inherit; background: var(--c); transform-origin: left; }

    .byrr-empty { display: grid; justify-items: start; gap: 10px; }
    .byrr-empty p { margin: 0; font-size: 12px; font-weight: 700; color: #333333; }
    .byrr-note { grid-column: 1 / -1; margin: 0; font-size: 11px; line-height: 1.5; color: #6b6b6b; }
    .byrr-skeleton { display: block; height: 16px; margin: 6px 0; border-radius: 6px; background: #eef0f3; animation: byrrPulse 1.2s ease-in-out infinite; }
    .byrr--loading .byrr-track { animation: byrrPulse 1.2s ease-in-out infinite; }

    /* Animasi pembuka: menunggu kartu terlihat (armed), lalu diputar (play). */
    .byrr--armed .byrr-ring, .byrr--armed .byrr-center { opacity: 0; }
    .byrr--armed .byrr-seg { stroke-dasharray: 0 100; }
    .byrr--armed .byrr-row, .byrr--armed .byrr-empty { opacity: 0; transform: translateY(6px); }
    .byrr--armed .byrr-bar i { transform: scaleX(0); }
    .byrr--play .byrr-ring { animation: byrrSpin 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--shift, 0ms); }
    .byrr--play .byrr-center { animation: byrrFade 500ms ease-out both; animation-delay: calc(200ms + var(--shift, 0ms)); }
    .byrr--play .byrr-seg { animation: byrrSeg 760ms cubic-bezier(0.3, 0.7, 0.2, 1) both; animation-delay: calc(var(--d, 260ms) + var(--shift, 0ms)); }
    /* backwards: setelah selesai, redup sorotan dan baris kosong berlaku lagi. */
    .byrr--play .byrr-row { animation: byrrRow 460ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards; animation-delay: calc(380ms + var(--i, 0) * 70ms + var(--shift, 0ms)); }
    .byrr--play .byrr-empty { animation: byrrRow 460ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards; animation-delay: calc(380ms + var(--shift, 0ms)); }
    .byrr--play .byrr-bar i { animation: byrrBar 800ms cubic-bezier(0.3, 0.7, 0.2, 1) both; animation-delay: calc(520ms + var(--i, 0) * 70ms + var(--shift, 0ms)); }
    @keyframes byrrSpin { from { opacity: 0; transform: rotate(-120deg) scale(0.8); } to { opacity: 1; transform: none; } }
    @keyframes byrrSeg { from { stroke-dasharray: 0 100; } to { stroke-dasharray: var(--seg) 100; } }
    @keyframes byrrFade { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: none; } }
    @keyframes byrrRow { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes byrrBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes byrrPop { 0% { transform: scale(0.8); } 100% { transform: scale(1); } }
    @keyframes byrrPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }

    @media (max-width: 359px) {
      .byrr { grid-template-columns: minmax(0, 1fr); justify-items: center; }
      .byrr-legend, .byrr-empty { width: 100%; }
    }
    @media (prefers-reduced-motion: reduce) {
      .byrr *, .byrr { animation: none !important; transition: none !important; }
    }
  `;
  document.head.append(style);
}
