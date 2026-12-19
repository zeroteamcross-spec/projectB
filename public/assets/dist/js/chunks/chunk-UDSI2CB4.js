import{G as ae,R as C,X as ne,aa as ie,g as U,m as ee,n as te,r as re,t as v}from"./chunk-VXXZ72DV.js";import{b as j,i as _,j as O,w as S}from"./chunk-23JEVT3J.js";var oe={async me(e={}){let t=await S.get("/profile",e);return t.data?.profile??t.data?.user??null},async updateMe(e={},t={}){let r=await S.patch("/profile",e,t);return r.data?.profile??r.data?.user??null},async uploadAvatar(e,t={}){let r=new FormData;return r.append("avatar",e),(await S.post("/profile/avatar",r,t)).data?.profile??null},async removeAvatar(e={}){return(await S.delete("/profile/avatar",e)).data?.profile??null},async changePassword(e={},t={}){return(await S.patch("/profile/password",e,t)).data??{changed:!0}},async logout(e={},t={}){return S.post("/profile/logout",e,t)}};var Oe="#2d6d70",Ue=[{value:"#2d6d70",label:"Hijau tua"},{value:"#1e5aa8",label:"Biru"},{value:"#0f2a4a",label:"Biru navy"},{value:"#b42318",label:"Merah"},{value:"#7a1f3d",label:"Marun"},{value:"#5b3fa0",label:"Ungu"},{value:"#c2570c",label:"Oranye"},{value:"#1f2937",label:"Hitam"}];function A(e){let t=String(e??"").trim().toLowerCase();return/^#[0-9a-f]{6}$/.test(t)?t:""}function se(e){let t=A(e);if(!t)return"dark";let[r,n,i]=[1,3,5].map(a=>{let l=parseInt(t.slice(a,a+2),16)/255;return l<=.03928?l/12.92:((l+.055)/1.055)**2.4});return .2126*r+.7152*n+.0722*i>.45?"light":"dark"}function W(e){return se(e)==="light"?"#111111":"#ffffff"}function pe(e){let t=A(e);return t?`color-mix(in srgb, ${t} 58%, #000000)`:""}function K(e,t="90deg"){let r=A(e);return r?`linear-gradient(${t}, ${r} 0%, color-mix(in srgb, ${r} 82%, #000000) 55%, ${pe(r)} 100%)`:""}var le="slr_header_color_style";function We(e){let t=document.documentElement,r=A(e);if(!r){t.hasAttribute("data-slr-header")&&(t.removeAttribute("data-slr-header"),["--slr-header-bg","--slr-header-start","--slr-header-end","--slr-header-fg"].forEach(n=>t.style.removeProperty(n)));return}Ce(),t.style.setProperty("--slr-header-bg",K(r)),t.style.setProperty("--slr-header-start",r),t.style.setProperty("--slr-header-end",pe(r)),t.style.setProperty("--slr-header-fg",W(r)),t.setAttribute("data-slr-header",se(r))}function Ce(){if(document.getElementById(le))return;let e=document.createElement("style");e.id=le,e.textContent=`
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
  `,document.head.append(e)}var Y=class{constructor({client:t=S,store:r=j}={}){this.client=t,this.store=r}async login(t){let r=await this.client.post("/auth/login",t),n=r.data?.user??null;return this.setUser(n),r}async register(t){let r=await this.client.post("/auth/register",t);return r.data?.remember_expires_at&&this.setUser(r.data?.user??null),r}async checkRegistrationEmail(t,r={}){return(await this.client.post("/auth/register/email-availability",{email:t},r)).data??null}async logout(){let t=await oe.logout();return this.setUser(null),t}async loadCurrentUser(){try{let r=(await this.client.get("/users/me")).data?.user??null;return this.setUser(r),r}catch(t){throw this.setUser(null),t}}setUser(t){v.setContext({user:t,actor:null,impersonation:null})}user(){return this.store.get("auth.user",null)}isAuthenticated(){return this.store.get("auth.isAuthenticated",!1)}},de=new Y;function me(e=v.role()){if(e==="buyer"){let t=v.sessionUser(),r=re(t)||te(t);return r?`/${encodeURIComponent(r)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=j.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return"/"}var ce="pb-profile-menu-style",P="pb-profile-menu-root",fe=264;function ye(e,{getUser:t,getRole:r,idPrefix:n="global"}){Me();let i=`${n}_profile_menu`,o=null,a=null,l=!1,s=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",i);let u=()=>{if(o){m();return}f()};return e.addEventListener("click",u),{close:m,dispose(){m({restoreFocus:!1}),e.removeEventListener("click",u)}};function f(){let p=Ae();o=document.createElement("div"),o.className="pb-profile-menu";let d=document.createElement("button");d.type="button",d.className="pb-profile-menu__backdrop",d.tabIndex=-1,d.setAttribute("aria-hidden","true"),d.addEventListener("click",()=>m()),a=g(),o.append(d,a),p.append(o),Z(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>o?.classList.add("is-open")),E()?.focus({preventScroll:!0});let y=N=>b(N),h=()=>Z(),x=()=>m({restoreFocus:!1});document.addEventListener("keydown",y,!0),window.addEventListener("resize",h,{passive:!0}),window.addEventListener("scroll",h,{passive:!0,capture:!0}),window.addEventListener("popstate",x),s=[()=>document.removeEventListener("keydown",y,!0),()=>window.removeEventListener("resize",h),()=>window.removeEventListener("scroll",h,{capture:!0}),()=>window.removeEventListener("popstate",x)]}function m({restoreFocus:p=!0}={}){o&&(s.forEach(d=>d()),s=[],o.remove(),o=null,a=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),p&&e.isConnected&&e.focus({preventScroll:!0}))}function g(){let p=t?.()??null,d=document.createElement("div");d.className="pb-profile-menu__panel";let y=document.createElement("span");y.className="pb-profile-menu__pointer",y.setAttribute("aria-hidden","true");let h=document.createElement("div");h.className="pb-profile-menu__who";let x=document.createElement("strong");x.className="pb-profile-menu__name",x.id=`${i}_name`,x.textContent=String(p?.name??"").trim()||"Akun saya";let N=document.createElement("span");N.className="pb-profile-menu__email",N.textContent=String(p?.email??"").trim();let $=document.createElement("div");$.className="pb-profile-menu__who-text",$.append(x),N.textContent&&$.append(N),h.append(Le(p),$);let z=document.createElement("div");z.id=i,z.className="pb-profile-menu__items",z.setAttribute("role","menu"),z.setAttribute("aria-labelledby",x.id);let I=be({id:`${n}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{m({restoreFocus:!1}),U("/profile")}}),F=document.createElement("div");F.className="pb-profile-menu__sep",F.setAttribute("role","separator");let D=be({id:`${n}_profile_menu_logout`,icon:"logout",label:l?"Memproses...":"Logout",danger:!0,onClick:()=>c(D)});return D.disabled=l,z.append(I,F,D),d.append(y,h,z),d}async function c(p){if(l)return;l=!0,p.disabled=!0,p.querySelector(".pb-profile-menu__label").textContent="Memproses...";let d=me(r?.());try{await de.logout(),l=!1,m({restoreFocus:!1}),O("Logout berhasil.",{type:"success"}),U(d)}catch(y){l=!1,p.isConnected&&(p.disabled=!1,p.querySelector(".pb-profile-menu__label").textContent="Logout"),O(y?.message||"Logout gagal.",{type:"error"})}}function b(p){if(!a)return;let d=w(),y=d.indexOf(document.activeElement);if(p.key==="Escape"){p.preventDefault(),p.stopPropagation(),m();return}if(p.key==="Tab"){p.preventDefault(),m();return}if(p.key==="ArrowDown"||p.key==="ArrowUp"){if(p.preventDefault(),d.length===0)return;let h=p.key==="ArrowDown"?1:-1,x=y<0?0:(y+h+d.length)%d.length;d[x].focus();return}(p.key==="Home"||p.key==="End")&&(p.preventDefault(),d[p.key==="Home"?0:d.length-1]?.focus())}function w(){return a?[...a.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function E(){return w()[0]??null}function Z(){if(!a||!e.isConnected)return;let p=e.getBoundingClientRect(),d=window.innerWidth||document.documentElement.clientWidth||0,y=12,h=Math.min(fe,d-y*2),x=Math.max(y,d-y-h),N=ue(p.right+4-h,y,x),$=Math.max(y,p.bottom+10),z=p.left+p.width/2,I=ue(N+h-z-6,14,Math.max(14,h-26));a.style.setProperty("--pbpm-top",`${Math.round($)}px`),a.style.setProperty("--pbpm-left",`${Math.round(N)}px`),a.style.setProperty("--pbpm-width",`${Math.round(h)}px`),a.style.setProperty("--pbpm-pointer-right",`${Math.round(I)}px`)}}function be({id:e,icon:t,label:r,danger:n=!1,onClick:i}){let o=document.createElement("button");o.type="button",o.id=e,o.className=`pb-profile-menu__item${n?" is-danger":""}`,o.setAttribute("role","menuitem");let a=document.createElement("span");a.className="pb-profile-menu__icon",a.append(_(t,{className:"block leading-none"}));let l=document.createElement("span");return l.className="pb-profile-menu__label",l.textContent=r,o.append(a,l),o.addEventListener("click",i),o}function Le(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",n=()=>{t.textContent=$e(e)};if(r){let i=document.createElement("img");i.src=r,i.alt="",i.addEventListener("error",n,{once:!0}),t.append(i)}else n();return t}function $e(e){let t=String(e?.name??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function ue(e,t,r){return Math.min(Math.max(e,t),r)}function Ae(){let e=document.getElementById(P);return e||(e=document.createElement("div"),e.id=P,document.body.append(e)),e}function Me(){if(document.getElementById(ce))return;let e=document.createElement("style");e.id=ce,e.textContent=`
    #${P} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${P}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${fe}px);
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
  `,document.head.append(e)}var he="pb-buyer-mobile-home-style",M=2,ve="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function ft({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:i=0,favoritesExpanded:o=!1,latest:a=[],latestLoading:l=!1,favoritesLoading:s=!1,favoritesFailed:u=!1,latestFailed:f=!1,search:m="",actions:g={}}={}){k();let c=document.createElement("section");c.id="byrm_page",c.className="byrm",c.dataset.ds="buyer.dashboard.mobile";let b=document.createElement("section");if(b.className="byrm-top",b.append(Ne({search:m,actions:g,withFilter:!1})),r){let E=document.createElement("section");E.className="byrm-slider",E.append(r),b.append(E)}let w=document.createElement("section");return w.className="byrm-body",w.append(Re({cars:n,total:i,expanded:o,searching:!!m,loading:s,failed:u,actions:g}),Te({cars:a,loading:l,searching:!!m,failed:f,actions:g})),c.append(Ee({user:e,showroom:t,actions:g}),b,w),c}var R=Object.freeze({});function G(e,t){return t?e&&e!==R&&e.id===t.id?e:t:e??R}function ke(e){return k(),Ee(e)}function yt(e){return k(),Ne(e)}function ht(e){return k(),J(e)}function gt(e,t,r){return k(),V(e,t,r)}function xt(e=M){return k(),q(e)}function q(e){let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function _t(e){return k(),H(e)}function wt({id:e="",title:t="",subtitle:r=""}={}){k();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,n.append(i),r){let o=document.createElement("p");o.className="byrm-title__note",o.textContent=r,n.append(o)}return n}function vt({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){k();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let o=document.createElement("section");if(o.className="byrm-filters__scroll",e.forEach(a=>o.append(He(a))),t&&o.append(t),i.append(o),n){let a=document.createElement("button");a.id="byrm_filter_button",a.type="button",a.className="byrm-filters__open",a.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let l=document.createElement("span");if(l.className="byrm-filters__open-icon",l.append(_("filter")),r){let u=document.createElement("span");u.className="byrm-search__badge",u.textContent=String(r),l.append(u)}let s=document.createElement("span");s.textContent="Filter",a.append(l,s),a.addEventListener("click",()=>n()),i.append(a)}return i}function He({id:e,label:t,value:r="",options:n=[],onChange:i}){let o=document.createElement("label");o.className=r?"byrm-select byrm-select--active":"byrm-select";let a=document.createElement("select");a.id=e,a.className="byrm-select__input",a.setAttribute("aria-label",t);let l=document.createElement("option");l.value="",l.textContent=t,a.append(l);let s=n.map(([m])=>String(m));(r&&!s.includes(String(r))?[[r,String(r)],...n]:n).forEach(([m,g])=>{let c=document.createElement("option");c.value=String(m),c.textContent=g,a.append(c)}),a.value=String(r??""),a.addEventListener("change",()=>i?.(a.value));let f=document.createElement("span");return f.className="byrm-select__caret",f.setAttribute("aria-hidden","true"),f.append(_("chevron-down")),o.append(a,f),o}function kt({transaction:e={},status:t=null,onOpen:r=null}={}){k();let n={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let o=document.createElement("span");o.className="byrm-history__media";let a=document.createElement("img");a.src=Se(n)||B(),a.alt=L(n),a.loading="lazy",a.addEventListener("error",()=>{a.src=B()},{once:!0}),o.append(a);let l=document.createElement("span");l.className="byrm-history__body";let s=document.createElement("span");s.className="byrm-history__code",s.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let u=document.createElement("span");u.className="byrm-history__title",u.textContent=L(n);let f=document.createElement("span");f.className="byrm-card__meta";let m=/^\d{4}/.exec(String(n.registration_date??""))?.[0];m&&f.append(T("settings",m));let g=Number(n.mileage_km??0);g>0&&f.append(T("gauge",`${g.toLocaleString("id-ID")} KM`));let c=document.createElement("span");c.className="byrm-history__price",c.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let b=document.createElement("span");b.className="byrm-history__foot";let w=document.createElement("span");if(w.className="byrm-history__date",w.append(_("calendar"),document.createTextNode(je(e.created_at))),b.append(w),t?.label){let E=document.createElement("span");E.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,E.textContent=t.label,b.append(E)}return l.append(s,u,f,c,b),i.append(o,l),i}function je(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function Ee({user:e,showroom:t,actions:r,nav:n=null}){let i=document.createElement("header");if(i.id="byr_profile_header",i.className="byrm-header",i.dataset.ds="buyer.dashboard.profile_header",t==null)return i.classList.add("byrm-header--pending"),i.setAttribute("aria-busy","true"),i;let o=A(t?.headerColor);o&&(i.style.setProperty("--byrm-header-bg",K(o)),i.style.setProperty("--byrm-header-fg",W(o)));let a=document.createElement("button");if(a.id="byrm_brand_button",a.type="button",a.className="byrm-brand",a.setAttribute("aria-label",t?.name?`Katalog ${t.name}`:"Katalog showroom"),a.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let s=document.createElement("img");s.className="byrm-brand__logo",s.src=Q(t.logoUrl),s.alt=t.name||"Logo showroom",s.addEventListener("error",()=>{s.replaceWith(...ge(t))},{once:!0}),a.append(s)}else a.append(...ge(t));let l=document.createElement("section");if(l.className="byrm-header__actions",e)l.append(ae({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),Pe({user:e,actions:r}));else{let s=document.createElement("button");s.id="byrm_login_button",s.type="button",s.className="byrm-login",s.textContent="Masuk",s.addEventListener("click",()=>r.login?.()),l.append(s)}return i.append(...[a,n,l].filter(Boolean)),i}function ge(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(_("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function Pe({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let r=ye(t,{getUser:()=>v.user()??e,getRole:()=>v.role(),idPrefix:"byrm"});t.dispose=()=>r.dispose();let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let i=document.createElement("img");i.src=Q(n),i.alt="Avatar buyer",i.addEventListener("error",()=>{t.textContent=we(e)},{once:!0}),t.append(i)}else t.textContent=we(e);return t}function Ne({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:i=!0}){let o=document.createElement("form");o.id="byrm_search_form",o.className="byrm-search",o.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder=n,a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label",n);let l=document.createElement("button");if(l.id="byrm_search_button",l.type="submit",l.className="byrm-search__button",l.setAttribute("aria-label","Cari"),l.append(_("search")),o.addEventListener("submit",s=>{s.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),o.append(a),t.openFilter&&i){let s=document.createElement("button");if(s.id="byrm_filter_button",s.type="button",s.className="byrm-search__button byrm-search__button--filter",s.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),s.append(_("filter")),r){let u=document.createElement("span");u.className="byrm-search__badge",u.textContent=String(r),s.append(u)}s.addEventListener("click",()=>t.openFilter()),o.append(s)}return o.append(l),o}function Re({cars:e,total:t,expanded:r,searching:n,loading:i=!1,failed:o=!1,actions:a}){let l=J({id:ie,title:"Mobil Favoritmu",linkLabel:t>M&&!n?a.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:a.openFavorites??a.toggleFavorites});if(!t&&i)return l.setAttribute("aria-busy","true"),l.append(q(M)),l;if(!t&&o)return l.append(H(ve)),l;if(!t)return l.append(H("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),l;if(!e.length)return l.append(H("Tidak ada mobil favorit yang cocok dengan pencarian.")),l;let s=r||n?e:e.slice(0,M);return l.append(V("byrm_favorites_grid",s,a)),l}function Te({cars:e,loading:t,searching:r,failed:n=!1,actions:i}){let o=J({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});return t&&!e.length?(o.append(q(M)),o):!e.length&&n?(o.append(H(ve)),o):e.length?(o.append(V("byrm_latest_grid",e.slice(0,M),i)),o):(o.append(H(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),o)}function J({id:e,title:t,linkLabel:r,onLink:n}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let a=document.createElement("h2");if(a.className="byrm-section__title",a.textContent=t,o.append(a),r){let l=document.createElement("button");l.id=`${e}_more_button`,l.type="button",l.className="byrm-section__link",l.textContent=`${r} >`,l.addEventListener("click",()=>n?.()),o.append(l)}return i.append(o),i}function V(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(i=>n.append(Be(i,r))),n}function Be(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${L(e)}, ${_e(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let i=document.createElement("img");if(i.src=Se(e)||B(),i.alt=L(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=B()},{once:!0}),n.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let b=document.createElement("span");b.className="byrm-card__sold",b.textContent="Terjual",n.append(b)}else if(t.showPromo&&xe(e)>0){let b=document.createElement("span");b.className="byrm-card__sold byrm-card__promo",b.textContent=`Promo ${xe(e)}%`,n.append(b)}let o=document.createElement("span");o.className="byrm-card__body";let a=document.createElement("span");a.className="byrm-card__title",a.textContent=L(e);let l=document.createElement("span");l.className="byrm-card__meta";let s=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];s&&l.append(T("settings",String(s)));let u=Number(e.mileage_km??0);u>0&&l.append(T("gauge",`${u.toLocaleString("id-ID")} KM`));let f=document.createElement("span");if(f.className="byrm-card__price",f.textContent=_e(e),o.append(a,l,f),r.append(n,o),!t.toggleFavorite)return r;let m=document.createElement("section");m.className="byrm-card-wrap";let g=!!t.isFavorite?.(e),c=document.createElement("button");return c.id=`byrm_car_${e.id??"unknown"}_favorite`,c.type="button",c.className=g?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",c.setAttribute("aria-pressed",g?"true":"false"),c.setAttribute("aria-label",g?`Hapus ${L(e)} dari favorit`:`Simpan ${L(e)} ke favorit`),c.append(_("heart")),c.addEventListener("click",b=>{b.preventDefault(),b.stopPropagation(),t.toggleFavorite(e)}),m.append(r,c),m}function xe(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function T(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(_(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function H(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function L(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function _e(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function Se(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return Q(n)}function Q(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function B(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function we(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function k(){if(document.getElementById(he))return;let e=document.createElement("style");e.id=he,e.textContent=`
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

    ${C("(min-width: 640px)",`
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
    ${C("(min-width: 768px)",`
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
    ${C("(min-width: 768px)",`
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

    ${C("(min-width: 768px) and (max-width: 1023px)",`
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${C("(min-width: 1100px)",`
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var ze="pb-buyer-mobile-themed-bar-style",X={path:null,showroom:null};function $t({id:e="",actions:t={},flush:r=!1}={}){Ie();let n=document.createElement("section");n.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(n.id=e);let i=v.user(),o=ee(i),a=l=>{n.querySelectorAll("*").forEach(s=>s.dispose?.()),n.replaceChildren(ke({user:i??{},showroom:l,actions:t}))};return X.path===o?(a(G(null,X.showroom)),n):(a(null),ne().then(l=>{X={path:o,showroom:l},a(G(null,l))}).catch(()=>a(R)),n)}function Ie(){if(document.getElementById(ze))return;let e=document.createElement("style");e.id=ze,e.textContent=`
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
    ${C("(min-width: 768px)",`
      .byrm.byrm-bar { display: none; }
    `)}
  `,document.head.append(e)}export{oe as a,Oe as b,Ue as c,A as d,se as e,W as f,K as g,We as h,de as i,me as j,ye as k,ft as l,G as m,ke as n,yt as o,ht as p,gt as q,xt as r,_t as s,wt as t,vt as u,kt as v,$t as w};
