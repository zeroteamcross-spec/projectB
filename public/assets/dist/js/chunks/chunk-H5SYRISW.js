import{a as J,b as N,d as k,e as x,f as Q,l as X,m as Z,o as ee,r as ae,s as re,t as _,u as ne}from"./chunk-6GNK5VX2.js";import{e as F,f as q,g as te,h as ie}from"./chunk-2GWTWEHE.js";import{a as W}from"./chunk-3O34D5AP.js";import{d as L}from"./chunk-KV7F77IV.js";import{g as y}from"./chunk-XXN7HEH4.js";import{a as Y}from"./chunk-JUAJ3KFT.js";import{i as $,o as G}from"./chunk-6HSB6FHH.js";import{V}from"./chunk-YZCONWEI.js";import{c as S}from"./chunk-6CLVK232.js";import{a as g}from"./chunk-S3RRST75.js";var Me=new Set(["buyer","affiliate_admin"]),A=null,R=null;function se(e){return Me.has(e)}async function le(){let e=G.role();if(e==="buyer"){let a=$();a&&L(a);return}if(e==="affiliate_admin"){let a=await Ee();a&&L(`/${encodeURIComponent(a)}`)}}async function Ee(){if(A)return A;R??(R=W.me().catch(()=>null));let a=(await R)?.showroom?.slug??"";return a&&(A=a),a}var C=new Set(["seller","seller_staff"]),I="runtime.sellerShowroomBrand.logoUrl",T="runtime.sellerShowroomBrand.iconUrl";function B(e){let a=e?.get?.("auth.role","")||"";return C.has(a)?String(e?.get?.(I,"")??""):""}function P(e){let a=e?.get?.("auth.role","")||"";return C.has(a)?String(e?.get?.(T,"")??""):""}function Xe(e){let a="",r=null,n="",t="",s="",l=!1,i=()=>{l||(l=!0,queueMicrotask(()=>{l=!1,(e?.get?.(I,"")??"")!==t&&e?.patchState?.(I,t,"seller:showroom-brand-logo"),(e?.get?.(T,"")??"")!==s&&e?.patchState?.(T,s,"seller:showroom-brand-icon")}))},c=()=>{let b=e?.get?.("auth.role","")||"";if(!!!e?.get?.("auth.isAuthenticated",!1)||!C.has(b)){a="",r=null,n="",t="",s="",y(""),i(),e?.get?.(`${N}.scope`,"")&&queueMicrotask(()=>_(e,"",{}));return}let p=e?.get?.("working.sellerShowroom.showroom.data",null);p&&r!==null&&Number(p.id)===r&&(n=String(p.header_color??""),t=v(p.header_logo_url),s=v(p.icon_url));let o=X(e);if(o!==a){a=o;let u=ne(o)??{labels:{},hidden:[]};queueMicrotask(()=>{a===o&&e?.get?.(`${N}.scope`,"")!==o&&_(e,o,u.labels,u.hidden)}),J.resolveMine().then(m=>{a===o&&(r=m?.id?Number(m.id):null,n=String(m?.header_color??""),t=v(m?.header_logo_url),s=v(m?.icon_url),y(n),i(),_(e,o,m?.menu_labels??{},m?.hidden_menus??[]))}).catch(()=>{a===o&&(a="")})}y(n),i()},d=e?.subscribe?.(c)??null;return c(),()=>{d?.(),y(""),t="",s="",i()}}function v(e){let a=String(e??"").trim();return a?/^(https?:|data:|blob:)/.test(a)||a.startsWith("/")?a:`/${a}`:""}var oe="pbsb_sidebar_style",ce=[{tint:"#fdebe4",accent:"#ea6a43",ink:"#ad4e32"},{tint:"#fff1e2",accent:"#e07f24",ink:"#a15b1a"},{tint:"#e2f8fb",accent:"#16a3b6",ink:"#107987"},{tint:"#ddf7e7",accent:"#22a35a",ink:"#1a7c44"},{tint:"#f9e7fc",accent:"#c03bd1",ink:"#a934b8"},{tint:"#ffe8eb",accent:"#e5485f",ink:"#bc3b4e"},{tint:"#e2f0e7",accent:"#2f7a50",ink:"#2d754d"},{tint:"#f7eae7",accent:"#a9503f",ink:"#a64e3e"},{tint:"#fdf1de",accent:"#c58a22",ink:"#8e6318"},{tint:"#edf0fd",accent:"#5463d8",ink:"#515fcf"}];function de(e=0){return ce[Math.abs(Number(e)||0)%ce.length]}function be(){if(typeof document>"u"||document.getElementById(oe))return;let e=document.createElement("style");e.id=oe,e.textContent=`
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
  `,document.head.append(e)}var D=new Map,Le=[{href:"/buyer",label:"Buyer Home",icon:"dashboard"},{href:"/buyer/transactions",label:"Transaksi",icon:"transaction"},{href:"/profile",label:"Profil Saya",icon:"user"}],Se=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.sliders",href:"/seller/sliders",label:"Slider",icon:"image"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{key:k,href:x,label:"Master Menu",icon:"sitemap"},{key:"seller.affiliates",href:"/seller/affiliates",label:"Marketing",icon:"affiliate"},{key:"seller.affiliate_commissions",href:"/seller/affiliate-commissions",label:"Komisi Marketing",icon:"commission"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"},{key:"seller.customers",href:"/seller/customers",label:"Data Pelanggan",icon:"addressBook"}],Ne=[{key:"seller.dashboard",href:"/seller",label:"Dashboard Showroom",icon:"dashboard"},{key:"seller.profile",href:"/profile",label:"Profil Saya",icon:"user"},{key:"seller.showroom",href:"/seller/showroom",label:"Showroom Saya",icon:"showroom"},{key:"seller.cars",href:"/seller/cars",label:"Katalog",icon:"car"},{key:"seller.inspection",href:"/seller/inspection",label:"Inspeksi",icon:"clipboard"},{key:"seller.transactions",href:"/seller/transactions",label:"Transaksi",icon:"transaction"}],Ae=[{href:"/admin",label:"Dashboard Admin",icon:"dashboard"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/admin/approvals",label:"Approval Queue",icon:"transaction"},{href:"/admin/users",label:"User Management",icon:"transaction"},{href:"/admin/cars",label:"Katalog Mobil",icon:"car"},{href:"/admin/transactions",label:"Transactions",icon:"transaction"},{href:"/admin/settlements",label:"Settlements",icon:"commission"},{href:"/admin/mitra",label:"Mitra Carlynk",icon:"users"},{href:"/admin/sliders",label:"Slider",icon:"image"},{href:"#",label:"Master",icon:"sort",children:[{href:"/admin/master-brand",label:"Master Brand",icon:"car"},{href:"/admin/master-sidebar",label:"Master Sidebar",icon:"sitemap"},{href:"/admin/master-bank",label:"Master Bank",icon:"bank"},{href:"/admin/master-inspection",label:"Master Inspeksi",icon:"clipboard"},{href:"/admin/master-location",label:"Master Lokasi",icon:"location"}]},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"}],Re=[{href:"/super-admin",label:"Superadmin Dashboard",icon:"dashboard"},{href:"/super-admin/accounts",label:"Buat Akun",icon:"user"},{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"},{href:"/admin/web-config",label:"Konfigurasi WEB",icon:"settings"},{href:"/admin/landing-page",label:"Landing Page",icon:"home"},{href:"/admin/release-versions",label:"Release Version Manager",icon:"download"},{href:"/admin/migrations",label:"Migration Manager",icon:"database"},{href:"#",label:"Level User Switcher (Super)",icon:"user",children:[{href:"/admin",label:"Admin View",icon:"dashboard"},{href:"/buyer",label:"Buyer View",icon:"user"},{href:"/seller",label:"Showroom View",icon:"car"},{href:"/affiliate",label:"Marketing View",icon:"affiliate"}]}],Ie=[{href:"/affiliate",label:"Dashboard Marketing",icon:"affiliate"},{href:"/profile",label:"Profil Saya",icon:"user"},{href:"/affiliate/activity",label:"Activity Clicks",icon:"transaction"},{href:"/affiliate/ledger",label:"Ledger Komisi",icon:"commission"},{href:"/affiliate/settlements",label:"Payout Settlement",icon:"commission"}];function fa(e=null,a={}){let r=a.mode??"desktop",n=O(e,r);be();let t=document.createElement("aside");t.className=r==="drawer"?ye():ge(n),Y(t,"shell.app.sidebar"),t.dataset.sidebarMode=r;let s=document.createElement("div");s.className="pbsb-band";let l=document.createElement("div");l.className=me(n),l.dataset.shellBrand="1";let i=document.createElement("div");i.className=M(r==="drawer"?!1:n),i.textContent=g.appName;let c=document.createElement("p");c.className=E(r==="drawer"?!1:n),c.textContent=g.appTagline;let d=document.createElement("span");if(fe(d,[i,c],r==="drawer"?"hidden":he(n),n,B(e),P(e)),l.append(d,i,c),s.append(l),pe(l,j(e)),r==="drawer"){let o=document.createElement("button");o.type="button",o.className="pbsb-tool pbsb-tool--round inline-flex shrink-0",o.setAttribute("aria-label","Tutup sidebar"),o.title="Tutup sidebar",o.append(S("circleXmark",{className:"block h-4 w-4 leading-none"})),o.addEventListener("click",()=>a.onClose?.()),s.append(o)}let b=document.createElement("nav");b.className="pbsb-nav",b.setAttribute("aria-label","Menu utama"),K(b,e,{...a,store:e});let f=()=>{let o=O(e,r);t.className=r==="drawer"?ye():ge(o),l.className=r==="drawer"?"grid min-w-0 flex-1 gap-1":me(o),i.className=M(r==="drawer"?!1:o),c.className=E(r==="drawer"?!1:o),i.textContent=g.appName,c.textContent=g.appTagline,pe(l,j(e)),fe(d,[i,c],r==="drawer"?"hidden":he(o),o,B(e),P(e))},p=e?.subscribe?.(()=>{f(),K(b,e,{...a,store:e})})??null;return t.append(s,b),t.dispose=()=>p?.(),t}function pe(e,a){let r=se(a);e.classList.toggle("cursor-pointer",r),e.onclick=r?()=>{le()}:null}function fe(e,a=[],r="",n=!1,t="",s=""){let l=e.querySelector("img.pbsb-brand-mark-img");if(n&&s&&l?.getAttribute("src")===s){ue(a);return}if(q(e,a,{markClass:r,imageClass:F,logoUrlOverride:t,tandaiNadaLogo:!0,pakaiLogo:!n}),n&&(ue(a),s)){let i=document.createElement("img");i.alt="Ikon showroom",i.className="pbsb-brand-mark-img",i.dataset.brandLogo="showroom",i.addEventListener("load",()=>{!e.isConnected||e.dataset.iconUrl!==s||(e.className="pbsb-brand-mark pbsb-brand-mark--image",e.replaceChildren(i))},{once:!0}),e.dataset.iconUrl=s,i.src=s;return}delete e.dataset.iconUrl}function ue(e){e.filter(Boolean).forEach(a=>{a.hidden=!0,a.style.display="none"})}function O(e,a="desktop"){return a==="desktop"&&!!e?.get("ui.sidebarCollapsed",!1)}function me(e=!1){return e?"grid w-full min-w-0 justify-items-center gap-1":"grid w-full min-w-0 gap-1"}function M(e=!1){return e?"pbsb-brand-name hidden":"pbsb-brand-name"}function E(e=!1){return e?"pbsb-brand-tagline hidden":"pbsb-brand-tagline"}function he(e=!1){return e?"pbsb-brand-mark":"hidden"}function ge(e=!1){let a="pbsb hidden min-w-0 md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto";return e?`${a} pbsb--rail`:a}function ye(){return"pbsb pbsb--drawer h-full w-[min(82vw,292px)] min-w-0 overflow-y-auto"}function K(e,a,r={}){let n=j(a),t=a?.get("app.currentRoute.path","/buyer")??"/buyer",s=n==="seller"?Se:n==="seller_staff"?Ne:n==="admin"?Ae:n==="affiliate_admin"?Ie:Le,l=a?.get("auth.user.role","")||a?.get("auth.role","");if(l!=="super_admin"&&Te(e,n,a,r)){Ce(e);return}let i=U(ke(n,a,s),n);(n==="seller"||n==="seller_staff")&&(i=ae(re(i,Z(a)),ee(a))),l==="super_admin"&&(i=Re);let c=l==="super_admin"?i:Ke(Oe(i,n,a),n),d=O(a,r.mode),b=JSON.stringify([n,l,t,d,c]);if(e.__sidebarSignature===b)return;e.__sidebarSignature=b,e.removeAttribute("aria-busy");let f=xe(c),p={...r,path:t,collapsed:d,activeHref:Pe(f,t),stateKey:l==="super_admin"?"super_admin":n},o=0;e.replaceChildren(...f.map(u=>{if(!u.children.length)return He(u,p);let m=o;return o+=1,ze(u,p,m)}))}var we=5e3;function Te(e,a,r,n){let t=w(a);if(!["admin","seller","affiliate"].includes(t))return!1;let s=a==="affiliate_admin"?"affiliate_admin":t;if(r?.get("working.adminMaster.sidebar.data",null)??r?.get(`snapshot.${s}.masterSidebar`,null)??r?.get("snapshot.admin.masterSidebar",null))return!1;e.__sidebarPendingSince??(e.__sidebarPendingSince=Date.now());let i=Date.now()-e.__sidebarPendingSince;return i>=we?!1:(e.__sidebarPendingTimer||(e.__sidebarPendingTimer=window.setTimeout(()=>{e.__sidebarPendingTimer=0,e.isConnected&&K(e,r,n)},we-i+50)),!0)}function Ce(e){e.__sidebarSignature!=="pending"&&(e.__sidebarSignature="pending",e.setAttribute("aria-busy","true"),e.replaceChildren(...Array.from({length:6},()=>{let a=document.createElement("div");return a.className="pbsb-pill pbsb-pill--placeholder",a.setAttribute("aria-hidden","true"),a})))}function j(e){let a=e?.get("app.currentRoute.route.role","")??"";return typeof a=="string"&&a&&a!=="public"?a:Be([e?.get("app.activeRole",""),e?.get("auth.user.role",""),e?.get("auth.role",""),e?.get("working.profilePage.profile.data.role","")])??"buyer"}function Be(e=[]){return e.find(a=>a&&a!=="public")??null}function h(e){return String(e??"").trim().replace(/^#/,"")}function Pe(e,a){let r=String(a??""),n="",t=s=>{let l=h(s?.href);l&&(r===l||r.startsWith(`${l}/`))&&l.length>n.length&&(n=l),(s?.children??[]).forEach(t)};return e.forEach(t),n}function ke(e,a,r){let n=w(e);if(!["admin","seller","affiliate"].includes(n))return r;let t=a?.get("working.adminMaster.sidebar.data",null),s=e==="affiliate_admin"?"affiliate_admin":n,l=a?.get(`snapshot.${s}.masterSidebar.data`,null)??a?.get("snapshot.admin.masterSidebar.data",null),i=V.normalizeSidebarMaster(t??l).data.items.filter(d=>d.role===n&&d.is_active&&d.is_visible);if(!i.length)return r;let c=je(i);return n==="seller"&&e==="seller"&&!c.some(d=>String(d.href??"")==="/seller/master-inspection"||(d.children??[]).some(b=>String(b.href??"")==="/seller/master-inspection"))&&c.push({key:"seller.master_inspection",href:"/seller/master-inspection",label:"Master Inspeksi",icon:"clipboard",children:[]}),n==="seller"&&e==="seller"?De(c):c}function De(e){let a=i=>i?.key===k||h(i?.href)===x;if(e.some(i=>a(i)||(i.children??[]).some(a)))return e;let r={key:k,href:x,label:"Master Menu",icon:"sitemap",children:[]},n=e.findIndex(i=>i.key===Q);if(n<0)return[...e,r];let t=e[n],s=[...t.children??[]],l=s.findIndex(i=>h(i.href)==="/seller/master-inspection");return s.splice(l<0?s.length:l+1,0,r),e.map((i,c)=>c===n?{...t,children:s}:i)}function ua(e){return e?.get("working.adminMaster.sidebar.data",null)??e?.get("snapshot.seller.masterSidebar",null)??e?.get("snapshot.admin.masterSidebar",null)?xe(U(ke("seller",e,Se),"seller")):null}function w(e){return e==="affiliate_admin"?"affiliate":e==="super_admin"?"admin":e}function U(e,a){return w(a)!=="seller"?e:(Array.isArray(e)?e:[]).flatMap(r=>{if(String(r?.href??"").replace(/^#/,"")==="/seller/staff")return[];if(!Array.isArray(r?.children)||!r.children.length)return[r];let t=U(r.children,a);return t.length?[{...r,children:t}]:[]})}function Oe(e,a,r){return w(a)!=="admin"||!te({store:r})||e.some(n=>String(n.href??"").replace(/^#/,"")==="/admin/design-studio-v2")?e:[...e,ie()]}function Ke(e,a){return w(a)!=="admin"||e.some(r=>String(r.href??"").replace(/^#/,"")==="/tasks")?e:[...e,{href:"/tasks",label:"Daftar Tugas",icon:"clipboard"}]}function je(e){let a=new Map;e.forEach(t=>{let s=t.parent_key||"";a.set(s,[...a.get(s)??[],t])});let r=(t=[])=>[...t].sort((s,l)=>Number(s.order??0)-Number(l.order??0)||String(s.label).localeCompare(String(l.label)));return r(a.get("")??[]).map(t=>({key:t.key,href:t.route||"#",label:t.label,icon:t.icon||"sort",isParent:!!t.is_parent,children:r(a.get(t.key)??[]).map(s=>({key:s.key,href:s.route||"#",label:s.label,icon:s.icon||"sort",children:[]}))}))}function xe(e=[]){return(Array.isArray(e)?e:[]).flatMap(a=>{let r=(Array.isArray(a?.children)?a.children:[]).filter(n=>h(n?.href)!=="");return r.length===1?[{...r[0],children:[]}]:r.length>1?[{...a,children:r}]:h(a?.href)!==""?[{...a,children:[]}]:[]})}function Ue(e,a,r){let n=D.get(e);return n?n.path===r?n.open:a?(D.delete(e),!0):(n.path=r,n.open):a}function He(e,a){let r=H(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-pill pbsb-pill--link is-active":"pbsb-pill pbsb-pill--link",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(ve(e.icon,"pbsb-icon pbsb-pill-icon"),z(e.label,"pbsb-pill-label")),_e(n,a),n}function ze(e,a,r=0){let n=de(r),t=`${a.stateKey}|${e.label??""}`,s=e.children.some(u=>H(u,a)),l=a.mode==="drawer"?"drawer":"desktop",i=`global_sidebar_${l}_group_${r}_menu`,c=Ue(t,s,a.path),d=document.createElement("div");d.className="pbsb-group",d.style.setProperty("--sb-tint",n.tint),d.style.setProperty("--sb-accent",n.accent),d.style.setProperty("--sb-ink",n.ink);let b=document.createElement("button");b.type="button",b.id=`global_sidebar_${l}_group_${r}_button`,b.title=e.label??"",b.setAttribute("aria-controls",i);let f=document.createElement("span");f.className="pbsb-chevron",f.setAttribute("aria-hidden","true"),f.append(S("chevron-down",{className:"block leading-none"})),b.append(z(e.label,"pbsb-pill-label"),f);let p=document.createElement("div");p.id=i,p.className="pbsb-children",p.setAttribute("role","group"),p.setAttribute("aria-label",e.label??""),e.children.forEach(u=>p.append($e(u,a)));let o=()=>{b.className=["pbsb-pill","pbsb-pill--group",c?"is-open":"",s?"has-active":""].filter(Boolean).join(" "),b.setAttribute("aria-expanded",c?"true":"false"),p.hidden=!c};return b.addEventListener("click",()=>{c=!c,D.set(t,{open:c,path:a.path}),o()}),o(),d.append(b,p),d}function $e(e,a){let r=H(e,a),n=document.createElement("a");return n.href=e.href,n.className=r?"pbsb-item is-active":"pbsb-item",n.title=e.label??"",r&&n.setAttribute("aria-current","page"),n.append(ve(e.icon,"pbsb-icon"),z(e.label,"pbsb-item-label")),_e(n,a),n}function H(e,a){let r=h(e?.href);return r!==""&&r===a.activeHref}function _e(e,a){a.mode==="drawer"&&e.addEventListener("click",()=>a.onNavigate?.())}function ve(e,a){let r=document.createElement("span");return r.className=a,r.setAttribute("aria-hidden","true"),r.append(S(e||"sort",{className:"block leading-none"})),r}function z(e,a){let r=document.createElement("span");return r.className=a,r.textContent=e??"",r}export{se as a,le as b,B as c,Xe as d,fa as e,ua as f};
