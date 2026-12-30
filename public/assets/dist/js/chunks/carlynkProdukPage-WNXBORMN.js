import{a as k,b as h,c as v,d as $,e as x,f as l,g as u,h as _,i as y,k as w,l as j,m as z,n as S,o,p as A,q as f,r as C,s as P,t as M,u as R,v as B}from"./chunk-JQIUO3F2.js";import{j as L}from"./chunk-ZG3PYRX6.js";import"./chunk-RV22TMGE.js";import{a as i}from"./chunk-27JF3LWG.js";import"./chunk-ZQPKB4PK.js";import"./chunk-GOIFOI7T.js";import"./chunk-7QZUJV2C.js";import"./chunk-3Z6TNJ62.js";import"./chunk-A2BI5G5K.js";import"./chunk-CCUO7TXO.js";import"./chunk-UEGNDU4E.js";import"./chunk-FNRMQDU6.js";import"./chunk-FGYPVJAJ.js";import"./chunk-NO2PYAMW.js";import{a as b}from"./chunk-J5MJBUOU.js";import"./chunk-S3RRST75.js";import"./chunk-P4ZFZU3A.js";function E({rute:e}){return[w(e,{tautan:{label:l.nav.beranda,href:"/"}}),U(e),G(),T(),...l.bab.map(W),O(),Y(),q(e),j([],e,{loading:!0}),F(),J(e),z(e)].join("")}function U({daftar:e,demo:p}){let t=l.hero;return`
<section class="pd-hero">
  <div class="ck-lajur pd-hero__kisi">
    <div class="pd-hero__teks">
      <span class="pd-mata" data-reveal>${i(t.mata)}</span>
      <h1 data-reveal>${o(t.judul)}</h1>
      <p data-reveal>${i(t.deskripsi)}</p>
      <div class="pd-hero__aksi" data-reveal>
        <a class="ck-tombol ck-tombol--emas" href="${e}">${i(t.tombolUtama)}</a>
        <a class="ck-tombol ck-tombol--garis" href="${p}">${i(t.tombolKedua)}</a>
      </div>
      <ul class="pd-jaminan" data-reveal>
        ${t.jaminan.map(n=>`<li>${u("centangBulat")}${i(n)}</li>`).join("")}
      </ul>
    </div>
    <div class="pd-hero__visual" data-reveal>${_(t.melayang)}</div>
  </div>
</section>`}function G(){let e=l.lompat,p=[...l.bab.map(t=>[`bab-${t.id}`,t.lompat]),...e.tambahan];return`
<nav class="pd-lompat" aria-label="${i(e.label)}">
  <div class="ck-lajur pd-lompat__isi">
    <span class="pd-lompat__label">${i(e.label)}</span>
    ${p.map(([t,n])=>`<a href="#${t}" data-lompat="${t}" aria-current="false">${i(n)}</a>`).join("")}
  </div>
</nav>`}function T(){let e=l.ringkas,p=0,t=l.bab.flatMap(n=>n.fitur.map(s=>(p+=1,`<a class="pd-ubin" href="#fitur-${s.id}" data-reveal>
      <em>${String(p).padStart(2,"0")}</em>
      <span class="pd-ubin__ikon" style="background:${x[n.id]}">${u(s.ikon)}</span>
      <b>${i(s.ringkas)}</b>
      <span>${i(s.satuKalimat)}</span>
    </a>`)));return`
<section class="pd-ringkas" id="semua-fitur" data-bab="semua-fitur">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${i(e.mata)}</span>
      <h2 data-reveal>${o(e.judul.replace("{jumlah}",String(p)))}</h2>
      <p data-reveal>${i(e.deskripsi)}</p>
    </div>
    <div class="pd-ringkas__kisi">${t.join("")}</div>
  </div>
</section>`}function W(e,p){return`
<section class="pd-bab" id="bab-${e.id}" data-bab="bab-${e.id}" aria-labelledby="bab_${e.id}_judul">
  <div class="ck-lajur">
    <header class="pd-bab__kepala" data-reveal>
      <span class="pd-bab__nomor" style="background:${x[e.id]}">${String(p+1).padStart(2,"0")}</span>
      <div>
        <span class="pd-mata">${i(e.mata)}</span>
        <h2 id="bab_${e.id}_judul">${o(e.judul)}</h2>
        <p>${i(e.deskripsi)}</p>
      </div>
    </header>
    ${e.fitur.map((t,n)=>D(t,n%2===1)).join("")}
  </div>
</section>`}function D(e,p){let t=y[e.pratinjau];return`
<article class="pd-fitur${p?" pd-fitur--balik":""}" id="fitur-${e.id}">
  <div class="pd-fitur__teks" data-reveal>
    <span class="pd-fitur__label">${u(e.ikon)}${i(e.label)}</span>
    <h3>${o(e.judul)}</h3>
    <p>${i(e.deskripsi)}</p>
    <ul class="pd-poin">
      ${e.poin.map(n=>`<li>${u("centangBulat")}<span>${Q(n)}</span></li>`).join("")}
    </ul>
    ${e.contoh?`<p class="pd-contoh"><b>${i(l.labelContoh)}</b>${i(e.contoh)}</p>`:""}
  </div>
  <figure class="pd-fitur__pratinjau" data-reveal>
    ${t?t():""}
    <figcaption class="pd-keterangan">${i(e.keterangan??l.keteranganPratinjau)}</figcaption>
  </figure>
</article>`}function O(){let e=l.sehari;return`
<section class="pd-sehari">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${i(e.mata)}</span>
      <h2 data-reveal>${o(e.judul)}</h2>
      <p data-reveal>${i(e.deskripsi)}</p>
    </div>
    <ol class="pd-sehari__alur">
      ${e.alur.map(p=>`<li data-reveal>
        <span class="pd-sehari__jam">${i(p.jam)}</span>
        <h3>${i(p.judul)}</h3>
        <p>${i(p.teks)}</p>
      </li>`).join("")}
    </ol>
  </div>
</section>`}function Y(){let e=l.banding;return`
<section class="pd-banding">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${i(e.mata)}</span>
      <h2 data-reveal>${o(e.judul)}</h2>
      <p data-reveal>${i(e.deskripsi)}</p>
    </div>
    <div class="pd-banding__tabel" role="table" aria-label="${i(e.judul.replace(/\*/g,""))}">
      <div class="pd-banding__baris pd-banding__kepala" role="row">
        <span role="columnheader">${i(e.kolomTopik)}</span>
        <span class="pd-banding__lama" role="columnheader">${i(e.kolomLama)}</span>
        <span class="pd-banding__baru" role="columnheader">${i(e.kolomBaru)}</span>
      </div>
      ${e.baris.map(([p,t,n])=>`<div class="pd-banding__baris" role="row" data-reveal>
        <span class="pd-banding__topik" role="cell">${i(p)}</span>
        <span class="pd-banding__lama" role="cell">${i(t)}</span>
        <span class="pd-banding__baru" role="cell">${i(n)}</span>
      </div>`).join("")}
    </div>
  </div>
</section>`}function q({daftar:e,demo:p}){let t=l.mulai;return`
<section class="pd-mulai" id="cara-mulai" data-bab="cara-mulai">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${i(t.mata)}</span>
      <h2 data-reveal>${o(t.judul)}</h2>
      <p data-reveal>${i(t.deskripsi)}</p>
    </div>
    <ol class="pd-mulai__langkah">
      ${t.langkah.map(n=>`<li data-reveal><b>${i(n.judul)}</b><span>${i(n.teks)}</span></li>`).join("")}
    </ol>
    <div class="pd-mulai__aksi" data-reveal>
      <a class="ck-tombol ck-tombol--emas" href="${e}">${i(t.tombolUtama)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${p}">${i(t.tombolKedua)}</a>
    </div>
  </div>
</section>`}function F(){let e=l.tanya;return`
<section class="pd-tanya" id="tanya-jawab" data-bab="tanya-jawab">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${i(e.mata)}</span>
      <h2 data-reveal>${o(e.judul)}</h2>
    </div>
    <div class="pd-tanya__daftar">
      ${e.daftar.map(([p,t])=>`<details data-reveal>
        <summary>${i(p)}</summary>
        <p>${i(t)}</p>
      </details>`).join("")}
    </div>
  </div>
</section>`}function J({daftar:e,konsultasi:p}){let t=l.penutup;return`
<section class="pd-penutup">
  <div class="ck-lajur">
    <div class="pd-penutup__kotak" data-reveal>
      <h2>${o(t.judul)}</h2>
      <p>${i(t.deskripsi)}</p>
      <div class="pd-penutup__aksi">
        <a class="ck-tombol ck-tombol--emas" href="${e}">${i(t.tombolUtama)}</a>
        ${p&&p!=="#"?`<a class="ck-tombol ck-tombol--garis" href="${p}" rel="noopener" data-wa-admin>${S("whatsapp")}${i(t.tombolKedua)}</a>`:""}
      </div>
    </div>
  </div>
</section>`}function Q(e){return i(e).replace(/\*\*([^*]+)\*\*/g,(p,t)=>`<b>${t}</b>`)}var H="carlynk_produk_style",a="#carlynk_landing_root.ck-produk",V=`
${a}{
  --pd-sky:#f3fafc;
  --pd-sky-2:#e7f3f7;
  --pd-teal-pucat:#e3f1f2;
  --pd-garis:#d8e7ea;
  --pd-bayang:0 24px 60px -28px rgba(0,73,80,.38);
}
${a} .ck-tombol svg{width:18px;height:18px;flex:none;fill:currentColor}
${a} .pd-mata{
  display:inline-flex;align-items:center;gap:8px;
  font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ck-emas);
}
${a} .pd-mata::before{content:"";width:22px;height:2px;border-radius:2px;background:currentColor}

/* --- Hero ------------------------------------------------------------- */
${a} .pd-hero{
  position:relative;overflow:hidden;
  background:radial-gradient(120% 80% at 85% 10%,#dcf0f4 0%,rgba(220,240,244,0) 60%),
             linear-gradient(160deg,var(--ck-langit-1) 0%,var(--ck-langit-2) 100%);
  padding:calc(var(--ck-nav) + clamp(28px,4vw,60px)) 0 clamp(56px,7vw,100px);
}
${a} .pd-hero__kisi{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(28px,4vw,64px);align-items:center}
${a} .pd-hero__teks{display:grid;gap:20px;justify-items:start}
${a} .pd-hero__teks p{font-size:clamp(15.5px,1.3vw,18.5px);color:var(--ck-tinta);max-width:31em}
${a} .pd-hero__aksi{display:flex;flex-wrap:wrap;gap:12px}
${a} .pd-jaminan{display:flex;flex-wrap:wrap;gap:10px 18px;margin-top:4px;padding:0;list-style:none}
${a} .pd-jaminan li{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--ck-tinta-lembut)}
${a} .pd-jaminan svg{width:18px;height:18px;flex:none;color:var(--ck-teal-terang)}
${a} .pd-hero__visual{position:relative;min-height:440px}
${a} .pd-hero__visual .pv-jendela{position:absolute;top:0;right:0;width:92%}
${a} .pd-hero__visual .pv-ponsel{position:absolute;left:0;bottom:-10px;width:min(41%,230px)}
${a} .pd-melayang{
  position:absolute;z-index:4;display:flex;align-items:center;gap:10px;
  padding:10px 14px;border-radius:14px;background:#fff;box-shadow:0 18px 40px -16px rgba(0,73,80,.45);
  font-size:12.5px;line-height:1.35;color:var(--ck-tinta);animation:pd-ayun 6s ease-in-out infinite;
}
${a} .pd-melayang b{display:block;font-size:13px}
${a} .pd-melayang i{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;font-style:normal;color:#fff;flex:none}
${a} .pd-melayang svg{width:17px;height:17px}
${a} .pd-melayang--1{right:4%;bottom:12%}
${a} .pd-melayang--2{left:30%;top:-4%;animation-delay:-3s}
@keyframes pd-ayun{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}

/* --- Lompat ke bab ------------------------------------------------------ */
${a} .pd-lompat{
  position:sticky;top:var(--ck-nav-kecil);z-index:60;
  background:rgba(243,250,252,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  border-bottom:1px solid var(--pd-garis);
}
${a} .pd-lompat__isi{display:flex;align-items:center;gap:8px;overflow-x:auto;padding:10px 0;scrollbar-width:none}
${a} .pd-lompat__isi::-webkit-scrollbar{display:none}
${a} .pd-lompat__label{flex:none;font-size:12.5px;font-weight:700;color:var(--ck-tinta-lembut);margin-right:4px}
${a} .pd-lompat a{
  flex:none;padding:8px 14px;border-radius:999px;border:1px solid var(--pd-garis);background:#fff;
  font-size:13px;font-weight:700;color:var(--ck-teal-judul);white-space:nowrap;
  transition:background .2s ease,border-color .2s ease,color .2s ease;
}
${a} .pd-lompat a:hover,${a} .pd-lompat a[aria-current="true"]{background:var(--ck-teal);border-color:var(--ck-teal);color:#fff}

/* --- Ringkasan semua fitur --------------------------------------------- */
${a} .pd-ringkas{padding:clamp(52px,6vw,90px) 0;background:var(--ck-langit-1);scroll-margin-top:calc(var(--ck-nav-kecil) + 54px)}
${a} .pd-kepala{display:grid;gap:12px;justify-items:center;text-align:center;max-width:46em;margin:0 auto clamp(28px,3.4vw,46px)}
${a} .pd-kepala p{font-size:clamp(15px,1.2vw,17.5px);color:var(--ck-tinta-lembut)}
${a} .pd-ringkas__kisi{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
${a} .pd-ubin{
  position:relative;display:grid;gap:8px;align-content:start;padding:18px 18px 20px;border-radius:16px;
  background:#fff;border:1px solid var(--pd-garis);box-shadow:0 10px 28px -22px rgba(0,73,80,.45);
  transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;
}
${a} .pd-ubin:hover{transform:translateY(-3px);border-color:rgba(176,155,119,.7);box-shadow:0 18px 36px -22px rgba(0,73,80,.55)}
${a} .pd-ubin__ikon{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;color:#fff}
${a} .pd-ubin__ikon svg{width:21px;height:21px}
${a} .pd-ubin b{font-size:15.5px;line-height:1.3;color:var(--ck-teal-judul)}
${a} .pd-ubin > span:last-child{font-size:13.5px;line-height:1.5;color:var(--ck-tinta-lembut)}
${a} .pd-ubin em{position:absolute;top:16px;right:16px;font-style:normal;font-size:11px;font-weight:800;color:var(--ck-emas)}

/* --- Bab dan fitur ------------------------------------------------------ */
${a} .pd-bab{padding:clamp(56px,6.4vw,96px) 0 clamp(20px,3vw,40px);scroll-margin-top:calc(var(--ck-nav-kecil) + 54px)}
${a} .pd-bab:nth-of-type(even){background:linear-gradient(180deg,#fff 0%,var(--ck-langit-1) 100%)}
${a} .pd-bab:nth-of-type(odd){background:linear-gradient(180deg,var(--ck-langit-2) 0%,var(--ck-langit-1) 100%)}
${a} .pd-bab__kepala{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(16px,2vw,28px);align-items:center;margin-bottom:clamp(26px,3.6vw,52px)}
${a} .pd-bab__nomor{
  display:grid;place-items:center;width:clamp(64px,7vw,92px);aspect-ratio:1;border-radius:24px;
  background:linear-gradient(140deg,var(--ck-teal-terang),var(--ck-teal));color:#fff;
  font-size:clamp(24px,2.6vw,34px);font-weight:800;box-shadow:0 18px 40px -20px rgba(0,73,80,.7);
}
${a} .pd-bab__kepala p{margin-top:8px;font-size:clamp(15px,1.25vw,18px);color:var(--ck-tinta-lembut);max-width:40em}
${a} .pd-fitur{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(26px,4.4vw,72px);align-items:center;
  padding:clamp(26px,3.2vw,44px) 0;scroll-margin-top:calc(var(--ck-nav-kecil) + 64px);
}
${a} .pd-fitur + .pd-fitur{border-top:1px dashed rgba(176,155,119,.4)}
${a} .pd-fitur--balik .pd-fitur__teks{order:2}
${a} .pd-fitur__teks{display:grid;gap:14px;align-content:start}
${a} .pd-fitur__label{
  justify-self:start;display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;
  background:var(--pd-teal-pucat);color:var(--ck-teal-judul);font-size:12.5px;font-weight:800;
}
${a} .pd-fitur__label svg{width:15px;height:15px}
${a} .pd-fitur__teks > p{font-size:clamp(15px,1.2vw,17px);color:var(--ck-tinta)}
${a} .pd-poin{display:grid;gap:10px;margin:2px 0 0;padding:0;list-style:none}
${a} .pd-poin li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;font-size:15px;line-height:1.55;color:var(--ck-tinta)}
${a} .pd-poin li svg{width:22px;height:22px;margin-top:1px;color:var(--ck-teal-terang)}
${a} .pd-poin b{color:var(--ck-teal-judul)}
${a} .pd-contoh{
  display:grid;gap:4px;padding:14px 16px;border-radius:14px;border-left:4px solid var(--ck-emas);
  background:rgba(176,155,119,.1);font-size:14.5px;line-height:1.55;color:var(--ck-tinta);
}
${a} .pd-contoh b{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8a744d}
${a} .pd-fitur__pratinjau{position:relative;display:grid;justify-items:center}
${a} .pd-keterangan{margin-top:12px;font-size:12px;color:var(--ck-tinta-lembut);text-align:center}

/* --- Sehari bersama Carlynk --------------------------------------------- */
${a} .pd-sehari{padding:clamp(56px,6.4vw,96px) 0;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950);color:#fff}
${a} .pd-sehari .pd-kepala h2{color:#fff}
${a} .pd-sehari .pd-kepala p{color:#d7f0f1}
${a} .pd-sehari__alur{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:0;padding:0;list-style:none;counter-reset:jam}
${a} .pd-sehari__alur li{
  position:relative;display:grid;gap:10px;align-content:start;padding:22px 20px;border-radius:18px;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);
}
${a} .pd-sehari__jam{font-size:13px;font-weight:800;letter-spacing:.08em;color:#e7d1a9}
${a} .pd-sehari__alur h3{color:#fff;font-size:18px}
${a} .pd-sehari__alur p{font-size:14.5px;color:#d7f0f1}

/* --- Cara lama vs Carlynk ------------------------------------------------ */
${a} .pd-banding{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${a} .pd-banding__tabel{display:grid;gap:10px;max-width:980px;margin:0 auto}
${a} .pd-banding__baris{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr) minmax(0,1fr);gap:10px}
${a} .pd-banding__baris > *{padding:15px 18px;border-radius:14px;font-size:14.5px;line-height:1.5}
${a} .pd-banding__topik{font-weight:800;color:var(--ck-teal-judul);background:#fff;border:1px solid var(--pd-garis)}
${a} .pd-banding__lama{background:#f6efe9;color:#6d5a48}
${a} .pd-banding__baru{background:#e3f4ef;color:#0b4d45;font-weight:600}
${a} .pd-banding__kepala > *{padding:6px 18px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;background:none;border:0;color:var(--ck-tinta-lembut)}
${a} .pd-banding__kepala .pd-banding__baru{color:var(--ck-teal-terang)}

/* --- Cara mulai ---------------------------------------------------------- */
${a} .pd-mulai{padding:clamp(56px,6.4vw,96px) 0;background:linear-gradient(180deg,var(--ck-langit-2),var(--ck-langit-1))}
${a} .pd-mulai__langkah{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin:0;padding:0;list-style:none;counter-reset:langkah}
${a} .pd-mulai__langkah li{
  counter-increment:langkah;position:relative;display:grid;gap:8px;align-content:start;
  padding:46px 18px 20px;border-radius:18px;background:#fff;border:1px solid var(--pd-garis);
}
${a} .pd-mulai__langkah li::before{
  content:counter(langkah);position:absolute;top:-18px;left:18px;display:grid;place-items:center;
  width:42px;height:42px;border-radius:50%;background:var(--ck-emas-tombol);color:#fff;font-weight:800;font-size:17px;
  box-shadow:0 10px 22px -10px rgba(176,155,119,.9);
}
${a} .pd-mulai__langkah b{font-size:16px;color:var(--ck-teal-judul)}
${a} .pd-mulai__langkah span{font-size:14px;line-height:1.55;color:var(--ck-tinta-lembut)}
${a} .pd-mulai__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:34px}

/* --- Tanya jawab --------------------------------------------------------- */
${a} .pd-tanya{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${a} .pd-tanya__daftar{display:grid;gap:10px;max-width:860px;margin:0 auto}
${a} .pd-tanya details{border-radius:16px;background:#fff;border:1px solid var(--pd-garis);overflow:hidden}
${a} .pd-tanya summary{
  display:flex;align-items:center;justify-content:space-between;gap:16px;cursor:pointer;list-style:none;
  padding:18px 22px;font-weight:700;font-size:16px;color:var(--ck-teal-judul);
}
${a} .pd-tanya summary::-webkit-details-marker{display:none}
${a} .pd-tanya summary::after{content:"+";flex:none;font-size:22px;line-height:1;color:var(--ck-emas);transition:transform .2s ease}
${a} .pd-tanya details[open] summary::after{transform:rotate(45deg)}
${a} .pd-tanya details p{padding:0 22px 20px;font-size:15px;color:var(--ck-tinta)}

/* --- Penutup ------------------------------------------------------------- */
${a} .pd-penutup{padding:clamp(56px,6.4vw,96px) 0;background:var(--ck-langit-1)}
${a} .pd-penutup__kotak{
  position:relative;overflow:hidden;display:grid;gap:18px;justify-items:center;text-align:center;
  padding:clamp(34px,5vw,64px) clamp(22px,4vw,56px);border-radius:28px;
  background:linear-gradient(140deg,#00545d,#003a40);color:#fff;box-shadow:var(--pd-bayang);
}
${a} .pd-penutup__kotak h2{color:#fff;max-width:16em}
${a} .pd-penutup__kotak p{max-width:36em;color:#d7f0f1;font-size:clamp(15px,1.2vw,17.5px)}
${a} .pd-penutup__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:6px}

/* --- Responsif ------------------------------------------------------------ */
@media (max-width:1024px){
  ${a} .pd-hero__kisi{grid-template-columns:1fr}
  ${a} .pd-hero__visual{min-height:420px;max-width:620px;width:100%;margin:0 auto}
  ${a} .pd-ringkas__kisi{grid-template-columns:repeat(3,minmax(0,1fr))}
  ${a} .pd-fitur,${a} .pd-fitur--balik{grid-template-columns:1fr}
  ${a} .pd-fitur--balik .pd-fitur__teks{order:0}
  ${a} .pd-sehari__alur{grid-template-columns:repeat(2,minmax(0,1fr))}
  ${a} .pd-mulai__langkah{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:34px}
}
@media (max-width:680px){
  ${a} .pd-hero__visual{min-height:340px}
  ${a} .pd-hero__visual .pv-jendela{width:100%}
  ${a} .pd-hero__visual .pv-ponsel{width:220px;max-width:none;bottom:-30px;transform:scale(.62);transform-origin:left bottom}
  ${a} .pd-melayang--2{display:none}
  ${a} .pd-melayang--1{right:0;bottom:-14px}
  ${a} .pd-ringkas__kisi{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  ${a} .pd-ubin{padding:14px}
  ${a} .pd-ubin > span:last-child{font-size:12.5px}
  ${a} .pd-bab__kepala{grid-template-columns:1fr;gap:12px}
  ${a} .pd-sehari__alur{grid-template-columns:1fr}
  ${a} .pd-banding__baris{grid-template-columns:1fr;gap:6px;padding-bottom:10px}
  ${a} .pd-banding__kepala{display:none}
  ${a} .pd-banding__lama::before{content:"Cara lama: ";font-weight:800}
  ${a} .pd-banding__baru::before{content:"Dengan Carlynk: ";font-weight:800}
  ${a} .pd-mulai__langkah{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){
  ${a} .pd-melayang{animation:none}
}
`;function I(){if(document.getElementById(H)){f();return}let e=document.createElement("style");e.id=H,e.textContent=V,document.head.append(e),f()}var K="Fitur Lengkap Carlynk \u2014 Aplikasi Showroom Mobil";function fa(){let e=null,p=null,t=null,n=null,s="",m={};return b({mount(){e=document.createElement("div"),e.id="carlynk_landing_root",e.className="relative w-full ck-produk";let r={...k($(),h()),fitur:"#semua-fitur"};e.innerHTML=E({rute:r}),C(),I(),M(m),s=document.title,document.title=K;let d=e;return B(d,r,()=>e===d),e},bindEvents(){if(!e||p)return;p=A(e),t=X(e);let r=e;n??(n=L({onActiveChange:d=>v(r,d)}))},unmount(){p?.(),p=null,t?.(),t=null,n?.(),n=null},dispose(){p?.(),p=null,t?.(),t=null,n?.(),n=null,P(),R(m,e),document.title===K&&(document.title=s),e=null}})}function X(e){let p=new Map(Array.from(e.querySelectorAll("[data-lompat]")).map(r=>[r.dataset.lompat,r])),t=Array.from(e.querySelectorAll("[data-bab]"));if(!p.size||!t.length||typeof IntersectionObserver!="function")return()=>{};let n="",s=r=>{if(r===n)return;n=r,p.forEach((g,N)=>g.setAttribute("aria-current",N===r?"true":"false"));let d=p.get(r),c=d?.parentElement;d&&c&&c.scrollWidth>c.clientWidth&&c.scrollTo({left:d.offsetLeft-(c.clientWidth-d.offsetWidth)/2,behavior:"smooth"})},m=new IntersectionObserver(r=>{let d=r.filter(c=>c.isIntersecting).sort((c,g)=>c.boundingClientRect.top-g.boundingClientRect.top);d[0]&&s(d[0].target.dataset.bab)},{rootMargin:"-45% 0px -50% 0px"});return t.forEach(r=>m.observe(r)),()=>m.disconnect()}export{fa as CarlynkProdukPage};
