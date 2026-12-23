import { createIcon } from "../../../theme/iconRegistry.js";
import { MobileHomeTitle } from "./buyerMobileHome.js";
import { BuyerThemedHeader } from "./buyerMobileThemedBar.js";

const STYLE_ID = "pb-buyer-flat-page-style";

/**
 * Halaman buyer bergaya rata seperti Beranda, Favorit dan Riwayat: header
 * showroom, blok judul putih, lalu isi di atas latar abu-abu dengan kartu
 * putih tanpa bingkai dan bayangan. Dipakai Transaksi Saya, Detail
 * Transaksi, Notifikasi dan Profil.
 *
 * @param {Node[]} titleActions tombol di bawah judul (boleh kosong).
 * @param {Node[]} body isi halaman, ditaruh berurutan di area abu-abu.
 */
export function BuyerFlatPage({ id, ds = "", title = "", subtitle = "", titleActions = [], actions = {}, body = [] } = {}) {
  ensureFlatStyles();
  const page = document.createElement("section");
  page.id = id;
  page.className = "byrm byrm--app byrf";
  if (ds) page.dataset.ds = ds;

  const titleBlock = MobileHomeTitle({ id: `${id}_title`, title, subtitle });
  const buttons = titleActions.filter(Boolean);
  if (buttons.length) {
    const row = document.createElement("section");
    row.className = "byrf-title__actions";
    row.append(...buttons);
    titleBlock.append(row);
  }

  const content = document.createElement("section");
  content.className = "byrm-body byrf-body";
  content.append(...body.filter(Boolean));

  page.append(BuyerThemedHeader({ actions }), titleBlock, content);
  return page;
}

/** Kartu putih rata; judul opsional. */
export function FlatCard({ id = "", title = "", note = "", className = "", children = [] } = {}) {
  ensureFlatStyles();
  const card = document.createElement("section");
  if (id) card.id = id;
  card.className = ["byrf-card", className].filter(Boolean).join(" ");
  if (title) {
    const heading = document.createElement("h2");
    heading.className = "byrf-card__title";
    heading.textContent = title;
    card.append(heading);
  }
  if (note) {
    card.append(flatNote(note));
  }
  card.append(...children.filter(Boolean));
  return card;
}

export function flatNote(text, className = "") {
  ensureFlatStyles();
  const node = document.createElement("p");
  node.className = ["byrf-card__note", className].filter(Boolean).join(" ");
  node.textContent = text ?? "";
  return node;
}

/** Daftar label di kiri, nilai tebal di kanan, dipisah garis tipis. */
export function FlatRows(rows = []) {
  ensureFlatStyles();
  const list = document.createElement("dl");
  list.className = "byrf-rows";
  rows.filter(Boolean).forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "byrf-row";
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value ?? "-";
    row.append(term, detail);
    list.append(row);
  });
  return list;
}

/** Label status singkat dengan warna yang sama seperti di Riwayat. */
export function FlatStatusPill(label, variant = "") {
  ensureFlatStyles();
  const pill = document.createElement("span");
  pill.className = `byrm-history__status byrm-history__status--${flatTone(variant)} byrf-pill`;
  pill.textContent = label;
  return pill;
}

export function flatTone(variant) {
  if (variant === "success" || variant === "warning" || variant === "danger") return variant;
  return "neutral";
}

/** Pil pilihan yang bisa digeser (filter status), dengan angka opsional. */
export function FlatChips({ id = "", label = "", items = [], active = "", onChange = null } = {}) {
  ensureFlatStyles();
  const nav = document.createElement("nav");
  if (id) nav.id = id;
  nav.className = "byrf-chips";
  if (label) nav.setAttribute("aria-label", label);
  items.forEach((item) => {
    const isActive = item.id === active;
    const chip = document.createElement("button");
    chip.type = "button";
    if (id) chip.id = `${id}_${item.id}`;
    chip.className = isActive ? "byrf-chip byrf-chip--active" : "byrf-chip";
    chip.setAttribute("aria-pressed", isActive ? "true" : "false");
    chip.append(document.createTextNode(item.label));
    if (Number.isFinite(item.count)) {
      const count = document.createElement("span");
      count.className = "byrf-chip__count";
      count.textContent = String(item.count);
      chip.append(count);
    }
    chip.addEventListener("click", () => onChange?.(item.id));
    nav.append(chip);
  });
  return nav;
}

/** Kolom cari bulat seperti di katalog; menyaring saat mengetik. */
export function FlatSearch({ id, value = "", placeholder = "", onInput = null } = {}) {
  ensureFlatStyles();
  const wrap = document.createElement("label");
  wrap.className = "byrm-search byrf-search";
  const input = document.createElement("input");
  input.id = id;
  input.type = "search";
  input.className = "byrm-search__input";
  input.value = value;
  input.placeholder = placeholder;
  input.autocomplete = "off";
  input.setAttribute("aria-label", placeholder);
  input.addEventListener("input", () => onInput?.(input.value));
  const icon = document.createElement("span");
  icon.className = "byrm-search__button";
  icon.setAttribute("aria-hidden", "true");
  icon.append(createIcon("search"));
  wrap.append(input, icon);
  return wrap;
}

/** Kotak kosong putih: judul, keterangan, tombol opsional. */
export function FlatEmpty({ id = "", title = "", text = "", action = null } = {}) {
  ensureFlatStyles();
  const box = document.createElement("section");
  if (id) box.id = id;
  box.className = "byrf-empty";
  if (title) {
    const heading = document.createElement("strong");
    heading.textContent = title;
    box.append(heading);
  }
  if (text) {
    const note = document.createElement("p");
    note.textContent = text;
    box.append(note);
  }
  if (action) box.append(action);
  return box;
}

function ensureFlatStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byrf .byrm-title { gap: 4px; }
    .byrf .byrm-title__note { color: #6b6b6b; }
    .byrf-title__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .byrf-body { gap: 12px; }

    .byrf-card {
      display: grid;
      gap: 12px;
      min-width: 0;
      padding: 16px;
      border-radius: 10px;
      background: #ffffff;
      color: #111111;
    }
    .byrf-card__title { margin: 0; font-size: 14px; font-weight: 800; line-height: 1.25; }
    .byrf-card__note { margin: 0; font-size: 12px; line-height: 1.5; color: #6b6b6b; overflow-wrap: anywhere; }
    .byrf-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; min-width: 0; }

    .byrf-rows { display: grid; margin: 0; }
    .byrf-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 0;
      border-top: 1px solid #f0f0f0;
      font-size: 12px;
      line-height: 1.4;
    }
    .byrf-row:first-child { padding-top: 0; border-top: 0; }
    .byrf-row:last-child { padding-bottom: 0; }
    .byrf-row dt { color: #6b6b6b; }
    .byrf-row dd { margin: 0; font-weight: 700; text-align: right; overflow-wrap: anywhere; }

    .byrf-pill { flex: 0 0 auto; font-size: 10.5px; }

    .byrf-chips {
      display: flex;
      gap: 8px;
      margin: 0 calc(var(--byrm-gutter) * -1);
      padding: 0 var(--byrm-gutter) 2px;
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }
    .byrf-chips::-webkit-scrollbar { display: none; }
    .byrf-chip {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 6px;
      height: 34px;
      padding: 0 14px;
      border: 1px solid #e3e7ea;
      border-radius: 999px;
      background: #ffffff;
      color: #1f2937;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
    }
    .byrf-chip--active { border-color: var(--byrm-teal); background: var(--byrm-teal); color: #ffffff; }
    .byrf-chip__count {
      min-width: 18px;
      padding: 1px 6px;
      border-radius: 999px;
      background: #eceff1;
      color: #475569;
      font-size: 10.5px;
      font-weight: 700;
      text-align: center;
    }
    .byrf-chip--active .byrf-chip__count { background: rgba(255, 255, 255, 0.2); color: #ffffff; }

    .byrf .byrf-search { margin: 0; }

    .byrf-empty {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding: 28px 18px;
      border-radius: 10px;
      background: #ffffff;
      color: #6b6b6b;
      font-size: 12px;
      line-height: 1.5;
      text-align: center;
    }
    .byrf-empty strong { color: #111111; font-size: 14px; }
    .byrf-empty p { margin: 0; }

    /* Panel lama di dalam halaman rata (mis. instruksi pembayaran): kartu
       putih polos tanpa bingkai, bayangan, dan gradasi. */
    .byrf-stack { display: grid; gap: 12px; min-width: 0; }
    .byrf-stack > section,
    .byrf-stack > form,
    .byrf-stack > div {
      border-color: transparent;
      border-radius: 10px;
      background-color: #ffffff;
      background-image: none;
      box-shadow: none;
      backdrop-filter: none;
      padding: 16px;
    }
    .byrf-stack > .byrf-plain { padding: 0; border-radius: 0; background-color: transparent; }
  `;
  document.head.append(style);
}
