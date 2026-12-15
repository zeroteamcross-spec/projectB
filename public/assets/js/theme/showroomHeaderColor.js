/**
 * Warna header showroom (showrooms.header_color, format #rrggbb).
 *
 * Satu warna dipilih seller di "Showroom Saya"; dari situ dibuat gradasi
 * (warna pilihan -> versi lebih gelap) seperti header bawaan. Dipakai di
 * header halaman pembeli/katalog showroom itu, dan di header atas dasbor
 * showroom, termasuk bagian atas sidebar yang menyambung dengan header itu.
 * Menu sidebar tetap berlatar putih (layout/sidebarStyle.js). Kosong =
 * tampilan bawaan, tidak ada yang diubah.
 */

export const DEFAULT_SHOWROOM_HEADER_COLOR = "#2d6d70";

export const SHOWROOM_HEADER_COLOR_PRESETS = [
  { value: "#2d6d70", label: "Hijau tua" },
  { value: "#1e5aa8", label: "Biru" },
  { value: "#0f2a4a", label: "Biru navy" },
  { value: "#b42318", label: "Merah" },
  { value: "#7a1f3d", label: "Marun" },
  { value: "#5b3fa0", label: "Ungu" },
  { value: "#c2570c", label: "Oranye" },
  { value: "#1f2937", label: "Hitam" },
];

export function normalizeHeaderColor(value) {
  const text = String(value ?? "").trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(text) ? text : "";
}

/** "light" kalau warnanya terang, supaya tulisan di atasnya dibuat gelap. */
export function headerColorTone(value) {
  const color = normalizeHeaderColor(value);
  if (!color) {
    return "dark";
  }
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = parseInt(color.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45 ? "light" : "dark";
}

export function headerColorText(value) {
  return headerColorTone(value) === "light" ? "#111111" : "#ffffff";
}

export function headerColorEnd(value) {
  const color = normalizeHeaderColor(value);
  return color ? `color-mix(in srgb, ${color} 58%, #000000)` : "";
}

export function headerColorGradient(value, direction = "90deg") {
  const color = normalizeHeaderColor(value);
  if (!color) {
    return "";
  }
  return `linear-gradient(${direction}, ${color} 0%, color-mix(in srgb, ${color} 82%, #000000) 55%, ${headerColorEnd(color)} 100%)`;
}

const SELLER_STYLE_ID = "slr_header_color_style";

/**
 * Dasbor showroom: header atas memakai warna showroom. Variabel
 * diletakkan di <html>; aturan CSS-nya hanya aktif selama atribut
 * data-slr-header ada, jadi warna kosong = tampilan bawaan.
 */
export function applySellerHeaderColor(value) {
  const root = document.documentElement;
  const color = normalizeHeaderColor(value);

  if (!color) {
    if (root.hasAttribute("data-slr-header")) {
      root.removeAttribute("data-slr-header");
      ["--slr-header-bg", "--slr-header-start", "--slr-header-end", "--slr-header-fg"].forEach((name) => root.style.removeProperty(name));
    }
    return;
  }

  ensureSellerHeaderStyles();
  root.style.setProperty("--slr-header-bg", headerColorGradient(color));
  root.style.setProperty("--slr-header-start", color);
  root.style.setProperty("--slr-header-end", headerColorEnd(color));
  root.style.setProperty("--slr-header-fg", headerColorText(color));
  root.setAttribute("data-slr-header", headerColorTone(color));
}

function ensureSellerHeaderStyles() {
  if (document.getElementById(SELLER_STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = SELLER_STYLE_ID;
  style.textContent = `
    html[data-slr-header] [data-ds="shell.app.header"] {
      background: var(--slr-header-bg) !important;
      border-bottom-color: transparent !important;
      color: var(--slr-header-fg);
    }
    html[data-slr-header] [data-ds="shell.app.header"] [data-shell-brand] strong {
      color: var(--slr-header-fg);
    }
    /* Bagian atas sidebar menyambung header: warna awal gradasi header, jadi
       tidak ada sambungan yang terlihat di batas keduanya. */
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band {
      border-bottom-color: transparent;
      color: var(--slr-header-fg);
    }
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band::before {
      background: var(--slr-header-start);
    }
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band .pbsb-brand-name,
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band .pbsb-brand-tagline {
      color: var(--slr-header-fg);
    }
    /* Logo carlynk berwarna gelap; di atas warna gelap (header dan bagian
       atas sidebar) dibuat putih. Logo yang diunggah showroom selalu tampil
       apa adanya. */
    html[data-slr-header="dark"] [data-ds="shell.app.header"] [data-shell-brand] img:not([data-brand-logo="showroom"]),
    html[data-slr-header="dark"] [data-ds="shell.app.sidebar"] .pbsb-band img:not([data-brand-logo="showroom"]) {
      filter: brightness(0) invert(1);
    }
  `;
  document.head.append(style);
}
