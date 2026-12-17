/**
 * Gaya halaman Produk (carlynk.id/produk).
 *
 * Halaman ini memakai akar yang sama dengan landing (#carlynk_landing_root)
 * supaya navbar, tombol, tipografi, harga, dan footer landing langsung
 * berlaku. Yang ada di sini hanya bagian khas halaman Produk, dibatasi ke
 * .ck-produk, dan pratinjau layar (.pv) yang meniru tampilan aplikasi.
 *
 * Pratinjau sengaja digambar ulang dengan HTML, bukan tangkapan layar: tajam
 * di semua layar, tidak memuat data pelanggan sungguhan, dan ringan dimuat.
 */

const ID_GAYA = "carlynk_produk_style";
const R = "#carlynk_landing_root.ck-produk";

const CSS = `
${R}{
  --pd-sky:#f3fafc;
  --pd-sky-2:#e7f3f7;
  --pd-teal-pucat:#e3f1f2;
  --pd-garis:#d8e7ea;
  --pd-bayang:0 24px 60px -28px rgba(0,73,80,.38);
  /* Warna-warna aplikasi showroom, dipakai pratinjau. */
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
}
${R} .ck-tombol svg{width:18px;height:18px;flex:none;fill:currentColor}
${R} .pd-mata{
  display:inline-flex;align-items:center;gap:8px;
  font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ck-emas);
}
${R} .pd-mata::before{content:"";width:22px;height:2px;border-radius:2px;background:currentColor}

/* --- Hero ------------------------------------------------------------- */
${R} .pd-hero{
  position:relative;overflow:hidden;
  background:radial-gradient(120% 80% at 85% 10%,#dcf0f4 0%,rgba(220,240,244,0) 60%),
             linear-gradient(160deg,var(--ck-langit-1) 0%,var(--ck-langit-2) 100%);
  padding:calc(var(--ck-nav) + clamp(28px,4vw,60px)) 0 clamp(56px,7vw,100px);
}
${R} .pd-hero__kisi{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(28px,4vw,64px);align-items:center}
${R} .pd-hero__teks{display:grid;gap:20px;justify-items:start}
${R} .pd-hero__teks p{font-size:clamp(15.5px,1.3vw,18.5px);color:var(--ck-tinta);max-width:31em}
${R} .pd-hero__aksi{display:flex;flex-wrap:wrap;gap:12px}
${R} .pd-jaminan{display:flex;flex-wrap:wrap;gap:10px 18px;margin-top:4px;padding:0;list-style:none}
${R} .pd-jaminan li{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--ck-tinta-lembut)}
${R} .pd-jaminan svg{width:18px;height:18px;flex:none;color:var(--ck-teal-terang)}
${R} .pd-hero__visual{position:relative;min-height:440px}
${R} .pd-hero__visual .pv-jendela{position:absolute;top:0;right:0;width:92%}
${R} .pd-hero__visual .pv-ponsel{position:absolute;left:0;bottom:-10px;width:min(41%,230px)}
${R} .pd-melayang{
  position:absolute;z-index:4;display:flex;align-items:center;gap:10px;
  padding:10px 14px;border-radius:14px;background:#fff;box-shadow:0 18px 40px -16px rgba(0,73,80,.45);
  font-size:12.5px;line-height:1.35;color:var(--ck-tinta);animation:pd-ayun 6s ease-in-out infinite;
}
${R} .pd-melayang b{display:block;font-size:13px}
${R} .pd-melayang i{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;font-style:normal;color:#fff;flex:none}
${R} .pd-melayang svg{width:17px;height:17px}
${R} .pd-melayang--1{right:4%;bottom:12%}
${R} .pd-melayang--2{left:30%;top:-4%;animation-delay:-3s}
@keyframes pd-ayun{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}

/* --- Lompat ke bab ------------------------------------------------------ */
${R} .pd-lompat{
  position:sticky;top:var(--ck-nav-kecil);z-index:60;
  background:rgba(243,250,252,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  border-bottom:1px solid var(--pd-garis);
}
${R} .pd-lompat__isi{display:flex;align-items:center;gap:8px;overflow-x:auto;padding:10px 0;scrollbar-width:none}
${R} .pd-lompat__isi::-webkit-scrollbar{display:none}
${R} .pd-lompat__label{flex:none;font-size:12.5px;font-weight:700;color:var(--ck-tinta-lembut);margin-right:4px}
${R} .pd-lompat a{
  flex:none;padding:8px 14px;border-radius:999px;border:1px solid var(--pd-garis);background:#fff;
  font-size:13px;font-weight:700;color:var(--ck-teal-judul);white-space:nowrap;
  transition:background .2s ease,border-color .2s ease,color .2s ease;
}
${R} .pd-lompat a:hover,${R} .pd-lompat a[aria-current="true"]{background:var(--ck-teal);border-color:var(--ck-teal);color:#fff}

/* --- Ringkasan semua fitur --------------------------------------------- */
${R} .pd-ringkas{padding:clamp(52px,6vw,90px) 0;background:var(--ck-langit-1);scroll-margin-top:calc(var(--ck-nav-kecil) + 54px)}
${R} .pd-kepala{display:grid;gap:12px;justify-items:center;text-align:center;max-width:46em;margin:0 auto clamp(28px,3.4vw,46px)}
${R} .pd-kepala p{font-size:clamp(15px,1.2vw,17.5px);color:var(--ck-tinta-lembut)}
${R} .pd-ringkas__kisi{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
${R} .pd-ubin{
  position:relative;display:grid;gap:8px;align-content:start;padding:18px 18px 20px;border-radius:16px;
  background:#fff;border:1px solid var(--pd-garis);box-shadow:0 10px 28px -22px rgba(0,73,80,.45);
  transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;
}
${R} .pd-ubin:hover{transform:translateY(-3px);border-color:rgba(176,155,119,.7);box-shadow:0 18px 36px -22px rgba(0,73,80,.55)}
${R} .pd-ubin__ikon{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;color:#fff}
${R} .pd-ubin__ikon svg{width:21px;height:21px}
${R} .pd-ubin b{font-size:15.5px;line-height:1.3;color:var(--ck-teal-judul)}
${R} .pd-ubin > span:last-child{font-size:13.5px;line-height:1.5;color:var(--ck-tinta-lembut)}
${R} .pd-ubin em{position:absolute;top:16px;right:16px;font-style:normal;font-size:11px;font-weight:800;color:var(--ck-emas)}

/* --- Bab dan fitur ------------------------------------------------------ */
${R} .pd-bab{padding:clamp(56px,6.4vw,96px) 0 clamp(20px,3vw,40px);scroll-margin-top:calc(var(--ck-nav-kecil) + 54px)}
${R} .pd-bab:nth-of-type(even){background:linear-gradient(180deg,#fff 0%,var(--ck-langit-1) 100%)}
${R} .pd-bab:nth-of-type(odd){background:linear-gradient(180deg,var(--ck-langit-2) 0%,var(--ck-langit-1) 100%)}
${R} .pd-bab__kepala{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(16px,2vw,28px);align-items:center;margin-bottom:clamp(26px,3.6vw,52px)}
${R} .pd-bab__nomor{
  display:grid;place-items:center;width:clamp(64px,7vw,92px);aspect-ratio:1;border-radius:24px;
  background:linear-gradient(140deg,var(--ck-teal-terang),var(--ck-teal));color:#fff;
  font-size:clamp(24px,2.6vw,34px);font-weight:800;box-shadow:0 18px 40px -20px rgba(0,73,80,.7);
}
${R} .pd-bab__kepala p{margin-top:8px;font-size:clamp(15px,1.25vw,18px);color:var(--ck-tinta-lembut);max-width:40em}
${R} .pd-fitur{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(26px,4.4vw,72px);align-items:center;
  padding:clamp(26px,3.2vw,44px) 0;scroll-margin-top:calc(var(--ck-nav-kecil) + 64px);
}
${R} .pd-fitur + .pd-fitur{border-top:1px dashed rgba(176,155,119,.4)}
${R} .pd-fitur--balik .pd-fitur__teks{order:2}
${R} .pd-fitur__teks{display:grid;gap:14px;align-content:start}
${R} .pd-fitur__label{
  justify-self:start;display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;
  background:var(--pd-teal-pucat);color:var(--ck-teal-judul);font-size:12.5px;font-weight:800;
}
${R} .pd-fitur__label svg{width:15px;height:15px}
${R} .pd-fitur__teks > p{font-size:clamp(15px,1.2vw,17px);color:var(--ck-tinta)}
${R} .pd-poin{display:grid;gap:10px;margin:2px 0 0;padding:0;list-style:none}
${R} .pd-poin li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;font-size:15px;line-height:1.55;color:var(--ck-tinta)}
${R} .pd-poin li svg{width:22px;height:22px;margin-top:1px;color:var(--ck-teal-terang)}
${R} .pd-poin b{color:var(--ck-teal-judul)}
${R} .pd-contoh{
  display:grid;gap:4px;padding:14px 16px;border-radius:14px;border-left:4px solid var(--ck-emas);
  background:rgba(176,155,119,.1);font-size:14.5px;line-height:1.55;color:var(--ck-tinta);
}
${R} .pd-contoh b{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8a744d}
${R} .pd-fitur__pratinjau{position:relative;display:grid;justify-items:center}
${R} .pd-keterangan{margin-top:12px;font-size:12px;color:var(--ck-tinta-lembut);text-align:center}

/* --- Sehari bersama Carlynk --------------------------------------------- */
${R} .pd-sehari{padding:clamp(56px,6.4vw,96px) 0;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950);color:#fff}
${R} .pd-sehari .pd-kepala h2{color:#fff}
${R} .pd-sehari .pd-kepala p{color:#d7f0f1}
${R} .pd-sehari__alur{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:0;padding:0;list-style:none;counter-reset:jam}
${R} .pd-sehari__alur li{
  position:relative;display:grid;gap:10px;align-content:start;padding:22px 20px;border-radius:18px;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);
}
${R} .pd-sehari__jam{font-size:13px;font-weight:800;letter-spacing:.08em;color:#e7d1a9}
${R} .pd-sehari__alur h3{color:#fff;font-size:18px}
${R} .pd-sehari__alur p{font-size:14.5px;color:#d7f0f1}

/* --- Cara lama vs Carlynk ------------------------------------------------ */
${R} .pd-banding{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${R} .pd-banding__tabel{display:grid;gap:10px;max-width:980px;margin:0 auto}
${R} .pd-banding__baris{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr) minmax(0,1fr);gap:10px}
${R} .pd-banding__baris > *{padding:15px 18px;border-radius:14px;font-size:14.5px;line-height:1.5}
${R} .pd-banding__topik{font-weight:800;color:var(--ck-teal-judul);background:#fff;border:1px solid var(--pd-garis)}
${R} .pd-banding__lama{background:#f6efe9;color:#6d5a48}
${R} .pd-banding__baru{background:#e3f4ef;color:#0b4d45;font-weight:600}
${R} .pd-banding__kepala > *{padding:6px 18px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;background:none;border:0;color:var(--ck-tinta-lembut)}
${R} .pd-banding__kepala .pd-banding__baru{color:var(--ck-teal-terang)}

/* --- Cara mulai ---------------------------------------------------------- */
${R} .pd-mulai{padding:clamp(56px,6.4vw,96px) 0;background:linear-gradient(180deg,var(--ck-langit-2),var(--ck-langit-1))}
${R} .pd-mulai__langkah{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin:0;padding:0;list-style:none;counter-reset:langkah}
${R} .pd-mulai__langkah li{
  counter-increment:langkah;position:relative;display:grid;gap:8px;align-content:start;
  padding:46px 18px 20px;border-radius:18px;background:#fff;border:1px solid var(--pd-garis);
}
${R} .pd-mulai__langkah li::before{
  content:counter(langkah);position:absolute;top:-18px;left:18px;display:grid;place-items:center;
  width:42px;height:42px;border-radius:50%;background:var(--ck-emas-tombol);color:#fff;font-weight:800;font-size:17px;
  box-shadow:0 10px 22px -10px rgba(176,155,119,.9);
}
${R} .pd-mulai__langkah b{font-size:16px;color:var(--ck-teal-judul)}
${R} .pd-mulai__langkah span{font-size:14px;line-height:1.55;color:var(--ck-tinta-lembut)}
${R} .pd-mulai__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:34px}

/* --- Tanya jawab --------------------------------------------------------- */
${R} .pd-tanya{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${R} .pd-tanya__daftar{display:grid;gap:10px;max-width:860px;margin:0 auto}
${R} .pd-tanya details{border-radius:16px;background:#fff;border:1px solid var(--pd-garis);overflow:hidden}
${R} .pd-tanya summary{
  display:flex;align-items:center;justify-content:space-between;gap:16px;cursor:pointer;list-style:none;
  padding:18px 22px;font-weight:700;font-size:16px;color:var(--ck-teal-judul);
}
${R} .pd-tanya summary::-webkit-details-marker{display:none}
${R} .pd-tanya summary::after{content:"+";flex:none;font-size:22px;line-height:1;color:var(--ck-emas);transition:transform .2s ease}
${R} .pd-tanya details[open] summary::after{transform:rotate(45deg)}
${R} .pd-tanya details p{padding:0 22px 20px;font-size:15px;color:var(--ck-tinta)}

/* --- Penutup ------------------------------------------------------------- */
${R} .pd-penutup{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${R} .pd-penutup__kotak{
  position:relative;overflow:hidden;display:grid;gap:18px;justify-items:center;text-align:center;
  padding:clamp(34px,5vw,64px) clamp(22px,4vw,56px);border-radius:28px;
  background:linear-gradient(140deg,#00545d,#003a40);color:#fff;box-shadow:var(--pd-bayang);
}
${R} .pd-penutup__kotak h2{color:#fff;max-width:16em}
${R} .pd-penutup__kotak p{max-width:36em;color:#d7f0f1;font-size:clamp(15px,1.2vw,17.5px)}
${R} .pd-penutup__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:6px}

/* =======================================================================
   Pratinjau layar (.pv)
   ======================================================================= */
${R} .pv{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:var(--pv-tinta);text-align:left;line-height:1.35}
${R} .pv p{line-height:1.4}
${R} .pv h3,${R} .pv h4{color:var(--pv-tinta);letter-spacing:-.01em}

/* Bingkai jendela peramban */
${R} .pv-jendela{
  width:100%;max-width:560px;border-radius:16px;background:#fff;overflow:hidden;
  border:1px solid #dfe7ea;box-shadow:var(--pd-bayang);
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
${R} .pv-jendela__alamat b{color:var(--pv-tinta);font-weight:700}
${R} .pv-jendela__layar{position:relative;background:var(--pv-peach)}

/* Bingkai ponsel */
${R} .pv-ponsel{
  position:relative;width:250px;max-width:100%;aspect-ratio:9/18.6;border-radius:38px;padding:9px;
  background:#132527;box-shadow:var(--pd-bayang),inset 0 0 0 2px #2d4447;
}
${R} .pv-ponsel::before{
  content:"";position:absolute;z-index:3;top:16px;left:50%;transform:translateX(-50%);
  width:30%;height:16px;border-radius:999px;background:#132527;
}
${R} .pv-ponsel__layar{position:relative;height:100%;border-radius:30px;overflow:hidden;background:#f2f2f2}
${R} .pv-ponsel__isi{position:absolute;inset:0;overflow:hidden;padding-top:30px}
${R} .pv-ponsel--kecil{width:200px}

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

/* Gambar mobil ilustrasi */
${R} .pv-foto{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;aspect-ratio:4/3}
${R} .pv-foto svg{width:88%;height:auto}
${R} .pv-foto__lencana{position:absolute;left:6px;top:6px;z-index:1;padding:2px 6px;border-radius:6px;background:rgba(0,0,0,.55);color:#fff;font-size:7.5px;font-weight:700;line-height:1.3;white-space:nowrap}

/* Katalog publik (ponsel) */
${R} .pv-katalog__kepala{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 10px;color:#fff}
${R} .pv-katalog__merek{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800}
${R} .pv-katalog__merek i{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fff;font-style:normal;font-size:9px;font-weight:800}
${R} .pv-katalog__masuk{padding:4px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.7);font-size:8.5px;font-weight:700}
${R} .pv-katalog__badan{display:grid;gap:8px;padding:10px}
${R} .pv-katalog__kisi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
${R} .pv-kartu-mobil{display:grid;gap:3px;padding-bottom:7px;border-radius:10px;background:#fff;overflow:hidden;box-shadow:0 4px 10px -6px rgba(0,0,0,.25)}
${R} .pv-kartu-mobil .pv-foto{border-radius:0}
${R} .pv-kartu-mobil > b{padding:0 7px;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-kartu-mobil > span{padding:0 7px;font-size:7.5px;color:var(--pv-abu)}
${R} .pv-kartu-mobil > strong{padding:0 7px;font-size:10px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv-navbawah{
  position:absolute;left:10px;right:10px;bottom:10px;display:grid;grid-template-columns:repeat(5,1fr);
  padding:7px 4px;border-radius:999px;background:#fff;box-shadow:0 6px 18px -6px rgba(0,0,0,.3);
}
${R} .pv-navbawah span{display:grid;justify-items:center;gap:2px;font-size:7px;font-weight:600;color:#6b6b6b}
${R} .pv-navbawah span svg{width:13px;height:13px}
${R} .pv-navbawah span.aktif{color:#00545d}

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
${R} .pv-va{display:grid;gap:4px;padding:10px;border-radius:12px;background:linear-gradient(135deg,#00545d,#00707a);color:#fff}
${R} .pv-va span{font-size:8.5px;opacity:.85}
${R} .pv-va b{font-size:15px;letter-spacing:.06em}
${R} .pv-unggah{display:grid;justify-items:center;gap:4px;padding:14px;border-radius:12px;border:1.5px dashed #b9c9cb;background:#f7fbfb;font-size:9px;color:#4d6264;text-align:center}
${R} .pv-unggah svg{width:20px;height:20px;color:#00707a}
${R} .pv-langkah{display:grid;gap:6px}
${R} .pv-langkah div{display:grid;grid-template-columns:16px minmax(0,1fr);gap:7px;align-items:start;font-size:9px}
${R} .pv-langkah i{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#e2e2e2;color:#fff;font-style:normal;font-size:8px;font-weight:800}
${R} .pv-langkah i.selesai{background:#16a37c}
${R} .pv-langkah i.sekarang{background:#f4b62f}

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

/* --- Responsif ------------------------------------------------------------ */
@media (max-width:1024px){
  ${R} .pd-hero__kisi{grid-template-columns:1fr}
  ${R} .pd-hero__visual{min-height:420px;max-width:620px;width:100%;margin:0 auto}
  ${R} .pd-ringkas__kisi{grid-template-columns:repeat(3,minmax(0,1fr))}
  ${R} .pd-fitur,${R} .pd-fitur--balik{grid-template-columns:1fr}
  ${R} .pd-fitur--balik .pd-fitur__teks{order:0}
  ${R} .pd-sehari__alur{grid-template-columns:repeat(2,minmax(0,1fr))}
  ${R} .pd-mulai__langkah{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:34px}
}
@media (max-width:680px){
  ${R} .pd-hero__visual{min-height:340px}
  ${R} .pd-hero__visual .pv-jendela{width:100%}
  ${R} .pd-hero__visual .pv-ponsel{width:220px;max-width:none;bottom:-30px;transform:scale(.62);transform-origin:left bottom}
  ${R} .pd-melayang--2{display:none}
  ${R} .pd-melayang--1{right:0;bottom:-14px}
  ${R} .pd-ringkas__kisi{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  ${R} .pd-ubin{padding:14px}
  ${R} .pd-ubin > span:last-child{font-size:12.5px}
  ${R} .pd-bab__kepala{grid-template-columns:1fr;gap:12px}
  ${R} .pd-sehari__alur{grid-template-columns:1fr}
  ${R} .pd-banding__baris{grid-template-columns:1fr;gap:6px;padding-bottom:10px}
  ${R} .pd-banding__kepala{display:none}
  ${R} .pd-banding__lama::before{content:"Cara lama: ";font-weight:800}
  ${R} .pd-banding__baru::before{content:"Dengan Carlynk: ";font-weight:800}
  ${R} .pd-mulai__langkah{grid-template-columns:1fr}
  ${R} .pv-app{grid-template-columns:1fr}
  ${R} .pv-app__samping{display:none}
  ${R} .pv-angka{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (prefers-reduced-motion:reduce){
  ${R} .pd-melayang{animation:none}
}
`;

export function pasangGayaProduk() {
  if (document.getElementById(ID_GAYA)) {
    return;
  }
  const gaya = document.createElement("style");
  gaya.id = ID_GAYA;
  gaya.textContent = CSS;
  document.head.append(gaya);
}
