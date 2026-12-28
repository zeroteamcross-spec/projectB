import{a as J,b as N,d as S,e as x,f as Q,i as X,j as Z,k as ee,l as _,m as ae}from"./chunk-G2WL475L.js";import{e as F,f as q,g as re,h as ne}from"./chunk-NKVMUWSR.js";import{a as W}from"./chunk-3O34D5AP.js";import{d as L}from"./chunk-NNAFFX4J.js";import{g as y}from"./chunk-XXN7HEH4.js";import{a as Y}from"./chunk-JUAJ3KFT.js";import{i as $,o as G}from"./chunk-TE4OIVH2.js";import{V}from"./chunk-OWP3GZJ6.js";import{c as k}from"./chunk-6CLVK232.js";import{a as g}from"./chunk-S3RRST75.js";var _e=new Set(["buyer","affiliate_admin"]),A=null,R=null;function te(e){return _e.has(e)}async function ie(){let e=G.role();if(e==="buyer"){let a=$();a&&L(a);return}if(e==="affiliate_admin"){let a=await ve();a&&L(`/${encodeURIComponent(a)}`)}}async function ve(){if(A)return A;R??(R=W.me().catch(()=>null));let a=(await R)?.showroom?.slug??"";return a&&(A=a),a}var C=new Set(["seller","seller_staff"]),I="runtime.sellerShowroomBrand.logoUrl",T="runtime.sellerShowroomBrand.iconUrl";function B(e){let a=e?.get?.("auth.role","")||"";return C.has(a)?String(e?.get?.(I,"")??""):""}function P(e){let a=e?.get?.("auth.role","")||"";return C.has(a)?String(e?.get?.(T,"")??""):""}function Je(e){let a="",r=null,n="",t="",s="",o=!1,i=()=>{o||(o=!0,queueMicrotask(()=>{o=!1,(e?.get?.(I,"")??"")!==t&&e?.patchState?.(I,t,"seller:showroom-brand-logo"),(e?.get?.(T,"")??"")!==s&&e?.patchState?.(T,s,"seller:showroom-brand-icon")}))},c=()=>{let d=e?.get?.("auth.role","")||"";if(!!!e?.get?.("auth.isAuthenticated",!1)||!C.has(d)){a="",r=null,n="",t="",s="",y(""),i(),e?.get?.(`${N}.scope`,"")&&queueMicrotask(()=>_(e,"",{}));return}let p=e?.get?.("working.sellerShowroom.showroom.data",null);p&&r!==null&&Number(p.id)===r&&(n=String(p.header_color??""),t=v(p.header_logo_url),s=v(p.icon_url));let l=X(e);if(l!==a){a=l;let u=ae(l)??{};queueMicrotask(()=>{a===l&&e?.get?.(`${N}.scope`,"")!==l&&_(e,l,u)}),J.resolveMine().then(m=>{a===l&&(r=m?.id?Number(m.id):null,n=String(m?.header_color??""),t=v(m?.header_logo_url),s=v(m?.icon_url),y(n),i(),_(e,l,m?.menu_labels??{}))}).catch(()=>{a===l&&(a="")})}y(n),i()},b=e?.subscribe?.(c)??null;return c(),()=>{b?.(),y(""),t="",s="",i()}}function v(e){let a=String(e??"").trim();return a?/^(https?:|data:|blob:)/.test(a)||a.startsWith("/")?a:`/${a}`:""}var se="pbsb_sidebar_style",oe=[{tint:"#fdebe4",accent:"#ea6a43",ink:"#ad4e32"},{tint:"#fff1e2",accent:"#e07f24",ink:"#a15b1a"},{tint:"#e2f8fb",accent:"#16a3b6",ink:"#107987"},{tint:"#ddf7e7",accent:"#22a35a",ink:"#1a7c44"},{tint:"#f9e7fc",accent:"#c03bd1",ink:"#a934b8"},{tint:"#ffe8eb",accent:"#e5485f",ink:"#bc3b4e"},{tint:"#e2f0e7",accent:"#2f7a50",ink:"#2d754d"},{tint:"#f7eae7",accent:"#a9503f",ink:"#a64e3e"},{tint:"#fdf1de",accent:"#c58a22",ink:"#8e6318"},{tint:"#edf0fd",accent:"#5463d8",ink:"#515fcf"}];function le(e=0){return oe[Math.abs(Number(e)||0)%oe.length]}function ce(){if(typeof document>"u"||document.getElementById(se))return;let e=document.createElement("style");e.id=se,e.textContent=`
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
  `,document.head.append(e)}var D=new Map,Me=[{href:"/buyer",label:"Buyer Home",icon:"dashboard"},{href:"/buyer/transactions",label:"Transaksi",icon:"transaction"},{href:"/profile",label:"Profil Saya",icon:"user"}],ye=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.sliders",href:"/seller/sliders",label:"Slider",icon:"image"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{key:S,href:x,label:"Master Menu",icon:"sitemap"},{key:"seller.affiliates",href:"/seller/affiliates",label:"Marketing",icon:"affiliate"},{key:"seller.affiliate_commissions",href:"/seller/affiliate-commissions",label:"Komisi Marketing",icon:"commission"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"},{key:"seller.customers",href:"/seller/customers",label:"Data Pelanggan",icon:"addressBook"}],Ee=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"}],Le=[{href:"/admin",label:"Dashboard Admin",icon:"dashboard"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/admin/approvals",label:"Approval Queue",icon:"transaction"},{href:"/admin/users",label:"User Management",icon:"transaction"},{href:"/admin/cars",label:"Katalog Mobil",icon:"car"},{href:"/admin/transactions",label:"Transactions",icon:"transaction"},{href:"/admin/settlements",label:"Settlements",icon:"commission"},{href:"/admin/mitra",label:"Mitra Carlynk",icon:"users"},{href:"/admin/sliders",label:"Slider",icon:"image"},{href:"#",label:"Master",icon:"sort",children:[{href:"/admin/master-brand",label:"Master Brand",icon:"car"},{href:"/admin/master-sidebar",label:"Master Sidebar",icon:"sitemap"},{href:"/admin/master-bank",label:"Master Bank",icon:"bank"},{href:"/admin/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{href:"/admin/master-location",label:"Master Lokasi",icon:"location"}]},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"}],Ne=[{href:"/super-admin",label:"Superadmin Dashboard",icon:"dashboard"},{href:"/super-admin/accounts",label:"Buat Akun",icon:"user"},{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"},{href:"/admin/landing-page",label:"Landing Page",icon:"home"},{href:"/admin/release-versions",label:"Release Version Manager",icon:"download"},{href:"/admin/migrations",label:"Migration Manager",icon:"database"},{href:"#",label:"Level User Switcher (Super)",icon:"user",children:[{href:"/admin",label:"Admin View",icon:"dashboard"},{href:"/buyer",label:"Buyer View",icon:"user"},{href:"/seller",label:"Showroom View",icon:"car"},{href:"/affiliate",label:"Marketing View",icon:"affiliate"}]}],Ae=[{href:"/affiliate",label:"Dashboard Marketing",icon:"affiliate"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/affiliate/activity",label:"Activity Clicks",icon:"transaction"},{href:"/affiliate/ledger",label:"Ledger Komisi",icon:"commission"},{href:"/affiliate/settlements",label:"Payout Settlement",icon:"commission"}];function da(e=null,a={}){let r=a.mode??"desktop",n=O(e,r);ce();let t=document.createElement("aside");t.className=r==="drawer"?he():me(n),Y(t,"shell.app.sidebar"),t.dataset.sidebarMode=r;let s=document.createElement("div");s.className="pbsb-band";let o=document.createElement("div");o.className=fe(n),o.dataset.shellBrand="1";let i=document.createElement("div");i.className=M(r==="drawer"?!1:n),i.textContent=g.appName;let c=document.createElement("p");c.className=E(r==="drawer"?!1:n),c.textContent=g.appTagline;let b=document.createElement("span");if(de(b,[i,c],r==="drawer"?"hidden":ue(n),n,B(e),P(e)),o.append(b,i,c),s.append(o),be(o,j(e)),r==="drawer"){let l=document.createElement("button");l.type="button",l.className="pbsb-tool pbsb-tool--round inline-flex shrink-0",l.setAttribute("aria-label","Tutup sidebar"),l.title="Tutup sidebar",l.append(k("circleXmark",{className:"block h-4 w-4 leading-none"})),l.addEventListener("click",()=>a.onClose?.()),s.append(l)}let d=document.createElement("nav");d.className="pbsb-nav",d.setAttribute("aria-label","Menu utama"),K(d,e,{...a,store:e});let f=()=>{let l=O(e,r);t.className=r==="drawer"?he():me(l),o.className=r==="drawer"?"grid min-w-0 flex-1 gap-1":fe(l),i.className=M(r==="drawer"?!1:l),c.className=E(r==="drawer"?!1:l),i.textContent=g.appName,c.textContent=g.appTagline,be(o,j(e)),de(b,[i,c],r==="drawer"?"hidden":ue(l),l,B(e),P(e))},p=e?.subscribe?.(()=>{f(),K(d,e,{...a,store:e})})??null;return t.append(s,d),t.dispose=()=>p?.(),t}function be(e,a){let r=te(a);e.classList.toggle("cursor-pointer",r),e.onclick=r?()=>{ie()}:null}function de(e,a=[],r="",n=!1,t="",s=""){let o=e.querySelector("img.pbsb-brand-mark-img");if(n&&s&&o?.getAttribute("src")===s){pe(a);return}if(q(e,a,{markClass:r,imageClass:F,logoUrlOverride:t,tandaiNadaLogo:!0,pakaiLogo:!n}),n&&(pe(a),s)){let i=document.createElement("img");i.alt="Ikon showroom",i.className="pbsb-brand-mark-img",i.dataset.brandLogo="showroom",i.addEventListener("load",()=>{!e.isConnected||e.dataset.iconUrl!==s||(e.className="pbsb-brand-mark pbsb-brand-mark--image",e.replaceChildren(i))},{once:!0}),e.dataset.iconUrl=s,i.src=s;return}delete e.dataset.iconUrl}function pe(e){e.filter(Boolean).forEach(a=>{a.hidden=!0,a.style.display="none"})}function O(e,a="desktop"){return a==="desktop"&&!!e?.get("ui.sidebarCollapsed",!1)}function fe(e=!1){return e?"grid w-full min-w-0 justify-items-center gap-1":"grid w-full min-w-0 gap-1"}function M(e=!1){return e?"pbsb-brand-name hidden":"pbsb-brand-name"}function E(e=!1){return e?"pbsb-brand-tagline hidden":"pbsb-brand-tagline"}function ue(e=!1){return e?"pbsb-brand-mark":"hidden"}function me(e=!1){let a="pbsb hidden min-w-0 md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto";return e?`${a} pbsb--rail`:a}function he(){return"pbsb pbsb--drawer h-full w-[min(82vw,292px)] min-w-0 overflow-y-auto"}function K(e,a,r={}){let n=j(a),t=a?.get("app.currentRoute.path","/buyer")??"/buyer",s=n==="seller"?ye:n==="seller_staff"?Ee:n==="admin"?Le:n==="affiliate_admin"?Ae:Me,o=a?.get("auth.user.role","")||a?.get("auth.role","");if(o!=="super_admin"&&Re(e,n,a,r)){Ie(e);return}let i=U(we(n,a,s),n);(n==="seller"||n==="seller_staff")&&(i=ee(i,Z(a))),o==="super_admin"&&(i=Ne);let c=o==="super_admin"?i:De(Pe(i,n,a),n),b=O(a,r.mode),d=JSON.stringify([n,o,t,b,c]);if(e.__sidebarSignature===d)return;e.__sidebarSignature=d,e.removeAttribute("aria-busy");let f=ke(c),p={...r,path:t,collapsed:b,activeHref:Ce(f,t),stateKey:o==="super_admin"?"super_admin":n},l=0;e.replaceChildren(...f.map(u=>{if(!u.children.length)return je(u,p);let m=l;return l+=1,Ue(u,p,m)}))}var ge=5e3;function Re(e,a,r,n){let t=w(a);if(!["admin","seller","affiliate"].includes(t))return!1;let s=a==="affiliate_admin"?"affiliate_admin":t;if(r?.get("working.adminMaster.sidebar.data",null)??r?.get(`snapshot.${s}.masterSidebar`,null)??r?.get("snapshot.admin.masterSidebar",null))return!1;e.__sidebarPendingSince??(e.__sidebarPendingSince=Date.now());let i=Date.now()-e.__sidebarPendingSince;return i>=ge?!1:(e.__sidebarPendingTimer||(e.__sidebarPendingTimer=window.setTimeout(()=>{e.__sidebarPendingTimer=0,e.isConnected&&K(e,r,n)},ge-i+50)),!0)}function Ie(e){e.__sidebarSignature!=="pending"&&(e.__sidebarSignature="pending",e.setAttribute("aria-busy","true"),e.replaceChildren(...Array.from({length:6},()=>{let a=document.createElement("div");return a.className="pbsb-pill pbsb-pill--placeholder",a.setAttribute("aria-hidden","true"),a})))}function j(e){let a=e?.get("app.currentRoute.route.role","")??"";return typeof a=="string"&&a&&a!=="public"?a:Te([e?.get("app.activeRole",""),e?.get("auth.user.role",""),e?.get("auth.role",""),e?.get("working.profilePage.profile.data.role","")])??"buyer"}function Te(e=[]){return e.find(a=>a&&a!=="public")??null}function h(e){return String(e??"").trim().replace(/^#/,"")}function Ce(e,a){let r=String(a??""),n="",t=s=>{let o=h(s?.href);o&&(r===o||r.startsWith(`${o}/`))&&o.length>n.length&&(n=o),(s?.children??[]).forEach(t)};return e.forEach(t),n}function we(e,a,r){let n=w(e);if(!["admin","seller","affiliate"].includes(n))return r;let t=a?.get("working.adminMaster.sidebar.data",null),s=e==="affiliate_admin"?"affiliate_admin":n,o=a?.get(`snapshot.${s}.masterSidebar.data`,null)??a?.get("snapshot.admin.masterSidebar.data",null),i=V.normalizeSidebarMaster(t??o).data.items.filter(b=>b.role===n&&b.is_active&&b.is_visible);if(!i.length)return r;let c=Oe(i);return n==="seller"&&e==="seller"&&!c.some(b=>String(b.href??"")==="/seller/master-inspection"||(b.children??[]).some(d=>String(d.href??"")==="/seller/master-inspection"))&&c.push({key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard",children:[]}),n==="seller"&&e==="seller"?Be(c):c}function Be(e){let a=i=>i?.key===S||h(i?.href)===x;if(e.some(i=>a(i)||(i.children??[]).some(a)))return e;let r={key:S,href:x,label:"Master Menu",icon:"sitemap",children:[]},n=e.findIndex(i=>i.key===Q);if(n<0)return[...e,r];let t=e[n],s=[...t.children??[]],o=s.findIndex(i=>h(i.href)==="/seller/master-inspection");return s.splice(o<0?s.length:o+1,0,r),e.map((i,c)=>c===n?{...t,children:s}:i)}function pa(e){return e?.get("working.adminMaster.sidebar.data",null)??e?.get("snapshot.seller.masterSidebar",null)??e?.get("snapshot.admin.masterSidebar",null)?ke(U(we("seller",e,ye),"seller")):null}function w(e){return e==="affiliate_admin"?"affiliate":e==="super_admin"?"admin":e}function U(e,a){return w(a)!=="seller"?e:(Array.isArray(e)?e:[]).flatMap(r=>{if(String(r?.href??"").replace(/^#/,"")==="/seller/staff")return[];if(!Array.isArray(r?.children)||!r.children.length)return[r];let t=U(r.children,a);return t.length?[{...r,children:t}]:[]})}function Pe(e,a,r){return w(a)!=="admin"||!re({store:r})||e.some(n=>String(n.href??"").replace(/^#/,"")==="/admin/design-studio-v2")?e:[...e,ne()]}function De(e,a){return w(a)!=="admin"||e.some(r=>String(r.href??"").replace(/^#/,"")==="/tasks")?e:[...e,{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"}]}function Oe(e){let a=new Map;e.forEach(t=>{let s=t.parent_key||"";a.set(s,[...a.get(s)??[],t])});let r=(t=[])=>[...t].sort((s,o)=>Number(s.order??0)-Number(o.order??0)||String(s.label).localeCompare(String(o.label)));return r(a.get("")??[]).map(t=>({key:t.key,href:t.route||"#",label:t.label,icon:t.icon||"sort",isParent:!!t.is_parent,children:r(a.get(t.key)??[]).map(s=>({key:s.key,href:s.route||"#",label:s.label,icon:s.icon||"sort",children:[]}))}))}function ke(e=[]){return(Array.isArray(e)?e:[]).flatMap(a=>{let r=(Array.isArray(a?.children)?a.children:[]).filter(n=>h(n?.href)!=="");return r.length===1?[{...r[0],children:[]}]:r.length>1?[{...a,children:r}]:h(a?.href)!==""?[{...a,children:[]}]:[]})}function Ke(e,a,r){let n=D.get(e);return n?n.path===r?n.open:a?(D.delete(e),!0):(n.path=r,n.open):a}function je(e,a){let r=H(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-pill pbsb-pill--link is-active":"pbsb-pill pbsb-pill--link",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(xe(e.icon,"pbsb-icon pbsb-pill-icon"),z(e.label,"pbsb-pill-label")),Se(n,a),n}function Ue(e,a,r=0){let n=le(r),t=`${a.stateKey}|${e.label??""}`,s=e.children.some(u=>H(u,a)),o=a.mode==="drawer"?"drawer":"desktop",i=`global_sidebar_${o}_group_${r}_menu`,c=Ke(t,s,a.path),b=document.createElement("div");b.className="pbsb-group",b.style.setProperty("--sb-tint",n.tint),b.style.setProperty("--sb-accent",n.accent),b.style.setProperty("--sb-ink",n.ink);let d=document.createElement("button");d.type="button",d.id=`global_sidebar_${o}_group_${r}_button`,d.title=e.label??"",d.setAttribute("aria-controls",i);let f=document.createElement("span");f.className="pbsb-chevron",f.setAttribute("aria-hidden","true"),f.append(k("chevron-down",{className:"block leading-none"})),d.append(z(e.label,"pbsb-pill-label"),f);let p=document.createElement("div");p.id=i,p.className="pbsb-children",p.setAttribute("role","group"),p.setAttribute("aria-label",e.label??""),e.children.forEach(u=>p.append(He(u,a)));let l=()=>{d.className=["pbsb-pill","pbsb-pill--group",c?"is-open":"",s?"has-active":""].filter(Boolean).join(" "),d.setAttribute("aria-expanded",c?"true":"false"),p.hidden=!c};return d.addEventListener("click",()=>{c=!c,D.set(t,{open:c,path:a.path}),l()}),l(),b.append(d,p),b}function He(e,a){let r=H(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-item is-active":"pbsb-item",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(xe(e.icon,"pbsb-icon"),z(e.label,"pbsb-item-label")),Se(n,a),n}function H(e,a){let r=h(e?.href);return r!==""&&r===a.activeHref}function Se(e,a){a.mode==="drawer"&&e.addEventListener("click",()=>a.onNavigate?.())}function xe(e,a){let r=document.createElement("span");return r.className=a,r.setAttribute("aria-hidden","true"),r.append(k(e||"sort",{className:"block leading-none"})),r}function z(e,a){let r=document.createElement("span");return r.className=a,r.textContent=e??"",r}export{te as a,ie as b,B as c,Je as d,da as e,pa as f};
