import { createIcon } from "../../../theme/iconRegistry.js";

/**
 * Kepala halaman per mobil (Foto Mobil, Inspeksi mobil): panah kembali
 * bulat, label kecil, lalu nama mobil sebagai judul. Menggantikan label
 * OVERVIEW dan tombol merah "Kembali ke Katalog" selebar layar.
 */
export function CarPageHeader({ id, backId, kicker = "", title = "", backLabel = "Kembali ke Katalog", onBack = null } = {}) {
  ensureCarPageHeaderStyle();
  const head = document.createElement("header");
  if (id) {
    head.id = id;
  }
  head.className = "slrs-head slrcph";
  const back = document.createElement("button");
  back.type = "button";
  if (backId) {
    back.id = backId;
  }
  back.className = "slrcph-back";
  back.setAttribute("aria-label", backLabel);
  back.title = backLabel;
  back.append(createIcon("arrowLeft"));
  back.addEventListener("click", () => onBack?.());
  const copy = document.createElement("div");
  copy.className = "slrcph-copy";
  if (kicker) {
    const label = document.createElement("p");
    label.className = "slrcph-kicker";
    label.textContent = kicker;
    copy.append(label);
  }
  const heading = document.createElement("h1");
  heading.className = "slrs-title slrcph-title";
  heading.textContent = title;
  copy.append(heading);
  head.append(back, copy);
  return head;
}

const STYLE_ID = "slrcph_car_page_header_style";

function ensureCarPageHeaderStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrcph { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
    .slrcph-back {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; padding: 0;
      border: 1px solid var(--slrs-line, #e7e5e4); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font-size: 0.9375rem; cursor: pointer; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
    }
    .slrcph-back:hover { background: var(--slrs-soft, #f5f5f4); }
    .slrcph-back:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrcph-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrcph-kicker { margin: 0; font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted, #78716c); }
    .slrcph-title { overflow-wrap: anywhere; }
  `;
  document.head.append(style);
}
