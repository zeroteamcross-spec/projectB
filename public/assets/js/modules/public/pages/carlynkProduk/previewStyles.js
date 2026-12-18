/**
 * Gaya pratinjau layar (.pv): tiruan layar aplikasi showroom yang digambar
 * dengan HTML (lihat previews.js). Dipakai halaman Produk dan bagian
 * "Menu & Fitur" di landing.
 *
 * Dibatasi ke #carlynk_landing_root -- akar kedua halaman itu -- bukan ke
 * .ck-produk, supaya landing bisa memakainya. Semua selektornya berawalan
 * .pv, jadi tidak menyentuh bagian lain.
 */

const ID_GAYA = "carlynk_pratinjau_style";
const R = "#carlynk_landing_root";

const CSS = `
${R}{
  /* Warna-warna aplikasi showroom. */
  --pv-biru:#1f7fb2;
  --pv-hijau:#16a37c;
  --pv-hijau-tua:#1d8a3f;
  --pv-biru-kartu:#3c64df;
  --pv-oranye:#ee5c3c;
  --pv-ungu:#7a4ed8;
  --pv-kuning:#f4b62f;
  --pv-merah:#e05050;
  --pv-peach:#fbf3ee;
  --pv-tinta:#1c1917;
  --pv-abu:#6b6b6b;
  --pv-garis:#ece5df;
  --pv-bayang:0 24px 60px -28px rgba(0,73,80,.38);
}

/* =======================================================================
   Pratinjau layar (.pv)
   ======================================================================= */
${R} .pv{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:var(--pv-tinta);text-align:left;line-height:1.35}
${R} .pv p{line-height:1.4}
${R} .pv h3,${R} .pv h4{color:var(--pv-tinta);letter-spacing:-.01em}

/* Bingkai jendela peramban */
${R} .pv-jendela{
  width:100%;max-width:560px;border-radius:16px;background:#fff;overflow:hidden;
  border:1px solid #dfe7ea;box-shadow:var(--pv-bayang);
}
${R} .pv-jendela__bar{display:flex;align-items:center;gap:10px;height:34px;padding:0 12px;background:#f1f4f5;border-bottom:1px solid #e3e9eb}
${R} .pv-jendela__titik{display:flex;gap:5px}
${R} .pv-jendela__titik i{width:9px;height:9px;border-radius:50%;background:#ff6159}
${R} .pv-jendela__titik i:nth-child(2){background:#ffbd2e}
${R} .pv-jendela__titik i:nth-child(3){background:#28c941}
${R} .pv-jendela__alamat{
  flex:1;display:flex;align-items:center;gap:6px;height:22px;padding:0 10px;border-radius:7px;background:#fff;
  font-size:10.5px;color:#5b6b6c;overflow:hidden;white-space:nowrap;
}
${R} .pv-jendela__alamat svg{width:10px;height:10px;flex:none;color:#1d8a3f}
${R} .pv-jendela__alamat b{flex:none;color:var(--pv-tinta);font-weight:700}
/* Alamat panjang di layar sempit: sisanya dipotong dengan "...", seperti peramban. */
${R} .pv-jendela__alamat span{min-width:0;overflow:hidden;text-overflow:ellipsis;margin-left:-6px}
${R} .pv-jendela__layar{position:relative;background:var(--pv-peach)}

/* Bingkai ponsel */
${R} .pv-ponsel{
  position:relative;width:250px;max-width:100%;aspect-ratio:9/18.6;border-radius:38px;padding:9px;
  background:#132527;box-shadow:var(--pv-bayang),inset 0 0 0 2px #2d4447;
}
${R} .pv-ponsel::before{
  content:"";position:absolute;z-index:3;top:16px;left:50%;transform:translateX(-50%);
  width:30%;height:16px;border-radius:999px;background:#132527;
}
${R} .pv-ponsel__layar{position:relative;height:100%;border-radius:30px;overflow:hidden;background:#f2f2f2}
${R} .pv-ponsel__isi{position:absolute;inset:0;overflow:hidden;padding-top:30px}
${R} .pv-ponsel--kecil{width:200px}
/* Isi layar ponsel digambar untuk layar selebar --pv-desain (ponsel 250 px;
   landing memakai 252 px) lalu diskalakan ke lebar layar sebenarnya. Ponsel
   yang lebih kecil (hero, --kecil, landing di jendela pendek) jadi tampak
   sama dengan ukuran penuhnya: tidak turun baris, harga tidak terpotong.
   tan(atan2(a, b)) = a / b sebagai angka; peramban tanpa fungsi itu memakai
   tata letak biasa di atas. */
@supports (scale:tan(atan2(1cqw,2px))){
  ${R} .pv-ponsel__layar{container-type:size}
  ${R} .pv-ponsel__isi{
    --pv-skala:tan(atan2(100cqw,var(--pv-desain,232px)));
    inset:0 auto auto 0;width:var(--pv-desain,232px);height:calc(100cqh / var(--pv-skala));
    transform:scale(var(--pv-skala));transform-origin:0 0;
  }
}

/* Kerangka aplikasi showroom (sidebar + isi) */
${R} .pv-app{display:grid;grid-template-columns:118px minmax(0,1fr);min-height:300px}
${R} .pv-app__samping{display:grid;align-content:start;gap:5px;padding:10px 8px;background:#fff;border-right:1px solid var(--pv-garis)}
${R} .pv-app__logo{display:flex;align-items:center;gap:6px;padding:2px 4px 8px;font-size:10px;font-weight:800}
${R} .pv-app__menu{display:flex;align-items:center;gap:6px;padding:6px 7px;border-radius:7px;font-size:9.5px;font-weight:600;color:#4a4744;white-space:nowrap}
${R} .pv-app__menu svg{width:12px;height:12px;flex:none;color:#8a8580}
${R} .pv-app__menu--aktif{background:#ffe5d9;color:#b4462a}
${R} .pv-app__menu--aktif svg{color:#b4462a}
${R} .pv-app__isi{display:grid;align-content:start;gap:9px;padding:12px}
${R} .pv-judul{font-size:15px;font-weight:800;line-height:1.15}
${R} .pv-sub{font-size:9.5px;color:var(--pv-abu)}
${R} .pv-kartu{background:#fff;border:1px solid var(--pv-garis);border-radius:12px;padding:10px}
${R} .pv-baris{display:flex;align-items:center;gap:8px;min-width:0}
${R} .pv-baris--antara{justify-content:space-between}
${R} .pv-kecil{font-size:9px;color:var(--pv-abu)}
${R} .pv-tebal{font-weight:800}
${R} .pv-harga{font-size:11px;font-weight:800;color:var(--pv-tinta);white-space:nowrap}

/* Kartu angka dasbor */
${R} .pv-angka{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
${R} .pv-angka > div{position:relative;overflow:hidden;display:grid;gap:3px;padding:9px;border-radius:11px;color:#fff;min-height:66px}
${R} .pv-angka > div::after{content:"";position:absolute;right:-18px;top:-18px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.16)}
${R} .pv-angka span{font-size:8.5px;font-weight:600;opacity:.95}
${R} .pv-angka b{font-size:14px;font-weight:800;line-height:1.1}
${R} .pv-angka small{font-size:7.5px;opacity:.85}

/* Donat */
${R} .pv-donat{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center}
${R} .pv-donat svg{width:96px;height:96px}
${R} .pv-donat-mini{display:block;width:64px;flex:none}
${R} .pv-donat-mini svg{width:64px;height:64px}
${R} .pv-legenda{display:grid;gap:6px}
${R} .pv-legenda div{display:grid;gap:3px}
${R} .pv-legenda span{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:9px;font-weight:600}
${R} .pv-legenda span i{width:8px;height:8px;border-radius:50%;flex:none}
${R} .pv-legenda u{display:block;height:4px;border-radius:4px;background:#eee;text-decoration:none;overflow:hidden}
${R} .pv-legenda u s{display:block;height:100%;text-decoration:none}

/* Label status */
${R} .pv-status{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:8.5px;font-weight:700;white-space:nowrap}
${R} .pv-status::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor}
${R} .pv-status--hijau{background:#e2f5ea;color:#13804a}
${R} .pv-status--biru{background:#e3eefc;color:#2659c4}
${R} .pv-status--kuning{background:#fdf2d9;color:#a0690a}
${R} .pv-status--merah{background:#fde6e6;color:#c03535}
${R} .pv-status--abu{background:#efefef;color:#5c5c5c}
${R} .pv-status--ungu{background:#efe8fc;color:#6a3fc8}

/* Tombol dan isian */
${R} .pv-tombol{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 9px;border-radius:999px;font-size:9px;font-weight:700;white-space:nowrap;border:1px solid var(--pv-garis);background:#fff;color:#2a4d5e}
${R} .pv-tombol--biru{background:var(--pv-biru);border-color:var(--pv-biru);color:#fff}
${R} .pv-tombol--hijau{background:var(--pv-hijau-tua);border-color:var(--pv-hijau-tua);color:#fff}
${R} .pv-tombol--wa{background:#25d366;border-color:#25d366;color:#fff}
${R} .pv-tombol--besar{width:100%;padding:9px;border-radius:10px;font-size:10.5px}
${R} .pv-tombol svg{width:10px;height:10px}
${R} .pv-isian{display:grid;gap:3px}
${R} .pv-isian label{font-size:8.5px;font-weight:700;color:#4a4a4a}
${R} .pv-isian div{padding:6px 8px;border-radius:8px;border:1px solid #e2dcd6;background:#fff;font-size:9.5px;color:var(--pv-tinta);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-kisi2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
${R} .pv-kisi3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
${R} .pv-cari{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:999px;border:1px solid #ddd6cf;background:#fff;font-size:9.5px;color:#8a8580}
${R} .pv-cari svg{width:10px;height:10px}
${R} .pv-chips{display:flex;gap:5px;overflow:hidden}
${R} .pv-chip{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;border:1px solid #e2dcd6;background:#fff;font-size:8.5px;font-weight:700;color:#3d3a36}
${R} .pv-chip--aktif{background:#e7f2fa;border-color:#9cc5e4;color:#1f5f8a}
${R} .pv-chip i{font-style:normal;padding:0 4px;border-radius:999px;background:#f3efe9;font-size:7.5px}

/* Daftar mobil (stok) */
${R} .pv-mobil-baris{display:grid;grid-template-columns:64px minmax(0,1fr);gap:9px;padding:8px 0;border-top:1px solid var(--pv-garis)}
${R} .pv-mobil-baris:first-child{border-top:0}
${R} .pv-mobil-baris h4{font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-mobil-baris .pv-aksi{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}

/* Foto mobil (images/contoh-mobil, 4:3) */
${R} .pv-foto{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;aspect-ratio:4/3;background:#e4e9eb}
${R} .pv-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${R} .pv-foto__lencana{position:absolute;left:6px;top:6px;z-index:1;padding:2px 6px;border-radius:6px;background:rgba(0,0,0,.55);color:#fff;font-size:7.5px;font-weight:700;line-height:1.3;white-space:nowrap}

/* Katalog publik (ponsel) */
${R} .pv-katalog__kepala{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 10px;color:#fff}
${R} .pv-katalog__merek{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800}
${R} .pv-katalog__merek i{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fff;font-style:normal;font-size:9px;font-weight:800}
${R} .pv-katalog__masuk{padding:4px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.7);font-size:8.5px;font-weight:700}
/* Bilah alamat peramban HP (katalog di alamat website sendiri) */
${R} .pv-alamat-hp{margin-top:-30px;padding:32px 12px 8px;background:#f1f4f5}
${R} .pv-alamat-hp span{display:flex;align-items:center;justify-content:center;gap:5px;padding:5px 10px;border-radius:999px;background:#fff;font-size:9.5px;color:#5b6b6c}
${R} .pv-alamat-hp svg{width:10px;height:10px;flex:none;color:#1d8a3f}
${R} .pv-alamat-hp b{color:var(--pv-tinta);font-weight:700}
${R} .pv-katalog__badan{display:grid;gap:8px;padding:10px}
${R} .pv-katalog__kisi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
${R} .pv-kartu-mobil{display:grid;gap:3px;padding-bottom:7px;border-radius:10px;background:#fff;overflow:hidden;box-shadow:0 4px 10px -6px rgba(0,0,0,.25)}
${R} .pv-kartu-mobil .pv-foto{border-radius:0}
${R} .pv-kartu-mobil > b{padding:0 7px;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-kartu-mobil > span{padding:0 7px;font-size:7.5px;color:var(--pv-abu)}
${R} .pv-kartu-mobil > strong{padding:0 7px;font-size:10px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Menu bawah HP: tiruan menu kapsul buyer dan marketing
   (buyerCapsuleFooterNav.js). Angkanya angka aslinya untuk layar HP selebar
   390 px, dikali --pv-u supaya sebanding dengan isi layar contoh yang
   digambar selebar --pv-desain. */
${R} .pv-navbawah{
  --pv-u:calc(var(--pv-desain,232px) / 390);
  position:absolute;left:0;right:0;bottom:0;z-index:2;padding:0 calc(23 * var(--pv-u)) calc(18 * var(--pv-u));
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;
}
${R} .pv-navbawah__bar{
  display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;
  height:calc(62 * var(--pv-u));padding:0 calc(12 * var(--pv-u));border-radius:999px;background:#fff;
  box-shadow:0 calc(8 * var(--pv-u)) calc(28 * var(--pv-u)) rgba(15,23,42,.08);
}
${R} .pv-navbawah__item{display:grid;min-width:0;height:100%;place-items:center;align-content:center;gap:calc(4 * var(--pv-u))}
${R} .pv-navbawah__ikon{
  display:inline-flex;align-items:center;justify-content:center;width:calc(28 * var(--pv-u));height:calc(24 * var(--pv-u));
  font-size:calc(23 * var(--pv-u));line-height:1;color:#a7a7a7;
}
${R} .pv-navbawah__ikon i{display:inline-flex;align-items:center;justify-content:center;line-height:1}
${R} .pv-navbawah__item.aktif .pv-navbawah__ikon{color:#1f5b60}
${R} .pv-navbawah__item.aktif[data-menu="favorites"] .pv-navbawah__ikon{color:#e53935}
${R} .pv-navbawah__label{
  display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:calc(10 * var(--pv-u));font-weight:500;line-height:1.1;color:#111;
}

/* Detail mobil (ponsel) */
${R} .pv-galeri{position:relative}
${R} .pv-galeri .pv-foto{border-radius:0;aspect-ratio:16/11}
${R} .pv-galeri__titik{position:absolute;left:0;right:0;bottom:7px;display:flex;justify-content:center;gap:4px}
${R} .pv-galeri__titik i{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.6)}
${R} .pv-galeri__titik i:first-child{width:14px;border-radius:5px;background:#fff}
${R} .pv-spes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
${R} .pv-spes div{display:grid;gap:1px;padding:6px;border-radius:8px;background:#f5f2ee;font-size:7.5px;color:var(--pv-abu)}
${R} .pv-spes b{font-size:9px;color:var(--pv-tinta)}
${R} .pv-inspeksi-ringkas{display:flex;align-items:center;gap:8px;padding:8px;border-radius:10px;background:#e8f6ef;color:#0f6a3f;font-size:9px;font-weight:700}
${R} .pv-inspeksi-ringkas svg{width:16px;height:16px;flex:none}

/* Checklist inspeksi */
${R} .pv-ceklis{display:grid;gap:5px}
${R} .pv-ceklis div{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;background:#fff;border:1px solid var(--pv-garis);font-size:9.5px}
${R} .pv-ceklis svg{width:13px;height:13px}
${R} .pv-progres{height:6px;border-radius:6px;background:#f1ebe5;overflow:hidden}
${R} .pv-progres i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#00707a,#16a37c)}

/* Tabel ringkas */
${R} .pv-tabel{display:grid;gap:0;border:1px solid var(--pv-garis);border-radius:10px;overflow:hidden;background:#fff}
${R} .pv-tabel > div{display:grid;align-items:center;gap:8px;padding:7px 9px;font-size:9px;border-top:1px solid var(--pv-garis)}
${R} .pv-tabel > div:first-child{border-top:0}
${R} .pv-tabel:not(.pv-tabel--polos) > div:first-child{background:#faf7f3;font-size:8px;font-weight:800;color:#6b625a;text-transform:uppercase;letter-spacing:.04em}

/* Chat WhatsApp */
${R} .pv-wa{display:grid;gap:8px;padding:10px;min-height:100%;background:#e9e1d6}
${R} .pv-wa__kepala{display:flex;align-items:center;gap:8px;margin:-10px -10px 4px;padding:30px 10px 10px;background:#075e54;color:#fff;font-size:10px;font-weight:700}
${R} .pv-wa__kepala i{width:24px;height:24px;border-radius:50%;background:#cfe9e3;display:grid;place-items:center;color:#075e54;font-style:normal;font-size:9px}
${R} .pv-gelembung{max-width:86%;padding:7px 9px;border-radius:10px;background:#fff;font-size:9.5px;line-height:1.45;box-shadow:0 1px 1px rgba(0,0,0,.1)}
${R} .pv-gelembung--kirim{justify-self:end;background:#dcf8c6}
${R} .pv-gelembung small{display:block;margin-top:3px;text-align:right;font-size:7px;color:#7d8a84}
${R} .pv-tautan-kartu{display:grid;gap:2px;margin-bottom:5px;padding:7px;border-radius:8px;background:rgba(0,0,0,.05);font-size:8.5px}
${R} .pv-tautan-kartu b{font-size:9.5px}

/* Notifikasi */
${R} .pv-notif{display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;padding:8px;border-radius:10px;background:#fff;border:1px solid var(--pv-garis)}
${R} .pv-notif i{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;color:#fff;font-style:normal}
${R} .pv-notif i svg{width:14px;height:14px}
${R} .pv-notif b{display:block;font-size:9.5px}
${R} .pv-notif span{font-size:8.5px;color:var(--pv-abu)}
${R} .pv-notif--baru{background:#f4faff;border-color:#cfe3f5}

/* Pembayaran (ponsel) */
${R} .pv-bayar{display:grid;gap:8px;padding:12px}
${R} .pv-unggah{display:grid;justify-items:center;gap:4px;padding:14px;border-radius:12px;border:1.5px dashed #b9c9cb;background:#f7fbfb;font-size:9px;color:#4d6264;text-align:center}
${R} .pv-unggah svg{width:20px;height:20px;color:#00707a}
${R} .pv-langkah{display:grid;gap:6px}
${R} .pv-langkah div{display:grid;grid-template-columns:16px minmax(0,1fr);gap:7px;align-items:start;font-size:9px}
${R} .pv-langkah i{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#e2e2e2;color:#fff;font-style:normal;font-size:8px;font-weight:800}
${R} .pv-langkah i.selesai{background:#16a37c}
${R} .pv-langkah i.sekarang{background:#f4b62f}

/* Checkout pembeli (ponsel), tiruan PublicMobileCheckout. --u = 1px layar
   asli selebar 405px, diskalakan ke lebar layar ponsel contoh (cqw dari
   .pv-cko), jadi semua ukuran di bawah sama dengan ukuran aslinya dan
   tampilannya tetap utuh di ponsel contoh sekecil apa pun. */
${R} .pv-cko{
  --u:calc(100cqw / 405);--pv-aksi:#00707a;
  container-type:inline-size;position:relative;height:100%;background:#f3f3f3;color:#1f1f1f;
}
${R} .pv-cko__kepala{display:flex;align-items:center;gap:calc(12 * var(--u));background:#fff;padding:calc(12 * var(--u)) calc(16 * var(--u))}
${R} .pv-cko__kembali{flex:none;width:calc(20 * var(--u));height:calc(20 * var(--u));margin:calc(8 * var(--u)) 0;color:var(--pv-aksi);stroke-width:2.6;transform:scaleX(-1)}
${R} .pv-cko__kepala b{font-size:calc(18 * var(--u));font-weight:600}
${R} .pv-cko__badan{display:grid;gap:calc(10 * var(--u));padding:calc(10 * var(--u))}
${R} .pv-cko__kartu{display:grid;background:#fff;border-radius:calc(14 * var(--u));padding:calc(4 * var(--u)) calc(14 * var(--u))}
${R} .pv-cko__showroom{display:flex;align-items:center;gap:calc(8 * var(--u));padding:calc(12 * var(--u)) 0 calc(8 * var(--u));font-size:calc(14 * var(--u))}
${R} .pv-cko__showroom svg{flex:none;width:calc(17 * var(--u));height:calc(17 * var(--u));color:var(--pv-aksi)}
${R} .pv-cko__mobil{display:grid;grid-template-columns:calc(84 * var(--u)) minmax(0,1fr);gap:calc(12 * var(--u));padding:calc(6 * var(--u)) 0 calc(14 * var(--u))}
${R} .pv-cko__mobil .pv-foto{width:calc(84 * var(--u));height:calc(84 * var(--u));aspect-ratio:auto;border-radius:calc(10 * var(--u));border:1px solid #ececec}
${R} .pv-cko__mobil > div{display:grid;align-content:start;gap:calc(4 * var(--u));min-width:0}
${R} .pv-cko__nama{font-size:calc(14 * var(--u));line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-cko__meta{font-size:calc(12 * var(--u));color:#8a8a8a}
${R} .pv-cko__harga{display:flex;flex-wrap:wrap;align-items:baseline;gap:calc(6 * var(--u));margin-top:calc(4 * var(--u))}
${R} .pv-cko__harga b{font-size:calc(15 * var(--u));font-weight:600;color:var(--pv-aksi)}
${R} .pv-cko__harga s{font-size:calc(12 * var(--u));color:#9a9a9a}
${R} .pv-cko__baris{display:grid;grid-template-columns:1fr auto;align-items:center;gap:calc(2 * var(--u)) calc(12 * var(--u));border-top:1px solid #f0f0f0;padding:calc(12 * var(--u)) 0;font-size:calc(14 * var(--u))}
${R} .pv-cko__baris b{font-weight:600}
${R} .pv-cko__baris small{grid-column:1/-1;margin-top:calc(2 * var(--u));font-size:calc(11 * var(--u));line-height:1.5;color:#8a8a8a}
${R} .pv-cko__baris--total b{font-size:calc(15 * var(--u))}
${R} .pv-cko__metode{display:grid;gap:calc(8 * var(--u));border-top:1px solid #f0f0f0;padding:calc(12 * var(--u)) 0 calc(14 * var(--u))}
${R} .pv-cko__metode > span{margin-bottom:calc(4 * var(--u));font-size:calc(14 * var(--u))}
${R} .pv-cko__opsi{position:relative;display:grid;gap:calc(4 * var(--u));overflow:hidden;border:1px solid #e6e6e6;border-radius:calc(10 * var(--u));padding:calc(12 * var(--u)) calc(14 * var(--u))}
${R} .pv-cko__opsi--pilih{border-color:var(--pv-aksi);background:color-mix(in srgb,var(--pv-aksi) 7%,#fff)}
${R} .pv-cko__opsi i{position:absolute;top:0;left:0;width:calc(26 * var(--u));height:calc(26 * var(--u));background:linear-gradient(135deg,var(--pv-aksi) 50%,transparent 50%)}
${R} .pv-cko__opsi i svg{position:absolute;top:calc(3 * var(--u));left:calc(3 * var(--u));width:calc(10 * var(--u));height:calc(10 * var(--u));color:#fff;stroke-width:3.4}
${R} .pv-cko__opsi b{display:flex;align-items:center;gap:calc(8 * var(--u));font-size:calc(14 * var(--u));font-weight:500}
${R} .pv-cko__opsi > span{font-size:calc(12 * var(--u));color:#6f6f6f}
${R} .pv-cko__bca{font-size:calc(12 * var(--u));font-style:italic;font-weight:900;letter-spacing:-.02em;color:#0a5aa6}
${R} .pv-cko__bar{
  position:absolute;left:calc(14 * var(--u));right:calc(14 * var(--u));bottom:calc(12 * var(--u));
  display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:calc(12 * var(--u));
  padding:calc(8 * var(--u)) calc(10 * var(--u)) calc(8 * var(--u)) calc(18 * var(--u));
  background:#fff;border:1px solid #cfcfcf;border-radius:999px;box-shadow:0 calc(6 * var(--u)) calc(24 * var(--u)) rgba(0,0,0,.08);
}
${R} .pv-cko__bar > span:first-child{display:grid;font-size:calc(11 * var(--u));line-height:1.2;color:#6f6f6f}
${R} .pv-cko__bar > span:first-child b{font-size:calc(15 * var(--u));font-weight:700;white-space:nowrap;color:var(--pv-aksi)}
${R} .pv-cko__tombol{display:grid;place-items:center;min-height:calc(40 * var(--u));padding:0 calc(8 * var(--u));border-radius:999px;font-size:calc(13 * var(--u));font-weight:700;white-space:nowrap;color:#fff;background:var(--pv-aksi)}

/* Profil showroom */
${R} .pv-sampul{height:62px;background:linear-gradient(120deg,#1f7fb2,#0d5f97)}
${R} .pv-profil{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:end;margin-top:-30px;padding:0 12px}
${R} .pv-logo{display:grid;place-items:center;width:58px;height:58px;border-radius:14px;border:3px solid #fff;font-weight:800;font-size:18px;color:#f6c443;background:#123f73;box-shadow:0 6px 16px -8px rgba(0,0,0,.4)}
${R} .pv-warna{display:flex;gap:5px}
${R} .pv-warna i{width:18px;height:18px;border-radius:6px;border:2px solid #fff;box-shadow:0 0 0 1px #ddd}
${R} .pv-warna i.pilih{box-shadow:0 0 0 2px var(--pv-tinta)}

/* Akun pembeli dan marketing (ponsel) */
${R} .pv-sapa{display:grid;gap:3px;padding:14px 12px;color:#fff;background:linear-gradient(135deg,#00545d,#00808a)}
${R} .pv-sapa b{font-size:13px}
${R} .pv-sapa span{font-size:9px;opacity:.85}
${R} .pv-lingkar{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;font-size:10px;font-weight:800;color:#fff;flex:none}
${R} .pv-google{display:flex;align-items:center;justify-content:center;gap:7px;padding:9px;border-radius:10px;border:1px solid #dcdcdc;background:#fff;font-size:10.5px;font-weight:700}
${R} .pv-google svg{width:14px;height:14px}
${R} .pv-kecil > svg,${R} .pv-baris > svg{width:12px;height:12px;flex:none;vertical-align:-2px}
${R} .pv-ikonkotak{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#e3f1f2;color:#00707a}
${R} .pv-ikonkotak svg{width:22px;height:22px}

@media (max-width:680px){
  ${R} .pv-app{grid-template-columns:1fr}
  ${R} .pv-app__samping{display:none}
  ${R} .pv-angka{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`;

/**
 * Selalu ditaruh paling akhir di <head>: halaman Produk mengandalkan gaya ini
 * datang sesudah gayanya sendiri, dan landing bisa sudah memasangnya lebih
 * dulu sebelum pengunjung pindah ke Produk.
 */
export function pasangGayaPratinjau() {
  const ada = document.getElementById(ID_GAYA);
  if (ada) {
    document.head.append(ada);
    return;
  }
  const gaya = document.createElement("style");
  gaya.id = ID_GAYA;
  gaya.textContent = CSS;
  document.head.append(gaya);
}
