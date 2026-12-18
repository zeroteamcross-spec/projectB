/**
 * Bahan dasar pratinjau halaman Produk: ikon, foto mobil, dan bingkai
 * ponsel/peramban. Semuanya string HTML; isinya dirakit di previews.js.
 */

import { teksAman as teks } from "../carlynkLanding/markup.js";
import { iconClassName } from "../../../../theme/iconRegistry.js";

export { teks };

/* ---------- ikon (garis, 24x24) ---------- */

const JALUR_IKON = {
  centang: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  centangBulat: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16.2 9.6"/>',
  toko: '<path d="M4 10v9h16v-9"/><path d="M3 10l1.6-5h14.8L21 10z"/><path d="M9.5 19v-5h5v5"/>',
  mobil: '<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3.5 16h17"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M6.5 11.5h11"/>',
  kamera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.4"/>',
  papan: '<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><path d="M9 4.5V3.5h6v1"/><path d="M9 10h6M9 13.5h6M9 17h3.5"/>',
  dompet: '<path d="M4 7.5h14.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M4 7.5L15.5 4v3.5"/><circle cx="16" cy="13.5" r="1.2"/>',
  struk: '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
  orang: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.6 14.6c2.4-.2 4.3 1.3 4.9 4.4"/>',
  tautan: '<path d="M10 14l4-4"/><path d="M8.5 11.5l-2 2a3.3 3.3 0 0 0 4.7 4.7l2-2"/><path d="M15.5 12.5l2-2a3.3 3.3 0 0 0-4.7-4.7l-2 2"/>',
  grafik: '<path d="M4 20V5"/><path d="M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  lonceng: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5h4"/>',
  palet: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.3.4-2.4 1.7-2.4h1.9a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9.2-8.5-9.2z"/><circle cx="8" cy="11" r="1.1"/><circle cx="11" cy="7.6" r="1.1"/><circle cx="15.4" cy="8.6" r="1.1"/>',
  dunia: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5S14.4 18.1 12 20.5C9.6 18.1 8.6 15.3 8.6 12S9.6 5.9 12 3.5z"/>',
  perisai: '<path d="M12 3.5l7 2.6v5.6c0 4.4-2.9 7.5-7 8.8-4.1-1.3-7-4.4-7-8.8V6.1z"/><path d="M9 12.2l2.2 2.2 4-4"/>',
  ponsel: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M11 18h2"/>',
  hati: '<path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z"/>',
  cari: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l4.5 4.5"/>',
  unggah: '<path d="M12 15.5V5"/><path d="M8 9l4-4 4 4"/><path d="M5 15.5v3.5h14v-3.5"/>',
  gembok: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  kalender: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  label: '<path d="M4 4.5h7.5l8.5 8.5-7 7-8.5-8.5z"/><circle cx="8.3" cy="8.8" r="1.3"/>',
  bagikan: '<circle cx="17" cy="6" r="2.4"/><circle cx="7" cy="12" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M9.1 10.9l5.8-3.3M9.1 13.1l5.8 3.3"/>',
  rumah: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V20h11V9.5"/>',
  daftar: '<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17" r="1"/>',
  pesan: '<path d="M4.5 5.5h15v10h-8.5L7 19v-3.5H4.5z"/>',
  koin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  jam: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  surat: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M4 7l8 6 8-6"/>',
  bintang: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>',
  kunci: '<circle cx="8.5" cy="14.5" r="3.5"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>',
  mata: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  silang: '<path d="M6 6l12 12M18 6L6 18"/>',
  ulang: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L19.5 9"/><path d="M19.5 4.5V9H15"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1L4.5 15"/><path d="M4.5 19.5V15H9"/>',
  sekolah: '<path d="M3 9.5L12 5l9 4.5-9 4.5z"/><path d="M7 11.5v4.5c1.4 1.3 3 2 5 2s3.6-.7 5-2v-4.5"/>',
};

export function ikon(nama, kelas = "") {
  return `<svg class="${kelas}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${JALUR_IKON[nama] ?? ""}</svg>`;
}

export function ikonGoogle() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"/></svg>`;
}

/* ---------- foto mobil ---------- */

const FOTO_MOBIL = `${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1] ?? ""}images/contoh-mobil/`;

/**
 * Foto asli mobil contoh: images/contoh-mobil/<nama>.webp, 4:3, 480x360.
 * @param {string} nama nama berkas tanpa .webp
 * @param {{lencana?: string, fokus?: string, zoom?: number}} [pilihan]
 *   zoom dengan titik fokus: potongan dekat (lampu, velg) dari foto yang sama,
 *   untuk contoh galeri beberapa foto satu mobil.
 */
export function fotoMobil(nama, { lencana = "", fokus = "50% 50%", zoom = 1 } = {}) {
  const dekat = zoom > 1 ? ` style="transform:scale(${zoom});transform-origin:${fokus}"` : "";
  return `<div class="pv-foto">
    ${lencana ? `<span class="pv-foto__lencana">${teks(lencana)}</span>` : ""}
    <img src="${FOTO_MOBIL}${nama}.webp" alt="" width="480" height="360" loading="lazy" decoding="async"${dekat}>
  </div>`;
}

/* ---------- bingkai ---------- */

export function jendela(alamat, isi, { tebal = "" } = {}) {
  const [awal, ...sisa] = String(alamat).split("/");
  return `<div class="pv pv-jendela" role="img" aria-label="Contoh tampilan ${teks(alamat)}">
    <div class="pv-jendela__bar">
      <div class="pv-jendela__titik"><i></i><i></i><i></i></div>
      <div class="pv-jendela__alamat">${ikon("gembok")}<b>${teks(tebal || awal)}</b>${sisa.length ? `<span>/${teks(sisa.join("/"))}</span>` : ""}</div>
    </div>
    <div class="pv-jendela__layar">${isi}</div>
  </div>`;
}

export function ponsel(isi, { label = "Contoh tampilan di HP", kecil = false, latar = "" } = {}) {
  return `<div class="pv pv-ponsel${kecil ? " pv-ponsel--kecil" : ""}" role="img" aria-label="${teks(label)}">
    <div class="pv-ponsel__layar"${latar ? ` style="background:${latar}"` : ""}><div class="pv-ponsel__isi">${isi}</div></div>
  </div>`;
}

/**
 * Menu bawah HP, tiruan menu kapsul aplikasi (buyerCapsuleFooterNav.js): daftar
 * menu dan ikon Font Awesome-nya sama dengan yang dipakai aplikasi, ukurannya
 * lihat .pv-navbawah di previewStyles.js.
 * @param {{id: string, label: string, icon: string}[]} menu
 * @param {string} aktif id menu yang sedang dibuka
 */
export function navBawah(menu, aktif) {
  return `<div class="pv-navbawah"><div class="pv-navbawah__bar">${menu.map((m) => `<span class="pv-navbawah__item${m.id === aktif ? " aktif" : ""}" data-menu="${teks(m.id)}"><span class="pv-navbawah__ikon"><i class="${iconClassName(m.icon)}" aria-hidden="true"></i></span><span class="pv-navbawah__label">${teks(m.label)}</span></span>`).join("")}</div></div>`;
}

/** Kerangka dasbor showroom: menu samping + isi. */
export function aplikasiShowroom(isi, { aktif = "" } = {}) {
  const menu = [
    ["dasbor", "Dashboard", "grafik"],
    ["showroom", "Showroom Saya", "toko"],
    ["katalog", "Katalog", "mobil"],
    ["inspeksi", "Inspeksi", "papan"],
    ["transaksi", "Transaksi", "struk"],
    ["pelanggan", "Data Pelanggan", "orang"],
    ["marketing", "Marketing", "bagikan"],
    ["langganan", "Langganan", "kalender"],
  ];
  return `<div class="pv-app">
    <aside class="pv-app__samping">
      <div class="pv-app__logo">${logoShowroom(20)}Prima Jaya</div>
      ${menu.map(([kunci, label, gambar]) => `<div class="pv-app__menu${kunci === aktif ? " pv-app__menu--aktif" : ""}">${ikon(gambar)}${teks(label)}</div>`).join("")}
    </aside>
    <div class="pv-app__isi">${isi}</div>
  </div>`;
}

/** Logo showroom contoh: "PJ" di kotak biru tua. */
export function logoShowroom(ukuran = 24) {
  return `<span style="display:inline-grid;place-items:center;width:${ukuran}px;height:${ukuran}px;border-radius:${Math.round(ukuran / 4)}px;background:#123f73;color:#f6c443;font-weight:800;font-size:${Math.round(ukuran * 0.42)}px;flex:none">PJ</span>`;
}

export function status(label, warna) {
  return `<span class="pv-status pv-status--${warna}">${teks(label)}</span>`;
}

/** Donat status: [[label, nilai, warna]] */
export function donat(data, tengah, bawah) {
  const total = data.reduce((jumlah, [, nilai]) => jumlah + nilai, 0) || 1;
  const keliling = 2 * Math.PI * 38;
  let jalan = 0;
  const busur = data.map(([, nilai, warna]) => {
    const panjang = (nilai / total) * keliling;
    const potong = `<circle cx="50" cy="50" r="38" fill="none" stroke="${warna}" stroke-width="13" stroke-dasharray="${Math.max(panjang - 2.5, 0)} ${keliling}" stroke-dashoffset="${-jalan}" transform="rotate(-90 50 50)"/>`;
    jalan += panjang;
    return potong;
  }).join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${busur}
    <text x="50" y="50" text-anchor="middle" font-size="17" font-weight="800" fill="#1c1917">${teks(tengah)}</text>
    <text x="50" y="63" text-anchor="middle" font-size="7.5" fill="#6b6b6b">${teks(bawah)}</text>
  </svg>`;
}

export function rupiah(angka) {
  return `Rp ${Number(angka).toLocaleString("id-ID")}`;
}
