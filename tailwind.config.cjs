/**
 * Konfigurasi build statis, menggantikan mesin JIT yang dulu jalan di
 * peramban (public/assets/js/theme/tailwindcss.js, dihapus).
 *
 * Satu-satunya perluasan tema yang pernah didaftarkan di runtime lama
 * (tailwindRuntimeConfig.js -> syncTailwindConfig) adalah:
 *   - theme.extend.colors.brand dengan sejumlah tingkat kegelapan -- diperiksa,
 *     TIDAK ada satu pun kelas warna brand itu dipakai di seluruh kode.
 *     Aman diabaikan.
 *   - theme.extend.boxShadow.card -- DIPAKAI (grep: 111 kecocokan literal
 *     "shadow-card" tersebar di banyak halaman). Nilai aslinya dihitung dari
 *     theme.layout.shadowDepth yang bisa diubah admin lewat Design Studio.
 *     Supaya kelas shadow-card tetap ikut berubah live setelah build statis
 *     ini, nilainya diarahkan ke custom property yang sudah dipakai di
 *     tempat lain untuk hal yang sama: var(--pb-shadow-card). Itu disetel di
 *     <html> oleh tailwindRuntimeConfig.js setiap tema diterapkan, jadi kelas
 *     shadow-card di CSS statis ini hanya menunjuk ke variabel itu -- bukan
 *     ke angka tetap.
 *
 * Breakpoint sm/md/lg/xl/2xl ditulis ulang di plugin bawah dengan angka yang
 * sama dengan bawaan Tailwind, tapi hanya berlaku bila <html> TIDAK berkelas
 * pb-mobile-frame. Kelas itu dipasang selama halaman pembeli atau halaman
 * showroom terbuka (layout/mobileFrame.js): di sana tampilan HP dipakai di
 * semua layar, jadi aturan layar lebar harus mati walau layarnya lebar.
 * Bungkus :where() tidak menambah bobot selektor, jadi di halaman lain
 * (seller, admin, landing) hasilnya sama persis seperti sebelumnya.
 */
const plugin = require("tailwindcss/plugin");

const SCREENS = [
  ["sm", "640px"],
  ["md", "768px"],
  ["lg", "1024px"],
  ["xl", "1280px"],
  ["2xl", "1536px"],
];

const breakpointsOutsideMobileFrame = plugin(({ addVariant }) => {
  for (const [name, width] of SCREENS) {
    addVariant(name, `@media (min-width: ${width}) { :where(html:not(.pb-mobile-frame)) & }`);
  }
  // max-*: layar sempit, dan selalu di dalam kolom HP.
  for (const [name, width] of SCREENS) {
    addVariant(`max-${name}`, [
      `@media not all and (min-width: ${width}) { & }`,
      ":where(html.pb-mobile-frame) &",
    ]);
  }
});

module.exports = {
  content: [
    "./public/index.html",
    "./public/app.html",
    "./public/assets/js/**/*.js",
  ],
  theme: {
    // Kosong: breakpoint-nya didaftarkan breakpointsOutsideMobileFrame.
    screens: {},
    extend: {
      fontFamily: {
        sans: [
          "Plus Jakarta Sans",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "var(--pb-shadow-card)",
      },
    },
  },
  plugins: [breakpointsOutsideMobileFrame],
};
