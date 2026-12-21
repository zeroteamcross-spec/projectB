import{a as S,c as A,e as _}from"./chunk-XXN7HEH4.js";import{a as j,b as P}from"./chunk-CYRQEFUQ.js";import{t as y,u as M,v as w}from"./chunk-VXRHN6FI.js";import{b as z,d as C}from"./chunk-GOIFOI7T.js";import{c as m}from"./chunk-XX6NXZGY.js";import{a as N}from"./chunk-I6L4TIV5.js";import{a as l}from"./chunk-S3RRST75.js";var H=/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??"",g=`${H}images/landing/`,$="pbauth_scene_style",v=Object.freeze({width:894,height:745,phone:`${g}hero-ponsel.webp`,cars:Object.freeze([Object.freeze({key:"suv",src:`${g}hero-mobil-suv.webp`,x:251,y:127,width:390,height:194}),Object.freeze({key:"sedan",src:`${g}hero-mobil-sedan.webp`,x:0,y:255,width:456,height:164}),Object.freeze({key:"hatchback",src:`${g}hero-mobil-hatchback.webp`,x:202,y:414,width:399,height:170})])});function G(){R();let t=v,a=(p,d)=>`${+(p/d*100).toFixed(3)}%`,e=document.createElement("div");e.className="pbauth-scene";let r=document.createElement("img");r.className="pbauth-scene-phone",r.alt="",r.width=t.width,r.height=t.height,r.decoding="async",e.append(r);let n=[r];t.cars.forEach(p=>{let d=document.createElement("span");d.className=`pbauth-scene-car pbauth-scene-car--${p.key}`,d.style.setProperty("--pbs-left",a(p.x,t.width)),d.style.setProperty("--pbs-top",a(p.y,t.height)),d.style.setProperty("--pbs-width",a(p.width,t.width)),d.style.setProperty("--pbs-mask",`url("${p.src}")`);let o=document.createElement("img");o.alt="",o.width=p.width,o.height=p.height,o.decoding="async",o.dataset.src=p.src;let b=document.createElement("span");b.className="pbauth-scene-shine",d.append(o,b),e.append(d),n.push(o)}),r.dataset.src=t.phone;let i=!1;return{element:e,attach:()=>{if(i)return;i=!0;let p=n.length,d=o=>{o||e.classList.add("is-error"),p-=1,p===0&&!e.classList.contains("is-error")&&e.classList.add("is-ready")};n.forEach(o=>{o.addEventListener("load",()=>d(!0),{once:!0}),o.addEventListener("error",()=>d(!1),{once:!0}),o.src=o.dataset.src})}}}function R(){if(document.getElementById($))return;let t=document.createElement("style");t.id=$,t.textContent=`
    .pbauth-scene { position: relative; aspect-ratio: ${v.width} / ${v.height}; opacity: 0; transform: translateY(18px); pointer-events: none; }
    .pbauth-scene.is-ready { opacity: 1; transform: none; }
    .pbauth-scene.is-error { display: none; }
    .pbauth-scene-phone { display: block; width: 100%; height: auto; filter: drop-shadow(0 30px 60px rgba(0, 20, 24, 0.34)); }
    .pbauth-scene-car { position: absolute; left: var(--pbs-left); top: var(--pbs-top); width: var(--pbs-width); will-change: transform; }
    .pbauth-scene-car img { display: block; width: 100%; height: auto; filter: drop-shadow(0 16px 20px rgba(0, 20, 24, 0.3)); }
    .pbauth-scene-shine {
      position: absolute; inset: 0; overflow: hidden; pointer-events: none;
      -webkit-mask: var(--pbs-mask) center / 100% 100% no-repeat; mask: var(--pbs-mask) center / 100% 100% no-repeat;
    }
    .pbauth-scene-shine::before {
      content: ""; position: absolute; top: -10%; bottom: -10%; left: 0; width: 42%; transform: translateX(-110%);
      background: linear-gradient(100deg, rgba(255, 255, 255, 0) 22%, rgba(255, 255, 255, 0.42) 50%, rgba(255, 255, 255, 0) 78%);
    }
    .pbauth-scene-car--suv { --pbs-dx: -1.2%; --pbs-dy: -6%; --pbs-turn: -1deg; --pbs-rise: 6s; --pbs-tilt: 7.4s; --pbs-delay: -0.6s; --pbs-shine-delay: 1.4s; }
    .pbauth-scene-car--sedan { --pbs-dx: 1%; --pbs-dy: -6%; --pbs-turn: 0.9deg; --pbs-rise: 7s; --pbs-tilt: 8.2s; --pbs-delay: -3.1s; --pbs-shine-delay: 4.4s; }
    .pbauth-scene-car--hatchback { --pbs-dx: -1.4%; --pbs-dy: -8%; --pbs-turn: -1.2deg; --pbs-rise: 5.4s; --pbs-tilt: 6.6s; --pbs-delay: -1.8s; --pbs-shine-delay: 7.4s; }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth-scene { transition: opacity 0.9s cubic-bezier(0.22, 0.9, 0.28, 1), transform 0.9s cubic-bezier(0.22, 0.9, 0.28, 1); }
      .pbauth-scene.is-ready .pbauth-scene-car {
        animation: pbauth-car-rise var(--pbs-rise) ease-in-out var(--pbs-delay) infinite, pbauth-car-tilt var(--pbs-tilt) ease-in-out var(--pbs-delay) infinite;
      }
      .pbauth-scene.is-ready .pbauth-scene-shine::before {
        animation: pbauth-car-shine 9s cubic-bezier(0.45, 0, 0.25, 1) var(--pbs-shine-delay) infinite;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pbauth-scene { transform: none; }
    }
    @keyframes pbauth-car-rise { 0%, 100% { translate: 0 0; } 50% { translate: var(--pbs-dx) var(--pbs-dy); } }
    @keyframes pbauth-car-tilt { 0%, 100% { rotate: 0deg; } 50% { rotate: var(--pbs-turn); } }
    @keyframes pbauth-car-shine { 0% { transform: translateX(-110%); } 13%, 100% { transform: translateX(250%); } }
  `,document.head.append(t)}var O="pbauth_style";function dt({id:t="",brand:a=null,back:e=null,content:r=[],enter:n=!1}={}){J();let i=q(a),s=document.createElement("div");return t&&(s.id=t),s.className=n?"pbauth is-enter":"pbauth",s.dataset.brand=i.kind,i.kind!=="app"&&(s.style.setProperty("--pbauth-c",i.color),s.style.setProperty("--pbauth-on-c",i.fg)),s.append(I(i),Z(i,e,r)),s}function ht({id:t="",title:a,subtitle:e="",hidden:r=!1}){let n=document.createElement("header");n.className=r?"pbauth-head is-hidden":"pbauth-head";let i=h("h1","pbauth-title",a);return t&&(i.id=t),n.append(i),e&&n.append(h("p","pbauth-sub",e)),n}function ut({id:t,name:a,label:e,type:r="text",icon:n="user",placeholder:i="",value:s="",error:p="",autocomplete:d=""}){let o=document.createElement("div");o.className="pbauth-field";let b=h("label","pbauth-label",e);b.htmlFor=t;let c=document.createElement("div");c.className="pbauth-input";let u=document.createElement("input");u.id=t,u.name=a,u.type=r,u.required=!0,u.placeholder=i,u.value=s,d&&(u.autocomplete=d),r==="email"&&(u.inputMode="email",u.spellcheck=!1);let L=m(n,{className:"pbauth-input-icon"});if(L.setAttribute("aria-hidden","true"),c.append(L,u),r==="password"&&(c.classList.add("has-toggle"),c.append(W(u))),o.append(b,c),p){let f=h("p","pbauth-field-error",p);f.id=`${t}_error`,u.setAttribute("aria-invalid","true"),u.setAttribute("aria-describedby",f.id),o.append(f)}return o}function lt({id:t,label:a,busy:e=!1,type:r="submit",onClick:n=null}){let i=document.createElement("button");if(i.type=r,t&&(i.id=t),i.className="pbauth-submit",i.disabled=e,e&&i.setAttribute("aria-busy","true"),i.append(h("span","",a)),!e){let s=m("arrowRight",{className:"pbauth-submit-arrow"});s.setAttribute("aria-hidden","true"),i.append(s)}return n&&i.addEventListener("click",n),i}function bt({id:t="",label:a,onClick:e,leading:r=null}){let n=document.createElement("button");return n.type="button",t&&(n.id=t),n.className="pbauth-alt",r&&n.append(r),n.append(h("span","",a)),n.addEventListener("click",e),n}function ct(t="atau"){let a=h("p","pbauth-or",t);return a.setAttribute("role","separator"),a}function mt(t,a="info",e=""){let r=h("p",`pbauth-msg is-${a==="error"?"error":"info"}`,t);return e&&(r.id=e),a==="error"&&r.setAttribute("role","alert"),r}function q(t){let a=N(l.uploadedLogoUrl);if(!t)return{kind:"app",logo:a,name:l.appName,tagline:l.appTagline};let e=A(t.headerColor)||S;return{kind:t.loading?"loading":"showroom",color:e,fg:_(e),logo:t.loading?"":String(t.logoUrl??"").trim(),name:t.loading?"":String(t.name??"").trim(),tagline:""}}function I(t){let a=document.createElement("div");a.className="pbauth-art",a.setAttribute("aria-hidden","true"),a.innerHTML=Q;let e=Y()?V():null,r=e?null:U();e?(a.classList.add("has-photo"),a.prepend(e)):r&&(a.classList.add("has-video"),a.append(r,h("div","pbauth-art-shade","")));let n=document.createElement("div");if(n.className="pbauth-art-brand",t.logo){let i=document.createElement("img");i.src=t.logo,i.alt="",i.className="pbauth-art-logo",n.append(i)}else t.name&&n.append(h("p","pbauth-art-name",t.name));return t.tagline&&n.append(h("p","pbauth-art-tagline",t.tagline)),a.append(n),a}function Y(){return new URLSearchParams(window.location.search).get("r")!=="1"}var k=null;function V(){return k??(k=B()),k}function B(){let{src:t,srcset:a}=P(),e=document.createElement("div");e.className="pbauth-art-stage";let r=document.createElement("img");r.className="pbauth-art-photo",r.alt="",r.decoding="async",r.setAttribute("fetchpriority","high"),r.addEventListener("load",()=>e.classList.add("is-ready"),{once:!0}),r.addEventListener("error",()=>e.classList.add("is-error"),{once:!0});let n=G();return e.append(r,n.element),T(()=>{r.sizes="calc(100vw - 32rem)",r.srcset=a,r.src=t,n.attach()}),e}var x=null,E="(min-width: 1024px)";function T(t){if(typeof window.matchMedia!="function"||y(E)){t();return}let a=M(E,()=>{y(E)&&(a(),t())})}function U(){if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return null;x??(x=F());let t=x;return window.requestAnimationFrame(()=>{t.isConnected&&t.classList.contains("is-ready")&&t.play?.().catch(()=>{})}),t}function F(){let{src:t,poster:a}=j(),e=document.createElement("video");e.className="pbauth-art-video",e.muted=!0,e.defaultMuted=!0,e.loop=!0,e.autoplay=!0,e.playsInline=!0,e.preload="none",e.tabIndex=-1,e.setAttribute("muted",""),e.setAttribute("playsinline",""),e.setAttribute("aria-hidden","true");let r=()=>{e.classList.add("is-ready"),e.isConnected&&e.play?.().catch(()=>{})};return e.addEventListener("loadeddata",r),e.addEventListener("canplay",r),e.addEventListener("error",()=>e.classList.add("is-error")),T(()=>{e.poster=a,e.src=t,e.load()}),e}function Z(t,a,e){let r=document.createElement("div");r.className="pbauth-panel";let n=document.createElement("div");if(n.className="pbauth-inner",a?.onClick){let i=document.createElement("button");i.type="button",i.className="pbauth-back",a.id&&(i.id=a.id);let s=m("arrowLeft",{className:"pbauth-back-icon"});s.setAttribute("aria-hidden","true"),i.append(s,h("span","",a.label||"Kembali")),i.addEventListener("click",()=>a.onClick()),n.append(i)}return n.append(K(t),...e.filter(Boolean),X()),r.append(n),r}function K(t){let a=document.createElement("div");if(t.kind==="loading")return a.className="pbauth-logo is-placeholder",a;if(a.className=t.kind==="app"?"pbauth-logo":"pbauth-logo is-chip",t.logo){let e=document.createElement("img");e.src=t.logo,e.alt=t.kind==="app"?t.name:"Logo showroom",t.kind!=="app"&&(e.dataset.brandLogo="showroom"),e.addEventListener("error",()=>{e.replaceWith(h("span","pbauth-logo-name",t.name||l.appName))},{once:!0}),a.append(e)}else a.append(h("span","pbauth-logo-name",t.name||l.appName));return a}function X(){let t=document.createElement("footer");return t.className="pbauth-foot",t.append(D("/kebijakan-privasi","Kebijakan Privasi"),D("/syarat-ketentuan","Syarat & Ketentuan")),t}function D(t,a){let e=document.createElement("a"),r=z("default");return e.href=r&&r!==C()?`${window.location.protocol}//${r}${t}`:t,e.textContent=a,e}function W(t){let a=document.createElement("button");a.type="button",a.className="pbauth-eye";let e=()=>{let r=t.type==="text";a.setAttribute("aria-label",r?"Sembunyikan password":"Tampilkan password"),a.setAttribute("aria-pressed",r?"true":"false"),a.replaceChildren(m(r?"eyeSlash":"eye"))};return a.addEventListener("click",()=>{t.type=t.type==="password"?"text":"password",e(),t.focus()}),e(),a}function h(t,a,e){let r=document.createElement(t);return a&&(r.className=a),r.textContent=e??"",r}var Q=`
<svg class="pbauth-art-bg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs>
    <linearGradient id="pbauth_base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style="stop-color: var(--pbauth-b1)" />
      <stop offset="0.55" style="stop-color: var(--pbauth-b2)" />
      <stop offset="1" style="stop-color: var(--pbauth-b3)" />
    </linearGradient>
    <radialGradient id="pbauth_glow" cx="0.46" cy="0.5" r="0.46">
      <stop offset="0" style="stop-color: var(--pbauth-glow); stop-opacity: 0.6" />
      <stop offset="1" style="stop-color: var(--pbauth-glow); stop-opacity: 0" />
    </radialGradient>
    <linearGradient id="pbauth_ribbon_a" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" style="stop-color: var(--pbauth-r3)" />
      <stop offset="0.45" style="stop-color: var(--pbauth-r2)" />
      <stop offset="1" style="stop-color: var(--pbauth-r1)" />
    </linearGradient>
    <linearGradient id="pbauth_ribbon_b" x1="1" y1="1" x2="0" y2="0.4">
      <stop offset="0" style="stop-color: var(--pbauth-r3)" />
      <stop offset="0.5" style="stop-color: var(--pbauth-r2)" />
      <stop offset="1" style="stop-color: var(--pbauth-r1)" />
    </linearGradient>
    <pattern id="pbauth_dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill="#ffffff" fill-opacity="0.09" />
    </pattern>
    <filter id="pbauth_shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000000" flood-opacity="0.32" />
    </filter>
  </defs>
  <rect width="1000" height="1000" fill="url(#pbauth_base)" />
  <rect width="1000" height="1000" fill="url(#pbauth_dots)" />
  <rect width="1000" height="1000" fill="url(#pbauth_glow)" />

  <g class="pbauth-road">
    <path d="M-80 842 C 170 760 340 912 570 828 S 900 650 1090 712" fill="none" style="stroke: var(--pbauth-road)" stroke-opacity="0.42" stroke-width="104" stroke-linecap="round" />
    <path d="M-80 842 C 170 760 340 912 570 828 S 900 650 1090 712" fill="none" style="stroke: var(--pbauth-r1)" stroke-opacity="0.6" stroke-width="4" stroke-dasharray="30 26" stroke-linecap="round" />
  </g>

  <g filter="url(#pbauth_shadow)">
    <path d="M0 0 H620 C 540 62 498 150 414 204 C 312 268 200 246 116 328 C 74 368 40 418 0 462 Z" fill="url(#pbauth_ribbon_a)" />
    <path d="M1000 1000 H470 C 560 950 610 862 694 806 C 798 738 906 770 962 696 C 980 672 992 648 1000 624 Z" fill="url(#pbauth_ribbon_b)" />
  </g>
  <path d="M0 0 H470 C 404 58 366 118 296 160 C 214 208 122 204 42 274 C 26 288 12 302 0 316 Z" style="fill: var(--pbauth-r1)" fill-opacity="0.38" />
  <path d="M1000 1000 H640 C 700 960 734 902 790 864 C 860 816 936 830 976 776 C 988 760 996 744 1000 730 Z" style="fill: var(--pbauth-r1)" fill-opacity="0.32" />
  <path d="M620 0 C 540 62 498 150 414 204 C 312 268 200 246 116 328 C 74 368 40 418 0 462" fill="none" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2" />
  <path d="M470 1000 C 560 950 610 862 694 806 C 798 738 906 770 962 696 C 980 672 992 648 1000 624" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" />
</svg>`;function J(){if(document.getElementById(O))return;let t=document.createElement("style");t.id=O,t.textContent=`
    .pbauth {
      /* Carlynk: hijau tua logo (#006069) dengan pita emas warna aksen merek. */
      --pbauth-accent: #006069;
      --pbauth-on-accent: #ffffff;
      --pbauth-b1: #002f35;
      --pbauth-b2: #005861;
      --pbauth-b3: #003c43;
      --pbauth-glow: #138c95;
      --pbauth-r1: #f7dfb4;
      --pbauth-r2: #eab676;
      --pbauth-r3: #b3803f;
      --pbauth-road: #00161a;
      --pbauth-ink: #11201f;
      --pbauth-muted: #5a6a6b;
      --pbauth-line: #dbe3e4;
      display: grid; min-height: 100vh; min-height: 100dvh; background: #ffffff; color: var(--pbauth-ink);
    }
    /* Showroom asal pembeli: warna header showroom itu, pita putih tembus. */
    .pbauth[data-brand="showroom"], .pbauth[data-brand="loading"] {
      --pbauth-accent: var(--pbauth-c);
      --pbauth-on-accent: var(--pbauth-on-c);
      --pbauth-b1: color-mix(in srgb, var(--pbauth-c) 62%, #000000);
      --pbauth-b2: var(--pbauth-c);
      --pbauth-b3: color-mix(in srgb, var(--pbauth-c) 55%, #000000);
      --pbauth-glow: color-mix(in srgb, var(--pbauth-c) 55%, #ffffff);
      --pbauth-r1: rgba(255, 255, 255, 0.62);
      --pbauth-r2: rgba(255, 255, 255, 0.3);
      --pbauth-r3: rgba(255, 255, 255, 0.12);
      --pbauth-road: #000000;
    }

    .pbauth-art { display: none; }
    .pbauth-art-bg { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
    .pbauth-art-brand { display: grid; justify-items: center; gap: 1.25rem; width: min(72%, 30rem); text-align: center; }
    .pbauth-art-logo { display: block; width: 100%; max-height: 11rem; object-fit: contain; filter: drop-shadow(0 10px 28px rgba(0, 0, 0, 0.28)); }
    /* Logo Carlynk berwarna hijau tua: diputihkan di atas latar gelap.
       Logo showroom sudah dibuat untuk warna headernya, jadi apa adanya. */
    /* Logo showroom yang berlatar penuh (tidak transparan) tidak tampil
       sebagai kotak bersudut tajam. */
    .pbauth[data-brand="showroom"] .pbauth-art-logo { border-radius: 1rem; }
    .pbauth-logo.is-chip img { border-radius: 0.375rem; }
    .pbauth[data-brand="app"] .pbauth-art-logo { filter: brightness(0) invert(1) drop-shadow(0 10px 28px rgba(0, 0, 0, 0.28)); }
    .pbauth-art-name { color: var(--pbauth-on-c, #ffffff); font-size: clamp(2rem, 3.4vw, 3.25rem); line-height: 1.1; font-weight: 800; letter-spacing: -0.02em; overflow-wrap: anywhere; }
    .pbauth-art-tagline { color: #e9d3ad; font-size: 1.125rem; line-height: 1.5; font-weight: 500; letter-spacing: 0.01em; }

    /* Video mobil siluet (artVideo): latar gelap studio menutupi SVG. Di
       atasnya lapisan hitam rata yang menggelapkan seluruh video, ditambah
       bayangan di bagian atas supaya logo terbaca. Belum dipasang atau gagal
       dimuat = video dan lapisannya hilang, SVG tampil lagi. */
    .pbauth-art-video {
      position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%;
      object-fit: cover; object-position: 58% center; background: #04080a;
    }
    .pbauth-art-shade { position: absolute; inset: 0; z-index: -1; pointer-events: none;
      background: linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.42)), linear-gradient(180deg, rgba(0, 10, 12, 0.66) 0%, rgba(0, 10, 12, 0.22) 38%, rgba(0, 0, 0, 0) 58%, rgba(0, 0, 0, 0.32) 100%);
    }
    /* Showroom asal pembeli: bayangan atasnya memakai warna header showroom. */
    .pbauth[data-brand="showroom"] .pbauth-art-shade, .pbauth[data-brand="loading"] .pbauth-art-shade {
      background: linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.42)), linear-gradient(180deg, color-mix(in srgb, var(--pbauth-c) 80%, transparent) 0%, color-mix(in srgb, var(--pbauth-c) 32%, transparent) 38%, rgba(0, 0, 0, 0) 60%, rgba(0, 0, 0, 0.32) 100%);
    }
    .pbauth-art-video:not([src]), .pbauth-art-video.is-error,
    .pbauth-art-video:not([src]) + .pbauth-art-shade, .pbauth-art-video.is-error + .pbauth-art-shade { display: none; }

    /* Poster Carlynk (artPhoto; ?r=1 = video): logo dan tulisan sudah ada di
       gambarnya, jadi milik panel disembunyikan. Latar panel = warna tepi
       tepi atas dan bawah poster dari kiri ke kanan (gelap di kiri, paling
       terang di dua pertiga lebarnya), jadi selama dimuat dan di sisa ruang
       saat poster dikecilkan tidak terlihat sambungan.

       Panggung (.pbauth-art-stage) = kotak poster yang tampil: selebar
       cover (menutupi panel, sisanya terpotong rata di tengah), atau utuh
       selebar panel saat panel lebih tinggi daripada lebarnya, supaya
       tulisannya tidak terpotong di sisi. Adegan ponsel di kanan poster
       yang kosong: kiri 53%, lebar 44%, tengahnya sejajar tengah tulisan.
       Saat cover memotong sisi poster (panel sedikit lebih lebar daripada
       tinggi), adegannya dikecilkan supaya ujung kanannya tetap 3cqw di
       dalam panel: tepi kanan panel di panggung = 50% + 50cqw. */
    .pbauth-art.has-photo { background: linear-gradient(90deg, #00444a 0%, #004c52 25%, #00565c 50%, #00585f 67%, #005258 100%); }
    .pbauth-art.has-photo .pbauth-art-bg, .pbauth-art.has-photo .pbauth-art-brand { display: none; }
    .pbauth-art-stage {
      position: absolute; left: 50%; top: 50%; z-index: -1; width: max(100cqw, 125cqh); aspect-ratio: 4050 / 3240;
      transform: translate(-50%, -50%); opacity: 0;
    }
    .pbauth-art-stage.is-ready { opacity: 1; }
    .pbauth-art-stage.is-error { display: none; }
    .pbauth-art-photo { display: block; width: 100%; height: 100%; }
    .pbauth-art-stage .pbauth-scene { position: absolute; left: 53%; top: 50.5%; width: min(44%, calc(47cqw - 3%)); translate: 0 -50%; }
    .pbauth-art.has-photo .pbauth-art-stage.is-error ~ .pbauth-art-bg { display: block; }
    .pbauth-art.has-photo .pbauth-art-stage.is-error ~ .pbauth-art-brand { display: grid; }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth-art-stage { transition: opacity 0.35s ease; }
    }

    .pbauth-panel {
      display: grid; align-items: center; justify-items: center; min-width: 0;
      padding: max(1.5rem, env(safe-area-inset-top)) 1.25rem max(1.5rem, env(safe-area-inset-bottom));
    }
    .pbauth-inner { display: grid; gap: 1.375rem; width: 100%; max-width: 27.5rem; min-width: 0; }
    .pbauth-back {
      justify-self: start; display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.5rem; margin: -0.5rem 0 -0.25rem -0.5rem;
      padding: 0 0.5rem; border: 0; border-radius: 0.625rem; background: none; color: var(--pbauth-muted);
      font: inherit; font-size: 0.8125rem; font-weight: 500; cursor: pointer;
    }
    .pbauth-back:hover { color: var(--pbauth-ink); background: #f0f4f4; }
    .pbauth-back-icon { font-size: 0.75rem; }

    .pbauth-logo { justify-self: center; display: flex; align-items: center; justify-content: center; min-height: 2.75rem; }
    .pbauth-logo img { display: block; height: 2.75rem; width: auto; max-width: 15rem; object-fit: contain; }
    .pbauth-logo.is-chip { padding: 0.625rem 1rem; border-radius: 0.875rem; background: var(--pbauth-c); color: var(--pbauth-on-c); }
    .pbauth-logo.is-chip img { height: 2.25rem; max-width: 13rem; }
    .pbauth-logo.is-placeholder { width: 10rem; border-radius: 0.875rem; background: #eef2f2; }
    .pbauth-logo-name { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.01em; color: inherit; }
    .pbauth-logo:not(.is-chip) .pbauth-logo-name { color: var(--pbauth-accent); }

    .pbauth-head { display: grid; gap: 0.5rem; text-align: center; }
    .pbauth-head.is-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    .pbauth-title { font-size: 1.75rem; line-height: 1.15; font-weight: 800; letter-spacing: -0.025em; color: var(--pbauth-ink); }
    .pbauth-sub { font-size: 0.9375rem; line-height: 1.55; font-weight: 400; color: var(--pbauth-muted); }

    .pbauth-form { display: grid; gap: 1.125rem; min-width: 0; }
    .pbauth-actions { display: grid; gap: 0.875rem; min-width: 0; }
    .pbauth-field { display: grid; gap: 0.5rem; min-width: 0; }
    .pbauth-label { font-size: 0.875rem; line-height: 1.3; font-weight: 600; color: var(--pbauth-ink); }
    .pbauth-input { position: relative; min-width: 0; }
    .pbauth-input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #8b9a9b; font-size: 0.9375rem; pointer-events: none; }
    .pbauth-input input {
      width: 100%; min-width: 0; min-height: 3.25rem; padding: 0 1rem 0 2.875rem; border: 1px solid var(--pbauth-line); border-radius: 0.75rem;
      background: #ffffff; color: var(--pbauth-ink); font: inherit; font-size: 0.9375rem; font-weight: 500; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .pbauth-input.has-toggle input { padding-right: 3.25rem; }
    .pbauth-input.no-icon input { padding-left: 1rem; }
    .pbauth-input input:read-only { background: #f4f7f7; color: var(--pbauth-muted); }
    .pbauth-input input::placeholder { color: #98a5a6; font-weight: 400; }
    .pbauth-input input:hover { border-color: #c5d0d1; }
    .pbauth-input input:focus { border-color: var(--pbauth-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent) 15%, transparent); }
    .pbauth-input input[aria-invalid="true"] { border-color: #c93b3b; }
    .pbauth-input input[aria-invalid="true"]:focus { box-shadow: 0 0 0 4px rgba(201, 59, 59, 0.14); }
    .pbauth-eye {
      position: absolute; right: 0.375rem; top: 50%; transform: translateY(-50%); display: grid; place-items: center;
      width: 2.5rem; height: 2.5rem; border: 0; border-radius: 0.625rem; background: none; color: #667677; cursor: pointer;
    }
    .pbauth-eye:hover { background: #f0f4f4; color: var(--pbauth-ink); }
    .pbauth-field-error { font-size: 0.8125rem; line-height: 1.4; font-weight: 500; color: #b42318; }

    .pbauth-submit, .pbauth-alt {
      position: relative; display: flex; align-items: center; justify-content: center; gap: 0.75rem; width: 100%; min-height: 3.25rem;
      padding: 0 3rem; border-radius: 0.75rem; font: inherit; font-size: 0.9375rem; font-weight: 700; cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }
    .pbauth-submit {
      margin-top: 0.25rem; border: 0; background: var(--pbauth-accent); color: var(--pbauth-on-accent);
      box-shadow: 0 12px 24px -14px color-mix(in srgb, var(--pbauth-accent) 80%, #000000);
    }
    .pbauth-submit:hover { background: color-mix(in srgb, var(--pbauth-accent) 86%, #000000); }
    .pbauth-submit:active { transform: translateY(1px); }
    .pbauth-submit:disabled { cursor: wait; opacity: 0.78; }
    .pbauth-submit-arrow { position: absolute; right: 1.25rem; top: 50%; transform: translateY(-50%); font-size: 0.875rem; }
    .pbauth-alt { border: 1px solid var(--pbauth-line); background: #ffffff; color: var(--pbauth-ink); font-weight: 600; }
    .pbauth-alt:hover { border-color: #c5d0d1; background: #f7f9f9; }
    .pbauth-alt:disabled { cursor: wait; opacity: 0.7; }
    /* Login Google = cara masuk utama pembeli: tombol putih yang lebih tegas.
       Tombol kedua di bawahnya (mis. Marketing) dibuat lebih tenang. */
    .pbauth-alt.is-google { border-color: #c9d4d5; font-weight: 700; box-shadow: 0 8px 18px -12px rgba(15, 35, 38, 0.45); }
    .pbauth-alt.is-quiet { border-color: transparent; background: #eef3f3; color: #2a3a3b; }
    .pbauth-alt.is-quiet:hover { border-color: transparent; background: #e4ebeb; }
    .pbauth-submit:focus-visible, .pbauth-alt:focus-visible, .pbauth-eye:focus-visible, .pbauth-back:focus-visible, .pbauth-foot a:focus-visible {
      outline: 2px solid var(--pbauth-accent); outline-offset: 2px;
    }
    .pbauth-google {
      display: grid; place-items: center; width: 1.5rem; height: 1.5rem; font-size: 1.375rem; font-weight: 900; line-height: 1;
      background: conic-gradient(from -45deg, #4285f4 0 25%, #34a853 0 50%, #fbbc05 0 75%, #ea4335 0 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }

    .pbauth-or { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 0.75rem; color: #8b9a9b; font-size: 0.8125rem; }
    .pbauth-or::before, .pbauth-or::after { content: ""; height: 1px; background: var(--pbauth-line); }
    .pbauth-msg { padding: 0.75rem 0.875rem; border-radius: 0.75rem; font-size: 0.8125rem; line-height: 1.5; font-weight: 500; }
    .pbauth-msg.is-error { border: 1px solid #f3c7c3; background: #fdeeec; color: #9a1f14; }
    .pbauth-msg.is-info { border: 1px solid #cfe3e5; background: #ecf5f6; color: #0b4d53; }
    .pbauth-session { display: grid; gap: 0.25rem; padding: 1rem; border: 1px solid var(--pbauth-line); border-radius: 0.875rem; background: #f8fafa; }
    .pbauth-session-eyebrow { font-size: 0.75rem; font-weight: 600; color: var(--pbauth-accent); }
    .pbauth-session-name { font-size: 1rem; font-weight: 700; overflow-wrap: anywhere; }
    .pbauth-session-text { font-size: 0.8125rem; line-height: 1.5; color: var(--pbauth-muted); }

    .pbauth-foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.25rem 1.25rem; padding-top: 0.5rem; font-size: 0.8125rem; }
    .pbauth-foot a { display: inline-flex; align-items: center; min-height: 2rem; color: var(--pbauth-muted); text-decoration: none; }
    .pbauth-foot a:hover { color: var(--pbauth-ink); text-decoration: underline; text-underline-offset: 3px; }

    ${w("(min-width: 640px)",`
      .pbauth-title { font-size: 2rem; }
    `)}
    /* Desktop: latar bergambar mengambil sebagian besar layar (sekitar dua
       pertiga), kartu login kolom ramping di kanan dengan bayangan halus di
       tepinya, seolah diletakkan di atas latar. */
    ${w("(min-width: 1024px)",`
      .pbauth { grid-template-columns: minmax(0, 1fr) clamp(25rem, 32vw, 32rem); background: #f4f7f7; }
      .pbauth-art {
        position: sticky; top: 0; display: grid; place-items: center; height: 100vh; height: 100dvh;
        overflow: hidden; isolation: isolate;
      }
      .pbauth-art-brand { width: min(60%, 34rem); }
      .pbauth-art.has-photo { container: pbauth-art / size; }
      /* Dengan video: logo naik ke bagian atas yang gelap dan sedikit lebih
         kecil, supaya mobilnya terlihat di tengah dan bawah. */
      .pbauth-art.has-video { align-content: start; padding-top: clamp(3rem, 10vh, 6.5rem); }
      .pbauth-art.has-video .pbauth-art-brand { width: min(46%, 26rem); gap: 0.875rem; }
      /* Tulisan dibagi rata per baris, supaya tidak tersisa satu kata
         sendirian di baris kedua yang membuatnya tampak tidak di tengah. */
      .pbauth-art.has-video .pbauth-art-tagline { text-wrap: balance; }
      .pbauth-panel {
        position: relative; z-index: 1; padding: 2.5rem clamp(1.75rem, 3vw, 3rem);
        background: #f4f7f7; box-shadow: -28px 0 56px -36px rgba(0, 20, 24, 0.55);
      }
      .pbauth-inner { max-width: 23rem; gap: 1.25rem; }
      .pbauth-title { font-size: 1.875rem; }
    `)}
    /* Panel lebih tinggi daripada lebarnya: poster utuh selebar panel di
       tengah, tepi atas dan bawahnya memudar ke warna latar panel supaya
       tidak tampak garis sambungan. */
    @container pbauth-art (max-aspect-ratio: 1 / 1) {
      .pbauth-art-stage { width: 100cqw; }
      .pbauth-art-photo {
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 10%, #000000 90%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000000 10%, #000000 90%, transparent 100%);
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth.is-enter .pbauth-inner { animation: pbauth-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
    }
    @keyframes pbauth-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  `,document.head.append(t)}export{dt as a,ht as b,ut as c,lt as d,bt as e,ct as f,mt as g};
