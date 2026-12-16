/**
 * Tampilan sidebar aplikasi (semua peran): latar putih, setiap grup menu
 * berupa kotak berwarna pastel yang bisa dibuka-tutup, menu tunggal berupa
 * kotak netral. Grup yang terbuka diberi garis tegas di kirinya.
 *
 * Gayanya disuntikkan sekali ke <head> (bukan kelas Tailwind) karena
 * tailwind.css sudah dikompilasi: kelas baru tidak akan ada di sana.
 */

const STYLE_ID = "pbsb_sidebar_style";

/**
 * Warna grup, dipakai berurutan dari grup pertama. `tint` latar kotak,
 * `accent` garis kiri, panah dan icon, `ink` teks. Setiap `ink` sudah dicek
 * kontrasnya minimal 4,5:1 di atas `tint` maupun putih.
 */
export const SIDEBAR_GROUP_TONES = [
  { tint: "#fdebe4", accent: "#ea6a43", ink: "#ad4e32" },
  { tint: "#fff1e2", accent: "#e07f24", ink: "#a15b1a" },
  { tint: "#e2f8fb", accent: "#16a3b6", ink: "#107987" },
  { tint: "#ddf7e7", accent: "#22a35a", ink: "#1a7c44" },
  { tint: "#f9e7fc", accent: "#c03bd1", ink: "#a934b8" },
  { tint: "#ffe8eb", accent: "#e5485f", ink: "#bc3b4e" },
  { tint: "#e2f0e7", accent: "#2f7a50", ink: "#2d754d" },
  { tint: "#f7eae7", accent: "#a9503f", ink: "#a64e3e" },
  { tint: "#fdf1de", accent: "#c58a22", ink: "#8e6318" },
  { tint: "#edf0fd", accent: "#5463d8", ink: "#515fcf" },
];

export function sidebarGroupTone(index = 0) {
  return SIDEBAR_GROUP_TONES[Math.abs(Number(index) || 0) % SIDEBAR_GROUP_TONES.length];
}

export function ensureSidebarStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbsb {
      --pbsb-ink: #1f2937;
      --pbsb-muted: #64748b;
      --pbsb-line: #e8e3dc;
      --pbsb-focus: var(--pb-brand-primary, #1e81b0);
      /* Garis kanan digambar sebagai latar, bukan border, supaya bagian atas
         (.pbsb-band) bisa menutupinya dan menyambung ke header tanpa sekat. */
      background: linear-gradient(to left, var(--pbsb-line) 0 1px, #ffffff 1px 100%);
      color: var(--pbsb-ink);
      /* Tanpa jarak atas: elemen sticky di wadah yang bisa digulir menempel di
         bawah padding wadahnya, jadi .pbsb-band akan turun sejauh padding itu. */
      padding: 0 12px 24px;
      scrollbar-width: thin;
      scrollbar-color: #d6dce5 transparent;
    }
    .pbsb--drawer {
      background: #ffffff;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
    }
    .pbsb::-webkit-scrollbar { width: 6px; }
    .pbsb::-webkit-scrollbar-thumb { background: #d6dce5; border-radius: 999px; }
    .pbsb::-webkit-scrollbar-track { background: transparent; }

    /* Bagian atas sidebar: setinggi header aplikasi (--pb-app-header-h dari
       appShell), latar dan garis bawahnya sama, jadi keduanya menyatu. Di
       dasbor showroom berwarna, warnanya diatur showroomHeaderColor.js. */
    .pbsb-band {
      position: sticky;
      top: 0;
      z-index: 2;
      isolation: isolate;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: var(--pb-app-header-h, 64px);
      margin: 0 -12px 16px;
      padding: 8px 16px;
      background: #ffffff;
      border-bottom: 1px solid var(--pb-border, #e7dccd);
    }
    .pbsb-band::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      background: var(--pb-shell-app-header, #ffffff);
    }
    .pbsb--rail .pbsb-band { justify-content: center; padding: 8px 0; }

    .pbsb-brand-name {
      margin: 0;
      color: var(--pbsb-ink);
      font-size: 18px;
      font-weight: 600;
      line-height: 24px;
    }
    .pbsb-brand-tagline {
      margin: 0;
      color: var(--pbsb-muted);
      font-size: 11px;
      font-weight: 400;
      line-height: 16px;
    }
    .pbsb-brand-mark {
      display: inline-flex;
      width: 44px;
      height: 44px;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background: #eef2f8;
      color: #334155;
    }

    /* Ikon showroom di rail: gambar persegi apa adanya, tanpa kotak abu.
       Garis tipis supaya ikon berlatar putih tetap terlihat di atas putih;
       di atas warna showroom diganti cincin putih. */
    .pbsb-brand-mark--image { background: transparent; }
    .pbsb-brand-mark-img {
      display: block;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.1);
    }
    html[data-slr-header] .pbsb-band .pbsb-brand-mark-img { box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85); }

    /* Tombol alat (ciutkan sidebar, tutup drawer). Display-nya sengaja tidak
       diatur di sini: kelas Tailwind hidden / md:inline-flex yang mengurusnya. */
    .pbsb-tool {
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--pbsb-line);
      border-radius: 10px;
      background: #ffffff;
      color: #475569;
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      line-height: 18px;
      cursor: pointer;
      transition: background-color .15s, color .15s;
    }
    .pbsb-tool:hover { background: #f6f8fb; color: var(--pbsb-ink); }
    .pbsb-tool:focus-visible { outline: 2px solid var(--pbsb-focus); outline-offset: 2px; }
    .pbsb-tool--round { width: 40px; height: 40px; padding: 0; border-radius: 999px; }

    .pbsb-nav {
      --sb-tint: #eef2f8;
      --sb-accent: #64748b;
      --sb-ink: #1f2a3c;
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    .pbsb-group { display: grid; min-width: 0; }
    /* Kerangka menu selama Master Sidebar dimuat (sidebar.js). */
    .pbsb-pill--placeholder { background: #eef2f8; animation: pbsb-placeholder 1.2s ease-in-out infinite alternate; }
    @keyframes pbsb-placeholder { from { opacity: 0.55; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .pbsb-pill--placeholder { animation: none; } }

    .pbsb-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-width: 0;
      min-height: 42px;
      margin: 0;
      padding: 10px 14px 10px 13px;
      border: 0;
      border-left: 3px solid transparent;
      border-radius: 10px;
      background: var(--sb-tint);
      color: var(--sb-ink);
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      text-align: left;
      text-decoration: none;
      cursor: pointer;
      transition: background-color .15s, border-color .15s;
    }
    .pbsb-pill:hover { background: color-mix(in srgb, var(--sb-tint) 90%, var(--sb-accent)); }
    .pbsb-pill:focus-visible { outline: 2px solid var(--sb-accent); outline-offset: 2px; }
    .pbsb-pill.is-open { border-left-color: var(--sb-accent); }
    .pbsb-pill.has-active { font-weight: 600; }
    .pbsb-pill--link.is-active {
      --sb-accent: var(--pb-brand-primary, #1e81b0);
      background: #e4eaf3;
      border-left-color: var(--sb-accent);
      font-weight: 600;
    }
    .pbsb-pill-label { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .pbsb-pill .pbsb-pill-icon { display: none; }
    .pbsb-chevron {
      flex: none;
      display: inline-flex;
      width: 16px;
      height: 16px;
      align-items: center;
      justify-content: center;
      color: var(--sb-accent);
      font-size: 11px;
      transition: transform .15s;
    }
    .pbsb-pill.is-open .pbsb-chevron { transform: rotate(180deg); }

    .pbsb-children { display: grid; gap: 2px; min-width: 0; padding: 6px 0 4px 10px; }
    .pbsb-children[hidden] { display: none; }
    .pbsb-item {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      min-height: 40px;
      padding: 8px 10px;
      border-radius: 8px;
      color: var(--pbsb-ink);
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      text-decoration: none;
      transition: background-color .15s;
    }
    .pbsb-item:hover { background: color-mix(in srgb, var(--sb-tint) 55%, #ffffff); }
    .pbsb-item:focus-visible { outline: 2px solid var(--sb-accent); outline-offset: 1px; }
    .pbsb-item.is-active { background: var(--sb-tint); color: var(--sb-ink); font-weight: 600; }
    .pbsb-item-label { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .pbsb-icon {
      flex: none;
      display: inline-flex;
      width: 20px;
      height: 20px;
      align-items: center;
      justify-content: center;
      color: var(--sb-accent);
      font-size: 15px;
    }

    /* Rail: sidebar diciutkan, tinggal icon. Judul grup diganti garis warna
       grup, dan menu di dalamnya selalu tampil sebagai icon. */
    .pbsb--rail .pbsb-nav { justify-items: center; gap: 10px; }
    .pbsb--rail .pbsb-group { justify-items: center; gap: 4px; }
    .pbsb--rail .pbsb-group::before {
      content: "";
      width: 24px;
      height: 3px;
      margin-bottom: 4px;
      border-radius: 999px;
      background: var(--sb-accent);
    }
    .pbsb--rail .pbsb-group > .pbsb-pill { display: none; }
    .pbsb--rail .pbsb-children,
    .pbsb--rail .pbsb-children[hidden] { display: grid; justify-items: center; gap: 4px; padding: 0; }
    .pbsb--rail .pbsb-pill,
    .pbsb--rail .pbsb-item {
      width: 44px;
      height: 44px;
      min-height: 44px;
      padding: 0;
      justify-content: center;
      border-left-width: 0;
      position: relative;
    }
    .pbsb--rail .pbsb-pill .pbsb-pill-icon { display: inline-flex; }
    .pbsb--rail .pbsb-pill-label,
    .pbsb--rail .pbsb-item-label,
    .pbsb--rail .pbsb-chevron {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .pbsb--rail .pbsb-pill--link.is-active,
    .pbsb--rail .pbsb-item.is-active { box-shadow: inset 0 0 0 2px var(--sb-accent); }

    @media (prefers-reduced-motion: reduce) {
      .pbsb *, .pbsb *::before { transition: none !important; }
    }
  `;
  document.head.append(style);
}
