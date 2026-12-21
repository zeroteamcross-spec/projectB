import{c as x}from"./chunk-HYB5SDHA.js";import{A as _,C as k,D as m,b as d,r as p,t as h,w as f,x as u}from"./chunk-OL7DH2YJ.js";import{a as c}from"./chunk-UEGNDU4E.js";var b="carlynk_landing_font",$="carlynk_landing_font_preconnect",P="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap",z=["https://fonts.googleapis.com","https://fonts.gstatic.com"],v='"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,sans-serif';function t(r){return String(r??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function H(){if(document.getElementById($)||z.forEach((r,n)=>{let a=document.createElement("link");n===0&&(a.id=$),a.rel="preconnect",a.href=r,a.crossOrigin="anonymous",document.head.append(a)}),!document.getElementById(b)){let r=document.createElement("link");r.id=b,r.rel="stylesheet",r.href=P,document.head.append(r)}}function T(r,{mandiri:n=!1}={}){let a=r;return`${n?`
${a}{color:#16211f;font-family:${v};-webkit-font-smoothing:antialiased}
${a},${a} *{box-sizing:border-box}
${a} a{text-decoration:none;color:inherit}
${a} h3{margin:0;font-weight:700;letter-spacing:-.02em;line-height:1.25}
${a} p{margin:0;line-height:1.62}
`:""}
${a} .ck-harga__kartu{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;padding:26px;border:1px solid #93babb;border-radius:24px;background:#f8fcfb;color:#123f43;box-shadow:0 18px 36px rgba(0,27,31,.16)}
${a} .ck-harga__kartu--utama{border:3px solid #dbbb81;padding:24px;box-shadow:0 20px 42px rgba(0,25,28,.28)}
${a} .ck-harga__rekomendasi{align-self:flex-start;padding:5px 10px;border-radius:99px;background:#c1a372;color:#092d32;font-size:11px;font-weight:800}
${a} .ck-harga__tanda{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
${a} .ck-harga__badge{padding:5px 10px;border-radius:99px;background:#d6ecea;color:#0a4d52;font-size:11px;font-weight:800}
${a} .ck-harga__keterangan{font-size:13px;line-height:1.5;color:#3f5a5b}
${a} .ck-harga__badge-durasi{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:99px;background:#fbe9d6;color:#8a4210;font-size:10px;font-weight:800;vertical-align:1px}
${a} .ck-harga__kartu h3{margin-top:4px;font-size:20px;color:#003f46}
${a} .ck-harga__nominal{font-size:clamp(24px,2.4vw,32px);font-weight:800;color:#006069;overflow-wrap:anywhere}
${a} .ck-harga__periode{font-size:12px;font-weight:700;color:#5b6d6d}
${a} .ck-harga__asli{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#5b6d6d}
${a} .ck-harga__asli s{text-decoration-thickness:1.5px}
${a} .ck-harga__hemat{padding:3px 9px;border-radius:99px;background:#e2f1ec;color:#076457;font-size:11px;font-weight:800}
${a} .ck-harga__promo{font-size:12px;font-weight:700;line-height:1.5;color:#076457}
${a} .ck-harga__durasi{margin-top:4px;padding:8px 11px;border-radius:12px;background:#e8f3f1;font-size:12px;font-weight:600;line-height:1.6;color:#174f53}
${a} .ck-harga__durasi strong{font-weight:800;color:#003f46}
${a} .ck-harga__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
${a} .ck-harga__kartu ul{display:grid;gap:10px;margin:14px 0 24px;padding:0;list-style:none;font-size:13px;line-height:1.5}
${a} .ck-harga__kartu li{display:flex;gap:9px;align-items:flex-start}
${a} .ck-harga__kartu li::before{content:"\u2713";font-weight:800;color:#087466}
${a} .ck-harga__kosong{margin:15px 0 25px;font-size:13px;color:#5b6d6d}
${a} .ck-harga__pilih{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:auto;padding:9px 16px;border-radius:12px;background:#00545d;color:#fff!important;font-size:13px;font-weight:800;text-align:center;transition:background .2s ease,transform .2s ease}
${a} .ck-harga__pilih:hover{background:#00747a;transform:translateY(-2px)}
`}function D(r,n,{loading:a=!1,error:i=!1}={}){return a?'<p class="ck-harga__belum" role="status">Memuat harga paket terbaru...</p>':i?'<p class="ck-harga__belum" role="status">Harga paket belum dapat dimuat. Silakan muat ulang halaman.</p>':r.length?r.map(e=>{let g=!!e.is_recommended,w=x(n.daftar,e),o=h(e),s=f(e,o),l=[g?`<span class="ck-harga__rekomendasi">${t(d(e,"Paling diminati"))}</span>`:"",e.badge?`<span class="ck-harga__badge">${t(e.badge)}</span>`:""].filter(Boolean).join("");return`<article class="ck-harga__kartu${g?" ck-harga__kartu--utama":""}">
          ${l?`<div class="ck-harga__tanda">${l}</div>`:""}
          <h3>${t(e.name)}</h3>
          ${e.description?`<p class="ck-harga__keterangan">${t(e.description)}</p>`:""}
          ${O(s,o?.badge)}
          <p class="ck-harga__nominal">${t(c(s.price))}</p>
          <p class="ck-harga__periode">${t(s.billing_period||"per bulan")}${o.badge?` <span class="ck-harga__badge-durasi">${t(o.badge)}</span>`:""}</p>
          ${N(s)}
          ${S(e,o)}
          ${Array.isArray(e.features)&&e.features.length?`<ul>${e.features.map(y=>`<li>${t(y)}</li>`).join("")}</ul>`:'<p class="ck-harga__kosong">Fitur paket dapat dilihat saat pendaftaran.</p>'}
          <a class="ck-harga__pilih" href="${w}" aria-label="Pilih Paket ${t(e.name)}">Pilih Paket</a>
        </article>`}).join(""):'<p class="ck-harga__belum">Paket aktif sedang disiapkan. Hubungi tim Carlynk untuk informasi harga terbaru.</p>'}function O(r,n=""){let a=_(r);if(!a.hasDiscount)return"";let i=a.discountPercent>=1&&!m(n)?`<span class="ck-harga__hemat">Hemat ${a.discountPercent}%</span>`:"";return`<p class="ck-harga__asli"><span class="ck-harga__sr">Harga asli</span><s>${t(c(a.originalPrice))}</s>${i}</p>`}function S(r,n=p(r)[0]){let a=p(r).filter(e=>e.months!==n?.months);return a.length?`<p class="ck-harga__durasi">Tersedia juga: ${a.map(e=>`<span><strong>${t(u(e))}</strong> ${t(c(e.price))}${e.badge?` <span class="ck-harga__badge-durasi">${t(e.badge)}</span>`:""}</span>`).join('<span aria-hidden="true"> \xB7 </span>')}</p>`:""}function N(r){let n=k(r);return n?`<p class="ck-harga__promo">${t(n)}</p>`:""}export{t as a,H as b,T as c,D as d};
