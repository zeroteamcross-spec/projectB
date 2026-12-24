import { createIcon } from "../../../theme/iconRegistry.js";
import { PMH_TONES, cardClass, tintCard, toneChip } from "./partnerHomeCharts.js";
import { text } from "./partnerAccountLayout.js";

/*
 * Bagian tampilan yang dipakai bersama oleh halaman akun Mitra (Beranda,
 * Showroom, Komisi, Notifikasi, Profil): kartu biru tua di atas halaman,
 * kotak kaca di dalamnya, pil filter, avatar berwarna, ikon status, kartu
 * kosong, dan kerangka memuat. Gaya dan animasinya dari partnerHomeCharts.js
 * (ensurePartnerHomeStyle, revealOnView).
 */

/** Kartu biru tua bergradasi di atas halaman. */
export function heroCard(id) {
  const card = document.createElement("section");
  card.id = id;
  card.className = "pmh-hero pmh-rise grid min-w-0 gap-4 rounded-[1.75rem] p-5 shadow-[0_22px_48px_rgba(13,63,88,0.32)]";
  return card;
}

/** Baris atas kartu biru: judul kecil kiri, pil kanan (boleh kosong). */
export function heroTop(title, pillText = "", { pillId = "", dot = "" } = {}) {
  const top = document.createElement("div");
  top.className = "flex min-w-0 items-center justify-between gap-3";
  top.append(text("p", "min-w-0 truncate text-sm font-bold text-white/85", title));
  if (pillText) {
    const pill = document.createElement("span");
    if (pillId) {
      pill.id = pillId;
    }
    pill.className = "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/20";
    if (dot) {
      const mark = document.createElement("span");
      mark.className = `h-1.5 w-1.5 rounded-full ${dot}`;
      pill.append(mark);
    }
    pill.append(text("span", "", pillText));
    top.append(pill);
  }
  return top;
}

/** Kotak kaca gelap di dalam kartu biru, dua kolom: [{ id, label, valueNode }]. */
export function glassSplit(entries) {
  const split = document.createElement("div");
  split.className = "grid min-w-0 grid-cols-2 overflow-hidden rounded-[1.1rem] bg-[rgba(6,34,50,0.38)] ring-1 ring-white/15 backdrop-blur-[2px]";
  entries.forEach((entry, index) => {
    const box = document.createElement("div");
    if (entry.id) {
      box.id = entry.id;
    }
    box.className = `grid min-w-0 gap-0.5 px-3.5 py-3${index ? " border-l border-white/15" : ""}`;
    entry.valueNode.className = `min-w-0 truncate text-base font-black text-white ${entry.valueNode.className ?? ""}`.trim();
    box.append(text("span", "truncate text-[11px] font-semibold text-white/70", entry.label), entry.valueNode);
    split.append(box);
  });
  return split;
}

/** Pita keterangan kaca dengan ikon pasir di kartu biru. */
export function glassNote(icon, node, id = "") {
  const chip = document.createElement("div");
  if (id) {
    chip.id = id;
  }
  chip.className = "flex min-w-0 items-center gap-2.5 rounded-[1rem] bg-[rgba(6,34,50,0.42)] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#fbe6c9] ring-1 ring-[rgba(234,182,118,0.35)]";
  const body = typeof node === "string" ? text("span", "min-w-0", node) : node;
  body.classList.add("min-w-0");
  chip.append(createIcon(icon, { className: "h-4 w-4 shrink-0 text-[#eab676]" }), body);
  return chip;
}

/** Isi kartu muncul berurutan (kelas pmh-item). */
export function staggerItems(nodes, start = 0) {
  nodes.filter(Boolean).forEach((node, index) => {
    node.classList.add("pmh-item");
    node.style.setProperty("--pmh-i", String(start + index));
  });
}

/** Kartu putih berjudul ikon (dari Beranda). */
export function toneCard(id, tone = "blue") {
  const card = document.createElement("section");
  card.id = id;
  card.className = cardClass();
  tintCard(card, tone);
  return card;
}

/**
 * Pil filter: [{ value, label, count }]. onChange(value) dipanggil saat pil
 * lain disentuh; pil aktif berlatar putih.
 */
export function filterPills({ id, options, value, onChange, label = "Filter" }) {
  const bar = document.createElement("div");
  bar.id = id;
  bar.className = "pmh-rise flex min-w-0 gap-1 rounded-full bg-[#efe7dc] p-1";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", label);
  options.forEach((option) => {
    const active = option.value === value;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `${id}_${option.value}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.className = `inline-flex min-h-10 min-w-0 flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 text-xs font-black transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)] ${active ? "bg-white text-[var(--pb-text-strong)] shadow-[0_4px_12px_-6px_rgba(47,42,38,0.35)]" : "text-[var(--pb-text-muted)] hover:text-[var(--pb-text-strong)]"}`;
    tab.append(text("span", "min-w-0 truncate", option.label));
    if (Number.isFinite(option.count)) {
      tab.append(text("span", `inline-grid h-[1.125rem] min-w-[1.125rem] shrink-0 place-items-center rounded-full px-1 text-[10px] font-black ${active ? "bg-[var(--pb-text-strong)] text-white" : "bg-white/70 text-[var(--pb-text-muted)]"}`, String(option.count)));
    }
    tab.addEventListener("click", () => {
      if (!active) {
        onChange?.(option.value);
      }
    });
    bar.append(tab);
  });
  return bar;
}

const AVATAR_TONES = ["blue", "orange", "green", "gold", "navy"];

/** Warna avatar tetap untuk satu nama. */
export function avatarTone(name) {
  const value = String(name ?? "");
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return PMH_TONES[AVATAR_TONES[hash % AVATAR_TONES.length]];
}

export function initials(name) {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "S").slice(0, 2)).toUpperCase();
}

/** Lingkaran inisial bergradasi. */
export function avatar(name, size = "md") {
  const box = size === "lg" ? "h-14 w-14 text-lg" : size === "sm" ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm";
  const node = text("span", `grid ${box} shrink-0 place-items-center rounded-full font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]`, initials(name));
  node.style.background = avatarTone(name).chip;
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** Ikon bulat status: centang hijau (selesai) atau jam biru (menunggu). */
export function statusMark(done) {
  const mark = document.createElement("span");
  mark.className = `grid h-10 w-10 shrink-0 place-items-center rounded-full ${done ? "bg-[#e3f4e6] text-[#006b12]" : "bg-[#e6f0fc] text-[#1757ac]"}`;
  mark.setAttribute("aria-hidden", "true");
  mark.append(createIcon(done ? "circleCheck" : "clock", { className: "h-4 w-4" }));
  return mark;
}

/** Angka di samping judul kartu, mis. "3 transfer". */
export function countTag(value, id = "") {
  const node = text("span", "inline-flex shrink-0 items-center rounded-full bg-[var(--pb-surface-muted)] px-2.5 py-1 text-[11px] font-black text-[var(--pb-text-muted)] ring-1 ring-[var(--pb-border)]", value);
  if (id) {
    node.id = id;
  }
  return node;
}

/** Kartu kosong: ikon besar bergradasi, judul, keterangan, tombol (boleh kosong). */
export function emptyState({ id, icon, tone = "blue", title, body, action = null }) {
  const card = toneCard(id, tone);
  card.classList.add("justify-items-center", "py-7", "text-center");
  const chip = toneChip(icon, tone, "lg");
  chip.classList.add("h-14", "w-14", "rounded-[1.1rem]");
  card.append(
    chip,
    text("h2", "text-base font-black text-[var(--pb-text-strong)]", title),
    text("p", "max-w-[20rem] text-sm leading-relaxed text-[var(--pb-text-muted)]", body),
  );
  if (action) {
    action.classList.add("mt-1");
    card.append(action);
  }
  return card;
}

/** Kerangka memuat: blok berdenyut. heights: tinggi tiap blok (kelas Tailwind). */
export function pageSkeleton(id, label, heights = ["h-48 rounded-[1.75rem]", "h-12 rounded-full", "h-32", "h-32"]) {
  const wrap = document.createElement("div");
  wrap.id = id;
  wrap.className = "grid min-w-0 gap-4";
  wrap.setAttribute("role", "status");
  wrap.setAttribute("aria-label", label);
  heights.forEach((height) => {
    const block = document.createElement("div");
    block.className = `animate-pulse rounded-[1.5rem] bg-[color-mix(in_srgb,var(--pb-brand-primary)_9%,white)] ${height}`;
    wrap.append(block);
  });
  return wrap;
}

/** Kotak info lembut di dalam kartu: ikon + isi, nada hijau / kuning / abu. */
export function softBox({ id = "", icon, tone = "muted", children = [] }) {
  const tones = {
    green: "bg-[#e9f6ec] text-[#0b5d1e]",
    gold: "bg-[#fdf4dc] text-[#6b4500]",
    blue: "bg-[#eaf3fd] text-[#17598f]",
    muted: "bg-[var(--pb-surface-muted)] text-[var(--pb-text-muted)]",
  };
  const box = document.createElement("div");
  if (id) {
    box.id = id;
  }
  box.className = `flex min-w-0 items-center gap-2.5 rounded-[0.95rem] px-3 py-2.5 text-xs font-semibold leading-snug ${tones[tone] ?? tones.muted}`;
  box.append(createIcon(icon, { className: "h-4 w-4 shrink-0" }), ...children);
  return box;
}
