import{F as M,O as T,T as A,m as $,t as j}from"./chunk-HQVTB7EE.js";import{i as y}from"./chunk-23JEVT3J.js";var ne="#2d6d70",ie=[{value:"#2d6d70",label:"Hijau tua"},{value:"#1e5aa8",label:"Biru"},{value:"#0f2a4a",label:"Biru navy"},{value:"#b42318",label:"Merah"},{value:"#7a1f3d",label:"Marun"},{value:"#5b3fa0",label:"Ungu"},{value:"#c2570c",label:"Oranye"},{value:"#1f2937",label:"Hitam"}];function x(e){let t=String(e??"").trim().toLowerCase();return/^#[0-9a-f]{6}$/.test(t)?t:""}function F(e){let t=x(e);if(!t)return"dark";let[r,n,i]=[1,3,5].map(a=>{let l=parseInt(t.slice(a,a+2),16)/255;return l<=.03928?l/12.92:((l+.055)/1.055)**2.4});return .2126*r+.7152*n+.0722*i>.45?"light":"dark"}function N(e){return F(e)==="light"?"#111111":"#ffffff"}function P(e){let t=x(e);return t?`color-mix(in srgb, ${t} 58%, #000000)`:""}function z(e,t="90deg"){let r=x(e);return r?`linear-gradient(${t}, ${r} 0%, color-mix(in srgb, ${r} 82%, #000000) 55%, ${P(r)} 100%)`:""}var B="slr_header_color_style";function oe(e){let t=document.documentElement,r=x(e);if(!r){t.hasAttribute("data-slr-header")&&(t.removeAttribute("data-slr-header"),["--slr-header-bg","--slr-header-start","--slr-header-end","--slr-header-fg"].forEach(n=>t.style.removeProperty(n)));return}q(),t.style.setProperty("--slr-header-bg",z(r)),t.style.setProperty("--slr-header-start",r),t.style.setProperty("--slr-header-end",P(r)),t.style.setProperty("--slr-header-fg",N(r)),t.setAttribute("data-slr-header",F(r))}function q(){if(document.getElementById(B))return;let e=document.createElement("style");e.id=B,e.textContent=`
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
  `,document.head.append(e)}var I="pb-buyer-mobile-home-style",v=2,K="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function ce({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:i=0,favoritesExpanded:o=!1,latest:a=[],latestLoading:l=!1,favoritesFailed:d=!1,latestFailed:m=!1,search:c="",actions:b={}}={}){f();let u=document.createElement("section");u.id="byrm_page",u.className="byrm",u.dataset.ds="buyer.dashboard.mobile";let s=document.createElement("section");if(s.className="byrm-top",s.append(Y({search:c,actions:b,withFilter:!1})),r){let h=document.createElement("section");h.className="byrm-slider",h.append(r),s.append(h)}let p=document.createElement("section");return p.className="byrm-body",p.append(ee({cars:n,total:i,expanded:o,searching:!!c,failed:d,actions:b}),te({cars:a,loading:l,searching:!!c,failed:m,actions:b})),u.append(G({user:e,showroom:t,actions:b}),s,p),u}function W(e){return f(),G(e)}function be(e){return f(),Y(e)}function ue(e){return f(),S(e)}function fe(e,t,r){return f(),C(e,t,r)}function ye(e=v){f();let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function he(e){return f(),_(e)}function ge({id:e="",title:t="",subtitle:r=""}={}){f();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,n.append(i),r){let o=document.createElement("p");o.className="byrm-title__note",o.textContent=r,n.append(o)}return n}function xe({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){f();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let o=document.createElement("section");if(o.className="byrm-filters__scroll",e.forEach(a=>o.append(Q(a))),t&&o.append(t),i.append(o),n){let a=document.createElement("button");a.id="byrm_filter_button",a.type="button",a.className="byrm-filters__open",a.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let l=document.createElement("span");if(l.className="byrm-filters__open-icon",l.append(y("filter")),r){let m=document.createElement("span");m.className="byrm-search__badge",m.textContent=String(r),l.append(m)}let d=document.createElement("span");d.textContent="Filter",a.append(l,d),a.addEventListener("click",()=>n()),i.append(a)}return i}function Q({id:e,label:t,value:r="",options:n=[],onChange:i}){let o=document.createElement("label");o.className=r?"byrm-select byrm-select--active":"byrm-select";let a=document.createElement("select");a.id=e,a.className="byrm-select__input",a.setAttribute("aria-label",t);let l=document.createElement("option");l.value="",l.textContent=t,a.append(l);let d=n.map(([b])=>String(b));(r&&!d.includes(String(r))?[[r,String(r)],...n]:n).forEach(([b,u])=>{let s=document.createElement("option");s.value=String(b),s.textContent=u,a.append(s)}),a.value=String(r??""),a.addEventListener("change",()=>i?.(a.value));let c=document.createElement("span");return c.className="byrm-select__caret",c.setAttribute("aria-hidden","true"),c.append(y("chevron-down")),o.append(a,c),o}function _e({transaction:e={},status:t=null,onOpen:r=null}={}){f();let n={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let o=document.createElement("span");o.className="byrm-history__media";let a=document.createElement("img");a.src=J(n)||k(),a.alt=g(n),a.loading="lazy",a.addEventListener("error",()=>{a.src=k()},{once:!0}),o.append(a);let l=document.createElement("span");l.className="byrm-history__body";let d=document.createElement("span");d.className="byrm-history__code",d.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let m=document.createElement("span");m.className="byrm-history__title",m.textContent=g(n);let c=document.createElement("span");c.className="byrm-card__meta";let b=/^\d{4}/.exec(String(n.registration_date??""))?.[0];b&&c.append(w("settings",b));let u=Number(n.mileage_km??0);u>0&&c.append(w("gauge",`${u.toLocaleString("id-ID")} KM`));let s=document.createElement("span");s.className="byrm-history__price",s.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let p=document.createElement("span");p.className="byrm-history__foot";let h=document.createElement("span");if(h.className="byrm-history__date",h.append(y("calendar"),document.createTextNode(X(e.created_at))),p.append(h),t?.label){let E=document.createElement("span");E.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,E.textContent=t.label,p.append(E)}return l.append(d,m,c,s,p),i.append(o,l),i}function X(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function G({user:e,showroom:t,actions:r,nav:n=null}){let i=document.createElement("header");i.id="byr_profile_header",i.className="byrm-header",i.dataset.ds="buyer.dashboard.profile_header";let o=x(t?.headerColor);o&&(i.style.setProperty("--byrm-header-bg",z(o)),i.style.setProperty("--byrm-header-fg",N(o)));let a=document.createElement("button");if(a.id="byrm_brand_button",a.type="button",a.className="byrm-brand",a.setAttribute("aria-label",t?.name?`Katalog ${t.name}`:"Katalog showroom"),a.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let d=document.createElement("img");d.className="byrm-brand__logo",d.src=L(t.logoUrl),d.alt=t.name||"Logo showroom",d.addEventListener("error",()=>{d.replaceWith(...R(t))},{once:!0}),a.append(d)}else a.append(...R(t));let l=document.createElement("section");if(l.className="byrm-header__actions",e)l.append(M({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),Z({user:e,actions:r}));else{let d=document.createElement("button");d.id="byrm_login_button",d.type="button",d.className="byrm-login",d.textContent="Masuk",d.addEventListener("click",()=>r.login?.()),l.append(d)}return i.append(...[a,n,l].filter(Boolean)),i}function R(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(y("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function Z({user:e,actions:t}){let r=document.createElement("button");r.id="byrm_profile_button",r.type="button",r.className="byrm-avatar",r.setAttribute("aria-label","Buka profil buyer"),r.title="Profil",r.addEventListener("click",()=>t.navigate?.("/profile"));let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let i=document.createElement("img");i.src=L(n),i.alt="Avatar buyer",i.addEventListener("error",()=>{r.textContent=U(e)},{once:!0}),r.append(i)}else r.textContent=U(e);return r}function Y({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:i=!0}){let o=document.createElement("form");o.id="byrm_search_form",o.className="byrm-search",o.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder=n,a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label",n);let l=document.createElement("button");if(l.id="byrm_search_button",l.type="submit",l.className="byrm-search__button",l.setAttribute("aria-label","Cari"),l.append(y("search")),o.addEventListener("submit",d=>{d.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),o.append(a),t.openFilter&&i){let d=document.createElement("button");if(d.id="byrm_filter_button",d.type="button",d.className="byrm-search__button byrm-search__button--filter",d.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),d.append(y("filter")),r){let m=document.createElement("span");m.className="byrm-search__badge",m.textContent=String(r),d.append(m)}d.addEventListener("click",()=>t.openFilter()),o.append(d)}return o.append(l),o}function ee({cars:e,total:t,expanded:r,searching:n,failed:i=!1,actions:o}){let a=S({id:A,title:"Mobil Favoritmu",linkLabel:t>v&&!n?o.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:o.openFavorites??o.toggleFavorites});if(!t&&i)return a.append(_(K)),a;if(!t)return a.append(_("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),a;if(!e.length)return a.append(_("Tidak ada mobil favorit yang cocok dengan pencarian.")),a;let l=r||n?e:e.slice(0,v);return a.append(C("byrm_favorites_grid",l,o)),a}function te({cars:e,loading:t,searching:r,failed:n=!1,actions:i}){let o=S({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});if(t&&!e.length){let a=document.createElement("section");a.className="byrm-grid";for(let l=0;l<v;l+=1){let d=document.createElement("span");d.className="byrm-card byrm-card--skeleton",d.setAttribute("aria-hidden","true"),a.append(d)}return o.append(a),o}return!e.length&&n?(o.append(_(K)),o):e.length?(o.append(C("byrm_latest_grid",e.slice(0,v),i)),o):(o.append(_(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),o)}function S({id:e,title:t,linkLabel:r,onLink:n}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let a=document.createElement("h2");if(a.className="byrm-section__title",a.textContent=t,o.append(a),r){let l=document.createElement("button");l.id=`${e}_more_button`,l.type="button",l.className="byrm-section__link",l.textContent=`${r} >`,l.addEventListener("click",()=>n?.()),o.append(l)}return i.append(o),i}function C(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(i=>n.append(re(i,r))),n}function re(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${g(e)}, ${O(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let i=document.createElement("img");if(i.src=J(e)||k(),i.alt=g(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=k()},{once:!0}),n.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let p=document.createElement("span");p.className="byrm-card__sold",p.textContent="Terjual",n.append(p)}else if(t.showPromo&&D(e)>0){let p=document.createElement("span");p.className="byrm-card__sold byrm-card__promo",p.textContent=`Promo ${D(e)}%`,n.append(p)}let o=document.createElement("span");o.className="byrm-card__body";let a=document.createElement("span");a.className="byrm-card__title",a.textContent=g(e);let l=document.createElement("span");l.className="byrm-card__meta";let d=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];d&&l.append(w("settings",String(d)));let m=Number(e.mileage_km??0);m>0&&l.append(w("gauge",`${m.toLocaleString("id-ID")} KM`));let c=document.createElement("span");if(c.className="byrm-card__price",c.textContent=O(e),o.append(a,l,c),r.append(n,o),!t.toggleFavorite)return r;let b=document.createElement("section");b.className="byrm-card-wrap";let u=!!t.isFavorite?.(e),s=document.createElement("button");return s.id=`byrm_car_${e.id??"unknown"}_favorite`,s.type="button",s.className=u?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",s.setAttribute("aria-pressed",u?"true":"false"),s.setAttribute("aria-label",u?`Hapus ${g(e)} dari favorit`:`Simpan ${g(e)} ke favorit`),s.append(y("heart")),s.addEventListener("click",p=>{p.preventDefault(),p.stopPropagation(),t.toggleFavorite(e)}),b.append(r,s),b}function D(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function w(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(y(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function _(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function g(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function O(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function J(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return L(n)}function L(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function k(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function U(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function f(){if(document.getElementById(I))return;let e=document.createElement("style");e.id=I,e.textContent=`
    .byrm {
      --byrm-teal: #1f5b60;
      --byrm-gutter: 23px;
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 100dvh;
      /* Lepas dari padding konten shell buyer supaya header dan latar abu-abu
         penuh selebar layar seperti desain. */
      margin: -1rem -0.75rem -7rem;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
      color: #111111;
      background: #efefef;
    }

    @media (min-width: 640px) {
      .byrm { margin-left: -1.25rem; margin-right: -1.25rem; }
    }

    /* Wadah alert shell yang kosong masih memberi padding atas 12px; di Home
       mobile header harus menempel ke tepi atas layar seperti desain. */
    main > div:empty:has(+ #page-outlet .byrm) {
      padding-top: 0;
    }

    .byrm-header {
      position: relative;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 65px;
      padding: 0 var(--byrm-gutter);
      background: var(--byrm-header-bg, linear-gradient(90deg, #2d6d70 0%, #235a5f 55%, #183f45 100%));
      color: var(--byrm-header-fg, #ffffff);
    }

    .byrm-brand {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      max-width: 62%;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--byrm-header-fg, #ffffff);
      cursor: pointer;
    }

    .byrm-brand__logo {
      display: block;
      max-width: 100%;
      height: 26px;
      object-fit: contain;
      object-position: left center;
    }

    .byrm-brand__icon {
      display: inline-flex;
      flex-shrink: 0;
      font-size: 27px;
      line-height: 1;
    }

    .byrm-brand__name {
      display: -webkit-box;
      overflow: hidden;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      max-width: 100%;
      max-width: 8.6em;
      font-size: 13px;
      font-weight: 800;
      line-height: 0.92;
      letter-spacing: 0.01em;
      text-align: left;
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }

    .byrm-header__actions {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      gap: 12px;
    }

    .byrm-header .pb-notification-bell__button {
      position: relative;
      width: 26px;
      height: 26px;
      min-width: 0;
      min-height: 0;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: var(--byrm-header-fg, #ffffff);
    }

    .byrm-header .pb-notification-bell__icon {
      font-size: 18px;
      width: auto;
      height: auto;
      color: var(--byrm-header-fg, #ffffff);
    }

    .byrm-header .pb-notification-bell__badge {
      position: absolute;
      top: -2px;
      right: -1px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 11px;
      width: auto;
      height: 11px;
      padding: 0 2px;
      border: 1px solid #ffffff;
      border-radius: 999px;
      background: #e11d2e;
      font-size: 0;
      line-height: 1;
    }

    .byrm-header .pb-notification-bell__badge::after {
      content: attr(data-count);
      font-size: 6.5px;
      font-weight: 800;
      color: #ffffff;
    }

    .byrm-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 33px;
      height: 33px;
      overflow: hidden;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: #d9e6e7;
      color: var(--byrm-teal);
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .byrm-avatar img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .byrm-top {
      display: grid;
      gap: 20px;
      padding: 19px 0 22px;
      background: #ffffff;
    }

    .byrm-search {
      position: relative;
      display: flex;
      align-items: center;
      height: 39px;
      margin: 0 var(--byrm-gutter);
      border: 1.5px solid #737373;
      border-radius: 999px;
      background: #ffffff;
    }

    .byrm-search__input {
      flex: 1;
      min-width: 0;
      height: 100%;
      padding: 0 8px 0 24px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      font: inherit;
      font-size: 12.5px;
      font-weight: 400;
      color: #111111;
      outline: none;
      -webkit-appearance: none;
      appearance: none;
    }

    .byrm-search__input::placeholder { color: #b3b3b3; opacity: 1; }
    .byrm-search__input::-webkit-search-decoration { -webkit-appearance: none; }

    .byrm-search:focus-within { border-color: var(--byrm-teal); }

    .byrm-search__button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 100%;
      margin-right: 6px;
      padding: 0;
      border: 0;
      background: transparent;
      color: #bdbdbd;
      font-size: 19px;
      cursor: pointer;
    }

    .byrm-slider .pb-slider-banner {
      aspect-ratio: auto;
      height: 144px;
      min-height: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item {
      flex-basis: calc(100% - (var(--byrm-gutter) * 2));
      border-radius: 12px;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item-before-active,
    .byrm-slider .pb-slider-banner .pb-slider-item-after-active {
      border-radius: 12px;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item-active {
      box-shadow: none;
    }

    .byrm-slider .pb-slider-banner .pb-slider-track {
      gap: 14px;
    }

    .byrm-slider .pb-slider-banner .pb-slider-dots {
      display: none;
    }

    .byrm-body {
      display: grid;
      flex: 1;
      align-content: start;
      gap: 22px;
      padding: 20px var(--byrm-gutter) 120px;
      background: #efefef;
    }

    .byrm-section {
      display: grid;
      gap: 7px;
      min-width: 0;
      scroll-margin-top: 12px;
    }

    .byrm-section__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-width: 0;
    }

    .byrm-section__title {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.2;
      color: #111111;
    }

    .byrm-section__link {
      flex-shrink: 0;
      padding: 4px 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: 11.5px;
      font-weight: 400;
      line-height: 1.2;
      color: #111111;
      cursor: pointer;
    }

    .byrm-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .byrm-card {
      display: grid;
      grid-template-rows: auto 1fr;
      min-width: 0;
      overflow: hidden;
      padding: 0;
      border: 0;
      border-radius: 10px;
      background: #ffffff;
      text-align: left;
      color: inherit;
      cursor: pointer;
      font: inherit;
    }

    .byrm-card:focus-visible { outline: 2px solid var(--byrm-teal); outline-offset: 2px; }

    .byrm-card--skeleton {
      height: 142px;
      background: linear-gradient(90deg, #f6f6f6 0%, #ffffff 50%, #f6f6f6 100%);
      background-size: 200% 100%;
      animation: byrmShimmer 1.2s ease-in-out infinite;
    }

    @keyframes byrmShimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }

    .byrm-card__media {
      position: relative;
      display: block;
      aspect-ratio: 149 / 80;
      overflow: hidden;
      background: #e5e7eb;
    }

    .byrm-card__media img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .byrm-card__sold {
      position: absolute;
      top: 6px;
      left: 6px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(17, 17, 17, 0.78);
      color: #ffffff;
      font-size: 8px;
      font-weight: 700;
    }

    /* Mobil terjual (desain Favorit): foto abu-abu dan lingkaran putih
       "Terjual" di tengah foto. */
    .byrm-card--sold .byrm-card__media img { filter: grayscale(1); }

    .byrm-card--sold .byrm-card__sold {
      top: 50%;
      left: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      padding: 0;
      background: rgba(255, 255, 255, 0.78);
      color: #111111;
      font-size: 10px;
      font-weight: 500;
      transform: translate(-50%, -50%);
    }

    /* Blok judul putih (Favorit, Riwayat Pembelian). */
    .byrm-title {
      display: grid;
      align-content: center;
      gap: 2px;
      min-height: 78px;
      padding: 16px var(--byrm-gutter);
      background: #ffffff;
    }

    .byrm-title__text {
      margin: 0;
      font-size: 16.5px;
      font-weight: 800;
      line-height: 1.2;
      color: #111111;
    }

    .byrm-title__note {
      margin: 0;
      font-size: 12px;
      line-height: 1.3;
      color: #222222;
    }

    /* Baris filter katalog: satu baris pil yang bisa digeser (Merk, Tahun,
       Transmisi, lalu jenis mobil) dan tombol Filter yang diam di kanan. */
    .byrm-filters {
      display: flex;
      align-items: stretch;
      min-width: 0;
      padding-left: var(--byrm-gutter);
    }

    .byrm-filters__scroll {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: 8px;
      min-width: 0;
      overflow-x: auto;
      padding: 2px 12px 2px 0;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .byrm-filters__scroll::-webkit-scrollbar { display: none; }

    .byrm-filters__open {
      display: inline-flex;
      flex: 0 0 auto;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      width: 62px;
      padding: 0 4px;
      border: 0;
      border-left: 1px solid #ececec;
      border-radius: 10px 0 0 10px;
      background: #ffffff;
      box-shadow: -6px 0 10px -6px rgba(15, 23, 42, 0.18);
      color: var(--byrm-teal);
      font: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      cursor: pointer;
    }

    .byrm-filters__open-icon { position: relative; display: inline-flex; font-size: 16px; }
    .byrm-filters__open .byrm-search__badge { top: -5px; right: -10px; background: #e11d48; }

    /* Pil pilihan (Merk/Tahun/Transmisi). */
    .byrm-select {
      position: relative;
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      height: 36px;
      border-radius: 8px;
      background: #f2f3f5;
      color: #1f2937;
    }

    .byrm-select--active { background: #e6f0f0; color: var(--byrm-teal); }

    .byrm-select__input {
      width: auto;
      min-width: 78px;
      max-width: 140px;
      height: 100%;
      padding: 0 28px 0 13px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 12.5px;
      font-weight: 500;
      text-overflow: ellipsis;
      outline: none;
      cursor: pointer;
      field-sizing: content;
      -webkit-appearance: none;
      appearance: none;
    }

    .byrm-select--active .byrm-select__input { font-weight: 700; }
    .byrm-select__input:focus-visible { box-shadow: 0 0 0 2px var(--byrm-teal); }
    .byrm-select__input option { color: #111111; background: #ffffff; font-weight: 400; }

    .byrm-select__caret {
      position: absolute;
      right: 11px;
      display: inline-flex;
      color: #6b7280;
      font-size: 9px;
      line-height: 1;
      pointer-events: none;
    }

    .byrm-select--active .byrm-select__caret { color: var(--byrm-teal); }

    /* Tombol jenis mobil di dalam baris filter: pil polos tanpa ikon,
       bentuknya sama dengan pil pilihan. */
    .byrm-filters .byrm-types { display: contents; }

    .byrm-filters .byrm-type {
      height: 36px;
      padding: 0 15px;
      border: 0;
      border-radius: 8px;
      background: #f2f3f5;
      color: #1f2937;
      font-size: 12.5px;
      font-weight: 500;
    }

    .byrm-filters .byrm-type__icon { display: none; }

    .byrm-filters .byrm-type--active {
      background: #e6f0f0;
      color: var(--byrm-teal);
      font-weight: 700;
    }

    /* Kartu Riwayat Pembelian. */
    .byrm-history-list { display: grid; gap: 12px; }

    .byrm-history {
      display: grid;
      grid-template-columns: 118px minmax(0, 1fr);
      gap: 14px;
      align-items: center;
      width: 100%;
      padding: 6px 12px 6px 6px;
      border: 0;
      border-radius: 9px;
      background: #ffffff;
      color: #111111;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .byrm-history:focus-visible { outline: 2px solid var(--byrm-teal); outline-offset: 2px; }

    .byrm-history__media {
      display: block;
      aspect-ratio: 118 / 100;
      overflow: hidden;
      border-radius: 9px;
      background: #e5e7eb;
    }

    .byrm-history__media img { display: block; width: 100%; height: 100%; object-fit: cover; }

    .byrm-history__body { display: grid; gap: 1px; min-width: 0; }

    .byrm-history__code {
      overflow: hidden;
      margin-bottom: 4px;
      color: #8a8a8a;
      font-size: 9.5px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .byrm-history__title {
      overflow: hidden;
      font-size: 14px;
      font-weight: 800;
      line-height: 1.2;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .byrm-history__price { font-size: 14px; font-weight: 800; line-height: 1.25; }

    .byrm-history__foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 4px 8px;
      margin-top: 7px;
    }

    .byrm-history__date {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #8a8a8a;
      font-size: 10px;
    }

    .byrm-history__date i { font-size: 11px; }

    .byrm-history__status {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
      white-space: nowrap;
    }

    .byrm-history__status--success { background: #e3f4ea; color: #166534; }
    .byrm-history__status--warning { background: #fdf1d8; color: #92400e; }
    .byrm-history__status--danger { background: #fde4e4; color: #b91c1c; }
    .byrm-history__status--neutral { background: #eceff1; color: #475569; }

    .byrm-card__body {
      display: grid;
      align-content: start;
      gap: 1px;
      min-width: 0;
      padding: 7px 12px 11px;
    }

    .byrm-card__title {
      overflow: hidden;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: #111111;
    }

    .byrm-card__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 8px;
      min-height: 11px;
      font-size: 8px;
      font-weight: 400;
      line-height: 1.3;
      color: #737373;
    }

    .byrm-card__meta-item {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      white-space: nowrap;
    }

    .byrm-card__meta-icon {
      font-size: 6.5px;
      color: #8a8a8a;
    }

    .byrm-card__price {
      overflow: hidden;
      margin-top: 1px;
      font-size: 13.5px;
      font-weight: 800;
      line-height: 1.25;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: #111111;
    }

    /* HP sangat kecil: harga ratusan juta tetap terbaca utuh. */
    @media (max-width: 359px) {
      .byrm-card__body { padding-left: 9px; padding-right: 9px; }
      .byrm-card__price { font-size: 12px; letter-spacing: -0.01em; }
    }

    .byrm-empty {
      margin: 0;
      padding: 14px 16px;
      border-radius: 10px;
      background: #ffffff;
      font-size: 11px;
      line-height: 1.5;
      color: #6b6b6b;
    }

    .byrm-login {
      height: 30px;
      padding: 0 16px;
      border: 1px solid rgba(255, 255, 255, 0.7);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .byrm-search__button--filter {
      position: relative;
      width: 34px;
      margin-right: 0;
      font-size: 15px;
    }

    .byrm-search__button--filter + .byrm-search__button {
      width: 38px;
    }

    .byrm-search__badge {
      position: absolute;
      top: 6px;
      right: 2px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 13px;
      height: 13px;
      padding: 0 3px;
      border-radius: 999px;
      background: var(--byrm-teal);
      color: #ffffff;
      font-size: 8px;
      font-weight: 800;
    }

    .byrm-card-wrap {
      position: relative;
      display: grid;
      min-width: 0;
    }

    .byrm-card__heart {
      position: absolute;
      top: 5px;
      right: 5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.92);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.16);
      color: #c4c4c4;
      font-size: 9px;
      cursor: pointer;
    }

    /* Tombolnya kecil, tapi area sentuhnya tetap sekitar 32px. */
    .byrm-card__heart::before {
      content: "";
      position: absolute;
      inset: -6px;
    }

    .byrm-card__heart--active { color: #e11d48; }

    /* Tombol jenis mobil (katalog showroom versi HP, pengganti slider). */
    .byrm-types {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 0 var(--byrm-gutter) 2px;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .byrm-types::-webkit-scrollbar { display: none; }

    .byrm-type {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 7px;
      height: 36px;
      padding: 0 14px 0 5px;
      border: 1px solid #e3e7ea;
      border-radius: 999px;
      background: #ffffff;
      color: #1f2937;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
    }

    .byrm-type__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border-radius: 999px;
      background: #e8f1f1;
      color: var(--byrm-teal);
      font-size: 11px;
    }

    .byrm-type--active {
      border-color: var(--byrm-teal);
      background: var(--byrm-teal);
      color: #ffffff;
    }

    .byrm-type--active .byrm-type__icon {
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
    }

    .byrm-card__promo { background: #e11d48; }

    .byrm-sort {
      position: relative;
      flex-shrink: 0;
    }

    .byrm-sort__menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      z-index: 20;
      display: grid;
      min-width: 132px;
      padding: 4px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #ffffff;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
    }

    .byrm-sort__menu[hidden] { display: none; }

    .byrm-sort__option {
      padding: 8px 10px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      font: inherit;
      font-size: 11.5px;
      text-align: left;
      color: #111111;
      cursor: pointer;
    }

    .byrm-sort__option[aria-checked="true"] {
      background: #eef5f5;
      color: var(--byrm-teal);
      font-weight: 700;
    }

    .byrm-more {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding-top: 4px;
    }

    .byrm-more__button {
      height: 36px;
      padding: 0 22px;
      border: 1.5px solid var(--byrm-teal);
      border-radius: 999px;
      background: #ffffff;
      color: var(--byrm-teal);
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .byrm-more__button:disabled { opacity: 0.6; cursor: default; }

    .byrm-more__note {
      margin: 0;
      font-size: 11px;
      color: #8a8a8a;
    }

    /* Katalog publik showroom: halaman ini tidak berada di shell buyer, jadi
       tidak perlu menetralkan padding shell itu. Header shell publik (logo +
       Login) diganti header hijau milik halaman ini. */
    .byrm--public {
      margin: 0;
      min-height: 100dvh;
    }

    body:has(.byrm--public) header[data-ds="shell.public.header"],
    body:has(.byrm--public) [data-ds="shell.public.root"] > div:empty {
      display: none !important;
    }

    .byrm-header__nav { display: none; }

    /* Halaman Favorit dan Riwayat di layar lebar: menu desktop buyer yang
       lama tetap dipakai (desain desktop menyusul), jadi header hijau
       disembunyikan dan isinya ditaruh dalam kartu. */
    @media (min-width: 768px) {
      .byrm--app {
        min-height: 0;
        margin: 16px 0 0;
        overflow: hidden;
        border-radius: 24px;
      }
      .byrm--app .byrm-header { display: none; }
      .byrm--app .byrm-title { padding: 20px 28px; }
      .byrm--app .byrm-body { padding-left: 28px; padding-right: 28px; padding-bottom: 28px; }
      .byrm--app .byrm-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
      .byrm--app .byrm-history-list { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
    }

    /* Layar tablet/desktop: gaya yang sama, dilebarkan. Isi dibatasi 1200px
       di tengah lewat --byrm-gutter, kartu 3-4 per baris, dan menu kapsul
       bawah (tersembunyi mulai md) pindah ke header. */
    @media (min-width: 768px) {
      .byrm--public {
        --byrm-gutter: max(32px, calc((100% - 1200px) / 2));
      }

      .byrm--public .byrm-header {
        height: 76px;
        gap: 24px;
      }

      .byrm--public .byrm-brand { max-width: 260px; }
      .byrm--public .byrm-brand__logo { height: 36px; }
      .byrm--public .byrm-brand__name { font-size: 15px; max-width: 12em; }

      .byrm--public .byrm-header__nav {
        display: flex;
        flex: 1;
        justify-content: center;
        gap: 4px;
        min-width: 0;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item {
        display: inline-flex;
        grid-auto-flow: column;
        align-items: center;
        gap: 8px;
        height: 38px;
        padding: 0 14px;
        border-radius: 999px;
        color: var(--byrm-header-fg, #ffffff);
        opacity: 0.9;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item:hover {
        background: color-mix(in srgb, var(--byrm-header-fg, #ffffff) 12%, transparent);
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item--active {
        background: color-mix(in srgb, var(--byrm-header-fg, #ffffff) 18%, transparent);
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__icon {
        width: auto;
        height: auto;
        font-size: 15px;
        color: inherit;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__label {
        max-width: none;
        overflow: visible;
        font-size: 13px;
        font-weight: 600;
        color: inherit;
      }

      .byrm--public .byrm-avatar { width: 38px; height: 38px; font-size: 13px; }
      .byrm--public .byrm-login { height: 36px; padding: 0 20px; font-size: 13px; }

      .byrm--public .byrm-top {
        gap: 24px;
        padding: 26px 0 30px;
      }

      .byrm--public .byrm-search { height: 48px; }
      .byrm--public .byrm-search__input { font-size: 14px; padding-left: 28px; }
      .byrm--public .byrm-search__button { font-size: 20px; }
      .byrm--public .byrm-search__button--filter { font-size: 17px; }

      /* Rasio banner sama dengan di HP (344 x 144, sekitar 2,4 : 1) supaya
         gambar slider tidak terpotong. */
      .byrm--public .byrm-slider .pb-slider-banner {
        height: calc(min(100vw - 64px, 1200px) / 2.39);
        max-height: 470px;
      }

      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item,
      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item-before-active,
      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item-after-active {
        border-radius: 18px;
      }

      .byrm--public .byrm-body {
        gap: 32px;
        padding-top: 32px;
        padding-bottom: 64px;
      }

      .byrm--public .byrm-section { gap: 12px; }
      .byrm--public .byrm-section__title { font-size: 18px; }
      .byrm--public .byrm-section__link { font-size: 13px; }

      .byrm--public .byrm-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 20px;
      }

      .byrm--public .byrm-card { border-radius: 14px; transition: box-shadow 160ms ease, transform 160ms ease; }
      .byrm--public .byrm-card:hover { box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1); transform: translateY(-2px); }
      .byrm--public .byrm-card--skeleton { height: 260px; }
      .byrm--public .byrm-card__body { gap: 3px; padding: 12px 16px 16px; }
      .byrm--public .byrm-card__title { font-size: 16px; }
      .byrm--public .byrm-card__meta { font-size: 11.5px; gap: 2px 12px; }
      .byrm--public .byrm-card__meta-icon { font-size: 9px; }
      .byrm--public .byrm-card__price { font-size: 18px; }
      .byrm--public .byrm-card__sold { top: 10px; left: 10px; padding: 3px 10px; font-size: 11px; }
      .byrm--public .byrm-card--sold .byrm-card__sold { top: 50%; left: 50%; width: 72px; height: 72px; padding: 0; font-size: 13px; }
      .byrm--public .byrm-filters { gap: 12px; }
      .byrm--public .byrm-select { flex: 0 1 200px; height: 40px; }
      .byrm--public .byrm-select__input { font-size: 13.5px; padding-left: 16px; }
      .byrm--public .byrm-card__heart { top: 10px; right: 10px; width: 34px; height: 34px; font-size: 15px; }
      .byrm--public .byrm-empty { padding: 20px 22px; font-size: 13px; }
      .byrm--public .byrm-more__button { height: 42px; padding: 0 28px; font-size: 13px; }
      .byrm--public .byrm-more__note { font-size: 12px; }
      .byrm--public .byrm-sort__option { font-size: 13px; }
    }

    @media (min-width: 768px) and (max-width: 1023px) {
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    }

    @media (min-width: 1100px) {
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var V="pb-buyer-mobile-themed-bar-style",H={path:null,showroom:null};function ze({id:e="",actions:t={},flush:r=!1}={}){ae();let n=document.createElement("section");n.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(n.id=e);let i=j.user(),o=$(i),a=l=>{n.querySelectorAll("*").forEach(d=>d.dispose?.()),n.replaceChildren(W({user:i??{},showroom:l,actions:t}))};return H.path===o?(a(H.showroom),n):(a(null),T().then(l=>{H={path:o,showroom:l},l&&a(l)}).catch(()=>{}),n)}function ae(){if(document.getElementById(V))return;let e=document.createElement("style");e.id=V,e.textContent=`
    /* Selebar layar walau halamannya dibatasi 430px di tengah. */
    .byrm.byrm-bar {
      width: 100vw;
      min-width: 0;
      min-height: 0;
      margin: -1rem calc(50% - 50vw) 0;
      background: transparent;
    }
    .byrm.byrm-bar--flush { margin-top: 0; }
    @media (min-width: 768px) {
      .byrm.byrm-bar { display: none; }
    }
  `,document.head.append(e)}export{ne as a,ie as b,x as c,F as d,N as e,z as f,oe as g,ce as h,W as i,be as j,ue as k,fe as l,ye as m,he as n,ge as o,xe as p,_e as q,ze as r};
