/**
 * Seluruh kalimat, tautan, dan aset landing Carlynk.
 *
 * Dipisah dari markup supaya mengubah kopi tidak berarti mengubah HTML.
 * Landing sebelumnya menaruh teks langsung di dalam string markup 30 KB, dan
 * mengganti satu headline berarti menyisir tag.
 *
 * Penanda *bintang* pada judul menjadi sorotan emas. Itu satu-satunya markup
 * yang boleh ada di dalam teks; sisanya di-escape.
 */

/**
 * Alamat dasar gambar landing.
 *
 * Tidak boleh ditulis absolut. Aset frontend disajikan lewat jalur berprefiks
 * versi (assets/v-<token>/...) supaya peramban boleh menyimpannya selamanya,
 * dan jalur absolut lolos dari prefiks itu -- gambarnya akan terus disajikan
 * dari cache lama walau berkasnya sudah diganti, tanpa gejala apa pun.
 *
 * Jalur relatif juga tidak menyelesaikan masalahnya: atribut src di dalam
 * innerHTML diselesaikan terhadap URL dokumen, bukan URL modul, jadi ikut
 * rusak begitu pengunjung mendarat di rute berlapis seperti /s/<slug>.
 *
 * Yang benar menurunkannya dari URL modul ini sendiri, yang sudah membawa
 * tokennya. Yang dicari prefiksnya, bukan kedalaman foldernya, jadi tetap
 * benar baik saat modul dimuat apa adanya maupun setelah dibundel esbuild --
 * keduanya menaruh berkas di bawah folder aset yang sama.
 */
const ASET = `${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1] ?? ""}images/landing/`;

/**
 * Bagian bergulir dibentuk sebagai daftar slide, bukan daftar kartu.
 *
 * Desainnya memperlihatkan tiga titik tapi hanya menyertakan slide pertama --
 * slide kedua dan ketiga menyusul. Satu slide berisi sepasang kartu, persis
 * seperti yang tergambar. Selama daftarnya cuma berisi satu slide, titik dan
 * panahnya tidak dirender sama sekali; begitu slide kedua ditambahkan di sini,
 * kontrolnya muncul sendiri tanpa perlu menyentuh markup atau interaksi.
 */
export const KONTEN = Object.freeze({
  nav: {
    logoTeal: `${ASET}logo-carlynk-teal.webp`,
    logoPutih: `${ASET}logo-carlynk-putih.webp`,
    daftar: "Daftar",
    masuk: "Masuk",
    produk: "Fitur Lengkap",
  },

  hero: {
    // "\n" = ganti baris (permintaan 2026-12-22): tiga baris tetap.
    // *...* = emas. "Manajemen" sewarna "Satu Platform untuk" (permintaan 2026-12-23).
    judul: "Satu Platform\nuntuk Manajemen\n*Showroom Mobil*",
    deskripsi: "Solusi terintegrasi untuk pengelolaan katalog mobil, jangkauan pembeli nasional, penerimaan booking fee dan sistem affiliate profesional, praktis dan hemat biaya.",
    // Gambar hero berlapis: ponsel diam, tiga mobil melayang sendiri-sendiri.
    // Desain baru 2026-12-30 (hero-v2-*): empat lapisan transparan dari
    // desainernya, dipotong ke bingkai yang sama dengan gambar lama
    // (894 x 745). x, y, lebar, dan tinggi tiap mobil adalah kotaknya di
    // bingkai itu, jadi saat diam lapisan-lapisannya menyusun gambar utuhnya.
    // Urutan daftar = urutan tumpukan: yang terakhir paling depan. Login dan
    // gambar promo Mitra masih memakai lapisan lama (hero-ponsel, hero-mobil-*).
    gambar: {
      lebar: 894,
      tinggi: 745,
      ponsel: `${ASET}hero-v2-ponsel.webp`,
      mobil: [
        { kunci: "suv", gambar: `${ASET}hero-v2-mobil-suv.webp`, x: 252, y: 128, lebar: 385, tinggi: 188 },
        { kunci: "sedan", gambar: `${ASET}hero-v2-mobil-sedan.webp`, x: 0, y: 256, lebar: 454, tinggi: 157 },
        { kunci: "hatchback", gambar: `${ASET}hero-v2-mobil-hatchback.webp`, x: 204, y: 416, lebar: 394, tinggi: 166 },
      ],
    },
    alt: "Katalog mobil showroom tampil di layar ponsel",
    tombolUtama: "Buat Showroom Sekarang",
    tombolKedua: "Contoh Katalog",
  },

  // Disembunyikan dari landing sejak 2026-12-18 atas permintaan; isinya
  // disimpan supaya bisa ditampilkan lagi dengan tampil: true.
  masalah: {
    tampil: false,
    judul: "*Masih Mengandalkan* Jualan Mobil Hanya Lewat Media Sosial & Brosur?",
    subjudul: "Hambatan utama dalam meningkatkan omzet penjualan di era digital",
    latar: `${ASET}bg-showroom-teal.jpg`,
    slides: [
      [
        {
          teks: "Calon pembeli sering *bingung mencari stok* mobil yang masih ready karena *postingan tertimbun*.",
          gambar: `${ASET}masalah-bingung-cari-stok.webp`,
          alt: "Pembeli kebingungan mencari stok mobil",
        },
        {
          teks: "Harus *membalas chat satu per satu* untuk menanyakan spesifikasi, harga, atau kondisi unit.",
          gambar: `${ASET}masalah-balas-chat.webp`,
          alt: "Penjual membalas chat satu per satu",
        },
      ],
    ],
  },

  // "Menu & Fitur": daftar fitur di kanan, ponsel di kiri yang layarnya
  // berganti mengikuti fitur yang sedang disorot. Keterangan dan ikon tiap
  // fitur diambil dari halaman Produk lewat id-nya (carlynkProduk/content.js),
  // jadi keduanya tidak bisa berselisih. "layar" menunjuk LAYAR_PONSEL di
  // carlynkProduk/previews.js; beberapa fitur boleh berbagi satu layar.
  menu: {
    judul: "Menu & Fitur",
    fitur: [
      { id: "katalog", judul: "Katalog Online", layar: "katalog" },
      { id: "detail-mobil", judul: "Halaman Detail Mobil", layar: "detail" },
      { id: "daftar-stok", judul: "Kelola Stok", layar: "stok" },
      { id: "inspeksi", judul: "Inspeksi Kendaraan", layar: "detail" },
      { id: "booking", judul: "Booking Fee Online", layar: "booking" },
      { id: "transfer", judul: "Konfirmasi Transfer", layar: "transfer" },
      { id: "data-pelanggan", judul: "Data Pelanggan", layar: "pelanggan" },
      { id: "link-marketing", judul: "Tim Marketing & Affiliate", layar: "marketing" },
      { id: "komisi", judul: "Komisi Otomatis", layar: "marketing" },
      { id: "dasbor", judul: "Dasbor Penjualan", layar: "dasbor" },
      { id: "branding", judul: "Custom Branding", layar: "branding" },
      // Domain sendiri tidak ada di semua paket (lihat utils/planCustomDomain.js).
      { id: "domain", judul: "Domain Sendiri", layar: "domain", paket: "Paket tertentu" },
    ],
  },

  // Kunci "ikon" menunjuk gambar di IKON_KENAPA (markup.js).
  kenapa: {
    judul: "Kenapa Harus Carlynk.id?",
    poin: [
      {
        ikon: "kilat",
        judul: "Instan Setup",
        deskripsi: "Bangun showroom digital profesional dan tampilkan katalog unit dalam hitungan menit.",
      },
      {
        ikon: "palet",
        judul: "Custom Branding",
        deskripsi: "Tampilkan logo, warna dan tautan khusus agar showroom digital sepenuhnya mencerminkan identitas bisnis Anda.",
      },
      {
        ikon: "tim",
        judul: "Marketing & Affiliate",
        deskripsi: "Kelola tim marketing dan jaringan affiliate untuk memperluas jangkauan serta mempercepat penjualan unit.",
      },
      {
        ikon: "perangkat",
        judul: "Multi-Device",
        deskripsi: "Dapat diakses melalui berbagai device seperti laptop, HP dan tab.",
      },
      {
        ikon: "ponsel",
        judul: "User Friendly",
        deskripsi: "Interface modern dan praktis, mudah digunakan oleh admin showroom maupun calon pembeli.",
      },
      {
        ikon: "lapisan",
        judul: "All-in-One Solution",
        deskripsi: "Menyediakan seluruh kebutuhan showroom mobil dalam satu platform terintegrasi.",
      },
    ],
  },

  // tampil: false = bagian tidak dipasang di halaman (isi tetap disimpan
  // supaya mudah ditampilkan lagi). Disembunyikan atas permintaan pemilik
  // produk 2026-12-28, bersama pita Our Partner.
  testimoni: {
    tampil: false,
    judul: "Review Jujur Pengguna Carlynk",
    bintang: 5,
    slides: [
      [
        {
          kutipan: "Dulu sering kehilangan pembeli luar kota karena ragu mau DP. Sekarang pakai Carlynk, showroom kelihatan jauh lebih profesional dan closing DP jadi lebih cepat.",
          nama: "Randy Utama",
          jabatan: "Owner AutoMobil, Jakarta",
          foto: `${ASET}testimoni-randy-utama.jpg`,
        },
        {
          kutipan: "Manajemen stok jadi rapi banget. Pembeli tinggal saya kasih link website, langsung bisa pilih unit, cek harga, dan langsung WhatsApp unit yang ditaksir.",
          nama: "Ridwan Widada",
          jabatan: "Owner GibranAuto, Solo",
          foto: `${ASET}testimoni-ridwan-widada.jpg`,
        },
      ],
    ],
  },

  partner: {
    tampil: false,
    label: "Our Partner",
    latar: `${ASET}bg-partner.jpg`,
    // Kacunk Motor tidak punya berkas logo. Di file desain namanya memang
    // diketik sebagai teks, bukan gambar, jadi di sini pun ditulis sebagai
    // teks sampai logonya ada.
    logo: [
      { nama: "KT88 Cars", gambar: `${ASET}partner-kt88cars.webp` },
      { nama: "Garasi.id", gambar: `${ASET}partner-garasi-id.webp` },
      { nama: "Kacunk Motor", gambar: "" },
    ],
  },

  penutup: {
    judul: "Siap Bikin Showroom Mobil Anda *Naik Kelas* dan *Jual Lebih Banyak* Unit?",
    deskripsi: "Bergabunglah dengan puluhan showroom digital lainnya di seluruh Indonesia sekarang.",
    tombolUtama: "Buat Showroom Sekarang",
    tombolKedua: "Chat Konsultasi",
  },

  footer: {
    latar: `${ASET}bg-footer.jpg`,
    kolom: [
      [
        { label: "Tentang Carlynk", kunci: "tentang" },
        { label: "Fitur", kunci: "fitur" },
        { label: "Harga", kunci: "harga" },
      ],
      [
        { label: "Demo Showroom", kunci: "demo" },
        { label: "Syarat & Ketentuan", kunci: "syarat" },
        { label: "Kebijakan Privasi", kunci: "privasi" },
      ],
    ],
    sosial: [
      { label: "Facebook", ikon: "facebook", kunci: "facebook" },
      { label: "Instagram", ikon: "instagram", kunci: "instagram" },
      { label: "WhatsApp", ikon: "whatsapp", kunci: "konsultasi" },
    ],
    hakCipta: "Copyright © 2026 Carlynk",
  },
});

/**
 * Tujuan setiap tautan landing.
 *
 * Halaman legal mempunyai rute khusus. Kanal konsultasi WhatsApp tetap
 * terpisah dan tidak dipakai sebagai tujuan tautan legal.
 */
export function bangunRute(tautanWhatsapp = "", tautanMasuk = "") {
  const wa = tautanWhatsapp || "#";

  return Object.freeze({
    daftar: "/daftar-showroom",
    masuk: tautanMasuk || "/login/seller",
    demo: "/contoh-katalog",
    konsultasi: wa,
    // "Tentang Carlynk" di footer membawa kembali ke bagian atas landing.
    tentang: "#top",
    fitur: "#fitur",
    produk: "/produk",
    harga: "#harga",
    syarat: "/syarat-ketentuan",
    privasi: "/kebijakan-privasi",
    facebook: null,
    instagram: null,
  });
}
