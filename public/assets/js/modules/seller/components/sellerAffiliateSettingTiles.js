import { createIcon } from "../../../theme/iconRegistry.js";

/**
 * Baris pengaturan di menu Marketing, tepat di bawah Ringkasan: saklar-saklar
 * berjejer ("Alihkan chat ke Showroom", "Pendaftaran Marketing"). Tiap petak
 * berisi ikon, judul, saklar, dan satu baris keterangan. Di layar sempit
 * petaknya bersusun.
 */
const STYLE_ID = "slraf-settings-style";

/** null bila tidak ada petak yang perlu ditampilkan. */
export function SellerAffiliateSettingsRow(tiles = []) {
  const items = tiles.filter(Boolean);
  if (!items.length) {
    return null;
  }
  ensureStyle();
  const row = document.createElement("section");
  row.id = "slraf_settings_section";
  row.className = "slrafset-row";
  row.setAttribute("aria-label", "Pengaturan Marketing");
  row.append(...items);
  return row;
}

/**
 * Isi ulang satu petak. node dipakai ulang oleh pemiliknya, jadi petak yang
 * sama tetap di tempatnya saat halaman digambar ulang.
 * title: teks atau elemen (judul yang mengikuti nama menu).
 * tone: "" | "warn".
 */
export function fillSettingTile(node, { id, icon, title, titleId, inputId, checked, disabled, onChange, note, noteId, tone = "" }) {
  ensureStyle();
  node.id = id;
  node.className = "slrs-card slrafset-tile";
  node.setAttribute("role", "group");
  node.setAttribute("aria-labelledby", titleId);

  const head = element("div", "slrafset-head");
  const iconTile = element("span", "slrafset-icon");
  iconTile.setAttribute("aria-hidden", "true");
  iconTile.append(createIcon(icon));
  const heading = element("h2", "slrafset-title");
  heading.id = titleId;
  heading.append(...[].concat(title));
  head.append(iconTile, heading, settingSwitch({ inputId, titleId, noteId, checked, disabled, onChange }));

  const line = element("p", tone ? `slrafset-note is-${tone}` : "slrafset-note", note);
  line.id = noteId;
  node.replaceChildren(head, line);
  return node;
}

function settingSwitch({ inputId, titleId, noteId, checked, disabled, onChange }) {
  const label = element("label", "slrafset-switch");
  label.htmlFor = inputId;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = inputId;
  input.checked = Boolean(checked);
  input.disabled = Boolean(disabled);
  input.setAttribute("role", "switch");
  input.setAttribute("aria-labelledby", titleId);
  input.setAttribute("aria-describedby", noteId);
  input.addEventListener("change", () => onChange?.(input.checked));
  const track = element("span", "slrafset-track");
  track.setAttribute("aria-hidden", "true");
  label.append(input, track);
  return label;
}

function element(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== null) {
    node.textContent = text;
  }
  return node;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrafset-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 1rem; min-width: 0; }
    .slrafset-tile { display: grid; align-content: start; gap: 0.25rem; min-width: 0; padding: 0.875rem 1rem 0.875rem 1.25rem; }
    .slrafset-head { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }
    .slrafset-icon { flex: none; display: grid; place-items: center; width: 1.25rem; height: 1.25rem; color: var(--slrs-muted, #64748b); font-size: 1rem; }
    .slrafset-title { flex: 1 1 auto; min-width: 0; margin: 0; font-size: 0.9375rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrafset-note { margin: 0; padding-left: 1.75rem; font-size: 0.75rem; line-height: 1.4; color: var(--slrs-muted, #64748b); overflow-wrap: anywhere; }
    .slrafset-note.is-warn { color: color-mix(in srgb, var(--pb-warning, #b45309) 85%, #000000); font-weight: 500; }
    .slrafset-switch { position: relative; flex: none; display: inline-flex; align-items: center; justify-content: flex-end; min-width: 44px; min-height: 44px; margin-block: -0.5rem; cursor: pointer; }
    .slrafset-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .slrafset-track { position: relative; flex: none; width: 2.75rem; height: 1.5rem; border-radius: 999px; background: #cbd5e1; transition: background 0.15s ease; }
    .slrafset-track::after { content: ""; position: absolute; top: 0.1875rem; left: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 999px; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25); transition: transform 0.15s ease; }
    .slrafset-switch input:checked + .slrafset-track { background: #16a34a; }
    .slrafset-switch input:checked + .slrafset-track::after { transform: translateX(1.25rem); }
    .slrafset-switch input:focus-visible + .slrafset-track { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrafset-switch input:disabled + .slrafset-track { opacity: 0.55; }
    .slrafset-switch:has(input:disabled) { cursor: not-allowed; }
  `;
  document.head.append(style);
}
