import{a as Z,b as R,d as y,e as w,f as I,g as _,h as v,n as ee,o as ae,q as re,t as ne,v as te,w as M,x as ie}from"./chunk-KMVJBOWC.js";import{d as J,e as Q,f as se,g as oe}from"./chunk-E3SNOAEB.js";import{a as F}from"./chunk-GCDE4KUU.js";import{d as N}from"./chunk-2HFEGUYZ.js";import{g as k}from"./chunk-XXN7HEH4.js";import{a as X}from"./chunk-JUAJ3KFT.js";import{i as V,o as Y}from"./chunk-Z7XJWIQN.js";import{Y as q}from"./chunk-NOTNFLSS.js";import{c as x}from"./chunk-NO2PYAMW.js";import{a as g}from"./chunk-S3RRST75.js";var Ae=new Set(["buyer","affiliate_admin"]),T=null,C=null;function le(e){return Ae.has(e)}async function ce(){let e=Y.role();if(e==="buyer"){let a=V();a&&N(a);return}if(e==="affiliate_admin"){let a=await Le();a&&N(`/${encodeURIComponent(a)}`)}}async function Le(){if(T)return T;C??(C=F.me().catch(()=>null));let a=(await C)?.showroom?.slug??"";return a&&(T=a),a}var P=new Set(["seller","seller_staff"]),B="runtime.sellerShowroomBrand.logoUrl",O="runtime.sellerShowroomBrand.iconUrl";function D(e){let a=e?.get?.("auth.role","")||"";return P.has(a)?String(e?.get?.(B,"")??""):""}function K(e){let a=e?.get?.("auth.role","")||"";return P.has(a)?String(e?.get?.(O,"")??""):""}function aa(e){let a="",r=null,n="",i="",s="",o=!1,t=()=>{o||(o=!0,queueMicrotask(()=>{o=!1,(e?.get?.(B,"")??"")!==i&&e?.patchState?.(B,i,"seller:showroom-brand-logo"),(e?.get?.(O,"")??"")!==s&&e?.patchState?.(O,s,"seller:showroom-brand-icon")}))},c=()=>{let b=e?.get?.("auth.role","")||"";if(!!!e?.get?.("auth.isAuthenticated",!1)||!P.has(b)){a="",r=null,n="",i="",s="",k(""),t(),e?.get?.(`${R}.scope`,"")&&queueMicrotask(()=>M(e,"",{}));return}let p=e?.get?.("working.sellerShowroom.showroom.data",null);p&&r!==null&&Number(p.id)===r&&(n=String(p.header_color??""),i=E(p.header_logo_url),s=E(p.icon_url));let l=ee(e);if(l!==a){a=l;let u=ie(l)??{labels:{},hidden:[]};queueMicrotask(()=>{a===l&&e?.get?.(`${R}.scope`,"")!==l&&M(e,l,u.labels,u.hidden)}),Z.resolveMine().then(m=>{a===l&&(r=m?.id?Number(m.id):null,n=String(m?.header_color??""),i=E(m?.header_logo_url),s=E(m?.icon_url),k(n),t(),M(e,l,m?.menu_labels??{},m?.hidden_menus??[]))}).catch(()=>{a===l&&(a="")})}k(n),t()},d=e?.subscribe?.(c)??null;return c(),()=>{d?.(),k(""),i="",s="",t()}}function E(e){let a=String(e??"").trim();return a?/^(https?:|data:|blob:)/.test(a)||a.startsWith("/")?a:`/${a}`:""}var de="pbsb_sidebar_style",be=[{tint:"#fdebe4",accent:"#ea6a43",ink:"#ad4e32"},{tint:"#fff1e2",accent:"#e07f24",ink:"#a15b1a"},{tint:"#e2f8fb",accent:"#16a3b6",ink:"#107987"},{tint:"#ddf7e7",accent:"#22a35a",ink:"#1a7c44"},{tint:"#f9e7fc",accent:"#c03bd1",ink:"#a934b8"},{tint:"#ffe8eb",accent:"#e5485f",ink:"#bc3b4e"},{tint:"#e2f0e7",accent:"#2f7a50",ink:"#2d754d"},{tint:"#f7eae7",accent:"#a9503f",ink:"#a64e3e"},{tint:"#fdf1de",accent:"#c58a22",ink:"#8e6318"},{tint:"#edf0fd",accent:"#5463d8",ink:"#515fcf"}];function pe(e=0){return be[Math.abs(Number(e)||0)%be.length]}function fe(){if(typeof document>"u"||document.getElementById(de))return;let e=document.createElement("style");e.id=de,e.textContent=`
    .pbsb {
      --pbsb-ink: #1f2937;
      --pbsb-muted: #64748b;
      --pbsb-line: #e8e3dc;
      --pbsb-focus: var(--pb-brand-primary, #1e81b0);
      /* Garis kanan digambar sebagai latar, bukan border, supaya bagian atas
         (.pbsb-band) bisa menutupinya dan menyambung ke header tanpa sekat. */
      background: linear-gradient(to left, var(--pbsb-line) 0 1px, #ffffff 1px 100%);
      color: var(--pbsb-ink);
      /* Tanpa jarak atas: elemen sticky di wadah yang bisa digulir menempel di
         bawah padding wadahnya, jadi .pbsb-band akan turun sejauh padding itu. */
      padding: 0 12px 24px;
      scrollbar-width: thin;
      scrollbar-color: #d6dce5 transparent;
    }
    .pbsb--drawer {
      background: #ffffff;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
    }
    .pbsb::-webkit-scrollbar { width: 6px; }
    .pbsb::-webkit-scrollbar-thumb { background: #d6dce5; border-radius: 999px; }
    .pbsb::-webkit-scrollbar-track { background: transparent; }

    /* Bagian atas sidebar: setinggi header aplikasi (--pb-app-header-h dari
       appShell), latar dan garis bawahnya sama, jadi keduanya menyatu. Di
       dasbor showroom berwarna, warnanya diatur showroomHeaderColor.js. */
    .pbsb-band {
      position: sticky;
      top: 0;
      z-index: 2;
      isolation: isolate;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: var(--pb-app-header-h, 64px);
      margin: 0 -12px 16px;
      padding: 8px 16px;
      background: #ffffff;
      border-bottom: 1px solid var(--pb-border, #e7dccd);
    }
    .pbsb-band::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      background: var(--pb-shell-app-header, #ffffff);
    }
    .pbsb--rail .pbsb-band { justify-content: center; padding: 8px 0; }

    .pbsb-brand-name {
      margin: 0;
      color: var(--pbsb-ink);
      font-size: 18px;
      font-weight: 600;
      line-height: 24px;
    }
    .pbsb-brand-tagline {
      margin: 0;
      color: var(--pbsb-muted);
      font-size: 11px;
      font-weight: 400;
      line-height: 16px;
    }
    .pbsb-brand-mark {
      display: inline-flex;
      width: 44px;
      height: 44px;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background: #eef2f8;
      color: #334155;
    }

    /* Ikon showroom di rail: gambar persegi apa adanya, tanpa kotak abu.
       Garis tipis supaya ikon berlatar putih tetap terlihat di atas putih;
       di atas warna showroom diganti cincin putih. */
    .pbsb-brand-mark--image { background: transparent; }
    .pbsb-brand-mark-img {
      display: block;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.1);
    }
    html[data-slr-header] .pbsb-band .pbsb-brand-mark-img { box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85); }

    /* Tombol alat (ciutkan sidebar, tutup drawer). Display-nya sengaja tidak
       diatur di sini: kelas Tailwind hidden / md:inline-flex yang mengurusnya. */
    .pbsb-tool {
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--pbsb-line);
      border-radius: 10px;
      background: #ffffff;
      color: #475569;
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      line-height: 18px;
      cursor: pointer;
      transition: background-color .15s, color .15s;
    }
    .pbsb-tool:hover { background: #f6f8fb; color: var(--pbsb-ink); }
    .pbsb-tool:focus-visible { outline: 2px solid var(--pbsb-focus); outline-offset: 2px; }
    .pbsb-tool--round { width: 40px; height: 40px; padding: 0; border-radius: 999px; }

    .pbsb-nav {
      --sb-tint: #eef2f8;
      --sb-accent: #64748b;
      --sb-ink: #1f2a3c;
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    .pbsb-group { display: grid; min-width: 0; }
    /* Kerangka menu selama Master Sidebar dimuat (sidebar.js). */
    .pbsb-pill--placeholder { background: #eef2f8; animation: pbsb-placeholder 1.2s ease-in-out infinite alternate; }
    @keyframes pbsb-placeholder { from { opacity: 0.55; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .pbsb-pill--placeholder { animation: none; } }

    .pbsb-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-width: 0;
      min-height: 42px;
      margin: 0;
      padding: 10px 14px 10px 13px;
      border: 0;
      border-left: 3px solid transparent;
      border-radius: 10px;
      background: var(--sb-tint);
      color: var(--sb-ink);
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      text-align: left;
      text-decoration: none;
      cursor: pointer;
      transition: background-color .15s, border-color .15s;
    }
    .pbsb-pill:hover { background: color-mix(in srgb, var(--sb-tint) 90%, var(--sb-accent)); }
    .pbsb-pill:focus-visible { outline: 2px solid var(--sb-accent); outline-offset: 2px; }
    .pbsb-pill.is-open { border-left-color: var(--sb-accent); }
    .pbsb-pill.has-active { font-weight: 600; }
    .pbsb-pill--link.is-active {
      --sb-accent: var(--pb-brand-primary, #1e81b0);
      background: #e4eaf3;
      border-left-color: var(--sb-accent);
      font-weight: 600;
    }
    .pbsb-pill-label { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .pbsb-pill .pbsb-pill-icon { display: none; }
    .pbsb-chevron {
      flex: none;
      display: inline-flex;
      width: 16px;
      height: 16px;
      align-items: center;
      justify-content: center;
      color: var(--sb-accent);
      font-size: 11px;
      transition: transform .15s;
    }
    .pbsb-pill.is-open .pbsb-chevron { transform: rotate(180deg); }

    .pbsb-children { display: grid; gap: 2px; min-width: 0; padding: 6px 0 4px 10px; }
    .pbsb-children[hidden] { display: none; }
    .pbsb-item {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      min-height: 40px;
      padding: 8px 10px;
      border-radius: 8px;
      color: var(--pbsb-ink);
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      text-decoration: none;
      transition: background-color .15s;
    }
    .pbsb-item:hover { background: color-mix(in srgb, var(--sb-tint) 55%, #ffffff); }
    .pbsb-item:focus-visible { outline: 2px solid var(--sb-accent); outline-offset: 1px; }
    .pbsb-item.is-active { background: var(--sb-tint); color: var(--sb-ink); font-weight: 600; }
    .pbsb-item-label { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .pbsb-icon {
      flex: none;
      display: inline-flex;
      width: 20px;
      height: 20px;
      align-items: center;
      justify-content: center;
      color: var(--sb-accent);
      font-size: 15px;
    }

    /* Rail: sidebar diciutkan, tinggal icon. Judul grup diganti garis warna
       grup, dan menu di dalamnya selalu tampil sebagai icon. */
    .pbsb--rail .pbsb-nav { justify-items: center; gap: 10px; }
    .pbsb--rail .pbsb-group { justify-items: center; gap: 4px; }
    .pbsb--rail .pbsb-group::before {
      content: "";
      width: 24px;
      height: 3px;
      margin-bottom: 4px;
      border-radius: 999px;
      background: var(--sb-accent);
    }
    .pbsb--rail .pbsb-group > .pbsb-pill { display: none; }
    .pbsb--rail .pbsb-children,
    .pbsb--rail .pbsb-children[hidden] { display: grid; justify-items: center; gap: 4px; padding: 0; }
    .pbsb--rail .pbsb-pill,
    .pbsb--rail .pbsb-item {
      width: 44px;
      height: 44px;
      min-height: 44px;
      padding: 0;
      justify-content: center;
      border-left-width: 0;
      position: relative;
    }
    .pbsb--rail .pbsb-pill .pbsb-pill-icon { display: inline-flex; }
    .pbsb--rail .pbsb-pill-label,
    .pbsb--rail .pbsb-item-label,
    .pbsb--rail .pbsb-chevron {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .pbsb--rail .pbsb-pill--link.is-active,
    .pbsb--rail .pbsb-item.is-active { box-shadow: inset 0 0 0 2px var(--sb-accent); }

    @media (prefers-reduced-motion: reduce) {
      .pbsb *, .pbsb *::before { transition: none !important; }
    }
  `,document.head.append(e)}var j=new Map,Ne=[{href:"/buyer",label:"Buyer Home",icon:"dashboard"},{href:"/buyer/transactions",label:"Transaksi",icon:"transaction"},{href:"/profile",label:"Profil Saya",icon:"user"}],xe=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.sliders",href:"/seller/sliders",label:"Slider",icon:"image"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{key:y,href:w,label:"Master Menu",icon:"sitemap"},{key:_,href:v,label:"WA Gateway",icon:"whatsapp"},{key:"seller.affiliates",href:"/seller/affiliates",label:"Marketing",icon:"affiliate"},{key:"seller.affiliate_commissions",href:"/seller/affiliate-commissions",label:"Komisi Marketing",icon:"commission"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"},{key:"seller.customers",href:"/seller/customers",label:"Data Pelanggan",icon:"addressBook"}],Re=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"},{key:"seller.visit_scan",href:"/seller/visit-scan",label:"Scan Visit",icon:"camera"}],Ie=[{href:"/admin",label:"Dashboard Admin",icon:"dashboard"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/admin/approvals",label:"Approval Queue",icon:"transaction"},{href:"/admin/users",label:"User Management",icon:"transaction"},{href:"/admin/cars",label:"Katalog Mobil",icon:"car"},{href:"/admin/transactions",label:"Transactions",icon:"transaction"},{href:"/admin/settlements",label:"Settlements",icon:"commission"},{href:"/admin/mitra",label:"Mitra Carlynk",icon:"users"},{href:"/admin/sliders",label:"Slider",icon:"image"},{href:"#",label:"Master",icon:"sort",children:[{href:"/admin/master-brand",label:"Master Brand",icon:"car"},{href:"/admin/master-sidebar",label:"Master Sidebar",icon:"sitemap"},{href:"/admin/master-bank",label:"Master Bank",icon:"bank"},{href:"/admin/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{href:"/admin/master-location",label:"Master Lokasi",icon:"location"}]},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"}],Te=[{href:"/super-admin",label:"Superadmin Dashboard",icon:"dashboard"},{href:"/super-admin/accounts",label:"Buat Akun",icon:"user"},{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"},{href:"/admin/landing-page",label:"Landing Page",icon:"home"},{href:"/admin/release-versions",label:"Release Version Manager",icon:"download"},{href:"/admin/migrations",label:"Migration Manager",icon:"database"},{href:"#",label:"Level User Switcher (Super)",icon:"user",children:[{href:"/admin",label:"Admin View",icon:"dashboard"},{href:"/buyer",label:"Buyer View",icon:"user"},{href:"/seller",label:"Showroom View",icon:"car"},{href:"/affiliate",label:"Marketing View",icon:"affiliate"}]}],Ce=[{href:"/affiliate",label:"Dashboard Marketing",icon:"affiliate"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/affiliate/activity",label:"Activity Clicks",icon:"transaction"},{href:"/affiliate/ledger",label:"Ledger Komisi",icon:"commission"},{href:"/affiliate/settlements",label:"Payout Settlement",icon:"commission"}];function ha(e=null,a={}){let r=a.mode??"desktop",n=U(e,r);fe();let i=document.createElement("aside");i.className=r==="drawer"?ke():we(n),X(i,"shell.app.sidebar"),i.dataset.sidebarMode=r;let s=document.createElement("div");s.className="pbsb-band";let o=document.createElement("div");o.className=ge(n),o.dataset.shellBrand="1";let t=document.createElement("div");t.className=A(r==="drawer"?!1:n),t.textContent=g.appName;let c=document.createElement("p");c.className=L(r==="drawer"?!1:n),c.textContent=g.appTagline;let d=document.createElement("span");if(me(d,[t,c],r==="drawer"?"hidden":ye(n),n,D(e),K(e)),o.append(d,t,c),s.append(o),ue(o,G(e)),r==="drawer"){let l=document.createElement("button");l.type="button",l.className="pbsb-tool pbsb-tool--round inline-flex shrink-0",l.setAttribute("aria-label","Tutup sidebar"),l.title="Tutup sidebar",l.append(x("circleXmark",{className:"block h-4 w-4 leading-none"})),l.addEventListener("click",()=>a.onClose?.()),s.append(l)}let b=document.createElement("nav");b.className="pbsb-nav",b.setAttribute("aria-label","Menu utama"),H(b,e,{...a,store:e});let f=()=>{let l=U(e,r);i.className=r==="drawer"?ke():we(l),o.className=r==="drawer"?"grid min-w-0 flex-1 gap-1":ge(l),t.className=A(r==="drawer"?!1:l),c.className=L(r==="drawer"?!1:l),t.textContent=g.appName,c.textContent=g.appTagline,ue(o,G(e)),me(d,[t,c],r==="drawer"?"hidden":ye(l),l,D(e),K(e))},p=e?.subscribe?.(()=>{f(),H(b,e,{...a,store:e})})??null;return i.append(s,b),i.dispose=()=>p?.(),i}function ue(e,a){let r=le(a);e.classList.toggle("cursor-pointer",r),e.onclick=r?()=>{ce()}:null}function me(e,a=[],r="",n=!1,i="",s=""){let o=e.querySelector("img.pbsb-brand-mark-img");if(n&&s&&o?.getAttribute("src")===s){he(a);return}if(Q(e,a,{markClass:r,imageClass:J,logoUrlOverride:i,tandaiNadaLogo:!0,pakaiLogo:!n}),n&&(he(a),s)){let t=document.createElement("img");t.alt="Ikon showroom",t.className="pbsb-brand-mark-img",t.dataset.brandLogo="showroom",t.addEventListener("load",()=>{!e.isConnected||e.dataset.iconUrl!==s||(e.className="pbsb-brand-mark pbsb-brand-mark--image",e.replaceChildren(t))},{once:!0}),e.dataset.iconUrl=s,t.src=s;return}delete e.dataset.iconUrl}function he(e){e.filter(Boolean).forEach(a=>{a.hidden=!0,a.style.display="none"})}function U(e,a="desktop"){return a==="desktop"&&!!e?.get("ui.sidebarCollapsed",!1)}function ge(e=!1){return e?"grid w-full min-w-0 justify-items-center gap-1":"grid w-full min-w-0 gap-1"}function A(e=!1){return e?"pbsb-brand-name hidden":"pbsb-brand-name"}function L(e=!1){return e?"pbsb-brand-tagline hidden":"pbsb-brand-tagline"}function ye(e=!1){return e?"pbsb-brand-mark":"hidden"}function we(e=!1){let a="pbsb hidden min-w-0 md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto";return e?`${a} pbsb--rail`:a}function ke(){return"pbsb pbsb--drawer h-full w-[min(82vw,292px)] min-w-0 overflow-y-auto"}function H(e,a,r={}){let n=G(a),i=a?.get("app.currentRoute.path","/buyer")??"/buyer",s=n==="seller"?xe:n==="seller_staff"?Re:n==="admin"?Ie:n==="affiliate_admin"?Ce:Ne,o=a?.get("auth.user.role","")||a?.get("auth.role","");if(o!=="super_admin"&&Be(e,n,a,r)){Oe(e);return}let t=W(_e(n,a,s),n);(n==="seller"||n==="seller_staff")&&(t=ne(te(t,ae(a)),re(a))),o==="super_admin"&&(t=Te);let c=o==="super_admin"?t:He(Ue(t,n,a),n),d=U(a,r.mode),b=JSON.stringify([n,o,i,d,c]);if(e.__sidebarSignature===b)return;e.__sidebarSignature=b,e.removeAttribute("aria-busy");let f=ve(c),p={...r,path:i,collapsed:d,activeHref:De(f,i),stateKey:o==="super_admin"?"super_admin":n},l=0;e.replaceChildren(...f.map(u=>{if(!u.children.length)return ze(u,p);let m=l;return l+=1,$e(u,p,m)}))}var Se=5e3;function Be(e,a,r,n){let i=S(a);if(!["admin","seller","affiliate"].includes(i))return!1;let s=a==="affiliate_admin"?"affiliate_admin":i;if(r?.get("working.adminMaster.sidebar.data",null)??r?.get(`snapshot.${s}.masterSidebar`,null)??r?.get("snapshot.admin.masterSidebar",null))return!1;e.__sidebarPendingSince??(e.__sidebarPendingSince=Date.now());let t=Date.now()-e.__sidebarPendingSince;return t>=Se?!1:(e.__sidebarPendingTimer||(e.__sidebarPendingTimer=window.setTimeout(()=>{e.__sidebarPendingTimer=0,e.isConnected&&H(e,r,n)},Se-t+50)),!0)}function Oe(e){e.__sidebarSignature!=="pending"&&(e.__sidebarSignature="pending",e.setAttribute("aria-busy","true"),e.replaceChildren(...Array.from({length:6},()=>{let a=document.createElement("div");return a.className="pbsb-pill pbsb-pill--placeholder",a.setAttribute("aria-hidden","true"),a})))}function G(e){let a=e?.get("app.currentRoute.route.role","")??"";return typeof a=="string"&&a&&a!=="public"?a:Pe([e?.get("app.activeRole",""),e?.get("auth.user.role",""),e?.get("auth.role",""),e?.get("working.profilePage.profile.data.role","")])??"buyer"}function Pe(e=[]){return e.find(a=>a&&a!=="public")??null}function h(e){return String(e??"").trim().replace(/^#/,"")}function De(e,a){let r=String(a??""),n="",i=s=>{let o=h(s?.href);o&&(r===o||r.startsWith(`${o}/`))&&o.length>n.length&&(n=o),(s?.children??[]).forEach(i)};return e.forEach(i),n}function _e(e,a,r){let n=S(e);if(!["admin","seller","affiliate"].includes(n))return r;let i=a?.get("working.adminMaster.sidebar.data",null),s=e==="affiliate_admin"?"affiliate_admin":n,o=a?.get(`snapshot.${s}.masterSidebar.data`,null)??a?.get("snapshot.admin.masterSidebar.data",null),t=q.normalizeSidebarMaster(i??o).data.items.filter(d=>d.role===n&&d.is_active&&d.is_visible);if(!t.length)return r;let c=Ge(t);return n==="seller"&&e==="seller"&&!c.some(d=>String(d.href??"")==="/seller/master-inspection"||(d.children??[]).some(b=>String(b.href??"")==="/seller/master-inspection"))&&c.push({key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard",children:[]}),n==="seller"&&e==="seller"?je(Ke(c)):c}function Ke(e){let a=t=>t?.key===y||h(t?.href)===w;if(e.some(t=>a(t)||(t.children??[]).some(a)))return e;let r={key:y,href:w,label:"Master Menu",icon:"sitemap",children:[]},n=e.findIndex(t=>t.key===I);if(n<0)return[...e,r];let i=e[n],s=[...i.children??[]],o=s.findIndex(t=>h(t.href)==="/seller/master-inspection");return s.splice(o<0?s.length:o+1,0,r),e.map((t,c)=>c===n?{...i,children:s}:t)}function je(e){let a=t=>t?.key===_||h(t?.href)===v;if(e.some(t=>a(t)||(t.children??[]).some(a)))return e;let r={key:_,href:v,label:"WA Gateway",icon:"whatsapp",children:[]},n=e.findIndex(t=>t.key===I);if(n<0)return[...e,r];let i=e[n],s=[...i.children??[]],o=s.findIndex(t=>t.key===y||h(t.href)===w);return s.splice(o<0?s.length:o+1,0,r),e.map((t,c)=>c===n?{...i,children:s}:t)}function ga(e){return e?.get("working.adminMaster.sidebar.data",null)??e?.get("snapshot.seller.masterSidebar",null)??e?.get("snapshot.admin.masterSidebar",null)?ve(W(_e("seller",e,xe),"seller")):null}function S(e){return e==="affiliate_admin"?"affiliate":e==="super_admin"?"admin":e}function W(e,a){return S(a)!=="seller"?e:(Array.isArray(e)?e:[]).flatMap(r=>{if(String(r?.href??"").replace(/^#/,"")==="/seller/staff")return[];if(!Array.isArray(r?.children)||!r.children.length)return[r];let i=W(r.children,a);return i.length?[{...r,children:i}]:[]})}function Ue(e,a,r){return S(a)!=="admin"||!se({store:r})||e.some(n=>String(n.href??"").replace(/^#/,"")==="/admin/design-studio-v2")?e:[...e,oe()]}function He(e,a){return S(a)!=="admin"||e.some(r=>String(r.href??"").replace(/^#/,"")==="/tasks")?e:[...e,{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"}]}function Ge(e){let a=new Map;e.forEach(i=>{let s=i.parent_key||"";a.set(s,[...a.get(s)??[],i])});let r=(i=[])=>[...i].sort((s,o)=>Number(s.order??0)-Number(o.order??0)||String(s.label).localeCompare(String(o.label)));return r(a.get("")??[]).map(i=>({key:i.key,href:i.route||"#",label:i.label,icon:i.icon||"sort",isParent:!!i.is_parent,children:r(a.get(i.key)??[]).map(s=>({key:s.key,href:s.route||"#",label:s.label,icon:s.icon||"sort",children:[]}))}))}function ve(e=[]){return(Array.isArray(e)?e:[]).flatMap(a=>{let r=(Array.isArray(a?.children)?a.children:[]).filter(n=>h(n?.href)!=="");return r.length===1?[{...r[0],children:[]}]:r.length>1?[{...a,children:r}]:h(a?.href)!==""?[{...a,children:[]}]:[]})}function We(e,a,r){let n=j.get(e);return n?n.path===r?n.open:a?(j.delete(e),!0):(n.path=r,n.open):a}function ze(e,a){let r=z(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-pill pbsb-pill--link is-active":"pbsb-pill pbsb-pill--link",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(Ee(e.icon,"pbsb-icon pbsb-pill-icon"),$(e.label,"pbsb-pill-label")),Me(n,a),n}function $e(e,a,r=0){let n=pe(r),i=`${a.stateKey}|${e.label??""}`,s=e.children.some(u=>z(u,a)),o=a.mode==="drawer"?"drawer":"desktop",t=`global_sidebar_${o}_group_${r}_menu`,c=We(i,s,a.path),d=document.createElement("div");d.className="pbsb-group",d.style.setProperty("--sb-tint",n.tint),d.style.setProperty("--sb-accent",n.accent),d.style.setProperty("--sb-ink",n.ink);let b=document.createElement("button");b.type="button",b.id=`global_sidebar_${o}_group_${r}_button`,b.title=e.label??"",b.setAttribute("aria-controls",t);let f=document.createElement("span");f.className="pbsb-chevron",f.setAttribute("aria-hidden","true"),f.append(x("chevron-down",{className:"block leading-none"})),b.append($(e.label,"pbsb-pill-label"),f);let p=document.createElement("div");p.id=t,p.className="pbsb-children",p.setAttribute("role","group"),p.setAttribute("aria-label",e.label??""),e.children.forEach(u=>p.append(Ve(u,a)));let l=()=>{b.className=["pbsb-pill","pbsb-pill--group",c?"is-open":"",s?"has-active":""].filter(Boolean).join(" "),b.setAttribute("aria-expanded",c?"true":"false"),p.hidden=!c};return b.addEventListener("click",()=>{c=!c,j.set(i,{open:c,path:a.path}),l()}),l(),d.append(b,p),d}function Ve(e,a){let r=z(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-item is-active":"pbsb-item",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(Ee(e.icon,"pbsb-icon"),$(e.label,"pbsb-item-label")),Me(n,a),n}function z(e,a){let r=h(e?.href);return r!==""&&r===a.activeHref}function Me(e,a){a.mode==="drawer"&&e.addEventListener("click",()=>a.onNavigate?.())}function Ee(e,a){let r=document.createElement("span");return r.className=a,r.setAttribute("aria-hidden","true"),r.append(x(e||"sort",{className:"block leading-none"})),r}function $(e,a){let r=document.createElement("span");return r.className=a,r.textContent=e??"",r}export{le as a,ce as b,D as c,aa as d,ha as e,ga as f};
