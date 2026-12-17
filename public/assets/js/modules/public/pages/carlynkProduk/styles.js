/**
 * Gaya halaman Produk (carlynk.id/produk).
 *
 * Halaman ini memakai akar yang sama dengan landing (#carlynk_landing_root)
 * supaya navbar, tombol, tipografi, harga, dan footer landing langsung
 * berlaku. Yang ada di sini hanya bagian khas halaman Produk, dibatasi ke
 * .ck-produk. Pratinjau layar (.pv) yang meniru tampilan aplikasi ada di
 * previewStyles.js karena landing ikut memakainya.
 *
 * Pratinjau sengaja digambar ulang dengan HTML, bukan tangkapan layar: tajam
 * di semua layar, tidak memuat data pelanggan sungguhan, dan ringan dimuat.
 */

import { pasangGayaPratinjau } from "./previewStyles.js";

const ID_GAYA = "carlynk_produk_style";
const R = "#carlynk_landing_root.ck-produk";

const CSS = `
${R}{
  --pd-sky:#f3fafc;
  --pd-sky-2:#e7f3f7;
  --pd-teal-pucat:#e3f1f2;
  --pd-garis:#d8e7ea;
  --pd-bayang:0 24px 60px -28px rgba(0,73,80,.38);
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
}
@media (prefers-reduced-motion:reduce){
  ${R} .pd-melayang{animation:none}
}
`;

export function pasangGayaProduk() {
  if (document.getElementById(ID_GAYA)) {
    pasangGayaPratinjau();
    return;
  }
  const gaya = document.createElement("style");
  gaya.id = ID_GAYA;
  gaya.textContent = CSS;
  document.head.append(gaya);
  // Sesudah gaya halaman ini, seperti urutannya dulu saat masih satu lembar.
  pasangGayaPratinjau();
}
