import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";

const STYLE_ID = "slrst_stat_tiles_style";
const PAGE_SIZES = [10, 20, 50];

/**
 * Petak Ringkasan berwarna untuk halaman seller (Inspeksi, Master Inspeksi,
 * Data Pelanggan, Komisi Marketing). Tampilannya sama dengan Ringkasan di
 * Transaksi dan Marketing: petak pertama (tone "main") memakai warna header
 * showroom dan sebaris penuh, sisanya satu warna per angka. Semua warna
 * diuji >= 4.5:1 terhadap teks putih.
 *
 * items: [{ id, tone, icon, label, value, help, extra }]
 *   tone: main | indigo | green | orange | cyan | slate
 *   extra: node tambahan di dalam petak (misalnya bilah progres).
 *
 * Dipasang di dalam kartu .slrs-sec, jadi lebarnya ikut container "slrs".
 */
export function SellerStatTiles({ id = "", ds = "", items = [] } = {}) {
  ensureSellerStatTilesStyle();
  const list = document.createElement("dl");
  if (id) {
    list.id = id;
  }
  if (ds) {
    list.dataset.ds = ds;
  }
  list.className = "slrst";
  list.dataset.count = String(items.length);
  items.forEach((item) => list.append(statTile(item)));
  return list;
}

function statTile({ id = "", tone = "indigo", icon = "chart", label = "", value = "", help = "", extra = null } = {}) {
  const tile = document.createElement("div");
  if (id) {
    tile.id = id;
  }
  tile.className = "slrst-tile";
  tile.dataset.tone = tone;

  // Ikon di dalam <dt>: <dl> hanya boleh berisi dt/dd per baris.
  const term = textNode("dt", "slrst-label", "");
  const badge = textNode("span", "slrst-icon", "");
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  // Ikon besar samar di pojok petak, hanya hiasan.
  const mark = textNode("span", "slrst-mark", "");
  mark.setAttribute("aria-hidden", "true");
  mark.append(createIcon(icon));
  term.append(badge, textNode("span", "", label), mark);

  tile.append(term, markLongStatValue(textNode("dd", "slrst-value", value), value));
  if (help) {
    tile.append(textNode("dd", "slrst-help", help));
  }
  if (extra) {
    const holder = textNode("dd", "slrst-extra", "");
    holder.append(extra);
    tile.append(holder);
  }
  return tile;
}

/**
 * Pindah halaman di bawah daftar, pola sama dengan daftar Transaksi:
 * "1–10 dari 27 mobil · Halaman 1 dari 3", Sebelumnya / Berikutnya, dan
 * pilihan jumlah per halaman. Tidak dipasang bila semua baris muat di
 * pilihan terkecil.
 */
export function SellerListPager({
  prefix,
  page = 1,
  perPage = PAGE_SIZES[0],
  totalItems = 0,
  itemLabel = "data",
  pageSizes = PAGE_SIZES,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  ensureSellerStatTilesStyle();
  if (totalItems <= pageSizes[0]) {
    return null;
  }

  const size = Math.max(1, Number(perPage) || pageSizes[0]);
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const current = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const from = (current - 1) * size + 1;
  const to = Math.min(totalItems, current * size);

  const nav = document.createElement("nav");
  nav.id = `${prefix}_pagination_section`;
  nav.className = "slrst-pager";
  nav.setAttribute("aria-label", `Halaman daftar ${itemLabel}`);

  const info = textNode("p", "slrst-pager-info", `${from}–${to} dari ${totalItems.toLocaleString("id-ID")} ${itemLabel}`);
  if (totalPages > 1) {
    info.append(document.createTextNode(` · Halaman ${current} dari ${totalPages}`));
  }

  const tools = textNode("div", "slrst-pager-tools", "");
  if (totalPages > 1) {
    const buttons = textNode("div", "slrst-pager-nav", "");
    const previous = Button({ label: "Sebelumnya", variant: "ghost", disabled: current <= 1, onClick: () => onPageChange?.(current - 1) });
    previous.id = `${prefix}_pagination_previous_button`;
    previous.classList.add("slrs-btn-quiet");
    previous.prepend(createIcon("arrowLeft", { className: "block h-4 w-4 leading-none" }));
    const next = Button({ label: "Berikutnya", variant: "ghost", disabled: current >= totalPages, onClick: () => onPageChange?.(current + 1) });
    next.id = `${prefix}_pagination_next_button`;
    next.classList.add("slrs-btn-quiet");
    next.append(createIcon("arrowRight", { className: "block h-4 w-4 leading-none" }));
    buttons.append(previous, next);
    tools.append(buttons);
  }

  const sizeLabel = textNode("label", "slrst-pager-size", "Per halaman");
  const select = document.createElement("select");
  select.id = `${prefix}_rows_per_page_input`;
  select.className = "slrst-pager-select";
  const options = pageSizes.includes(size) ? pageSizes : [...pageSizes, size].sort((a, b) => a - b);
  options.forEach((option) => {
    const item = document.createElement("option");
    item.value = String(option);
    item.textContent = String(option);
    item.selected = option === size;
    select.append(item);
  });
  select.addEventListener("change", () => onPerPageChange?.(Number(select.value)));
  sizeLabel.append(select);
  tools.append(sizeLabel);

  nav.append(info, tools);
  return nav;
}

export function ensureSellerStatTilesStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* HP: 2x2 ringkas (compactStatTilesCss di bawah). Lebih lebar: kotak
       utama sebaris penuh, sisanya sejajar. Paling lebar: satu baris. */
    .slrst { display: grid; gap: 0.625rem; min-width: 0; margin: 0.25rem 0 0.25rem; }
    .slrst-tile {
      position: relative; isolation: isolate; overflow: hidden;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.125rem 0.75rem;
      min-width: 0; margin: 0; padding: 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
      background: linear-gradient(135deg, var(--slrst-from) 0%, var(--slrst-to) 100%);
      box-shadow: 0 14px 26px -18px var(--slrst-from);
    }
    .slrst-tile[data-tone="indigo"] { --slrst-from: #4338ca; --slrst-to: #7c3aed; }
    .slrst-tile[data-tone="green"] { --slrst-from: #047857; --slrst-to: #0f766e; }
    .slrst-tile[data-tone="orange"] { --slrst-from: #c2410c; --slrst-to: #e11d48; }
    .slrst-tile[data-tone="cyan"] { --slrst-from: #0e7490; --slrst-to: #1d4ed8; }
    .slrst-tile[data-tone="slate"] { --slrst-from: #475569; --slrst-to: #334155; }
    .slrst-tile[data-tone="main"] {
      --slrst-from: color-mix(in srgb, var(--slrs-c, #1e81b0) 80%, #000000);
      background: linear-gradient(120deg, var(--slrs-c, #1e81b0) 0%, color-mix(in srgb, var(--slrs-c, #1e81b0) 80%, #000000) 60%, var(--slrs-c2, #0b5d7f) 100%);
      grid-template-columns: minmax(0, 1fr); align-items: start; gap: 0.25rem; padding: 1rem 1rem 1.125rem;
      container-type: inline-size;
    }
    .slrst-tile::before, .slrst-tile[data-tone="main"]::after {
      content: ""; position: absolute; z-index: -1; border-radius: 999px; pointer-events: none;
    }
    .slrst-tile::before {
      top: -4.5rem; right: -3rem; width: 11rem; height: 11rem;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%);
    }
    .slrst-tile[data-tone="main"]::after { top: -6rem; right: -4rem; width: 10rem; height: 10rem; border: 1px solid rgba(255, 255, 255, 0.24); }
    .slrst-mark {
      position: absolute; z-index: -1; right: -1.25rem; bottom: -1rem; font-size: 4.5rem; line-height: 1;
      color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
    }
    .slrst-tile:not([data-tone="main"]) .slrst-mark { display: none; }
    .slrst-label { grid-column: 1; display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.8125rem; line-height: 1.35; font-weight: 600; }
    .slrst-icon {
      flex: none; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.2); color: #ffffff; font-size: 0.8125rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
    }
    .slrst-value {
      grid-column: 2; grid-row: 1 / span 2; margin: 0; font-size: 1.375rem; line-height: 1.2; font-weight: 800;
      font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap;
    }
    .slrst-tile[data-tone="main"] .slrst-value {
      grid-column: 1; grid-row: auto; margin-top: 0.25rem; font-size: clamp(1.25rem, 9.5cqi, 1.75rem);
      text-align: left; white-space: normal; overflow-wrap: anywhere;
    }
    .slrst-help { grid-column: 1; margin: 0; padding-left: 2.25rem; font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: rgba(255, 255, 255, 0.92); }
    .slrst-tile[data-tone="main"] .slrst-help { padding-left: 0; }
    .slrst-extra { grid-column: 1 / -1; margin: 0.375rem 0 0; min-width: 0; }

    /* Bilah progres di dalam petak berwarna */
    .slrst-bar { height: 0.5rem; overflow: hidden; border-radius: 999px; background: rgba(255, 255, 255, 0.24); }
    .slrst-bar-fill { display: block; height: 100%; min-width: 0; border-radius: inherit; background: #ffffff; }

    @container slrs (min-width: 560px) {
      .slrst { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slrst[data-count="3"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrst[data-count="2"] { grid-template-columns: minmax(0, 1fr); }
      .slrst-tile[data-tone="main"] { grid-column: 1 / -1; }
      .slrst-tile { grid-template-columns: minmax(0, 1fr); align-content: start; align-items: start; gap: 0.25rem; padding: 0.875rem 1rem 1rem; }
      .slrst-label { grid-row: 1; }
      .slrst-value { grid-column: 1; grid-row: 2; margin-top: 0.25rem; font-size: 1.75rem; text-align: left; white-space: normal; overflow-wrap: anywhere; }
      .slrst-mark { font-size: 5.5rem; right: -0.75rem; bottom: -1.25rem; }
      .slrst-tile:not([data-tone="main"]) .slrst-mark { display: block; }
      .slrst-help { grid-row: 3; padding-left: 0; }
      .slrst-extra { grid-row: auto; }
    }

    /* Pindah halaman */
    .slrst-pager { display: grid; gap: 0.625rem; min-width: 0; padding-top: 0.875rem; border-top: 1px solid var(--slrs-line, #e7dccd); }
    .slrst-pager-info { margin: 0; font-size: 0.75rem; line-height: 1.4; font-weight: 400; color: var(--slrs-muted, #6f665e); font-variant-numeric: tabular-nums; }
    .slrst-pager-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; }
    .slrst-pager-nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; flex: 1 1 100%; }
    .slrs .slrst-pager-nav > button { min-height: 2.5rem; }
    .slrst-pager-size { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted, #6f665e); }
    .slrst-pager-select {
      min-height: 2.5rem; padding: 0.375rem 0.625rem; border-radius: 0.75rem;
      border: 1px solid var(--pb-form-border, #e7dccd); background: var(--pb-form-input-bg, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.8125rem; font-weight: 600;
    }
    .slrst-pager-select:focus { outline: none; border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
    @container slrs (min-width: 560px) {
      .slrst-pager { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
      .slrst-pager-tools { justify-content: flex-end; }
      .slrst-pager-nav { display: flex; flex: none; }
    }
    ${compactStatTilesCss({ list: ".slrst", tile: ".slrst-tile", label: ".slrst-label", icon: ".slrst-icon", value: ".slrst-value", mark: ".slrst-mark", help: ".slrst-help" })}
  `;
  document.head.append(style);
}

/**
 * Ringkasan di HP (kolom < 560px): petak 2x2 yang ringkas, bukan bertumpuk
 * setinggi layar. Label dan ikon di atas, angka besar di bawah, keterangan
 * kecil di bawahnya. Angka panjang (mis. Rupiah, ditandai .is-long) dibuat
 * lebih kecil dan boleh turun baris. Jumlah petak ganjil: petak pertama
 * selebar baris. Dipakai tiga gaya petak yang polanya sama: .slrst (halaman
 * ini), .slrtx-stat (Transaksi), dan .slraf-tile (Marketing).
 */
export function compactStatTilesCss({ list, tile, label, icon, value, mark, help, mainTone = "main" }) {
  const main = `${tile}[data-tone="${mainTone}"]`;
  return `
    @container slrs (max-width: 559px) {
      ${list} { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
      ${tile}, ${main} {
        grid-column: auto; grid-template-columns: minmax(0, 1fr); align-content: start; align-items: start;
        gap: 0.375rem; padding: 0.75rem 0.75rem 0.875rem; border-radius: 0.875rem; container-type: inline-size;
      }
      ${main}::after { display: none; }
      ${label} { grid-column: 1; grid-row: auto; align-items: flex-start; gap: 0.4375rem; font-size: 0.75rem; line-height: 1.3; }
      ${icon} { width: 1.5rem; height: 1.5rem; border-radius: 0.4375rem; font-size: 0.6875rem; }
      ${value}, ${main} ${value} {
        grid-column: 1; grid-row: auto; margin: 0.125rem 0 0; font-size: 1.625rem; line-height: 1.1; text-align: left; white-space: nowrap;
      }
      /* Angka panjang (Rupiah memakai spasi tak terputus, jadi tidak bisa
         turun baris): ukuran huruf dihitung dari lebar petak (cqi) dibagi
         jumlah karakter (--stat-len), supaya selalu muat satu baris. */
      ${value}.is-long, ${main} ${value}.is-long { font-size: min(1.0625rem, calc(100cqi / (var(--stat-len, 12) * 0.6))); line-height: 1.25; white-space: nowrap; }
      ${mark} { display: none; }
      ${help}, ${main} ${help} { grid-column: 1; grid-row: auto; padding-left: 0; font-size: 0.6875rem; line-height: 1.3; }
      ${list}[data-count="1"] > ${tile}, ${list}[data-count="3"] > ${tile}:first-child, ${list}[data-count="5"] > ${tile}:first-child { grid-column: 1 / -1; }
      ${list}[data-count="3"] > ${tile}:first-child ${value}.is-long, ${list}[data-count="5"] > ${tile}:first-child ${value}.is-long { font-size: min(1.375rem, calc(100cqi / (var(--stat-len, 12) * 0.6))); }
    }
  `;
}

/** Angka lebih dari 7 karakter (mis. "Rp 500.000") memakai ukuran lebih kecil di HP. */
export function markLongStatValue(node, value) {
  const length = String(value ?? "").length;
  if (length > 7) {
    node.classList.add("is-long");
    node.style.setProperty("--stat-len", String(length));
  }
  return node;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
