import{d as F,n as X,p as ie,t as ae}from"./chunk-DZ5CMJ5N.js";import{c as ee,e as te,f as re}from"./chunk-XXN7HEH4.js";import{b as ne}from"./chunk-VQJS7IGC.js";import{g as V,h as Z,m as Q,o as z,v as S}from"./chunk-DK2WNUUH.js";import{b as J,f as B}from"./chunk-TL6XG2C6.js";import{c as _}from"./chunk-XX6NXZGY.js";function oe(e=z.role()){if(e==="buyer"){let t=z.sessionUser(),r=Q(t)||Z(t);return r?`/${encodeURIComponent(r)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=J.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return"/"}var le="pb-profile-menu-style",M="pb-profile-menu-root",de=264;function me(e,{getUser:t,getRole:r,idPrefix:o="global"}){Se();let i=`${o}_profile_menu`,a=null,n=null,l=!1,p=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",i);let u=()=>{if(a){m();return}f()};return e.addEventListener("click",u),{close:m,dispose(){m({restoreFocus:!1}),e.removeEventListener("click",u)}};function f(){let s=ze();a=document.createElement("div"),a.className="pb-profile-menu";let d=document.createElement("button");d.type="button",d.className="pb-profile-menu__backdrop",d.tabIndex=-1,d.setAttribute("aria-hidden","true"),d.addEventListener("click",()=>m()),n=h(),a.append(d,n),s.append(a),q(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>a?.classList.add("is-open")),k()?.focus({preventScroll:!0});let y=E=>b(E),g=()=>q(),x=()=>m({restoreFocus:!1});document.addEventListener("keydown",y,!0),window.addEventListener("resize",g,{passive:!0}),window.addEventListener("scroll",g,{passive:!0,capture:!0}),window.addEventListener("popstate",x),p=[()=>document.removeEventListener("keydown",y,!0),()=>window.removeEventListener("resize",g),()=>window.removeEventListener("scroll",g,{capture:!0}),()=>window.removeEventListener("popstate",x)]}function m({restoreFocus:s=!0}={}){a&&(p.forEach(d=>d()),p=[],a.remove(),a=null,n=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),s&&e.isConnected&&e.focus({preventScroll:!0}))}function h(){let s=t?.()??null,d=document.createElement("div");d.className="pb-profile-menu__panel";let y=document.createElement("span");y.className="pb-profile-menu__pointer",y.setAttribute("aria-hidden","true");let g=document.createElement("div");g.className="pb-profile-menu__who";let x=document.createElement("strong");x.className="pb-profile-menu__name",x.id=`${i}_name`,x.textContent=String(s?.name??"").trim()||"Akun saya";let E=document.createElement("span");E.className="pb-profile-menu__email",E.textContent=String(s?.email??"").trim();let A=document.createElement("div");A.className="pb-profile-menu__who-text",A.append(x),E.textContent&&A.append(E),g.append(Ee(s),A);let N=document.createElement("div");N.id=i,N.className="pb-profile-menu__items",N.setAttribute("role","menu"),N.setAttribute("aria-labelledby",x.id);let R=pe({id:`${o}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{m({restoreFocus:!1}),F("/profile")}}),j=document.createElement("div");j.className="pb-profile-menu__sep",j.setAttribute("role","separator");let I=pe({id:`${o}_profile_menu_logout`,icon:"logout",label:l?"Memproses...":"Logout",danger:!0,onClick:()=>c(I)});return I.disabled=l,N.append(R,j,I),d.append(y,g,N),d}async function c(s){if(l)return;l=!0,s.disabled=!0,s.querySelector(".pb-profile-menu__label").textContent="Memproses...";let d=oe(r?.());try{await ne.logout(),l=!1,m({restoreFocus:!1}),B("Logout berhasil.",{type:"success"}),F(d)}catch(y){l=!1,s.isConnected&&(s.disabled=!1,s.querySelector(".pb-profile-menu__label").textContent="Logout"),B(y?.message||"Logout gagal.",{type:"error"})}}function b(s){if(!n)return;let d=w(),y=d.indexOf(document.activeElement);if(s.key==="Escape"){s.preventDefault(),s.stopPropagation(),m();return}if(s.key==="Tab"){s.preventDefault(),m();return}if(s.key==="ArrowDown"||s.key==="ArrowUp"){if(s.preventDefault(),d.length===0)return;let g=s.key==="ArrowDown"?1:-1,x=y<0?0:(y+g+d.length)%d.length;d[x].focus();return}(s.key==="Home"||s.key==="End")&&(s.preventDefault(),d[s.key==="Home"?0:d.length-1]?.focus())}function w(){return n?[...n.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function k(){return w()[0]??null}function q(){if(!n||!e.isConnected)return;let s=e.getBoundingClientRect(),d=window.innerWidth||document.documentElement.clientWidth||0,y=12,g=Math.min(de,d-y*2),x=Math.max(y,d-y-g),E=se(s.right+4-g,y,x),A=Math.max(y,s.bottom+10),N=s.left+s.width/2,R=se(E+g-N-6,14,Math.max(14,g-26));n.style.setProperty("--pbpm-top",`${Math.round(A)}px`),n.style.setProperty("--pbpm-left",`${Math.round(E)}px`),n.style.setProperty("--pbpm-width",`${Math.round(g)}px`),n.style.setProperty("--pbpm-pointer-right",`${Math.round(R)}px`)}}function pe({id:e,icon:t,label:r,danger:o=!1,onClick:i}){let a=document.createElement("button");a.type="button",a.id=e,a.className=`pb-profile-menu__item${o?" is-danger":""}`,a.setAttribute("role","menuitem");let n=document.createElement("span");n.className="pb-profile-menu__icon",n.append(_(t,{className:"block leading-none"}));let l=document.createElement("span");return l.className="pb-profile-menu__label",l.textContent=r,a.append(n,l),a.addEventListener("click",i),a}function Ee(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",o=()=>{t.textContent=Ne(e)};if(r){let i=document.createElement("img");i.src=r,i.alt="",i.addEventListener("error",o,{once:!0}),t.append(i)}else o();return t}function Ne(e){let t=String(e?.name??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function se(e,t,r){return Math.min(Math.max(e,t),r)}function ze(){let e=document.getElementById(M);return e||(e=document.createElement("div"),e.id=M,document.body.append(e)),e}function Se(){if(document.getElementById(le))return;let e=document.createElement("style");e.id=le,e.textContent=`
    #${M} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${M}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${de}px);
      pointer-events: auto; border: 1px solid #e5e7eb; border-radius: 16px; background: #fff; color: #111827;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);
      opacity: 0; transform: translateY(-6px); transform-origin: top right;
      transition: opacity 160ms ease, transform 160ms ease;
    }
    .pb-profile-menu.is-open .pb-profile-menu__backdrop { opacity: 1; }
    .pb-profile-menu.is-open .pb-profile-menu__panel { opacity: 1; transform: none; }
    .pb-profile-menu__pointer {
      position: absolute; top: -6px; right: var(--pbpm-pointer-right, 22px); width: 12px; height: 12px;
      border-left: 1px solid #e5e7eb; border-top: 1px solid #e5e7eb; border-top-left-radius: 3px;
      background: #fff; transform: rotate(45deg);
    }
    .pb-profile-menu__who {
      position: relative; display: flex; align-items: center; gap: 0.75rem; min-width: 0;
      padding: 14px 16px 12px; border-bottom: 1px solid #f1f5f9;
    }
    .pb-profile-menu__avatar {
      display: inline-flex; flex-shrink: 0; width: 2.5rem; height: 2.5rem; align-items: center; justify-content: center;
      overflow: hidden; border-radius: 999px; background: var(--pb-surface-muted, #f1f5f9);
      color: var(--pb-brand-secondary, #17698f); font-size: 0.75rem; font-weight: 800;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
    }
    .pb-profile-menu__avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .pb-profile-menu__who-text { display: grid; gap: 2px; min-width: 0; }
    .pb-profile-menu__name {
      overflow: hidden; color: #111827; font-size: 0.875rem; font-weight: 700; line-height: 1.25;
      text-overflow: ellipsis; white-space: nowrap;
    }
    .pb-profile-menu__email {
      overflow: hidden; color: #64748b; font-size: 0.75rem; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap;
    }
    .pb-profile-menu__items { display: grid; gap: 2px; padding: 6px; }
    .pb-profile-menu__item {
      display: flex; width: 100%; min-height: 2.75rem; align-items: center; gap: 0.75rem; padding: 0 0.625rem;
      border: 0; border-radius: 10px; background: transparent; color: #1f2937; cursor: pointer;
      font: inherit; font-size: 0.875rem; font-weight: 600; text-align: left;
      transition: background 140ms ease, color 140ms ease;
    }
    .pb-profile-menu__item:hover { background: #f1f5f9; }
    .pb-profile-menu__item:focus { outline: none; }
    .pb-profile-menu__item:focus-visible { background: #f1f5f9; box-shadow: 0 0 0 2px var(--pb-form-focus, #93c5fd); }
    .pb-profile-menu__item:disabled { cursor: wait; opacity: 0.65; }
    .pb-profile-menu__icon {
      display: inline-flex; flex-shrink: 0; width: 2rem; height: 2rem; align-items: center; justify-content: center;
      border-radius: 9px; background: #f1f5f9; color: var(--pb-brand-secondary, #17698f); font-size: 0.875rem;
    }
    .pb-profile-menu__item:hover .pb-profile-menu__icon { background: #e2e8f0; }
    .pb-profile-menu__item.is-danger { color: #b91c1c; }
    .pb-profile-menu__item.is-danger .pb-profile-menu__icon { background: #fef2f2; color: #dc2626; }
    .pb-profile-menu__item.is-danger:hover, .pb-profile-menu__item.is-danger:focus-visible { background: #fef2f2; }
    .pb-profile-menu__item.is-danger:hover .pb-profile-menu__icon { background: #fee2e2; }
    .pb-profile-menu__sep { height: 1px; margin: 2px 6px; background: #f1f5f9; }
    @media (prefers-reduced-motion: reduce) {
      .pb-profile-menu__backdrop, .pb-profile-menu__panel { transition: none; }
    }
  `,document.head.append(e)}var Ce=/^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function O(e,t=640){let r=String(e??"").trim();return t!==640&&t!==1280?r:Ce.test(r)?`${r}?w=${t}`:r}var ce="pb-buyer-mobile-home-style",L=2,he="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function rt({user:e=null,showroom:t=null,slider:r=null,favorites:o=[],favoritesTotal:i=0,favoritesExpanded:a=!1,latest:n=[],latestLoading:l=!1,favoritesLoading:p=!1,favoritesFailed:u=!1,latestFailed:f=!1,search:m="",actions:h={}}={}){v();let c=document.createElement("section");c.id="byrm_page",c.className="byrm",c.dataset.ds="buyer.dashboard.mobile";let b=document.createElement("section");if(b.className="byrm-top",b.append(we({search:m,actions:h,withFilter:!1})),r){let k=document.createElement("section");k.className="byrm-slider",k.append(r),b.append(k)}let w=document.createElement("section");return w.className="byrm-body",w.append(Me({cars:o,total:i,expanded:a,searching:!!m,loading:p,failed:u,actions:h}),He({cars:n,loading:l,searching:!!m,failed:f,actions:h})),c.append(_e({user:e,showroom:t,actions:h}),b,w),c}var H=Object.freeze({});function D(e,t){return t?e&&e!==H&&e.id===t.id?e:t:e??H}function xe(e){return v(),_e(e)}function nt(e){return v(),we(e)}function it(e){return v(),W(e)}function at(e,t,r){return v(),K(e,t,r)}function ot(e=L){return v(),U(e)}function U(e){let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let o=document.createElement("span");o.className="byrm-card byrm-card--skeleton",o.setAttribute("aria-hidden","true"),t.append(o)}return t}function lt(e){return v(),$(e)}function pt({id:e="",title:t="",subtitle:r=""}={}){v();let o=document.createElement("section");e&&(o.id=e),o.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,o.append(i),r){let a=document.createElement("p");a.className="byrm-title__note",a.textContent=r,o.append(a)}return o}function st({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:o=null}={}){v();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let a=document.createElement("section");if(a.className="byrm-filters__scroll",e.forEach(n=>a.append(Ae(n))),t&&a.append(t),i.append(a),o){let n=document.createElement("button");n.id="byrm_filter_button",n.type="button",n.className="byrm-filters__open",n.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let l=document.createElement("span");if(l.className="byrm-filters__open-icon",l.append(_("filter")),r){let u=document.createElement("span");u.className="byrm-search__badge",u.textContent=String(r),l.append(u)}let p=document.createElement("span");p.textContent="Filter",n.append(l,p),n.addEventListener("click",()=>o()),i.append(n)}return i}function Ae({id:e,label:t,value:r="",options:o=[],onChange:i}){let a=document.createElement("label");a.className=r?"byrm-select byrm-select--active":"byrm-select";let n=document.createElement("select");n.id=e,n.className="byrm-select__input",n.setAttribute("aria-label",t);let l=document.createElement("option");l.value="",l.textContent=t,n.append(l);let p=o.map(([m])=>String(m));(r&&!p.includes(String(r))?[[r,String(r)],...o]:o).forEach(([m,h])=>{let c=document.createElement("option");c.value=String(m),c.textContent=h,n.append(c)}),n.value=String(r??""),n.addEventListener("change",()=>i?.(n.value));let f=document.createElement("span");return f.className="byrm-select__caret",f.setAttribute("aria-hidden","true"),f.append(_("chevron-down")),a.append(n,f),a}function dt({transaction:e={},status:t=null,onOpen:r=null}={}){v();let o={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let a=document.createElement("span");a.className="byrm-history__media";let n=document.createElement("img");n.src=O(ve(o),640)||T(),n.alt=C(o),n.loading="lazy",n.addEventListener("error",()=>{n.src=T()},{once:!0}),a.append(n);let l=document.createElement("span");l.className="byrm-history__body";let p=document.createElement("span");p.className="byrm-history__code",p.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let u=document.createElement("span");u.className="byrm-history__title",u.textContent=C(o);let f=document.createElement("span");f.className="byrm-card__meta";let m=/^\d{4}/.exec(String(o.registration_date??""))?.[0];m&&f.append(P("settings",m));let h=Number(o.mileage_km??0);h>0&&f.append(P("gauge",`${h.toLocaleString("id-ID")} KM`));let c=document.createElement("span");c.className="byrm-history__price",c.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let b=document.createElement("span");b.className="byrm-history__foot";let w=document.createElement("span");if(w.className="byrm-history__date",w.append(_("calendar"),document.createTextNode(Le(e.created_at))),b.append(w),t?.label){let k=document.createElement("span");k.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,k.textContent=t.label,b.append(k)}return l.append(p,u,f,c,b),i.append(a,l),i}function Le(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function _e({user:e,showroom:t,actions:r,nav:o=null}){let i=document.createElement("header");if(i.id="byr_profile_header",i.className="byrm-header",i.dataset.ds="buyer.dashboard.profile_header",t==null)return i.classList.add("byrm-header--pending"),i.setAttribute("aria-busy","true"),i;let a=ee(t?.headerColor);a&&(i.style.setProperty("--byrm-header-bg",re(a)),i.style.setProperty("--byrm-header-fg",te(a)));let n=document.createElement("button");if(n.id="byrm_brand_button",n.type="button",n.className="byrm-brand",n.setAttribute("aria-label",t?.name?`Katalog ${t.name}`:"Katalog showroom"),n.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let p=document.createElement("img");p.className="byrm-brand__logo",p.src=G(t.logoUrl),p.alt=t.name||"Logo showroom",p.addEventListener("error",()=>{p.replaceWith(...be(t))},{once:!0}),n.append(p)}else n.append(...be(t));let l=document.createElement("section");if(l.className="byrm-header__actions",e)l.append(X({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),$e({user:e,actions:r}));else{let p=document.createElement("button");p.id="byrm_login_button",p.type="button",p.className="byrm-login",p.textContent="Masuk",p.addEventListener("click",()=>r.login?.()),l.append(p)}return i.append(...[n,o,l].filter(Boolean)),i}function be(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(_("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function $e({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let r=me(t,{getUser:()=>z.user()??e,getRole:()=>z.role(),idPrefix:"byrm"});t.dispose=()=>r.dispose();let o=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(o){let i=document.createElement("img");i.src=G(o),i.alt="Avatar buyer",i.addEventListener("error",()=>{t.textContent=ye(e)},{once:!0}),t.append(i)}else t.textContent=ye(e);return t}function we({search:e,actions:t,filterCount:r=0,placeholder:o="Cari mobil impianmu",withFilter:i=!0}){let a=document.createElement("form");a.id="byrm_search_form",a.className="byrm-search",a.setAttribute("role","search");let n=document.createElement("input");n.id="byrm_search_input",n.type="search",n.name="keyword",n.className="byrm-search__input",n.placeholder=o,n.autocomplete="off",n.enterKeyHint="search",n.value=e,n.setAttribute("aria-label",o);let l=document.createElement("button");if(l.id="byrm_search_button",l.type="submit",l.className="byrm-search__button",l.setAttribute("aria-label","Cari"),l.append(_("search")),a.addEventListener("submit",p=>{p.preventDefault(),n.blur(),t.search?.(n.value)}),n.addEventListener("search",()=>{n.value||t.search?.("")}),a.append(n),t.openFilter&&i){let p=document.createElement("button");if(p.id="byrm_filter_button",p.type="button",p.className="byrm-search__button byrm-search__button--filter",p.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),p.append(_("filter")),r){let u=document.createElement("span");u.className="byrm-search__badge",u.textContent=String(r),p.append(u)}p.addEventListener("click",()=>t.openFilter()),a.append(p)}return a.append(l),a}function Me({cars:e,total:t,expanded:r,searching:o,loading:i=!1,failed:a=!1,actions:n}){let l=W({id:ae,title:"Mobil Favoritmu",linkLabel:t>L&&!o?n.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:n.openFavorites??n.toggleFavorites});if(!t&&i)return l.setAttribute("aria-busy","true"),l.append(U(L)),l;if(!t&&a)return l.append($(he)),l;if(!t)return l.append($("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),l;if(!e.length)return l.append($("Tidak ada mobil favorit yang cocok dengan pencarian.")),l;let p=r||o?e:e.slice(0,L);return l.append(K("byrm_favorites_grid",p,n)),l}function He({cars:e,loading:t,searching:r,failed:o=!1,actions:i}){let a=W({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});return t&&!e.length?(a.append(U(L)),a):!e.length&&o?(a.append($(he)),a):e.length?(a.append(K("byrm_latest_grid",e.slice(0,L),i)),a):(a.append($(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),a)}function W({id:e,title:t,linkLabel:r,onLink:o}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let a=document.createElement("section");a.className="byrm-section__head";let n=document.createElement("h2");if(n.className="byrm-section__title",n.textContent=t,a.append(n),r){let l=document.createElement("button");l.id=`${e}_more_button`,l.type="button",l.className="byrm-section__link",l.textContent=`${r} >`,l.addEventListener("click",()=>o?.()),a.append(l)}return i.append(a),i}function K(e,t,r){let o=document.createElement("section");return o.id=e,o.className="byrm-grid",t.forEach(i=>o.append(Pe(i,r))),o}function Pe(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${C(e)}, ${fe(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let o=document.createElement("span");o.className="byrm-card__media";let i=document.createElement("img");if(i.src=O(ve(e),640)||T(),i.alt=C(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=T()},{once:!0}),o.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let b=document.createElement("span");b.className="byrm-card__sold",b.textContent="Terjual",o.append(b)}else if(t.showPromo&&ue(e)>0){let b=document.createElement("span");b.className="byrm-card__sold byrm-card__promo",b.textContent=`Promo ${ue(e)}%`,o.append(b)}let a=document.createElement("span");a.className="byrm-card__body";let n=document.createElement("span");n.className="byrm-card__title",n.textContent=C(e);let l=document.createElement("span");l.className="byrm-card__meta";let p=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];p&&l.append(P("settings",String(p)));let u=Number(e.mileage_km??0);u>0&&l.append(P("gauge",`${u.toLocaleString("id-ID")} KM`));let f=document.createElement("span");if(f.className="byrm-card__price",f.textContent=fe(e),a.append(n,l,f),r.append(o,a),!t.toggleFavorite)return r;let m=document.createElement("section");m.className="byrm-card-wrap";let h=!!t.isFavorite?.(e),c=document.createElement("button");return c.id=`byrm_car_${e.id??"unknown"}_favorite`,c.type="button",c.className=h?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",c.setAttribute("aria-pressed",h?"true":"false"),c.setAttribute("aria-label",h?`Hapus ${C(e)} dari favorit`:`Simpan ${C(e)} ke favorit`),c.append(_("heart")),c.addEventListener("click",b=>{b.preventDefault(),b.stopPropagation(),t.toggleFavorite(e)}),m.append(r,c),m}function ue(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function P(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(_(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function $(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function C(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function fe(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),o=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(o).toLocaleString("id-ID")}`}function ve(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,o=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return G(o)}function G(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function T(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function ye(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function v(){if(document.getElementById(ce))return;let e=document.createElement("style");e.id=ce,e.textContent=`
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

    ${S("(min-width: 640px)",`
      .byrm { margin-left: -1.25rem; margin-right: -1.25rem; }
    `)}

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

    /* Showroom belum dimuat: tinggi tetap sama, isinya kosong. */
    .byrm-header.byrm-header--pending { background: transparent; }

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
    ${S("(min-width: 768px)",`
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
    `)}

    /* Layar tablet/desktop: gaya yang sama, dilebarkan. Isi dibatasi 1200px
       di tengah lewat --byrm-gutter, kartu 3-4 per baris, dan menu kapsul
       bawah (tersembunyi mulai md) pindah ke header. */
    ${S("(min-width: 768px)",`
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
    `)}

    ${S("(min-width: 768px) and (max-width: 1023px)",`
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${S("(min-width: 1100px)",`
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var ke="pb-buyer-mobile-themed-bar-style",Y={path:null,showroom:null};function gt({id:e="",actions:t={},flush:r=!1}={}){Te();let o=document.createElement("section");o.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(o.id=e);let i=z.user(),a=V(i),n=l=>{o.querySelectorAll("*").forEach(p=>p.dispose?.()),o.replaceChildren(xe({user:i??{},showroom:l,actions:t}))};return Y.path===a?(n(D(null,Y.showroom)),o):(n(null),ie().then(l=>{Y={path:a,showroom:l},n(D(null,l))}).catch(()=>n(H)),o)}function Te(){if(document.getElementById(ke))return;let e=document.createElement("style");e.id=ke,e.textContent=`
    /* Selebar layar walau isi halamannya dibatasi di tengah. Di kolom HP
       (layout/mobileFrame.js) "layar" berarti kolomnya: --pb-vw. */
    .byrm.byrm-bar {
      width: var(--pb-vw, 100vw);
      min-width: 0;
      min-height: 0;
      margin: -1rem calc(50% - var(--pb-vw, 100vw) / 2) 0;
      background: transparent;
    }
    .byrm.byrm-bar--flush { margin-top: 0; }
    ${S("(min-width: 768px)",`
      .byrm.byrm-bar { display: none; }
    `)}
  `,document.head.append(e)}export{oe as a,me as b,O as c,rt as d,D as e,xe as f,nt as g,it as h,at as i,ot as j,lt as k,pt as l,st as m,dt as n,gt as o};
