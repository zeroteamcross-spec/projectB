/**
 * Contoh tampilan setiap fitur, digambar ulang dari layar aplikasi dengan
 * data rekaan: showroom "Prima Jaya Motor", mobil dan nama pembeli contoh.
 * Label dan urutannya mengikuti layar aplikasi yang sebenarnya supaya calon
 * pelanggan melihat apa yang memang akan mereka dapat.
 */

import {
  aplikasiShowroom,
  donat,
  fotoMobil,
  ikon,
  ikonGoogle,
  jendela,
  logoShowroom,
  navBawah,
  ponsel,
  rupiah,
  status,
  teks,
} from "./ui.js";
import { BUYER_MOBILE_CAPSULE_ITEMS } from "../../../buyer/components/buyerCapsuleNavItems.js";
import { AFFILIATE_ACCOUNT_NAV_ITEMS } from "../../../affiliate/components/affiliateNavItems.js";

const SHOWROOM = "Prima Jaya Motor";
const ALAMAT_KATALOG = "carlynk.id/prima-jaya-motor";

/*
 * Mobil contoh. Nama dan warnanya mengikuti fotonya: foto asli dari Unsplash
 * (lisensi Unsplash: bebas dipakai, juga untuk usaha, tanpa wajib menulis
 * nama fotografer), dipotong 4:3, pelat nomornya diburamkan, disimpan sebagai
 * WebP 480x360 di images/contoh-mobil/. Asal fotonya (unsplash.com/photos/...):
 * innova 1gpG9X34UWI, hrv qLAhoJOpjwg, rush Dg4KQSC7jOo, jazz cOX-IQfERx8,
 * fortuner dpreeHRIIDA, eclipse s-3Er2tcxso.
 */
const MOBIL = {
  innova: { nama: "Toyota Kijang Innova 2.4 V AT", tahun: 2021, km: "45.000", warna: "Putih", harga: 385000000, promo: 373450000, jenis: "mpv", foto: "innova", plat: "D 1871 PJ", transmisi: "Otomatis" },
  hrv: { nama: "Honda HR-V 1.5 SE", tahun: 2021, km: "27.500", warna: "Merah", harga: 289000000, jenis: "suv", foto: "hrv", plat: "D 1902 PJ", transmisi: "Otomatis" },
  rush: { nama: "Toyota Rush 1.5 TRD Sportivo AT", tahun: 2020, km: "61.000", warna: "Hitam", harga: 229000000, jenis: "suv", foto: "rush", plat: "D 1774 PJ", transmisi: "Otomatis" },
  jazz: { nama: "Honda Jazz RS CVT", tahun: 2019, km: "33.000", warna: "Abu-abu", harga: 219000000, jenis: "hatch", foto: "jazz", plat: "D 2431 PJ", transmisi: "Otomatis" },
  fortuner: { nama: "Toyota Fortuner 2.4 VRZ", tahun: 2019, km: "72.000", warna: "Putih", harga: 435000000, jenis: "suv", foto: "fortuner", plat: "D 1520 PJ", transmisi: "Otomatis" },
  eclipse: { nama: "Mitsubishi Eclipse Cross Ultimate", tahun: 2020, km: "18.200", warna: "Biru", harga: 355000000, jenis: "suv", foto: "eclipse", plat: "D 2085 PJ", transmisi: "Otomatis" },
};

function foto(m, lencana = "") {
  return fotoMobil(m.foto, { lencana });
}

/* ---------------------------------------------------------------------- */
/* Hero                                                                    */
/* ---------------------------------------------------------------------- */

export function pratinjauHero(melayang = []) {
  const warnaLencana = ["#16a37c", "#f4b62f"];
  return `
    ${jendela("showroom.carlynk.id/seller", aplikasiShowroom(dasborIsi(), { aktif: "dasbor" }))}
    ${ponsel(katalogIsi(), { label: "Contoh katalog online di HP" })}
    ${melayang.map((m, i) => `<div class="pd-melayang pd-melayang--${i + 1}" aria-hidden="true">
      <i style="background:${warnaLencana[i] ?? "#00707a"}">${ikon(m.ikon)}</i>
      <span><b>${teks(m.judul)}</b>${teks(m.teks)}</span>
    </div>`).join("")}`;
}

/* ---------------------------------------------------------------------- */
/* Etalase online                                                          */
/* ---------------------------------------------------------------------- */

function katalogIsi({ warnaKepala = "linear-gradient(120deg,#0e5b63,#00808a)", alamat = "" } = {}) {
  const daftar = [[MOBIL.innova, "Promo 3%"], [MOBIL.hrv, "Inspeksi tersedia"], [MOBIL.jazz, ""], [MOBIL.rush, "Inspeksi tersedia"]];
  // Dengan alamat, bilah alamat peramban yang menempati puncak layar.
  const kepala = alamat
    ? `<div class="pv-alamat-hp"><span>${ikon("gembok")}<b>${teks(alamat)}</b></span></div>
    <div class="pv-katalog__kepala" style="background:${warnaKepala}">`
    : `<div class="pv-katalog__kepala" style="background:${warnaKepala};margin-top:-30px;padding-top:40px">`;
  return `
    ${kepala}
      <span class="pv-katalog__merek"><i>${logoShowroom(24)}</i>${teks(SHOWROOM)}</span>
      <span class="pv-katalog__masuk">Masuk</span>
    </div>
    <div class="pv-katalog__badan">
      <div class="pv-cari">${ikon("cari")}Cari merk, tipe, atau model mobil</div>
      <div class="pv-chips">
        <span class="pv-chip pv-chip--aktif">Semua</span><span class="pv-chip">Bensin</span><span class="pv-chip">Diesel</span><span class="pv-chip">EV</span><span class="pv-chip">Hybrid</span>
      </div>
      <div class="pv-baris pv-baris--antara"><span class="pv-tebal" style="font-size:10.5px">Koleksi Mobil</span><span class="pv-kecil">Terbaru ›</span></div>
      <div class="pv-katalog__kisi">
        ${daftar.map(([m, tanda]) => `<div class="pv-kartu-mobil">${foto(m, tanda)}<b>${teks(m.nama)}</b><span>${m.tahun} · ${m.km} KM</span><strong>${rupiah(m.harga)}</strong></div>`).join("")}
      </div>
    </div>
    ${navBawah(BUYER_MOBILE_CAPSULE_ITEMS, "catalog")}`;
}

function katalogOnline() {
  return ponsel(katalogIsi(), { label: "Contoh katalog online showroom di HP" });
}

function detailMobil() {
  const m = MOBIL.innova;
  return ponsel(`
    <div class="pv-galeri" style="margin-top:-30px">${foto(m, "1 / 12 foto")}<div class="pv-galeri__titik"><i></i><i></i><i></i><i></i></div></div>
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-baris pv-baris--antara"><span class="pv-baris" style="gap:4px">${status("Tersedia", "hijau")}${status("Promo 3%", "merah")}</span><span class="pv-kecil">${ikon("hati")}</span></div>
      <b style="font-size:13px;line-height:1.2">${teks(m.nama)}</b>
      <span class="pv-kecil">${teks(m.warna)} · Bandung · 7 kursi</span>
      <div style="display:grid;gap:1px">
        <s class="pv-kecil">${rupiah(m.harga)}</s>
        <span style="font-size:14px;font-weight:800;color:#c0392b">${rupiah(m.promo)}</span>
        <span class="pv-kecil">Kredit mulai ${rupiah(6950000)}</span>
      </div>
      <div class="pv-spes">
        <div>Tahun<b>${m.tahun}</b></div><div>Kilometer<b>${m.km}</b></div><div>Transmisi<b>${teks(m.transmisi)}</b></div>
      </div>
      <div class="pv-inspeksi-ringkas">${ikon("perisai")}<span>Laporan Inspeksi · 12 poin diperiksa</span></div>
      <div class="pv-kisi2">
        <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Booking Sekarang</span>
        <span class="pv-tombol pv-tombol--besar pv-tombol--wa">Konsultasi</span>
      </div>
    </div>`, { label: "Contoh halaman detail mobil di HP", latar: "#fff" });
}

function bagikanLink() {
  return ponsel(`
    <div class="pv-wa">
      <div class="pv-wa__kepala"><i>AR</i>Andi (calon pembeli)</div>
      <div class="pv-gelembung">Ada stok MPV matic di bawah 400 juta, Pak?<small>09.12</small></div>
      <div class="pv-gelembung pv-gelembung--kirim">
        <div class="pv-tautan-kartu"><b>${teks(SHOWROOM)}</b><span>Katalog mobil bekas berkualitas</span><span style="color:#0b7a6e">${teks(ALAMAT_KATALOG)}</span></div>
        Ada, Pak. Semua stok kami bisa dilihat di sini, lengkap dengan foto dan harganya 🙏<small>09.13 ✓✓</small>
      </div>
      <div class="pv-gelembung">Wah lengkap. Innova putihnya masih ada?<small>09.20</small></div>
    </div>`, { label: "Contoh membagikan link katalog lewat WhatsApp", latar: "#e9e1d6" });
}

function domainSendiri() {
  const daftar = [MOBIL.fortuner, MOBIL.hrv, MOBIL.eclipse];
  return jendela("www.namashowroomanda.com", `
    <div style="background:#fff">
      <div class="pv-katalog__kepala" style="background:linear-gradient(120deg,#123f73,#1f6aa8)">
        <span class="pv-katalog__merek"><i>${logoShowroom(24)}</i>${teks(SHOWROOM)}</span>
        <span class="pv-katalog__masuk">Masuk</span>
      </div>
      <div style="display:grid;gap:9px;padding:12px">
        <div class="pv-cari">${ikon("cari")}Cari merk, tipe, atau model mobil</div>
        <div class="pv-kisi3">
          ${daftar.map((m) => `<div class="pv-kartu-mobil">${foto(m)}<b>${teks(m.nama)}</b><span>${m.tahun} · ${m.km} KM</span><strong>${rupiah(m.harga)}</strong></div>`).join("")}
        </div>
      </div>
    </div>`, { tebal: "www.namashowroomanda.com" });
}

/* ---------------------------------------------------------------------- */
/* Stok mobil                                                              */
/* ---------------------------------------------------------------------- */

function stokMobil() {
  const baris = [
    [MOBIL.hrv, status("Tersedia", "hijau"), "Inspeksi: Selesai"],
    [MOBIL.jazz, status("Draft", "abu"), "Inspeksi: Belum dicek"],
    [MOBIL.rush, status("Terjual", "biru"), "Inspeksi: Selesai"],
  ];
  return jendela("showroom.carlynk.id/seller/cars", aplikasiShowroom(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Katalog</div><div class="pv-sub">Kelola mobil yang Anda jual: data, foto, inspeksi, dan status iklannya.</div></div>
      <span class="pv-tombol pv-tombol--hijau">${ikon("tambah")}Tambah mobil</span>
    </div>
    <div class="pv-kartu" style="display:grid;gap:8px">
      <div class="pv-cari">${ikon("cari")}Cari merek, model, warna, plat, atau lokasi</div>
      <div class="pv-chips">
        <span class="pv-chip pv-chip--aktif">Semua <i>24</i></span><span class="pv-chip">Tersedia <i>15</i></span><span class="pv-chip">Draft <i>3</i></span><span class="pv-chip">Terjual <i>6</i></span>
      </div>
      <div>
        ${baris.map(([m, s, inspeksi]) => `<div class="pv-mobil-baris">${foto(m)}<div style="min-width:0">
          <h4>${teks(m.nama)}</h4>
          <div class="pv-kecil">${m.tahun} · ${teks(m.transmisi)} · ${teks(m.warna)} · ${teks(m.plat)}</div>
          <div class="pv-harga">${rupiah(m.harga)}</div>
          <div class="pv-baris" style="margin-top:3px">${s}<span class="pv-kecil">${teks(inspeksi)} · ${m.km} km</span></div>
          <div class="pv-aksi"><span class="pv-tombol">Edit</span><span class="pv-tombol">Foto</span><span class="pv-tombol">Inspeksi</span><span class="pv-tombol">Pratinjau</span></div>
        </div></div>`).join("")}
      </div>
    </div>`, { aktif: "katalog" }));
}

function tambahMobil() {
  const langkah = ["Data Dasar", "Spesifikasi Teknis", "Harga dan Deskripsi"];
  return jendela("showroom.carlynk.id/seller/cars", aplikasiShowroom(`
    <div><div class="pv-judul">Tambah mobil</div><div class="pv-sub">${teks(MOBIL.innova.nama)} · ${teks(MOBIL.innova.plat)}</div></div>
    <div class="pv-langkah" style="grid-template-columns:repeat(3,minmax(0,1fr));display:grid">
      ${langkah.map((l, i) => `<div><i class="${i < 2 ? "selesai" : "sekarang"}">${i < 2 ? "✓" : "3"}</i><span class="${i === 2 ? "pv-tebal" : ""}">${teks(l)}</span></div>`).join("")}
    </div>
    <div class="pv-kartu" style="display:grid;gap:8px">
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Harga cash</label><div>${rupiah(MOBIL.innova.harga)}</div></div>
        <div class="pv-isian"><label>Harga diskon</label><div style="border-color:#e9b8b0;color:#c0392b">${rupiah(MOBIL.innova.promo)}</div></div>
        <div class="pv-isian"><label>Harga kredit mulai</label><div>${rupiah(6950000)}</div></div>
        <div class="pv-isian"><label>Nominal booking fee</label><div>${rupiah(5000000)}</div></div>
      </div>
      <div class="pv-isian"><label>URL YouTube (opsional)</label><div>youtube.com/watch?v=innova-putih</div></div>
      <div class="pv-isian"><label>Deskripsi</label><div>Pemakaian pribadi, servis rutin di bengkel resmi, pajak hidup.</div></div>
      <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Simpan draft</span><span class="pv-tombol pv-tombol--hijau">Simpan &amp; tayangkan</span></div>
    </div>`, { aktif: "katalog" }));
}

function galeriFoto() {
  const m = MOBIL.fortuner;
  // Foto sampul lalu foto dekat dari bagian-bagian mobil yang sama.
  const potongan = [{}, { fokus: "23% 50%", zoom: 2.3 }, { fokus: "54% 67%", zoom: 2.6 }, { fokus: "75% 36%", zoom: 2 }, { fokus: "89% 60%", zoom: 2.4 }];
  return jendela("showroom.carlynk.id/seller/cars/foto", aplikasiShowroom(`
    <div><div class="pv-judul">Foto mobil</div><div class="pv-sub">${teks(m.nama)} · 5 foto</div></div>
    <div class="pv-kisi3">
      ${potongan.map((p, i) => fotoMobil(m.foto, { ...p, lencana: i === 0 ? "Sampul" : `${i + 1}` })).join("")}
      <div class="pv-unggah" style="aspect-ratio:4/3;padding:6px">${ikon("unggah")}<span>Tambah foto</span></div>
    </div>
    <div class="pv-kartu pv-baris pv-baris--antara" style="flex-wrap:wrap">
      <span class="pv-kecil">Potong foto:</span>
      <span class="pv-chips"><span class="pv-chip">Bebas</span><span class="pv-chip">1:1</span><span class="pv-chip pv-chip--aktif">4:3</span><span class="pv-chip">16:9</span></span>
    </div>`, { aktif: "katalog" }));
}

function inspeksi() {
  const poin = [
    ["Cat dan bodi", "Baik", "hijau"],
    ["Lampu depan dan belakang", "Baik", "hijau"],
    ["Kaca dan spion", "Kurang baik", "kuning"],
    ["Ban dan velg", "Baik", "hijau"],
  ];
  const bagian = ["Tes jalan", "Eksterior", "Interior", "Bawah bodi & kap", "Dokumen"];
  return jendela("showroom.carlynk.id/seller/inspection", aplikasiShowroom(`
    <div><div class="pv-judul">Inspeksi Kendaraan</div><div class="pv-sub">${teks(MOBIL.hrv.nama)} · ${teks(MOBIL.hrv.plat)}</div></div>
    <div class="pv-kartu" style="display:grid;gap:6px">
      <div class="pv-baris pv-baris--antara"><span class="pv-tebal" style="font-size:10.5px">Progres inspeksi</span>${status("10 dari 12 poin", "kuning")}</div>
      <div class="pv-progres"><i style="width:83%"></i></div>
    </div>
    <div class="pv-chips">${bagian.map((b, i) => `<span class="pv-chip${i === 1 ? " pv-chip--aktif" : ""}">${teks(b)}</span>`).join("")}</div>
    <div class="pv-ceklis">
      ${poin.map(([nama, nilai, warna]) => `<div>${warna === "hijau" ? `<span style="color:#13804a">${ikon("centangBulat")}</span>` : `<span style="color:#a0690a">${ikon("jam")}</span>`}<span>${teks(nama)}</span>${status(nilai, warna)}</div>`).join("")}
    </div>
    <div class="pv-isian"><label>Catatan ringkas</label><div>Mesin halus, kaki-kaki senyap. Spion kiri ada baret halus.</div></div>
    <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Simpan</span><span class="pv-tombol pv-tombol--biru">Terbitkan</span></div>`, { aktif: "inspeksi" }));
}

/* ---------------------------------------------------------------------- */
/* Penjualan dan pembayaran                                                */
/* ---------------------------------------------------------------------- */

/* Ikon showroom pada Checkout (gudang, ikon "showroom" aplikasi). */
const IKON_GUDANG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.8 1.5 7.6V21h3.2V10.6h14.6V21h3.2V7.6z"/><path d="M6.5 12.4h11v2.2h-11zm0 3.6h11v2.2h-11zm0 3.6h11V21h-11z"/></svg>';

/* Rupiah tanpa spasi, seperti di Checkout aplikasi ("Rp5.000.000"). */
function rupiahRapat(angka) {
  return rupiah(angka).replace(/\s+/g, "");
}

/* Checkout pembeli di HP, mengikuti layar aslinya (PublicMobileCheckout):
   kartu showroom + mobil, Booking Fee, metode pembayaran, total, lalu bar
   bawah Total + Booking Sekarang. Warna tombol dan aksennya warna header
   showroom contoh (teal), seperti aplikasinya memakai warna header showroom. */
function bookingDp() {
  const m = MOBIL.innova;
  const fee = 5000000;
  const metode = [
    ["BCA Virtual Account", "Transfer VA BCA", true],
    ["GoPay", "Bayar lewat aplikasi GoPay", false],
    ["QRIS", "Scan QR dengan e-wallet atau m-banking", false],
    ["Transfer Manual", "Transfer ke rekening showroom, upload bukti", false],
  ];
  return ponsel(`
    <div class="pv-cko">
      <div class="pv-cko__kepala">${ikon("panah", "pv-cko__kembali")}<b>Checkout</b></div>
      <div class="pv-cko__badan">
        <div class="pv-cko__kartu">
          <div class="pv-cko__showroom">${IKON_GUDANG}<b>${teks(SHOWROOM)}</b></div>
          <div class="pv-cko__mobil">${foto(m)}<div>
            <span class="pv-cko__nama">${teks(m.nama)}</span>
            <span class="pv-cko__meta">${m.tahun}, ${teks(m.transmisi)}, ${teks(m.warna)}</span>
            <span class="pv-cko__harga"><b>${rupiahRapat(m.promo)}</b><s>${rupiahRapat(m.harga)}</s></span>
          </div></div>
          <div class="pv-cko__baris"><span>Booking Fee</span><b>${rupiahRapat(fee)}</b><small>Nominal ditentukan showroom. Sisa pembayaran diselesaikan langsung dengan showroom.</small></div>
          <div class="pv-cko__metode">
            <span>Metode Pembayaran</span>
            ${metode.map(([nama, keterangan, dipilih]) => `<div class="pv-cko__opsi${dipilih ? " pv-cko__opsi--pilih" : ""}">
              ${dipilih ? `<i>${ikon("centang")}</i>` : ""}
              <b>${nama.startsWith("BCA") ? '<em class="pv-cko__bca">BCA</em>' : ""}${teks(nama)}</b>
              <span>${teks(keterangan)}</span>
            </div>`).join("")}
          </div>
          <div class="pv-cko__baris pv-cko__baris--total"><span>Total Booking Fee</span><b>${rupiahRapat(fee)}</b></div>
        </div>
      </div>
      <div class="pv-cko__bar"><span>Total<b>${rupiahRapat(fee)}</b></span><span class="pv-cko__tombol">Booking Sekarang</span></div>
    </div>`, { label: "Contoh halaman Checkout pembeli: booking mobil dan memilih cara bayar booking fee", latar: "#fff" });
}

function buktiTransfer() {
  return ponsel(`
    <div class="pv-bayar">
      <b style="font-size:12px">Transfer ke rekening showroom</b>
      <div class="pv-kartu" style="display:grid;gap:3px">
        <span class="pv-kecil">Bank BCA · a.n. ${teks(SHOWROOM)}</span>
        <b style="font-size:13px;letter-spacing:.04em">123 456 7890</b>
        <span class="pv-kecil">Booking fee: <b style="color:#1c1917">${rupiah(5000000)}</b></span>
      </div>
      <span class="pv-kecil">Batas waktu transfer: 24 jam</span>
      <div class="pv-unggah">${ikon("unggah")}<b>Unggah bukti transfer</b><span>JPG, PNG, WEBP, atau PDF, maks. 5 MB</span></div>
      <div class="pv-notif" style="grid-template-columns:24px minmax(0,1fr)"><i style="background:#f4b62f;width:24px;height:24px">${ikon("jam")}</i><div><b>Bukti terkirim</b><span>Showroom sedang memeriksa pembayaran Anda.</span></div></div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Kirim bukti</span>
    </div>`, { label: "Contoh pembeli mengunggah bukti transfer", latar: "#fff" });
}

function transaksiShowroom() {
  const baris = [
    ["Andi R.", MOBIL.innova.nama, status("Menunggu Pembayaran", "kuning"), ""],
    ["Dimas P.", MOBIL.jazz.nama, status("Menunggu Pembayaran", "kuning"), "Bukti transfer perlu dicek"],
    ["Sari W.", MOBIL.hrv.nama, status("Lunas", "hijau"), "Mobil Terjual"],
    ["Rudi H.", MOBIL.rush.nama, status("Kadaluarsa", "merah"), ""],
  ];
  return jendela("showroom.carlynk.id/seller/transactions", aplikasiShowroom(`
    <div><div class="pv-judul">Transaksi</div><div class="pv-sub">Booking dan pembayaran dari pembeli · Bulan ini</div></div>
    <div class="pv-angka">
      <div style="background:var(--pv-biru-kartu)"><span>Total transaksi</span><b>14</b></div>
      <div style="background:#f4b62f"><span>Menunggu pembayaran</span><b>4</b></div>
      <div style="background:var(--pv-hijau)"><span>Pembayaran lunas</span><b>6</b></div>
      <div style="background:var(--pv-ungu)"><span>Total nilai</span><b>Rp 70 jt</b></div>
    </div>
    <div class="pv-tabel">
      <div style="grid-template-columns:.8fr 1.5fr 1.4fr"><span>Pembeli</span><span>Mobil</span><span>Status</span></div>
      ${baris.map(([nama, mobil, s, tanda]) => `<div style="grid-template-columns:.8fr 1.5fr 1.4fr"><b>${teks(nama)}</b><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${teks(mobil)}</span><span style="display:grid;gap:2px;justify-items:start">${s}${tanda ? `<span class="pv-kecil" style="color:${tanda.startsWith("Bukti") ? "#2659c4" : "#13804a"};font-weight:700">${teks(tanda)}</span>` : ""}</span></div>`).join("")}
    </div>`, { aktif: "transaksi" }));
}

function bookingOffline() {
  return jendela("showroom.carlynk.id/seller/cars", aplikasiShowroom(`
    <div class="pv-kartu" style="display:grid;gap:8px;box-shadow:0 18px 40px -20px rgba(0,0,0,.45)">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Booking Offline</b><span class="pv-kecil">${ikon("silang")}</span></div>
      <div class="pv-mobil-baris" style="border:0;padding:0">${foto(MOBIL.hrv)}<div><h4>${teks(MOBIL.hrv.nama)}</h4><div class="pv-harga">${rupiah(MOBIL.hrv.harga)}</div></div></div>
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Nama pembeli</label><div>Sari Wulandari</div></div>
        <div class="pv-isian"><label>Nomor WhatsApp</label><div>0813-xxxx-4410</div></div>
        <div class="pv-isian"><label>Booking fee diterima</label><div>${rupiah(5000000)}</div></div>
        <div class="pv-isian"><label>Waktu pembayaran</label><div>16 Des 2026, 14.20</div></div>
      </div>
      <div class="pv-isian"><label>Catatan</label><div>Bayar tunai di showroom, ambil unit Sabtu.</div></div>
      <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Batal</span><span class="pv-tombol pv-tombol--hijau">Simpan booking</span></div>
    </div>`, { aktif: "katalog" }));
}

/* ---------------------------------------------------------------------- */
/* Pelanggan                                                               */
/* ---------------------------------------------------------------------- */

/* Calon pembeli contoh, dipakai versi layar lebar dan versi HP. */
const PELANGGAN = [
  ["AR", "#1f7fb2", "Andi Rahman", "0812-xxxx-1290", "Showroom", "3", "Hari ini"],
  ["SW", "#16a37c", "Sari Wulandari", "0813-xxxx-4410", "Rina (marketing)", "5", "Kemarin"],
  ["DP", "#7a4ed8", "Dimas Pratama", "0857-xxxx-7781", "Showroom", "1", "12 Des"],
  ["NK", "#ee5c3c", "Nur Khasanah", "0821-xxxx-0315", "Dodi (marketing)", "2", "10 Des"],
];

function dataPelanggan() {
  const baris = PELANGGAN;
  const kolom = "grid-template-columns:1.6fr 1.1fr .5fr .7fr";
  return jendela("showroom.carlynk.id/seller/customers", aplikasiShowroom(`
    <div><div class="pv-judul">Data Pelanggan</div><div class="pv-sub">Calon pembeli yang menghubungi lewat tombol Pesan di katalog.</div></div>
    <div class="pv-cari">${ikon("cari")}Cari nama atau nomor WhatsApp</div>
    <div class="pv-tabel">
      <div style="${kolom}"><span>Pelanggan</span><span>Chat ke</span><span>Chat</span><span>Terakhir</span></div>
      ${baris.map(([inisial, warna, nama, hp, ke, jumlah, terakhir]) => `<div style="${kolom}"><span class="pv-baris"><span class="pv-lingkar" style="background:${warna};width:24px;height:24px;font-size:8px">${inisial}</span><span style="min-width:0"><b style="display:block;font-size:9.5px">${teks(nama)}</b><span class="pv-kecil">${teks(hp)}</span></span></span><span>${teks(ke)}</span><b>${jumlah}x</b><span class="pv-kecil">${teks(terakhir)}</span></div>`).join("")}
    </div>`, { aktif: "pelanggan" }));
}

function akunPembeli() {
  return ponsel(`
    <div class="pv-sapa" style="margin-top:-30px;padding-top:40px"><b>Halo, Sari</b><span>Mobil favorit dan riwayat booking Anda di ${teks(SHOWROOM)}</span></div>
    <div style="display:grid;gap:7px;padding:10px">
      <span class="pv-tebal" style="font-size:10.5px">Mobil Favoritmu</span>
      <div class="pv-katalog__kisi">
        ${[MOBIL.hrv, MOBIL.eclipse].map((m) => `<div class="pv-kartu-mobil">${foto(m)}<b>${teks(m.nama)}</b><strong>${rupiah(m.harga)}</strong></div>`).join("")}
      </div>
      <span class="pv-tebal" style="font-size:10.5px">Transaksi saya</span>
      <div class="pv-notif"><i style="background:#16a37c">${ikon("struk")}</i><div><b>${teks(MOBIL.hrv.nama)}</b><span>Selesai · 12 Des</span></div></div>
    </div>
    ${navBawah(BUYER_MOBILE_CAPSULE_ITEMS, "history")}`, { label: "Contoh akun pembeli: favorit dan riwayat", latar: "#f6f6f6" });
}

function loginGoogle() {
  return ponsel(`
    <div style="display:grid;gap:12px;align-content:center;min-height:100%;padding:18px 16px 40px;background:#fff">
      <div style="display:grid;justify-items:center;gap:8px">${logoShowroom(54)}<b style="font-size:13px">${teks(SHOWROOM)}</b></div>
      <div class="pv-google">${ikonGoogle()}Login Google</div>
      <div class="pv-kecil" style="text-align:center">Satu ketukan, tanpa membuat password baru.</div>
      <div class="pv-kartu" style="display:grid;gap:5px">
        <div class="pv-baris" style="font-size:9.5px">${ikon("hati")}Simpan mobil favorit</div>
        <div class="pv-baris" style="font-size:9.5px">${ikon("struk")}Pantau status booking</div>
        <div class="pv-baris" style="font-size:9.5px">${ikon("lonceng")}Dapat kabar terbaru</div>
      </div>
    </div>`, { label: "Contoh pembeli masuk dengan akun Google", latar: "#fff" });
}

/* ---------------------------------------------------------------------- */
/* Marketing dan tim                                                       */
/* ---------------------------------------------------------------------- */

function marketingDasbor() {
  return ponsel(`
    <div class="pv-sapa" style="margin-top:-30px;padding-top:40px"><b>Halo, Rina</b><span>Marketing ${teks(SHOWROOM)}</span></div>
    <div style="display:grid;gap:8px;padding:10px">
      <div class="pv-kisi3">
        <div class="pv-kartu"><span class="pv-kecil">Total klik</span><b style="display:block;font-size:14px">248</b></div>
        <div class="pv-kartu"><span class="pv-kecil">Transaksi</span><b style="display:block;font-size:14px">3</b></div>
        <div class="pv-kartu"><span class="pv-kecil">Komisi</span><b style="display:block;font-size:11px">Rp 5,2 jt</b></div>
      </div>
      <span class="pv-tebal" style="font-size:10.5px">Bagikan Mobil</span>
      ${[MOBIL.fortuner, MOBIL.eclipse].map((m) => `<div class="pv-kartu" style="display:grid;grid-template-columns:54px minmax(0,1fr);gap:8px">${foto(m)}<div style="min-width:0"><h4 style="font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${teks(m.nama)}</h4><div class="pv-harga" style="font-size:10px">${rupiah(m.harga)}</div><div class="pv-baris" style="gap:4px;margin-top:4px"><span class="pv-tombol">Copy Link</span><span class="pv-tombol pv-tombol--wa">WhatsApp</span></div></div></div>`).join("")}
      <div class="pv-notif pv-notif--baru"><i style="background:#16a37c">${ikon("koin")}</i><div><b>Komisi masuk</b><span>${teks(MOBIL.hrv.nama)} · Belum Dibayar</span></div></div>
    </div>
    ${navBawah(AFFILIATE_ACCOUNT_NAV_ITEMS, "dashboard")}`, { label: "Contoh aplikasi untuk marketing showroom", latar: "#f6f6f6" });
}

function komisiMarketing() {
  const khusus = [
    [MOBIL.fortuner, "Nominal tetap", rupiah(3000000)],
    [MOBIL.hrv, "Persentase", "1,5% dari harga"],
  ];
  return jendela("showroom.carlynk.id/seller/affiliate-commissions", aplikasiShowroom(`
    <div><div class="pv-judul">Komisi Marketing</div><div class="pv-sub">Komisi tercatat otomatis saat pembeli dari link marketing membayar booking fee.</div></div>
    <div class="pv-kartu" style="display:grid;gap:7px;border-color:#9cc5e4;background:#f4f9fd">
      <div class="pv-baris pv-baris--antara"><b style="font-size:11px">Aturan umum</b>${status("Aktif", "hijau")}</div>
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Jenis komisi</label><div>Persentase</div></div>
        <div class="pv-isian"><label>Besar komisi</label><div>1% dari harga mobil</div></div>
      </div>
    </div>
    <div class="pv-tebal" style="font-size:10.5px">Aturan khusus per mobil</div>
    <div class="pv-tabel pv-tabel--polos">
      ${khusus.map(([m, jenis, nilai]) => `<div style="grid-template-columns:54px 1fr auto">${foto(m)}<span style="min-width:0"><b style="display:block;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${teks(m.nama)}</b><span class="pv-kecil">${teks(jenis)}</span></span><b>${teks(nilai)}</b></div>`).join("")}
    </div>`, { aktif: "marketing" }));
}

function timMarketing() {
  const baris = [
    ["RA", "#1f7fb2", "Rina Aprilia", "/rina", "248 klik", status("Aktif", "hijau")],
    ["DS", "#ee5c3c", "Dodi Saputra", "/dodi", "131 klik", status("Aktif", "hijau")],
    ["YP", "#7a4ed8", "Yoga Pratama", "/yoga", "87 klik", status("Aktif", "hijau")],
    ["LM", "#9a9a9a", "Lina Marlina", "/lina", "12 klik", status("Nonaktif", "abu")],
  ];
  return jendela("showroom.carlynk.id/seller/affiliates", aplikasiShowroom(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Marketing</div><div class="pv-sub">Setiap marketing punya link katalog sendiri.</div></div>
      <span class="pv-tombol pv-tombol--hijau">${ikon("tambah")}Tambah</span>
    </div>
    <div class="pv-angka">
      <div style="background:var(--pv-biru-kartu)"><span>Total marketing</span><b>4</b></div>
      <div style="background:var(--pv-hijau)"><span>Marketing aktif</span><b>3 / 5</b></div>
      <div style="background:var(--pv-oranye)"><span>Klik link</span><b>478</b></div>
      <div style="background:var(--pv-ungu)"><span>Total komisi</span><b>Rp 5,7 jt</b></div>
    </div>
    <div class="pv-tabel pv-tabel--polos">
      ${baris.map(([inisial, warna, nama, tautan, klik, s]) => `<div style="grid-template-columns:auto 1fr auto auto"><span class="pv-lingkar" style="background:${warna};width:26px;height:26px;font-size:9px">${inisial}</span><span style="min-width:0"><b style="display:block;font-size:10px">${teks(nama)}</b><span class="pv-kecil">…/prima-jaya-motor${teks(tautan)} · ${teks(klik)}</span></span><span class="pv-tombol">${ikon("tautan")}Salin link</span>${s}</div>`).join("")}
    </div>`, { aktif: "marketing" }));
}

/* ---------------------------------------------------------------------- */
/* Laporan dan kendali                                                     */
/* ---------------------------------------------------------------------- */

function dasborIsi() {
  return `
    <div class="pv-kartu pv-baris" style="gap:10px">
      ${logoShowroom(34)}
      <div><div class="pv-kecil">Dashboard · Desember 2026</div><div class="pv-judul" style="font-size:13px">${teks(SHOWROOM)}</div></div>
    </div>
    <div class="pv-angka">
      <div style="background:var(--pv-hijau)"><span>Nilai penjualan bulan ini</span><b>Rp 1,2 M</b><small>naik dari Nov</small></div>
      <div style="background:var(--pv-biru-kartu)"><span>Deal bulan ini</span><b>6</b><small>mobil terjual</small></div>
      <div style="background:var(--pv-oranye)"><span>Booking bulan ini</span><b>14</b><small>calon pembeli</small></div>
      <div style="background:var(--pv-ungu)"><span>Mobil tayang</span><b>15</b><small>dari 24 di stok</small></div>
    </div>
    <div class="pv-kartu">
      <div class="pv-tebal" style="font-size:10.5px;margin-bottom:6px">Status transaksi</div>
      <div class="pv-donat">
        ${donat([["Lunas", 8, "#22b14c"], ["Menunggu", 10, "#f4b62f"], ["Batal", 5, "#e05050"], ["Diretur", 2, "#f0956b"]], "25", "transaksi")}
        <div class="pv-legenda">
          ${[["Lunas (deal)", 8, "#22b14c"], ["Menunggu pembayaran", 10, "#f4b62f"], ["Batal / kedaluwarsa", 5, "#e05050"], ["Diretur", 2, "#f0956b"]].map(([l, n, w]) => `<div><span><span class="pv-baris" style="gap:5px"><i style="background:${w}"></i>${teks(l)}</span><span>${n}</span></span><u><s style="width:${Math.round((n / 25) * 100)}%;background:${w}"></s></u></div>`).join("")}
        </div>
      </div>
    </div>`;
}

function dasbor() {
  return jendela("showroom.carlynk.id/seller", aplikasiShowroom(dasborIsi(), { aktif: "dasbor" }));
}

function notifikasi() {
  const isi = [
    ["#16a37c", "dompet", "Pembayaran berhasil", `Booking fee ${MOBIL.hrv.nama} sudah dibayar`, true],
    ["#1f7fb2", "unggah", "Bukti transfer masuk", "Dimas P. menunggu konfirmasi Anda", true],
    ["#f4b62f", "papan", "Inspeksi perlu dilengkapi", `${MOBIL.jazz.nama} belum diinspeksi`, false],
    ["#7a4ed8", "kalender", "Pembayaran paket dikonfirmasi", "Langganan aktif sampai 16 Jan 2027", false],
  ];
  return ponsel(`
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Notifikasi</b><span class="pv-kecil" style="color:#1f7fb2;font-weight:700">Tandai semua dibaca</span></div>
      <div class="pv-chips"><span class="pv-chip pv-chip--aktif">Semua</span><span class="pv-chip">Belum Dibaca <i>2</i></span><span class="pv-chip">Sudah Dibaca</span></div>
      ${isi.map(([w, i, judul, t, baru]) => `<div class="pv-notif${baru ? " pv-notif--baru" : ""}"><i style="background:${w}">${ikon(i)}</i><div><b>${teks(judul)}</b><span>${teks(t)}</span></div></div>`).join("")}
    </div>`, { label: "Contoh notifikasi showroom", latar: "#f6f6f6" });
}

function brandingShowroom() {
  return jendela("showroom.carlynk.id/seller/showroom", aplikasiShowroom(`
    <div class="pv-kartu" style="padding:0;overflow:hidden">
      <div class="pv-sampul"></div>
      <div class="pv-profil">
        <span class="pv-logo">PJ</span>
        <div style="padding-top:33px"><b style="font-size:12px">${teks(SHOWROOM)}</b><div class="pv-kecil">${ikon("tautan")} ${teks(ALAMAT_KATALOG)}</div></div>
      </div>
      <div class="pv-baris" style="padding:10px 12px;flex-wrap:wrap">
        <span class="pv-tombol">${ikon("tautan")}Salin link</span><span class="pv-tombol">Bagikan ke WA</span>${status("Aktif", "hijau")}
      </div>
    </div>
    <div class="pv-kisi2">
      <div class="pv-kartu" style="display:grid;gap:6px"><b style="font-size:10px">Warna header</b><div class="pv-warna" style="flex-wrap:wrap">${["#0e5b63", "#1f7fb2", "#123f73", "#c4302f", "#7a1f2b", "#6b3fc8", "#e8742a", "#1c1917"].map((w, i) => `<i style="background:${w}"${i === 0 ? ' class="pilih"' : ""}></i>`).join("")}</div></div>
      <div class="pv-kartu" style="display:grid;gap:6px"><b style="font-size:10px">Rekening bank</b><span class="pv-kecil">BCA · 123 456 7890 · a.n. ${teks(SHOWROOM)}</span></div>
    </div>`, { aktif: "showroom" }));
}

/* ---------------------------------------------------------------------- */
/* Akun dan langganan                                                      */
/* ---------------------------------------------------------------------- */

function daftarShowroom() {
  const langkah = [
    ["selesai", "Pilih paket", "Sesuaikan dengan jumlah stok Anda"],
    ["selesai", "Data showroom", "Nama, alamat katalog, kota, nomor WA"],
    ["selesai", "Konfirmasi email", "Kode 6 angka dikirim ke email"],
    ["sekarang", "Pembayaran", "Virtual Account atau transfer manual"],
  ];
  return ponsel(`
    <div style="display:grid;gap:10px;padding:14px 12px;background:#fff;min-height:100%">
      <b style="font-size:13px">Daftar Showroom</b>
      <div class="pv-langkah">
        ${langkah.map(([st, judul, t], i) => `<div><i class="${st}">${st === "selesai" ? "✓" : i + 1}</i><span><b style="display:block">${teks(judul)}</b><span class="pv-kecil">${teks(t)}</span></span></div>`).join("")}
      </div>
      <div class="pv-kartu" style="display:grid;gap:4px;border-color:#dbbb81">
        <span class="pv-kecil">Alamat katalog Anda</span>
        <b style="font-size:11px;color:#0b7a6e">${teks(ALAMAT_KATALOG)}</b>
      </div>
      <div class="pv-kisi2">
        <span class="pv-chip pv-chip--aktif" style="justify-content:center;padding:7px">Virtual Account (Instan)</span>
        <span class="pv-chip" style="justify-content:center;padding:7px">Transfer Manual</span>
      </div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Bayar sekarang</span>
      <span class="pv-kecil" style="text-align:center">Showroom langsung aktif setelah pembayaran terkonfirmasi.</span>
    </div>`, { label: "Contoh langkah pendaftaran showroom", latar: "#fff" });
}

function langganan() {
  return jendela("showroom.carlynk.id/seller/billing", aplikasiShowroom(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Langganan</div><div class="pv-sub">Status paket showroom Anda dan tagihan berikutnya.</div></div>
      <span class="pv-tombol">Ganti Paket</span>
    </div>
    <div class="pv-kartu" style="display:grid;gap:7px;background:linear-gradient(135deg,#0e5b63,#00808a);color:#fff;border:0">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Paket Showroom</b><span class="pv-status" style="background:rgba(255,255,255,.2);color:#fff">Aktif</span></div>
      <span style="font-size:9.5px;opacity:.92">Aktif sampai 16 Januari 2027 · sisa 30 hari</span>
      <div class="pv-progres" style="background:rgba(255,255,255,.25)"><i style="width:62%;background:#e7d1a9"></i></div>
      <div class="pv-kisi2" style="font-size:9px;opacity:.95"><span>Listing mobil: 24 dari 30</span><span>Marketing aktif: 3 dari 5</span></div>
    </div>
    <div class="pv-tebal" style="font-size:10.5px">Riwayat Pembayaran</div>
    <div class="pv-tabel">
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Periode</span><span>Bukti</span><span>Status</span></div>
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Des 2026 – Jan 2027</span><span class="pv-kecil">Virtual Account</span>${status("Lunas", "hijau")}</div>
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Nov – Des 2026</span><span class="pv-kecil">Lihat bukti</span>${status("Lunas", "hijau")}</div>
    </div>`, { aktif: "langganan" }));
}

function keamanan() {
  return ponsel(`
    <div style="display:grid;gap:10px;padding:16px 14px;background:#fff;min-height:100%">
      <span class="pv-ikonkotak">${ikon("surat")}</span>
      <b style="font-size:13px">Cek email Anda</b>
      <span class="pv-kecil">Kami mengirim kode 6 angka ke email pendaftaran. Masukkan kodenya untuk melanjutkan.</span>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${["4", "8", "1", "9", "", ""].map((a) => `<span style="display:grid;place-items:center;height:30px;border-radius:8px;border:1.5px solid ${a ? "#00707a" : "#ddd"};font-weight:800;font-size:12px">${a}</span>`).join("")}</div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Konfirmasi</span>
      <div class="pv-kartu" style="display:grid;gap:5px">
        <div class="pv-baris" style="font-size:9.5px">${ikon("perisai")}Bukti transfer hanya bisa dilihat showroom</div>
        <div class="pv-baris" style="font-size:9.5px">${ikon("gembok")}Lupa password? Atur ulang lewat email</div>
      </div>
    </div>`, { label: "Contoh konfirmasi email dengan kode", latar: "#fff" });
}

function dariHp() {
  return `<div style="display:flex;gap:14px;align-items:flex-end;justify-content:center;flex-wrap:wrap">
    ${ponsel(`<div style="padding:0 0 10px">${dasborMini()}</div>`, { label: "Contoh dasbor showroom di HP", kecil: true, latar: "#fbf3ee" })}
    ${ponsel(katalogIsi({ warnaKepala: "linear-gradient(120deg,#123f73,#1f6aa8)" }), { label: "Contoh katalog di HP", kecil: true })}
  </div>`;
}

function dasborMini() {
  return `<div style="display:grid;gap:7px;padding:8px">
    <div class="pv-baris pv-baris--antara" style="padding:2px 2px 4px"><span style="font-size:13px">☰</span>${logoShowroom(22)}<span class="pv-lingkar" style="background:#dfe7ea;color:#1c1917;width:22px;height:22px;font-size:8px">BS</span></div>
    <div class="pv-angka" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      <div style="background:var(--pv-hijau)"><span>Penjualan bulan ini</span><b>Rp 1,2 M</b></div>
      <div style="background:var(--pv-biru-kartu)"><span>Deal</span><b>6</b></div>
      <div style="background:var(--pv-oranye)"><span>Booking</span><b>14</b></div>
      <div style="background:var(--pv-ungu)"><span>Mobil tayang</span><b>15</b></div>
    </div>
    <div class="pv-kartu pv-baris" style="gap:10px"><span class="pv-donat-mini">${donat([["a", 8, "#22b14c"], ["b", 10, "#f4b62f"], ["c", 5, "#e05050"], ["d", 2, "#f0956b"]], "25", "transaksi")}</span><span class="pv-kecil"><b style="color:#13804a">8 lunas</b><br>10 menunggu pembayaran<br>5 batal</span></div>
  </div>`;
}

/* ---------------------------------------------------------------------- */
/* Layar HP untuk bagian "Menu & Fitur" di landing                          */
/* ---------------------------------------------------------------------- */

const WARNA_SHOWROOM_BIRU = "linear-gradient(120deg,#123f73,#1f6aa8)";

/** Bilah atas aplikasi showroom versi HP: menu, judul halaman, akun. */
function kopShowroomHp(judul) {
  return `<div class="pv-baris pv-baris--antara" style="padding:2px 10px 8px;background:#fff;border-bottom:1px solid var(--pv-garis)">
      <span style="font-size:13px">☰</span><b style="font-size:11.5px">${teks(judul)}</b><span class="pv-lingkar" style="background:#dfe7ea;color:#1c1917;width:22px;height:22px;font-size:8px">BS</span>
    </div>`;
}

function stokHp() {
  const baris = [
    [MOBIL.hrv, status("Tersedia", "hijau")],
    [MOBIL.jazz, status("Draft", "abu")],
    [MOBIL.rush, status("Terjual", "biru")],
    [MOBIL.innova, status("Tersedia", "hijau")],
  ];
  return ponsel(`
    ${kopShowroomHp("Katalog")}
    <div style="display:grid;gap:8px;padding:10px">
      <div class="pv-baris pv-baris--antara"><span class="pv-sub">24 mobil di stok</span><span class="pv-tombol pv-tombol--hijau">${ikon("tambah")}Tambah mobil</span></div>
      <div class="pv-cari">${ikon("cari")}Cari merek, model, atau plat</div>
      <div class="pv-chips"><span class="pv-chip pv-chip--aktif">Semua <i>24</i></span><span class="pv-chip">Tersedia <i>15</i></span><span class="pv-chip">Draft <i>3</i></span></div>
      <div class="pv-kartu" style="padding:2px 9px">
        ${baris.map(([m, s]) => `<div class="pv-mobil-baris" style="grid-template-columns:56px minmax(0,1fr)">${foto(m)}<div style="min-width:0">
          <h4>${teks(m.nama)}</h4>
          <div class="pv-kecil">${m.tahun} · ${m.km} km · ${teks(m.plat)}</div>
          <div class="pv-harga">${rupiah(m.harga)}</div>
          <div class="pv-baris" style="margin-top:3px">${s}</div>
        </div></div>`).join("")}
      </div>
    </div>`, { label: "Contoh daftar stok mobil di HP", latar: "#fbf3ee" });
}

function pelangganHp() {
  return ponsel(`
    ${kopShowroomHp("Data Pelanggan")}
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-sub">Calon pembeli yang menghubungi lewat tombol Pesan di katalog.</div>
      <div class="pv-cari">${ikon("cari")}Cari nama atau nomor WhatsApp</div>
      ${PELANGGAN.map(([inisial, warna, nama, hp, ke, jumlah, terakhir]) => `<div class="pv-kartu pv-baris" style="gap:8px;padding:8px">
        <span class="pv-lingkar" style="background:${warna};width:26px;height:26px;font-size:8.5px">${inisial}</span>
        <span style="min-width:0;flex:1"><b style="display:block;font-size:10px">${teks(nama)}</b><span class="pv-kecil">${teks(hp)} · ${teks(ke)}</span></span>
        <span class="pv-kecil" style="text-align:right;white-space:nowrap">${jumlah} chat<br>${teks(terakhir)}</span>
      </div>`).join("")}
    </div>`, { label: "Contoh data pelanggan di HP", latar: "#fbf3ee" });
}

function dasborHp() {
  return ponsel(`<div style="padding:0 0 10px">${dasborMini()}</div>`, { label: "Contoh dasbor showroom di HP", latar: "#fbf3ee" });
}

function brandingHp() {
  return ponsel(katalogIsi({ warnaKepala: WARNA_SHOWROOM_BIRU }), { label: "Contoh katalog dengan warna showroom sendiri" });
}

function domainHp() {
  return ponsel(katalogIsi({ warnaKepala: WARNA_SHOWROOM_BIRU, alamat: "namashowroomanda.com" }), { label: "Contoh katalog di alamat website sendiri" });
}

/**
 * Layar-layar HP yang dipakai bagian "Menu & Fitur" di landing. Masing-masing
 * pratinjau ponsel utuh seperti yang lain; landing menumpuknya di dalam satu
 * bingkai ponsel 3D dan menyembunyikan bingkai bawaannya.
 */
export const LAYAR_PONSEL = Object.freeze({
  katalog: katalogOnline,
  detail: detailMobil,
  stok: stokHp,
  booking: bookingDp,
  transfer: buktiTransfer,
  pelanggan: pelangganHp,
  marketing: marketingDasbor,
  dasbor: dasborHp,
  branding: brandingHp,
  domain: domainHp,
});

export const PRATINJAU = {
  katalogOnline,
  detailMobil,
  bagikanLink,
  domainSendiri,
  stokMobil,
  tambahMobil,
  galeriFoto,
  inspeksi,
  bookingDp,
  buktiTransfer,
  transaksiShowroom,
  bookingOffline,
  dataPelanggan,
  akunPembeli,
  loginGoogle,
  marketingDasbor,
  komisiMarketing,
  timMarketing,
  dasbor,
  notifikasi,
  brandingShowroom,
  daftarShowroom,
  langganan,
  keamanan,
  dariHp,
};
