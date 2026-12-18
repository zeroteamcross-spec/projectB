/**
 * Gaya landing Carlynk.
 *
 * Semuanya dibatasi ke #carlynk_landing_root supaya tidak bocor ke rute lain,
 * kecuali latar dokumen yang dipasang lewat kelas KELAS_AKTIF dan dilepas lagi
 * saat landing di-unmount.
 *
 * Warna dan ukuran duduk sebagai variabel di satu blok paling atas. Mengganti
 * tema berarti mengganti belasan baris di sana, bukan menyisir selektor --
 * pelajaran dari landing sebelumnya yang menaruh setiap warna sebagai
 * style="..." di dalam string HTML.
 *
 * Nilai warnanya diambil dengan mencuplik piksel dari PDF desain, bukan
 * ditaksir dari layar.
 */

import { pasangGayaPratinjau } from "../carlynkProduk/previewStyles.js";

export const KELAS_AKTIF = "carlynk-landing-active";

const ID_GAYA = "carlynk_landing_style";
const ID_FONT = "carlynk_landing_font";
const ID_PRAKONEKSI = "carlynk_landing_font_preconnect";

// Plus Jakarta Sans, sesuai metadata font di PDF desain. Hanya empat berat
// yang benar-benar dipakai: 400 badan, 500 label, 700 judul kartu, 800 judul
// bagian.
const URL_FONT = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap";
const HOST_FONT = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];

// Motif bintang samar di latar "Kenapa Harus Carlynk.id?" (satu ubin 74 px).
const POLA_BINTANG = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="74" height="74" viewBox="0 0 74 74"><g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.2"><rect x="24" y="24" width="26" height="26"/><rect x="24" y="24" width="26" height="26" transform="rotate(45 37 37)"/><circle cx="37" cy="37" r="7"/></g></svg>')}")`;
// Motif yang sama untuk latar terang "Menu & Fitur": garis teal, ubin 88 px.
const POLA_BINTANG_TEAL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88"><g fill="none" stroke="#006069" stroke-opacity=".08" stroke-width="1"><rect x="28" y="28" width="32" height="32"/><rect x="28" y="28" width="32" height="32" transform="rotate(45 44 44)"/></g></svg>')}")`;

const CSS = `
#carlynk_landing_root{
  --ck-teal:#004950;
  --ck-teal-judul:#006069;
  --ck-teal-terang:#00707a;
  --ck-emas:#b09b77;
  --ck-emas-tombol:#bda67e;
  --ck-emas-band:#9a886a;
  --ck-langit-1:#f3fafc;
  --ck-langit-2:#eaf5f9;
  --ck-kartu:#fbfdfe;
  --ck-kartu-gelap:#002023;
  --ck-abu:#cccccc;
  --ck-tinta:#16211f;
  --ck-tinta-lembut:#4a5a58;
  --ck-garis:#d8e7ea;
  --ck-lajur:1160px;
  --ck-nav:104px;
  /* Tinggi navbar setelah digulir (ck-nav--kecil). Dipakai juga sebagai
     scroll-margin bagian tujuan tautan #fitur/#harga, supaya judulnya tidak
     tertutup navbar yang menempel di atas. */
  --ck-nav-kecil:74px;

  color:var(--ck-tinta);
  font-family:"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,sans-serif;
  -webkit-font-smoothing:antialiased;
  background:var(--ck-langit-1);
}
#carlynk_landing_root,#carlynk_landing_root *{box-sizing:border-box}
#carlynk_landing_root img{max-width:100%;display:block}
#carlynk_landing_root a{text-decoration:none;color:inherit}
#carlynk_landing_root ::selection{background:var(--ck-teal-judul);color:#fff}
html.${KELAS_AKTIF}{scroll-behavior:smooth}
body.${KELAS_AKTIF}{background:#f3fafc;overflow-x:clip}

#carlynk_landing_root .ck-lajur{max-width:var(--ck-lajur);margin:0 auto;padding:0 24px}
#carlynk_landing_root .ck-emas{color:var(--ck-emas)}

/* --- Tipografi -------------------------------------------------------
   Ukuran memakai clamp karena desainnya berproporsi A4: kalau judulnya
   diskalakan lurus terhadap lebar, di layar lebar jadi raksasa dan di HP
   jadi tidak terbaca. */
#carlynk_landing_root h1,#carlynk_landing_root h2,#carlynk_landing_root h3{
  margin:0;font-weight:800;letter-spacing:-.02em;line-height:1.14;color:var(--ck-teal-judul);
}
#carlynk_landing_root h1{font-size:clamp(32px,4.2vw,56px)}
#carlynk_landing_root h2{font-size:clamp(26px,3.6vw,44px)}
#carlynk_landing_root h3{font-size:clamp(19px,1.8vw,26px);font-weight:700;line-height:1.25}
#carlynk_landing_root p{margin:0;line-height:1.62}

/* --- Tombol ---------------------------------------------------------- */
#carlynk_landing_root .ck-tombol{
  display:inline-flex;align-items:center;justify-content:center;gap:10px;
  font-weight:700;font-size:15.5px;line-height:1;
  padding:16px 26px;border-radius:8px;border:1px solid transparent;
  transition:transform .14s ease,box-shadow .28s ease,background .22s ease,color .22s ease;
  cursor:pointer;white-space:nowrap;
}
#carlynk_landing_root .ck-tombol:active{transform:translateY(1px)}
#carlynk_landing_root .ck-tombol--emas{background:var(--ck-emas-tombol);color:#fff;box-shadow:0 10px 26px rgba(176,155,119,.34)}
#carlynk_landing_root .ck-tombol--emas:hover{background:#c9b28a;box-shadow:0 16px 36px rgba(176,155,119,.46)}
#carlynk_landing_root .ck-tombol--abu{background:var(--ck-abu);color:#5c5c5c}
#carlynk_landing_root .ck-tombol--abu:hover{background:#dcdcdc;color:#3f3f3f}
#carlynk_landing_root .ck-tombol--teal{background:var(--ck-teal);color:#fff;box-shadow:0 10px 26px rgba(0,73,80,.3)}
#carlynk_landing_root .ck-tombol--teal:hover{background:var(--ck-teal-terang);box-shadow:0 16px 36px rgba(0,73,80,.42)}

/* --- Navbar ----------------------------------------------------------
   Menyatu dengan hero. Di puncak halaman navbar transparan dan duduk di atas
   latar hero: margin bawahnya minus setinggi dirinya sendiri, dan hero
   menambah ruang atasnya sebanyak tinggi navbar awal. Tinggi dan margin
   memakai variabel yang sama, jadi saat navbar menyusut keduanya bergerak
   bersama dan isi halaman tidak ikut bergeser.

   Setelah digulir navbar memakai latar langit buram supaya logo dan
   tombolnya tetap terbaca di atas bagian teal yang gelap. */
#carlynk_landing_root .ck-nav{
  position:sticky;top:0;z-index:70;height:var(--ck-nav);margin-bottom:calc(-1 * var(--ck-nav));
  background:transparent;border-bottom:1px solid transparent;
  transition:height .28s ease,margin .28s ease,background-color .28s ease,border-color .28s ease,box-shadow .28s ease;
}
#carlynk_landing_root .ck-nav--kecil{
  background:rgba(243,250,252,.95);
  -webkit-backdrop-filter:saturate(1.4) blur(14px);backdrop-filter:saturate(1.4) blur(14px);
  border-bottom-color:rgba(216,231,234,.9);
  box-shadow:0 14px 32px -24px rgba(0,73,80,.5);
}
#carlynk_landing_root .ck-nav__isi{
  position:relative;height:100%;display:flex;align-items:center;justify-content:space-between;gap:24px;
}
#carlynk_landing_root .ck-nav__logo{height:clamp(30px,3.4vw,50px);width:auto}
#carlynk_landing_root .ck-nav__aksi{display:flex;align-items:center;gap:12px}
#carlynk_landing_root .ck-nav .ck-tombol{padding:13px 30px;font-size:15px}
/* Tautan teks di navbar (Fitur Lengkap / Beranda). Layar sempit tidak punya
   ruang untuknya, jadi di sana tautan ini tidak ditampilkan. */
#carlynk_landing_root .ck-nav__tautan{
  font-weight:700;font-size:15px;color:var(--ck-teal-judul);padding:10px 12px;border-radius:8px;
  transition:background .2s ease,color .2s ease;
}
#carlynk_landing_root .ck-nav__tautan:hover{background:rgba(0,96,105,.08)}
#carlynk_landing_root .ck-nav--kecil{--ck-nav:var(--ck-nav-kecil)}
#carlynk_landing_root .ck-nav--kecil .ck-tombol{box-shadow:none}

/* --- Hero ------------------------------------------------------------ */
/* Latar bergradasi biru langit ke teal muda dengan cahaya emas di tepi
   kanan (terinspirasi hero mymasjeed.id). Di atasnya kanvas lantai ruang
   pamer yang disorot lampu (latarHero.js), lalu kabut putih yang hanya membulat di
   sekitar judul, deskripsi, dan tombol, supaya teksnya tetap tenang dibaca.
   Tanpa WebGL kanvasnya tidak ada dan gradasinya saja yang terlihat. */
#carlynk_landing_root .ck-hero{
  position:relative;isolation:isolate;
  background:
    radial-gradient(40% 62% at 100% 40%,rgba(189,166,126,.45),rgba(189,166,126,0) 70%),
    linear-gradient(118deg,#e2f0f4 0%,#c8e2e9 52%,#acd2dc 100%);
  padding:calc(var(--ck-nav) + clamp(40px,5vw,72px)) 0 clamp(48px,6vw,88px);
}
#carlynk_landing_root .ck-hero__kanvas{
  position:absolute;inset:0;z-index:-2;display:block;width:100%;height:100%;pointer-events:none;
  opacity:0;transition:opacity 1.4s ease;
}
#carlynk_landing_root .ck-hero__kanvas--siap{opacity:1}
#carlynk_landing_root .ck-hero::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(44% 60% at 27% 56%,rgba(255,255,255,.96) 0%,rgba(255,255,255,.78) 40%,rgba(255,255,255,0) 76%);
}
#carlynk_landing_root .ck-hero__kisi{
  display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);
  gap:clamp(24px,4vw,56px);align-items:center;
}
#carlynk_landing_root .ck-hero__teks{display:grid;gap:22px;justify-items:start}
#carlynk_landing_root .ck-hero__deskripsi{font-size:clamp(15px,1.25vw,18px);color:var(--ck-tinta);max-width:30em}
#carlynk_landing_root .ck-hero__aksi{display:flex;flex-wrap:wrap;gap:14px}
/* Kilau emas di judul hero (seperti mymasjeed.id): gradasi emas selebar 250%
   digeser pelan, jadi pita terang menyapu "Manajemen Showroom Mobil" dari
   kiri ke kanan lalu diam beberapa detik. Pitanya berada di luar teks di
   awal dan akhir gerakan, jadi lompatan balik tiap putaran tidak terlihat.
   Tanpa dukungan background-clip:text atau dengan "kurangi gerakan",
   teksnya tetap emas polos (.ck-emas). */
@media (prefers-reduced-motion:no-preference){
  @supports ((-webkit-background-clip:text) or (background-clip:text)){
    #carlynk_landing_root .ck-hero h1 .ck-emas{
      background:linear-gradient(105deg,var(--ck-emas) 43%,#d3bb88 47%,#f3e0b2,#d3bb88 53%,var(--ck-emas) 57%) 100% 0/250% 100% no-repeat;
      -webkit-background-clip:text;background-clip:text;
      color:transparent;-webkit-text-fill-color:transparent;
      animation:ck-kilau-emas 5.5s ease-in-out 1.4s infinite;
    }
    #carlynk_landing_root .ck-hero h1 .ck-emas::selection{-webkit-text-fill-color:#fff}
  }
}
@keyframes ck-kilau-emas{35%,100%{background-position:0 0}}
/* Gambar hero: ponsel diam, mobil melayang. Wadahnya baru tampil setelah
   semua lapisan termuat (interactions.js) -- ponsel yang muncul duluan tanpa
   mobil memperlihatkan bekas tambalan di layarnya. Bayangan dipasang per
   lapisan, bukan pada wadah: filter pada wadah harus dihitung ulang setiap
   frame selama isinya bergerak. */
#carlynk_landing_root .ck-hero__gambar{
  position:relative;width:100%;opacity:0;transform:translateY(18px);
  transition:opacity .9s cubic-bezier(.22,.9,.28,1),transform .9s cubic-bezier(.22,.9,.28,1);
}
#carlynk_landing_root .ck-hero__gambar--siap{opacity:1;transform:none}
#carlynk_landing_root .ck-hero__ponsel{display:block;width:100%;height:auto;filter:drop-shadow(0 30px 60px rgba(0,73,80,.16))}
#carlynk_landing_root .ck-hero__mobil{
  position:absolute;left:var(--ck-kiri);top:var(--ck-atas);width:var(--ck-lebar);will-change:transform;
}
#carlynk_landing_root .ck-hero__mobil img{display:block;width:100%;height:auto;filter:drop-shadow(0 16px 20px rgba(0,73,80,.14))}
/* Kilap yang menyapu bodi mobil. Dibatasi bentuk mobilnya sendiri lewat
   mask, jadi tidak pernah keluar ke latar. */
#carlynk_landing_root .ck-hero__kilap{
  position:absolute;inset:0;overflow:hidden;pointer-events:none;
  -webkit-mask:var(--ck-masker) center/100% 100% no-repeat;mask:var(--ck-masker) center/100% 100% no-repeat;
}
#carlynk_landing_root .ck-hero__kilap::before{
  content:"";position:absolute;top:-10%;bottom:-10%;left:0;width:42%;transform:translateX(-110%);
  background:linear-gradient(100deg,rgba(255,255,255,0) 22%,rgba(255,255,255,.42) 50%,rgba(255,255,255,0) 78%);
}
/* Tiap mobil punya irama sendiri: naik-turun dan miring berjalan dengan
   lama yang berbeda, jadi gabungannya tidak terasa berulang. Geseran dalam
   persen ukuran mobilnya sendiri, jadi ikut mengecil di layar kecil. */
#carlynk_landing_root .ck-hero__mobil--suv{--ck-geser-x:-1.2%;--ck-geser-y:-6%;--ck-putar:-1deg;--ck-naik:6s;--ck-miring:7.4s;--ck-jeda:-.6s;--ck-jeda-kilap:1.4s}
#carlynk_landing_root .ck-hero__mobil--sedan{--ck-geser-x:1%;--ck-geser-y:-6%;--ck-putar:.9deg;--ck-naik:7s;--ck-miring:8.2s;--ck-jeda:-3.1s;--ck-jeda-kilap:4.4s}
#carlynk_landing_root .ck-hero__mobil--hatchback{--ck-geser-x:-1.4%;--ck-geser-y:-8%;--ck-putar:-1.2deg;--ck-naik:5.4s;--ck-miring:6.6s;--ck-jeda:-1.8s;--ck-jeda-kilap:7.4s}
#carlynk_landing_root .ck-hero__gambar--siap .ck-hero__mobil{
  animation:ck-mobil-naik var(--ck-naik) ease-in-out var(--ck-jeda) infinite,ck-mobil-miring var(--ck-miring) ease-in-out var(--ck-jeda) infinite;
}
#carlynk_landing_root .ck-hero__gambar--siap .ck-hero__kilap::before{
  animation:ck-mobil-kilap 9s cubic-bezier(.45,0,.25,1) var(--ck-jeda-kilap) infinite;
}
/* Hero di luar layar: geraknya dihentikan, tidak perlu menghabiskan baterai. */
#carlynk_landing_root .ck-hero__gambar--diam .ck-hero__mobil,
#carlynk_landing_root .ck-hero__gambar--diam .ck-hero__kilap::before{animation-play-state:paused}
@keyframes ck-mobil-naik{0%,100%{translate:0 0}50%{translate:var(--ck-geser-x) var(--ck-geser-y)}}
@keyframes ck-mobil-miring{0%,100%{rotate:0deg}50%{rotate:var(--ck-putar)}}
@keyframes ck-mobil-kilap{0%{transform:translateX(-110%)}13%,100%{transform:translateX(250%)}}

/* --- Bagian masalah --------------------------------------------------- */
#carlynk_landing_root .ck-masalah{
  position:relative;background:var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;
  padding:clamp(52px,6vw,86px) 0 clamp(44px,5vw,72px);color:#fff;
}
#carlynk_landing_root .ck-masalah h2{color:#fff;text-align:center;max-width:18em;margin:0 auto}
#carlynk_landing_root .ck-masalah__subjudul{
  text-align:center;margin-top:16px;font-weight:700;font-size:clamp(14px,1.2vw,17px);color:rgba(255,255,255,.9);
}
#carlynk_landing_root .ck-masalah__kartu{
  position:relative;overflow:hidden;border-radius:18px;background:var(--ck-kartu-gelap);
  min-height:250px;display:flex;align-items:flex-start;
}
#carlynk_landing_root .ck-masalah__kartu p{
  position:relative;z-index:2;padding:30px 30px 30px;max-width:62%;
  font-size:clamp(15.5px,1.6vw,19px);color:rgba(255,255,255,.92);
}
#carlynk_landing_root .ck-masalah__kartu p b{color:#fff;font-weight:700}
#carlynk_landing_root .ck-masalah__foto{
  position:absolute;right:0;bottom:0;height:100%;width:auto;max-width:none;
  object-fit:contain;object-position:bottom right;z-index:1;
}

/* Tujuan tautan di halaman yang sama. Gulirnya berhenti tepat di bawah
   navbar yang sudah menyusut, lalu padding atas bagian itu sendiri yang
   memberi jarak ke judulnya. */
#carlynk_landing_root .ck-menu,
#carlynk_landing_root .ck-harga{scroll-margin-top:var(--ck-nav-kecil)}

/* --- Menu & Fitur -------------------------------------------------------
   Latar terang bermotif samar, judul di tengah dengan garis emas, lalu dua
   lajur: ponsel 3D yang menempel selama daftar digulir (kiri) dan daftar
   fitur (kanan). Layar ponsel berganti mengikuti fitur yang disorot
   (interactions.js). overflow-x:clip, bukan hidden: hidden menjadikan bagian
   ini wadah gulir dan ponselnya berhenti menempel. */
#carlynk_landing_root .ck-menu{
  position:relative;isolation:isolate;overflow-x:hidden;overflow-x:clip;
  background:
    radial-gradient(60% 45% at 100% 0%,rgba(0,112,122,.08),transparent 70%),
    radial-gradient(50% 40% at 0% 100%,rgba(176,155,119,.12),transparent 70%),
    linear-gradient(180deg,#f4f9f9,#edf4f4);
  padding:clamp(56px,7vw,96px) 0;
}
#carlynk_landing_root .ck-menu::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:${POLA_BINTANG_TEAL};
  -webkit-mask-image:radial-gradient(70% 60% at 50% 0%,#000 0%,transparent 75%);
  mask-image:radial-gradient(70% 60% at 50% 0%,#000 0%,transparent 75%);
}
#carlynk_landing_root .ck-menu h2{text-align:center}
#carlynk_landing_root .ck-menu__garis{display:block;width:56px;height:4px;border-radius:4px;margin:20px auto 0;background:linear-gradient(90deg,#9a886a,#dcc9a4,#9a886a)}
#carlynk_landing_root .ck-menu__kisi{
  display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(32px,6vw,96px);
  margin-top:clamp(40px,5vw,64px);
}

/* Panggung ponsel. Lebarnya ikut tinggi layar supaya ponsel yang menempel
   tetap muat di laptop berlayar pendek. */
#carlynk_landing_root .ck-menu__panggung{
  --ck-ponsel:clamp(210px,calc((100vh - var(--ck-nav-kecil) - 200px) * .48),270px);
  position:sticky;top:calc(var(--ck-nav-kecil) + 28px);align-self:start;
  display:grid;place-items:center;padding:8px 0;isolation:isolate;perspective:1500px;
}
/* Cahaya teal dan cincin emas di belakang ponsel. */
#carlynk_landing_root .ck-menu__panggung::before,
#carlynk_landing_root .ck-menu__panggung::after{
  content:"";position:absolute;z-index:-1;top:50%;left:50%;translate:-50% -52%;border-radius:50%;aspect-ratio:1;
}
#carlynk_landing_root .ck-menu__panggung::before{
  width:calc(var(--ck-ponsel) * 1.64);
  background:radial-gradient(circle,rgba(0,112,122,.2) 0%,rgba(0,112,122,.07) 40%,transparent 68%);
}
#carlynk_landing_root .ck-menu__panggung::after{
  width:calc(var(--ck-ponsel) * 1.4);border:1px solid rgba(176,155,119,.38);
  box-shadow:0 0 0 36px rgba(255,255,255,.35),0 0 0 37px rgba(176,155,119,.18);
}
#carlynk_landing_root .ck-menu__apung{transform-style:preserve-3d;animation:ck-menu-apung 7s ease-in-out infinite}
/* Ponsel miring ke kanan; kursor di atas bagian ini menggeser --ck-rx/--ck-ry
   (interactions.js). Tebal bingkainya dari tumpukan bayangan 1 px. */
#carlynk_landing_root .ck-menu__ponsel{
  --ck-rx:7deg;--ck-ry:-18deg;
  position:relative;width:var(--ck-ponsel);aspect-ratio:9/18.6;padding:9px;border-radius:calc(var(--ck-ponsel) * .17);
  transform:rotateX(var(--ck-rx)) rotateY(var(--ck-ry)) rotate(1.5deg);transform-style:preserve-3d;
  transition:transform .7s cubic-bezier(.2,.7,.2,1);
  background:linear-gradient(140deg,#9ea9aa,#4b595a 12%,#1d2a2b 34%,#121c1d 62%,#394647 88%,#7a8687);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.34),inset 0 0 0 3px #0b1415,inset 0 0 0 4px rgba(255,255,255,.06),
    1px 1px 0 #2a3536,2px 2px 0 #263132,3px 3px 0 #212b2c,4px 4px 0 #1c2526,5px 5px 0 #182021,6px 6px 0 #141b1c,
    28px 46px 70px -24px rgba(14,38,40,.55),8px 14px 24px -10px rgba(14,38,40,.35);
}
/* Pulau kamera. Ukurannya mengikuti lebar ponsel (angka untuk ponsel 270 px),
   sama seperti isi layarnya, supaya tidak menutupi judul di ponsel kecil. */
#carlynk_landing_root .ck-menu__ponsel::before{
  content:"";position:absolute;z-index:5;top:calc(var(--ck-ponsel) * .0704);left:50%;translate:-50% 0;width:31%;height:calc(var(--ck-ponsel) * .0889);
  border-radius:999px;background:#05090a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);
}
#carlynk_landing_root .ck-menu__ponsel::after{
  content:"";position:absolute;z-index:6;top:calc(var(--ck-ponsel) * .0963);left:calc(50% + 9%);width:calc(var(--ck-ponsel) * .0333);height:calc(var(--ck-ponsel) * .0333);border-radius:50%;
  background:radial-gradient(circle at 35% 35%,#3b5b8a,#0d1622 55%,#050a10);
}
#carlynk_landing_root .ck-menu__tombol{position:absolute;width:4px;border-radius:3px;background:linear-gradient(90deg,#2a3536,#7d898a,#2a3536)}
#carlynk_landing_root .ck-menu__tombol--aksi{left:-3px;top:17%;height:5%}
#carlynk_landing_root .ck-menu__tombol--vol1{left:-3px;top:25%;height:8.5%}
#carlynk_landing_root .ck-menu__tombol--vol2{left:-3px;top:35.5%;height:8.5%}
#carlynk_landing_root .ck-menu__tombol--daya{right:-4px;top:27%;height:12.5%}
#carlynk_landing_root .ck-menu__layar{position:relative;height:100%;border-radius:calc(var(--ck-ponsel) * .1407);overflow:hidden;background:#f2f2f2}
#carlynk_landing_root .ck-menu__lapis{position:absolute;inset:0;opacity:0;visibility:hidden}
#carlynk_landing_root .ck-menu__lapis.is-aktif{opacity:1;visibility:visible}
/* Pratinjau ponsel utuh dari halaman Produk: bingkainya dilepas, di sini
   cukup layarnya. */
#carlynk_landing_root .ck-menu__lapis > .pv-ponsel{
  position:absolute;inset:0;width:auto;max-width:none;aspect-ratio:auto;padding:0;border-radius:0;background:none;box-shadow:none;
}
#carlynk_landing_root .ck-menu__lapis > .pv-ponsel::before{display:none}
#carlynk_landing_root .ck-menu__lapis .pv-ponsel__layar{border-radius:0}
/* Isi layar digambar untuk layar selebar 252 px (ponsel 270 px) lalu
   diskalakan ke ponsel sebenarnya, yang mengecil di jendela pendek
   (--ck-ponsel ikut tinggi layar). Lihat .pv-ponsel__isi di previewStyles.js. */
#carlynk_landing_root .ck-menu__lapis{--pv-desain:252px}
/* Pantulan kaca di atas layar. */
#carlynk_landing_root .ck-menu__kilap{
  position:absolute;inset:9px;z-index:4;border-radius:calc(var(--ck-ponsel) * .1407);pointer-events:none;mix-blend-mode:screen;
  background:linear-gradient(118deg,rgba(255,255,255,.32),rgba(255,255,255,.08) 22%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 72%,rgba(255,255,255,.06));
}
#carlynk_landing_root .ck-menu__bayang{
  display:block;width:calc(var(--ck-ponsel) * .8);height:26px;margin-top:26px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(14,38,40,.3),transparent);filter:blur(6px);translate:14px 0;
}

/* Daftar fitur. Kartunya masuk dari kiri dan kanan bergantian saat
   tergulir ke layar; --ck-tunda diisi interactions.js supaya yang masuk
   bersamaan berurutan. */
#carlynk_landing_root .ck-menu__daftar{display:grid;gap:10px;margin:0;padding:0;list-style:none}
#carlynk_landing_root .ck-menu__item{
  --ck-geser-masuk:-80px;
  position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;gap:14px;min-height:68px;padding:13px 18px;
  background:#fff;border:1px solid #e1ebec;border-radius:18px;
  box-shadow:0 1px 2px rgba(22,33,31,.04),0 6px 18px -12px rgba(22,33,31,.18);
  opacity:0;transform:translateX(var(--ck-geser-masuk));
  transition:opacity .7s cubic-bezier(.2,.7,.2,1) var(--ck-tunda,0s),transform .7s cubic-bezier(.2,.7,.2,1) var(--ck-tunda,0s),border-color .3s;
}
#carlynk_landing_root .ck-menu__item:nth-child(even){--ck-geser-masuk:80px}
#carlynk_landing_root .ck-menu__item--masuk{opacity:1;transform:none}
/* Sapuan emas saat disorot. Emasnya lebih tua dari tombol supaya teks
   putih di atasnya tetap terbaca. */
#carlynk_landing_root .ck-menu__item::after{
  content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#76633f,#8a7550 55%,#94805a);
  transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.7,.2,1);
}
#carlynk_landing_root .ck-menu__ikon{
  flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;color:#fff;
  background:linear-gradient(145deg,var(--ck-teal-terang),var(--ck-teal));box-shadow:0 6px 14px -8px var(--ck-teal);
  transition:background .24s,color .24s,box-shadow .24s;
}
#carlynk_landing_root .ck-menu__ikon svg{width:21px;height:21px}
#carlynk_landing_root .ck-menu__teks{flex:1;min-width:0}
#carlynk_landing_root .ck-menu__teks b{display:block;font-size:15.5px;font-weight:700;color:var(--ck-tinta);transition:color .3s}
#carlynk_landing_root .ck-menu__teks small{display:block;margin-top:2px;font-size:13.5px;line-height:1.45;color:var(--ck-tinta-lembut);transition:color .3s}
#carlynk_landing_root .ck-menu__paket{
  flex:none;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;color:#6f5a36;background:#f6eedf;
  transition:color .24s,background .24s;
}
#carlynk_landing_root .ck-menu__panah{
  flex:none;width:18px;height:18px;fill:none;stroke:#9aa7a8;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;
  transition:transform .24s,stroke .24s;
}
@media (hover:hover){
  #carlynk_landing_root .ck-menu__item:hover::after{transform:scaleX(1)}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__teks b,
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__teks small{color:#fff}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__ikon{color:#76633f;background:#fff;box-shadow:0 6px 14px -8px rgba(60,40,10,.5)}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__paket{color:#5f4c2c;background:#fff}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__panah{stroke:#fff;transform:translateX(3px)}
}
/* Fitur yang layarnya sedang tampil di ponsel (hanya saat ponselnya ada).
   Ruang di bawah tombol memperpanjang lajurnya sedikit lagi, supaya
   ponselnya masih menempel saat fitur terakhir terpilih. */
@media (min-width:901px){
  #carlynk_landing_root .ck-menu__item.is-aktif{border-color:rgba(176,155,119,.75)}
  /* Lajur daftar sengaja lebih panjang dari daftarnya (dulu diisi tombol
     "Lihat Semua Fitur", ~50px + jaraknya): tanpa itu kisi ini berakhir
     lebih cepat dan ponsel yang menempel sudah terdorong naik ke bawah
     navbar saat fitur terakhir disorot. */
  #carlynk_landing_root .ck-menu__kanan{padding-bottom:calc(98px + clamp(28px,3vw,40px))}
}
/* Bagian ini di luar layar: ponselnya berhenti melayang. */
#carlynk_landing_root .ck-menu--diam .ck-menu__apung{animation-play-state:paused}
@keyframes ck-menu-apung{50%{transform:translateY(-10px)}}

/* --- Kenapa Carlynk ----------------------------------------------------
   Latar teal gelap bermotif bintang samar yang memudar ke bawah, judul di
   tengah dengan garis emas pendek, lalu enam kartu gelap dua lajur. */
#carlynk_landing_root .ck-kenapa{
  position:relative;overflow:hidden;isolation:isolate;color:#fff;
  background:linear-gradient(180deg,#22646a 0%,#174a4f 48%,#0e2e32 100%);
  padding:clamp(56px,7vw,96px) 0 clamp(64px,8vw,112px);
}
#carlynk_landing_root .ck-kenapa::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:${POLA_BINTANG} center top/74px 74px repeat;
  -webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 45%,transparent 85%);
  mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 45%,transparent 85%);
}
#carlynk_landing_root .ck-kenapa h2{color:#fff;text-align:center}
#carlynk_landing_root .ck-kenapa__garis{
  display:block;width:48px;height:3px;border-radius:3px;margin:18px auto 0;
  background:linear-gradient(90deg,#b08c55,#e2c48e,#b08c55);
}
#carlynk_landing_root .ck-kenapa__kisi{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;
  max-width:900px;margin:clamp(36px,4.5vw,58px) auto 0;padding:0;
}
#carlynk_landing_root .ck-kenapa__kartu{
  position:relative;isolation:isolate;overflow:hidden;
  list-style:none;display:flex;gap:18px;align-items:flex-start;
  padding:26px 26px 28px;border-radius:16px;
  background:rgba(6,26,29,.42);border:1px solid rgba(255,255,255,.09);
  box-shadow:0 14px 34px rgba(0,0,0,.12);
  transition:border-color .3s,box-shadow .3s;
}
/* Kartu yang sudah tampil membawa transisi muncul [data-reveal]; transisi
   garis dan bayangan saat disorot ditambahkan di sini supaya tidak hilang. */
#carlynk_landing_root .ck-kenapa__kartu.ck-tampil{
  transition:opacity .8s cubic-bezier(.22,.9,.28,1),transform .8s cubic-bezier(.22,.9,.28,1),border-color .3s,box-shadow .3s;
}
/* Blok emas saat disorot: menyapu dari kiri, sama dengan kartu Menu &
   Fitur. Ujung kanannya sedikit lebih tua dari kartu Menu karena teks
   kecil di sini memanjang sampai sisi kanan; teks putih tetap terbaca. */
#carlynk_landing_root .ck-kenapa__kartu::after{
  content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#76633f,#7f6b48 55%,#8a7550);
  transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.7,.2,1);
}
#carlynk_landing_root .ck-kenapa__ikon{
  flex:none;display:grid;place-items:center;width:56px;height:56px;border-radius:14px;
  background:linear-gradient(150deg,rgba(255,255,255,.1),rgba(255,255,255,.02));
  border:1px solid rgba(214,188,138,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
  transition:background .3s,border-color .3s,box-shadow .3s;
}
#carlynk_landing_root .ck-kenapa__ikon svg{display:block;width:44px;height:44px}
#carlynk_landing_root .ck-kenapa__kartu h3{color:#fff;font-size:clamp(17px,1.45vw,20px);font-weight:800;line-height:1.25}
#carlynk_landing_root .ck-kenapa__kartu p{margin-top:7px;font-size:clamp(13.5px,1.05vw,15px);line-height:1.55;color:rgba(255,255,255,.74);transition:color .3s}
@media (hover:hover){
  #carlynk_landing_root .ck-kenapa__kartu:hover{border-color:rgba(226,196,142,.6);box-shadow:0 18px 40px rgba(0,0,0,.22)}
  #carlynk_landing_root .ck-kenapa__kartu:hover::after{transform:scaleX(1)}
  #carlynk_landing_root .ck-kenapa__kartu:hover p{color:#fff}
  /* Kotak ikon tetap gelap supaya ikon emas-teal tidak tenggelam di atas emas. */
  #carlynk_landing_root .ck-kenapa__kartu:hover .ck-kenapa__ikon{
    background:#123d41;border-color:rgba(255,255,255,.28);box-shadow:0 8px 18px -10px rgba(40,26,6,.6);
  }
}

/* --- Testimoni -------------------------------------------------------- */
#carlynk_landing_root .ck-testimoni{position:relative;overflow:hidden;background:var(--ck-langit-1);padding:clamp(48px,6vw,80px) 0}
#carlynk_landing_root .ck-testimoni h2{text-align:center}
#carlynk_landing_root .ck-testimoni__bintang{display:flex;justify-content:center;gap:6px;margin-top:14px}
#carlynk_landing_root .ck-testimoni__bintang svg{width:clamp(20px,2vw,28px);height:auto;fill:var(--ck-emas)}
#carlynk_landing_root .ck-testimoni__latar{position:absolute;inset:0;z-index:0;pointer-events:none}
#carlynk_landing_root .ck-testimoni__latar svg{position:absolute;fill:var(--ck-emas);opacity:.22}
#carlynk_landing_root .ck-testimoni__kartu{
  position:relative;background:var(--ck-kartu);border:1px solid rgba(176,155,119,.4);
  border-radius:14px;padding:70px 26px 28px;text-align:center;
  box-shadow:0 14px 34px rgba(0,73,80,.05);margin-top:56px;
}
#carlynk_landing_root .ck-testimoni__foto{
  position:absolute;top:-56px;left:50%;transform:translateX(-50%);
  width:112px;height:112px;border-radius:50%;object-fit:cover;
  border:5px solid #fff;box-shadow:0 10px 24px rgba(0,73,80,.16);
}
#carlynk_landing_root .ck-testimoni__kutipan{font-size:clamp(14.5px,1.15vw,17px);color:var(--ck-tinta)}
#carlynk_landing_root .ck-testimoni__nama{margin-top:14px;font-weight:700;color:var(--ck-tinta)}
#carlynk_landing_root .ck-testimoni__jabatan{color:var(--ck-tinta-lembut);font-size:15px}

/* --- Partner ---------------------------------------------------------- */
#carlynk_landing_root .ck-partner{
  background:var(--ck-latar,none) var(--ck-emas-band) center/cover no-repeat;
  padding:clamp(28px,3.4vw,44px) 0;text-align:center;
}
#carlynk_landing_root .ck-partner__label{
  color:#fff;font-weight:500;letter-spacing:.42em;text-transform:uppercase;
  font-size:clamp(12px,1.1vw,15px);
}
#carlynk_landing_root .ck-partner__daftar{
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-around;
  gap:clamp(20px,4vw,56px);margin-top:clamp(18px,2.4vw,30px);
}
#carlynk_landing_root .ck-partner__daftar img{height:clamp(44px,6.4vw,92px);width:auto}
#carlynk_landing_root .ck-partner__teks{
  color:#fff;font-weight:800;font-size:clamp(20px,2.4vw,34px);line-height:1.05;
  letter-spacing:-.02em;text-transform:uppercase;
}

/* --- Harga paket aktif ------------------------------------------------ */
#carlynk_landing_root .ck-harga{padding:clamp(56px,7vw,96px) 0;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950);color:#fff}
#carlynk_landing_root .ck-harga__kepala{text-align:center;max-width:650px;margin:0 auto 30px}
#carlynk_landing_root .ck-harga__kepala p{font-size:12px;font-weight:800;letter-spacing:.17em;color:#e7d1a9}
#carlynk_landing_root .ck-harga__kepala h2{margin:10px 0;color:#fff}
#carlynk_landing_root .ck-harga__kepala span{font-size:14px;line-height:1.7;color:#d7f0f1}
#carlynk_landing_root .ck-harga__kisi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px;align-items:stretch}
#carlynk_landing_root .ck-harga__kartu{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;padding:26px;border:1px solid #93babb;border-radius:24px;background:#f8fcfb;color:#123f43;box-shadow:0 18px 36px rgba(0,27,31,.16)}
#carlynk_landing_root .ck-harga__kartu--utama{border:3px solid #dbbb81;padding:24px;box-shadow:0 20px 42px rgba(0,25,28,.28)}
#carlynk_landing_root .ck-harga__rekomendasi{align-self:flex-start;padding:5px 10px;border-radius:99px;background:#c1a372;color:#092d32;font-size:11px;font-weight:800}
#carlynk_landing_root .ck-harga__tanda{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#carlynk_landing_root .ck-harga__badge{padding:5px 10px;border-radius:99px;background:#d6ecea;color:#0a4d52;font-size:11px;font-weight:800}
#carlynk_landing_root .ck-harga__keterangan{font-size:13px;line-height:1.5;color:#3f5a5b}
#carlynk_landing_root .ck-harga__badge-durasi{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:99px;background:#fbe9d6;color:#8a4210;font-size:10px;font-weight:800;vertical-align:1px}
#carlynk_landing_root .ck-harga__kartu h3{margin-top:4px;font-size:20px;color:#003f46}
#carlynk_landing_root .ck-harga__nominal{font-size:clamp(24px,2.4vw,32px);font-weight:800;color:#006069;overflow-wrap:anywhere}
#carlynk_landing_root .ck-harga__periode{font-size:12px;font-weight:700;color:#5b6d6d}
#carlynk_landing_root .ck-harga__asli{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#5b6d6d}
#carlynk_landing_root .ck-harga__asli s{text-decoration-thickness:1.5px}
#carlynk_landing_root .ck-harga__hemat{padding:3px 9px;border-radius:99px;background:#e2f1ec;color:#076457;font-size:11px;font-weight:800}
#carlynk_landing_root .ck-harga__promo{font-size:12px;font-weight:700;line-height:1.5;color:#076457}
#carlynk_landing_root .ck-harga__durasi{margin-top:4px;padding:8px 11px;border-radius:12px;background:#e8f3f1;font-size:12px;font-weight:600;line-height:1.6;color:#174f53}
#carlynk_landing_root .ck-harga__durasi strong{font-weight:800;color:#003f46}
#carlynk_landing_root .ck-harga__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
#carlynk_landing_root .ck-harga__kartu ul{display:grid;gap:10px;margin:14px 0 24px;padding:0;list-style:none;font-size:13px;line-height:1.5}
#carlynk_landing_root .ck-harga__kartu li{display:flex;gap:9px;align-items:flex-start}
#carlynk_landing_root .ck-harga__kartu li::before{content:"✓";font-weight:800;color:#087466}
#carlynk_landing_root .ck-harga__kosong{margin:15px 0 25px;font-size:13px;color:#5b6d6d}
#carlynk_landing_root .ck-harga__pilih{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:auto;padding:9px 16px;border-radius:12px;background:#00545d;color:#fff!important;font-size:13px;font-weight:800;text-align:center;transition:background .2s ease,transform .2s ease}
#carlynk_landing_root .ck-harga__pilih:hover{background:#00747a;transform:translateY(-2px)}
#carlynk_landing_root .ck-harga__belum{grid-column:1/-1;text-align:center;padding:26px;border:1px solid #93babb;border-radius:20px;background:#f8fcfb;color:#123f43}

/* --- Penutup ---------------------------------------------------------- */
#carlynk_landing_root .ck-penutup{
  background:linear-gradient(180deg,var(--ck-langit-1),var(--ck-langit-2));
  padding:clamp(52px,6vw,86px) 0;text-align:center;
}
#carlynk_landing_root .ck-penutup h2{max-width:13em;margin:0 auto}
#carlynk_landing_root .ck-penutup p{margin:18px auto 0;max-width:34em;font-size:clamp(15px,1.2vw,17.5px)}
#carlynk_landing_root .ck-penutup__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin-top:30px}

/* --- Footer ----------------------------------------------------------- */
#carlynk_landing_root .ck-footer{
  background:var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;color:#fff;
  padding:clamp(34px,4vw,52px) 0;
}
#carlynk_landing_root .ck-footer__kisi{
  display:grid;grid-template-columns:minmax(0,1.3fr) repeat(2,minmax(0,1fr)) minmax(0,1.1fr);
  gap:clamp(20px,3vw,40px);align-items:start;
}
#carlynk_landing_root .ck-footer__logo{height:clamp(30px,2.6vw,42px);width:auto}
#carlynk_landing_root .ck-footer__kolom{display:grid;gap:10px;font-weight:700;font-size:15px}
#carlynk_landing_root .ck-footer__kolom a{opacity:.92;transition:opacity .2s ease}
#carlynk_landing_root .ck-footer__kolom a:hover{opacity:1;text-decoration:underline}
#carlynk_landing_root .ck-footer__sosial{display:flex;gap:12px}
#carlynk_landing_root .ck-footer__sosial a,#carlynk_landing_root .ck-footer__sosial button{
  width:34px;height:34px;border-radius:50%;background:#fff;color:var(--ck-teal);
  display:grid;place-items:center;transition:transform .2s ease;border:0;padding:0;
}
#carlynk_landing_root .ck-footer__sosial a:hover{transform:translateY(-2px)}
#carlynk_landing_root .ck-footer__sosial button:disabled{opacity:.55;cursor:not-allowed}
#carlynk_landing_root .ck-footer__sosial svg{width:19px;height:19px;fill:currentColor}
#carlynk_landing_root .ck-footer__hak{margin-top:16px;font-size:14.5px;opacity:.88}

/* --- Korsel -----------------------------------------------------------
   Satu slide berisi sepasang kartu. Titik dan panah hanya dirender kalau
   slide-nya lebih dari satu, jadi selama konten slide kedua belum datang
   tampilannya persis seperti bagian statis biasa. */
#carlynk_landing_root .ck-korsel{margin-top:clamp(24px,3vw,40px)}
#carlynk_landing_root .ck-korsel__bingkai{overflow:hidden}
#carlynk_landing_root .ck-korsel__rel{
  display:flex;transition:transform .5s cubic-bezier(.22,.9,.28,1);will-change:transform;
}
#carlynk_landing_root .ck-korsel__slide{
  flex:0 0 100%;min-width:100%;
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,2vw,28px);
  align-items:stretch;
}
#carlynk_landing_root .ck-korsel__titik{display:flex;justify-content:center;gap:9px;margin-top:26px}
#carlynk_landing_root .ck-korsel__titik button{
  width:9px;height:9px;padding:0;border:0;border-radius:50%;cursor:pointer;
  background:rgba(0,73,80,.24);transition:background .22s ease,transform .22s ease;
}
#carlynk_landing_root .ck-korsel__titik button[aria-current="true"]{background:var(--ck-teal);transform:scale(1.25)}
#carlynk_landing_root .ck-korsel--gelap .ck-korsel__titik button{background:rgba(255,255,255,.34)}
#carlynk_landing_root .ck-korsel--gelap .ck-korsel__titik button[aria-current="true"]{background:#fff}
#carlynk_landing_root .ck-korsel__panah{
  position:absolute;top:50%;transform:translateY(-50%);z-index:3;
  width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;
  background:rgba(255,255,255,.9);color:var(--ck-teal);
  display:grid;place-items:center;box-shadow:0 8px 20px rgba(0,73,80,.14);
  transition:background .2s ease,transform .2s ease;
}
#carlynk_landing_root .ck-korsel__panah:hover{background:#fff;transform:translateY(-50%) scale(1.06)}
#carlynk_landing_root .ck-korsel__panah--kiri{left:-8px}
#carlynk_landing_root .ck-korsel__panah--kanan{right:-8px}
#carlynk_landing_root .ck-korsel__panah svg{width:17px;height:17px;fill:currentColor}
#carlynk_landing_root .ck-korsel--berpanah{position:relative}

/* --- Animasi masuk ---------------------------------------------------- */
#carlynk_landing_root [data-reveal]{opacity:0;transform:translateY(24px)}
#carlynk_landing_root [data-reveal].ck-tampil{
  opacity:1;transform:none;
  transition:opacity .8s cubic-bezier(.22,.9,.28,1),transform .8s cubic-bezier(.22,.9,.28,1);
}

@media (prefers-reduced-motion:reduce){
  #carlynk_landing_root *,#carlynk_landing_root *::before,#carlynk_landing_root *::after{
    animation-duration:.01ms !important;transition-duration:.01ms !important;
  }
  #carlynk_landing_root [data-reveal]{opacity:1;transform:none}
  /* Animasi tanpa akhir tidak bisa sekadar dipercepat seperti di atas --
     durasi .01ms yang diulang terus membuat mobilnya bergetar. Dimatikan. */
  #carlynk_landing_root .ck-hero__gambar{transform:none}
  #carlynk_landing_root .ck-hero__mobil,
  #carlynk_landing_root .ck-hero__kilap::before,
  #carlynk_landing_root .ck-menu__apung{animation:none !important}
  #carlynk_landing_root .ck-menu__item{opacity:1;transform:none}
  #carlynk_landing_root .ck-menu__ponsel{transition:none}
}

@media (max-width:1024px){
  #carlynk_landing_root{--ck-nav:88px;--ck-nav-kecil:70px}
  #carlynk_landing_root .ck-hero__kisi{grid-template-columns:1fr;gap:28px}
  #carlynk_landing_root .ck-hero__gambar{max-width:540px;margin:0 auto}
  /* Teks di atas, ponsel di bawah: putihnya ikut naik ke sekitar teks,
     gradasi biru dan cahaya emasnya di sekitar ponsel. */
  /* Seperti mymasjeed.id di HP: bagian bawah hero diberi pita teal yang
     warnanya sama dengan awal bagian "masalah", jadi ponselnya duduk di
     perbatasan dan sepertiga bawahnya menembus ke bagian berikutnya.
     Tinggi pita dihitung dari lebar gambar (rasio gambarnya 894:745), jadi
     potongannya tetap di tempat yang sama di semua lebar layar. Pitanya
     hanya ada selama bagian sesudah hero berlatar teal ("Kenapa" atau
     "masalah"), dengan warna awal bagian itu; tanpa itu ponselnya berdiri
     di lantai showroom hero, seperti di layar lebar. */
  #carlynk_landing_root .ck-hero{
    --ck-hero-lebar-gambar:min(540px,100vw - 48px);
    --ck-hero-bawah:44px;
    padding-bottom:var(--ck-hero-bawah);
    background:
      radial-gradient(70% 30% at 100% 62%,rgba(189,166,126,.42),rgba(189,166,126,0) 70%),
      linear-gradient(180deg,#e2f0f4 0%,#c8e2e9 55%,#acd2dc 100%);
  }
  #carlynk_landing_root .ck-hero::before{
    background:radial-gradient(92% 34% at 50% 30%,rgba(255,255,255,.96) 0%,rgba(255,255,255,.8) 44%,rgba(255,255,255,0) 82%);
  }
  #carlynk_landing_root .ck-hero:is(:has(+ .ck-kenapa),:has(+ .ck-masalah))::after{
    content:"";position:absolute;left:0;right:0;bottom:0;z-index:-1;pointer-events:none;
    height:calc(var(--ck-hero-bawah) + var(--ck-hero-lebar-gambar) * .3);
    background:#004f56;
  }
  #carlynk_landing_root .ck-hero:has(+ .ck-kenapa)::after{background:#22646a}
  /* Bayangan lantai di bawah ponsel, supaya ponselnya tampak berdiri di atas
     pita teal, bukan tertempel. isolation menahan z-index -1 di dalam wadah
     gambar; tanpa itu bayangannya tertutup pita. */
  #carlynk_landing_root .ck-hero__gambar{isolation:isolate}
  #carlynk_landing_root .ck-hero__gambar::after{
    content:"";position:absolute;left:40%;width:42%;bottom:-16px;height:32px;z-index:-1;pointer-events:none;
    background:radial-gradient(closest-side,rgba(0,0,0,.42),rgba(0,0,0,0));
  }
  /* Foto latar bagian "masalah" punya garis terang setipis 1 px di tepi
     atasnya; gradasi ini menutupnya dan menyambung pita teal hero. */
  #carlynk_landing_root .ck-masalah{
    background:linear-gradient(180deg,#004f56 0,rgba(0,79,86,0) 160px),var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;
  }
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
}

/* Seperti contoh desainnya: di layar sempit ponselnya tidak ditampilkan,
   cukup daftar fiturnya. */
@media (max-width:900px){
  #carlynk_landing_root .ck-menu__kisi{grid-template-columns:1fr}
  #carlynk_landing_root .ck-menu__panggung{display:none}
}

@media (max-width:680px){
  #carlynk_landing_root{--ck-nav:72px;--ck-nav-kecil:62px}
  /* Logo dan dua tombol harus muat dalam satu baris: logonya dikecilkan dan
     tombolnya dirapatkan. */
  #carlynk_landing_root .ck-nav__logo{height:clamp(25px,4.4vw,34px)}
  #carlynk_landing_root .ck-nav__aksi{gap:8px}
  #carlynk_landing_root .ck-nav__tautan{display:none}
  #carlynk_landing_root .ck-lajur{padding:0 18px}
  #carlynk_landing_root .ck-hero{--ck-hero-lebar-gambar:min(540px,100vw - 36px)}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:9px 14px;font-size:13px}
  #carlynk_landing_root .ck-korsel__slide{grid-template-columns:1fr;gap:16px}
  /* Kartunya menumpuk jadi satu lajur di sini, jadi lebarnya melar dan
     teksnya cukup dua-tiga baris. Tanpa tinggi minimum kartunya jadi pendek
     sekali dan fotonya -- yang tingginya mengikuti kartu -- terjepit di pojok.
     190 px cukup untuk orangnya tetap terbaca. */
  #carlynk_landing_root .ck-masalah__kartu{min-height:190px}
  #carlynk_landing_root .ck-masalah__kartu p{max-width:58%;padding:22px 20px}
  #carlynk_landing_root .ck-menu__item{--ck-geser-masuk:-40px;gap:12px;padding:12px 14px}
  #carlynk_landing_root .ck-menu__item:nth-child(even){--ck-geser-masuk:40px}
  #carlynk_landing_root .ck-menu__teks small{font-size:12.5px}
  #carlynk_landing_root .ck-kenapa__kisi{grid-template-columns:1fr;gap:14px}
  #carlynk_landing_root .ck-kenapa__kartu{gap:14px;padding:18px}
  #carlynk_landing_root .ck-kenapa__ikon{width:50px;height:50px;border-radius:12px}
  #carlynk_landing_root .ck-kenapa__ikon svg{width:39px;height:39px}
  #carlynk_landing_root .ck-hero__aksi .ck-tombol{flex:1 1 auto}
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:1fr;text-align:left}
  #carlynk_landing_root .ck-korsel__panah{display:none}
}

@media (max-width:420px){
  #carlynk_landing_root .ck-nav__logo{height:22px}
  #carlynk_landing_root .ck-nav__aksi{gap:6px}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:8px 11px;font-size:12.5px}
}
`;

export function pasangGaya() {
  if (!document.getElementById(ID_GAYA)) {
    const gaya = document.createElement("style");
    gaya.id = ID_GAYA;
    gaya.textContent = CSS;
    document.head.append(gaya);
  }
  // Layar contoh di "Menu & Fitur" memakai gaya pratinjau halaman Produk.
  pasangGayaPratinjau();

  // Berkas woff2 duduk di host kedua yang baru diketahui setelah CSS-nya
  // selesai diunduh. Prakoneksi menjalankan DNS dan TLS-nya lebih awal.
  if (!document.getElementById(ID_PRAKONEKSI)) {
    HOST_FONT.forEach((host, i) => {
      const tautan = document.createElement("link");
      if (i === 0) {
        tautan.id = ID_PRAKONEKSI;
      }
      tautan.rel = "preconnect";
      tautan.href = host;
      tautan.crossOrigin = "anonymous";
      document.head.append(tautan);
    });
  }

  // Font dimuat di sini, bukan di index.html, supaya rute lain tidak ikut
  // menunggu permintaan ke Google Fonts saat aplikasi boot.
  if (!document.getElementById(ID_FONT)) {
    const font = document.createElement("link");
    font.id = ID_FONT;
    font.rel = "stylesheet";
    font.href = URL_FONT;
    document.head.append(font);
  }

  document.documentElement.classList.add(KELAS_AKTIF);
  document.body.classList.add(KELAS_AKTIF);
}

export function lepasGaya() {
  document.documentElement.classList.remove(KELAS_AKTIF);
  document.body.classList.remove(KELAS_AKTIF);
}
