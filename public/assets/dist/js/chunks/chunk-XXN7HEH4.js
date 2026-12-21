var g="#2d6d70",m=[{value:"#2d6d70",label:"Hijau tua"},{value:"#1e5aa8",label:"Biru"},{value:"#0f2a4a",label:"Biru navy"},{value:"#b42318",label:"Merah"},{value:"#7a1f3d",label:"Marun"},{value:"#5b3fa0",label:"Ungu"},{value:"#c2570c",label:"Oranye"},{value:"#1f2937",label:"Hitam"}];function t(e){let a=String(e??"").trim().toLowerCase();return/^#[0-9a-f]{6}$/.test(a)?a:""}function s(e){let a=t(e);if(!a)return"dark";let[r,l,b]=[1,3,5].map(o=>{let d=parseInt(a.slice(o,o+2),16)/255;return d<=.03928?d/12.92:((d+.055)/1.055)**2.4});return .2126*r+.7152*l+.0722*b>.45?"light":"dark"}function i(e){return s(e)==="light"?"#111111":"#ffffff"}function h(e){let a=t(e);return a?`color-mix(in srgb, ${a} 58%, #000000)`:""}function p(e,a="90deg"){let r=t(e);return r?`linear-gradient(${a}, ${r} 0%, color-mix(in srgb, ${r} 82%, #000000) 55%, ${h(r)} 100%)`:""}var n="slr_header_color_style";function f(e){let a=document.documentElement,r=t(e);if(!r){a.hasAttribute("data-slr-header")&&(a.removeAttribute("data-slr-header"),["--slr-header-bg","--slr-header-start","--slr-header-end","--slr-header-fg"].forEach(l=>a.style.removeProperty(l)));return}u(),a.style.setProperty("--slr-header-bg",p(r)),a.style.setProperty("--slr-header-start",r),a.style.setProperty("--slr-header-end",h(r)),a.style.setProperty("--slr-header-fg",i(r)),a.setAttribute("data-slr-header",s(r))}function u(){if(document.getElementById(n))return;let e=document.createElement("style");e.id=n,e.textContent=`
    html[data-slr-header] [data-ds="shell.app.header"] {
      background: var(--slr-header-bg) !important;
      border-bottom-color: transparent !important;
      color: var(--slr-header-fg);
    }
    html[data-slr-header] [data-ds="shell.app.header"] [data-shell-brand] strong {
      color: var(--slr-header-fg);
    }
    /* Bagian atas sidebar menyambung header: warna awal gradasi header, jadi
       tidak ada sambungan yang terlihat di batas keduanya. */
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band {
      border-bottom-color: transparent;
      color: var(--slr-header-fg);
    }
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band::before {
      background: var(--slr-header-start);
    }
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band .pbsb-brand-name,
    html[data-slr-header] [data-ds="shell.app.sidebar"] .pbsb-band .pbsb-brand-tagline {
      color: var(--slr-header-fg);
    }
    /* Logo carlynk berwarna gelap; di atas warna gelap (header dan bagian
       atas sidebar) dibuat putih. Logo yang diunggah showroom selalu tampil
       apa adanya. */
    html[data-slr-header="dark"] [data-ds="shell.app.header"] [data-shell-brand] img:not([data-brand-logo="showroom"]),
    html[data-slr-header="dark"] [data-ds="shell.app.sidebar"] .pbsb-band img:not([data-brand-logo="showroom"]) {
      filter: brightness(0) invert(1);
    }
  `,document.head.append(e)}export{g as a,m as b,t as c,s as d,i as e,p as f,f as g};
