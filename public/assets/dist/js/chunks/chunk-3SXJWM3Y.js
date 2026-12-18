import{a as ha}from"./chunk-TCZSNUFH.js";import{b as qa,c as wa,d as Et,h as Nt,i as ke,j as Rt}from"./chunk-PCCT4HTO.js";import{b as Ca}from"./chunk-KRCUSLFW.js";import{M as Gt,P as Wt,a as ut,b as mt,e as yt,f as Wa,n as Ct,o as Pt,p as _,q as Bt,r as be,t as Tt,v as zt}from"./chunk-BJOO57FY.js";import{D as Ga,G as Ja,H as $a,c as gt,g as bt,h as kt,j as ft,m as ht,o as vt}from"./chunk-WO3KX7SC.js";import{a as _t,c as wt,e as $t,f as St,i as It,j as Dt,k as Ht,l as Ft,m as Ot,n as Kt,p as Ut}from"./chunk-LIQDC4CZ.js";import{b as Mt}from"./chunk-KTLLABU3.js";import{a as Ua}from"./chunk-PXXYYMB5.js";import{a as ge}from"./chunk-P4AMYHYL.js";import{A as me,C as B,D as x,E as ea,G as W,I as _a,N as xt,Q as ta,R as At,S as jt,T as Va,a as Oa,aa as Lt,b as rt,ba as ma,c as ue,d as ot,e as st,g as Ea,j as lt,k as M,l as dt,m as pt,n as Ka,t as X,v as z,x as ct}from"./chunk-DR3ZILMG.js";import{d as D}from"./chunk-EBHXINAA.js";var Ya={get(a,e=null){return M.get(`snapshot.${a}`,e)},set(a,e,t={}){M.patchState(`snapshot.${a}`,{data:e,fetchedAt:Date.now(),ttl:t.ttl??300,version:t.version??a,stale:!1},"snapshot:set")},markStale(a){let e=this.get(a,{});M.patchState(`snapshot.${a}`,{...e,stale:!0},"snapshot:stale")},clearRole(a){M.patchState(`snapshot.${a}`,{},"snapshot:clear-role")}};var Vt={async listUsers(a={},e={}){let t=new URLSearchParams;Object.entries(a).forEach(([r,o])=>{o!=null&&o!==""&&t.set(r,String(o))});let n=t.toString()?`?${t.toString()}`:"",i=await D.get(`/admin/users${n}`,e);return{users:i.data?.users??[],meta:i.meta??{}}},async pendingUsers(a={},e={}){let t=new URLSearchParams;Object.entries(a).forEach(([r,o])=>{o!=null&&o!==""&&t.set(r,String(o))});let n=t.toString()?`?${t.toString()}`:"",i=await D.get(`/auth/pending-users${n}`,e);return{users:i.data?.users??[],meta:i.meta??{}}},async userDetail(a,e={}){return(await D.get(`/users/${encodeURIComponent(a)}`,e)).data?.user??null},async approveUsers(a=[],e={}){let t=await D.post("/auth/approve-users",{user_ids:a.map(n=>Number(n)).filter(n=>Number.isInteger(n)&&n>0)},e);return{approvedCount:t.data?.approved_count??0,userIds:t.data?.user_ids??[],blocked:t.data?.blocked??[]}},async listSettlements(a={},e={}){let t=new URLSearchParams;Object.entries(a).forEach(([r,o])=>{o!=null&&o!==""&&t.set(r,String(o))});let n=t.toString()?`?${t.toString()}`:"",i=await D.get(`/admin/affiliate-settlements${n}`,e);return{settlements:i.data?.settlements??[],meta:i.meta??{}}},async settlementDetail(a,e={}){return(await D.get(`/admin/affiliate-settlements/${encodeURIComponent(a)}`,e)).data?.settlement??null},async listAffiliateLedgers(a={},e={}){let t=new URLSearchParams;Object.entries(a).forEach(([r,o])=>{o!=null&&o!==""&&t.set(r,String(o))});let n=t.toString()?`?${t.toString()}`:"",i=await D.get(`/admin/affiliate-ledgers${n}`,e);return{ledgers:i.data?.ledgers??[],meta:i.meta??{}}},async createSettlement(a={},e={}){return(await D.post("/admin/affiliate-settlements",a,e)).data?.settlement??null},async updateSettlementStatus(a,e={},t={}){return(await D.patch(`/admin/affiliate-settlements/${encodeURIComponent(a)}/status`,e,t)).data?.settlement??null},async settleSettlement(a,e={},t={}){return(await D.post(`/admin/affiliate-settlements/${encodeURIComponent(a)}/settle`,e,t)).data?.settlement??null},async cancelSettlement(a,e={},t={}){return(await D.post(`/admin/affiliate-settlements/${encodeURIComponent(a)}/cancel`,e,t)).data?.settlement??null},async startAffiliateImpersonation(a,e={}){let t=await D.post(`/admin/affiliates/${encodeURIComponent(a)}/impersonate`,{reason:typeof e?.reason=="string"?e.reason.trim():""});return this.applyImpersonationContext(t.data),t},async startSellerImpersonation(a,e={}){let t=await D.post(`/admin/sellers/${encodeURIComponent(a)}/impersonate`,{reason:typeof e?.reason=="string"?e.reason.trim():""});return this.applyImpersonationContext(t.data),t},async startImpersonation(a,e={}){let t=String(e?.targetRole??"").trim();if(t==="seller")return this.startSellerImpersonation(a,e);if(t==="affiliate_admin")return this.startAffiliateImpersonation(a,e);let n=await D.post("/admin/impersonations",{target_user_id:Number(a),reason:typeof e?.reason=="string"?e.reason.trim():""});return this.applyImpersonationContext(n.data),n},async stopImpersonation(){let a=await D.post("/admin/impersonations/stop",{});return this.applyImpersonationContext(a.data),a},applyImpersonationContext(a={}){M.destroyWorkingState(),Ya.clearRole("admin"),Ya.clearRole("seller"),Ya.clearRole("affiliate_admin"),M.patchState("app.routeHydrateError",null,"impersonation:clear-hydrate-error"),M.patchState("ui.sidebarOpen",!1,"impersonation:close-sidebar"),M.patchState("ui.sidebarCollapsed",!1,"impersonation:expand-sidebar"),z.setContext({user:a?.user??null,actor:a?.actor??null,impersonation:a?.impersonation??null})}};var Wi=Object.freeze({googleLoginDefaultEnabled:!0,showLegacyLoginLinks:!1});function fe(a="buyer"){return`/google-login/${{buyer:"buyer",seller:"seller",admin:"admin",affiliate_admin:"affiliate",affiliate:"affiliate",public:"buyer"}[a]??"buyer"}`}function he(a="buyer"){return Wi.googleLoginDefaultEnabled?fe(a):"/auth"}var ga="public",Vi="admin",ve="super_admin",Jt={public:"/",buyer:"/buyer",seller:"/seller",admin:"/admin",super_admin:"/super-admin",affiliate_admin:"/affiliate",seller_staff:"/seller"};function Ll({auth:a}={}){return function({route:t,location:n}){if(!t)return Pa(t);let i=a?.isAuthenticated?.()??!1,r=a?.user?.()??{},o=a?.role?.()??ga;if(ct({isAuthenticated:i,role:o,user:r})&&n.path!=="/daftar-showroom")return{type:"redirect",path:"/daftar-showroom",meta:{reason:"incomplete-seller-registration"}};if(n.path==="/google-login")return o===ve?Pa(t):{type:"redirect",path:ye(),meta:{currentRole:o,blockedRouteName:t.name,blockedPath:n.path,reason:"google-login-chooser-restricted"}};if(t.authRequired)return!i||o===ga?qt({route:t,location:n,requiredRole:t.role??o??ga}):Pa(t);let s=t.role??ga;return s===ga?Pa(t):!i||o===ga?qt({route:t,location:n,requiredRole:s}):t.ownerOnly&&o!=="seller"?Yt({route:t,currentRole:o,requiredRole:"seller",fromPath:n.path}):!Ji(o,s)&&!qi(o,s)?Yt({route:t,currentRole:o,requiredRole:s,fromPath:n.path}):Pa(t)}}function Ji(a,e){return Array.isArray(e)?e.includes(a):a===e}function qi(a,e){return a===ve||a===Vi&&e!==ga}function Pa(a){return{type:"allow",route:a}}function qt({route:a,location:e,requiredRole:t}){return{type:"redirect",path:Qi(t,e.path),meta:{requiredRole:t,blockedRouteName:a.name,blockedPath:e.path,reason:"unauthenticated"}}}function Yt({route:a,currentRole:e,requiredRole:t,fromPath:n}){return{type:"redirect",path:Xi(e),meta:{currentRole:e,requiredRole:t,blockedRouteName:a.name,blockedPath:n,reason:"role-mismatch",message:Yi(e,t)}}}function Yi(a,e){let t=Array.isArray(e)?e[0]:e;return`Akun ${Ca(a)} tidak dapat membuka area ${Ca(t)}.`}function Xi(a){return Jt[a]??Jt.public}function Qi(a,e){let t=Array.isArray(a)?a[0]:a,n=t===ga?he("buyer"):Zi(t),i=new URLSearchParams;return i.set("from",e),`${n}?${i.toString()}`}function Zi(a){return ue()===Xt(a)?`/login/${Xt(a)}`:fe(a)}function Xt(a){return a==="affiliate_admin"?"affiliate":a===ve?"admin":a}var ar=["admin","seller","affiliate"];function ye(){let a=ue();return ar.includes(a)?`/login/${a}`:he("buyer")}var er=3e4,xe=new Map,Xa=new Map,Ba={async list({page:a=1,limit:e=12,filters:t={},affiliateSlug:n="",showroomSlug:i=""}={},r={}){let o=Qt(n),s=Qt(i),l=null,p=null;if(o){let h=await x.activateAffiliateBySlug(o,r);if(!h)return{cars:[],meta:{}};l=h.sellerUserId}if(s){let h=await x.activateShowroomBySlug(s,r);if(!h)return{cars:[],meta:{}};p=h.id}let u=Object.fromEntries(Object.entries(t).filter(([h,S])=>h!=="brand_names"&&S!==""&&S!==null&&S!==void 0)),b=Array.isArray(t.brand_names)?[...new Set(t.brand_names.map(h=>String(h??"").trim()).filter(Boolean))]:[];b.length&&(u.brand_names=b.join(","));let c={page:Zt(a,1),limit:Zt(e,12),...u,listing_status:"published"};l?c.seller_user_id=l:p&&(c.showroom_id=p);let g=l||p?c:x.applyCatalogFilters(c),k=tr({affiliateSlug:o,showroomSlug:s,filters:g}),f=nr(k);if(f)return f;let y=Xa.get(k);if(y)return y;let v=me.list(g,r).then(h=>(xe.set(k,{data:h,expiresAt:Date.now()+er}),h));return r.signal||(Xa.set(k,v),v.then(()=>Xa.delete(k),()=>Xa.delete(k))),v},async detail(a,e={}){let t=null,n=null;if(e.affiliateSlug){let b=await x.activateAffiliateBySlug(e.affiliateSlug,e);if(!b)return null;t=b.sellerUserId}if(e.showroomSlug){let b=await x.activateShowroomBySlug(e.showroomSlug,e);if(!b)return null;n=b.id}let i=null;try{i=await me.detail(a,e)}catch(b){if(b.status===404)return null;throw b}if(!i||t&&Number(i.seller_user_id)!==Number(t)||n&&Number(i.showroom_id)!==Number(n))return null;let r=String(i.listing_status??"").toLowerCase()==="published",o=["partial","completed"].includes(String(i.inspection_summary_status??"").toLowerCase()),[s,l]=await Promise.allSettled([r?ut.listByCar(a,e):Promise.resolve([]),r&&o?mt.byCar(a,e):Promise.resolve(null)]),p=s.status==="fulfilled"?s.value:[],u=l.status==="fulfilled"?l.value:null;return{car:{...i,images:p.length?p:i.images??[]},images:p,inspection:u}}};function Qt(a){return String(a??"").trim().toLowerCase()}function Zt(a,e){let t=Number(a);return Number.isFinite(t)&&t>0?Math.floor(t):e}function tr({affiliateSlug:a="",showroomSlug:e="",filters:t={}}={}){return JSON.stringify({affiliateSlug:a,showroomSlug:e,filters:_e(t)})}function _e(a){return Array.isArray(a)?a.map(e=>_e(e)):a&&typeof a=="object"?Object.fromEntries(Object.keys(a).sort().map(e=>[e,_e(a[e])])):a}function nr(a){let e=xe.get(a);return e?e.expiresAt<=Date.now()?(xe.delete(a),null):e.data:null}var ir={brand:{logoMark:"",logoWordmark:""},placeholders:{carCard:"",showroom:""},illustrations:{emptyState:""}};function Qa(a,e=""){let t=String(a??"").trim();return/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:t.split(".").reduce((n,i)=>n&&i in n?n[i]:e,ir)}var rr="/admin/design-studio-v2";function zl({store:a=null,currentUser:e=null}={}){let n=(e??a?.get?.("auth.user",null)??null)?.role??a?.get?.("auth.role","public")??"public",i=!!a?.get?.("runtime.designStudioV2.enabled",!1),r=!!a?.get?.("runtime.designStudioV2.designMode",!1);return i&&r&&n==="super_admin"}function Rl(){return{href:rr,label:"Design Studio V2",icon:"sparkles"}}var or="block h-auto w-auto max-h-12 max-w-[200px] object-contain";function an(a,e=[],{markClass:t="",imageClass:n=or,markLogoClass:i="flex w-full min-w-0 flex-1 items-center",iconName:r=null,iconClass:o="block h-5 w-5 leading-none",pakaiLogo:s=!0,logoUrlOverride:l="",tandaiNadaLogo:p=!1}={}){if(!a)return!1;a.replaceChildren();let u=l||B.uploadedLogoUrl,b=s?Qa(u):"",c=e.filter(Boolean);if(b){a.className=i,Za(a);let g=document.createElement("img");return g.src=b,g.alt=l?"Logo showroom":B.appName,g.className=n,l&&(g.dataset.brandLogo="showroom",p&&yt(g,b)),g.addEventListener("error",()=>{a.className=t,a.replaceChildren(X(r??B.logoIcon,{className:o})),c.forEach(Za)},{once:!0}),a.append(g),c.forEach(sr),!0}return a.className=t,Za(a),a.append(X(r??B.logoIcon,{className:o})),c.forEach(Za),!1}function sr(a){a.hidden=!0,a.style.display="none"}function Za(a){a.hidden=!1,a.style.removeProperty("display")}function en({error:a=null,onDismiss:e=null}={}){if(!a)return null;let t=document.createElement("section");t.className=ea.alert.error;let n=document.createElement("div");n.className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between";let i=document.createElement("div");i.className="grid gap-1";let r=document.createElement("p");r.className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",r.textContent="Route hydrate";let o=document.createElement("strong");o.className="text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",o.textContent="Hydrate route gagal";let s=document.createElement("p");s.className=ea.alert.errorMeta,s.textContent=a.path?`Route: ${a.path}${a.routeName?` | ${a.routeName}`:""}`:"Route aktif gagal dihydrate.";let l=document.createElement("p");if(l.className="text-xs text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",l.textContent=a.message||"Terjadi kegagalan saat menyiapkan data page.",i.append(r,o,s,l),n.append(i),typeof e=="function"){let p=ta({label:"Tutup",variant:"secondary",onClick:e});p.classList.add("w-fit"),n.append(p)}return t.append(n),t}var lr="/google-login/buyer",tn="buyer_login_header_style",la=new Map,Na=new Map;function na(a){let e=String(a??"").split(/[?#]/,1)[0].replace(/\/+$/,"");if(/^\/[^/]+\/login$/.test(e))return Ka(e);if(e!==lr)return"";let t=new URLSearchParams(window.location.search).get("from");return Ka(t)||Ka(pt())}function nn(a){let e=na(a);return!!e&&(la.get(e)?.loading??!0)}function we(a){return la.get(na(a))?.logoUrl??""}function Yl(a){let e=na(a);if(!e)return null;let t=la.get(e);return!t||t.loading?{loading:!0}:t.valid?{name:t.name,logoUrl:t.logoUrl,headerColor:t.headerColor}:null}function rn(a){return la.get(na(a))?.name??""}function on(a,e,t=null){let n=t??la.get(na(e));if(!n?.logoUrl&&!n?.name)return a.removeAttribute("data-buyer-login-header"),!1;dr();let i=wt(n.headerColor)||_t;return a.style.setProperty("--blh-bg",St(i)),a.style.setProperty("--blh-fg",$t(i)),a.setAttribute("data-buyer-login-header",""),!0}function dr(){if(document.getElementById(tn))return;let a=document.createElement("style");a.id=tn,a.textContent=`
    header[data-buyer-login-header] {
      border-bottom: 0;
      background: var(--blh-bg);
      box-shadow: none;
      color: var(--blh-fg);
    }
    header[data-buyer-login-header] > div:first-child {
      flex-wrap: nowrap;
      max-width: none;
      height: 65px;
      padding: 0 23px;
    }
    header[data-buyer-login-header] img {
      max-width: 100%;
      height: 26px;
      object-position: left center;
    }
    header[data-buyer-login-header] strong {
      background: none;
      color: var(--blh-fg);
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      -webkit-text-fill-color: currentColor;
    }
    header[data-buyer-login-header] strong + span { display: none; }
    header[data-buyer-login-header] .pb-showroom-mark {
      display: inline-flex;
      flex-shrink: 0;
      color: var(--blh-fg);
      font-size: 27px;
      line-height: 1;
    }
    header[data-buyer-login-header] a[aria-label="Akun"] {
      height: 30px;
      padding: 0 16px;
      border: 1px solid color-mix(in srgb, var(--blh-fg) 70%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--blh-fg) 12%, transparent);
      box-shadow: none;
      color: var(--blh-fg);
      font-size: 12px;
      font-weight: 700;
    }
    @media (min-width: 768px) {
      header[data-buyer-login-header] > div:first-child {
        height: 76px;
        padding: 0 max(32px, calc((100% - 1200px) / 2));
      }
      header[data-buyer-login-header] img { height: 36px; }
      header[data-buyer-login-header] a[aria-label="Akun"] {
        height: 36px;
        padding: 0 20px;
        font-size: 13px;
      }
    }
  `,document.head.append(a)}function sn(a){let e=na(a);return la.get(e)?.valid?e:""}function Xl(a){let e=la.get(na(a));return e?.valid?e.slug:""}function ln(a,e){let t=na(a);if(!t)return;let n=la.get(t);n&&!n.loading||(typeof e=="function"&&(Na.has(t)||Na.set(t,new Set),Na.get(t).add(e)),!n&&(la.set(t,{loading:!0,valid:!1,logoUrl:""}),At(t).catch(()=>null).then(i=>{la.set(t,{loading:!1,valid:!!i,slug:String(i?.slug??"").trim(),name:String(i?.name??"").trim(),logoUrl:String(i?.header_logo_url??"").trim(),headerColor:String(i?.header_color??"").trim()});let r=[...Na.get(t)??[]];Na.delete(t),r.forEach(o=>o())})))}function dn(a,e,{redirectTo:t="/admin"}={}){if(!a)return;let n=e?.get("auth.impersonation",null)??null;if(!n?.is_impersonating){a.classList.add("hidden"),a.replaceChildren();return}a.classList.remove("hidden");let i=document.createElement("div");i.id="global_impersonation_banner",i.className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--pb-warning)_42%,white)] bg-[color-mix(in_srgb,var(--pb-warning)_8%,white)] px-4 py-3 text-xs text-[color-mix(in_srgb,var(--pb-warning)_84%,black)] shadow-sm md:flex-row md:items-center md:justify-between";let r=document.createElement("div");r.className="grid min-w-0 gap-1";let s=String(n.impersonated_role??n.target?.role??"").trim()==="seller"?"Seller":"Marketing",l=n.target?.name??n.target?.email??s,p=n.actor?.name??n.actor?.email??"Admin",u=document.createElement("strong");u.className="break-words",u.textContent=`Anda sedang login sebagai ${s}: ${l}`;let b=document.createElement("span");b.className="break-words text-[color-mix(in_srgb,var(--pb-warning)_84%,black)]",b.textContent=`Admin asli: ${p}`;let c=document.createElement("button");c.id="global_impersonation_return_button",c.type="button",c.className=`${ea.button.base} ${ea.button.secondary}`,c.textContent="Kembali ke Admin",c.addEventListener("click",async()=>{c.disabled=!0,c.textContent="Memproses...";try{await Vt.stopImpersonation(),W("Kembali ke akun admin.",{type:"success"}),Ea(t)}catch(g){W(g.message||"Gagal menghentikan impersonation.",{type:"error"}),c.disabled=!1,c.textContent="Kembali ke Admin"}}),r.append(u,b),i.append(r,c),a.replaceChildren(i)}var pr=Object.freeze(["/daftar-showroom","/login/seller","/google-login/buyer","/syarat-ketentuan","/kebijakan-privasi"]),Ae=new RegExp(`^(?:${dt.join("|")})$`);function je(a){let e=String(a??"").match(/^\/([^/]+)/);return e&&!Ae.test(e[1])?e[1]:""}var ee="/contoh-katalog";function Le(a){return String(a??"").split("?",1)[0].replace(/\/+$/,"")===ee}var cr=Object.freeze(["cars","transactions","login"]);function ur(a){let e=String(a??"/").split("?",1)[0];if(e==="/"||e==="")return!!x.customDomainShowroomSlug();let t=e.replace(/^\/+|\/+$/g,"").split("/");if(t.length>2||t.some(i=>i==="")||!je(e)||t.length===2&&cr.includes(t[1]))return!1;let n=String(x.invalidSlug()??"").toLowerCase();return!n||!t.some(i=>i.toLowerCase()===n)}var pn="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] bg-[linear-gradient(135deg,var(--pb-brand-primary),var(--pb-brand-accent),var(--pb-brand-secondary))] text-white leading-none shadow-[var(--pb-shadow-card)]",ae=class{constructor({store:e}={}){this.store=e,this.root=null,this.outlet=document.createElement("main"),this.outlet.className=ea.brand.page,this.headerNode=null,this.actionLink=null,this.bannerHost=null,this.alertHost=document.createElement("div"),this.alertHost.className="mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-6 2xl:max-w-[1240px]",this.unsubscribe=null}render(){return this.root||(this.root=document.createElement("div"),this.root.className=ea.layout.publicRoot,_a(this.root,"shell.public.root"),this.headerNode=this.header(),this.outlet.className=ea.layout.publicMain,this.mobileFooterContainer=document.createElement("div"),this.root.append(this.headerNode,this.alertHost,this.outlet,this.mobileFooterContainer),this.unsubscribe=this.store?.subscribe?.(()=>this.syncActionLink())??null,window.addEventListener("popstate",()=>this.syncActionLink())),this.syncActionLink(),this.renderHydrateAlert(),this.root}header(){let e=document.createElement("header");e.className="sticky top-0 z-30 border-b border-[var(--pb-border)] bg-[var(--pb-shell-public-header)] shadow-[var(--pb-shadow-soft)] backdrop-blur-xl",_a(e,"shell.public.header");let t=document.createElement("div");t.className="mx-auto flex min-w-0 w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 2xl:max-w-[1240px]";let n=document.createElement("a");n.href="/",n.className="flex min-w-0 flex-1 items-center gap-2.5 no-underline",this.brandLinkNode=n;let i=document.createElement("span"),r=document.createElement("span");r.className="grid min-w-0";let o=document.createElement("strong");o.className=`min-w-0 truncate text-sm font-bold tracking-normal ${ea.text.gradientBrand}`,o.textContent=B.appName;let s=document.createElement("span");s.className="hidden text-[10px] font-medium text-[var(--pb-text-muted)] sm:block",s.textContent="Showroom mobil pilihan",r.append(o,s);let l=window.location.pathname||"/";un(i,[r],l),n.append(i,r);let p=document.createElement("div");p.className="flex shrink-0 items-center gap-1.5 sm:gap-2";let u=document.createElement("a");return this.actionLink=u,u.className="inline-flex h-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] px-3 text-xs font-semibold text-[var(--pb-btn-secondary-text)] leading-none shadow-[var(--pb-shadow-soft)] transition hover:brightness-95",u.setAttribute("aria-label","Akun"),this.syncActionLink(),p.append(u),t.append(n,p),this.bannerHost=document.createElement("div"),this.bannerHost.id="public_impersonation_banner_host",this.bannerHost.className="mx-auto hidden w-full max-w-[1200px] px-4 pb-3 pt-2 sm:px-6 2xl:max-w-[1240px]",this.brandTitleNode=o,this.brandSubtitleNode=s,this.brandMarkNode=i,this.brandCopyNode=r,e.append(t),e.append(this.bannerHost),e}contentOutlet(){return this.outlet}syncActionLink(){let e=window.location.pathname||"/";if(x.syncBrandingFromPath(e),ln(e,()=>this.syncActionLink()),!this.actionLink)return;let t=this.store?.get("auth.isAuthenticated",!1)??!1,n=this.store?.get("auth.role","public")??"public",i=t?yr(n):$e()??Se();this.actionLink.style.display=!t&&gr()?"none":"",this.brandTitleNode&&(this.brandTitleNode.textContent=Ee(e)||B.appName),this.brandSubtitleNode&&(this.brandSubtitleNode.textContent=B.appTagline||"Showroom mobil pilihan"),un(this.brandMarkNode,[this.brandCopyNode],e),this.brandLinkNode&&(this.brandLinkNode.href=vr(e)),this.actionLink.href=i,this.actionLink.title=t?"Dashboard akun":"Masuk";let r=t&&i==="/buyer";this.actionLink.classList.toggle("w-10",t&&!r),this.actionLink.classList.toggle("px-0",t&&!r),this.actionLink.classList.toggle("px-3",!t||r);let o=this.headerNode?on(this.headerNode,e,kr(e)):!1;this.actionLink.replaceChildren(t?r?document.createTextNode("Back To Home"):X("user",{className:"block h-4 w-4 leading-none"}):document.createTextNode(o?"Masuk":"Login")),this.renderImpersonationBanner();let s=t&&n==="buyer",l=x.customDomainShowroomSlug()&&x.isCustomDomainShowroomPath(e),p=e==="/"&&!x.customDomainShowroomSlug(),u=e==="/produk"&&!x.customDomainShowroomSlug(),b=/^\/(?:s|showrooms)\/[^/]+/.test(e)||!!je(e)||!!l,c=Le(e),g=p||u||mr(e),k=!cn(e)&&!g&&(s||b||c);if(this.headerNode){let f=this.store?.get("auth.checked",!0)??!0;this.headerNode.classList.toggle("hidden",!f||t||p||u||ur(e)||c||cn(e)),this.headerNode.classList.toggle("sm:block",!1)}if(this.mobileFooterContainer)if(this.mobileFooterContainer.replaceChildren(),k){let f=window.location.pathname||"/",y=Mt({activePath:f,...c?{resolveCatalogTarget:()=>ee}:{},onNavigate:h=>{if(!s){Ea($e()??Se());return}Ea(h)}});this.mobileFooterContainer.append(y);let v=y.getBoundingClientRect().height;document.documentElement.style.setProperty("--pb-mobile-footer-height",`${v}px`)}else document.documentElement.style.setProperty("--pb-mobile-footer-height","0px")}dispose(){this.unsubscribe?.()}};function mr(a){return/^\/daftar-showroom\/?$/.test(String(a??"").split("?",1)[0])}function cn(a){return/^\/(?:(?:google-)?login(?:\/|$)|[^/]+\/login\/?$)/.test(String(a??""))}function gr(){let a=window.location.pathname||"/",e=a.length>1?a.replace(/\/$/,""):a;return pr.includes(e)}function br(){return B.logoIcon==="bell"?"brandMark":B.logoIcon}function Me(){let a=x.activeShowroom(),e=String(a?.showroom?.header_logo_url??"").trim();if(e)return e;let t=x.activeAffiliate();return String(t?.showroom?.header_logo_url??"").trim()}function Ee(a){if(na(a))return we(a)?"":rn(a);if(Me()||!te(a))return"";let e=x.activeShowroom()||x.activeAffiliate();return String(e?.showroom?.name??"").trim()}function kr(a){let e=Me(),t=Ee(a);if(!e&&!t||na(a)||!te(a))return null;let n=x.activeShowroom()||x.activeAffiliate();return{logoUrl:e,name:t,headerColor:n?.showroom?.header_color}}var mn=new Set(["cars","transactions","login"]);function fr(a){let e=String(a??""),t=x.customDomainShowroomSlug();if(t&&x.isCustomDomainShowroomPath(e))return t;let n=e.match(/^\/(?:showrooms|s)\/([^/]+)/);if(n)return n[1];let i=e.match(/^\/([^/]+)(?:\/([^/]+))?/);return i&&(!i[2]||mn.has(i[2]))?je(e):""}function hr(a){let e=String(a??""),t=e.match(/^\/(?:af|a)\/([^/]+)/);if(t)return t[1];let n=e.match(/^\/([^/]+)\/([^/]+)/);return n&&!Ae.test(n[1])&&!mn.has(n[2])?n[2]:""}function te(a){let e=fr(a).toLowerCase();if(e)return x.activeShowroom()?.slug?.toLowerCase?.()===e;let t=hr(a).toLowerCase();return t?x.activeAffiliate()?.slug?.toLowerCase?.()===t:!0}function un(a,e,t){if(!a)return;let n=na(t)?nn(t):!te(t);if(e.forEach(r=>{r&&(r.hidden=n,n?r.style.display="none":r.style.removeProperty("display"))}),n){a.className=pn,a.replaceChildren(),a.style.visibility="hidden";return}a.style.removeProperty("visibility");let i=!!Ee(t);an(a,e,{markClass:i?"pb-showroom-mark":pn,iconName:i?"carFront":br(),pakaiLogo:!i,logoUrlOverride:Me()||we(t)})}function vr(a){let e=sn(a);return e||(te(a)?x.catalogPath():"/public")}function yr(a){return a==="admin"?"/admin":a==="affiliate_admin"?"/affiliate":a==="seller"?"/seller":a==="buyer"?"/buyer":"/"}function $e(){let a=window.location.pathname||"/",e=x.customDomainShowroomSlug();if(e&&x.isCustomDomainShowroomPath(a))return`/${encodeURIComponent(e)}/login`;let t=a.match(/^\/(?:s|showrooms)\/([^/]+)$/);if(t)return`/${t[1]}/login`;let n=a.match(/^\/([^/]+)$/);return n&&!Ae.test(n[1])?`/${n[1]}/login`:null}function Se(){return ye()}function Ce(){return $e()??Se()}ae.prototype.renderImpersonationBanner=function(){dn(this.bannerHost,this.store,{redirectTo:"/admin"})};ae.prototype.renderHydrateAlert=function(){if(!this.alertHost)return;let e=this.store?.get("app.routeHydrateError",null)??null,t=en({error:e,onDismiss:()=>this.store?.patchState("app.routeHydrateError",null,"route:hydrate-error-dismiss")});this.alertHost.classList.toggle("hidden",!t),this.alertHost.replaceChildren(...t?[t]:[])};var xr=500,oe=[],Be=new Set,Ta=new Set,gn=new Map,ne=new Map,Pe=null,ie=!1,Re={enqueueCars(a=[],e={}){let t=String(e.affiliateSlug??"").trim(),n=String(e.showroomSlug??"").trim();(Array.isArray(a)?a:[]).forEach(r=>{let o=ze(r?.id);!o||Be.has(o)||Ta.has(o)||Ne(o)||(Be.add(o),oe.push({id:o,affiliateSlug:t,showroomSlug:n}))}),re()},async detailOrFetch(a,e={}){let t=ze(a),n=Ne(t);if(n)return Te(t,n),n;let i=await bn(t,a,e);return Ta.add(t),kn(t,i),Te(t,i),i}};function re(){Pe||ie||oe.length===0||(Pe=window.setTimeout(()=>{Pe=null,_r()},xr))}async function _r(){if(ie||oe.length===0){re();return}let a=oe.shift();if(Be.delete(a.id),Ta.has(a.id)||Ne(a.id)){re();return}ie=!0;try{if(a.affiliateSlug&&!wr(a.affiliateSlug)||a.showroomSlug&&!$r(a.showroomSlug))return;let e=await bn(a.id,a.id,{affiliateSlug:a.affiliateSlug,showroomSlug:a.showroomSlug});Ta.add(a.id),kn(a.id,e),Te(a.id,e)}catch{}finally{ie=!1,re()}}function bn(a,e,t={}){if(ne.has(a))return ne.get(a);let n=Ba.detail(e,t).finally(()=>{ne.delete(a)});return ne.set(a,n),n}function kn(a,e){!a||!e||(Ta.add(a),gn.set(a,e))}function Ne(a){return a?gn.get(a)??null:null}function Te(a,e){if(!a||!e)return;let t=M.get("app.currentRoute",null),n=ze(t?.params?.id),i=String(t?.name??"");n!==a||!i.includes("car-detail")||M.patchState("working.publicCarDetail.detail",{data:e,hydratedAt:Date.now()},"public:car-detail-preload-hit")}function ze(a){return String(a??"").trim()||""}function wr(a){let e=M.get("app.currentRoute",null),t=String(a??"").trim().toLowerCase();return t?String(e?.name??"").includes("affiliate")?String(e?.params?.marketingSlug??e?.params?.slug??"").trim().toLowerCase()===t:!1:!0}function $r(a){let e=M.get("app.currentRoute",null),t=String(a??"").trim().toLowerCase();return t?String(e?.name??"").includes("affiliate")?!1:String(e?.params?.slug??"").trim().toLowerCase()===t:!0}var yn="pub-local-filter-modal";function Ie({open:a=!1,filters:e={},options:t={},onApply:n=null,onClose:i=null,onReset:r=null}={}){let o=document.createElement("span");if(o.hidden=!0,!a)return Ar(),o;Sr();let s=document.createElement("section");s.id="pub_filter_modal_content",s.className="grid min-w-0 gap-5";let l={brands:Cr(e)};s.append(hn("Merek",vn(t.brands??[],"Semua merek").map(c=>({label:c.label,value:c.value,icon:"car",active:c.value===""?l.brands.length===0:l.brands.includes(c.value),onClick:(g,k)=>{c.value===""?l.brands=[]:l.brands=Pr(l.brands,c.value),Mr(k,l.brands)}}))),hn("Transmisi",vn(t.transmissions??[],"Semua transmisi").map(c=>({label:c.label,value:c.value,icon:"sort",active:String(e.transmission??"")===c.value,onClick:(g,k)=>Er(g,k)})),"transmission"),jr(e));let p=document.createElement("section");p.id="pub_filter_modal_actions",p.className="grid grid-cols-2 gap-3";let u=ta({label:"Reset",variant:"secondary",onClick:()=>{Va({notify:!1}),r?.()},designHook:"shared.button.secondary"});u.id="pub_filter_reset_button",u.classList.add("w-full","min-h-11","px-4","py-2","text-xs");let b=ta({label:"Terapkan",onClick:()=>{Va({notify:!1});let c=Lr(s);n?.({...c,brand_name:"",brand_names:[...l.brands],location_name:"",location_names:[]})},designHook:"shared.button.primary"});return b.id="pub_filter_apply_button",b.classList.add("w-full","min-h-11","px-4","py-2","text-xs"),p.append(u,b),s.append(p),jt(s,{key:yn,title:"Filter Mobil",size:"lg",footer:null,panelId:"pub_filter_modal",headerId:"pub_filter_modal_header",bodyId:"pub_filter_modal_body",closeButtonId:"pub_filter_modal_close_button",onClose:i}),o}var fn="pb-public-filter-sheet-style";function Sr(){if(document.getElementById(fn))return;let a=document.createElement("style");a.id=fn,a.textContent=`
    #pub_filter_modal { height: auto; max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); }
    #pub_filter_modal_body { padding-bottom: 0; }
    #pub_filter_modal_actions {
      position: sticky; bottom: 0; z-index: 1;
      margin: 0 -20px; padding: 12px 20px 16px;
      background: rgba(255, 255, 255, 0.94);
      border-top: 1px solid var(--pb-border);
    }
    @media (max-width: 767px) {
      #pub_filter_modal_header { padding-top: 14px; padding-bottom: 12px; }
      #pub_filter_modal_header p { line-height: 1.45; }
      #pub_filter_modal_body { padding-top: 14px; }
      #pub_filter_modal_content { gap: 16px; }
      #pub_filter_modal_content > section { gap: 8px; }
      #pub_filter_modal_content button[data-active] { min-height: 40px; padding-top: 4px; padding-bottom: 4px; }
      #pub_filter_modal_content button[data-active] > span:first-child { width: 24px; height: 24px; }
    }
  `,document.head.append(a)}function Ar(){M.get("ui.modal",null)?.key===yn&&Va({notify:!1})}function jr(a){let e=document.createElement("section");e.className="grid gap-4";let t=be({name:"min_price_cash",type:"number",label:"Harga minimum",value:a.min_price_cash??"",placeholder:"Contoh 100.000.000"}),n=be({name:"max_price_cash",type:"number",label:"Harga maksimum",value:a.max_price_cash??"",placeholder:"Contoh 300.000.000"});return[t,n].forEach(i=>Tt(i.querySelector("input"))),e.append(t,n),e}function Lr(a){let e={transmission:"",location_name:"",min_price_cash:"",max_price_cash:""};return a.querySelectorAll("[data-filter-name]").forEach(t=>{t.dataset.active==="true"&&(e[t.dataset.filterName]=t.dataset.value??"")}),a.querySelectorAll("input").forEach(t=>{e[t.name]=t.dataset.numericFormatted==="thousands"?zt(t.value):t.value??""}),e}function hn(a,e,t=""){let n=document.createElement("section");n.className="grid min-w-0 gap-3";let i=document.createElement("h3");i.className="text-xs font-black text-[var(--pb-text)]",i.textContent=a;let r=document.createElement("section");r.className="grid grid-cols-2 gap-2 sm:grid-cols-3";let o=[];return e.forEach(s=>{let l=document.createElement("button");l.type="button",l.className=De(s.active),l.dataset.active=s.active?"true":"false",l.dataset.value=s.value??"",t&&(l.dataset.filterName=t),l.append(Br({icon:s.icon}),Nr("span","min-w-0 truncate text-left",s.label)),l.addEventListener("click",()=>s.onClick(l,o)),o.push(l),r.append(l)}),n.append(i,r),n}function De(a){return a?"inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[color-mix(in_srgb,var(--pb-brand-primary)_30%,var(--pb-border))] bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-xs font-black text-[var(--pb-brand-secondary)]":"inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] px-3 py-2 text-xs font-bold text-[var(--pb-text-strong)] transition hover:bg-[var(--pb-surface-muted)]"}function Mr(a,e){let t=new Set(e.map(String));a.forEach(n=>{let i=String(n.dataset.value??""),r=i===""?t.size===0:t.has(i);n.dataset.active=r?"true":"false",n.className=De(r)})}function Er(a,e){e.forEach(t=>{let n=t===a;t.dataset.active=n?"true":"false",t.className=De(n)})}function Cr(a){if(Array.isArray(a?.brand_names))return[...new Set(a.brand_names.map(String).filter(Boolean))];let e=String(a?.brand_name??"");return e?[e]:[]}function Pr(a,e){let t=new Set((Array.isArray(a)?a:[]).map(String).filter(Boolean));return t.has(e)?t.delete(e):t.add(e),[...t]}function Br({icon:a="info"}={}){let e=document.createElement("span");return e.className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--pb-brand-secondary)]",e.append(X(a,{className:"h-4 w-4"})),e}function Nr(a,e,t){let n=document.createElement(a);return n.className=e,n.textContent=t,n}function vn(a,e){return[{value:"",label:e},...a.filter(Boolean).map(t=>({value:t,label:t}))]}var He=[{value:"newest",label:"Terbaru"},{value:"promo",label:"Promo"},{value:"price-low",label:"Termurah"},{value:"mileage-low",label:"KM rendah"}];function _n({user:a=null,showroom:e=null,slider:t=null,cars:n=[],loading:i=!1,loadFailed:r=!1,search:o="",filterCount:s=0,sort:l="newest",canLoadMore:p=!1,isLoadingMore:u=!1,headerNav:b=null,bodyTypes:c=null,filterRow:g=null,actions:k={}}={}){let f=document.createElement("section");f.id="pubm_page",f.className="byrm byrm--public",f.dataset.ds="catalog.mobile";let y=document.createElement("section");if(y.className="byrm-top",y.append(Dt({search:o,actions:k,filterCount:s,placeholder:g?"Cari merk, tipe, atau model mobil":"Cari mobil impianmu",withFilter:!g})),g)y.append(Ut({...g,extra:c?xn({...c,onSelect:k.bodyType}):null,onOpenFilter:k.openFilter}));else if(c)y.append(xn({...c,onSelect:k.bodyType}));else if(t){let C=document.createElement("section");C.className="byrm-slider",C.append(t),y.append(C)}let v=document.createElement("section");v.className="byrm-body";let h=String(c?.active??""),S=Ht({id:"pubm_catalog_section",title:o||s?"Hasil Pencarian":h?`Mobil ${ft(h)}`:"Koleksi Mobil"});return S.querySelector(".byrm-section__head")?.append(Tr({sort:l,onSort:k.sort})),r&&!n.length?S.append(Ja("Katalog gagal dimuat")):i&&!n.length?S.append(Ot(4)):n.length?(S.append(Ft("pubm_catalog_grid",n,k)),S.append(zr({canLoadMore:p,isLoadingMore:u,onLoadMore:k.loadMore}))):S.append(Kt(o||s||h?"Mobil tidak ditemukan. Ubah kata kunci atau filter untuk melihat mobil lainnya.":"Belum ada mobil di katalog showroom ini.")),v.append(S),f.append(It({user:a,showroom:e,actions:k,nav:b}),y,v),f}function xn({active:a="",counts:e=null,onSelect:t}={}){let n=document.createElement("nav");return n.id="pubm_body_type_row",n.className="byrm-types",n.setAttribute("aria-label","Filter jenis mobil"),[{value:"",label:"Semua",icon:"list"},...bt.filter(r=>r.always||r.value===a||!e||Number(e[r.value]??0)>0)].forEach(r=>{let o=r.value===a,s=document.createElement("button");s.type="button",s.id=`pubm_body_type_${r.value||"semua"}`,s.className=o?"byrm-type byrm-type--active":"byrm-type",s.setAttribute("aria-pressed",o?"true":"false");let l=document.createElement("span");l.className="byrm-type__icon",l.append(X(r.icon));let p=document.createElement("span");p.textContent=r.label,s.append(l,p),s.addEventListener("click",()=>{o||t?.(r.value)}),n.append(s)}),n}function Tr({sort:a,onSort:e}){let t=document.createElement("section");t.className="byrm-sort";let n=He.find(l=>l.value===a)??He[0],i=document.createElement("button");i.id="pubm_sort_button",i.type="button",i.className="byrm-section__link",i.textContent=`${n.label} >`,i.setAttribute("aria-haspopup","menu"),i.setAttribute("aria-expanded","false"),i.setAttribute("aria-label",`Urutkan: ${n.label}`);let r=document.createElement("section");r.className="byrm-sort__menu",r.setAttribute("role","menu"),r.hidden=!0;let o=()=>{r.hidden=!0,i.setAttribute("aria-expanded","false"),document.removeEventListener("pointerdown",s,!0)},s=l=>{t.contains(l.target)||o()};return He.forEach(l=>{let p=document.createElement("button");p.type="button",p.className="byrm-sort__option",p.setAttribute("role","menuitemradio"),p.setAttribute("aria-checked",l.value===n.value?"true":"false"),p.textContent=l.label,p.addEventListener("click",()=>{o(),l.value!==n.value&&e?.(l.value)}),r.append(p)}),i.addEventListener("click",()=>{if(!r.hidden){o();return}r.hidden=!1,i.setAttribute("aria-expanded","true"),document.addEventListener("pointerdown",s,!0)}),t.append(i,r),t}function zr({canLoadMore:a,isLoadingMore:e,onLoadMore:t}){let n=document.createElement("section");if(n.className="byrm-more",!a){let r=document.createElement("p");return r.className="byrm-more__note",r.textContent="Semua mobil sudah ditampilkan.",n.append(r),n}let i=document.createElement("button");return i.id="pubm_load_more_button",i.type="button",i.className="byrm-more__button",i.disabled=e,i.textContent=e?"Memuat...":"Muat lebih banyak",i.addEventListener("click",()=>t?.()),n.append(i),n}var Cn="(max-width: 767px)";function Pn(){return typeof window<"u"&&!!window.matchMedia?.(Cn).matches}var Rr=`${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??""}images/landing/logo-carlynk-putih.webp`,We="bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--pb-brand-accent)_22%,transparent),transparent_22%),radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_12%),linear-gradient(180deg,var(--pb-public-canvas-start)_0%,var(--pb-public-canvas-mid)_45%,var(--pb-public-canvas-end)_100%)]",wn=[];function Bn({notFound:a=!1}={}){let e=null,t=null,n=null,i=!1,r=!1,o=()=>(n??(n=Wa({id:"public_catalog_background_video_layer",fallbackClassName:We,overlayClassName:"bg-black/35"})),n);return ma({async bootstrap(s){x.syncRouteContext(s);let l=x.routeAffiliateSlug(s),p=x.routeShowroomSlug(s);l&&(await x.activateAffiliateBySlug(l).catch(()=>null),await x.redirectInactiveMarketingLink(s))||(p&&await x.activateShowroomBySlug(p).catch(()=>null),(l||p)&&qa()&&await wa.load().catch(()=>null))},mount(s){return e=document.createElement("div"),e.className="min-h-screen",Sa(e,s,{notFound:a,isLoadingMore:i,isRefreshing:r,getBackgroundVideoLayer:o}),Ct.trackCurrentPage(),qr(s),e},hydrate(s){Sa(e,s,{notFound:a,isLoadingMore:i,isRefreshing:r,getBackgroundVideoLayer:o})},bindEvents(s){t=M.subscribe((u,b)=>{Ir(b)&&Sa(e,s,{notFound:a,isLoadingMore:i,isRefreshing:r,getBackgroundVideoLayer:o})});let l=window.matchMedia?.(Cn),p=()=>Sa(e,s,{notFound:a,isLoadingMore:i,isRefreshing:r,getBackgroundVideoLayer:o});return l?.addEventListener?.("change",p),()=>{t?.(),l?.removeEventListener?.("change",p)}},unmount(){_.setFilterOpen(!1)},dispose(){Ue(e),n?.dispose?.(),n=null,t=null}})}function Ir(a){let e=String(a??"");return e?e.startsWith("ui:")||e==="public:selected-car"||e==="public:scroll-save"||e==="public:scroll-consume"?!1:["auth.","auth:","favorites:","public:","public-context:","working:","snapshot:set","route:","app.route"].some(t=>e.startsWith(t)||e.includes(t)):!0}function Sa(a,e,t){if(!a)return;let n=Vr(e,t);if(a.__catalogRenderSignature===n)return;a.__catalogRenderSignature=n;let i=x.activeAffiliate(),r=x.activeShowroom(),o=x.routeAffiliateSlug(e),s=x.routeShowroomSlug(e),l=!!o,p=!!s,u=l&&x.invalidSlug()===o,b=p&&x.invalidSlug()===s,c=i||r;if(l||p){let P=x.inactiveShowroomContext();if(P.isInactive){Ue(a),a.replaceChildren(Pt({showroomName:P.showroomName}));return}}let g=_.get(),k=g.filters??{},f={affiliateSlug:o,showroomSlug:s,filters:k,page:g.page},y=_.cachedCatalog(f),v=_.snapshotCatalog({cars:[],meta:{}}),h=_.workingCatalog(null),C=Fn(h??y??(l||p?{cars:[],meta:{}}:v),y,g.page),R=M.get("working.publicCatalog.catalog.hydratedAt",0)??0,Q=!!M.get("working.publicCatalog.catalog.data",null)?.loadFailed;R&&C&&!Q&&_.rememberCatalog(C,f);let q=C?.meta??{},F=Je(C?.cars??[]),Z=io(ro(F,k),g.quickFilter),Y=Qr(F,eo(),q);(o||s)&&Xr(k,C,{affiliateSlug:o,showroomSlug:s});let sa=no(q,Z.length,g.page,g.limit),L=(!l||(i?.slug??"")===o)&&(!p||(r?.slug??"")===s),ia=Mn(e),xa=Nn(),Ma=l||p,ra=so(e),A=Ma&&!u&&!b||ra,j=A&&Pn(),U=u||b||j?null:Wr(a,xa,e,{isAffiliateRoute:l,isShowroomRoute:p,affiliateSlug:o,showroomSlug:s,affiliate:i});if(A){Dr(a,e,t,{activeContext:ra?null:c,identity:ra?lo():null,catalogTarget:ra?ee:"",allowFavorites:!ra,sliderNode:U,filters:k,catalogState:g,cars:Z,sourceCars:F,filterOptions:Y,canLoadMore:sa,loading:!L||!R&&!y,loadFailed:Q,affiliateSlug:o,showroomSlug:s,bodyTypes:j?{active:String(k.body_type??""),counts:q.body_type_counts??null}:null,filterRow:j?Zr(k):null});return}if(Ma&&!u&&!b&&(!L||!R&&!y)){a.replaceChildren(Gr(k,g.quickFilter,Y,ia?t.getBackgroundVideoLayer?.():null,ia,c,{root:a,context:e,sliderNode:U}));return}let I=document.createElement("div");I.className=ia?"relative isolate min-h-screen overflow-x-clip bg-transparent":`relative isolate min-h-screen overflow-x-clip ${We}`,_a(I,"catalog.page"),Dn(I,ia?t.getBackgroundVideoLayer?.():null,In());let da=z.isAuthenticated(),aa=z.role(),pa=da&&aa==="buyer"&&Mn(e)||p||l,G=document.createElement("div");if(G.className=pa?"relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-3 pb-28 pt-4 sm:gap-6 sm:px-6 sm:pb-32 sm:pt-6 md:pb-6 2xl:max-w-[1240px]":"relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 2xl:max-w-[1240px]",zn(G,a,e),c){let P=Bt({affiliate:c,onClear:()=>{x.clear(),e.router.navigate("/public")}});P&&G.append(P)}if(u||b){let[P]=String(e?.path??window.location.pathname).split(/[?#]/,1)[0].split("/").filter(Boolean),fa=!b&&P&&P!=="af"?`/${P}`:"";G.append(ge({title:b?"Showroom tidak ditemukan":"Marketing tidak ditemukan",description:fa?"Tautan marketing ini sudah tidak aktif. Anda tetap bisa melihat semua mobil di showroom ini.":"Tautan ini tidak aktif atau sudah tidak tersedia.",action:ta({label:fa?"Lihat Katalog Showroom":"Lihat Semua Mobil",onClick:()=>e.router.navigate(fa||"/public")})}))}else G.append(ke({filters:k,quickFilter:g.quickFilter,activeFilterCount:se(k),options:Y,onSearch:P=>_.setFilters(P),onQuickFilter:P=>_.setQuickFilter(P),onOpenFilter:()=>_.setFilterOpen(!0)})),G.append(U),G.append(Rn({count:Z.length,meta:q,affiliate:c})),G.append(Kr(Z.length,q,c),Ur({cars:Z,router:e.router,isRefreshing:t.isRefreshing,loadFailed:Q,showFavorite:(p||l)&&qa()}),Yr({canLoadMore:sa,isLoadingMore:t.isLoadingMore,onLoadMore:()=>Hn(a,e,t)}));I.append(G,Ie({open:!!g.isFilterOpen,filters:k,options:Y,onApply:P=>{_.setFilterOpen(!1),_.setFilters(P)},onReset:()=>{_.resetFilters(),_.setFilterOpen(!1)},onClose:()=>_.setFilterOpen(!1)})),Ue(a),a.replaceChildren(I),Re.enqueueCars(Z,{affiliateSlug:o,showroomSlug:s})}function Dr(a,e,t,{activeContext:n,identity:i=null,catalogTarget:r="",allowFavorites:o=!0,sliderNode:s,filters:l,catalogState:p,cars:u,sourceCars:b,filterOptions:c,canLoadMore:g,loading:k,loadFailed:f=!1,affiliateSlug:y,showroomSlug:v,bodyTypes:h=null,filterRow:S=null}){let C=n?.showroom??null,R=Number(n?.id??C?.id??0),Q=z.isAuthenticated(),q=o&&qa(),F=e.router,Z=L=>{_.saveScrollPosition(window.scrollY),_.setSelectedCar(L.id),F.navigate(x.carDetailPath(L.id))},Y=_n({user:Q?z.user():null,showroom:i??{id:R,name:String(C?.name??n?.name??"").trim(),logoUrl:String(C?.header_logo_url??"").trim(),headerColor:String(C?.header_color??"").trim()},slider:s,cars:u,loading:k,loadFailed:f,search:String(l.keyword??""),filterCount:se(l),sort:p.quickFilter,canLoadMore:g,isLoadingMore:t.isLoadingMore,bodyTypes:h,filterRow:S?{...S,selects:S.selects.map(L=>({...L,onChange:ia=>_.setFilters(L.toFilters(ia))}))}:null,headerNav:Lt({activePath:e?.path??window.location.pathname,className:"byrm-header__nav",resolveCatalogTarget:()=>r||x.catalogPath(),onNavigate:L=>{if(!Q||z.role()!=="buyer"){F.navigate(Ce());return}F.navigate(L)}}),actions:{navigate:L=>F.navigate(L),login:()=>F.navigate(Ce()),openCatalog:()=>window.scrollTo({top:0,behavior:"smooth"}),search:L=>_.setFilters({...l,keyword:String(L??"").trim()}),bodyType:L=>_.setFilters({...l,body_type:String(L??"")}),openFilter:()=>_.setFilterOpen(!0),sort:L=>_.setQuickFilter(L),openCar:Z,loadMore:()=>Hn(a,e,t),showPromo:!0,...q?{isFavorite:L=>wa.isFavorited(L.id),toggleFavorite:L=>wa.toggle(L.id).catch(ia=>{W(ia?.message||"Favorit gagal disimpan.",{type:"error",key:"favorite-toggle-error",dedupeMs:3e3})})}:{}}}),sa=Ie({open:!!p.isFilterOpen,filters:l,options:c,onApply:L=>{_.setFilterOpen(!1),_.setFilters(L)},onReset:()=>{_.resetFilters(),_.setFilterOpen(!1)},onClose:()=>_.setFilterOpen(!1)});a.querySelectorAll(".pb-slider-banner").forEach(L=>{L!==s&&L.dispose?.()}),a.replaceChildren(Y,sa),k||Re.enqueueCars(u,{affiliateSlug:y,showroomSlug:v})}function Nn(){let a=M.get("working.publicCatalog.sliders.data",null),e=M.get("snapshot.public.slidersPublicHome.data",null),t=M.get("snapshot.public.slidersLandingHero.data",null),n=[...Fe(a),...Fe(e),...Fe(t)],i=new Set,r=n.filter(o=>{let s=String(o?.id??o?.code??"");return!s||i.has(s)?!1:(i.add(s),!0)}).slice(0,5);return r.length?(wn=r,r):wn}function Hr(a,e,t=""){let n=t?`/${encodeURIComponent(t)}/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(e)}`,i=String(a||"").trim();if(!i)return n;let r=Tn(i);return!r||r==="/"||r==="/public"?n:r.startsWith("/cars/")||r.startsWith("/transactions/")?`${n}${r}`:r.startsWith("/af/")||r.startsWith("/a/")?r:n}function Fr(a,e){let t=`/${encodeURIComponent(e)}`,n=String(a||"").trim();if(!n)return t;let i=Tn(n);return!i||i==="/"||i==="/public"?t:i.startsWith("/cars/")||i.startsWith("/transactions/")?`/${encodeURIComponent(e)}${i}`:i.startsWith("/showrooms/")||i.startsWith("/s/")?i:t}function Tn(a){let e=String(a||"").trim();if(e.startsWith("#/"))return e.slice(1);if(e.startsWith("/#/"))return e.slice(2);if(e.startsWith("/"))return e.replace(/\/$/,"")||"/";try{let t=new URL(e,window.location.origin);if(t.hash.startsWith("#/"))return t.hash.slice(1);if(t.origin===window.location.origin||Or(t.hostname))return t.pathname.replace(/\/$/,"")||"/"}catch{}return""}function Or(a){let e=st(a),t=Oa(),n=t.default;return e?Object.keys(t).some(i=>t[i]===e)?!0:!!n&&e.endsWith(`.${n}`):!1}function Fe(a){return Array.isArray(a)?a.filter(Boolean):Array.isArray(a?.sliders)?a.sliders.filter(Boolean):Array.isArray(a?.data?.sliders)?a.data.sliders.filter(Boolean):[]}function Kr(a,e,t=null){let n=document.createElement("div");n.className="mt-1 rounded-[24px] border border-white/16 bg-white/10 px-4 py-3 backdrop-blur md:flex md:items-center md:justify-between xl:px-5",_a(n,"catalog.filter.toolbar");let i=document.createElement("div");i.className="";let r=document.createElement("h2");r.className="break-words text-xs font-bold tracking-normal text-[var(--pb-text-strong)]",r.textContent=t?.showroom?.name?`Mobil Pilihan ${t.showroom.name}`:"Mobil Pilihan Terbaik";let o=document.createElement("p");o.className="text-xs font-medium text-[var(--pb-text-muted)]";let s=document.createElement("a");return s.href=x.catalogPath(),s.className="hidden inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--pb-brand-accent)] no-underline",s.textContent="Semua >",i.append(r,o),n.append(i,s),n}function Ur({cars:a,router:e,isRefreshing:t,loadFailed:n=!1,showFavorite:i=!1}){if(t){let o=document.createElement("div");return o.className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3",o.append($a({lines:4}),$a({lines:4}),$a({lines:4}),$a({lines:4})),o}if(!a.length&&n)return Ja("Katalog gagal dimuat");if(!a.length)return ge({title:"Mobil tidak ditemukan",description:"Ubah kata kunci atau filter untuk melihat katalog lainnya."});let r=document.createElement("div");return r.className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3",a.forEach(o=>{r.append(Nt({car:o,showFavorite:i,isFavorite:i&&wa.isFavorited(o.id),onToggleFavorite:s=>wa.toggle(s.id).catch(l=>{W(l?.message||"Favorit gagal disimpan.",{type:"error",key:"favorite-toggle-error",dedupeMs:3e3})}),onOpenDetail:s=>{_.saveScrollPosition(window.scrollY),_.setSelectedCar(s.id),e.navigate(x.carDetailPath(s.id))}}))}),r}function Gr(a={},e="newest",t={},n=null,i=!1,r=null,{root:o=null,context:s=null,sliderNode:l=null}={}){let p=document.createElement("div");p.className=i?"relative isolate min-h-screen overflow-x-clip bg-transparent":`relative isolate min-h-screen overflow-x-clip ${We}`,Dn(p,n,In());let u=document.createElement("div");return u.className="relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-4 py-4 sm:px-6 sm:py-6 2xl:max-w-[1240px]",zn(u,o,s),u.append(ke({filters:a,quickFilter:e,options:t,activeFilterCount:se(a)}),l??Ke(),Rn({count:0,meta:{},affiliate:r}),$a({lines:8})),p.append(u),p}function zn(a,e,t){let n=z.isAuthenticated(),i=z.role();if(!n||!["buyer","seller"].includes(i))return;let r=t?.path??"/",o=z.user(),s=JSON.stringify({activePath:r,role:i,user:[o?.id,o?.name,o?.full_name,o?.username,o?.email,o?.avatar_url,o?.photo_url,o?.profile_photo_url]}),l=e?.querySelector?.("#byrtx_desktop_top_nav"),p=l?.dataset.catalogHeaderSignature===s?l:Rt({activePath:r,brandLabel:i==="seller"?"Marketing":qe(o),brandIcon:i==="seller"?"showroom":"car",user:o,onNavigate:g=>t?.router?.navigate(g)});p.dataset.catalogHeaderSignature=s;let u={navigate:g=>t?.router?.navigate(g)},b=e?.querySelector?.("#byr_profile_header"),c=b?.dataset.catalogHeaderSignature===s?b:po({user:o,actions:u});c.dataset.catalogHeaderSignature=s,a.append(p,c)}function Wr(a,e,t,{isAffiliateRoute:n,isShowroomRoute:i,affiliateSlug:r,showroomSlug:o,affiliate:s}={}){let l=JSON.stringify(e),p=a?.querySelector?.("#pubcat_slider_banner, #pubcat_slider_skeleton");if(p?.dataset.renderSignature===l)return p;p?.classList.contains("pb-slider-banner")&&p.dispose?.(),p?.remove?.();let u=e.length?Et({sliders:e,idPrefix:"pubcat",context:"public",onNavigate:b=>t?.router?.navigate(b),resolveCtaUrl:b=>n?Hr(b,r,s?.showroom?.slug??""):i?Fr(b,o):b,fallback:()=>Ke()}):Ke();return u.dataset.renderSignature=l,u}function Vr(a,e={}){let t=M.getState(),n=t.modules?.public?.catalog??{},i=t.modules?.public?.context??{},r=t.auth?.user??null;return JSON.stringify({path:a?.path,route:a?.name??a?.route?.name,auth:[t.auth?.isAuthenticated,t.auth?.role,r],publicContext:[i.mode,i.affiliate,i.showroom,i.invalidSlug],filters:[n.filters,n.quickFilter,n.page,n.limit,n.isFilterOpen],catalogData:[t.working?.publicCatalog?.catalog?.data,t.snapshot?.public?.catalog?.data],sliders:Nn(),favorites:t.runtime?.favorites,locations:[t.working?.publicCatalog?.masterLocation?.data,t.snapshot?.public?.masterLocation?.data],flags:[!!e.notFound,!!e.isLoadingMore,!!e.isRefreshing],mobile:Pn()})}function Ke(){let a=document.createElement("section");a.id="pubcat_slider_skeleton",a.className="relative overflow-hidden rounded-[24px] border border-white/45 bg-white/20 shadow-[0_22px_58px_rgba(15,23,42,.10)] backdrop-blur",a.style.aspectRatio="16 / 5",a.setAttribute("aria-hidden","true");let e=document.createElement("span");e.className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.58),transparent)] animate-[pbPublicSliderShimmer_1.2s_infinite]";let t=document.createElement("span");t.className="absolute inset-4 grid grid-cols-[minmax(0,1fr)_34%] items-center gap-4";let n=document.createElement("span");n.className="grid gap-3",["h-4 w-24","h-8 w-3/4","h-4 w-1/2"].forEach(r=>{let o=document.createElement("span");o.className=`${r} rounded-full bg-white/55`,n.append(o)});let i=document.createElement("span");return i.className="h-full min-h-0 rounded-[18px] bg-white/45",t.append(n,i),a.append(e,t),Jr(),a}var $n=!1;function Jr(){if($n||typeof document>"u")return;$n=!0;let a=document.createElement("style");a.id="pubcat-slider-skeleton-style",a.textContent="@keyframes pbPublicSliderShimmer{100%{transform:translateX(100%)}}",document.head.append(a)}function qr(a){let e=_.consumeScrollPosition();e!==null&&(a?.router?.tahanGulirSekali?.(),requestAnimationFrame(()=>{window.scrollTo({top:e,left:0,behavior:"instant"})}))}function Yr({canLoadMore:a,isLoadingMore:e,onLoadMore:t}){let n=document.createElement("div");if(n.className="mt-6 grid gap-4 place-items-center",!a){let r=document.createElement("p");return r.className="text-xs text-[var(--pb-text-muted)]",r.textContent="Semua mobil yang cocok sudah ditampilkan.",n.append(r,Sn()),n}let i=ta({label:e?"Memuat...":"Muat lebih banyak",variant:"secondary",disabled:e,onClick:t,designHook:"catalog.load_more.button"});return i.classList.add("w-full","xsm:w-auto","px-6","py-3"),n.append(i,Sn()),n}function Rn({count:a,meta:e,affiliate:t}){return""}function In(){let a=document.createElement("div");return a.className="pointer-events-none absolute inset-0",a.innerHTML=`
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(255,255,255,0.18)_0,transparent_2px),radial-gradient(circle_at_72%_18%,rgba(255,255,255,0.14)_0,transparent_2px),radial-gradient(circle_at_36%_42%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_83%_34%,rgba(255,255,255,0.14)_0,transparent_2px),radial-gradient(circle_at_22%_62%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_64%_72%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_48%_88%,rgba(255,255,255,0.14)_0,transparent_2px)] bg-[length:100%_100%] opacity-70"></div>
  `,a}function Dn(a,...e){e.filter(Boolean).forEach(t=>a.append(t))}function Ue(a){Array.from(a?.querySelectorAll?.(".pb-slider-banner")??[]).forEach(t=>t.dispose?.())}function Sn(){let a=document.createElement("div");return a.className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-medium text-[var(--pb-text-muted)]",["Inspeksi jelas","Harga terarah","Support cepat"].forEach(e=>{let t=document.createElement("span");t.className="inline-flex items-center gap-2";let n=document.createElement("span");n.className="h-2 w-2 rounded-full bg-[var(--pb-brand-primary)]";let i=document.createElement("span");i.textContent=e,t.append(n,i),a.append(t)}),a}async function Hn(a,e,t){t.isLoadingMore=!0,Sa(a,e,t);try{let n=x.routeAffiliateSlug(e),i=x.routeShowroomSlug(e),r=_.page()+1,o={affiliateSlug:n,showroomSlug:i,filters:_.filters(),page:_.page()},s=_.cachedCatalog(o),l=Fn(_.workingCatalog(null)??s??{cars:[],meta:{}},s,_.page()),p=await Ba.list({page:r,limit:_.limit(),filters:_.filters(),affiliateSlug:n,showroomSlug:i});_.incrementPage(),_.setWorkingCatalog({cars:[...l?.cars??[],...p?.cars??[]],meta:p?.meta??l?.meta??{},brandKey:l?.brandKey??""})}catch(n){W(n.message||"Gagal memuat mobil tambahan.",{type:"error"})}finally{t.isLoadingMore=!1,Sa(a,e,t)}}function Fn(a,e,t){if(!a||!e||Number(t)<=1)return a;let n=Array.isArray(a.cars)?a.cars:[],i=Array.isArray(e.cars)?e.cars:[];if(i.length<=n.length)return a;let r=new Set(n.map(o=>String(o?.id??"")));return{...e,...a,cars:[...n,...i.filter(o=>!r.has(String(o?.id??"")))]}}function se(a){return Object.entries(a).reduce((e,[t,n])=>t==="keyword"||t==="brand_name"||t==="location_name"||t==="body_type"?e:t==="brand_names"&&Array.isArray(n)||t==="location_names"&&Array.isArray(n)?e+n.filter(Boolean).length:n!==""&&n!==null&&n!==void 0?e+1:e,0)}var Oe="";function An(a){return Ve(a).map(e=>e.trim().toLowerCase()).filter(Boolean).sort().join(",")}function Xr(a,e,{affiliateSlug:t,showroomSlug:n}){let i=An(a);if(i===String(e?.brandKey??""))return;let r=`${n}|${t}|${i}`;Oe!==r&&(Oe=r,Ba.list({page:1,limit:_.limit(),filters:{brand_names:Ve(a)},affiliateSlug:t,showroomSlug:n}).then(o=>{Oe!==r||An(_.filters())!==i||_.setWorkingCatalog({cars:o?.cars??[],meta:o?.meta??{},brandKey:i})}).catch(o=>{o?.name!=="AbortError"&&W(o?.message||"Mobil untuk merek ini gagal dimuat.",{type:"error",key:"catalog-brand-filter"})}))}function Qr(a,e=null,t={}){a=Je(a);let n=Array.isArray(t?.brand_options)?t.brand_options.map(i=>String(i?.name??"").trim()).filter(Boolean):[];return{brands:n.length?n:jn(a.map(i=>i.brand_name)),transmissions:jn(a.map(i=>i.transmission)),locations:to(e)}}function Zr(a){return{hiddenCount:se(a),selects:[]}}function ao(a={}){return/^\d{4}/.exec(String(a.registration_date??""))?.[0]??""}function jn(a){return[...new Set(a.filter(Boolean))].sort()}function eo(){return Ga.normalizeLocationMaster(M.get("working.publicCatalog.masterLocation.data",null)??M.get("snapshot.public.masterLocation.data",null))}function to(a){return(a?.data?.cities??[]).filter(e=>e.status==="active").map(e=>On(e.name)).filter(Boolean).sort((e,t)=>e.localeCompare(t))}function On(a){return String(a??"").trim().replace(/^kabupaten\s+/i,"")}function no(a,e,t,n){return a?.total?e<Number(a.total):e>=t*n}function io(a,e){let t=[...a];return e==="promo"?t.filter(n=>Number(n.price_discount??0)>0&&Number(n.price_discount)<Number(n.price_cash??0)):e==="price-low"?t.sort((n,i)=>Ge(n)-Ge(i)):e==="mileage-low"?t.sort((n,i)=>Number(n.mileage_km??999999999)-Number(i.mileage_km??999999999)):t.sort((n,i)=>{let r=Date.parse(n.published_at??n.created_at??"")||Number(n.id??0);return(Date.parse(i.published_at??i.created_at??"")||Number(i.id??0))-r})}function ro(a,e={}){let t=String(e.keyword??"").trim().toLowerCase(),n=Ve(e).map(u=>u.toLowerCase()),i=String(e.transmission??"").trim().toLowerCase(),r=oo(e).map(Ln),o=Number(e.min_price_cash??0),s=Number(e.max_price_cash??0),l=String(e.body_type??"").trim().toLowerCase(),p=String(e.year??"").trim();return Je(a).filter(u=>{let b=[u.brand_name,u.model_name,u.sub_model_name,u.location_name,u.transmission].filter(Boolean).join(" ").toLowerCase(),c=Ge(u);return!(t&&!b.includes(t)||n.length>0&&!n.includes(String(u.brand_name??"").toLowerCase())||i&&String(u.transmission??"").toLowerCase()!==i||r.length>0&&!r.includes(Ln(u.location_name))||o>0&&c<o||s>0&&c>s||p&&ao(u)!==p||l&&String(u.body_type||kt).toLowerCase()!==l)})}function Ve(a){if(Array.isArray(a?.brand_names))return[...new Set(a.brand_names.map(String).filter(Boolean))];let e=String(a?.brand_name??"");return e?[e]:[]}function oo(a){if(Array.isArray(a?.location_names))return[...new Set(a.location_names.map(String).filter(Boolean))];let e=String(a?.location_name??"");return e?[e]:[]}function Ln(a){return On(a).replace(/^kota\s+/i,"").toLowerCase()}function Je(a=[]){return(Array.isArray(a)?a:[]).filter(e=>["published","view_sold"].includes(String(e?.listing_status??"").toLowerCase()))}function Ge(a){let e=Number(a.price_discount??0),t=Number(a.price_cash??0);return e>0&&e<t?e:t}function so(a){return String(a?.name??a?.route?.name??"")==="public.example-catalog"||Le(a?.path)}function lo(){return{id:0,name:B.appName,logoUrl:Rr,headerColor:""}}function Mn(a){let e=String(a?.name??a?.route?.name??""),t=String(a?.path??"");return e==="public.catalog"||e==="public.catalog-alias"||t==="/"&&!x.customDomainShowroomSlug()||t==="/public"}function po({user:a,actions:e}){let t=document.createElement("header");t.id="byr_profile_header",t.className="relative flex min-w-0 items-start justify-between gap-3 px-1 py-1 md:hidden",t.dataset.ds="buyer.dashboard.profile_header";let n=document.createElement("section");n.className="flex min-w-0 flex-1 items-start gap-3";let i=document.createElement("button");i.id="byr_mobile_menu_button",i.type="button",i.hidden=!0,i.className="hidden",i.setAttribute("aria-hidden","true"),i.setAttribute("aria-label","Open menu"),i.append(X("bars",{className:"block h-5 w-5 leading-none"})),n.append(i,co(a));let r=document.createElement("section");return r.className="relative z-20 inline-flex shrink-0 items-center justify-end gap-2",r.append(xt({idPrefix:"byr_mobile",compact:!0,onNavigate:e.navigate,withBackdrop:!0}),uo({user:a,actions:e,compact:!0})),t.append(n,r),t}function co(a){let e=qe(a)||"User",t=document.createElement("section");t.className="grid min-w-0 gap-0.5";let n=document.createElement("h1");return n.className="truncate text-lg font-black leading-tight tracking-normal text-[var(--pb-text-strong)]",n.textContent=` ${e}`,t.append(n,go("p","truncate text-[5] font-semibold text-[var(--pb-text-muted)]","Selamat datang kembali!")),t}function qe(a={}){return a.name??a.full_name??a.username??a.email?.split("@")[0]??"User"}function En(a={}){return qe(a).split(/\s+/).filter(Boolean).slice(0,2).map(e=>e[0]?.toUpperCase()).join("")||"U"}function uo({user:a,actions:e,compact:t=!1}={}){let n=document.createElement("button");n.type="button",n.className=t?"inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]":"inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",n.setAttribute("aria-label","Buka profil buyer"),n.title="Profil",n.addEventListener("click",()=>e?.navigate?.("/profile"));let i=a?.avatar_url??a?.photo_url??a?.profile_photo_url??"";if(i){let r=document.createElement("img");return r.src=mo(i),r.alt="Avatar buyer",r.loading="lazy",r.className="block h-full w-full object-cover",r.addEventListener("error",()=>{n.textContent=En(a)},{once:!0}),n.append(r),n}return n.textContent=En(a),n}function mo(a){let e=String(a??"").trim();return e?/^(https?:|data:|blob:)/.test(e)||e.startsWith("/")?e:`/storage/${e.replace(/^\/+/,"")}`:""}function go(a,e,t){let n=document.createElement(a);return n.className=e,n.textContent=t??"",n}var bo={brand:{appName:"BeliMobil",shortMark:"BM",tagline:"Satu platform untuk manajemen Showroom Mobil",logoIcon:"brandMark",logoMarkAsset:"brand.logoMark"},contact:{whatsapp:""},colors:{primary:"#1e81b0",secondary:"#17698f",accent:"#eab676",pageBg:"#faf4ed",surface:"#ffffff",surfaceMuted:"#faf4ed",inset:"#f5ece1",text:"#1c1917",textStrong:"#2f2a26",textMuted:"#6f665e",border:"#e7dccd",borderStrong:"#d8c9b4",overlay:"rgba(28, 25, 23, 0.55)",success:"#15803d",warning:"#b45309",danger:"#b91c1c",info:"#1e81b0",publicCanvasStart:"#ffffff",publicCanvasMid:"#faf4ed",publicCanvasEnd:"#f5ece1"},shell:{publicHeaderBg:"rgba(255, 255, 255, 0.92)",appHeaderBg:"rgba(255, 255, 255, 0.95)",sidebarStart:"#1e81b0",sidebarEnd:"#17698f",navActiveBg:"rgba(255, 255, 255, 0.18)",navText:"#ffffff"},button:{primaryFrom:"#15803d",primaryTo:"#1a9a49",secondaryBg:"#ffffff",secondaryText:"#17698f",ghostText:"#17698f"},surface:{cardBg:"#ffffff",cardBorder:"#e7dccd",panelBg:"#ffffff",insetBg:"#faf4ed"},form:{searchBg:"#ffffff",inputBg:"#ffffff",controlBorder:"#d8c9b4",focus:"#1e81b0",chipBg:"#ffffff",chipText:"#4a423b",chipActiveFrom:"#1e81b0",chipActiveTo:"#17698f"},state:{emptyBg:"#ffffff",errorBg:"#ffffff",errorBorder:"#f0c9c9",badgeNeutralBg:"#f3ece3"},layout:{spacingScale:1,radiusScale:1,shadowDepth:1}},Kn=globalThis.__PROJECTB_THEME_DEFAULTS__?typeof structuredClone=="function"?structuredClone(globalThis.__PROJECTB_THEME_DEFAULTS__):JSON.parse(JSON.stringify(globalThis.__PROJECTB_THEME_DEFAULTS__)):bo;function Un(){return lt(globalThis.__PROJECTB_GET_THEME__?.()??globalThis.__PROJECTB_THEME__??Kn)}var Gn={public:"/",buyer:"/buyer",seller:"/seller",admin:"/admin",affiliate_admin:"/affiliate"},V={async loginForRole(a,e){let t=await ha.login(e),n=ha.user()?.role??"public";if(n!==a){await ha.logout();let i=new Error(this.roleMismatchMessage(a,n));throw i.code="ROLE_MISMATCH",i.selectedRole=a,i.actualRole=n,i}return t},login(a){return ha.login(a)},async registerForRole(a,e){if(!this.canRegisterRole(a))throw new Error(`Registrasi ${this.roleLabel(a)} tidak tersedia dari halaman ini.`);return await ha.register({...e,role:a}),a!=="buyer"?{authenticated:!1}:(await this.loginForRole(a,{email:e.email,password:e.password}),{authenticated:!0})},logout(){return ha.logout()},supportedRoles(){return["buyer","seller","admin","affiliate_admin"]},normalizeRole(a){return this.supportedRoles().includes(a)?a:"buyer"},normalizeAuthMode(a){return a==="register"?"register":"login"},canRegisterRole(a){return a==="buyer"},registerPathForRole(a){return a==="seller"?"/daftar-showroom":null},homeForRole(a){return Gn[a]??Gn.public},canOpenPath(a,e){return!e||typeof e!="string"?!1:a==="admin"?e==="/admin"||e.startsWith("/admin/"):a==="affiliate_admin"?e==="/affiliate"||e.startsWith("/affiliate/"):a==="buyer"?e==="/buyer"||e.startsWith("/buyer/"):a==="seller"?e==="/seller"||e.startsWith("/seller/"):e==="/"||e.startsWith("/cars/")||e.startsWith("/transactions/")},resolveAfterLogin({selectedRole:a,actualRole:e,fromPath:t}){return e===a&&this.canOpenPath(e,t)?t:this.homeForRole(e)},roleMismatchMessage(a,e){return`Akun ${this.roleLabel(e)} tidak bisa masuk lewat jalur ${this.roleLabel(a)}.`},roleLabel(a){return Ca(a)},roleCopy(a){return a==="seller"?{title:"Masuk sebagai showroom",description:"Kelola showroom, listing, dan transaksi."}:a==="admin"?{title:"Masuk sebagai admin",description:"Pantau user, approval, dan operasional."}:a==="affiliate_admin"?{title:"Masuk sebagai marketing",description:"Pantau aktivitas, ledger, dan settlement."}:{title:"Masuk sebagai buyer",description:"Lanjutkan transaksi dan pembayaran."}}};function Wn(a,e){let t=String(a??"").trim();return t.includes("@")?{email:t,password:e}:{buyer_username:t.toLowerCase(),password:e}}var ko=[{role:"buyer",label:"Buyer",icon:"transaction",futureCopy:"Transaksi dan pembayaran."},{role:"seller",label:"Showroom",icon:"showroom",futureCopy:"Showroom dan listing."},{role:"admin",label:"Admin",icon:"dashboard",futureCopy:"Operasi dan approval."},{role:"affiliate_admin",label:"Marketing",icon:"affiliate",futureCopy:"Aktivitas dan komisi."}],fo=Object.freeze({seller:"seller",admin:"admin",affiliate_admin:"affiliate"}),ca=!1,ho="bg-[radial-gradient(circle_at_12%_10%,color-mix(in_srgb,var(--pb-brand-primary)_18%,transparent),transparent_32%),radial-gradient(circle_at_88%_18%,color-mix(in_srgb,var(--pb-brand-accent)_16%,transparent),transparent_30%),linear-gradient(135deg,#faf4ed,#f8fafc_44%,#eaf4f9)]";function qn(){let a=null,e=null,t={selectedRole:"buyer",authMode:"login",isSubmitting:!1,error:""},n=()=>(e??(e=Wa({id:"auth_background_video_layer",fallbackClassName:ho,overlayClassName:"bg-white/42"})),e);return t.getBackgroundVideoLayer=n,ma({bootstrap(i){t.selectedRole=V.normalizeRole(i.query.role),t.authMode=V.normalizeAuthMode(i.query.mode),t.error="",t.isSubmitting=!1},mount(i){return a=document.createElement("div"),a.className="relative isolate min-h-screen overflow-hidden bg-transparent",ba(a,i,t,n),a},hydrate(i){ba(a,i,t,n)},dispose(){e?.dispose?.(),e=null}})}function ba(a,e,t,n=null){if(!a)return;let i=z.role(),r=Ye(e.query.from),o=fo[t.selectedRole];if(o&&!z.isAuthenticated()&&Oa()[o]){e.router.navigate(`/login/${o}`);return}let s=document.createElement("main");s.id="hr_auth_frame",s.className=ca?"relative z-10 mx-auto grid min-h-screen w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,430px)] lg:items-center":"relative z-10 mx-auto grid min-h-screen w-full items-center justify-items-center px-4 py-6 sm:px-6 sm:py-10 lg:justify-items-end lg:px-10";let l=document.createElement("div");l.className=ca?"grid gap-5":"hidden",ca||l.setAttribute("aria-hidden","true"),l.append(xo({requestedPath:r}),_o({selectedRole:t.selectedRole,onChange:b=>{t.selectedRole=b,V.canRegisterRole(b)||(t.authMode="login"),t.error="",ba(a,e,t)}}));let p=document.createElement("aside");if(p.className="grid w-full max-w-[460px] gap-4",p.append(yo(e.router)),z.isAuthenticated()){let b=V.resolveAfterLogin({selectedRole:i,actualRole:i,fromPath:r});p.append(vo(V.roleLabel(i))),window.setTimeout(()=>{z.isAuthenticated()&&e.router.navigate(b)},0)}else p.append(wo({selectedRole:t.selectedRole,authMode:t.authMode,requestedPath:r,isSubmitting:t.isSubmitting,error:t.error,onModeChange:b=>{t.authMode=b,t.error="",ba(a,e,t)},onLogin:b=>Lo(b,e,t,a),onRegister:b=>Mo(b,e,t,a),onNavigate:b=>e?.router?.navigate(b)}));s.append(l,p);let u=n?.()??t.getBackgroundVideoLayer?.();a.replaceChildren(...[u,s].filter(Boolean)),jo(s)}function vo(a){let e=document.createElement("section");e.id="hr_auth_redirecting_section",e.className="grid gap-2 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 px-5 py-6 text-center shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl";let t=document.createElement("p");t.className="text-xs font-black text-gray-900",t.textContent="Sesi Anda masih aktif";let n=document.createElement("p");return n.className="text-xs leading-6 text-gray-600",n.textContent=`Mengarahkan ke dashboard ${a}...`,e.append(t,n),e}function yo(a){let e=ta({label:"Kembali ke landing page",variant:"secondary",onClick:()=>a.navigate("/")});return e.id="hr_auth_back_landing_button",e.classList.add("justify-self-start","rounded-full","px-4","shadow-sm","backdrop-blur","transition","duration-200","hover:-translate-y-0.5"),e}function xo({requestedPath:a}){let e=document.createElement("section");e.id="hr_auth_brand_section",e.hidden=!ca,e.setAttribute("aria-hidden",String(!ca)),e.className=ca?"relative overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/70 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:p-8":"hidden";let t=document.createElement("div");t.className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_20%,transparent)] blur-3xl";let n=document.createElement("div");n.className="relative grid max-w-xl gap-5";let i=document.createElement("div");i.className="grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--pb-brand-primary),var(--pb-brand-accent))] text-base font-black text-white shadow-[0_16px_40px_rgba(30,129,176,0.28)] transition duration-200 hover:scale-[1.02]",i.textContent="BM";let r=document.createElement("h1");r.className="max-w-lg text-3xl font-black leading-[0.98] tracking-[-0.04em] text-gray-950 sm:text-4xl",r.textContent="Masuk dengan akun yang tepat.";let o=document.createElement("p");o.className="max-w-md text-xs leading-6 text-gray-600 sm:text-sm",o.textContent=a?"Pilih level user, lalu lanjutkan ke halaman tujuan.":"Satu pintu untuk buyer, showroom, admin, dan marketing.";let s=document.createElement("div");return s.className="flex flex-wrap gap-2 text-[10px] font-semibold text-gray-600",["Cepat","Aman","Ringkas"].forEach((l,p)=>{let u=document.createElement("span");u.className="rounded-full border border-[var(--pb-card-border)] bg-white/75 px-3 py-1 shadow-sm",u.textContent=l,u.id=`hr_auth_brand_pill_${p+1}`,s.append(u)}),n.append(i,r,o,s),e.append(t,n),e}function _o({selectedRole:a,onChange:e}){let t=document.createElement("section");return t.id="hr_auth_role_section",t.hidden=!ca,t.setAttribute("aria-hidden",String(!ca)),t.className=ca?"grid gap-3 sm:grid-cols-2":"hidden",ko.forEach(n=>{let i=document.createElement("button");i.id=`hr_auth_role_${n.role}_button`,i.type="button",i.className=n.role===a?"group grid gap-3 rounded-[1.35rem] border border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] bg-white/90 p-4 text-left shadow-[0_18px_45px_rgba(30,129,176,0.16)] ring-2 ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)] transition duration-200 hover:-translate-y-0.5":"group grid gap-3 rounded-[1.35rem] border border-[var(--pb-card-border)] bg-white/65 p-4 text-left shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]",i.addEventListener("click",()=>e(n.role));let r=document.createElement("div");r.className="flex items-center gap-3";let o=document.createElement("div");o.className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pb-brand-primary)_12%,white),color-mix(in_srgb,var(--pb-brand-accent)_16%,white))] text-[var(--pb-brand-secondary)] shadow-sm transition duration-200 group-hover:scale-105",o.append(X(n.icon,{className:"h-5 w-5"}));let s=document.createElement("div");s.className="grid gap-1";let l=document.createElement("strong");l.className="text-xs font-black text-gray-950",l.textContent=n.label;let p=document.createElement("span");p.className="text-[10px] leading-5 text-gray-500",p.textContent=n.futureCopy,s.append(l,p),r.append(o,s);let u=document.createElement("span");u.className=n.role===a?"w-fit rounded-full bg-[color-mix(in_srgb,var(--pb-brand-accent)_28%,white)] px-2.5 py-1 text-[10px] font-bold text-[var(--pb-brand-secondary)]":"w-fit rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-gray-500",u.textContent=n.role===a?"Aktif":"Pilih",i.append(r,u),t.append(i)}),t}function wo({selectedRole:a,authMode:e,requestedPath:t,isSubmitting:n,error:i,onModeChange:r,onLogin:o,onRegister:s,onNavigate:l}){let p=V.roleCopy(a),u=V.canRegisterRole(a),b=u?e:"login",c=document.createElement("section");c.id="hr_auth_panel_section",c.className="relative grid gap-5 overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/80 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl transition duration-300 sm:p-6";let g=document.createElement("div");g.className="grid gap-1.5";let k=document.createElement("h2");k.className="text-xl font-black tracking-[-0.03em] text-gray-950",k.textContent=b==="register"?`Daftar ${V.roleLabel(a)}`:"Masuk ke akun";let f=document.createElement("p");if(f.className="text-xs leading-6 text-gray-600",f.textContent=t?"Masuk, lalu kembali ke halaman tujuan.":a==="buyer"&&b==="login"?"Gunakan username atau email beserta password akun Buyer Anda.":"Gunakan email dan password sesuai akun Anda.",g.append(k,f),c.append(g),u&&c.append($o({activeMode:b,onModeChange:r})),!u){let y=V.registerPathForRole(a),v=document.createElement("p");if(v.id=`hr_auth_${a}_no_register_note`,v.className="rounded-2xl bg-[var(--pb-surface-muted)] px-3 py-2 text-xs leading-6 text-gray-600",y){v.append(document.createTextNode("Belum punya showroom? Pendaftaran ada di halaman terpisah."));let h=document.createElement("button");h.id="hr_auth_seller_register_link",h.type="button",h.className="ml-1 font-bold text-[var(--pb-brand-secondary)] underline underline-offset-2",h.textContent="Daftarkan showroom",h.addEventListener("click",()=>l?.(y)),v.append(h)}else v.textContent="Level User ini memakai akun dari admin.";c.append(v)}return c.append(b==="register"?Ao({selectedRole:a,isSubmitting:n,error:i,onSubmit:s}):So({selectedRole:a,isSubmitting:n,error:i,onSubmit:o})),c}function $o({activeMode:a,onModeChange:e}){let t=document.createElement("div");return t.className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-100/80 p-1",t.append(Vn("login","Masuk",a,e),Vn("register","Daftar",a,e)),t}function Vn(a,e,t,n){let i=document.createElement("button");return i.id=`hr_auth_tab_${a}_button`,i.type="button",i.className=a===t?"rounded-xl bg-white px-3 py-2.5 text-xs font-black text-gray-950 shadow-sm transition duration-200":"rounded-xl px-3 py-2.5 text-xs font-bold text-gray-500 transition duration-200 hover:bg-white/70 hover:text-gray-800",i.textContent=e,i.addEventListener("click",()=>n?.(a)),i}function So({selectedRole:a,isSubmitting:e,error:t,onSubmit:n}){let i=document.createElement("form");i.className="grid gap-3";let r=a==="buyer";if(i.append(va({id:`hr_auth_login_${a}_email_input`,name:r?"identifier":"email",label:r?"Username atau email":"Email",type:r?"text":"email",placeholder:Eo(a)}),va({id:`hr_auth_login_${a}_password_input`,name:"password",label:"Password",type:"password",placeholder:"Password akun"})),t){let s=document.createElement("p");s.className="rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",s.textContent=t,i.append(s)}let o=ta({label:e?"Memproses...":`Masuk ${a}`,variant:"primary",disabled:e});return o.id=`hr_auth_login_${a}_submit_button`,o.type="submit",o.classList.add("w-full","shadow-[0_16px_34px_rgba(30,129,176,0.24)]","transition","duration-200","hover:-translate-y-0.5","active:translate-y-0"),i.append(o),i.addEventListener("submit",s=>{s.preventDefault();let l=Object.fromEntries(new FormData(i));n?.(r?Wn(l.identifier,l.password):{email:l.email,password:l.password})}),i}function Ao({selectedRole:a,isSubmitting:e,error:t,onSubmit:n}){let i=document.createElement("form");if(i.className="grid gap-3",i.append(va({id:`hr_auth_register_${a}_name_input`,name:"name",label:"Nama",placeholder:a==="seller"?"Nama pemilik showroom":"Nama buyer"}),va({id:`hr_auth_register_${a}_phone_input`,name:"phone_number",label:"Nomor WhatsApp",placeholder:"081234567890",required:!1}),va({id:`hr_auth_register_${a}_email_input`,name:"email",label:"Email",type:"email",placeholder:Co(a)}),va({id:`hr_auth_register_${a}_password_input`,name:"password",label:"Password",type:"password",placeholder:"Minimal 6 karakter"}),Jn({id:`hr_auth_register_${a}_address_input`,name:"address",label:"Alamat",placeholder:"Alamat domisili",required:!1})),a==="seller"&&i.append(va({id:"hr_auth_register_seller_showroom_name_input",name:"showroom_name",label:"Nama showroom",placeholder:"Nama showroom"}),Jn({id:"hr_auth_register_seller_showroom_address_input",name:"showroom_address",label:"Alamat showroom",placeholder:"Alamat showroom",required:!1})),t){let s=document.createElement("p");s.className="rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",s.textContent=t,i.append(s)}let r=ta({label:e?"Mendaftarkan...":Po(a),variant:"primary",disabled:e});r.id=`hr_auth_register_${a}_submit_button`,r.type="submit",r.classList.add("w-full","shadow-[0_16px_34px_rgba(30,129,176,0.24)]","transition","duration-200","hover:-translate-y-0.5","active:translate-y-0"),i.append(r);let o=document.createElement("p");return o.className="text-xs leading-6 text-gray-600",o.textContent=a==="seller"?"Akun showroom akan masuk antrean approval admin sebelum bisa login.":"Akun buyer aktif setelah registrasi dan akan langsung diarahkan ke area buyer.",i.append(o),i.addEventListener("submit",s=>{s.preventDefault();let l=Object.fromEntries(new FormData(i)),p={name:l.name,phone_number:l.phone_number,email:l.email,password:l.password,address:l.address};a==="seller"&&(p.showroom={name:l.showroom_name,address:l.showroom_address,phone_number:l.phone_number}),n?.(p)}),i}function va({id:a,name:e,label:t,type:n="text",placeholder:i="",required:r=!0}){let o=document.createElement("label");o.className="grid gap-1.5 text-xs font-semibold text-gray-700",o.textContent=t;let s=document.createElement("input");return s.id=a,s.name=e,s.type=n,s.required=r,s.placeholder=i,s.className="min-h-11 min-w-0 w-full rounded-2xl border border-gray-200 bg-white/90 px-4 py-2.5 text-xs text-gray-950 outline-none transition duration-200 placeholder:text-[var(--pb-text-muted)] focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] focus:bg-white focus:ring-4 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)]",o.append(s),o}function Jn({id:a,name:e,label:t,placeholder:n="",required:i=!0}){let r=document.createElement("label");r.className="grid gap-1.5 text-xs font-semibold text-gray-700",r.textContent=t;let o=document.createElement("textarea");return o.id=a,o.name=e,o.required=i,o.placeholder=n,o.rows=3,o.className="min-h-24 min-w-0 w-full resize-y rounded-2xl border border-gray-200 bg-white/90 px-4 py-2.5 text-xs text-gray-950 outline-none transition duration-200 placeholder:text-[var(--pb-text-muted)] focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] focus:bg-white focus:ring-4 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)]",r.append(o),r}function jo(a){!a||typeof a.animate!="function"||a.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:240,easing:"cubic-bezier(0.22, 1, 0.36, 1)"})}async function Lo(a,e,t,n){t.isSubmitting=!0,t.error="",ba(n,e,t);try{await V.login(a);let i=z.role(),r=Ye(e.query.from),o=V.resolveAfterLogin({selectedRole:i,actualRole:i,fromPath:r});W(`Login ${i} berhasil.`,{type:"success",key:"auth-login-success",dedupeMs:3e3}),e.router.navigate(o);return}catch(i){t.error=i.message||"Login gagal.",W(t.error,{type:"error",key:"auth-login-error",dedupeMs:3e3})}t.isSubmitting=!1,ba(n,e,t)}async function Mo(a,e,t,n){t.isSubmitting=!0,t.error="",ba(n,e,t);try{if((await V.registerForRole(t.selectedRole,a))?.authenticated){let r=z.role(),o=t.selectedRole,s=Ye(e.query.from),l=V.resolveAfterLogin({selectedRole:o,actualRole:r,fromPath:s});W(`Registrasi ${o} berhasil.`,{type:"success"}),e.router.navigate(l);return}t.authMode="login",W("Registrasi showroom berhasil. Tunggu approval admin sebelum login.",{type:"success"})}catch(i){t.error=i.message||"Registrasi gagal.",W(t.error,{type:"error"})}finally{t.isSubmitting=!1,ba(n,e,t)}}function Ye(a){return!a||typeof a!="string"||!a.startsWith("/")?"":a}function Eo(a){return a==="seller"?"seller@projectb.local":a==="admin"?"admin@projectb.local":a==="affiliate_admin"?"affiliate@projectb.local":"Username atau buyer@projectb.local"}function Co(a){return a==="seller"?"seller-baru@projectb.local":"buyer-baru@projectb.local"}function Po(a){return a==="seller"?"Daftar showroom":"Daftar buyer"}var O=`${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??""}images/landing/`,H=Object.freeze({nav:{logoTeal:`${O}logo-carlynk-teal.webp`,logoPutih:`${O}logo-carlynk-putih.webp`,daftar:"Daftar",masuk:"Masuk",produk:"Fitur Lengkap"},hero:{judul:"Satu Platform untuk *Manajemen Showroom Mobil*",deskripsi:"Solusi terintegrasi untuk pengelolaan katalog mobil, jangkauan pembeli nasional, penerimaan booking fee dan sistem affiliate profesional, praktis dan hemat biaya.",gambar:{lebar:894,tinggi:745,ponsel:`${O}hero-ponsel.webp`,mobil:[{kunci:"suv",gambar:`${O}hero-mobil-suv.webp`,x:251,y:127,lebar:390,tinggi:194},{kunci:"sedan",gambar:`${O}hero-mobil-sedan.webp`,x:0,y:255,lebar:456,tinggi:164},{kunci:"hatchback",gambar:`${O}hero-mobil-hatchback.webp`,x:202,y:414,lebar:399,tinggi:170}]},alt:"Katalog mobil showroom tampil di layar ponsel",tombolUtama:"Buat Showroom Sekarang",tombolKedua:"Contoh Katalog"},masalah:{judul:"*Masih Mengandalkan* Jualan Mobil Hanya Lewat Media Sosial & Brosur?",subjudul:"Hambatan utama dalam meningkatkan omzet penjualan di era digital",latar:`${O}bg-showroom-teal.jpg`,slides:[[{teks:"Calon pembeli sering *bingung mencari stok* mobil yang masih ready karena *postingan tertimbun*.",gambar:`${O}masalah-bingung-cari-stok.webp`,alt:"Pembeli kebingungan mencari stok mobil"},{teks:"Harus *membalas chat satu per satu* untuk menanyakan spesifikasi, harga, atau kondisi unit.",gambar:`${O}masalah-balas-chat.webp`,alt:"Penjual membalas chat satu per satu"}]]},menu:{judul:"Menu & Fitur",fitur:[{id:"katalog",judul:"Katalog Online",layar:"katalog"},{id:"detail-mobil",judul:"Halaman Detail Mobil",layar:"detail"},{id:"daftar-stok",judul:"Kelola Stok",layar:"stok"},{id:"inspeksi",judul:"Inspeksi Kendaraan",layar:"detail"},{id:"booking",judul:"Booking Fee Online",layar:"booking"},{id:"transfer",judul:"Konfirmasi Transfer",layar:"transfer"},{id:"data-pelanggan",judul:"Data Pelanggan",layar:"pelanggan"},{id:"link-marketing",judul:"Tim Marketing & Affiliate",layar:"marketing"},{id:"komisi",judul:"Komisi Otomatis",layar:"marketing"},{id:"dasbor",judul:"Dasbor Penjualan",layar:"dasbor"},{id:"branding",judul:"Custom Branding",layar:"branding"},{id:"domain",judul:"Domain Sendiri",layar:"domain",paket:"Paket tertentu"}]},kenapa:{judul:"Kenapa Harus Carlynk.id?",poin:[{ikon:"kilat",judul:"Instan Setup",deskripsi:"Bangun showroom digital profesional dan tampilkan katalog unit dalam hitungan menit."},{ikon:"palet",judul:"Custom Branding",deskripsi:"Tampilkan logo, warna dan tautan khusus agar showroom digital sepenuhnya mencerminkan identitas bisnis Anda."},{ikon:"bookingFee",judul:"Auto Booking Fee",deskripsi:"Terima tanda jadi (booking fee) secara otomatis, aman dan langsung tercatat di sistem."},{ikon:"tim",judul:"Marketing & Affiliate",deskripsi:"Kelola tim marketing dan jaringan affiliate untuk memperluas jangkauan serta mempercepat penjualan unit."},{ikon:"ponsel",judul:"User Friendly",deskripsi:"Interface modern dan praktis, mudah digunakan oleh admin showroom maupun calon pembeli."},{ikon:"lapisan",judul:"All-in-One Solution",deskripsi:"Menyediakan seluruh kebutuhan showroom mobil dalam satu platform terintegrasi."}]},testimoni:{judul:"Review Jujur Pengguna Carlynk",bintang:5,slides:[[{kutipan:"Dulu sering kehilangan pembeli luar kota karena ragu mau DP. Sekarang pakai Carlynk, showroom kelihatan jauh lebih profesional dan closing DP jadi lebih cepat.",nama:"Randy Utama",jabatan:"Owner AutoMobil, Jakarta",foto:`${O}testimoni-randy-utama.jpg`},{kutipan:"Manajemen stok jadi rapi banget. Pembeli tinggal saya kasih link website, langsung bisa pilih unit, cek harga, dan langsung WhatsApp unit yang ditaksir.",nama:"Ridwan Widada",jabatan:"Owner GibranAuto, Solo",foto:`${O}testimoni-ridwan-widada.jpg`}]]},partner:{label:"Our Partner",latar:`${O}bg-partner.jpg`,logo:[{nama:"KT88 Cars",gambar:`${O}partner-kt88cars.webp`},{nama:"Garasi.id",gambar:`${O}partner-garasi-id.webp`},{nama:"Kacunk Motor",gambar:""}]},penutup:{judul:"Siap Bikin Showroom Mobil Anda *Naik Kelas* dan *Jual Lebih Banyak* Unit?",deskripsi:"Bergabunglah dengan puluhan showroom digital lainnya di seluruh Indonesia sekarang.",tombolUtama:"Buat Showroom Sekarang",tombolKedua:"Chat Konsultasi"},footer:{latar:`${O}bg-footer.jpg`,kolom:[[{label:"Tentang Carlynk",kunci:"tentang"},{label:"Fitur",kunci:"fitur"},{label:"Fitur Lengkap",kunci:"produk"},{label:"Harga",kunci:"harga"}],[{label:"Demo Showroom",kunci:"demo"},{label:"Syarat & Ketentuan",kunci:"syarat"},{label:"Kebijakan Privasi",kunci:"privasi"}]],sosial:[{label:"Facebook",ikon:"facebook",kunci:"facebook"},{label:"Instagram",ikon:"instagram",kunci:"instagram"},{label:"WhatsApp",ikon:"whatsapp",kunci:"konsultasi"}],hakCipta:"Copyright \xA9 2026 Carlynk"}});function Yn(a="",e=""){return Object.freeze({daftar:"/daftar-showroom",masuk:e||"/login/seller",demo:"/contoh-katalog",konsultasi:a||"#",tentang:"#top",fitur:"#fitur",produk:"/produk",harga:"#harga",syarat:"/syarat-ketentuan",privasi:"/kebijakan-privasi",facebook:null,instagram:null})}function Xn(){let a=rt("seller");return a&&a!==ot()?`${window.location.protocol}//${a}/login/seller`:""}function Qn(){let a=String(B.contact?.whatsapp??"").replace(/\D/g,"").replace(/^0/,"62");return a?`https://wa.me/${a}`:""}function Xe(a=[]){return(Array.isArray(a)?a:[]).filter(e=>(e?.status??"active")==="active").sort((e,t)=>Number(e?.price??0)-Number(t?.price??0))}function Tp(a=[],e=""){let t=String(e??"").trim().toLocaleLowerCase("id-ID");return t?Xe(a).find(n=>String(n?.name??"").trim().toLocaleLowerCase("id-ID")===t)??null:null}function Zn(a,e){let t=String(a??""),n=t.includes("?")?"&":"?";return`${t}${n}paket=${encodeURIComponent(String(e?.name??""))}`}var Rp=Object.freeze({etalase:"#00707a",stok:"#1f7fb2",jualan:"#16a37c",pelanggan:"#ee5c3c",marketing:"#7a4ed8",laporan:"#d9862b",akun:"#123f73"}),ai=Object.freeze({nav:{beranda:"Beranda"},hero:{mata:"Aplikasi lengkap untuk showroom mobil",judul:"Semua urusan showroom, *beres dari satu tempat*",deskripsi:"Pajang stok di katalog online dengan nama showroom Anda sendiri, terima booking dan pembayaran, atur tim marketing beserta komisinya, sampai lihat hasil penjualan bulan ini. Semuanya bisa dibuka dari HP, tanpa pasang aplikasi.",tombolUtama:"Daftarkan Showroom",tombolKedua:"Lihat Contoh Katalog",jaminan:["Tanpa pasang aplikasi","Nama & logo showroom sendiri","Bisa dipakai dari HP"],melayang:[{ikon:"dompet",judul:"Booking fee diterima",teks:"Honda HR-V 1.5 SE \xB7 baru saja"},{ikon:"lonceng",judul:"3 booking baru",teks:"masuk hari ini"}]},lompat:{label:"Lompat ke",tambahan:[["cara-mulai","Cara Mulai"],["harga","Harga"],["tanya-jawab","Tanya Jawab"]]},ringkas:{mata:"Semua yang Anda dapat",judul:"*{jumlah} fitur* yang bekerja untuk showroom Anda",deskripsi:"Klik salah satu untuk melihat penjelasan dan contoh tampilannya. Semua fitur ini sudah termasuk dalam aplikasi, tinggal dipakai."},labelContoh:"Contohnya: ",keteranganPratinjau:"Contoh tampilan dengan data rekaan.",bab:[{id:"etalase",lompat:"Katalog Online",mata:"Bagian 1 \xB7 Etalase online",judul:"Showroom Anda *buka 24 jam* di internet",deskripsi:"Calon pembeli bisa melihat semua stok kapan saja, dari HP mereka sendiri. Tampilannya memakai nama, logo, dan warna showroom Anda, bukan nama kami.",fitur:[{id:"katalog",label:"Katalog online",ikon:"toko",ringkas:"Katalog online sendiri",satuKalimat:"Satu link berisi semua stok, lengkap dengan foto dan harga.",judul:"Katalog online dengan *nama showroom Anda*",deskripsi:"Begitu mendaftar, showroom Anda langsung punya halaman katalog sendiri, misalnya carlynk.id/prima-jaya-motor. Semua mobil yang Anda tayangkan muncul di sana, tersusun rapi dan enak dilihat di HP.",poin:["Pembeli bisa **mencari** berdasarkan merek, tipe, atau model mobil.","Bisa **diurutkan**: terbaru, sedang promo, termurah, atau kilometer terendah.","Ada **saring cepat** per jenis mobil (SUV, MPV, Hatchback, City Car) dan filter merek, transmisi, serta kisaran harga.","Mobil yang sedang promo otomatis diberi **tanda Promo** beserta persentase potongannya.","Pembeli yang sudah masuk bisa **menyimpan mobil favorit** dengan sekali ketuk."],contoh:'Ada orang bertanya "MPV matic di bawah 200 juta ada?" Cukup kirim link katalog, mereka pilih sendiri.',pratinjau:"katalogOnline"},{id:"detail-mobil",label:"Halaman detail mobil",ikon:"mobil",ringkas:"Halaman detail yang meyakinkan",satuKalimat:"Foto, harga, spesifikasi, dan hasil inspeksi di satu halaman.",judul:"Setiap mobil punya *halaman sendiri* yang meyakinkan",deskripsi:"Pembeli melihat semua yang mereka perlu sebelum datang ke showroom: foto dari berbagai sisi, harga, spesifikasi, dan laporan kondisi mobil. Semakin lengkap informasinya, semakin cepat mereka yakin.",poin:["Galeri foto yang bisa **digeser**, plus video YouTube bila Anda punya.",'Harga cash, **harga promo**, dan keterangan "kredit mulai" bila Anda isi.',"Data penting tampil jelas: **tahun, kilometer, transmisi, bahan bakar, jumlah kursi**, dan lainnya.","**Laporan inspeksi** dari showroom Anda ikut tampil di halaman mobil.","Tombol **Booking Sekarang** dan tombol **WhatsApp** dengan pesan yang sudah terisi nama mobilnya."],pratinjau:"detailMobil"},{id:"bagikan",label:"Bagikan lewat WhatsApp",ikon:"bagikan",ringkas:"Bagikan dalam sekali ketuk",satuKalimat:"Salin link atau kirim langsung ke WhatsApp.",judul:"Promosi cukup *kirim satu link*",deskripsi:"Tidak perlu lagi mengirim foto satu per satu ke setiap calon pembeli. Dari menu Showroom Saya, salin link katalog atau langsung bagikan ke WhatsApp, lalu taruh di status, grup, atau bio media sosial.",poin:["Tombol **Salin link** dan **Bagikan ke WA** tersedia di halaman showroom.","Link katalog **selalu terbaru**: mobil yang sudah laku hilang sendiri, mobil baru langsung muncul.","Pembeli yang menekan tombol WhatsApp langsung tersambung ke **nomor showroom** atau nomor marketing yang membagikan linknya."],contoh:"Pasang link katalog di bio Instagram dan status WhatsApp sekali saja. Isinya ikut berubah setiap ada stok baru.",pratinjau:"bagikanLink"},{id:"domain",label:"Alamat website sendiri",ikon:"dunia",ringkas:"Pakai alamat website sendiri",satuKalimat:"Katalog bisa dibuka dari namashowroomanda.com.",judul:"Tampil lebih profesional dengan *alamat website sendiri*",deskripsi:"Ingin pembeli membuka katalog dari alamat seperti namashowroomanda.com? Bisa. Cek dulu apakah nama yang Anda inginkan masih tersedia, daftarkan, lalu ikuti panduan singkat di layar. Tim Carlynk membantu sampai alamatnya aktif.",poin:["**Cek ketersediaan** nama website langsung dari menu Showroom Saya.","Status pemasangan terlihat jelas, dari **menunggu** sampai **aktif**.","Setelah aktif, halaman depan alamat itu **langsung menampilkan katalog** Anda."],pratinjau:"domainSendiri"},{id:"branding",label:"Tampilan showroom",ikon:"palet",ringkas:"Logo dan warna sesuai showroom",satuKalimat:"Atur logo, warna, kontak, dan rekening sendiri.",judul:"Tampilan katalog *sesuai ciri khas* showroom Anda",deskripsi:"Katalog Anda tidak terlihat seperti milik orang lain. Pasang logo, pilih warna bagian atas katalog, dan lengkapi kontak serta alamat showroom. Pembeli langsung mengenali showroom Anda.",poin:["Unggah **logo** dan ikon kecil yang muncul di tab browser.","Pilih **warna bagian atas** katalog dari 8 pilihan, atau pakai warna bawaan.","Isi **alamat, kota, dan nomor telepon** showroom.","Simpan **rekening bank** showroom untuk pembeli yang membayar lewat transfer."],pratinjau:"brandingShowroom"}]},{id:"stok",lompat:"Stok Mobil",mata:"Bagian 2 \xB7 Kelola stok",judul:"Stok mobil *rapi tanpa buku catatan*",deskripsi:"Semua mobil di showroom tercatat di satu daftar. Statusnya ikut berubah sendiri saat mobil dibooking atau terjual, jadi tidak ada lagi stok yang sudah laku tapi masih ditawarkan.",fitur:[{id:"daftar-stok",label:"Daftar stok",ikon:"daftar",ringkas:"Semua stok di satu daftar",satuKalimat:"Cari, saring, dan ubah data mobil dengan cepat.",judul:"Semua stok *terlihat dalam satu layar*",deskripsi:"Lihat seluruh mobil beserta harga, status, dan kondisi inspeksinya. Cari mobil tertentu dalam hitungan detik, lalu ubah data, tambah foto, atau lihat tampilannya di mata pembeli.",poin:["Cari berdasarkan **merek, model, warna, nomor polisi, atau lokasi**.","Saring per status: **Tersedia, Draft, Terjual**, dan lainnya, lengkap dengan jumlahnya.","Tombol **Pratinjau** menunjukkan persis apa yang dilihat pembeli sebelum mobil ditayangkan.","Mobil yang sudah laku bisa **tetap dipajang** dengan tanda Terjual sebagai bukti showroom Anda laris.","Mobil yang tidak dijual lagi cukup **dikeluarkan dari katalog**, datanya tetap tersimpan."],pratinjau:"stokMobil"},{id:"tambah-mobil",label:"Pasang mobil baru",ikon:"tambah",ringkas:"Pasang mobil dalam 3 langkah",satuKalimat:"Isi data dasar, spesifikasi, lalu harga.",judul:"Pasang mobil baru *dalam 3 langkah singkat*",deskripsi:"Formulirnya dibagi tiga: data dasar, spesifikasi, lalu harga dan deskripsi. Merek dan model tinggal dipilih dari daftar, kota showroom terisi sendiri. Simpan sebagai draft dulu atau langsung tayangkan.",poin:["Pilih **merek dan model** dari daftar, tidak perlu mengetik ulang.","Atur **harga cash, harga diskon**, dan keterangan **kredit mulai**.","Tentukan **uang tanda jadi (booking fee)** yang dibayar pembeli saat booking.","Tambahkan **video YouTube** dan deskripsi agar pembeli makin yakin.","Sistem mengingatkan bila ada isian yang keliru, misalnya **nomor polisi** yang tidak sesuai format."],pratinjau:"tambahMobil"},{id:"foto",label:"Foto mobil",ikon:"kamera",ringkas:"Foto rapi tanpa aplikasi edit",satuKalimat:"Unggah banyak foto, potong, putar, dan atur urutan.",judul:"Foto mobil rapi *tanpa aplikasi tambahan*",deskripsi:"Unggah foto langsung dari HP atau laptop. Potong dan putar foto sebelum diunggah, pilih foto sampul, lalu atur urutannya. Tidak ada batas jumlah foto per mobil.",poin:["Unggah **banyak foto sekaligus** dan lihat kemajuannya satu per satu.","Foto yang gagal terunggah bisa **diulang** dengan satu tombol.","**Potong** foto (bebas, persegi, 4:3, atau 16:9), **putar**, dan **perbesar** sebelum diunggah.","Pilih **foto sampul** yang tampil di katalog, lalu atur urutan foto lainnya."],pratinjau:"galeriFoto"},{id:"inspeksi",label:"Inspeksi kendaraan",ikon:"papan",ringkas:"Laporan inspeksi untuk pembeli",satuKalimat:"Daftar periksa sendiri, hasilnya tampil di halaman mobil.",judul:"Laporan inspeksi yang *bikin pembeli percaya*",deskripsi:"Susun daftar periksa sesuai standar showroom Anda, misalnya tes jalan, eksterior, interior, bagian bawah, dan dokumen. Setiap mobil diperiksa dengan daftar yang sama, lalu hasilnya diterbitkan ke halaman mobil.",poin:["Setiap poin dinilai **Baik, Kurang baik, Tidak baik**, atau **Tidak tersedia**, bisa dengan catatan.","Kemajuan pemeriksaan terlihat: **berapa poin** sudah dicek dari seluruh daftar.","Tambahkan **catatan ringkas** kondisi mobil sebelum laporan diterbitkan.","Daftar periksa bisa **diubah dan diurutkan** kapan saja sesuai kebutuhan showroom.","Ada **pengingat** bila masih ada mobil yang inspeksinya belum lengkap."],contoh:"Pembeli dari luar kota bisa membaca hasil pemeriksaan dulu sebelum memutuskan datang.",pratinjau:"inspeksi"}]},{id:"jualan",lompat:"Booking & Bayar",mata:"Bagian 3 \xB7 Booking dan pembayaran",judul:"Pembeli booking dan bayar *tanpa harus datang dulu*",deskripsi:"Calon pembeli yang sudah cocok bisa langsung mengamankan mobil dengan membayar uang tanda jadi dari HP. Mobilnya terkunci untuk mereka, dan Anda mendapat kabar saat itu juga.",fitur:[{id:"booking",label:"Booking online",ikon:"dompet",ringkas:"Booking dan bayar tanda jadi online",satuKalimat:"Virtual Account, GoPay, QRIS, atau transfer.",judul:"Uang tanda jadi *masuk dari HP pembeli*",deskripsi:"Pembeli menekan Booking Sekarang, masuk atau daftar akun, lalu membayar uang tanda jadi yang sudah Anda tentukan. Status pembayaran berubah sendiri begitu uang masuk, tanpa Anda perlu mengecek mutasi rekening.",poin:["Pilihan bayar: **Virtual Account BCA, GoPay, QRIS**, atau **transfer manual**.","Begitu booking dibuat, mobil **langsung terkunci** supaya tidak dibooking orang lain.","Jika tidak dibayar sampai batas waktu, booking **batal sendiri** dan mobil tayang lagi.","Setelah tanda jadi lunas, mobil **otomatis ditandai terjual**. Sisa harga dibayar langsung ke showroom.","Pembeli dan showroom sama-sama mendapat **email pemberitahuan** di langkah-langkah penting."],pratinjau:"bookingDp"},{id:"transfer",label:"Transfer dengan bukti",ikon:"unggah",ringkas:"Transfer manual dengan bukti",satuKalimat:"Pembeli unggah bukti, Anda tinggal setujui.",judul:"Transfer biasa pun *tercatat rapi*",deskripsi:"Untuk pembeli yang lebih suka transfer ke rekening, nomor rekening showroom tampil di halaman pembayaran. Pembeli mengunggah foto bukti transfer, Anda memeriksa, lalu menyetujui atau menolaknya.",poin:["Bukti transfer bisa berupa **foto atau PDF**, langsung dari HP.","Transaksi yang menunggu pengecekan diberi tanda **Bukti transfer perlu dicek**.","Menolak bukti transfer wajib dengan **alasan**, dan pembeli langsung menerima email.","Bukti transfer **hanya bisa dibuka oleh showroom**, tidak terlihat oleh orang lain."],pratinjau:"buktiTransfer"},{id:"transaksi",label:"Pantau transaksi",ikon:"struk",ringkas:"Pantau semua transaksi",satuKalimat:"Siapa membayar, siapa menunggu, semua terlihat.",judul:"Semua transaksi *terpantau tanpa repot*",deskripsi:"Lihat siapa yang sudah membayar, siapa yang masih menunggu, dan berapa total nilai transaksi bulan ini. Daftarnya diperbarui sendiri setiap beberapa saat, jadi Anda tidak perlu memuat ulang halaman.",poin:["Ringkasan **total transaksi, menunggu pembayaran, lunas**, dan **total nilai**.","Saring per **bulan**, jenis pembayaran, dan status.","Setiap transaksi mencatat **pembeli, mobil, jumlah dibayar**, dan **sisa yang dibayar di showroom**.","Bisa **membatalkan** transaksi, atau mencatat **retur** sehingga mobil tayang kembali dengan sendirinya."],pratinjau:"transaksiShowroom"},{id:"booking-offline",label:"Booking di showroom",ikon:"toko",ringkas:"Catat pembeli yang datang langsung",satuKalimat:"Pembeli walk-in tetap tercatat di sistem.",judul:"Pembeli yang datang langsung *tetap tercatat*",deskripsi:"Tidak semua pembeli booking lewat HP. Untuk yang datang dan membayar di showroom, gunakan Booking Offline: isi nama dan nomor pembeli, catat tanda jadi yang diterima, selesai.",poin:["Mobil **langsung ditandai terjual** dan hilang dari daftar yang ditawarkan.","Transaksinya masuk ke **laporan yang sama** dengan booking online.","Pembeli dibuatkan **akun** sehingga bisa memantau transaksinya sendiri."],pratinjau:"bookingOffline"}]},{id:"pelanggan",lompat:"Pelanggan",mata:"Bagian 4 \xB7 Pelanggan",judul:"Calon pembeli *tidak hilang begitu saja*",deskripsi:"Nomor calon pembeli biasanya tenggelam di antara ratusan chat. Di Carlynk, mereka tercatat rapi dan bisa dihubungi lagi kapan saja.",fitur:[{id:"data-pelanggan",label:"Data pelanggan",ikon:"orang",ringkas:"Data calon pembeli tersimpan",satuKalimat:"Nama, nomor WA, dan berapa kali mereka chat.",judul:"Daftar calon pembeli *yang siap di-follow up*",deskripsi:"Setiap pengunjung yang menghubungi lewat tombol Pesan di katalog mengisi nama dan nomor WhatsApp-nya lebih dulu. Datanya masuk ke menu Data Pelanggan, lengkap dengan kapan terakhir mereka menghubungi.",poin:["Tercatat **nama, nomor WhatsApp**, dan **berapa kali** mereka menghubungi.","Terlihat apakah mereka menghubungi **showroom atau marketing** yang mana.","Tombol **Chat WhatsApp** untuk menyapa mereka kembali dengan sekali ketuk.","Hanya **pemilik showroom** yang bisa membuka daftar ini."],contoh:"Minggu depan ada stok Xpander baru? Buka Data Pelanggan dan kabari mereka yang pernah bertanya.",pratinjau:"dataPelanggan"},{id:"akun-pembeli",label:"Akun pembeli",ikon:"hati",ringkas:"Pembeli punya akun sendiri",satuKalimat:"Simpan favorit dan pantau status booking.",judul:"Pembeli punya *akun sendiri* di showroom Anda",deskripsi:"Pembeli bisa menyimpan mobil incaran, melihat riwayat transaksi, dan memantau status pembayaran tanpa harus bertanya ke showroom. Mereka masuk lewat halaman showroom Anda dan tetap berada di sana.",poin:["Daftar **mobil favorit** yang bisa dibuka kapan saja.","**Riwayat transaksi** dengan status: menunggu pembayaran, diproses, atau selesai.","Pembeli bisa **mengubah profil** dan password sendiri."],pratinjau:"akunPembeli"},{id:"login-google",label:"Masuk dengan Google",ikon:"kunci",ringkas:"Masuk cukup dengan Google",satuKalimat:"Pembeli tidak perlu membuat password baru.",judul:"Daftar dan masuk *cukup sekali ketuk*",deskripsi:"Makin mudah pembeli masuk, makin besar kemungkinan mereka booking. Dengan tombol Masuk dengan Google, akun pembeli dibuat sendiri tanpa formulir panjang.",poin:["Akun pembeli **dibuat otomatis** saat pertama kali masuk dengan Google.","Tetap tersedia **daftar biasa** dengan nama, nomor WhatsApp, dan email.","Pemilik showroom dan marketing juga bisa **masuk dengan Google**."],pratinjau:"loginGoogle"}]},{id:"marketing",lompat:"Marketing",mata:"Bagian 5 \xB7 Tim marketing",judul:"Tim marketing jualan, *komisinya tercatat sendiri*",deskripsi:"Ajak marketing atau mitra penjual membantu menawarkan stok Anda. Masing-masing mendapat link sendiri, sehingga jelas penjualan mana yang datang dari siapa.",fitur:[{id:"link-marketing",label:"Link marketing",ikon:"tautan",ringkas:"Setiap marketing punya link sendiri",satuKalimat:"Jelas pembeli datang dari marketing yang mana.",judul:"Setiap marketing punya *link katalog sendiri*",deskripsi:"Tambahkan marketing dengan nama, email, dan nomor WhatsApp-nya. Mereka langsung mendapat link katalog pribadi, misalnya carlynk.id/prima-jaya-motor/rina. Pembeli yang datang dari link itu akan chat ke nomor Rina.",poin:["Lihat **jumlah klik** link setiap marketing.","Pembeli dari link marketing langsung tersambung ke **WhatsApp marketing tersebut**.","**Aktifkan atau nonaktifkan** marketing kapan saja, misalnya saat ada yang berhenti.","Lupa password? Pemilik showroom bisa **mengatur ulang** password marketing."],pratinjau:"timMarketing"},{id:"komisi",label:"Komisi otomatis",ikon:"koin",ringkas:"Komisi dihitung otomatis",satuKalimat:"Persentase atau nominal, bisa khusus per mobil.",judul:"Komisi dihitung *tanpa kalkulator*",deskripsi:"Tentukan aturan komisi sekali: persentase dari harga mobil atau nominal tetap. Begitu pembeli dari link marketing membayar tanda jadi, komisinya tercatat sendiri. Tidak ada lagi selisih hitungan di akhir bulan.",poin:["Pilih komisi **persentase** atau **nominal tetap**.","Buat **aturan khusus** untuk mobil tertentu, misalnya komisi lebih besar untuk stok lama.","Jika transaksi diretur, komisinya **ikut dibatalkan** dengan sendirinya.","Daftar aturan komisi bisa **disaring** per merek, model, status, dan waktu perubahan."],contoh:"Fortuner sudah tiga bulan di showroom? Beri komisi khusus Rp3 juta untuk mobil itu saja.",pratinjau:"komisiMarketing"},{id:"aplikasi-marketing",label:"Aplikasi marketing",ikon:"ponsel",ringkas:"Aplikasi khusus untuk marketing",satuKalimat:"Marketing pantau klik dan komisinya sendiri.",judul:"Marketing punya *halaman kerja sendiri*",deskripsi:"Marketing masuk ke halaman khusus untuk mereka. Di sana mereka bisa membagikan mobil satu per satu, melihat berapa orang yang membuka linknya, dan memantau komisi tanpa harus menanyakannya ke Anda.",poin:["Ringkasan **total klik, transaksi, dan komisi** milik masing-masing.","**Bagikan mobil** satu per satu: salin link atau kirim langsung ke WhatsApp.","Status komisi jelas: **belum dibayar, menunggu pembayaran, sudah dibayar**.","**Notifikasi** saat ada komisi baru masuk."],pratinjau:"marketingDasbor"}]},{id:"laporan",lompat:"Laporan",mata:"Bagian 6 \xB7 Laporan dan kabar",judul:"Tahu kondisi showroom *tanpa menunggu rekap*",deskripsi:"Angka penting tampil begitu Anda membuka aplikasi. Kabar booking dan pembayaran datang sendiri, jadi Anda bisa memantau showroom dari mana saja.",fitur:[{id:"dasbor",label:"Dasbor penjualan",ikon:"grafik",ringkas:"Dasbor penjualan sekilas",satuKalimat:"Nilai penjualan, deal, booking, dan stok bulan ini.",judul:"Hasil penjualan bulan ini *dalam sekali lihat*",deskripsi:"Buka aplikasi dan langsung terlihat berapa nilai penjualan bulan ini, berapa mobil laku, berapa booking masuk, dan berapa mobil sedang tayang. Grafiknya membantu Anda melihat naik-turunnya penjualan.",poin:["Empat angka utama: **nilai penjualan, deal, booking**, dan **mobil tayang**.","Perbandingan nilai penjualan dengan **bulan lalu**.","Grafik **booking dan penjualan** 6 bulan terakhir, serta status semua transaksi.","Komposisi stok dan **5 merek terbanyak** di showroom Anda.","**Tombol pintas** ke pekerjaan yang paling sering dilakukan."],pratinjau:"dasbor"},{id:"notifikasi",label:"Notifikasi",ikon:"lonceng",ringkas:"Kabar penting langsung masuk",satuKalimat:"Pembayaran, bukti transfer, dan pengingat.",judul:"Kabar penting *datang sendiri*",deskripsi:"Setiap ada pembayaran masuk, bukti transfer yang perlu dicek, atau mobil yang inspeksinya belum lengkap, Anda mendapat pemberitahuan di aplikasi. Untuk pembayaran, kabarnya juga dikirim ke email.",poin:["Lonceng dengan **jumlah kabar** yang belum dibaca.","Pisahkan kabar yang **belum dibaca** dan **sudah dibaca**.","Kabar tentang **pembayaran, retur, langganan**, dan **inspeksi**."],pratinjau:"notifikasi"},{id:"dari-hp",label:"Bisa dari HP",ikon:"ponsel",ringkas:"Semua bisa dari HP",satuKalimat:"Tanpa pasang aplikasi, cukup buka browser.",judul:"Kelola showroom *dari genggaman*",deskripsi:"Carlynk dibuka lewat browser, baik di HP maupun laptop. Tidak perlu memasang aplikasi atau mengosongkan memori. Tampilannya menyesuaikan layar, sehingga tetap nyaman dipakai dari HP.",poin:["**Tidak perlu memasang** aplikasi dari Play Store atau App Store.","Tampilan **khusus HP** untuk pemilik, marketing, dan pembeli.","Data yang sama di **HP dan laptop**, tinggal lanjutkan dari mana saja."],pratinjau:"dariHp"}]},{id:"akun",lompat:"Langganan",mata:"Bagian 7 \xB7 Pendaftaran dan langganan",judul:"Mulai cepat, *tagihan jelas*",deskripsi:"Pendaftaran dilakukan online dari awal sampai selesai. Setelahnya, status langganan dan riwayat pembayaran selalu bisa Anda lihat sendiri.",fitur:[{id:"daftar",label:"Daftar online",ikon:"centangBulat",ringkas:"Daftar online, langsung jalan",satuKalimat:"Empat langkah, showroom aktif setelah bayar.",judul:"Daftar online *dalam empat langkah*",deskripsi:"Pilih paket, isi data showroom, konfirmasi email, lalu bayar. Showroom aktif dengan sendirinya setelah pembayaran terkonfirmasi. Sambil menunggu, Anda sudah bisa masuk dan mulai mengisi stok.",poin:["Tentukan sendiri **alamat katalog** showroom Anda.","Konfirmasi email dengan **kode 6 angka**.","Bayar lewat **Virtual Account** (langsung terkonfirmasi) atau **transfer manual**.","Butuh bantuan memilih paket? Tersedia **konsultasi lewat WhatsApp**."],pratinjau:"daftarShowroom"},{id:"langganan",label:"Langganan",ikon:"kalender",ringkas:"Tagihan jelas, tanpa kejutan",satuKalimat:"Masa aktif, kuota, dan riwayat bayar terlihat.",judul:"Status langganan *selalu terlihat*",deskripsi:"Di menu Langganan, Anda bisa melihat paket yang dipakai, sampai kapan aktif, berapa sisa kuota mobil dan marketing, serta riwayat pembayaran. Ingin naik paket? Ganti langsung dari menu yang sama.",poin:["Terlihat **masa aktif** dan **sisa hari** langganan.","**Kuota mobil** dan **kuota marketing** sesuai paket.","**Riwayat pembayaran** lengkap dengan buktinya.","Tagihan dan konfirmasi pembayaran dikirim ke **email**."],pratinjau:"langganan"},{id:"keamanan",label:"Keamanan akun",ikon:"perisai",ringkas:"Akun dan data terjaga",satuKalimat:"Konfirmasi email, atur ulang password, data terlindungi.",judul:"Akun dan data showroom *terjaga*",deskripsi:"Setiap pendaftaran dikonfirmasi lewat email. Lupa password? Atur ulang sendiri dengan kode yang dikirim ke email Anda. Data penting pembeli, seperti bukti transfer, hanya bisa dibuka oleh showroom.",poin:["**Kode konfirmasi** dikirim ke email saat mendaftar.","**Lupa password** bisa diatasi sendiri lewat kode email.","Halaman masuk dan pembayaran memakai **koneksi aman** (ikon gembok di browser).","Marketing hanya melihat **halaman kerjanya sendiri**, bukan data pelanggan atau keuangan showroom."],pratinjau:"keamanan"}]}],sehari:{mata:"Contoh sehari bersama Carlynk",judul:"Satu hari di showroom, *jauh lebih ringan*",deskripsi:"Begini kira-kira hari kerja pemilik showroom setelah memakai Carlynk.",alur:[{jam:"07.30",judul:"Cek dasbor sambil ngopi",teks:"Dari HP, lihat booking yang masuk semalam dan nilai penjualan bulan ini."},{jam:"09.00",judul:"Mobil baru masuk",teks:"Foto, isi data dalam 3 langkah, tayangkan. Langsung muncul di katalog."},{jam:"10.30",judul:"Inspeksi selesai",teks:"Hasil pemeriksaan diterbitkan dan ikut tampil di halaman mobil."},{jam:"12.00",judul:"Marketing berbagi link",teks:"Tim membagikan mobil baru ke status dan grup WhatsApp dengan link masing-masing."},{jam:"14.15",judul:"Booking masuk",teks:"Pembeli membayar tanda jadi lewat Virtual Account. Mobil terkunci, notifikasi masuk."},{jam:"16.00",judul:"Pembeli datang langsung",teks:"Catat lewat Booking Offline. Stok dan laporan langsung ikut berubah."},{jam:"20.00",judul:"Pulang tenang",teks:"Komisi marketing sudah tercatat. Tidak ada rekap yang perlu dikerjakan malam ini."}]},banding:{mata:"Bedanya terasa",judul:"Cara lama vs *dengan Carlynk*",deskripsi:"Pekerjaan yang biasanya menyita waktu, sekarang berjalan sendiri.",kolomTopik:"Pekerjaan",kolomLama:"Cara lama",kolomBaru:"Dengan Carlynk",baris:[["Menawarkan stok","Kirim foto satu per satu ke setiap calon pembeli","Kirim satu link katalog berisi semua mobil"],["Mencatat stok","Buku atau Excel yang sering tidak cocok dengan isi showroom","Satu daftar, status berubah sendiri saat mobil laku"],["Tanda jadi","Cek mutasi rekening, rawan mobil dibooking dua orang","Dibayar online, mobil langsung terkunci"],["Bukti transfer","Tercecer di chat WhatsApp","Tersimpan di transaksi, tinggal setujui atau tolak"],["Kondisi mobil","Dijelaskan lewat telepon berulang kali","Laporan inspeksi tampil di halaman mobil"],["Komisi marketing","Dihitung manual di akhir bulan, sering selisih","Tercatat otomatis dari link masing-masing"],["Calon pembeli","Nomornya tenggelam di antara ratusan chat","Tersimpan di Data Pelanggan, siap dihubungi lagi"],["Laporan penjualan","Rekap manual setiap akhir bulan","Angka terbaru tampil di dasbor setiap saat"]]},mulai:{mata:"Cara mulai",judul:"Siap dipakai *hari ini juga*",deskripsi:"Tidak perlu memasang apa pun. Ikuti langkah berikut dari HP atau laptop.",langkah:[{judul:"Pilih paket",teks:"Sesuaikan dengan jumlah stok dan tim marketing Anda."},{judul:"Isi data showroom",teks:"Nama showroom, alamat katalog, kota, dan nomor WhatsApp."},{judul:"Konfirmasi email",teks:"Masukkan kode 6 angka yang kami kirim ke email Anda."},{judul:"Bayar paket",teks:"Lewat Virtual Account atau transfer. Showroom aktif setelah pembayaran terkonfirmasi."},{judul:"Isi stok dan bagikan",teks:"Pasang mobil, unggah foto, lalu bagikan link katalog ke calon pembeli."}],tombolUtama:"Daftarkan Showroom Sekarang",tombolKedua:"Lihat Contoh Katalog"},tanya:{mata:"Tanya jawab",judul:"Yang sering *ditanyakan*",daftar:[["Saya tidak paham teknologi. Apakah bisa memakai Carlynk?","Bisa. Carlynk dibuat untuk pemilik showroom, bukan untuk orang IT. Kalau Anda terbiasa memakai WhatsApp, Anda bisa memakai Carlynk."],["Apakah perlu memasang aplikasi di HP?","Tidak perlu. Carlynk dibuka lewat browser seperti Chrome atau Safari, baik di HP maupun laptop."],["Apakah katalognya memakai nama showroom saya?","Ya. Katalog memakai nama, logo, dan warna showroom Anda. Alamatnya juga memakai nama showroom, dan bisa diganti dengan alamat website sendiri."],["Bagaimana pembeli membayar?","Pembeli membayar uang tanda jadi (booking fee) yang Anda tentukan, lewat Virtual Account, GoPay, QRIS, atau transfer ke rekening showroom. Sisa harga mobil dibayar langsung ke showroom seperti biasa."],["Bagaimana kalau pembeli tidak jadi membayar?","Booking yang tidak dibayar sampai batas waktunya batal dengan sendirinya, dan mobil kembali tampil di katalog. Anda tidak perlu mengurusnya."],["Berapa banyak mobil dan marketing yang bisa dimasukkan?","Tergantung paket yang Anda pilih. Batas jumlah mobil dan marketing tertulis di setiap paket, dan sisa kuotanya bisa dilihat di menu Langganan."],["Bisa ganti paket di tengah jalan?","Bisa. Ganti paket langsung dari menu Langganan di aplikasi."],["Apakah bisa dilihat dulu contohnya?","Bisa. Buka Contoh Katalog untuk melihat tampilan katalog yang dilihat pembeli."],["Kalau ada kendala, saya harus menghubungi siapa?","Hubungi tim Carlynk lewat WhatsApp. Kami siap membantu dari pendaftaran sampai showroom Anda berjalan."]]},penutup:{judul:"Saatnya showroom Anda *jualan lebih rapi*",deskripsi:"Daftar hari ini, pasang stok pertama Anda, dan bagikan link katalog ke calon pembeli. Ada pertanyaan? Tim kami siap membantu lewat WhatsApp.",tombolUtama:"Daftarkan Showroom",tombolKedua:"Tanya via WhatsApp"}});var Bo={centang:'<path d="M5 12.5l4.2 4.2L19 7"/>',centangBulat:'<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16.2 9.6"/>',toko:'<path d="M4 10v9h16v-9"/><path d="M3 10l1.6-5h14.8L21 10z"/><path d="M9.5 19v-5h5v5"/>',mobil:'<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3.5 16h17"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M6.5 11.5h11"/>',kamera:'<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.4"/>',papan:'<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><path d="M9 4.5V3.5h6v1"/><path d="M9 10h6M9 13.5h6M9 17h3.5"/>',dompet:'<path d="M4 7.5h14.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M4 7.5L15.5 4v3.5"/><circle cx="16" cy="13.5" r="1.2"/>',struk:'<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',orang:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.6 14.6c2.4-.2 4.3 1.3 4.9 4.4"/>',tautan:'<path d="M10 14l4-4"/><path d="M8.5 11.5l-2 2a3.3 3.3 0 0 0 4.7 4.7l2-2"/><path d="M15.5 12.5l2-2a3.3 3.3 0 0 0-4.7-4.7l-2 2"/>',grafik:'<path d="M4 20V5"/><path d="M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',lonceng:'<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5h4"/>',palet:'<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.3.4-2.4 1.7-2.4h1.9a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9.2-8.5-9.2z"/><circle cx="8" cy="11" r="1.1"/><circle cx="11" cy="7.6" r="1.1"/><circle cx="15.4" cy="8.6" r="1.1"/>',dunia:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5S14.4 18.1 12 20.5C9.6 18.1 8.6 15.3 8.6 12S9.6 5.9 12 3.5z"/>',perisai:'<path d="M12 3.5l7 2.6v5.6c0 4.4-2.9 7.5-7 8.8-4.1-1.3-7-4.4-7-8.8V6.1z"/><path d="M9 12.2l2.2 2.2 4-4"/>',ponsel:'<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M11 18h2"/>',hati:'<path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z"/>',cari:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l4.5 4.5"/>',unggah:'<path d="M12 15.5V5"/><path d="M8 9l4-4 4 4"/><path d="M5 15.5v3.5h14v-3.5"/>',gembok:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',kalender:'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',label:'<path d="M4 4.5h7.5l8.5 8.5-7 7-8.5-8.5z"/><circle cx="8.3" cy="8.8" r="1.3"/>',bagikan:'<circle cx="17" cy="6" r="2.4"/><circle cx="7" cy="12" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M9.1 10.9l5.8-3.3M9.1 13.1l5.8 3.3"/>',rumah:'<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V20h11V9.5"/>',daftar:'<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17" r="1"/>',pesan:'<path d="M4.5 5.5h15v10h-8.5L7 19v-3.5H4.5z"/>',koin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',jam:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',surat:'<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M4 7l8 6 8-6"/>',bintang:'<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>',kunci:'<circle cx="8.5" cy="14.5" r="3.5"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>',tambah:'<path d="M12 5v14M5 12h14"/>',mata:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',panah:'<path d="M5 12h14M13 6l6 6-6 6"/>',silang:'<path d="M6 6l12 12M18 6L6 18"/>',ulang:'<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L19.5 9"/><path d="M19.5 4.5V9H15"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1L4.5 15"/><path d="M4.5 19.5V15H9"/>',sekolah:'<path d="M3 9.5L12 5l9 4.5-9 4.5z"/><path d="M7 11.5v4.5c1.4 1.3 3 2 5 2s3.6-.7 5-2v-4.5"/>'};function w(a,e=""){return`<svg class="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${Bo[a]??""}</svg>`}function ti(){return'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"/></svg>'}var ei={mpv:{badan:"M12 61Q12 50 24 48L44 46L62 25Q66 21 74 21L157 21Q165 21 169 27L180 46Q191 49 191 60L191 66Q191 70 187 70L16 70Q12 70 12 66Z",kaca:["M66 28Q69 26 74 26L106 26L106 45L49 45Z","M112 26L150 26Q158 26 162 31L172 45L112 45Z"],roda:[48,152]},suv:{badan:"M13 62Q13 50 25 48L50 46L68 24Q72 20 80 20L142 20Q150 20 154 26L168 46L180 48Q190 50 190 60L190 66Q190 70 186 70L17 70Q13 70 13 66Z",kaca:["M72 27Q75 25 80 25L110 25L110 45L56 45Z","M116 25L141 25Q147 25 150 30L160 45L116 45Z"],roda:[50,152]},sedan:{badan:"M11 61Q11 53 23 51L58 48L79 32Q83 29 91 29L129 29Q136 29 141 33L157 48L184 51Q192 53 192 61L192 66Q192 70 188 70L15 70Q11 70 11 66Z",kaca:["M83 35Q86 33 91 33L108 33L108 47L66 47Z","M114 33L128 33Q134 33 138 37L148 47L114 47Z"],roda:[50,156]},hatch:{badan:"M22 61Q22 50 33 48L57 46L74 27Q78 23 86 23L134 23Q141 23 146 30L162 50Q171 52 171 60L171 66Q171 70 167 70L26 70Q22 70 22 66Z",kaca:["M78 30Q81 28 86 28L108 28L108 45L63 45Z","M114 28L133 28Q139 28 143 33L153 46L114 45Z"],roda:[55,141]}};function le(a="#c9d2d6",e="mpv",t="#eef4f6,#d9e5ea",n=""){let i=ei[e]??ei.mpv,[r,o]=t.split(","),s=i.roda.map(l=>`<circle cx="${l}" cy="70" r="13.5" fill="#1d2526"/><circle cx="${l}" cy="70" r="6.5" fill="#a9b4b7"/><circle cx="${l}" cy="70" r="2.2" fill="#55605f"/>`).join("");return`<div class="pv-foto" style="background:linear-gradient(160deg,${r},${o})">
    ${n?`<span class="pv-foto__lencana">${m(n)}</span>`:""}
    <svg viewBox="0 0 204 90" aria-hidden="true" focusable="false">
      <ellipse cx="102" cy="82" rx="88" ry="5" fill="rgba(0,0,0,.14)"/>
      <path d="${i.badan}" fill="${a}"/>
      <path d="${i.badan}" fill="url(#pv_kilap)" opacity=".55"/>
      ${i.kaca.map(l=>`<path d="${l}" fill="#d6e7ee" stroke="rgba(0,0,0,.18)" stroke-width="1"/>`).join("")}
      <path d="M20 57h12" stroke="#fff3b5" stroke-width="4" stroke-linecap="round"/>
      <path d="M176 57h8" stroke="#f26b5b" stroke-width="4" stroke-linecap="round"/>
      ${s}
    </svg>
  </div>`}function ni(){return`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="pv_kilap" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
        <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".18"/>
      </linearGradient>
    </defs>
  </svg>`}function K(a,e,{tebal:t=""}={}){let[n,...i]=String(a).split("/");return`<div class="pv pv-jendela" role="img" aria-label="Contoh tampilan ${m(a)}">
    <div class="pv-jendela__bar">
      <div class="pv-jendela__titik"><i></i><i></i><i></i></div>
      <div class="pv-jendela__alamat">${w("gembok")}<b>${m(t||n)}</b>${i.length?`<span>/${m(i.join("/"))}</span>`:""}</div>
    </div>
    <div class="pv-jendela__layar">${e}</div>
  </div>`}function N(a,{label:e="Contoh tampilan di HP",kecil:t=!1,latar:n=""}={}){return`<div class="pv pv-ponsel${t?" pv-ponsel--kecil":""}" role="img" aria-label="${m(e)}">
    <div class="pv-ponsel__layar"${n?` style="background:${n}"`:""}><div class="pv-ponsel__isi">${a}</div></div>
  </div>`}function J(a,{aktif:e=""}={}){let t=[["dasbor","Dashboard","grafik"],["showroom","Showroom Saya","toko"],["katalog","Katalog","mobil"],["inspeksi","Inspeksi","papan"],["transaksi","Transaksi","struk"],["pelanggan","Data Pelanggan","orang"],["marketing","Marketing","bagikan"],["langganan","Langganan","kalender"]];return`<div class="pv-app">
    <aside class="pv-app__samping">
      <div class="pv-app__logo">${ya(20)}Prima Jaya</div>
      ${t.map(([n,i,r])=>`<div class="pv-app__menu${n===e?" pv-app__menu--aktif":""}">${w(r)}${m(i)}</div>`).join("")}
    </aside>
    <div class="pv-app__isi">${a}</div>
  </div>`}function ya(a=24){return`<span style="display:inline-grid;place-items:center;width:${a}px;height:${a}px;border-radius:${Math.round(a/4)}px;background:#123f73;color:#f6c443;font-weight:800;font-size:${Math.round(a*.42)}px;flex:none">PJ</span>`}function E(a,e){return`<span class="pv-status pv-status--${e}">${m(a)}</span>`}function Qe(a,e,t){let n=a.reduce((s,[,l])=>s+l,0)||1,i=2*Math.PI*38,r=0;return`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${a.map(([,s,l])=>{let p=s/n*i,u=`<circle cx="50" cy="50" r="38" fill="none" stroke="${l}" stroke-width="13" stroke-dasharray="${Math.max(p-2.5,0)} ${i}" stroke-dashoffset="${-r}" transform="rotate(-90 50 50)"/>`;return r+=p,u}).join("")}
    <text x="50" y="50" text-anchor="middle" font-size="17" font-weight="800" fill="#1c1917">${m(e)}</text>
    <text x="50" y="63" text-anchor="middle" font-size="7.5" fill="#6b6b6b">${m(t)}</text>
  </svg>`}function T(a){return`Rp ${Number(a).toLocaleString("id-ID")}`}var oa="Prima Jaya Motor",Ze="carlynk.id/prima-jaya-motor",$={avanza:{nama:"Toyota Avanza 1.5 G AT",tahun:2021,km:"45.000",warna:"Putih",harga:189e6,promo:1825e5,jenis:"mpv",cat:"#f4f6f7",latar:"#cddbe2,#b3c7d1",plat:"D 1871 PJ",transmisi:"Otomatis"},hrv:{nama:"Honda HR-V 1.5 SE",tahun:2022,km:"27.500",warna:"Abu-abu",harga:315e6,jenis:"suv",cat:"#7b858a",latar:"#eef2f4,#d7e0e4",plat:"D 1902 PJ",transmisi:"Otomatis"},xpander:{nama:"Mitsubishi Xpander Ultimate",tahun:2020,km:"61.000",warna:"Hitam",harga:205e6,jenis:"mpv",cat:"#2a3133",latar:"#f1ede6,#ddd4c6",plat:"D 1774 PJ",transmisi:"Otomatis"},brio:{nama:"Honda Brio RS CVT",tahun:2021,km:"33.000",warna:"Merah",harga:158e6,jenis:"hatch",cat:"#c4302f",latar:"#f3eeee,#e2d3d3",plat:"D 2431 PJ",transmisi:"Otomatis"},fortuner:{nama:"Toyota Fortuner 2.4 VRZ",tahun:2019,km:"72.000",warna:"Putih",harga:435e6,jenis:"suv",cat:"#f4f6f7",latar:"#d3e3e6,#b8cdd2",plat:"D 1520 PJ",transmisi:"Otomatis"},city:{nama:"Honda City Hatchback RS",tahun:2022,km:"18.200",warna:"Biru",harga:265e6,jenis:"hatch",cat:"#2f5d8c",latar:"#eef3f8,#d6e1ec",plat:"D 2085 PJ",transmisi:"Otomatis"}};function ua(a,e=""){return le(a.cat,a.jenis,a.latar,e)}function Op(a=[]){let e=["#16a37c","#f4b62f"];return`
    ${K("showroom.carlynk.id/seller",J(ci(),{aktif:"dasbor"}))}
    ${N(Ra(),{label:"Contoh katalog online di HP"})}
    ${a.map((t,n)=>`<div class="pd-melayang pd-melayang--${n+1}" aria-hidden="true">
      <i style="background:${e[n]??"#00707a"}">${w(t.ikon)}</i>
      <span><b>${m(t.judul)}</b>${m(t.teks)}</span>
    </div>`).join("")}`}function Ra({warnaKepala:a="linear-gradient(120deg,#0e5b63,#00808a)",alamat:e=""}={}){let t=[[$.avanza,"Promo 3%"],[$.hrv,"Inspeksi tersedia"],[$.brio,""],[$.xpander,"Inspeksi tersedia"]];return`
    ${e?`<div class="pv-alamat-hp"><span>${w("gembok")}<b>${m(e)}</b></span></div>
    <div class="pv-katalog__kepala" style="background:${a}">`:`<div class="pv-katalog__kepala" style="background:${a};margin-top:-30px;padding-top:40px">`}
      <span class="pv-katalog__merek"><i>${ya(24)}</i>${m(oa)}</span>
      <span class="pv-katalog__masuk">Masuk</span>
    </div>
    <div class="pv-katalog__badan">
      <div class="pv-cari">${w("cari")}Cari merk, tipe, atau model mobil</div>
      <div class="pv-chips">
        <span class="pv-chip pv-chip--aktif">Semua</span><span class="pv-chip">SUV</span><span class="pv-chip">MPV</span><span class="pv-chip">Hatchback</span>
      </div>
      <div class="pv-baris pv-baris--antara"><span class="pv-tebal" style="font-size:10.5px">Koleksi Mobil</span><span class="pv-kecil">Terbaru \u203A</span></div>
      <div class="pv-katalog__kisi">
        ${t.map(([i,r])=>`<div class="pv-kartu-mobil">${ua(i,r)}<b>${m(i.nama)}</b><span>${i.tahun} \xB7 ${i.km} KM</span><strong>${T(i.harga)}</strong></div>`).join("")}
      </div>
    </div>
    ${ii("Katalog")}`}function ii(a){return`<div class="pv-navbawah">${[["rumah","Home"],["mobil","Katalog"],["hati","Favorit"],["daftar","Riwayat"],["pesan","Pesan"]].map(([t,n])=>`<span class="${n===a?"aktif":""}">${w(t)}${n}</span>`).join("")}</div>`}function ri(){return N(Ra(),{label:"Contoh katalog online showroom di HP"})}function oi(){let a=$.avanza;return N(`
    <div class="pv-galeri" style="margin-top:-30px">${le(a.cat,a.jenis,a.latar,"1 / 12 foto")}<div class="pv-galeri__titik"><i></i><i></i><i></i><i></i></div></div>
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-baris pv-baris--antara"><span class="pv-baris" style="gap:4px">${E("Tersedia","hijau")}${E("Promo 3%","merah")}</span><span class="pv-kecil">${w("hati")}</span></div>
      <b style="font-size:13px;line-height:1.2">${m(a.nama)}</b>
      <span class="pv-kecil">${m(a.warna)} \xB7 Bandung \xB7 7 kursi</span>
      <div style="display:grid;gap:1px">
        <s class="pv-kecil">${T(a.harga)}</s>
        <span style="font-size:14px;font-weight:800;color:#c0392b">${T(a.promo)}</span>
        <span class="pv-kecil">Kredit mulai ${T(385e4)}</span>
      </div>
      <div class="pv-spes">
        <div>Tahun<b>${a.tahun}</b></div><div>Kilometer<b>${a.km}</b></div><div>Transmisi<b>${m(a.transmisi)}</b></div>
      </div>
      <div class="pv-inspeksi-ringkas">${w("perisai")}<span>Laporan Inspeksi \xB7 12 poin diperiksa</span></div>
      <div class="pv-kisi2">
        <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Booking Sekarang</span>
        <span class="pv-tombol pv-tombol--besar pv-tombol--wa">Informasi</span>
      </div>
    </div>`,{label:"Contoh halaman detail mobil di HP",latar:"#fff"})}function No(){return N(`
    <div class="pv-wa">
      <div class="pv-wa__kepala"><i>AR</i>Andi (calon pembeli)</div>
      <div class="pv-gelembung">Ada stok MPV matic di bawah 200 juta, Pak?<small>09.12</small></div>
      <div class="pv-gelembung pv-gelembung--kirim">
        <div class="pv-tautan-kartu"><b>${m(oa)}</b><span>Katalog mobil bekas berkualitas</span><span style="color:#0b7a6e">${m(Ze)}</span></div>
        Ada, Pak. Semua stok kami bisa dilihat di sini, lengkap dengan foto dan harganya \u{1F64F}<small>09.13 \u2713\u2713</small>
      </div>
      <div class="pv-gelembung">Wah lengkap. Avanza putihnya masih ada?<small>09.20</small></div>
    </div>`,{label:"Contoh membagikan link katalog lewat WhatsApp",latar:"#e9e1d6"})}function To(){let a=[$.fortuner,$.hrv,$.city];return K("www.namashowroomanda.com",`
    <div style="background:#fff">
      <div class="pv-katalog__kepala" style="background:linear-gradient(120deg,#123f73,#1f6aa8)">
        <span class="pv-katalog__merek"><i>${ya(24)}</i>${m(oa)}</span>
        <span class="pv-katalog__masuk">Masuk</span>
      </div>
      <div style="display:grid;gap:9px;padding:12px">
        <div class="pv-cari">${w("cari")}Cari merk, tipe, atau model mobil</div>
        <div class="pv-kisi3">
          ${a.map(e=>`<div class="pv-kartu-mobil">${ua(e)}<b>${m(e.nama)}</b><span>${e.tahun} \xB7 ${e.km} KM</span><strong>${T(e.harga)}</strong></div>`).join("")}
        </div>
      </div>
    </div>`,{tebal:"www.namashowroomanda.com"})}function zo(){let a=[[$.hrv,E("Tersedia","hijau"),"Inspeksi: Selesai"],[$.brio,E("Draft","abu"),"Inspeksi: Belum dicek"],[$.xpander,E("Terjual","biru"),"Inspeksi: Selesai"]];return K("showroom.carlynk.id/seller/cars",J(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Katalog</div><div class="pv-sub">Kelola mobil yang Anda jual: data, foto, inspeksi, dan status iklannya.</div></div>
      <span class="pv-tombol pv-tombol--hijau">${w("tambah")}Tambah mobil</span>
    </div>
    <div class="pv-kartu" style="display:grid;gap:8px">
      <div class="pv-cari">${w("cari")}Cari merek, model, warna, plat, atau lokasi</div>
      <div class="pv-chips">
        <span class="pv-chip pv-chip--aktif">Semua <i>24</i></span><span class="pv-chip">Tersedia <i>15</i></span><span class="pv-chip">Draft <i>3</i></span><span class="pv-chip">Terjual <i>6</i></span>
      </div>
      <div>
        ${a.map(([e,t,n])=>`<div class="pv-mobil-baris">${ua(e)}<div style="min-width:0">
          <h4>${m(e.nama)}</h4>
          <div class="pv-kecil">${e.tahun} \xB7 ${m(e.transmisi)} \xB7 ${m(e.warna)} \xB7 ${m(e.plat)}</div>
          <div class="pv-harga">${T(e.harga)}</div>
          <div class="pv-baris" style="margin-top:3px">${t}<span class="pv-kecil">${m(n)} \xB7 ${e.km} km</span></div>
          <div class="pv-aksi"><span class="pv-tombol">Edit</span><span class="pv-tombol">Foto</span><span class="pv-tombol">Inspeksi</span><span class="pv-tombol">Pratinjau</span></div>
        </div></div>`).join("")}
      </div>
    </div>`,{aktif:"katalog"}))}function Ro(){let a=["Data Dasar","Spesifikasi Teknis","Harga dan Deskripsi"];return K("showroom.carlynk.id/seller/cars",J(`
    <div><div class="pv-judul">Tambah mobil</div><div class="pv-sub">${m($.avanza.nama)} \xB7 ${m($.avanza.plat)}</div></div>
    <div class="pv-langkah" style="grid-template-columns:repeat(3,minmax(0,1fr));display:grid">
      ${a.map((e,t)=>`<div><i class="${t<2?"selesai":"sekarang"}">${t<2?"\u2713":"3"}</i><span class="${t===2?"pv-tebal":""}">${m(e)}</span></div>`).join("")}
    </div>
    <div class="pv-kartu" style="display:grid;gap:8px">
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Harga cash</label><div>${T(189e6)}</div></div>
        <div class="pv-isian"><label>Harga diskon</label><div style="border-color:#e9b8b0;color:#c0392b">${T(1825e5)}</div></div>
        <div class="pv-isian"><label>Harga kredit mulai</label><div>${T(385e4)}</div></div>
        <div class="pv-isian"><label>Nominal booking fee</label><div>${T(5e6)}</div></div>
      </div>
      <div class="pv-isian"><label>URL YouTube (opsional)</label><div>youtube.com/watch?v=avanza-putih</div></div>
      <div class="pv-isian"><label>Deskripsi</label><div>Pemakaian pribadi, servis rutin di bengkel resmi, pajak hidup.</div></div>
      <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Simpan draft</span><span class="pv-tombol pv-tombol--hijau">Simpan &amp; tayangkan</span></div>
    </div>`,{aktif:"katalog"}))}function Io(){let a=$.fortuner,e=["#d3e3e6,#b8cdd2","#e8eef0,#cfdade","#dfe9ec,#c4d4d9","#eaf0f2,#d2dde1","#dbe6e9,#bfd0d5"];return K("showroom.carlynk.id/seller/cars/foto",J(`
    <div><div class="pv-judul">Foto mobil</div><div class="pv-sub">${m(a.nama)} \xB7 5 foto</div></div>
    <div class="pv-kisi3">
      ${e.map((t,n)=>le(a.cat,a.jenis,t,n===0?"Sampul":`${n+1}`)).join("")}
      <div class="pv-unggah" style="aspect-ratio:4/3;padding:6px">${w("unggah")}<span>Tambah foto</span></div>
    </div>
    <div class="pv-kartu pv-baris pv-baris--antara" style="flex-wrap:wrap">
      <span class="pv-kecil">Potong foto:</span>
      <span class="pv-chips"><span class="pv-chip">Bebas</span><span class="pv-chip">1:1</span><span class="pv-chip pv-chip--aktif">4:3</span><span class="pv-chip">16:9</span></span>
    </div>`,{aktif:"katalog"}))}function Do(){let a=[["Cat dan bodi","Baik","hijau"],["Lampu depan dan belakang","Baik","hijau"],["Kaca dan spion","Kurang baik","kuning"],["Ban dan velg","Baik","hijau"]],e=["Tes jalan","Eksterior","Interior","Bawah bodi & kap","Dokumen"];return K("showroom.carlynk.id/seller/inspection",J(`
    <div><div class="pv-judul">Inspeksi Kendaraan</div><div class="pv-sub">${m($.hrv.nama)} \xB7 ${m($.hrv.plat)}</div></div>
    <div class="pv-kartu" style="display:grid;gap:6px">
      <div class="pv-baris pv-baris--antara"><span class="pv-tebal" style="font-size:10.5px">Progres inspeksi</span>${E("10 dari 12 poin","kuning")}</div>
      <div class="pv-progres"><i style="width:83%"></i></div>
    </div>
    <div class="pv-chips">${e.map((t,n)=>`<span class="pv-chip${n===1?" pv-chip--aktif":""}">${m(t)}</span>`).join("")}</div>
    <div class="pv-ceklis">
      ${a.map(([t,n,i])=>`<div>${i==="hijau"?`<span style="color:#13804a">${w("centangBulat")}</span>`:`<span style="color:#a0690a">${w("jam")}</span>`}<span>${m(t)}</span>${E(n,i)}</div>`).join("")}
    </div>
    <div class="pv-isian"><label>Catatan ringkas</label><div>Mesin halus, kaki-kaki senyap. Spion kiri ada baret halus.</div></div>
    <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Simpan</span><span class="pv-tombol pv-tombol--biru">Terbitkan</span></div>`,{aktif:"inspeksi"}))}var Ho='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.8 1.5 7.6V21h3.2V10.6h14.6V21h3.2V7.6z"/><path d="M6.5 12.4h11v2.2h-11zm0 3.6h11v2.2h-11zm0 3.6h11V21h-11z"/></svg>';function za(a){return T(a).replace(/\s+/g,"")}function si(){let a=$.avanza,e=5e6,t=[["BCA Virtual Account","Transfer VA BCA",!0],["GoPay","Bayar lewat aplikasi GoPay",!1],["QRIS","Scan QR dengan e-wallet atau m-banking",!1],["Transfer Manual","Transfer ke rekening showroom, upload bukti",!1]];return N(`
    <div class="pv-cko">
      <div class="pv-cko__kepala">${w("panah","pv-cko__kembali")}<b>Checkout</b></div>
      <div class="pv-cko__badan">
        <div class="pv-cko__kartu">
          <div class="pv-cko__showroom">${Ho}<b>${m(oa)}</b></div>
          <div class="pv-cko__mobil">${ua(a)}<div>
            <span class="pv-cko__nama">${m(a.nama)}</span>
            <span class="pv-cko__meta">${a.tahun}, ${m(a.transmisi)}, ${m(a.warna)}</span>
            <span class="pv-cko__harga"><b>${za(a.promo)}</b><s>${za(a.harga)}</s></span>
          </div></div>
          <div class="pv-cko__baris"><span>Booking Fee</span><b>${za(e)}</b><small>Nominal ditentukan showroom. Sisa pembayaran diselesaikan langsung dengan showroom.</small></div>
          <div class="pv-cko__metode">
            <span>Metode Pembayaran</span>
            ${t.map(([n,i,r])=>`<div class="pv-cko__opsi${r?" pv-cko__opsi--pilih":""}">
              ${r?`<i>${w("centang")}</i>`:""}
              <b>${n.startsWith("BCA")?'<em class="pv-cko__bca">BCA</em>':""}${m(n)}</b>
              <span>${m(i)}</span>
            </div>`).join("")}
          </div>
          <div class="pv-cko__baris pv-cko__baris--total"><span>Total Booking Fee</span><b>${za(e)}</b></div>
        </div>
      </div>
      <div class="pv-cko__bar"><span>Total<b>${za(e)}</b></span><span class="pv-cko__tombol">Booking Sekarang</span></div>
    </div>`,{label:"Contoh halaman Checkout pembeli: booking mobil dan memilih cara bayar booking fee",latar:"#fff"})}function li(){return N(`
    <div class="pv-bayar">
      <b style="font-size:12px">Transfer ke rekening showroom</b>
      <div class="pv-kartu" style="display:grid;gap:3px">
        <span class="pv-kecil">Bank BCA \xB7 a.n. ${m(oa)}</span>
        <b style="font-size:13px;letter-spacing:.04em">123 456 7890</b>
        <span class="pv-kecil">Booking fee: <b style="color:#1c1917">${T(5e6)}</b></span>
      </div>
      <span class="pv-kecil">Batas waktu transfer: 24 jam</span>
      <div class="pv-unggah">${w("unggah")}<b>Unggah bukti transfer</b><span>JPG, PNG, WEBP, atau PDF, maks. 5 MB</span></div>
      <div class="pv-notif" style="grid-template-columns:24px minmax(0,1fr)"><i style="background:#f4b62f;width:24px;height:24px">${w("jam")}</i><div><b>Bukti terkirim</b><span>Showroom sedang memeriksa pembayaran Anda.</span></div></div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Kirim bukti</span>
    </div>`,{label:"Contoh pembeli mengunggah bukti transfer",latar:"#fff"})}function Fo(){let a=[["Andi R.",$.avanza.nama,E("Menunggu Pembayaran","kuning"),""],["Dimas P.",$.brio.nama,E("Menunggu Pembayaran","kuning"),"Bukti transfer perlu dicek"],["Sari W.",$.hrv.nama,E("Lunas","hijau"),"Mobil Terjual"],["Rudi H.",$.xpander.nama,E("Kadaluarsa","merah"),""]];return K("showroom.carlynk.id/seller/transactions",J(`
    <div><div class="pv-judul">Transaksi</div><div class="pv-sub">Booking dan pembayaran dari pembeli \xB7 Bulan ini</div></div>
    <div class="pv-angka">
      <div style="background:var(--pv-biru-kartu)"><span>Total transaksi</span><b>14</b></div>
      <div style="background:#f4b62f"><span>Menunggu pembayaran</span><b>4</b></div>
      <div style="background:var(--pv-hijau)"><span>Pembayaran lunas</span><b>6</b></div>
      <div style="background:var(--pv-ungu)"><span>Total nilai</span><b>Rp 70 jt</b></div>
    </div>
    <div class="pv-tabel">
      <div style="grid-template-columns:.8fr 1.5fr 1.4fr"><span>Pembeli</span><span>Mobil</span><span>Status</span></div>
      ${a.map(([e,t,n,i])=>`<div style="grid-template-columns:.8fr 1.5fr 1.4fr"><b>${m(e)}</b><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m(t)}</span><span style="display:grid;gap:2px;justify-items:start">${n}${i?`<span class="pv-kecil" style="color:${i.startsWith("Bukti")?"#2659c4":"#13804a"};font-weight:700">${m(i)}</span>`:""}</span></div>`).join("")}
    </div>`,{aktif:"transaksi"}))}function Oo(){return K("showroom.carlynk.id/seller/cars",J(`
    <div class="pv-kartu" style="display:grid;gap:8px;box-shadow:0 18px 40px -20px rgba(0,0,0,.45)">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Booking Offline</b><span class="pv-kecil">${w("silang")}</span></div>
      <div class="pv-mobil-baris" style="border:0;padding:0">${ua($.hrv)}<div><h4>${m($.hrv.nama)}</h4><div class="pv-harga">${T($.hrv.harga)}</div></div></div>
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Nama pembeli</label><div>Sari Wulandari</div></div>
        <div class="pv-isian"><label>Nomor WhatsApp</label><div>0813-xxxx-4410</div></div>
        <div class="pv-isian"><label>Booking fee diterima</label><div>${T(5e6)}</div></div>
        <div class="pv-isian"><label>Waktu pembayaran</label><div>16 Des 2026, 14.20</div></div>
      </div>
      <div class="pv-isian"><label>Catatan</label><div>Bayar tunai di showroom, ambil unit Sabtu.</div></div>
      <div class="pv-baris" style="justify-content:flex-end"><span class="pv-tombol">Batal</span><span class="pv-tombol pv-tombol--hijau">Simpan booking</span></div>
    </div>`,{aktif:"katalog"}))}var di=[["AR","#1f7fb2","Andi Rahman","0812-xxxx-1290","Showroom","3","Hari ini"],["SW","#16a37c","Sari Wulandari","0813-xxxx-4410","Rina (marketing)","5","Kemarin"],["DP","#7a4ed8","Dimas Pratama","0857-xxxx-7781","Showroom","1","12 Des"],["NK","#ee5c3c","Nur Khasanah","0821-xxxx-0315","Dodi (marketing)","2","10 Des"]];function Ko(){let a=di,e="grid-template-columns:1.6fr 1.1fr .5fr .7fr";return K("showroom.carlynk.id/seller/customers",J(`
    <div><div class="pv-judul">Data Pelanggan</div><div class="pv-sub">Calon pembeli yang menghubungi lewat tombol Pesan di katalog.</div></div>
    <div class="pv-cari">${w("cari")}Cari nama atau nomor WhatsApp</div>
    <div class="pv-tabel">
      <div style="${e}"><span>Pelanggan</span><span>Chat ke</span><span>Chat</span><span>Terakhir</span></div>
      ${a.map(([t,n,i,r,o,s,l])=>`<div style="${e}"><span class="pv-baris"><span class="pv-lingkar" style="background:${n};width:24px;height:24px;font-size:8px">${t}</span><span style="min-width:0"><b style="display:block;font-size:9.5px">${m(i)}</b><span class="pv-kecil">${m(r)}</span></span></span><span>${m(o)}</span><b>${s}x</b><span class="pv-kecil">${m(l)}</span></div>`).join("")}
    </div>`,{aktif:"pelanggan"}))}function Uo(){return N(`
    <div class="pv-sapa" style="margin-top:-30px;padding-top:40px"><b>Halo, Sari</b><span>Mobil favorit dan riwayat booking Anda di ${m(oa)}</span></div>
    <div style="display:grid;gap:7px;padding:10px">
      <span class="pv-tebal" style="font-size:10.5px">Mobil Favoritmu</span>
      <div class="pv-katalog__kisi">
        ${[$.hrv,$.city].map(a=>`<div class="pv-kartu-mobil">${ua(a)}<b>${m(a.nama)}</b><strong>${T(a.harga)}</strong></div>`).join("")}
      </div>
      <span class="pv-tebal" style="font-size:10.5px">Transaksi saya</span>
      <div class="pv-notif"><i style="background:#16a37c">${w("struk")}</i><div><b>${m($.hrv.nama)}</b><span>Selesai \xB7 12 Des</span></div></div>
    </div>
    ${ii("Riwayat")}`,{label:"Contoh akun pembeli: favorit dan riwayat",latar:"#f6f6f6"})}function Go(){return N(`
    <div style="display:grid;gap:12px;align-content:center;min-height:100%;padding:18px 16px 40px;background:#fff">
      <div style="display:grid;justify-items:center;gap:8px">${ya(54)}<b style="font-size:13px">${m(oa)}</b></div>
      <div class="pv-google">${ti()}Masuk dengan Google</div>
      <div class="pv-kecil" style="text-align:center">Satu ketukan, tanpa membuat password baru.</div>
      <div class="pv-kartu" style="display:grid;gap:5px">
        <div class="pv-baris" style="font-size:9.5px">${w("hati")}Simpan mobil favorit</div>
        <div class="pv-baris" style="font-size:9.5px">${w("struk")}Pantau status booking</div>
        <div class="pv-baris" style="font-size:9.5px">${w("lonceng")}Dapat kabar terbaru</div>
      </div>
    </div>`,{label:"Contoh pembeli masuk dengan akun Google",latar:"#fff"})}function pi(){let a=[["grafik","Dashboard"],["koin","Komisi"],["dompet","Settlement"],["orang","Profil"],["lonceng","Notifikasi"]];return N(`
    <div class="pv-sapa" style="margin-top:-30px;padding-top:40px"><b>Halo, Rina</b><span>Marketing ${m(oa)}</span></div>
    <div style="display:grid;gap:8px;padding:10px">
      <div class="pv-kisi3">
        <div class="pv-kartu"><span class="pv-kecil">Total klik</span><b style="display:block;font-size:14px">248</b></div>
        <div class="pv-kartu"><span class="pv-kecil">Transaksi</span><b style="display:block;font-size:14px">3</b></div>
        <div class="pv-kartu"><span class="pv-kecil">Komisi</span><b style="display:block;font-size:11px">Rp 5,2 jt</b></div>
      </div>
      <span class="pv-tebal" style="font-size:10.5px">Bagikan Mobil</span>
      ${[$.fortuner,$.city].map(e=>`<div class="pv-kartu" style="display:grid;grid-template-columns:54px minmax(0,1fr);gap:8px">${ua(e)}<div style="min-width:0"><h4 style="font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m(e.nama)}</h4><div class="pv-harga" style="font-size:10px">${T(e.harga)}</div><div class="pv-baris" style="gap:4px;margin-top:4px"><span class="pv-tombol">Copy Link</span><span class="pv-tombol pv-tombol--wa">WhatsApp</span></div></div></div>`).join("")}
      <div class="pv-notif pv-notif--baru"><i style="background:#16a37c">${w("koin")}</i><div><b>Komisi masuk</b><span>${m($.hrv.nama)} \xB7 Belum Dibayar</span></div></div>
    </div>
    <div class="pv-navbawah">${a.map(([e,t],n)=>`<span class="${n===0?"aktif":""}">${w(e)}${t}</span>`).join("")}</div>`,{label:"Contoh aplikasi untuk marketing showroom",latar:"#f6f6f6"})}function Wo(){let a=[[$.fortuner,"Nominal tetap",T(3e6)],[$.hrv,"Persentase","1,5% dari harga"]];return K("showroom.carlynk.id/seller/affiliate-commissions",J(`
    <div><div class="pv-judul">Komisi Marketing</div><div class="pv-sub">Komisi tercatat otomatis saat pembeli dari link marketing membayar booking fee.</div></div>
    <div class="pv-kartu" style="display:grid;gap:7px;border-color:#9cc5e4;background:#f4f9fd">
      <div class="pv-baris pv-baris--antara"><b style="font-size:11px">Aturan umum</b>${E("Aktif","hijau")}</div>
      <div class="pv-kisi2">
        <div class="pv-isian"><label>Jenis komisi</label><div>Persentase</div></div>
        <div class="pv-isian"><label>Besar komisi</label><div>1% dari harga mobil</div></div>
      </div>
    </div>
    <div class="pv-tebal" style="font-size:10.5px">Aturan khusus per mobil</div>
    <div class="pv-tabel pv-tabel--polos">
      ${a.map(([e,t,n])=>`<div style="grid-template-columns:54px 1fr auto">${ua(e)}<span style="min-width:0"><b style="display:block;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m(e.nama)}</b><span class="pv-kecil">${m(t)}</span></span><b>${m(n)}</b></div>`).join("")}
    </div>`,{aktif:"marketing"}))}function Vo(){let a=[["RA","#1f7fb2","Rina Aprilia","/rina","248 klik",E("Aktif","hijau")],["DS","#ee5c3c","Dodi Saputra","/dodi","131 klik",E("Aktif","hijau")],["YP","#7a4ed8","Yoga Pratama","/yoga","87 klik",E("Aktif","hijau")],["LM","#9a9a9a","Lina Marlina","/lina","12 klik",E("Nonaktif","abu")]];return K("showroom.carlynk.id/seller/affiliates",J(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Marketing</div><div class="pv-sub">Setiap marketing punya link katalog sendiri.</div></div>
      <span class="pv-tombol pv-tombol--hijau">${w("tambah")}Tambah</span>
    </div>
    <div class="pv-angka">
      <div style="background:var(--pv-biru-kartu)"><span>Total marketing</span><b>4</b></div>
      <div style="background:var(--pv-hijau)"><span>Marketing aktif</span><b>3 / 5</b></div>
      <div style="background:var(--pv-oranye)"><span>Klik link</span><b>478</b></div>
      <div style="background:var(--pv-ungu)"><span>Total komisi</span><b>Rp 5,7 jt</b></div>
    </div>
    <div class="pv-tabel pv-tabel--polos">
      ${a.map(([e,t,n,i,r,o])=>`<div style="grid-template-columns:auto 1fr auto auto"><span class="pv-lingkar" style="background:${t};width:26px;height:26px;font-size:9px">${e}</span><span style="min-width:0"><b style="display:block;font-size:10px">${m(n)}</b><span class="pv-kecil">\u2026/prima-jaya-motor${m(i)} \xB7 ${m(r)}</span></span><span class="pv-tombol">${w("tautan")}Salin link</span>${o}</div>`).join("")}
    </div>`,{aktif:"marketing"}))}function ci(){return`
    <div class="pv-kartu pv-baris" style="gap:10px">
      ${ya(34)}
      <div><div class="pv-kecil">Dashboard \xB7 Desember 2026</div><div class="pv-judul" style="font-size:13px">${m(oa)}</div></div>
    </div>
    <div class="pv-angka">
      <div style="background:var(--pv-hijau)"><span>Nilai penjualan bulan ini</span><b>Rp 1,2 M</b><small>naik dari Nov</small></div>
      <div style="background:var(--pv-biru-kartu)"><span>Deal bulan ini</span><b>6</b><small>mobil terjual</small></div>
      <div style="background:var(--pv-oranye)"><span>Booking bulan ini</span><b>14</b><small>calon pembeli</small></div>
      <div style="background:var(--pv-ungu)"><span>Mobil tayang</span><b>15</b><small>dari 24 di stok</small></div>
    </div>
    <div class="pv-kartu">
      <div class="pv-tebal" style="font-size:10.5px;margin-bottom:6px">Status transaksi</div>
      <div class="pv-donat">
        ${Qe([["Lunas",8,"#22b14c"],["Menunggu",10,"#f4b62f"],["Batal",5,"#e05050"],["Diretur",2,"#f0956b"]],"25","transaksi")}
        <div class="pv-legenda">
          ${[["Lunas (deal)",8,"#22b14c"],["Menunggu pembayaran",10,"#f4b62f"],["Batal / kedaluwarsa",5,"#e05050"],["Diretur",2,"#f0956b"]].map(([a,e,t])=>`<div><span><span class="pv-baris" style="gap:5px"><i style="background:${t}"></i>${m(a)}</span><span>${e}</span></span><u><s style="width:${Math.round(e/25*100)}%;background:${t}"></s></u></div>`).join("")}
        </div>
      </div>
    </div>`}function Jo(){return K("showroom.carlynk.id/seller",J(ci(),{aktif:"dasbor"}))}function qo(){let a=[["#16a37c","dompet","Pembayaran berhasil",`Booking fee ${$.hrv.nama} sudah dibayar`,!0],["#1f7fb2","unggah","Bukti transfer masuk","Dimas P. menunggu konfirmasi Anda",!0],["#f4b62f","papan","Inspeksi perlu dilengkapi",`${$.brio.nama} belum diinspeksi`,!1],["#7a4ed8","kalender","Pembayaran paket dikonfirmasi","Langganan aktif sampai 16 Jan 2027",!1]];return N(`
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Notifikasi</b><span class="pv-kecil" style="color:#1f7fb2;font-weight:700">Tandai semua dibaca</span></div>
      <div class="pv-chips"><span class="pv-chip pv-chip--aktif">Semua</span><span class="pv-chip">Belum Dibaca <i>2</i></span><span class="pv-chip">Sudah Dibaca</span></div>
      ${a.map(([e,t,n,i,r])=>`<div class="pv-notif${r?" pv-notif--baru":""}"><i style="background:${e}">${w(t)}</i><div><b>${m(n)}</b><span>${m(i)}</span></div></div>`).join("")}
    </div>`,{label:"Contoh notifikasi showroom",latar:"#f6f6f6"})}function Yo(){return K("showroom.carlynk.id/seller/showroom",J(`
    <div class="pv-kartu" style="padding:0;overflow:hidden">
      <div class="pv-sampul"></div>
      <div class="pv-profil">
        <span class="pv-logo">PJ</span>
        <div style="padding-top:33px"><b style="font-size:12px">${m(oa)}</b><div class="pv-kecil">${w("tautan")} ${m(Ze)}</div></div>
      </div>
      <div class="pv-baris" style="padding:10px 12px;flex-wrap:wrap">
        <span class="pv-tombol">${w("tautan")}Salin link</span><span class="pv-tombol">Bagikan ke WA</span>${E("Aktif","hijau")}
      </div>
    </div>
    <div class="pv-kisi2">
      <div class="pv-kartu" style="display:grid;gap:6px"><b style="font-size:10px">Warna header</b><div class="pv-warna" style="flex-wrap:wrap">${["#0e5b63","#1f7fb2","#123f73","#c4302f","#7a1f2b","#6b3fc8","#e8742a","#1c1917"].map((a,e)=>`<i style="background:${a}"${e===0?' class="pilih"':""}></i>`).join("")}</div></div>
      <div class="pv-kartu" style="display:grid;gap:6px"><b style="font-size:10px">Rekening bank</b><span class="pv-kecil">BCA \xB7 123 456 7890 \xB7 a.n. ${m(oa)}</span></div>
    </div>`,{aktif:"showroom"}))}function Xo(){return N(`
    <div style="display:grid;gap:10px;padding:14px 12px;background:#fff;min-height:100%">
      <b style="font-size:13px">Daftar Showroom</b>
      <div class="pv-langkah">
        ${[["selesai","Pilih paket","Sesuaikan dengan jumlah stok Anda"],["selesai","Data showroom","Nama, alamat katalog, kota, nomor WA"],["selesai","Konfirmasi email","Kode 6 angka dikirim ke email"],["sekarang","Pembayaran","Virtual Account atau transfer manual"]].map(([e,t,n],i)=>`<div><i class="${e}">${e==="selesai"?"\u2713":i+1}</i><span><b style="display:block">${m(t)}</b><span class="pv-kecil">${m(n)}</span></span></div>`).join("")}
      </div>
      <div class="pv-kartu" style="display:grid;gap:4px;border-color:#dbbb81">
        <span class="pv-kecil">Alamat katalog Anda</span>
        <b style="font-size:11px;color:#0b7a6e">${m(Ze)}</b>
      </div>
      <div class="pv-kisi2">
        <span class="pv-chip pv-chip--aktif" style="justify-content:center;padding:7px">Virtual Account (Instan)</span>
        <span class="pv-chip" style="justify-content:center;padding:7px">Transfer Manual</span>
      </div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Bayar sekarang</span>
      <span class="pv-kecil" style="text-align:center">Showroom langsung aktif setelah pembayaran terkonfirmasi.</span>
    </div>`,{label:"Contoh langkah pendaftaran showroom",latar:"#fff"})}function Qo(){return K("showroom.carlynk.id/seller/billing",J(`
    <div class="pv-baris pv-baris--antara">
      <div><div class="pv-judul">Langganan</div><div class="pv-sub">Status paket showroom Anda dan tagihan berikutnya.</div></div>
      <span class="pv-tombol">Ganti Paket</span>
    </div>
    <div class="pv-kartu" style="display:grid;gap:7px;background:linear-gradient(135deg,#0e5b63,#00808a);color:#fff;border:0">
      <div class="pv-baris pv-baris--antara"><b style="font-size:12px">Paket Showroom</b><span class="pv-status" style="background:rgba(255,255,255,.2);color:#fff">Aktif</span></div>
      <span style="font-size:9.5px;opacity:.92">Aktif sampai 16 Januari 2027 \xB7 sisa 30 hari</span>
      <div class="pv-progres" style="background:rgba(255,255,255,.25)"><i style="width:62%;background:#e7d1a9"></i></div>
      <div class="pv-kisi2" style="font-size:9px;opacity:.95"><span>Listing mobil: 24 dari 30</span><span>Marketing aktif: 3 dari 5</span></div>
    </div>
    <div class="pv-tebal" style="font-size:10.5px">Riwayat Pembayaran</div>
    <div class="pv-tabel">
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Periode</span><span>Bukti</span><span>Status</span></div>
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Des 2026 \u2013 Jan 2027</span><span class="pv-kecil">Virtual Account</span>${E("Lunas","hijau")}</div>
      <div style="grid-template-columns:1.2fr 1fr .8fr"><span>Nov \u2013 Des 2026</span><span class="pv-kecil">Lihat bukti</span>${E("Lunas","hijau")}</div>
    </div>`,{aktif:"langganan"}))}function Zo(){return N(`
    <div style="display:grid;gap:10px;padding:16px 14px;background:#fff;min-height:100%">
      <span class="pv-ikonkotak">${w("surat")}</span>
      <b style="font-size:13px">Cek email Anda</b>
      <span class="pv-kecil">Kami mengirim kode 6 angka ke email pendaftaran. Masukkan kodenya untuk melanjutkan.</span>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${["4","8","1","9","",""].map(a=>`<span style="display:grid;place-items:center;height:30px;border-radius:8px;border:1.5px solid ${a?"#00707a":"#ddd"};font-weight:800;font-size:12px">${a}</span>`).join("")}</div>
      <span class="pv-tombol pv-tombol--besar pv-tombol--biru">Konfirmasi</span>
      <div class="pv-kartu" style="display:grid;gap:5px">
        <div class="pv-baris" style="font-size:9.5px">${w("perisai")}Bukti transfer hanya bisa dilihat showroom</div>
        <div class="pv-baris" style="font-size:9.5px">${w("gembok")}Lupa password? Atur ulang lewat email</div>
      </div>
    </div>`,{label:"Contoh konfirmasi email dengan kode",latar:"#fff"})}function as(){return`<div style="display:flex;gap:14px;align-items:flex-end;justify-content:center;flex-wrap:wrap">
    ${N(`<div style="padding:0 0 10px">${ui()}</div>`,{label:"Contoh dasbor showroom di HP",kecil:!0,latar:"#fbf3ee"})}
    ${N(Ra({warnaKepala:"linear-gradient(120deg,#123f73,#1f6aa8)"}),{label:"Contoh katalog di HP",kecil:!0})}
  </div>`}function ui(){return`<div style="display:grid;gap:7px;padding:8px">
    <div class="pv-baris pv-baris--antara" style="padding:2px 2px 4px"><span style="font-size:13px">\u2630</span>${ya(22)}<span class="pv-lingkar" style="background:#dfe7ea;color:#1c1917;width:22px;height:22px;font-size:8px">BS</span></div>
    <div class="pv-angka" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      <div style="background:var(--pv-hijau)"><span>Penjualan bulan ini</span><b>Rp 1,2 M</b></div>
      <div style="background:var(--pv-biru-kartu)"><span>Deal</span><b>6</b></div>
      <div style="background:var(--pv-oranye)"><span>Booking</span><b>14</b></div>
      <div style="background:var(--pv-ungu)"><span>Mobil tayang</span><b>15</b></div>
    </div>
    <div class="pv-kartu pv-baris" style="gap:10px"><span class="pv-donat-mini">${Qe([["a",8,"#22b14c"],["b",10,"#f4b62f"],["c",5,"#e05050"],["d",2,"#f0956b"]],"25","transaksi")}</span><span class="pv-kecil"><b style="color:#13804a">8 lunas</b><br>10 menunggu pembayaran<br>5 batal</span></div>
  </div>`}var mi="linear-gradient(120deg,#123f73,#1f6aa8)";function gi(a){return`<div class="pv-baris pv-baris--antara" style="padding:2px 10px 8px;background:#fff;border-bottom:1px solid var(--pv-garis)">
      <span style="font-size:13px">\u2630</span><b style="font-size:11.5px">${m(a)}</b><span class="pv-lingkar" style="background:#dfe7ea;color:#1c1917;width:22px;height:22px;font-size:8px">BS</span>
    </div>`}function es(){let a=[[$.hrv,E("Tersedia","hijau")],[$.brio,E("Draft","abu")],[$.xpander,E("Terjual","biru")],[$.avanza,E("Tersedia","hijau")]];return N(`
    ${gi("Katalog")}
    <div style="display:grid;gap:8px;padding:10px">
      <div class="pv-baris pv-baris--antara"><span class="pv-sub">24 mobil di stok</span><span class="pv-tombol pv-tombol--hijau">${w("tambah")}Tambah mobil</span></div>
      <div class="pv-cari">${w("cari")}Cari merek, model, atau plat</div>
      <div class="pv-chips"><span class="pv-chip pv-chip--aktif">Semua <i>24</i></span><span class="pv-chip">Tersedia <i>15</i></span><span class="pv-chip">Draft <i>3</i></span></div>
      <div class="pv-kartu" style="padding:2px 9px">
        ${a.map(([e,t])=>`<div class="pv-mobil-baris" style="grid-template-columns:56px minmax(0,1fr)">${ua(e)}<div style="min-width:0">
          <h4>${m(e.nama)}</h4>
          <div class="pv-kecil">${e.tahun} \xB7 ${e.km} km \xB7 ${m(e.plat)}</div>
          <div class="pv-harga">${T(e.harga)}</div>
          <div class="pv-baris" style="margin-top:3px">${t}</div>
        </div></div>`).join("")}
      </div>
    </div>`,{label:"Contoh daftar stok mobil di HP",latar:"#fbf3ee"})}function ts(){return N(`
    ${gi("Data Pelanggan")}
    <div style="display:grid;gap:7px;padding:10px">
      <div class="pv-sub">Calon pembeli yang menghubungi lewat tombol Pesan di katalog.</div>
      <div class="pv-cari">${w("cari")}Cari nama atau nomor WhatsApp</div>
      ${di.map(([a,e,t,n,i,r,o])=>`<div class="pv-kartu pv-baris" style="gap:8px;padding:8px">
        <span class="pv-lingkar" style="background:${e};width:26px;height:26px;font-size:8.5px">${a}</span>
        <span style="min-width:0;flex:1"><b style="display:block;font-size:10px">${m(t)}</b><span class="pv-kecil">${m(n)} \xB7 ${m(i)}</span></span>
        <span class="pv-kecil" style="text-align:right;white-space:nowrap">${r} chat<br>${m(o)}</span>
      </div>`).join("")}
    </div>`,{label:"Contoh data pelanggan di HP",latar:"#fbf3ee"})}function ns(){return N(`<div style="padding:0 0 10px">${ui()}</div>`,{label:"Contoh dasbor showroom di HP",latar:"#fbf3ee"})}function is(){return N(Ra({warnaKepala:mi}),{label:"Contoh katalog dengan warna showroom sendiri"})}function rs(){return N(Ra({warnaKepala:mi,alamat:"namashowroomanda.com"}),{label:"Contoh katalog di alamat website sendiri"})}var at=Object.freeze({katalog:ri,detail:oi,stok:es,booking:si,transfer:li,pelanggan:ts,marketing:pi,dasbor:ns,branding:is,domain:rs}),Kp={katalogOnline:ri,detailMobil:oi,bagikanLink:No,domainSendiri:To,stokMobil:zo,tambahMobil:Ro,galeriFoto:Io,inspeksi:Do,bookingDp:si,buktiTransfer:li,transaksiShowroom:Fo,bookingOffline:Oo,dataPelanggan:Ko,akunPembeli:Uo,loginGoogle:Go,marketingDasbor:pi,komisiMarketing:Wo,timMarketing:Vo,dasbor:Jo,notifikasi:qo,brandingShowroom:Yo,daftarShowroom:Xo,langganan:Qo,keamanan:Zo,dariHp:as};function os(a){for(let e of ai.bab){let t=e.fitur.find(n=>n.id===a);if(t)return t}return null}function ss(){return H.menu.fitur.map(a=>{let e=os(a.id);return e&&at[a.layar]?{...a,deskripsi:e.satuKalimat,ikon:e.ikon}:null}).filter(Boolean)}function bi(){let a=H.menu,e=ss(),t=[...new Set(e.map(n=>n.layar))];return`
<section class="ck-menu" id="fitur" aria-labelledby="ck_menu_judul" data-menu>
  <div class="ck-lajur">
    <h2 id="ck_menu_judul" data-reveal>${m(a.judul)}</h2>
    <span class="ck-menu__garis" aria-hidden="true" data-reveal></span>
    <div class="ck-menu__kisi">
      <div class="ck-menu__panggung" aria-hidden="true">
        ${ni()}
        <div class="ck-menu__apung">
          <div class="ck-menu__ponsel" data-menu-ponsel>
            <span class="ck-menu__tombol ck-menu__tombol--aksi"></span>
            <span class="ck-menu__tombol ck-menu__tombol--vol1"></span>
            <span class="ck-menu__tombol ck-menu__tombol--vol2"></span>
            <span class="ck-menu__tombol ck-menu__tombol--daya"></span>
            <div class="ck-menu__layar">
              ${t.map((n,i)=>`<div class="ck-menu__lapis${i===0?" is-aktif":""}" data-layar="${n}">${at[n]()}</div>`).join("")}
            </div>
            <span class="ck-menu__kilap"></span>
          </div>
        </div>
        <span class="ck-menu__bayang"></span>
      </div>
      <div class="ck-menu__kanan">
        <ol class="ck-menu__daftar">
          ${e.map((n,i)=>`<li class="ck-menu__item${i===0?" is-aktif":""}" data-menu-layar="${n.layar}">
            <span class="ck-menu__ikon" aria-hidden="true">${w(n.ikon)}</span>
            <span class="ck-menu__teks"><b>${m(n.judul)}</b><small>${m(n.deskripsi)}</small></span>
            ${n.paket?`<span class="ck-menu__paket">${m(n.paket)}</span>`:""}
            <svg class="ck-menu__panah" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>
          </li>`).join("")}
        </ol>
      </div>
    </div>
  </div>
</section>`}function fi({rute:a,plans:e=[],pricingLoading:t=!1,pricingError:n=!1}){return[ls(a,{tautan:{label:H.nav.produk,href:a.produk}}),ds(a),cs(),bi(),ms(),ks(),hs(),ws(e,a,{loading:t,error:n}),vs(a),$s(a)].join("")}function ls({daftar:a,masuk:e},{tautan:t=null}={}){let{logoTeal:n}=H.nav;return`
<header class="ck-nav" data-nav>
  <div class="ck-lajur ck-nav__isi">
    <a href="/" aria-label="Carlynk">
      <img class="ck-nav__logo" src="${n}" alt="Carlynk" width="1930" height="365">
    </a>
    <div class="ck-nav__aksi">
      ${t?.href?`<a class="ck-nav__tautan" href="${t.href}">${m(t.label)}</a>`:""}
      <a class="ck-tombol ck-tombol--emas" href="${a}">${m(H.nav.daftar)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${e}">${m(H.nav.masuk)}</a>
    </div>
  </div>
</header>`}function ds({daftar:a,demo:e}){let t=H.hero;return`
<section class="ck-hero">
  <div class="ck-lajur ck-hero__kisi">
    <div class="ck-hero__teks">
      <h1 data-reveal>${de(t.judul)}</h1>
      <p class="ck-hero__deskripsi" data-reveal>${m(t.deskripsi)}</p>
      <div class="ck-hero__aksi" data-reveal>
        <a class="ck-tombol ck-tombol--emas" href="${a}">${m(t.tombolUtama)}</a>
        <a class="ck-tombol ck-tombol--abu" href="${e}">${m(t.tombolKedua)}</a>
      </div>
    </div>
    ${ps(t)}
  </div>
</section>`}function ps(a){let e=a.gambar,t=(i,r)=>`${+(i/r*100).toFixed(3)}%`,n=e.mobil.map(i=>`
      <span class="ck-hero__mobil ck-hero__mobil--${i.kunci}" style="--ck-kiri:${t(i.x,e.lebar)};--ck-atas:${t(i.y,e.tinggi)};--ck-lebar:${t(i.lebar,e.lebar)};--ck-masker:url('${i.gambar}')">
        <img src="${i.gambar}" alt="" width="${i.lebar}" height="${i.tinggi}">
        <span class="ck-hero__kilap"></span>
      </span>`).join("");return`
    <div class="ck-hero__gambar" role="img" aria-label="${m(a.alt)}" data-hero-gambar>
      <img class="ck-hero__ponsel" src="${e.ponsel}" alt="" width="${e.lebar}" height="${e.tinggi}" fetchpriority="high">${n}
    </div>`}function cs(){let a=H.masalah,e=a.slides.map(t=>t.map(us).join("")).join("|");return`
<section class="ck-masalah" style="--ck-latar:url('${a.latar}')">
  <div class="ck-lajur">
    <h2 data-reveal>${de(a.judul)}</h2>
    <p class="ck-masalah__subjudul" data-reveal>${m(a.subjudul)}</p>
    ${hi({nama:"masalah",slides:e,gelap:!0})}
  </div>
</section>`}function us(a){return`
<article class="ck-masalah__kartu" data-reveal>
  <p>${Ls(a.teks)}</p>
  <img class="ck-masalah__foto" src="${a.gambar}" alt="${m(a.alt)}" loading="lazy">
</article>`}function ms(){let a=H.kenapa;return`
<section class="ck-kenapa">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ck_kenapa_emas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f1ddb1"/>
        <stop offset="1" stop-color="#a6875a"/>
      </linearGradient>
      <linearGradient id="ck_kenapa_teal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8fe1e6"/>
        <stop offset="1" stop-color="#21808a"/>
      </linearGradient>
    </defs>
  </svg>
  <div class="ck-lajur">
    <h2 data-reveal>${de(a.judul)}</h2>
    <span class="ck-kenapa__garis" aria-hidden="true" data-reveal></span>
    <ul class="ck-kenapa__kisi">
      ${a.poin.map(e=>`
      <li class="ck-kenapa__kartu" data-reveal>
        <span class="ck-kenapa__ikon" aria-hidden="true">${bs(e.ikon)}</span>
        <div>
          <h3>${m(e.judul)}</h3>
          <p>${m(e.deskripsi)}</p>
        </div>
      </li>`).join("")}
    </ul>
  </div>
</section>`}var gs={kilat:`
    <circle cx="24" cy="24" r="16.5" fill="url(#ck_kenapa_teal)"/>
    <path d="M27 8.5L14.5 27h9.2l-2.6 12.5L34 20.6h-9.6z" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9" stroke-linejoin="round"/>`,palet:`
    <path d="M24 7C14.3 7 7 14.4 7 23.6 7 32.7 14.1 40 23.2 40c2.9 0 3.9-2 2.9-4.2-1.1-2.4.6-4.5 3.1-4.5h3.9c4.4 0 7.9-3.4 7.9-7.8C41 14.3 33.4 7 24 7z" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <circle cx="15.5" cy="23.5" r="3.2" fill="url(#ck_kenapa_teal)"/>
    <circle cx="19.8" cy="15.4" r="3.2" fill="#f8f4ea"/>
    <circle cx="28.6" cy="14.6" r="3.2" fill="#1d5f66"/>
    <circle cx="34" cy="21.8" r="3.2" fill="url(#ck_kenapa_teal)"/>`,bookingFee:`
    <rect x="5" y="11" width="31" height="22" rx="4" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <rect x="5" y="16.5" width="31" height="4.2" fill="#6f5530" opacity=".55"/>
    <rect x="9.5" y="25" width="10" height="3.2" rx="1.6" fill="#fff" opacity=".75"/>
    <circle cx="34.5" cy="32.5" r="9" fill="url(#ck_kenapa_teal)" stroke="#0f3033" stroke-width="1.6"/>
    <path d="M30.4 32.7l2.8 2.8 5.3-5.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,tim:`
    <circle cx="11.5" cy="18.5" r="4.6" fill="url(#ck_kenapa_teal)"/>
    <path d="M3.5 35c0-5.4 3.6-9 8-9s8 3.6 8 9z" fill="url(#ck_kenapa_teal)"/>
    <circle cx="36.5" cy="18.5" r="4.6" fill="url(#ck_kenapa_teal)"/>
    <path d="M28.5 35c0-5.4 3.6-9 8-9s8 3.6 8 9z" fill="url(#ck_kenapa_teal)"/>
    <circle cx="24" cy="15" r="6.2" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.4"/>
    <path d="M12.5 39c0-7.2 5.1-12 11.5-12s11.5 4.8 11.5 12z" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.4" stroke-linejoin="round"/>`,ponsel:`
    <rect x="12.5" y="4.5" width="23" height="39" rx="5.5" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <rect x="15.5" y="9.5" width="17" height="27" rx="2.6" fill="url(#ck_kenapa_teal)"/>
    <rect x="21" y="6.4" width="6" height="1.5" rx=".75" fill="#6f5530"/>
    <circle cx="24" cy="40" r="1.5" fill="#6f5530"/>
    <circle cx="20.6" cy="20" r="1.7" fill="#0f3033"/>
    <circle cx="27.4" cy="20" r="1.7" fill="#0f3033"/>
    <path d="M19.4 25.4c2.9 3.2 6.3 3.2 9.2 0" fill="none" stroke="#0f3033" stroke-width="2" stroke-linecap="round"/>`,lapisan:`
    <path d="M5.5 32L24 24.5 42.5 32 24 39.5z" fill="url(#ck_kenapa_emas)" opacity=".8" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.5 24L24 16.5 42.5 24 24 31.5z" fill="url(#ck_kenapa_teal)" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.5 16L24 8.5 42.5 16 24 23.5z" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>`};function bs(a){return`<svg viewBox="3 3 42 42" focusable="false">${gs[a]??""}</svg>`}function ks(){let a=H.testimoni,e=a.slides.map(t=>t.map(fs).join("")).join("|");return`
<section class="ck-testimoni">
  ${js()}
  <div class="ck-lajur">
    <h2 data-reveal>${m(a.judul)}</h2>
    <div class="ck-testimoni__bintang" data-reveal aria-label="${a.bintang} dari 5">
      ${Array.from({length:a.bintang},As).join("")}
    </div>
    ${hi({nama:"testimoni",slides:e,berpanah:!0})}
  </div>
</section>`}function fs(a){return`
<figure class="ck-testimoni__kartu" data-reveal>
  <img class="ck-testimoni__foto" src="${a.foto}" alt="${m(a.nama)}" loading="lazy" width="310" height="310">
  <blockquote class="ck-testimoni__kutipan">&ldquo;${m(a.kutipan)}&rdquo;</blockquote>
  <figcaption>
    <div class="ck-testimoni__nama">${m(a.nama)}</div>
    <div class="ck-testimoni__jabatan">${m(a.jabatan)}</div>
  </figcaption>
</figure>`}function hs(){let a=H.partner;return`
<section class="ck-partner" style="--ck-latar:url('${a.latar}')">
  <div class="ck-lajur">
    <div class="ck-partner__label">${m(a.label)}</div>
    <div class="ck-partner__daftar" data-reveal>
      ${a.logo.map(e=>e.gambar?`<img src="${e.gambar}" alt="${m(e.nama)}" loading="lazy">`:`<div class="ck-partner__teks">${m(e.nama).replace(" ","<br>")}</div>`).join("")}
    </div>
  </div>
</section>`}function vs({daftar:a,konsultasi:e}){let t=H.penutup;return`
<section class="ck-penutup">
  <div class="ck-lajur">
    <h2 data-reveal>${de(t.judul)}</h2>
    <p data-reveal>${m(t.deskripsi)}</p>
    <div class="ck-penutup__aksi" data-reveal>
      <a class="ck-tombol ck-tombol--emas" href="${a}">${m(t.tombolUtama)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${e}">${et("whatsapp")}${m(t.tombolKedua)}</a>
    </div>
  </div>
</section>`}function tt(a,e,{loading:t=!1,error:n=!1}={}){return t?'<p class="ck-harga__belum" role="status">Memuat harga paket terbaru...</p>':n?'<p class="ck-harga__belum" role="status">Harga paket belum dapat dimuat. Silakan muat ulang halaman.</p>':a.length?a.map(i=>{let r=!!i.is_recommended,o=Zn(e.daftar,i);return`<article class="ck-harga__kartu${r?" ck-harga__kartu--utama":""}">
          ${r?`<span class="ck-harga__rekomendasi">${m(gt(i,"Paling diminati"))}</span>`:""}
          <h3>${m(i.name)}</h3>
          ${ys(i)}
          <p class="ck-harga__nominal">${m(Ua(i.price))}</p>
          <p class="ck-harga__periode">${m(i.billing_period||"per bulan")}</p>
          ${_s(i)}
          ${xs(i)}
          ${Array.isArray(i.features)&&i.features.length?`<ul>${i.features.map(s=>`<li>${m(s)}</li>`).join("")}</ul>`:'<p class="ck-harga__kosong">Fitur paket dapat dilihat saat pendaftaran.</p>'}
          <a class="ck-harga__pilih" href="${o}" aria-label="Pilih Paket ${m(i.name)}">Pilih Paket</a>
        </article>`}).join(""):'<p class="ck-harga__belum">Paket aktif sedang disiapkan. Hubungi tim Carlynk untuk informasi harga terbaru.</p>'}function ys(a){let e=ht(a);if(!e.hasDiscount)return"";let t=e.discountPercent>=1?`<span class="ck-harga__hemat">Hemat ${e.discountPercent}%</span>`:"";return`<p class="ck-harga__asli"><span class="ck-harga__sr">Harga asli</span><s>${m(Ua(e.originalPrice))}</s>${t}</p>`}function xs(a){let e=Gt(a).slice(1);return e.length?`<p class="ck-harga__durasi">Tersedia juga: ${e.map(n=>`<span><strong>${m(Wt(n))}</strong> ${m(Ua(n.price))}</span>`).join('<span aria-hidden="true"> \xB7 </span>')}</p>`:""}function _s(a){let e=vt(a);return e?`<p class="ck-harga__promo">${m(e)}</p>`:""}function ws(a,e,{loading:t=!1,error:n=!1}={}){let i=tt(a,e,{loading:t,error:n});return`<section class="ck-harga" id="harga" aria-labelledby="ck_harga_title">
    <div class="ck-lajur">
      <div class="ck-harga__kepala">
        <p>PILIH PAKET SHOWROOM</p>
        <h2 id="ck_harga_title">Harga yang jelas untuk showroom Anda</h2>
        <span>Semua paket aktif diambil dari daftar harga Carlynk saat ini.</span>
      </div>
      <div class="ck-harga__kisi" id="ck_harga_grid" aria-live="polite" aria-busy="${t}">${i}</div>
    </div>
  </section>`}function $s(a){let e=H.footer;return`
<footer class="ck-footer" style="--ck-latar:url('${e.latar}')">
  <div class="ck-lajur ck-footer__kisi">
    <div>
      <img class="ck-footer__logo" src="${H.nav.logoPutih}" alt="Carlynk" loading="lazy" width="1412" height="267">
    </div>
    ${e.kolom.map(t=>`
    <nav class="ck-footer__kolom">
      ${t.map(n=>`<a href="${a[n.kunci]??"#"}">${m(n.label)}</a>`).join("")}
    </nav>`).join("")}
    <div>
      <div class="ck-footer__sosial">
        ${e.sosial.map(t=>a[t.kunci]?`<a href="${a[t.kunci]}" aria-label="${m(t.label)}" rel="noopener">${et(t.ikon)}</a>`:`<button type="button" disabled aria-label="${m(t.label)} \u2014 segera hadir" title="Segera hadir">${et(t.ikon)}</button>`).join("")}
      </div>
      <div class="ck-footer__hak">${m(e.hakCipta)}</div>
    </div>
  </div>
</footer>`}function hi({nama:a,slides:e,gelap:t=!1,berpanah:n=!1}){let i=e.split("|").filter(Boolean),r=i.length>1;return`
<div class="${["ck-korsel",t?"ck-korsel--gelap":"",r&&n?"ck-korsel--berpanah":""].filter(Boolean).join(" ")}" data-korsel="${a}">
  ${r&&n?ki("kiri"):""}
  <div class="ck-korsel__bingkai">
    <div class="ck-korsel__rel" data-korsel-rel>
      ${i.map(s=>`<div class="ck-korsel__slide">${s}</div>`).join("")}
    </div>
  </div>
  ${r&&n?ki("kanan"):""}
  ${r?Ss(i.length):""}
</div>`}function Ss(a){return`
<div class="ck-korsel__titik" role="tablist">
  ${Array.from({length:a},(e,t)=>`
  <button type="button" role="tab" data-korsel-titik="${t}"
          aria-label="Slide ${t+1}" aria-current="${t===0}"></button>`).join("")}
</div>`}function ki(a){return`
<button type="button" class="ck-korsel__panah ck-korsel__panah--${a}"
        data-korsel-panah="${a}" aria-label="${a==="kiri"?"Sebelumnya":"Berikutnya"}">
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="${a==="kiri"?"M10 3 L4 8 L10 13":"M6 3 L12 8 L6 13"}" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
</button>`}function As(){return`
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z"/>
</svg>`}function js(){let a="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z";return`
<div class="ck-testimoni__latar" aria-hidden="true">
  <svg viewBox="0 0 24 24" style="right:-6%;top:6%;width:min(34vw,420px)"><path d="${a}"/></svg>
  <svg viewBox="0 0 24 24" style="left:-8%;bottom:-6%;width:min(26vw,320px)"><path d="${a}"/></svg>
</div>`}function et(a){return`
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${{facebook:"M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H16.7V3.6A21 21 0 0 0 14.3 3.5c-2.4 0-4 1.45-4 4.1v2.3H7.6V13h2.7v8z",instagram:"M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23C21.8 8.4 21.8 8.8 21.8 12s0 3.6-.07 4.85c-.05 1.17-.25 1.8-.42 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.25.07-1.65.07-4.85.07s-3.6 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.4 2.2 8.8 2.2 12 2.2m0 2.15c-3.14 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.6-.07 4.78s.01 3.54.07 4.78c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.6.07-4.78s-.01-3.54-.07-4.78c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.6-.07-4.74-.07m0 3.65a5.99 5.99 0 1 1 0 11.98 5.99 5.99 0 0 1 0-11.98m0 2.15a3.84 3.84 0 1 0 0 7.68 3.84 3.84 0 0 0 0-7.68m6.24-3.87a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8",whatsapp:"M12.04 2.2a9.7 9.7 0 0 0-8.3 14.7L2.2 22l5.25-1.37A9.7 9.7 0 1 0 12.04 2.2m0 1.77a7.93 7.93 0 1 1-4.03 14.76l-.29-.17-3.1.81.83-3.03-.19-.3A7.93 7.93 0 0 1 12.04 3.97m-3.6 4.1c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.76 2.8 4.32 3.8 2.13.84 2.56.67 3.02.63.46-.04 1.5-.61 1.71-1.2.21-.6.21-1.1.15-1.2-.06-.11-.23-.17-.48-.29-.25-.13-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.12-.17.25-.65.82-.8.99-.14.17-.29.19-.54.06-.25-.12-1.07-.39-2.04-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.38.11-.5.11-.11.25-.29.38-.44.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.36-.77-1.86-.2-.49-.4-.42-.55-.43z"}[a]??""}"/></svg>`}function de(a){return m(a).replace(/\*([^*]+)\*/g,(e,t)=>`<span class="ck-emas">${t}</span>`)}function Ls(a){return m(a).replace(/\*([^*]+)\*/g,(e,t)=>`<b>${t}</b>`)}function m(a){return String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function vi(a){let e=Array.from(a.querySelectorAll("[data-korsel]")).map(Ms).filter(Boolean);return()=>e.splice(0).forEach(t=>t())}function Ms(a){let e=a.querySelector("[data-korsel-rel]"),t=e?Array.from(e.children):[];if(!e||t.length<2)return null;let n=Array.from(a.querySelectorAll("[data-korsel-titik]")),i=Array.from(a.querySelectorAll("[data-korsel-panah]")),r=0,o=p=>{r=(p+t.length)%t.length,e.style.transform=`translateX(-${r*100}%)`,n.forEach((u,b)=>u.setAttribute("aria-current",String(b===r))),t.forEach((u,b)=>u.setAttribute("aria-hidden",String(b!==r)))},s=[];n.forEach((p,u)=>{let b=()=>o(u);p.addEventListener("click",b),s.push(()=>p.removeEventListener("click",b))}),i.forEach(p=>{let u=p.dataset.korselPanah==="kiri"?-1:1,b=()=>o(r+u);p.addEventListener("click",b),s.push(()=>p.removeEventListener("click",b))});let l=p=>{if(p.key==="ArrowLeft")o(r-1);else if(p.key==="ArrowRight")o(r+1);else return;p.preventDefault()};return a.addEventListener("keydown",l),s.push(()=>a.removeEventListener("keydown",l)),s.push(Es(a,{maju:()=>o(r+1),mundur:()=>o(r-1),posisi:()=>r,rel:e,jumlah:t.length})),o(0),()=>s.splice(0).forEach(p=>p())}function Es(a,{maju:e,mundur:t,posisi:n,rel:i,jumlah:r}){let o=0,s=0,l=!1,p=null,u=g=>{g.isPrimary&&(l=!0,p=null,o=g.clientX,s=g.clientY)},b=g=>{if(!l)return;let k=g.clientX-o,f=g.clientY-s;if(p===null){if(Math.abs(k)<5&&Math.abs(f)<5)return;p=Math.abs(k)>Math.abs(f),p&&(a.setPointerCapture?.(g.pointerId),i.style.transition="none")}if(!p)return;let v=n()===0&&k>0||n()===r-1&&k<0?k*.32:k;i.style.transform=`translateX(calc(-${n()*100}% + ${v}px))`},c=g=>{if(!l||(l=!1,i.style.transition="",!p))return;a.releasePointerCapture?.(g.pointerId);let k=g.clientX-o;k<=-48?e():k>=48?t():i.style.transform=`translateX(-${n()*100}%)`};return a.addEventListener("pointerdown",u),a.addEventListener("pointermove",b),a.addEventListener("pointerup",c),a.addEventListener("pointercancel",c),()=>{a.removeEventListener("pointerdown",u),a.removeEventListener("pointermove",b),a.removeEventListener("pointerup",c),a.removeEventListener("pointercancel",c)}}var nt=34*Math.PI/180,pe=28,Ha=-1,Cs=3,Ps=46,Ia={dasar:Da("#c5dfe6"),emas:Da("#d2ae6c"),langit:Da("#ffffff"),tanah:Da("#7b9ea8"),cahaya:Da("#fff6e6")},Bs=`#version 300 es
in vec3 aPosisi;
in vec3 aNormal;
in vec2 aGrid;
in float aTinggi;
uniform mat4 uProyeksi;
uniform vec3 uPosisiGrup;
uniform float uSkala;
out vec3 vNormal;
out vec3 vDunia;
out float vTinggi;
out float vJarak;

mat3 putarX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 putarY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 putarZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

void main() {
  float h = aTinggi;
  mat3 putar = putarX(h * 0.25) * putarY(h * 0.18) * putarZ(h * 0.39);
  mat3 grup = putarX(${Ha.toFixed(1)});
  vec3 dunia = grup * (uSkala * (vec3(aGrid, h) + putar * aPosisi)) + uPosisiGrup;
  vec3 pandang = dunia - vec3(0.0, 0.0, ${pe.toFixed(1)});
  vNormal = grup * (putar * aNormal);
  vDunia = dunia;
  vTinggi = h;
  vJarak = length(pandang);
  gl_Position = uProyeksi * vec4(pandang, 1.0);
}`,Ns=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vDunia;
in float vTinggi;
in float vJarak;
uniform vec3 uWarnaDasar;
uniform vec3 uWarnaEmas;
uniform vec3 uLangit;
uniform vec3 uTanah;
uniform vec3 uCahaya;
uniform vec3 uLampuDunia;
uniform float uSkala;
out vec4 warna;

// Cahaya utama dari kiri atas depan: normalize(-6, 10, 12).
const vec3 ARAH = vec3(-0.3586, 0.5976, 0.7171);

void main() {
  vec3 n = normalize(vNormal);
  // Peralihan biru ke emas dibuat pendek: campuran setengah-setengahnya
  // abu-abu kusam.
  float emas = smoothstep(0.22, 0.62, vTinggi);
  vec3 dasar = mix(uWarnaDasar, uWarnaEmas, emas);
  // Ubin emas diterangi lampu emasnya sendiri, jadi sisi bawahnya hangat,
  // bukan teal kehijauan.
  vec3 hemi = mix(mix(uTanah, uWarnaEmas * 0.8, emas), uLangit, n.y * 0.5 + 0.5);
  float dif = max(dot(n, ARAH), 0.0);
  vec3 v = normalize(vec3(0.0, 0.0, ${pe.toFixed(1)}) - vDunia);
  float kilap = pow(max(dot(n, normalize(ARAH + v)), 0.0), 48.0) * 0.28;
  vec3 keLampu = uLampuDunia - vDunia;
  float jarakLampu = length(keLampu);
  float redup = pow(clamp(1.0 - jarakLampu / (16.0 * uSkala), 0.0, 1.0), 2.0);
  float difLampu = max(dot(n, keLampu / jarakLampu), 0.0) * redup;
  vec3 c = dasar * (hemi * 0.6 + uCahaya * dif * 0.45) + uWarnaEmas * difLampu * 0.9 + kilap;
  float a = 1.0 - clamp((vJarak - 22.0) / 30.0, 0.0, 1.0);
  warna = vec4(min(c, vec3(1.0)) * a, a);
}`;function _i(a){let e=a.querySelector(".ck-hero");if(!e)return()=>{};let t=document.createElement("canvas");t.className="ck-hero__kanvas",t.setAttribute("aria-hidden","true");let n=null;try{n=t.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!0,powerPreference:"low-power"})}catch{n=null}let i=n?Ts(n):null;if(!i)return xi(n),()=>{};e.prepend(t);let r=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,o=[],s=(A,j,U,I)=>{A.addEventListener(j,U,I),o.push(()=>A.removeEventListener(j,U,I))},l={waktu:0,lampu:{x:6,y:0},riak:[],posisiGrup:[0,0,0],aspek:1,skala:1},p={lebar:1,tinggi:1},u=null,b=1.2,c=0,g=0,k=!1,f=!0,y=!1,v=!1,h=[],S=0,C=()=>p.lebar>1024,R=(A,j)=>{let U=Math.tan(nt/2),I=[A*U*l.aspek,j*U,-1],da=Math.cos(Ha),aa=Math.sin(Ha),pa=l.posisiGrup,G=I[1]*-aa+I[2]*da;if(Math.abs(G)<1e-6)return null;let P=(pa[1]*-aa+(pa[2]-pe)*da)/G;if(P<=0)return null;let fa=[I[0]*P-pa[0],I[1]*P-pa[1],pe+I[2]*P-pa[2]];return{x:fa[0]/l.skala,y:(da*fa[1]+aa*fa[2])/l.skala}},Q=A=>{let j=t.getBoundingClientRect();return R((A.clientX-j.left)/j.width*2-1,1-(A.clientY-j.top)/j.height*2)},q=A=>C()?R(.42+Math.sin(A*.27)*.42,-.05+Math.cos(A*.21)*.45):R(Math.sin(A*.27)*.7,-.2+Math.cos(A*.21)*.45),F=A=>{A&&(l.riak.push({x:A.x,y:A.y,t0:l.waktu}),l.riak.length>5&&l.riak.shift())},Z=()=>F(C()?R(.1+Math.random()*.8,-.6+Math.random()):R(-.8+Math.random()*1.6,-.6+Math.random()*.9)),Y=()=>i.gambar(l),sa=()=>{let A=Math.min(window.devicePixelRatio||1,1.5);p={lebar:Math.max(1,e.clientWidth),tinggi:Math.max(1,e.clientHeight)},l.aspek=p.lebar/p.tinggi,l.posisiGrup=C()?[8,1,0]:[0,3,0],l.skala=Math.min(1,Math.max(.55,l.aspek/1.6)),t.width=Math.round(p.lebar*A),t.height=Math.round(p.tinggi*A);let j=Ps*Math.tan(nt/2)*l.aspek+Math.abs(l.posisiGrup[0])+2;i.aturGrid(Math.min(64,2*Math.ceil(j/(2.05*l.skala)))),i.ukuran(t.width,t.height),k||Y()},L=A=>{if(g=0,!k)return;let j=c?A-c:0,U=Math.min(j/1e3,.05);c=A,l.waktu+=U,S||(S=A);let I=document.visibilityState==="visible"&&document.hasFocus();if(h&&I&&A-S>800&&j>0&&j<250&&(h.push(j),h.length===24)){let aa=h.sort((pa,G)=>pa-G)[12];if(h=null,aa>50){v=!0,t.dataset.diam="lambat",xa();return}}l.riak=l.riak.filter(aa=>l.waktu-aa.t0<12),l.waktu>b&&(Z(),b=l.waktu+5.5);let da=u??q(l.waktu);if(da){let aa=1-Math.exp(-U*5);l.lampu.x+=(da.x-l.lampu.x)*aa,l.lampu.y+=(da.y-l.lampu.y)*aa}Y(),g=requestAnimationFrame(L)},ia=()=>{k||r||v||!f||y||(k=!0,c=0,g=requestAnimationFrame(L))},xa=()=>{k=!1,cancelAnimationFrame(g),g=0},Ma=()=>{if(ra=null,y)return;sa();let A=q(0);if(A&&(l.lampu={...A}),Y(),t.classList.add("ck-hero__kanvas--siap"),typeof ResizeObserver=="function"){let j=new ResizeObserver(()=>sa());j.observe(e),o.push(()=>j.disconnect())}if(!r){if(typeof IntersectionObserver=="function"){let j=new IntersectionObserver(([U])=>{f=U.isIntersecting,f?ia():xa()});j.observe(e),o.push(()=>j.disconnect())}s(e,"pointermove",j=>{j.pointerType!=="touch"&&(u=Q(j))}),s(e,"pointerleave",()=>{u=null}),s(e,"pointerdown",j=>{j.target.closest?.("a, button")||F(Q(j))}),ia()}};s(t,"webglcontextlost",()=>{y=!0,xa(),t.remove()});let ra=typeof window.requestIdleCallback=="function"?{idle:window.requestIdleCallback(Ma,{timeout:1200})}:{waktu:setTimeout(Ma,300)};return()=>{y=!0,xa(),ra?.idle?window.cancelIdleCallback(ra.idle):ra&&clearTimeout(ra.waktu),o.splice(0).forEach(A=>A()),i.buang(),xi(n),t.remove()}}function Ts(a){let e=Is(a,Bs,Ns);if(!e)return null;let t=Object.fromEntries(["uProyeksi","uPosisiGrup","uSkala","uWarnaDasar","uWarnaEmas","uLangit","uTanah","uCahaya","uLampuDunia"].map(y=>[y,a.getUniformLocation(e,y)])),n=y=>a.getAttribLocation(e,y),i=a.createVertexArray();a.bindVertexArray(i);let r=Rs(),o=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,o),a.bufferData(a.ARRAY_BUFFER,r,a.STATIC_DRAW),a.enableVertexAttribArray(n("aPosisi")),a.vertexAttribPointer(n("aPosisi"),3,a.FLOAT,!1,24,0),a.enableVertexAttribArray(n("aNormal")),a.vertexAttribPointer(n("aNormal"),3,a.FLOAT,!1,24,12);let s=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,s),a.enableVertexAttribArray(n("aGrid")),a.vertexAttribPointer(n("aGrid"),2,a.FLOAT,!1,0,0),a.vertexAttribDivisor(n("aGrid"),1);let l=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,l),a.enableVertexAttribArray(n("aTinggi")),a.vertexAttribPointer(n("aTinggi"),1,a.FLOAT,!1,0,0),a.vertexAttribDivisor(n("aTinggi"),1),a.bindVertexArray(null),a.useProgram(e),a.uniform3fv(t.uWarnaDasar,Ia.dasar),a.uniform3fv(t.uWarnaEmas,Ia.emas),a.uniform3fv(t.uLangit,Ia.langit),a.uniform3fv(t.uTanah,Ia.tanah),a.uniform3fv(t.uCahaya,Ia.cahaya),a.enable(a.DEPTH_TEST),a.clearColor(0,0,0,0);let p=r.length/6,u=Math.cos(Ha),b=Math.sin(Ha),c=0,g=0,k=new Float32Array(0),f=new Float32Array(0);return{aturGrid(y){if(y!==c){c=y,g=c*24,k=new Float32Array(g*2),f=new Float32Array(g);for(let v=0,h=0;v<24;v++)for(let S=0;S<c;S++,h++)k[h*2]=(S-c/2)*2.05,k[h*2+1]=(v-24/2)*2.05;a.bindBuffer(a.ARRAY_BUFFER,s),a.bufferData(a.ARRAY_BUFFER,k,a.STATIC_DRAW),a.bindBuffer(a.ARRAY_BUFFER,l),a.bufferData(a.ARRAY_BUFFER,f.byteLength,a.DYNAMIC_DRAW)}},ukuran(y,v){a.viewport(0,0,y,v)},gambar({waktu:y,lampu:v,riak:h,posisiGrup:S,aspek:C,skala:R}){let[Q,q,F]=S;zs(k,f,y,v,h),a.bindBuffer(a.ARRAY_BUFFER,l),a.bufferSubData(a.ARRAY_BUFFER,0,f),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.useProgram(e),a.bindVertexArray(i),a.uniformMatrix4fv(t.uProyeksi,!1,Ds(nt,C,.1,120)),a.uniform3f(t.uPosisiGrup,Q,q,F),a.uniform1f(t.uSkala,R);let Z=v.x*R,Y=v.y*R,sa=Cs*R;a.uniform3f(t.uLampuDunia,Z+Q,u*Y-b*sa+q,b*Y+u*sa+F),a.drawArraysInstanced(a.TRIANGLES,0,p,g),a.bindVertexArray(null)},buang(){a.deleteBuffer(o),a.deleteBuffer(s),a.deleteBuffer(l),a.deleteVertexArray(i),a.deleteProgram(e)}}}function zs(a,e,t,n,i){let r=t*.62,o=t*.45,s=i.map(l=>t-l.t0);for(let l=0;l<e.length;l++){let p=a[l*2],u=a[l*2+1],b=.16*Math.sin(p*.3+r)*Math.cos(u*.26+o);for(let k=0;k<i.length;k++){let f=Math.hypot(p-i[k].x,u-i[k].y)-s[k]*8.5;f>-7&&f<7&&(b+=1.1*Math.exp(-f*f/4)*Math.exp(-s[k]*.5))}let c=p-n.x,g=u-n.y;e[l]=b+.5*Math.exp(-(c*c+g*g)/9)}}function Rs(){let e=.92*Math.cos(Math.PI/4)/Math.cos(Math.PI/8),t=-.16,n=.1,i=.17,r=.07,o=Array.from({length:16},(u,b)=>{let c=b/16*Math.PI*2,g=b%2?e:.92;return[Math.cos(c)*g,Math.sin(c)*g]}),s=o.map((u,b)=>{let c=yi(o[(b+15)%16],u),g=yi(u,o[(b+1)%16]),k=1+c[0]*g[0]+c[1]*g[1];return[u[0]-r*(c[0]+g[0])/k,u[1]-r*(c[1]+g[1])/k]}),l=[],p=(u,b,c)=>{let g=[b[0]-u[0],b[1]-u[1],b[2]-u[2]],k=[c[0]-u[0],c[1]-u[1],c[2]-u[2]],f=[g[1]*k[2]-g[2]*k[1],g[2]*k[0]-g[0]*k[2],g[0]*k[1]-g[1]*k[0]],y=Math.hypot(...f)||1;f=f.map(h=>h/y);let v=[0,1,2].map(h=>(u[h]+b[h]+c[h])/3);f[0]*v[0]+f[1]*v[1]+f[2]*v[2]<0&&(f=f.map(h=>-h)),l.push(...u,...f,...b,...f,...c,...f)};for(let u=0;u<16;u++){let b=(u+1)%16,[c,g]=o[u],[k,f]=o[b],[y,v]=s[u],[h,S]=s[b];p([c,g,t],[k,f,t],[k,f,n]),p([c,g,t],[k,f,n],[c,g,n]),p([c,g,n],[k,f,n],[h,S,i]),p([c,g,n],[h,S,i],[y,v,i]),p([0,0,i],[y,v,i],[h,S,i])}return new Float32Array(l)}function yi(a,e){let t=e[0]-a[0],n=e[1]-a[1],i=Math.hypot(t,n);return[n/i,-t/i]}function Is(a,e,t){let n=(s,l)=>{let p=a.createShader(s);return a.shaderSource(p,l),a.compileShader(p),a.getShaderParameter(p,a.COMPILE_STATUS)?p:(a.deleteShader(p),null)},i=n(a.VERTEX_SHADER,e),r=n(a.FRAGMENT_SHADER,t);if(!i||!r)return null;let o=a.createProgram();return a.attachShader(o,i),a.attachShader(o,r),a.linkProgram(o),a.deleteShader(i),a.deleteShader(r),a.getProgramParameter(o,a.LINK_STATUS)?o:(a.deleteProgram(o),null)}function Ds(a,e,t,n){let i=1/Math.tan(a/2),r=1/(t-n);return new Float32Array([i/e,0,0,0,0,i,0,0,0,0,(n+t)*r,-1,0,0,2*n*t*r,0])}function xi(a){a?.getExtension("WEBGL_lose_context")?.loseContext()}function Da(a){let e=Number.parseInt(a.slice(1),16);return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]}function wi(a){let e=[Hs(a),Fs(a),_i(a),Os(a),Us(a),vi(a),Gs(a)];return()=>e.splice(0).forEach(t=>t?.())}function Hs(a){let e=Array.from(a.querySelectorAll("[data-reveal]"));if(!e.length)return()=>{};if(typeof IntersectionObserver!="function")return e.forEach(n=>n.classList.add("ck-tampil")),()=>{};let t=new IntersectionObserver(n=>{n.forEach(i=>{i.isIntersecting&&(i.target.style.transitionDelay=`${Math.min(Ks(i.target),4)*70}ms`,i.target.classList.add("ck-tampil"),t.unobserve(i.target))})},{threshold:.12,rootMargin:"0px 0px -8% 0px"});return e.forEach(n=>t.observe(n)),()=>t.disconnect()}function Fs(a){let e=a.querySelector("[data-hero-gambar]");if(!e)return()=>{};let t=!0,n=()=>{t&&e.classList.add("ck-hero__gambar--siap")},i=Array.from(e.querySelectorAll("img"));Promise.all(i.map(s=>s.decode?.().catch(()=>{}))).then(n);let r=setTimeout(n,5e3),o=null;return typeof IntersectionObserver=="function"&&(o=new IntersectionObserver(([s])=>{e.classList.toggle("ck-hero__gambar--diam",!s.isIntersecting)}),o.observe(e)),()=>{t=!1,clearTimeout(r),o?.disconnect()}}function Os(a){let e=a.querySelector("[data-menu]");if(!e)return()=>{};let t=[],n=(c,g,k,f)=>{c.addEventListener(g,k,f),t.push(()=>c.removeEventListener(g,k,f))},i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,r=typeof IntersectionObserver=="function",o=new Map(Array.from(e.querySelectorAll("[data-layar]"),c=>[c.dataset.layar,c])),s=Array.from(e.querySelectorAll("[data-menu-layar]")),l=e.querySelector("[data-layar].is-aktif"),p=e.querySelector("[data-menu-layar].is-aktif"),u=c=>{c!==p&&(p?.classList.remove("is-aktif"),c.classList.add("is-aktif"),p=c);let g=o.get(c.dataset.menuLayar);if(!g||g===l)return;let k=l;if(l=g,i||typeof g.animate!="function"){k?.classList.remove("is-aktif"),g.classList.add("is-aktif");return}if(o.forEach(f=>{f!==k&&f!==g&&f.classList.contains("is-aktif")&&(f.getAnimations().forEach(y=>y.cancel()),f.classList.remove("is-aktif"))}),g.getAnimations().forEach(f=>f.cancel()),g.classList.add("is-aktif"),g.animate([{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],{duration:450,delay:100,easing:"cubic-bezier(.2,.7,.2,1)",fill:"backwards"}),k){k.getAnimations().forEach(y=>y.cancel());let f=k.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-12px)"}],{duration:250,easing:"ease-in",fill:"forwards"});f.onfinish=()=>{k!==l&&k.classList.remove("is-aktif"),f.cancel()}}};if(s.forEach(c=>n(c,"pointerenter",()=>u(c))),r){let c=new IntersectionObserver(g=>{g.forEach(k=>{k.isIntersecting&&u(k.target)})},{rootMargin:"-55% 0px -35% 0px"});s.forEach(g=>c.observe(g)),t.push(()=>c.disconnect())}if(!r||i)s.forEach(c=>c.classList.add("ck-menu__item--masuk"));else{let c=new IntersectionObserver(g=>{let k=0;g.forEach(f=>{f.isIntersecting&&(f.target.style.setProperty("--ck-tunda",`${k++*80}ms`),f.target.classList.add("ck-menu__item--masuk"),c.unobserve(f.target))})},{threshold:.3});s.forEach(g=>c.observe(g)),t.push(()=>c.disconnect())}let b=e.querySelector("[data-menu-ponsel]");if(b&&!i&&window.matchMedia?.("(hover: hover)").matches){let c=0,g=0,k=0,f=v=>Math.max(-1,Math.min(1,v)),y=()=>{c=0;let v=b.getBoundingClientRect(),h=f((g-(v.left+v.width/2))/600),S=f((k-(v.top+v.height/2))/500);b.style.setProperty("--ck-ry",`${(-18+h*12).toFixed(2)}deg`),b.style.setProperty("--ck-rx",`${(7-S*7).toFixed(2)}deg`)};n(e,"pointermove",v=>{g=v.clientX,k=v.clientY,c||(c=requestAnimationFrame(y))}),n(e,"pointerleave",()=>{cancelAnimationFrame(c),c=0,b.style.removeProperty("--ck-ry"),b.style.removeProperty("--ck-rx")}),t.push(()=>cancelAnimationFrame(c))}if(r){let c=new IntersectionObserver(([g])=>{e.classList.toggle("ck-menu--diam",!g.isIntersecting)});c.observe(e),t.push(()=>c.disconnect())}return()=>t.splice(0).forEach(c=>c())}function Ks(a){return Array.from(a.parentElement?.children??[]).indexOf(a)}function Us(a){let e=a.querySelector("[data-nav]");if(!e)return()=>{};let t=!1,n=()=>{t=!1,e.classList.toggle("ck-nav--kecil",window.scrollY>40)},i=()=>{t||(t=!0,requestAnimationFrame(n))};return n(),window.addEventListener("scroll",i,{passive:!0}),()=>window.removeEventListener("scroll",i)}function Gs(a){let e=t=>{let i=t.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1);if(!i||i.startsWith("/"))return;let r=a.querySelector(`#${CSS.escape(i)}`);if(!r&&i==="top"){t.preventDefault(),window.scrollTo({top:0,behavior:"smooth"});return}r&&(t.preventDefault(),r.scrollIntoView({behavior:"smooth",block:"start"}))};return a.addEventListener("click",e),()=>a.removeEventListener("click",e)}var $i="carlynk_pratinjau_style",d="#carlynk_landing_root",Ws=`
${d}{
  /* Warna-warna aplikasi showroom. */
  --pv-biru:#1f7fb2;
  --pv-hijau:#16a37c;
  --pv-hijau-tua:#1d8a3f;
  --pv-biru-kartu:#3c64df;
  --pv-oranye:#ee5c3c;
  --pv-ungu:#7a4ed8;
  --pv-kuning:#f4b62f;
  --pv-merah:#e05050;
  --pv-peach:#fbf3ee;
  --pv-tinta:#1c1917;
  --pv-abu:#6b6b6b;
  --pv-garis:#ece5df;
  --pv-bayang:0 24px 60px -28px rgba(0,73,80,.38);
}

/* =======================================================================
   Pratinjau layar (.pv)
   ======================================================================= */
${d} .pv{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:var(--pv-tinta);text-align:left;line-height:1.35}
${d} .pv p{line-height:1.4}
${d} .pv h3,${d} .pv h4{color:var(--pv-tinta);letter-spacing:-.01em}

/* Bingkai jendela peramban */
${d} .pv-jendela{
  width:100%;max-width:560px;border-radius:16px;background:#fff;overflow:hidden;
  border:1px solid #dfe7ea;box-shadow:var(--pv-bayang);
}
${d} .pv-jendela__bar{display:flex;align-items:center;gap:10px;height:34px;padding:0 12px;background:#f1f4f5;border-bottom:1px solid #e3e9eb}
${d} .pv-jendela__titik{display:flex;gap:5px}
${d} .pv-jendela__titik i{width:9px;height:9px;border-radius:50%;background:#ff6159}
${d} .pv-jendela__titik i:nth-child(2){background:#ffbd2e}
${d} .pv-jendela__titik i:nth-child(3){background:#28c941}
${d} .pv-jendela__alamat{
  flex:1;display:flex;align-items:center;gap:6px;height:22px;padding:0 10px;border-radius:7px;background:#fff;
  font-size:10.5px;color:#5b6b6c;overflow:hidden;white-space:nowrap;
}
${d} .pv-jendela__alamat svg{width:10px;height:10px;flex:none;color:#1d8a3f}
${d} .pv-jendela__alamat b{flex:none;color:var(--pv-tinta);font-weight:700}
/* Alamat panjang di layar sempit: sisanya dipotong dengan "...", seperti peramban. */
${d} .pv-jendela__alamat span{min-width:0;overflow:hidden;text-overflow:ellipsis;margin-left:-6px}
${d} .pv-jendela__layar{position:relative;background:var(--pv-peach)}

/* Bingkai ponsel */
${d} .pv-ponsel{
  position:relative;width:250px;max-width:100%;aspect-ratio:9/18.6;border-radius:38px;padding:9px;
  background:#132527;box-shadow:var(--pv-bayang),inset 0 0 0 2px #2d4447;
}
${d} .pv-ponsel::before{
  content:"";position:absolute;z-index:3;top:16px;left:50%;transform:translateX(-50%);
  width:30%;height:16px;border-radius:999px;background:#132527;
}
${d} .pv-ponsel__layar{position:relative;height:100%;border-radius:30px;overflow:hidden;background:#f2f2f2}
${d} .pv-ponsel__isi{position:absolute;inset:0;overflow:hidden;padding-top:30px}
${d} .pv-ponsel--kecil{width:200px}
/* Isi layar ponsel digambar untuk layar selebar --pv-desain (ponsel 250 px;
   landing memakai 252 px) lalu diskalakan ke lebar layar sebenarnya. Ponsel
   yang lebih kecil (hero, --kecil, landing di jendela pendek) jadi tampak
   sama dengan ukuran penuhnya: tidak turun baris, harga tidak terpotong.
   tan(atan2(a, b)) = a / b sebagai angka; peramban tanpa fungsi itu memakai
   tata letak biasa di atas. */
@supports (scale:tan(atan2(1cqw,2px))){
  ${d} .pv-ponsel__layar{container-type:size}
  ${d} .pv-ponsel__isi{
    --pv-skala:tan(atan2(100cqw,var(--pv-desain,232px)));
    inset:0 auto auto 0;width:var(--pv-desain,232px);height:calc(100cqh / var(--pv-skala));
    transform:scale(var(--pv-skala));transform-origin:0 0;
  }
}

/* Kerangka aplikasi showroom (sidebar + isi) */
${d} .pv-app{display:grid;grid-template-columns:118px minmax(0,1fr);min-height:300px}
${d} .pv-app__samping{display:grid;align-content:start;gap:5px;padding:10px 8px;background:#fff;border-right:1px solid var(--pv-garis)}
${d} .pv-app__logo{display:flex;align-items:center;gap:6px;padding:2px 4px 8px;font-size:10px;font-weight:800}
${d} .pv-app__menu{display:flex;align-items:center;gap:6px;padding:6px 7px;border-radius:7px;font-size:9.5px;font-weight:600;color:#4a4744;white-space:nowrap}
${d} .pv-app__menu svg{width:12px;height:12px;flex:none;color:#8a8580}
${d} .pv-app__menu--aktif{background:#ffe5d9;color:#b4462a}
${d} .pv-app__menu--aktif svg{color:#b4462a}
${d} .pv-app__isi{display:grid;align-content:start;gap:9px;padding:12px}
${d} .pv-judul{font-size:15px;font-weight:800;line-height:1.15}
${d} .pv-sub{font-size:9.5px;color:var(--pv-abu)}
${d} .pv-kartu{background:#fff;border:1px solid var(--pv-garis);border-radius:12px;padding:10px}
${d} .pv-baris{display:flex;align-items:center;gap:8px;min-width:0}
${d} .pv-baris--antara{justify-content:space-between}
${d} .pv-kecil{font-size:9px;color:var(--pv-abu)}
${d} .pv-tebal{font-weight:800}
${d} .pv-harga{font-size:11px;font-weight:800;color:var(--pv-tinta);white-space:nowrap}

/* Kartu angka dasbor */
${d} .pv-angka{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
${d} .pv-angka > div{position:relative;overflow:hidden;display:grid;gap:3px;padding:9px;border-radius:11px;color:#fff;min-height:66px}
${d} .pv-angka > div::after{content:"";position:absolute;right:-18px;top:-18px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.16)}
${d} .pv-angka span{font-size:8.5px;font-weight:600;opacity:.95}
${d} .pv-angka b{font-size:14px;font-weight:800;line-height:1.1}
${d} .pv-angka small{font-size:7.5px;opacity:.85}

/* Donat */
${d} .pv-donat{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center}
${d} .pv-donat svg{width:96px;height:96px}
${d} .pv-donat-mini{display:block;width:64px;flex:none}
${d} .pv-donat-mini svg{width:64px;height:64px}
${d} .pv-legenda{display:grid;gap:6px}
${d} .pv-legenda div{display:grid;gap:3px}
${d} .pv-legenda span{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:9px;font-weight:600}
${d} .pv-legenda span i{width:8px;height:8px;border-radius:50%;flex:none}
${d} .pv-legenda u{display:block;height:4px;border-radius:4px;background:#eee;text-decoration:none;overflow:hidden}
${d} .pv-legenda u s{display:block;height:100%;text-decoration:none}

/* Label status */
${d} .pv-status{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:8.5px;font-weight:700;white-space:nowrap}
${d} .pv-status::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor}
${d} .pv-status--hijau{background:#e2f5ea;color:#13804a}
${d} .pv-status--biru{background:#e3eefc;color:#2659c4}
${d} .pv-status--kuning{background:#fdf2d9;color:#a0690a}
${d} .pv-status--merah{background:#fde6e6;color:#c03535}
${d} .pv-status--abu{background:#efefef;color:#5c5c5c}
${d} .pv-status--ungu{background:#efe8fc;color:#6a3fc8}

/* Tombol dan isian */
${d} .pv-tombol{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 9px;border-radius:999px;font-size:9px;font-weight:700;white-space:nowrap;border:1px solid var(--pv-garis);background:#fff;color:#2a4d5e}
${d} .pv-tombol--biru{background:var(--pv-biru);border-color:var(--pv-biru);color:#fff}
${d} .pv-tombol--hijau{background:var(--pv-hijau-tua);border-color:var(--pv-hijau-tua);color:#fff}
${d} .pv-tombol--wa{background:#25d366;border-color:#25d366;color:#fff}
${d} .pv-tombol--besar{width:100%;padding:9px;border-radius:10px;font-size:10.5px}
${d} .pv-tombol svg{width:10px;height:10px}
${d} .pv-isian{display:grid;gap:3px}
${d} .pv-isian label{font-size:8.5px;font-weight:700;color:#4a4a4a}
${d} .pv-isian div{padding:6px 8px;border-radius:8px;border:1px solid #e2dcd6;background:#fff;font-size:9.5px;color:var(--pv-tinta);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${d} .pv-kisi2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
${d} .pv-kisi3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
${d} .pv-cari{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:999px;border:1px solid #ddd6cf;background:#fff;font-size:9.5px;color:#8a8580}
${d} .pv-cari svg{width:10px;height:10px}
${d} .pv-chips{display:flex;gap:5px;overflow:hidden}
${d} .pv-chip{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;border:1px solid #e2dcd6;background:#fff;font-size:8.5px;font-weight:700;color:#3d3a36}
${d} .pv-chip--aktif{background:#e7f2fa;border-color:#9cc5e4;color:#1f5f8a}
${d} .pv-chip i{font-style:normal;padding:0 4px;border-radius:999px;background:#f3efe9;font-size:7.5px}

/* Daftar mobil (stok) */
${d} .pv-mobil-baris{display:grid;grid-template-columns:64px minmax(0,1fr);gap:9px;padding:8px 0;border-top:1px solid var(--pv-garis)}
${d} .pv-mobil-baris:first-child{border-top:0}
${d} .pv-mobil-baris h4{font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${d} .pv-mobil-baris .pv-aksi{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}

/* Gambar mobil ilustrasi */
${d} .pv-foto{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;aspect-ratio:4/3}
${d} .pv-foto svg{width:88%;height:auto}
${d} .pv-foto__lencana{position:absolute;left:6px;top:6px;z-index:1;padding:2px 6px;border-radius:6px;background:rgba(0,0,0,.55);color:#fff;font-size:7.5px;font-weight:700;line-height:1.3;white-space:nowrap}

/* Katalog publik (ponsel) */
${d} .pv-katalog__kepala{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 10px;color:#fff}
${d} .pv-katalog__merek{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800}
${d} .pv-katalog__merek i{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fff;font-style:normal;font-size:9px;font-weight:800}
${d} .pv-katalog__masuk{padding:4px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.7);font-size:8.5px;font-weight:700}
/* Bilah alamat peramban HP (katalog di alamat website sendiri) */
${d} .pv-alamat-hp{margin-top:-30px;padding:32px 12px 8px;background:#f1f4f5}
${d} .pv-alamat-hp span{display:flex;align-items:center;justify-content:center;gap:5px;padding:5px 10px;border-radius:999px;background:#fff;font-size:9.5px;color:#5b6b6c}
${d} .pv-alamat-hp svg{width:10px;height:10px;flex:none;color:#1d8a3f}
${d} .pv-alamat-hp b{color:var(--pv-tinta);font-weight:700}
${d} .pv-katalog__badan{display:grid;gap:8px;padding:10px}
${d} .pv-katalog__kisi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
${d} .pv-kartu-mobil{display:grid;gap:3px;padding-bottom:7px;border-radius:10px;background:#fff;overflow:hidden;box-shadow:0 4px 10px -6px rgba(0,0,0,.25)}
${d} .pv-kartu-mobil .pv-foto{border-radius:0}
${d} .pv-kartu-mobil > b{padding:0 7px;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${d} .pv-kartu-mobil > span{padding:0 7px;font-size:7.5px;color:var(--pv-abu)}
${d} .pv-kartu-mobil > strong{padding:0 7px;font-size:10px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${d} .pv-navbawah{
  position:absolute;left:10px;right:10px;bottom:10px;display:grid;grid-template-columns:repeat(5,1fr);
  padding:7px 4px;border-radius:999px;background:#fff;box-shadow:0 6px 18px -6px rgba(0,0,0,.3);
}
${d} .pv-navbawah span{display:grid;justify-items:center;gap:2px;font-size:7px;font-weight:600;color:#6b6b6b}
${d} .pv-navbawah span svg{width:13px;height:13px}
${d} .pv-navbawah span.aktif{color:#00545d}

/* Detail mobil (ponsel) */
${d} .pv-galeri{position:relative}
${d} .pv-galeri .pv-foto{border-radius:0;aspect-ratio:16/11}
${d} .pv-galeri__titik{position:absolute;left:0;right:0;bottom:7px;display:flex;justify-content:center;gap:4px}
${d} .pv-galeri__titik i{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.6)}
${d} .pv-galeri__titik i:first-child{width:14px;border-radius:5px;background:#fff}
${d} .pv-spes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
${d} .pv-spes div{display:grid;gap:1px;padding:6px;border-radius:8px;background:#f5f2ee;font-size:7.5px;color:var(--pv-abu)}
${d} .pv-spes b{font-size:9px;color:var(--pv-tinta)}
${d} .pv-inspeksi-ringkas{display:flex;align-items:center;gap:8px;padding:8px;border-radius:10px;background:#e8f6ef;color:#0f6a3f;font-size:9px;font-weight:700}
${d} .pv-inspeksi-ringkas svg{width:16px;height:16px;flex:none}

/* Checklist inspeksi */
${d} .pv-ceklis{display:grid;gap:5px}
${d} .pv-ceklis div{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;background:#fff;border:1px solid var(--pv-garis);font-size:9.5px}
${d} .pv-ceklis svg{width:13px;height:13px}
${d} .pv-progres{height:6px;border-radius:6px;background:#f1ebe5;overflow:hidden}
${d} .pv-progres i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#00707a,#16a37c)}

/* Tabel ringkas */
${d} .pv-tabel{display:grid;gap:0;border:1px solid var(--pv-garis);border-radius:10px;overflow:hidden;background:#fff}
${d} .pv-tabel > div{display:grid;align-items:center;gap:8px;padding:7px 9px;font-size:9px;border-top:1px solid var(--pv-garis)}
${d} .pv-tabel > div:first-child{border-top:0}
${d} .pv-tabel:not(.pv-tabel--polos) > div:first-child{background:#faf7f3;font-size:8px;font-weight:800;color:#6b625a;text-transform:uppercase;letter-spacing:.04em}

/* Chat WhatsApp */
${d} .pv-wa{display:grid;gap:8px;padding:10px;min-height:100%;background:#e9e1d6}
${d} .pv-wa__kepala{display:flex;align-items:center;gap:8px;margin:-10px -10px 4px;padding:30px 10px 10px;background:#075e54;color:#fff;font-size:10px;font-weight:700}
${d} .pv-wa__kepala i{width:24px;height:24px;border-radius:50%;background:#cfe9e3;display:grid;place-items:center;color:#075e54;font-style:normal;font-size:9px}
${d} .pv-gelembung{max-width:86%;padding:7px 9px;border-radius:10px;background:#fff;font-size:9.5px;line-height:1.45;box-shadow:0 1px 1px rgba(0,0,0,.1)}
${d} .pv-gelembung--kirim{justify-self:end;background:#dcf8c6}
${d} .pv-gelembung small{display:block;margin-top:3px;text-align:right;font-size:7px;color:#7d8a84}
${d} .pv-tautan-kartu{display:grid;gap:2px;margin-bottom:5px;padding:7px;border-radius:8px;background:rgba(0,0,0,.05);font-size:8.5px}
${d} .pv-tautan-kartu b{font-size:9.5px}

/* Notifikasi */
${d} .pv-notif{display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;padding:8px;border-radius:10px;background:#fff;border:1px solid var(--pv-garis)}
${d} .pv-notif i{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;color:#fff;font-style:normal}
${d} .pv-notif i svg{width:14px;height:14px}
${d} .pv-notif b{display:block;font-size:9.5px}
${d} .pv-notif span{font-size:8.5px;color:var(--pv-abu)}
${d} .pv-notif--baru{background:#f4faff;border-color:#cfe3f5}

/* Pembayaran (ponsel) */
${d} .pv-bayar{display:grid;gap:8px;padding:12px}
${d} .pv-unggah{display:grid;justify-items:center;gap:4px;padding:14px;border-radius:12px;border:1.5px dashed #b9c9cb;background:#f7fbfb;font-size:9px;color:#4d6264;text-align:center}
${d} .pv-unggah svg{width:20px;height:20px;color:#00707a}
${d} .pv-langkah{display:grid;gap:6px}
${d} .pv-langkah div{display:grid;grid-template-columns:16px minmax(0,1fr);gap:7px;align-items:start;font-size:9px}
${d} .pv-langkah i{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#e2e2e2;color:#fff;font-style:normal;font-size:8px;font-weight:800}
${d} .pv-langkah i.selesai{background:#16a37c}
${d} .pv-langkah i.sekarang{background:#f4b62f}

/* Checkout pembeli (ponsel), tiruan PublicMobileCheckout. --u = 1px layar
   asli selebar 405px, diskalakan ke lebar layar ponsel contoh (cqw dari
   .pv-cko), jadi semua ukuran di bawah sama dengan ukuran aslinya dan
   tampilannya tetap utuh di ponsel contoh sekecil apa pun. */
${d} .pv-cko{
  --u:calc(100cqw / 405);--pv-aksi:#00707a;
  container-type:inline-size;position:relative;height:100%;background:#f3f3f3;color:#1f1f1f;
}
${d} .pv-cko__kepala{display:flex;align-items:center;gap:calc(12 * var(--u));background:#fff;padding:calc(12 * var(--u)) calc(16 * var(--u))}
${d} .pv-cko__kembali{flex:none;width:calc(20 * var(--u));height:calc(20 * var(--u));margin:calc(8 * var(--u)) 0;color:var(--pv-aksi);stroke-width:2.6;transform:scaleX(-1)}
${d} .pv-cko__kepala b{font-size:calc(18 * var(--u));font-weight:600}
${d} .pv-cko__badan{display:grid;gap:calc(10 * var(--u));padding:calc(10 * var(--u))}
${d} .pv-cko__kartu{display:grid;background:#fff;border-radius:calc(14 * var(--u));padding:calc(4 * var(--u)) calc(14 * var(--u))}
${d} .pv-cko__showroom{display:flex;align-items:center;gap:calc(8 * var(--u));padding:calc(12 * var(--u)) 0 calc(8 * var(--u));font-size:calc(14 * var(--u))}
${d} .pv-cko__showroom svg{flex:none;width:calc(17 * var(--u));height:calc(17 * var(--u));color:var(--pv-aksi)}
${d} .pv-cko__mobil{display:grid;grid-template-columns:calc(84 * var(--u)) minmax(0,1fr);gap:calc(12 * var(--u));padding:calc(6 * var(--u)) 0 calc(14 * var(--u))}
${d} .pv-cko__mobil .pv-foto{width:calc(84 * var(--u));height:calc(84 * var(--u));aspect-ratio:auto;border-radius:calc(10 * var(--u));border:1px solid #ececec}
${d} .pv-cko__mobil > div{display:grid;align-content:start;gap:calc(4 * var(--u));min-width:0}
${d} .pv-cko__nama{font-size:calc(14 * var(--u));line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${d} .pv-cko__meta{font-size:calc(12 * var(--u));color:#8a8a8a}
${d} .pv-cko__harga{display:flex;flex-wrap:wrap;align-items:baseline;gap:calc(6 * var(--u));margin-top:calc(4 * var(--u))}
${d} .pv-cko__harga b{font-size:calc(15 * var(--u));font-weight:600;color:var(--pv-aksi)}
${d} .pv-cko__harga s{font-size:calc(12 * var(--u));color:#9a9a9a}
${d} .pv-cko__baris{display:grid;grid-template-columns:1fr auto;align-items:center;gap:calc(2 * var(--u)) calc(12 * var(--u));border-top:1px solid #f0f0f0;padding:calc(12 * var(--u)) 0;font-size:calc(14 * var(--u))}
${d} .pv-cko__baris b{font-weight:600}
${d} .pv-cko__baris small{grid-column:1/-1;margin-top:calc(2 * var(--u));font-size:calc(11 * var(--u));line-height:1.5;color:#8a8a8a}
${d} .pv-cko__baris--total b{font-size:calc(15 * var(--u))}
${d} .pv-cko__metode{display:grid;gap:calc(8 * var(--u));border-top:1px solid #f0f0f0;padding:calc(12 * var(--u)) 0 calc(14 * var(--u))}
${d} .pv-cko__metode > span{margin-bottom:calc(4 * var(--u));font-size:calc(14 * var(--u))}
${d} .pv-cko__opsi{position:relative;display:grid;gap:calc(4 * var(--u));overflow:hidden;border:1px solid #e6e6e6;border-radius:calc(10 * var(--u));padding:calc(12 * var(--u)) calc(14 * var(--u))}
${d} .pv-cko__opsi--pilih{border-color:var(--pv-aksi);background:color-mix(in srgb,var(--pv-aksi) 7%,#fff)}
${d} .pv-cko__opsi i{position:absolute;top:0;left:0;width:calc(26 * var(--u));height:calc(26 * var(--u));background:linear-gradient(135deg,var(--pv-aksi) 50%,transparent 50%)}
${d} .pv-cko__opsi i svg{position:absolute;top:calc(3 * var(--u));left:calc(3 * var(--u));width:calc(10 * var(--u));height:calc(10 * var(--u));color:#fff;stroke-width:3.4}
${d} .pv-cko__opsi b{display:flex;align-items:center;gap:calc(8 * var(--u));font-size:calc(14 * var(--u));font-weight:500}
${d} .pv-cko__opsi > span{font-size:calc(12 * var(--u));color:#6f6f6f}
${d} .pv-cko__bca{font-size:calc(12 * var(--u));font-style:italic;font-weight:900;letter-spacing:-.02em;color:#0a5aa6}
${d} .pv-cko__bar{
  position:absolute;left:calc(14 * var(--u));right:calc(14 * var(--u));bottom:calc(12 * var(--u));
  display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:calc(12 * var(--u));
  padding:calc(8 * var(--u)) calc(10 * var(--u)) calc(8 * var(--u)) calc(18 * var(--u));
  background:#fff;border:1px solid #cfcfcf;border-radius:999px;box-shadow:0 calc(6 * var(--u)) calc(24 * var(--u)) rgba(0,0,0,.08);
}
${d} .pv-cko__bar > span:first-child{display:grid;font-size:calc(11 * var(--u));line-height:1.2;color:#6f6f6f}
${d} .pv-cko__bar > span:first-child b{font-size:calc(15 * var(--u));font-weight:700;white-space:nowrap;color:var(--pv-aksi)}
${d} .pv-cko__tombol{display:grid;place-items:center;min-height:calc(40 * var(--u));padding:0 calc(8 * var(--u));border-radius:999px;font-size:calc(13 * var(--u));font-weight:700;white-space:nowrap;color:#fff;background:var(--pv-aksi)}

/* Profil showroom */
${d} .pv-sampul{height:62px;background:linear-gradient(120deg,#1f7fb2,#0d5f97)}
${d} .pv-profil{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:end;margin-top:-30px;padding:0 12px}
${d} .pv-logo{display:grid;place-items:center;width:58px;height:58px;border-radius:14px;border:3px solid #fff;font-weight:800;font-size:18px;color:#f6c443;background:#123f73;box-shadow:0 6px 16px -8px rgba(0,0,0,.4)}
${d} .pv-warna{display:flex;gap:5px}
${d} .pv-warna i{width:18px;height:18px;border-radius:6px;border:2px solid #fff;box-shadow:0 0 0 1px #ddd}
${d} .pv-warna i.pilih{box-shadow:0 0 0 2px var(--pv-tinta)}

/* Akun pembeli dan marketing (ponsel) */
${d} .pv-sapa{display:grid;gap:3px;padding:14px 12px;color:#fff;background:linear-gradient(135deg,#00545d,#00808a)}
${d} .pv-sapa b{font-size:13px}
${d} .pv-sapa span{font-size:9px;opacity:.85}
${d} .pv-lingkar{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;font-size:10px;font-weight:800;color:#fff;flex:none}
${d} .pv-google{display:flex;align-items:center;justify-content:center;gap:7px;padding:9px;border-radius:10px;border:1px solid #dcdcdc;background:#fff;font-size:10.5px;font-weight:700}
${d} .pv-google svg{width:14px;height:14px}
${d} .pv-kecil > svg,${d} .pv-baris > svg{width:12px;height:12px;flex:none;vertical-align:-2px}
${d} .pv-ikonkotak{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#e3f1f2;color:#00707a}
${d} .pv-ikonkotak svg{width:22px;height:22px}

@media (max-width:680px){
  ${d} .pv-app{grid-template-columns:1fr}
  ${d} .pv-app__samping{display:none}
  ${d} .pv-angka{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`;function Si(){let a=document.getElementById($i);if(a){document.head.append(a);return}let e=document.createElement("style");e.id=$i,e.textContent=Ws,document.head.append(e)}var Aa="carlynk-landing-active",Ai="carlynk_landing_style",ji="carlynk_landing_font",Li="carlynk_landing_font_preconnect",Vs="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap",Js=["https://fonts.googleapis.com","https://fonts.gstatic.com"],qs=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="74" height="74" viewBox="0 0 74 74"><g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.2"><rect x="24" y="24" width="26" height="26"/><rect x="24" y="24" width="26" height="26" transform="rotate(45 37 37)"/><circle cx="37" cy="37" r="7"/></g></svg>')}")`,Ys=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88"><g fill="none" stroke="#006069" stroke-opacity=".08" stroke-width="1"><rect x="28" y="28" width="32" height="32"/><rect x="28" y="28" width="32" height="32" transform="rotate(45 44 44)"/></g></svg>')}")`,Xs=`
#carlynk_landing_root{
  --ck-teal:#004950;
  --ck-teal-judul:#006069;
  --ck-teal-terang:#00707a;
  --ck-emas:#b09b77;
  --ck-emas-tombol:#bda67e;
  --ck-emas-band:#9a886a;
  --ck-langit-1:#f3fafc;
  --ck-langit-2:#eaf5f9;
  --ck-kartu:#fbfdfe;
  --ck-kartu-gelap:#002023;
  --ck-abu:#cccccc;
  --ck-tinta:#16211f;
  --ck-tinta-lembut:#4a5a58;
  --ck-garis:#d8e7ea;
  --ck-lajur:1160px;
  --ck-nav:104px;
  /* Tinggi navbar setelah digulir (ck-nav--kecil). Dipakai juga sebagai
     scroll-margin bagian tujuan tautan #fitur/#harga, supaya judulnya tidak
     tertutup navbar yang menempel di atas. */
  --ck-nav-kecil:74px;

  color:var(--ck-tinta);
  font-family:"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,sans-serif;
  -webkit-font-smoothing:antialiased;
  background:var(--ck-langit-1);
}
#carlynk_landing_root,#carlynk_landing_root *{box-sizing:border-box}
#carlynk_landing_root img{max-width:100%;display:block}
#carlynk_landing_root a{text-decoration:none;color:inherit}
#carlynk_landing_root ::selection{background:var(--ck-teal-judul);color:#fff}
html.${Aa}{scroll-behavior:smooth}
body.${Aa}{background:#f3fafc;overflow-x:clip}

#carlynk_landing_root .ck-lajur{max-width:var(--ck-lajur);margin:0 auto;padding:0 24px}
#carlynk_landing_root .ck-emas{color:var(--ck-emas)}

/* --- Tipografi -------------------------------------------------------
   Ukuran memakai clamp karena desainnya berproporsi A4: kalau judulnya
   diskalakan lurus terhadap lebar, di layar lebar jadi raksasa dan di HP
   jadi tidak terbaca. */
#carlynk_landing_root h1,#carlynk_landing_root h2,#carlynk_landing_root h3{
  margin:0;font-weight:800;letter-spacing:-.02em;line-height:1.14;color:var(--ck-teal-judul);
}
#carlynk_landing_root h1{font-size:clamp(32px,4.2vw,56px)}
#carlynk_landing_root h2{font-size:clamp(26px,3.6vw,44px)}
#carlynk_landing_root h3{font-size:clamp(19px,1.8vw,26px);font-weight:700;line-height:1.25}
#carlynk_landing_root p{margin:0;line-height:1.62}

/* --- Tombol ---------------------------------------------------------- */
#carlynk_landing_root .ck-tombol{
  display:inline-flex;align-items:center;justify-content:center;gap:10px;
  font-weight:700;font-size:15.5px;line-height:1;
  padding:16px 26px;border-radius:8px;border:1px solid transparent;
  transition:transform .14s ease,box-shadow .28s ease,background .22s ease,color .22s ease;
  cursor:pointer;white-space:nowrap;
}
#carlynk_landing_root .ck-tombol:active{transform:translateY(1px)}
#carlynk_landing_root .ck-tombol--emas{background:var(--ck-emas-tombol);color:#fff;box-shadow:0 10px 26px rgba(176,155,119,.34)}
#carlynk_landing_root .ck-tombol--emas:hover{background:#c9b28a;box-shadow:0 16px 36px rgba(176,155,119,.46)}
#carlynk_landing_root .ck-tombol--abu{background:var(--ck-abu);color:#5c5c5c}
#carlynk_landing_root .ck-tombol--abu:hover{background:#dcdcdc;color:#3f3f3f}
#carlynk_landing_root .ck-tombol--teal{background:var(--ck-teal);color:#fff;box-shadow:0 10px 26px rgba(0,73,80,.3)}
#carlynk_landing_root .ck-tombol--teal:hover{background:var(--ck-teal-terang);box-shadow:0 16px 36px rgba(0,73,80,.42)}

/* --- Navbar ----------------------------------------------------------
   Menyatu dengan hero. Di puncak halaman navbar transparan dan duduk di atas
   latar hero: margin bawahnya minus setinggi dirinya sendiri, dan hero
   menambah ruang atasnya sebanyak tinggi navbar awal. Tinggi dan margin
   memakai variabel yang sama, jadi saat navbar menyusut keduanya bergerak
   bersama dan isi halaman tidak ikut bergeser.

   Setelah digulir navbar memakai latar langit buram supaya logo dan
   tombolnya tetap terbaca di atas bagian teal yang gelap. */
#carlynk_landing_root .ck-nav{
  position:sticky;top:0;z-index:70;height:var(--ck-nav);margin-bottom:calc(-1 * var(--ck-nav));
  background:transparent;border-bottom:1px solid transparent;
  transition:height .28s ease,margin .28s ease,background-color .28s ease,border-color .28s ease,box-shadow .28s ease;
}
#carlynk_landing_root .ck-nav--kecil{
  background:rgba(243,250,252,.95);
  -webkit-backdrop-filter:saturate(1.4) blur(14px);backdrop-filter:saturate(1.4) blur(14px);
  border-bottom-color:rgba(216,231,234,.9);
  box-shadow:0 14px 32px -24px rgba(0,73,80,.5);
}
#carlynk_landing_root .ck-nav__isi{
  position:relative;height:100%;display:flex;align-items:center;justify-content:space-between;gap:24px;
}
#carlynk_landing_root .ck-nav__logo{height:clamp(30px,3.4vw,50px);width:auto}
#carlynk_landing_root .ck-nav__aksi{display:flex;align-items:center;gap:12px}
#carlynk_landing_root .ck-nav .ck-tombol{padding:13px 30px;font-size:15px}
/* Tautan teks di navbar (Fitur Lengkap / Beranda). Layar sempit tidak punya
   ruang untuknya; di sana tautan yang sama ada di footer. */
#carlynk_landing_root .ck-nav__tautan{
  font-weight:700;font-size:15px;color:var(--ck-teal-judul);padding:10px 12px;border-radius:8px;
  transition:background .2s ease,color .2s ease;
}
#carlynk_landing_root .ck-nav__tautan:hover{background:rgba(0,96,105,.08)}
#carlynk_landing_root .ck-nav--kecil{--ck-nav:var(--ck-nav-kecil)}
#carlynk_landing_root .ck-nav--kecil .ck-tombol{box-shadow:none}

/* --- Hero ------------------------------------------------------------ */
/* Latar bergradasi biru langit ke teal muda dengan cahaya emas di tepi
   kanan (terinspirasi hero mymasjeed.id). Di atasnya kanvas ubin bintang
   yang bergerak (latarHero.js), lalu kabut putih yang hanya membulat di
   sekitar judul, deskripsi, dan tombol, supaya teksnya tetap tenang dibaca.
   Tanpa WebGL kanvasnya tidak ada dan gradasinya saja yang terlihat. */
#carlynk_landing_root .ck-hero{
  position:relative;isolation:isolate;
  background:
    radial-gradient(40% 62% at 100% 40%,rgba(189,166,126,.45),rgba(189,166,126,0) 70%),
    linear-gradient(118deg,#e2f0f4 0%,#c8e2e9 52%,#acd2dc 100%);
  padding:calc(var(--ck-nav) + clamp(40px,5vw,72px)) 0 clamp(48px,6vw,88px);
}
#carlynk_landing_root .ck-hero__kanvas{
  position:absolute;inset:0;z-index:-2;display:block;width:100%;height:100%;pointer-events:none;
  opacity:0;transition:opacity 1.4s ease;
}
#carlynk_landing_root .ck-hero__kanvas--siap{opacity:1}
#carlynk_landing_root .ck-hero::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(44% 60% at 27% 56%,rgba(255,255,255,.96) 0%,rgba(255,255,255,.78) 40%,rgba(255,255,255,0) 76%);
}
#carlynk_landing_root .ck-hero__kisi{
  display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);
  gap:clamp(24px,4vw,56px);align-items:center;
}
#carlynk_landing_root .ck-hero__teks{display:grid;gap:22px;justify-items:start}
#carlynk_landing_root .ck-hero__deskripsi{font-size:clamp(15px,1.25vw,18px);color:var(--ck-tinta);max-width:30em}
#carlynk_landing_root .ck-hero__aksi{display:flex;flex-wrap:wrap;gap:14px}
/* Kilau emas di judul hero (seperti mymasjeed.id): gradasi emas selebar 250%
   digeser pelan, jadi pita terang menyapu "Manajemen Showroom Mobil" dari
   kiri ke kanan lalu diam beberapa detik. Pitanya berada di luar teks di
   awal dan akhir gerakan, jadi lompatan balik tiap putaran tidak terlihat.
   Tanpa dukungan background-clip:text atau dengan "kurangi gerakan",
   teksnya tetap emas polos (.ck-emas). */
@media (prefers-reduced-motion:no-preference){
  @supports ((-webkit-background-clip:text) or (background-clip:text)){
    #carlynk_landing_root .ck-hero h1 .ck-emas{
      background:linear-gradient(105deg,var(--ck-emas) 43%,#d3bb88 47%,#f3e0b2,#d3bb88 53%,var(--ck-emas) 57%) 100% 0/250% 100% no-repeat;
      -webkit-background-clip:text;background-clip:text;
      color:transparent;-webkit-text-fill-color:transparent;
      animation:ck-kilau-emas 5.5s ease-in-out 1.4s infinite;
    }
    #carlynk_landing_root .ck-hero h1 .ck-emas::selection{-webkit-text-fill-color:#fff}
  }
}
@keyframes ck-kilau-emas{35%,100%{background-position:0 0}}
/* Gambar hero: ponsel diam, mobil melayang. Wadahnya baru tampil setelah
   semua lapisan termuat (interactions.js) -- ponsel yang muncul duluan tanpa
   mobil memperlihatkan bekas tambalan di layarnya. Bayangan dipasang per
   lapisan, bukan pada wadah: filter pada wadah harus dihitung ulang setiap
   frame selama isinya bergerak. */
#carlynk_landing_root .ck-hero__gambar{
  position:relative;width:100%;opacity:0;transform:translateY(18px);
  transition:opacity .9s cubic-bezier(.22,.9,.28,1),transform .9s cubic-bezier(.22,.9,.28,1);
}
#carlynk_landing_root .ck-hero__gambar--siap{opacity:1;transform:none}
#carlynk_landing_root .ck-hero__ponsel{display:block;width:100%;height:auto;filter:drop-shadow(0 30px 60px rgba(0,73,80,.16))}
#carlynk_landing_root .ck-hero__mobil{
  position:absolute;left:var(--ck-kiri);top:var(--ck-atas);width:var(--ck-lebar);will-change:transform;
}
#carlynk_landing_root .ck-hero__mobil img{display:block;width:100%;height:auto;filter:drop-shadow(0 16px 20px rgba(0,73,80,.14))}
/* Kilap yang menyapu bodi mobil. Dibatasi bentuk mobilnya sendiri lewat
   mask, jadi tidak pernah keluar ke latar. */
#carlynk_landing_root .ck-hero__kilap{
  position:absolute;inset:0;overflow:hidden;pointer-events:none;
  -webkit-mask:var(--ck-masker) center/100% 100% no-repeat;mask:var(--ck-masker) center/100% 100% no-repeat;
}
#carlynk_landing_root .ck-hero__kilap::before{
  content:"";position:absolute;top:-10%;bottom:-10%;left:0;width:42%;transform:translateX(-110%);
  background:linear-gradient(100deg,rgba(255,255,255,0) 22%,rgba(255,255,255,.42) 50%,rgba(255,255,255,0) 78%);
}
/* Tiap mobil punya irama sendiri: naik-turun dan miring berjalan dengan
   lama yang berbeda, jadi gabungannya tidak terasa berulang. Geseran dalam
   persen ukuran mobilnya sendiri, jadi ikut mengecil di layar kecil. */
#carlynk_landing_root .ck-hero__mobil--suv{--ck-geser-x:-1.2%;--ck-geser-y:-6%;--ck-putar:-1deg;--ck-naik:6s;--ck-miring:7.4s;--ck-jeda:-.6s;--ck-jeda-kilap:1.4s}
#carlynk_landing_root .ck-hero__mobil--sedan{--ck-geser-x:1%;--ck-geser-y:-6%;--ck-putar:.9deg;--ck-naik:7s;--ck-miring:8.2s;--ck-jeda:-3.1s;--ck-jeda-kilap:4.4s}
#carlynk_landing_root .ck-hero__mobil--hatchback{--ck-geser-x:-1.4%;--ck-geser-y:-8%;--ck-putar:-1.2deg;--ck-naik:5.4s;--ck-miring:6.6s;--ck-jeda:-1.8s;--ck-jeda-kilap:7.4s}
#carlynk_landing_root .ck-hero__gambar--siap .ck-hero__mobil{
  animation:ck-mobil-naik var(--ck-naik) ease-in-out var(--ck-jeda) infinite,ck-mobil-miring var(--ck-miring) ease-in-out var(--ck-jeda) infinite;
}
#carlynk_landing_root .ck-hero__gambar--siap .ck-hero__kilap::before{
  animation:ck-mobil-kilap 9s cubic-bezier(.45,0,.25,1) var(--ck-jeda-kilap) infinite;
}
/* Hero di luar layar: geraknya dihentikan, tidak perlu menghabiskan baterai. */
#carlynk_landing_root .ck-hero__gambar--diam .ck-hero__mobil,
#carlynk_landing_root .ck-hero__gambar--diam .ck-hero__kilap::before{animation-play-state:paused}
@keyframes ck-mobil-naik{0%,100%{translate:0 0}50%{translate:var(--ck-geser-x) var(--ck-geser-y)}}
@keyframes ck-mobil-miring{0%,100%{rotate:0deg}50%{rotate:var(--ck-putar)}}
@keyframes ck-mobil-kilap{0%{transform:translateX(-110%)}13%,100%{transform:translateX(250%)}}

/* --- Bagian masalah --------------------------------------------------- */
#carlynk_landing_root .ck-masalah{
  position:relative;background:var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;
  padding:clamp(52px,6vw,86px) 0 clamp(44px,5vw,72px);color:#fff;
}
#carlynk_landing_root .ck-masalah h2{color:#fff;text-align:center;max-width:18em;margin:0 auto}
#carlynk_landing_root .ck-masalah__subjudul{
  text-align:center;margin-top:16px;font-weight:700;font-size:clamp(14px,1.2vw,17px);color:rgba(255,255,255,.9);
}
#carlynk_landing_root .ck-masalah__kartu{
  position:relative;overflow:hidden;border-radius:18px;background:var(--ck-kartu-gelap);
  min-height:250px;display:flex;align-items:flex-start;
}
#carlynk_landing_root .ck-masalah__kartu p{
  position:relative;z-index:2;padding:30px 30px 30px;max-width:62%;
  font-size:clamp(15.5px,1.6vw,19px);color:rgba(255,255,255,.92);
}
#carlynk_landing_root .ck-masalah__kartu p b{color:#fff;font-weight:700}
#carlynk_landing_root .ck-masalah__foto{
  position:absolute;right:0;bottom:0;height:100%;width:auto;max-width:none;
  object-fit:contain;object-position:bottom right;z-index:1;
}

/* Tujuan tautan di halaman yang sama. Gulirnya berhenti tepat di bawah
   navbar yang sudah menyusut, lalu padding atas bagian itu sendiri yang
   memberi jarak ke judulnya. */
#carlynk_landing_root .ck-menu,
#carlynk_landing_root .ck-harga{scroll-margin-top:var(--ck-nav-kecil)}

/* --- Menu & Fitur -------------------------------------------------------
   Latar terang bermotif samar, judul di tengah dengan garis emas, lalu dua
   lajur: ponsel 3D yang menempel selama daftar digulir (kiri) dan daftar
   fitur (kanan). Layar ponsel berganti mengikuti fitur yang disorot
   (interactions.js). overflow-x:clip, bukan hidden: hidden menjadikan bagian
   ini wadah gulir dan ponselnya berhenti menempel. */
#carlynk_landing_root .ck-menu{
  position:relative;isolation:isolate;overflow-x:hidden;overflow-x:clip;
  background:
    radial-gradient(60% 45% at 100% 0%,rgba(0,112,122,.08),transparent 70%),
    radial-gradient(50% 40% at 0% 100%,rgba(176,155,119,.12),transparent 70%),
    linear-gradient(180deg,#f4f9f9,#edf4f4);
  padding:clamp(56px,7vw,96px) 0;
}
#carlynk_landing_root .ck-menu::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:${Ys};
  -webkit-mask-image:radial-gradient(70% 60% at 50% 0%,#000 0%,transparent 75%);
  mask-image:radial-gradient(70% 60% at 50% 0%,#000 0%,transparent 75%);
}
#carlynk_landing_root .ck-menu h2{text-align:center}
#carlynk_landing_root .ck-menu__garis{display:block;width:56px;height:4px;border-radius:4px;margin:20px auto 0;background:linear-gradient(90deg,#9a886a,#dcc9a4,#9a886a)}
#carlynk_landing_root .ck-menu__kisi{
  display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(32px,6vw,96px);
  margin-top:clamp(40px,5vw,64px);
}

/* Panggung ponsel. Lebarnya ikut tinggi layar supaya ponsel yang menempel
   tetap muat di laptop berlayar pendek. */
#carlynk_landing_root .ck-menu__panggung{
  --ck-ponsel:clamp(210px,calc((100vh - var(--ck-nav-kecil) - 200px) * .48),270px);
  position:sticky;top:calc(var(--ck-nav-kecil) + 28px);align-self:start;
  display:grid;place-items:center;padding:8px 0;isolation:isolate;perspective:1500px;
}
/* Cahaya teal dan cincin emas di belakang ponsel. */
#carlynk_landing_root .ck-menu__panggung::before,
#carlynk_landing_root .ck-menu__panggung::after{
  content:"";position:absolute;z-index:-1;top:50%;left:50%;translate:-50% -52%;border-radius:50%;aspect-ratio:1;
}
#carlynk_landing_root .ck-menu__panggung::before{
  width:calc(var(--ck-ponsel) * 1.64);
  background:radial-gradient(circle,rgba(0,112,122,.2) 0%,rgba(0,112,122,.07) 40%,transparent 68%);
}
#carlynk_landing_root .ck-menu__panggung::after{
  width:calc(var(--ck-ponsel) * 1.4);border:1px solid rgba(176,155,119,.38);
  box-shadow:0 0 0 36px rgba(255,255,255,.35),0 0 0 37px rgba(176,155,119,.18);
}
#carlynk_landing_root .ck-menu__apung{transform-style:preserve-3d;animation:ck-menu-apung 7s ease-in-out infinite}
/* Ponsel miring ke kanan; kursor di atas bagian ini menggeser --ck-rx/--ck-ry
   (interactions.js). Tebal bingkainya dari tumpukan bayangan 1 px. */
#carlynk_landing_root .ck-menu__ponsel{
  --ck-rx:7deg;--ck-ry:-18deg;
  position:relative;width:var(--ck-ponsel);aspect-ratio:9/18.6;padding:9px;border-radius:calc(var(--ck-ponsel) * .17);
  transform:rotateX(var(--ck-rx)) rotateY(var(--ck-ry)) rotate(1.5deg);transform-style:preserve-3d;
  transition:transform .7s cubic-bezier(.2,.7,.2,1);
  background:linear-gradient(140deg,#9ea9aa,#4b595a 12%,#1d2a2b 34%,#121c1d 62%,#394647 88%,#7a8687);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.34),inset 0 0 0 3px #0b1415,inset 0 0 0 4px rgba(255,255,255,.06),
    1px 1px 0 #2a3536,2px 2px 0 #263132,3px 3px 0 #212b2c,4px 4px 0 #1c2526,5px 5px 0 #182021,6px 6px 0 #141b1c,
    28px 46px 70px -24px rgba(14,38,40,.55),8px 14px 24px -10px rgba(14,38,40,.35);
}
/* Pulau kamera. Ukurannya mengikuti lebar ponsel (angka untuk ponsel 270 px),
   sama seperti isi layarnya, supaya tidak menutupi judul di ponsel kecil. */
#carlynk_landing_root .ck-menu__ponsel::before{
  content:"";position:absolute;z-index:5;top:calc(var(--ck-ponsel) * .0704);left:50%;translate:-50% 0;width:31%;height:calc(var(--ck-ponsel) * .0889);
  border-radius:999px;background:#05090a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);
}
#carlynk_landing_root .ck-menu__ponsel::after{
  content:"";position:absolute;z-index:6;top:calc(var(--ck-ponsel) * .0963);left:calc(50% + 9%);width:calc(var(--ck-ponsel) * .0333);height:calc(var(--ck-ponsel) * .0333);border-radius:50%;
  background:radial-gradient(circle at 35% 35%,#3b5b8a,#0d1622 55%,#050a10);
}
#carlynk_landing_root .ck-menu__tombol{position:absolute;width:4px;border-radius:3px;background:linear-gradient(90deg,#2a3536,#7d898a,#2a3536)}
#carlynk_landing_root .ck-menu__tombol--aksi{left:-3px;top:17%;height:5%}
#carlynk_landing_root .ck-menu__tombol--vol1{left:-3px;top:25%;height:8.5%}
#carlynk_landing_root .ck-menu__tombol--vol2{left:-3px;top:35.5%;height:8.5%}
#carlynk_landing_root .ck-menu__tombol--daya{right:-4px;top:27%;height:12.5%}
#carlynk_landing_root .ck-menu__layar{position:relative;height:100%;border-radius:calc(var(--ck-ponsel) * .1407);overflow:hidden;background:#f2f2f2}
#carlynk_landing_root .ck-menu__lapis{position:absolute;inset:0;opacity:0;visibility:hidden}
#carlynk_landing_root .ck-menu__lapis.is-aktif{opacity:1;visibility:visible}
/* Pratinjau ponsel utuh dari halaman Produk: bingkainya dilepas, di sini
   cukup layarnya. */
#carlynk_landing_root .ck-menu__lapis > .pv-ponsel{
  position:absolute;inset:0;width:auto;max-width:none;aspect-ratio:auto;padding:0;border-radius:0;background:none;box-shadow:none;
}
#carlynk_landing_root .ck-menu__lapis > .pv-ponsel::before{display:none}
#carlynk_landing_root .ck-menu__lapis .pv-ponsel__layar{border-radius:0}
/* Isi layar digambar untuk layar selebar 252 px (ponsel 270 px) lalu
   diskalakan ke ponsel sebenarnya, yang mengecil di jendela pendek
   (--ck-ponsel ikut tinggi layar). Lihat .pv-ponsel__isi di previewStyles.js. */
#carlynk_landing_root .ck-menu__lapis{--pv-desain:252px}
/* Pantulan kaca di atas layar. */
#carlynk_landing_root .ck-menu__kilap{
  position:absolute;inset:9px;z-index:4;border-radius:calc(var(--ck-ponsel) * .1407);pointer-events:none;mix-blend-mode:screen;
  background:linear-gradient(118deg,rgba(255,255,255,.32),rgba(255,255,255,.08) 22%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 72%,rgba(255,255,255,.06));
}
#carlynk_landing_root .ck-menu__bayang{
  display:block;width:calc(var(--ck-ponsel) * .8);height:26px;margin-top:26px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(14,38,40,.3),transparent);filter:blur(6px);translate:14px 0;
}

/* Daftar fitur. Kartunya masuk dari kiri dan kanan bergantian saat
   tergulir ke layar; --ck-tunda diisi interactions.js supaya yang masuk
   bersamaan berurutan. */
#carlynk_landing_root .ck-menu__daftar{display:grid;gap:10px;margin:0;padding:0;list-style:none}
#carlynk_landing_root .ck-menu__item{
  --ck-geser-masuk:-80px;
  position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;gap:14px;min-height:68px;padding:13px 18px;
  background:#fff;border:1px solid #e1ebec;border-radius:18px;
  box-shadow:0 1px 2px rgba(22,33,31,.04),0 6px 18px -12px rgba(22,33,31,.18);
  opacity:0;transform:translateX(var(--ck-geser-masuk));
  transition:opacity .7s cubic-bezier(.2,.7,.2,1) var(--ck-tunda,0s),transform .7s cubic-bezier(.2,.7,.2,1) var(--ck-tunda,0s),border-color .3s;
}
#carlynk_landing_root .ck-menu__item:nth-child(even){--ck-geser-masuk:80px}
#carlynk_landing_root .ck-menu__item--masuk{opacity:1;transform:none}
/* Sapuan emas saat disorot. Emasnya lebih tua dari tombol supaya teks
   putih di atasnya tetap terbaca. */
#carlynk_landing_root .ck-menu__item::after{
  content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#76633f,#8a7550 55%,#94805a);
  transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.7,.2,1);
}
#carlynk_landing_root .ck-menu__ikon{
  flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;color:#fff;
  background:linear-gradient(145deg,var(--ck-teal-terang),var(--ck-teal));box-shadow:0 6px 14px -8px var(--ck-teal);
  transition:background .24s,color .24s,box-shadow .24s;
}
#carlynk_landing_root .ck-menu__ikon svg{width:21px;height:21px}
#carlynk_landing_root .ck-menu__teks{flex:1;min-width:0}
#carlynk_landing_root .ck-menu__teks b{display:block;font-size:15.5px;font-weight:700;color:var(--ck-tinta);transition:color .3s}
#carlynk_landing_root .ck-menu__teks small{display:block;margin-top:2px;font-size:13.5px;line-height:1.45;color:var(--ck-tinta-lembut);transition:color .3s}
#carlynk_landing_root .ck-menu__paket{
  flex:none;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;color:#6f5a36;background:#f6eedf;
  transition:color .24s,background .24s;
}
#carlynk_landing_root .ck-menu__panah{
  flex:none;width:18px;height:18px;fill:none;stroke:#9aa7a8;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;
  transition:transform .24s,stroke .24s;
}
@media (hover:hover){
  #carlynk_landing_root .ck-menu__item:hover::after{transform:scaleX(1)}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__teks b,
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__teks small{color:#fff}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__ikon{color:#76633f;background:#fff;box-shadow:0 6px 14px -8px rgba(60,40,10,.5)}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__paket{color:#5f4c2c;background:#fff}
  #carlynk_landing_root .ck-menu__item:hover .ck-menu__panah{stroke:#fff;transform:translateX(3px)}
}
/* Fitur yang layarnya sedang tampil di ponsel (hanya saat ponselnya ada).
   Ruang di bawah tombol memperpanjang lajurnya sedikit lagi, supaya
   ponselnya masih menempel saat fitur terakhir terpilih. */
@media (min-width:901px){
  #carlynk_landing_root .ck-menu__item.is-aktif{border-color:rgba(176,155,119,.75)}
  /* Lajur daftar sengaja lebih panjang dari daftarnya (dulu diisi tombol
     "Lihat Semua Fitur", ~50px + jaraknya): tanpa itu kisi ini berakhir
     lebih cepat dan ponsel yang menempel sudah terdorong naik ke bawah
     navbar saat fitur terakhir disorot. */
  #carlynk_landing_root .ck-menu__kanan{padding-bottom:calc(98px + clamp(28px,3vw,40px))}
}
/* Bagian ini di luar layar: ponselnya berhenti melayang. */
#carlynk_landing_root .ck-menu--diam .ck-menu__apung{animation-play-state:paused}
@keyframes ck-menu-apung{50%{transform:translateY(-10px)}}

/* --- Kenapa Carlynk ----------------------------------------------------
   Latar teal gelap bermotif bintang samar yang memudar ke bawah, judul di
   tengah dengan garis emas pendek, lalu enam kartu gelap dua lajur. */
#carlynk_landing_root .ck-kenapa{
  position:relative;overflow:hidden;isolation:isolate;color:#fff;
  background:linear-gradient(180deg,#22646a 0%,#174a4f 48%,#0e2e32 100%);
  padding:clamp(56px,7vw,96px) 0 clamp(64px,8vw,112px);
}
#carlynk_landing_root .ck-kenapa::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:${qs} center top/74px 74px repeat;
  -webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 45%,transparent 85%);
  mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 45%,transparent 85%);
}
#carlynk_landing_root .ck-kenapa h2{color:#fff;text-align:center}
#carlynk_landing_root .ck-kenapa__garis{
  display:block;width:48px;height:3px;border-radius:3px;margin:18px auto 0;
  background:linear-gradient(90deg,#b08c55,#e2c48e,#b08c55);
}
#carlynk_landing_root .ck-kenapa__kisi{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;
  max-width:900px;margin:clamp(36px,4.5vw,58px) auto 0;padding:0;
}
#carlynk_landing_root .ck-kenapa__kartu{
  position:relative;isolation:isolate;overflow:hidden;
  list-style:none;display:flex;gap:18px;align-items:flex-start;
  padding:26px 26px 28px;border-radius:16px;
  background:rgba(6,26,29,.42);border:1px solid rgba(255,255,255,.09);
  box-shadow:0 14px 34px rgba(0,0,0,.12);
  transition:border-color .3s,box-shadow .3s;
}
/* Kartu yang sudah tampil membawa transisi muncul [data-reveal]; transisi
   garis dan bayangan saat disorot ditambahkan di sini supaya tidak hilang. */
#carlynk_landing_root .ck-kenapa__kartu.ck-tampil{
  transition:opacity .8s cubic-bezier(.22,.9,.28,1),transform .8s cubic-bezier(.22,.9,.28,1),border-color .3s,box-shadow .3s;
}
/* Blok emas saat disorot: menyapu dari kiri, sama dengan kartu Menu &
   Fitur. Ujung kanannya sedikit lebih tua dari kartu Menu karena teks
   kecil di sini memanjang sampai sisi kanan; teks putih tetap terbaca. */
#carlynk_landing_root .ck-kenapa__kartu::after{
  content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#76633f,#7f6b48 55%,#8a7550);
  transform:scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.2,.7,.2,1);
}
#carlynk_landing_root .ck-kenapa__ikon{
  flex:none;display:grid;place-items:center;width:56px;height:56px;border-radius:14px;
  background:linear-gradient(150deg,rgba(255,255,255,.1),rgba(255,255,255,.02));
  border:1px solid rgba(214,188,138,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
  transition:background .3s,border-color .3s,box-shadow .3s;
}
#carlynk_landing_root .ck-kenapa__ikon svg{display:block;width:44px;height:44px}
#carlynk_landing_root .ck-kenapa__kartu h3{color:#fff;font-size:clamp(17px,1.45vw,20px);font-weight:800;line-height:1.25}
#carlynk_landing_root .ck-kenapa__kartu p{margin-top:7px;font-size:clamp(13.5px,1.05vw,15px);line-height:1.55;color:rgba(255,255,255,.74);transition:color .3s}
@media (hover:hover){
  #carlynk_landing_root .ck-kenapa__kartu:hover{border-color:rgba(226,196,142,.6);box-shadow:0 18px 40px rgba(0,0,0,.22)}
  #carlynk_landing_root .ck-kenapa__kartu:hover::after{transform:scaleX(1)}
  #carlynk_landing_root .ck-kenapa__kartu:hover p{color:#fff}
  /* Kotak ikon tetap gelap supaya ikon emas-teal tidak tenggelam di atas emas. */
  #carlynk_landing_root .ck-kenapa__kartu:hover .ck-kenapa__ikon{
    background:#123d41;border-color:rgba(255,255,255,.28);box-shadow:0 8px 18px -10px rgba(40,26,6,.6);
  }
}

/* --- Testimoni -------------------------------------------------------- */
#carlynk_landing_root .ck-testimoni{position:relative;overflow:hidden;background:var(--ck-langit-1);padding:clamp(48px,6vw,80px) 0}
#carlynk_landing_root .ck-testimoni h2{text-align:center}
#carlynk_landing_root .ck-testimoni__bintang{display:flex;justify-content:center;gap:6px;margin-top:14px}
#carlynk_landing_root .ck-testimoni__bintang svg{width:clamp(20px,2vw,28px);height:auto;fill:var(--ck-emas)}
#carlynk_landing_root .ck-testimoni__latar{position:absolute;inset:0;z-index:0;pointer-events:none}
#carlynk_landing_root .ck-testimoni__latar svg{position:absolute;fill:var(--ck-emas);opacity:.22}
#carlynk_landing_root .ck-testimoni__kartu{
  position:relative;background:var(--ck-kartu);border:1px solid rgba(176,155,119,.4);
  border-radius:14px;padding:70px 26px 28px;text-align:center;
  box-shadow:0 14px 34px rgba(0,73,80,.05);margin-top:56px;
}
#carlynk_landing_root .ck-testimoni__foto{
  position:absolute;top:-56px;left:50%;transform:translateX(-50%);
  width:112px;height:112px;border-radius:50%;object-fit:cover;
  border:5px solid #fff;box-shadow:0 10px 24px rgba(0,73,80,.16);
}
#carlynk_landing_root .ck-testimoni__kutipan{font-size:clamp(14.5px,1.15vw,17px);color:var(--ck-tinta)}
#carlynk_landing_root .ck-testimoni__nama{margin-top:14px;font-weight:700;color:var(--ck-tinta)}
#carlynk_landing_root .ck-testimoni__jabatan{color:var(--ck-tinta-lembut);font-size:15px}

/* --- Partner ---------------------------------------------------------- */
#carlynk_landing_root .ck-partner{
  background:var(--ck-latar,none) var(--ck-emas-band) center/cover no-repeat;
  padding:clamp(28px,3.4vw,44px) 0;text-align:center;
}
#carlynk_landing_root .ck-partner__label{
  color:#fff;font-weight:500;letter-spacing:.42em;text-transform:uppercase;
  font-size:clamp(12px,1.1vw,15px);
}
#carlynk_landing_root .ck-partner__daftar{
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-around;
  gap:clamp(20px,4vw,56px);margin-top:clamp(18px,2.4vw,30px);
}
#carlynk_landing_root .ck-partner__daftar img{height:clamp(44px,6.4vw,92px);width:auto}
#carlynk_landing_root .ck-partner__teks{
  color:#fff;font-weight:800;font-size:clamp(20px,2.4vw,34px);line-height:1.05;
  letter-spacing:-.02em;text-transform:uppercase;
}

/* --- Harga paket aktif ------------------------------------------------ */
#carlynk_landing_root .ck-harga{padding:clamp(56px,7vw,96px) 0;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950);color:#fff}
#carlynk_landing_root .ck-harga__kepala{text-align:center;max-width:650px;margin:0 auto 30px}
#carlynk_landing_root .ck-harga__kepala p{font-size:12px;font-weight:800;letter-spacing:.17em;color:#e7d1a9}
#carlynk_landing_root .ck-harga__kepala h2{margin:10px 0;color:#fff}
#carlynk_landing_root .ck-harga__kepala span{font-size:14px;line-height:1.7;color:#d7f0f1}
#carlynk_landing_root .ck-harga__kisi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px;align-items:stretch}
#carlynk_landing_root .ck-harga__kartu{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;padding:26px;border:1px solid #93babb;border-radius:24px;background:#f8fcfb;color:#123f43;box-shadow:0 18px 36px rgba(0,27,31,.16)}
#carlynk_landing_root .ck-harga__kartu--utama{border:3px solid #dbbb81;padding:24px;box-shadow:0 20px 42px rgba(0,25,28,.28)}
#carlynk_landing_root .ck-harga__rekomendasi{align-self:flex-start;padding:5px 10px;border-radius:99px;background:#c1a372;color:#092d32;font-size:11px;font-weight:800}
#carlynk_landing_root .ck-harga__kartu h3{margin-top:4px;font-size:20px;color:#003f46}
#carlynk_landing_root .ck-harga__nominal{font-size:clamp(24px,2.4vw,32px);font-weight:800;color:#006069;overflow-wrap:anywhere}
#carlynk_landing_root .ck-harga__periode{font-size:12px;font-weight:700;color:#5b6d6d}
#carlynk_landing_root .ck-harga__asli{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#5b6d6d}
#carlynk_landing_root .ck-harga__asli s{text-decoration-thickness:1.5px}
#carlynk_landing_root .ck-harga__hemat{padding:3px 9px;border-radius:99px;background:#e2f1ec;color:#076457;font-size:11px;font-weight:800}
#carlynk_landing_root .ck-harga__promo{font-size:12px;font-weight:700;line-height:1.5;color:#076457}
#carlynk_landing_root .ck-harga__durasi{margin-top:4px;padding:8px 11px;border-radius:12px;background:#e8f3f1;font-size:12px;font-weight:600;line-height:1.6;color:#174f53}
#carlynk_landing_root .ck-harga__durasi strong{font-weight:800;color:#003f46}
#carlynk_landing_root .ck-harga__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
#carlynk_landing_root .ck-harga__kartu ul{display:grid;gap:10px;margin:14px 0 24px;padding:0;list-style:none;font-size:13px;line-height:1.5}
#carlynk_landing_root .ck-harga__kartu li{display:flex;gap:9px;align-items:flex-start}
#carlynk_landing_root .ck-harga__kartu li::before{content:"\u2713";font-weight:800;color:#087466}
#carlynk_landing_root .ck-harga__kosong{margin:15px 0 25px;font-size:13px;color:#5b6d6d}
#carlynk_landing_root .ck-harga__pilih{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:auto;padding:9px 16px;border-radius:12px;background:#00545d;color:#fff!important;font-size:13px;font-weight:800;text-align:center;transition:background .2s ease,transform .2s ease}
#carlynk_landing_root .ck-harga__pilih:hover{background:#00747a;transform:translateY(-2px)}
#carlynk_landing_root .ck-harga__belum{grid-column:1/-1;text-align:center;padding:26px;border:1px solid #93babb;border-radius:20px;background:#f8fcfb;color:#123f43}

/* --- Penutup ---------------------------------------------------------- */
#carlynk_landing_root .ck-penutup{
  background:linear-gradient(180deg,var(--ck-langit-1),var(--ck-langit-2));
  padding:clamp(52px,6vw,86px) 0;text-align:center;
}
#carlynk_landing_root .ck-penutup h2{max-width:13em;margin:0 auto}
#carlynk_landing_root .ck-penutup p{margin:18px auto 0;max-width:34em;font-size:clamp(15px,1.2vw,17.5px)}
#carlynk_landing_root .ck-penutup__aksi{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin-top:30px}

/* --- Footer ----------------------------------------------------------- */
#carlynk_landing_root .ck-footer{
  background:var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;color:#fff;
  padding:clamp(34px,4vw,52px) 0;
}
#carlynk_landing_root .ck-footer__kisi{
  display:grid;grid-template-columns:minmax(0,1.3fr) repeat(2,minmax(0,1fr)) minmax(0,1.1fr);
  gap:clamp(20px,3vw,40px);align-items:start;
}
#carlynk_landing_root .ck-footer__logo{height:clamp(30px,2.6vw,42px);width:auto}
#carlynk_landing_root .ck-footer__kolom{display:grid;gap:10px;font-weight:700;font-size:15px}
#carlynk_landing_root .ck-footer__kolom a{opacity:.92;transition:opacity .2s ease}
#carlynk_landing_root .ck-footer__kolom a:hover{opacity:1;text-decoration:underline}
#carlynk_landing_root .ck-footer__sosial{display:flex;gap:12px}
#carlynk_landing_root .ck-footer__sosial a,#carlynk_landing_root .ck-footer__sosial button{
  width:34px;height:34px;border-radius:50%;background:#fff;color:var(--ck-teal);
  display:grid;place-items:center;transition:transform .2s ease;border:0;padding:0;
}
#carlynk_landing_root .ck-footer__sosial a:hover{transform:translateY(-2px)}
#carlynk_landing_root .ck-footer__sosial button:disabled{opacity:.55;cursor:not-allowed}
#carlynk_landing_root .ck-footer__sosial svg{width:19px;height:19px;fill:currentColor}
#carlynk_landing_root .ck-footer__hak{margin-top:16px;font-size:14.5px;opacity:.88}

/* --- Korsel -----------------------------------------------------------
   Satu slide berisi sepasang kartu. Titik dan panah hanya dirender kalau
   slide-nya lebih dari satu, jadi selama konten slide kedua belum datang
   tampilannya persis seperti bagian statis biasa. */
#carlynk_landing_root .ck-korsel{margin-top:clamp(24px,3vw,40px)}
#carlynk_landing_root .ck-korsel__bingkai{overflow:hidden}
#carlynk_landing_root .ck-korsel__rel{
  display:flex;transition:transform .5s cubic-bezier(.22,.9,.28,1);will-change:transform;
}
#carlynk_landing_root .ck-korsel__slide{
  flex:0 0 100%;min-width:100%;
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,2vw,28px);
  align-items:stretch;
}
#carlynk_landing_root .ck-korsel__titik{display:flex;justify-content:center;gap:9px;margin-top:26px}
#carlynk_landing_root .ck-korsel__titik button{
  width:9px;height:9px;padding:0;border:0;border-radius:50%;cursor:pointer;
  background:rgba(0,73,80,.24);transition:background .22s ease,transform .22s ease;
}
#carlynk_landing_root .ck-korsel__titik button[aria-current="true"]{background:var(--ck-teal);transform:scale(1.25)}
#carlynk_landing_root .ck-korsel--gelap .ck-korsel__titik button{background:rgba(255,255,255,.34)}
#carlynk_landing_root .ck-korsel--gelap .ck-korsel__titik button[aria-current="true"]{background:#fff}
#carlynk_landing_root .ck-korsel__panah{
  position:absolute;top:50%;transform:translateY(-50%);z-index:3;
  width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;
  background:rgba(255,255,255,.9);color:var(--ck-teal);
  display:grid;place-items:center;box-shadow:0 8px 20px rgba(0,73,80,.14);
  transition:background .2s ease,transform .2s ease;
}
#carlynk_landing_root .ck-korsel__panah:hover{background:#fff;transform:translateY(-50%) scale(1.06)}
#carlynk_landing_root .ck-korsel__panah--kiri{left:-8px}
#carlynk_landing_root .ck-korsel__panah--kanan{right:-8px}
#carlynk_landing_root .ck-korsel__panah svg{width:17px;height:17px;fill:currentColor}
#carlynk_landing_root .ck-korsel--berpanah{position:relative}

/* --- Animasi masuk ---------------------------------------------------- */
#carlynk_landing_root [data-reveal]{opacity:0;transform:translateY(24px)}
#carlynk_landing_root [data-reveal].ck-tampil{
  opacity:1;transform:none;
  transition:opacity .8s cubic-bezier(.22,.9,.28,1),transform .8s cubic-bezier(.22,.9,.28,1);
}

@media (prefers-reduced-motion:reduce){
  #carlynk_landing_root *,#carlynk_landing_root *::before,#carlynk_landing_root *::after{
    animation-duration:.01ms !important;transition-duration:.01ms !important;
  }
  #carlynk_landing_root [data-reveal]{opacity:1;transform:none}
  /* Animasi tanpa akhir tidak bisa sekadar dipercepat seperti di atas --
     durasi .01ms yang diulang terus membuat mobilnya bergetar. Dimatikan. */
  #carlynk_landing_root .ck-hero__gambar{transform:none}
  #carlynk_landing_root .ck-hero__mobil,
  #carlynk_landing_root .ck-hero__kilap::before,
  #carlynk_landing_root .ck-menu__apung{animation:none !important}
  #carlynk_landing_root .ck-menu__item{opacity:1;transform:none}
  #carlynk_landing_root .ck-menu__ponsel{transition:none}
}

@media (max-width:1024px){
  #carlynk_landing_root{--ck-nav:88px;--ck-nav-kecil:70px}
  #carlynk_landing_root .ck-hero__kisi{grid-template-columns:1fr;gap:28px}
  #carlynk_landing_root .ck-hero__gambar{max-width:540px;margin:0 auto}
  /* Teks di atas, ponsel di bawah: putihnya ikut naik ke sekitar teks,
     gradasi biru dan cahaya emasnya di sekitar ponsel. */
  /* Seperti mymasjeed.id di HP: bagian bawah hero diberi pita teal yang
     warnanya sama dengan awal bagian "masalah", jadi ponselnya duduk di
     perbatasan dan sepertiga bawahnya menembus ke bagian berikutnya.
     Tinggi pita dihitung dari lebar gambar (rasio gambarnya 894:745), jadi
     potongannya tetap di tempat yang sama di semua lebar layar. */
  #carlynk_landing_root .ck-hero{
    --ck-hero-lebar-gambar:min(540px,100vw - 48px);
    --ck-hero-bawah:44px;
    padding-bottom:var(--ck-hero-bawah);
    background:
      radial-gradient(70% 30% at 100% 62%,rgba(189,166,126,.42),rgba(189,166,126,0) 70%),
      linear-gradient(180deg,#e2f0f4 0%,#c8e2e9 55%,#acd2dc 100%);
  }
  #carlynk_landing_root .ck-hero::before{
    background:radial-gradient(92% 34% at 50% 30%,rgba(255,255,255,.96) 0%,rgba(255,255,255,.8) 44%,rgba(255,255,255,0) 82%);
  }
  #carlynk_landing_root .ck-hero::after{
    content:"";position:absolute;left:0;right:0;bottom:0;z-index:-1;pointer-events:none;
    height:calc(var(--ck-hero-bawah) + var(--ck-hero-lebar-gambar) * .3);
    background:#004f56;
  }
  /* Bayangan lantai di bawah ponsel, supaya ponselnya tampak berdiri di atas
     pita teal, bukan tertempel. isolation menahan z-index -1 di dalam wadah
     gambar; tanpa itu bayangannya tertutup pita. */
  #carlynk_landing_root .ck-hero__gambar{isolation:isolate}
  #carlynk_landing_root .ck-hero__gambar::after{
    content:"";position:absolute;left:40%;width:42%;bottom:-16px;height:32px;z-index:-1;pointer-events:none;
    background:radial-gradient(closest-side,rgba(0,0,0,.42),rgba(0,0,0,0));
  }
  /* Foto latar bagian "masalah" punya garis terang setipis 1 px di tepi
     atasnya; gradasi ini menutupnya dan menyambung pita teal hero. */
  #carlynk_landing_root .ck-masalah{
    background:linear-gradient(180deg,#004f56 0,rgba(0,79,86,0) 160px),var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;
  }
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
}

/* Seperti contoh desainnya: di layar sempit ponselnya tidak ditampilkan,
   cukup daftar fiturnya. */
@media (max-width:900px){
  #carlynk_landing_root .ck-menu__kisi{grid-template-columns:1fr}
  #carlynk_landing_root .ck-menu__panggung{display:none}
}

@media (max-width:680px){
  #carlynk_landing_root{--ck-nav:72px;--ck-nav-kecil:62px}
  /* Logo dan dua tombol harus muat dalam satu baris: logonya dikecilkan dan
     tombolnya dirapatkan. */
  #carlynk_landing_root .ck-nav__logo{height:clamp(25px,4.4vw,34px)}
  #carlynk_landing_root .ck-nav__aksi{gap:8px}
  #carlynk_landing_root .ck-nav__tautan{display:none}
  #carlynk_landing_root .ck-lajur{padding:0 18px}
  #carlynk_landing_root .ck-hero{--ck-hero-lebar-gambar:min(540px,100vw - 36px)}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:9px 14px;font-size:13px}
  #carlynk_landing_root .ck-korsel__slide{grid-template-columns:1fr;gap:16px}
  /* Kartunya menumpuk jadi satu lajur di sini, jadi lebarnya melar dan
     teksnya cukup dua-tiga baris. Tanpa tinggi minimum kartunya jadi pendek
     sekali dan fotonya -- yang tingginya mengikuti kartu -- terjepit di pojok.
     190 px cukup untuk orangnya tetap terbaca. */
  #carlynk_landing_root .ck-masalah__kartu{min-height:190px}
  #carlynk_landing_root .ck-masalah__kartu p{max-width:58%;padding:22px 20px}
  #carlynk_landing_root .ck-menu__item{--ck-geser-masuk:-40px;gap:12px;padding:12px 14px}
  #carlynk_landing_root .ck-menu__item:nth-child(even){--ck-geser-masuk:40px}
  #carlynk_landing_root .ck-menu__teks small{font-size:12.5px}
  #carlynk_landing_root .ck-kenapa__kisi{grid-template-columns:1fr;gap:14px}
  #carlynk_landing_root .ck-kenapa__kartu{gap:14px;padding:18px}
  #carlynk_landing_root .ck-kenapa__ikon{width:50px;height:50px;border-radius:12px}
  #carlynk_landing_root .ck-kenapa__ikon svg{width:39px;height:39px}
  #carlynk_landing_root .ck-hero__aksi .ck-tombol{flex:1 1 auto}
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:1fr;text-align:left}
  #carlynk_landing_root .ck-korsel__panah{display:none}
}

@media (max-width:420px){
  #carlynk_landing_root .ck-nav__logo{height:22px}
  #carlynk_landing_root .ck-nav__aksi{gap:6px}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:8px 11px;font-size:12.5px}
}
`;function Mi(){if(!document.getElementById(Ai)){let a=document.createElement("style");a.id=Ai,a.textContent=Xs,document.head.append(a)}if(Si(),document.getElementById(Li)||Js.forEach((a,e)=>{let t=document.createElement("link");e===0&&(t.id=Li),t.rel="preconnect",t.href=a,t.crossOrigin="anonymous",document.head.append(t)}),!document.getElementById(ji)){let a=document.createElement("link");a.id=ji,a.rel="stylesheet",a.href=Vs,document.head.append(a)}document.documentElement.classList.add(Aa),document.body.classList.add(Aa)}function Ei(){document.documentElement.classList.remove(Aa),document.body.classList.remove(Aa)}var ce=new Set,Fa=null,Ci="";function Pi(a){let e=document.querySelector("#app header");e&&((ce.size===0||Fa!==e)&&(Fa=e,Ci=e.style.display==="none"?"":e.style.display),ce.add(a),e.style.display="none")}function Bi(a,e){let t=()=>{ce.delete(a),ce.size===0&&Fa&&(Fa.style.display=Ci,Fa=null)},n=e?.parentNode;if(!e?.isConnected||!n){t();return}let i=new MutationObserver(()=>{e.isConnected||(i.disconnect(),t())});i.observe(n,{childList:!0})}async function Ni(a,e,t=()=>!0){let n=[],i=!1;try{let o=await Ga.getPricingMaster();n=Xe(o?.data?.plans)}catch{i=!0}if(!t())return;let r=a?.querySelector("#ck_harga_grid");r&&(r.innerHTML=tt(n,e,i?{error:!0}:{}),r.setAttribute("aria-busy","false"))}function Ti(){let a=null,e=null,t={};return ma({mount(){a=document.createElement("div"),a.id="carlynk_landing_root",a.className="relative w-full";let n=Yn(Qn(),Xn());a.innerHTML=fi({rute:n,pricingLoading:!0}),Mi(),Pi(t);let i=a;return Ni(i,n,()=>a===i),a},bindEvents(){!a||e||(e=wi(a))},unmount(){e?.(),e=null},dispose(){e?.(),e=null,Ei(),Bi(t,a),a=null}})}var ka=Object.freeze({daftar:"/daftar-showroom",masuk:"/login/seller"});function Ri({namaMerek:a,tagline:e,tautanWhatsapp:t,alamatEtalase:n,logoUrl:i=""}){let r=ja(a),o=zi(i,r,24,18),s=zi(i,r,22,17);return`
<div style="position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(70% 55% at 18% 8%,rgba(30,129,176,.10),transparent 62%),radial-gradient(60% 50% at 88% 22%,rgba(234,182,118,.12),transparent 60%),linear-gradient(180deg,#ffffff,#fdfdfc 55%,#fbfaf8)"></div>

<div style="position:relative;z-index:2">

<div style="position:sticky;top:0;z-index:60;backdrop-filter:blur(18px);background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.5));border-bottom:1px solid rgba(28,25,23,.06)">
  <div style="max-width:1180px;margin:0 auto;padding:15px 24px;display:flex;align-items:center;gap:36px">
    <div style="display:flex;align-items:center;gap:11px">
      ${o}
    </div>
    <div data-navlinks="" style="display:flex;gap:26px;font-size:12px;margin-left:8px">
      <a href="#halaman" data-scroll="halaman" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Halaman showroom</a>
      <a href="#listing" data-scroll="listing" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Kelola listing</a>
      <a href="#marketing" data-scroll="marketing" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Marketing</a>
    </div>
    <div style="margin-left:auto;display:flex;align-items:center;gap:14px">
      <a href="${ka.masuk}" id="saas_landing_nav_login_button" style="font-size:12px;color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Masuk</a>
      <a href="${ka.daftar}" id="saas_landing_nav_register_button" data-magnet="" style="display:inline-flex;align-items:center;background:#1e81b0;color:#ffffff;font-weight:700;font-size:11.6px;padding:10px 18px;border-radius:999px;transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 10px 26px rgba(30,129,176,.4);color:#ffffff">Daftar</a>
    </div>
  </div>
  <div style="height:2px;background:rgba(28,25,23,.05)"><div data-progress="" style="height:100%;width:0%;background:linear-gradient(90deg,#1e81b0,#eab676);box-shadow:0 0 12px rgba(30,129,176,.7)"></div></div>
</div>

<div data-hero="" style="position:relative;min-height:100vh;display:flex;align-items:center;padding:80px 0 60px">
  <div style="position:relative;max-width:1180px;margin:0 auto;padding:0 24px;width:100%">
    <div data-reveal="" style="display:inline-flex;align-items:center;gap:11px;border:1px solid rgba(30,129,176,.22);background:rgba(30,129,176,.07);border-radius:999px;padding:7px 15px 7px 9px;font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.03em;color:#17698f;margin-bottom:28px">
      <span style="position:relative;display:inline-flex;width:7px;height:7px"><span style="position:absolute;inset:0;border-radius:50%;background:#1e81b0"></span><span style="position:absolute;inset:0;border-radius:50%;background:#1e81b0;animation:pulseRing 2s ease-out infinite"></span></span>
      PENDAFTARAN MITRA SHOWROOM DIBUKA
    </div>

    <h1 style="font-family:Sora,sans-serif;font-weight:800;font-size:clamp(33.2px,6.4vw,73px);line-height:1.02;letter-spacing:-.04em;margin:0 0 26px;max-width:17ch;text-wrap:balance">
      <span data-word="">Setiap</span> <span data-word="">showroom</span> <span data-word="">berhak</span> <span data-word="">punya</span> <span data-word="" style="color:#1e81b0">etalase</span> <span data-word="" style="color:#1e81b0">digitalnya</span> <span data-word="" style="color:#1e81b0">sendiri.</span>
    </h1>

    <p data-reveal="" style="font-size:clamp(13.7px,1.4vw,16.6px);line-height:1.6;color:#1c1917;max-width:48ch;margin:0 0 38px;text-wrap:pretty">
      Platform jual beli mobil untuk showroom di seluruh Indonesia. Bergabung sebagai mitra, kelola stok unit Anda, dan jalankan pemasaran dari satu dashboard. Pendaftaran gratis.
    </p>

    <div data-reveal="" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center">
      <a href="${ka.daftar}" id="saas_landing_hero_register_button" data-magnet="" style="display:inline-flex;align-items:center;gap:10px;background:#1e81b0;color:#ffffff;font-weight:700;font-size:13.3px;padding:17px 30px;border-radius:999px;box-shadow:0 14px 44px rgba(30,129,176,.3);transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 22px 62px rgba(30,129,176,.5);color:#ffffff">Buat Showroom Anda <span style="font-size:14.1px;line-height:1">&rarr;</span></a>
      <a href="#halaman" data-scroll="halaman" id="saas_landing_hero_platform_button" style="display:inline-flex;align-items:center;gap:10px;border:1px solid rgba(28,25,23,.18);color:#1c1917;font-weight:600;font-size:13.3px;padding:17px 28px;border-radius:999px;transition:border-color .3s,background .3s" style-hover="border-color:#1e81b0;background:rgba(30,129,176,.08);color:#1c1917">Lihat platformnya</a>
    </div>

    <div data-reveal="" data-heromono="" style="display:flex;flex-wrap:wrap;gap:26px;margin-top:42px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#1c1917;letter-spacing:.02em">
      <span>GRATIS UNTUK PAKET DASAR</span><span>TANPA KARTU KREDIT</span><span>VERIFIKASI 1x24 JAM</span>
    </div>
  </div>
  <div data-scrollhint="" style="position:absolute;left:50%;bottom:26px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:9px;font-family:'JetBrains Mono',monospace;font-size:8.7px;letter-spacing:.16em;color:#1c1917">
    GULIR
    <span style="width:1px;height:38px;background:linear-gradient(180deg,#1e81b0,transparent)"></span>
  </div>
</div>

<div data-pita="" style="position:relative;border-top:1px solid rgba(28,25,23,.07);border-bottom:1px solid rgba(28,25,23,.07);overflow:hidden">
  <div style="position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(90deg,#fdfdfc,transparent 14%,transparent 86%,#fdfdfc)"></div>
  <div style="display:flex;width:max-content;animation:tick 38s linear infinite">
    <div style="display:flex;align-items:center;gap:40px;padding:18px 40px 18px 0;font-family:'JetBrains Mono',monospace;font-size:10.4px;color:#1c1917;white-space:nowrap"><span>HALAMAN SHOWROOM SENDIRI</span><span style="color:#1e81b0">/</span><span>KELOLA LISTING SENDIRI</span><span style="color:#1e81b0">/</span><span>MARKETING SENDIRI</span><span style="color:#1e81b0">/</span><span>DAFTAR GRATIS</span><span style="color:#1e81b0">/</span></div>
    <div style="display:flex;align-items:center;gap:40px;padding:18px 40px 18px 0;font-family:'JetBrains Mono',monospace;font-size:10.4px;color:#1c1917;white-space:nowrap"><span>HALAMAN SHOWROOM SENDIRI</span><span style="color:#1e81b0">/</span><span>KELOLA LISTING SENDIRI</span><span style="color:#1e81b0">/</span><span>MARKETING SENDIRI</span><span style="color:#1e81b0">/</span><span>DAFTAR GRATIS</span><span style="color:#1e81b0">/</span></div>
  </div>
</div>

<div id="saas_landing_halaman" data-bagian="" style="position:relative;padding:150px 0 60px">
  <div data-lajur="kiri">
   <div data-kolom="">
    <div data-panel="">
      <div data-reveal="" style="font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.14em;color:#1e81b0;margin-bottom:20px">01 &mdash; HALAMAN SHOWROOM</div>
      <h2 data-reveal="" style="font-family:Sora,sans-serif;font-weight:700;font-size:clamp(24.9px,3.8vw,41.5px);line-height:1.06;letter-spacing:-.035em;margin:0 0 20px;text-wrap:balance">Alamat resmi showroom Anda di internet.</h2>
      <p data-reveal="" style="color:#1c1917;font-size:14.1px;line-height:1.65;margin:0 0 30px;max-width:44ch;text-wrap:pretty">Setiap mitra memperoleh halaman publik sendiri dengan alamat khusus, identitas showroom, katalog unit, dan kanal kontak langsung ke tim penjualan Anda. Pembeli menghubungi Anda, bukan perantara.</p>
      <div data-reveal="" style="display:grid;gap:14px;max-width:46ch">
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Alamat khusus <span style="font-family:'JetBrains Mono',monospace;color:#17698f">${ja(n)}</span></span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Logo, foto lokasi, jam operasional, dan peta</span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Tombol WhatsApp dan telepon langsung ke sales</span></div>
      </div>
    </div>

    <div data-reveal="" data-tilt="" style="position:relative;transition:transform .5s cubic-bezier(.22,.9,.28,1)">
      <div style="position:absolute;inset:-40px;background:radial-gradient(60% 60% at 50% 45%,rgba(30,129,176,.16),transparent 70%);filter:blur(20px);pointer-events:none"></div>
      <div style="position:relative;border:1px solid rgba(28,25,23,.12);border-radius:16px;overflow:hidden;background:#ffffff;box-shadow:0 40px 90px rgba(28,25,23,.14)">
        <div style="display:flex;align-items:center;gap:9px;padding:11px 14px;background:#faf4ed;border-bottom:1px solid rgba(28,25,23,.07)">
          <span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span><span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span><span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span>
          <div style="margin-left:8px;flex:1;background:#f5ece1;border-radius:6px;padding:5px 11px;font-family:'JetBrains Mono',monospace;font-size:9.1px;color:#1c1917;display:flex"><span data-type="${ja(n.replace("showroom-anda","auto-prima-motor"))}"></span><span style="width:6px;background:#1e81b0;margin-left:2px;animation:caret 1s step-end infinite"></span></div>
        </div>
        <div style="padding:20px">
          <div style="display:flex;align-items:center;gap:13px;margin-bottom:18px">
            <div style="width:44px;height:44px;border-radius:11px;background:linear-gradient(135deg,#1e81b0,#eab676)"></div>
            <div>
              <div style="font-family:Sora,sans-serif;font-weight:600;font-size:13.3px;letter-spacing:-.02em">Auto Prima Motor</div>
              <div style="font-size:10.4px;color:#1c1917">Jakarta Selatan &middot; Mitra terverifikasi</div>
            </div>
            <div style="margin-left:auto;background:rgba(30,129,176,.13);border:1px solid rgba(30,129,176,.3);color:#17698f;font-size:9.5px;font-weight:600;padding:6px 12px;border-radius:999px">Hubungi</div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
            <div data-pop="" style="border-radius:10px;overflow:hidden;border:1px solid rgba(28,25,23,.08);transition:transform .3s,border-color .3s" style-hover="transform:translateY(-4px);border-color:rgba(30,129,176,.45)">
              <div style="aspect-ratio:4/3;background:repeating-linear-gradient(135deg,#efe3d5 0 7px,#e2d5c3 7px 14px);display:flex;align-items:center;justify-content:center"><span style="font-family:'JetBrains Mono',monospace;font-size:8px;color:#1c1917">foto unit</span></div>
              <div style="padding:8px 9px"><div style="font-size:9.5px;color:#1c1917">Avanza 1.5 G</div><div style="font-size:9.5px;color:#1e81b0;font-weight:600">Rp 189 jt</div></div>
            </div>
            <div data-pop="" style="border-radius:10px;overflow:hidden;border:1px solid rgba(28,25,23,.08);transition:transform .3s,border-color .3s" style-hover="transform:translateY(-4px);border-color:rgba(30,129,176,.45)">
              <div style="aspect-ratio:4/3;background:repeating-linear-gradient(135deg,#efe3d5 0 7px,#e2d5c3 7px 14px);display:flex;align-items:center;justify-content:center"><span style="font-family:'JetBrains Mono',monospace;font-size:8px;color:#1c1917">foto unit</span></div>
              <div style="padding:8px 9px"><div style="font-size:9.5px;color:#1c1917">Fortuner VRZ</div><div style="font-size:9.5px;color:#1e81b0;font-weight:600">Rp 465 jt</div></div>
            </div>
            <div data-pop="" style="border-radius:10px;overflow:hidden;border:1px solid rgba(28,25,23,.08);transition:transform .3s,border-color .3s" style-hover="transform:translateY(-4px);border-color:rgba(30,129,176,.45)">
              <div style="aspect-ratio:4/3;background:repeating-linear-gradient(135deg,#efe3d5 0 7px,#e2d5c3 7px 14px);display:flex;align-items:center;justify-content:center"><span style="font-family:'JetBrains Mono',monospace;font-size:8px;color:#1c1917">foto unit</span></div>
              <div style="padding:8px 9px"><div style="font-size:9.5px;color:#1c1917">Brio RS</div><div style="font-size:9.5px;color:#1e81b0;font-weight:600">Rp 172 jt</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
   </div>
  </div>
</div>

<div id="saas_landing_listing" data-bagian="" style="position:relative;padding:120px 0 60px">
  <div data-lajur="kanan">
   <div data-kolom="">
    <div data-panel="">
      <div data-reveal="" style="font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.14em;color:#1e81b0;margin-bottom:20px">02 &mdash; KELOLA LISTING</div>
      <h2 data-reveal="" style="font-family:Sora,sans-serif;font-weight:700;font-size:clamp(24.9px,3.8vw,41.5px);line-height:1.06;letter-spacing:-.035em;margin:0 0 20px;text-wrap:balance">Stok mobil Anda, di bawah kendali Anda.</h2>
      <p data-reveal="" style="color:#1c1917;font-size:14.1px;line-height:1.65;margin:0 0 30px;max-width:44ch;text-wrap:pretty">Tambah unit, perbarui harga, atur status tayang, dan tandai terjual langsung dari dashboard. Perubahan tampil di halaman showroom Anda secara langsung, tanpa menunggu persetujuan.</p>
      <div data-reveal="" style="display:grid;gap:14px;max-width:46ch">
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Unggah foto massal dan salin data unit sejenis</span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Akses tim: setiap sales punya login sendiri</span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Riwayat perubahan harga per unit</span></div>
      </div>
    </div>

    <div data-reveal="" style="position:relative">
      <div style="position:absolute;inset:-40px;background:radial-gradient(60% 60% at 50% 50%,rgba(30,129,176,.13),transparent 70%);filter:blur(20px);pointer-events:none"></div>
      <div style="position:relative;border:1px solid rgba(28,25,23,.12);border-radius:16px;overflow:hidden;background:#ffffff;box-shadow:0 40px 90px rgba(28,25,23,.14)">
        <div style="display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid rgba(28,25,23,.07)">
          <span style="font-family:Sora,sans-serif;font-weight:600;font-size:12px">Stok unit</span>
          <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;color:#1c1917;background:#f5ece1;padding:3px 8px;border-radius:5px">36 aktif</span>
          <span style="margin-left:auto;background:#1e81b0;color:#ffffff;font-size:9.5px;font-weight:700;padding:6px 12px;border-radius:7px">+ Tambah unit</span>
        </div>
        <div style="display:grid;grid-template-columns:1.7fr .8fr .8fr;gap:10px;padding:11px 18px;font-family:'JetBrains Mono',monospace;font-size:8.7px;letter-spacing:.06em;color:#1c1917;border-bottom:1px solid rgba(28,25,23,.05)"><span>UNIT</span><span>HARGA</span><span>STATUS</span></div>
        <div data-row="" style="display:grid;grid-template-columns:1.7fr .8fr .8fr;gap:10px;padding:13px 18px;align-items:center;border-bottom:1px solid rgba(28,25,23,.05);transition:background .25s" style-hover="background:rgba(30,129,176,.06)">
          <span style="font-size:11.2px;color:#1c1917">Toyota Avanza 1.5 G &middot; 2021</span><span style="font-size:10.8px;color:#1c1917">Rp 189 jt</span><span style="font-size:9.5px;color:#15803d;background:rgba(21,128,61,.12);padding:4px 9px;border-radius:5px;justify-self:start">Tayang</span>
        </div>
        <div data-row="" style="display:grid;grid-template-columns:1.7fr .8fr .8fr;gap:10px;padding:13px 18px;align-items:center;border-bottom:1px solid rgba(28,25,23,.05);transition:background .25s" style-hover="background:rgba(30,129,176,.06)">
          <span style="font-size:11.2px;color:#1c1917">Toyota Fortuner VRZ &middot; 2020</span><span style="font-size:10.8px;color:#1c1917">Rp 465 jt</span><span style="font-size:9.5px;color:#15803d;background:rgba(21,128,61,.12);padding:4px 9px;border-radius:5px;justify-self:start">Tayang</span>
        </div>
        <div data-row="" style="display:grid;grid-template-columns:1.7fr .8fr .8fr;gap:10px;padding:13px 18px;align-items:center;border-bottom:1px solid rgba(28,25,23,.05);transition:background .25s" style-hover="background:rgba(30,129,176,.06)">
          <span style="font-size:11.2px;color:#1c1917">Honda Brio RS &middot; 2022</span><span style="font-size:10.8px;color:#1c1917">Rp 172 jt</span><span data-status="" style="font-size:9.5px;color:#17698f;background:rgba(234,182,118,.12);padding:4px 9px;border-radius:5px;justify-self:start;transition:color .4s,background .4s">Draf</span>
        </div>
        <div data-row="" style="display:grid;grid-template-columns:1.7fr .8fr .8fr;gap:10px;padding:13px 18px;align-items:center;transition:background .25s" style-hover="background:rgba(30,129,176,.06)">
          <span style="font-size:11.2px;color:#1c1917">Mitsubishi Xpander Ultimate &middot; 2021</span><span style="font-size:10.8px;color:#1c1917">Rp 235 jt</span><span style="font-size:9.5px;color:#1c1917;background:rgba(28,25,23,.06);padding:4px 9px;border-radius:5px;justify-self:start">Terjual</span>
        </div>
      </div>
    </div>
   </div>
  </div>
</div>

<div id="saas_landing_marketing" data-bagian="" style="position:relative;padding:120px 0 60px">
  <div data-lajur="kiri">
   <div data-kolom="">
    <div data-panel="">
      <div data-reveal="" style="font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.14em;color:#1e81b0;margin-bottom:20px">03 &mdash; PEMASARAN</div>
      <h2 data-reveal="" style="font-family:Sora,sans-serif;font-weight:700;font-size:clamp(24.9px,3.8vw,41.5px);line-height:1.06;letter-spacing:-.035em;margin:0 0 20px;max-width:20ch;text-wrap:balance">Perangkat promosi yang dijalankan tim Anda sendiri.</h2>
      <p data-reveal="" style="color:#1c1917;font-size:14.1px;line-height:1.65;margin:0;max-width:52ch;text-wrap:pretty">Semua terhubung ke katalog unit yang sudah Anda kelola, sehingga tim penjualan dapat menjangkau pembeli tanpa menyewa agensi.</p>
    </div>

    <div style="display:grid;gap:18px">
      <div data-reveal="" data-tilt="" style="border:1px solid rgba(28,25,23,.1);border-radius:20px;padding:28px 26px 30px;background:#ffffff;transition:border-color .35s,transform .5s cubic-bezier(.22,.9,.28,1)" style-hover="border-color:rgba(30,129,176,.5)">
        <div style="display:flex;gap:6px;margin-bottom:22px">
          <div style="width:30px;height:38px;border-radius:5px;background:repeating-linear-gradient(135deg,#efe3d5 0 5px,#e2d5c3 5px 10px);border:1px solid rgba(30,129,176,.3)"></div>
          <div style="width:30px;height:38px;border-radius:5px;background:repeating-linear-gradient(135deg,#efe3d5 0 5px,#e2d5c3 5px 10px);border:1px solid rgba(28,25,23,.1)"></div>
          <div style="width:30px;height:38px;border-radius:5px;background:repeating-linear-gradient(135deg,#efe3d5 0 5px,#e2d5c3 5px 10px);border:1px solid rgba(28,25,23,.1)"></div>
        </div>
        <h3 style="font-family:Sora,sans-serif;font-size:15.8px;font-weight:600;margin:0 0 10px;letter-spacing:-.02em">Materi promosi otomatis</h3>
        <p style="color:#1c1917;font-size:12.5px;line-height:1.6;margin:0">Gambar iklan dan katalog PDF dibuat dari data unit Anda, siap dibagikan ke WhatsApp, Instagram, dan kanal lain.</p>
      </div>

      <div data-reveal="" data-tilt="" style="border:1px solid rgba(28,25,23,.1);border-radius:20px;padding:28px 26px 30px;background:#ffffff;transition:border-color .35s,transform .5s cubic-bezier(.22,.9,.28,1)" style-hover="border-color:rgba(30,129,176,.5)">
        <div data-leads="" style="display:grid;gap:6px;margin-bottom:22px;min-height:38px">
          <div data-lead="" style="display:flex;align-items:center;gap:8px;background:rgba(28,25,23,.04);border:1px solid rgba(28,25,23,.08);border-radius:8px;padding:6px 9px;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s"><span style="width:5px;height:5px;border-radius:50%;background:#1e81b0"></span><span style="font-size:9.5px;color:#1c1917">Budi &middot; Fortuner VRZ</span></div>
          <div data-lead="" style="display:flex;align-items:center;gap:8px;background:rgba(28,25,23,.04);border:1px solid rgba(28,25,23,.08);border-radius:8px;padding:6px 9px;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s"><span style="width:5px;height:5px;border-radius:50%;background:#1e81b0"></span><span style="font-size:9.5px;color:#1c1917">Sari &middot; Avanza 1.5 G</span></div>
        </div>
        <h3 style="font-family:Sora,sans-serif;font-size:15.8px;font-weight:600;margin:0 0 10px;letter-spacing:-.02em">Lead masuk ke satu kotak</h3>
        <p style="color:#1c1917;font-size:12.5px;line-height:1.6;margin:0">Setiap permintaan dari halaman showroom tercatat lengkap dengan unit yang diminati dan dapat ditugaskan ke sales tertentu.</p>
      </div>

      <div data-reveal="" data-tilt="" style="border:1px solid rgba(28,25,23,.1);border-radius:20px;padding:28px 26px 30px;background:#ffffff;transition:border-color .35s,transform .5s cubic-bezier(.22,.9,.28,1)" style-hover="border-color:rgba(30,129,176,.5)">
        <div style="display:flex;align-items:flex-end;gap:5px;height:38px;margin-bottom:22px">
          <span data-bar="" style="width:9px;height:38%;background:rgba(30,129,176,.3);border-radius:2px;transform-origin:bottom"></span>
          <span data-bar="" style="width:9px;height:58%;background:rgba(30,129,176,.45);border-radius:2px;transform-origin:bottom"></span>
          <span data-bar="" style="width:9px;height:74%;background:rgba(30,129,176,.65);border-radius:2px;transform-origin:bottom"></span>
          <span data-bar="" style="width:9px;height:100%;background:#1e81b0;border-radius:2px;transform-origin:bottom"></span>
        </div>
        <h3 style="font-family:Sora,sans-serif;font-size:15.8px;font-weight:600;margin:0 0 10px;letter-spacing:-.02em">Laporan performa</h3>
        <p style="color:#1c1917;font-size:12.5px;line-height:1.6;margin:0">Lihat unit mana yang paling banyak dilihat dan ditanyakan, lalu sesuaikan harga dan prioritas stok berdasarkan data.</p>
      </div>
    </div>
   </div>
  </div>
</div>

<div id="saas_landing_daftar" data-bagian="" style="position:relative;padding:150px 0 130px">
  <div data-lajur="kanan">
   <div data-kolom="">
    <div data-reveal="" data-panel="" style="position:relative;border:1px solid rgba(30,129,176,.25);border-radius:28px;overflow:hidden;background:linear-gradient(150deg,rgba(30,129,176,.22),rgba(255,255,255,.72) 55%,rgba(255,255,255,.78));padding:clamp(40px,6vw,72px) clamp(28px,5vw,56px)">
      <div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(70% 120% at 85% 20%,rgba(30,129,176,.22),transparent 60%)"></div>
      <div style="position:relative;max-width:36ch">
        <h2 style="font-family:Sora,sans-serif;font-weight:800;font-size:clamp(26.6px,4.6vw,48.1px);line-height:1.03;letter-spacing:-.04em;margin:0 0 20px;text-wrap:balance">Daftarkan showroom Anda hari ini. Gratis.</h2>
        <p style="color:#1c1917;font-size:14.5px;line-height:1.6;margin:0 0 34px;text-wrap:pretty">Siapa pun pemilik showroom dapat bergabung. Isi data showroom, tim kami memverifikasi dalam 1x24 jam, dan halaman Anda siap tayang.</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">
          <a href="${ka.daftar}" id="saas_landing_bottom_register_button" data-magnet="" style="display:inline-flex;align-items:center;gap:10px;background:#1e81b0;color:#ffffff;font-weight:700;font-size:13.7px;padding:17px 30px;border-radius:999px;box-shadow:0 14px 44px rgba(30,129,176,.35);transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 22px 64px rgba(30,129,176,.5);color:#ffffff">Buat akun mitra <span style="font-size:14.1px;line-height:1">&rarr;</span></a>
          <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#1c1917">TANPA BIAYA PENDAFTARAN</span>
        </div>
      </div>
    </div>
   </div>
  </div>
</div>

<div data-kaki="" style="position:relative;border-top:1px solid rgba(28,25,23,.07)">
  <div style="max-width:1180px;margin:0 auto;padding:56px 24px 40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:40px">
    <div style="min-width:200px">
      <div style="display:flex;align-items:center;gap:11px;margin-bottom:14px">
        ${s}
      </div>
      <p style="color:#1c1917;font-size:11.6px;line-height:1.6;margin:0;max-width:30ch">${ja(e)}</p>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">PLATFORM</span>
      <a href="#halaman" data-scroll="halaman" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Halaman showroom</a>
      <a href="#listing" data-scroll="listing" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Kelola listing</a>
      <a href="#marketing" data-scroll="marketing" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Perangkat pemasaran</a>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">MITRA</span>
      <a href="${ka.daftar}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Daftar gratis</a>
      <a href="${ka.masuk}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Masuk dashboard</a>
      <a href="#halaman" data-scroll="halaman" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Panduan mitra</a>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">KONTAK</span>
      <a href="${ka.daftar}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Formulir pendaftaran mitra</a>
      ${t?`<a href="${ja(t)}" target="_blank" rel="noopener noreferrer" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">WhatsApp bisnis</a>`:`<a href="${ka.masuk}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Masuk ke dashboard</a>`}
    </div>
  </div>
  <div style="max-width:1180px;margin:0 auto;padding:0 24px 40px;border-top:1px solid rgba(28,25,23,.05)">
    <div style="padding-top:22px;display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;font-size:10.8px;color:#1c1917">
      <span>&copy; ${new Date().getFullYear()} ${r}</span><span>Syarat layanan &middot; Kebijakan privasi</span>
    </div>
  </div>
</div>

</div>
`}function zi(a,e,t,n){let i=String(a||"").trim();return i!==""?`<img data-logo="" src="${ja(i)}" alt="${e}" style="height:${t+8}px;width:auto;max-width:190px;object-fit:contain;display:block;transition:transform .5s cubic-bezier(.22,.9,.28,1)">`:`<div data-logo="" style="width:${t}px;height:${t}px;border-radius:7px;background:linear-gradient(135deg,#1e81b0,#eab676);box-shadow:0 0 20px rgba(30,129,176,.5);transition:transform .5s cubic-bezier(.22,.9,.28,1)"></div><span style="font-family:Sora,sans-serif;font-weight:700;font-size:${n}px;letter-spacing:-.03em">${e}</span>`}function ja(a){return String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var Qs=Object.freeze(["halaman","listing","marketing"]);function Ii(a){let e=[],t=i=>Array.from(a.querySelectorAll(i)),n=i=>a.querySelector(i);return e.push(Zs(t)),e.push(al(t)),e.push(tl(t)),e.push(nl(t)),e.push(ol(n,t)),e.push(il(t)),e.push(sl(a)),()=>e.splice(0).forEach(i=>i())}function Zs(a){let e=[];return a("[data-word]").forEach((t,n)=>{t.style.display="inline-block",t.style.opacity="0",t.style.filter="blur(10px)",t.style.transform="translateY(28px) rotateX(-40deg)",t.style.transition="opacity .8s cubic-bezier(.22,.9,.28,1), transform .9s cubic-bezier(.22,.9,.28,1), filter .8s ease",t.style.transitionDelay=`${200+n*75}ms`,e.push(setTimeout(()=>{t.style.opacity="1",t.style.filter="none",t.style.transform="none"},60))}),()=>e.forEach(t=>clearTimeout(t))}function al(a){let e=a("[data-reveal]"),t=[];if(!e.length)return()=>{};e.forEach((i,r)=>{i.style.opacity="0",i.style.transform="translateY(26px)",i.style.transition="opacity .9s cubic-bezier(.22,.9,.28,1), transform .9s cubic-bezier(.22,.9,.28,1)",i.style.transitionDelay=`${Math.min(r,4)*80}ms`});let n=new IntersectionObserver(i=>{i.forEach(r=>{if(!r.isIntersecting)return;let o=r.target;o.style.opacity="1",o.style.transform="none",o.querySelectorAll("[data-bar]").forEach((p,u)=>{p.style.animation=`barGrow .85s cubic-bezier(.22,.9,.28,1) ${u*110}ms both`}),o.querySelectorAll("[data-lead]").forEach((p,u)=>{t.push(setTimeout(()=>{p.style.opacity="1",p.style.transform="none"},300+u*420))}),o.querySelectorAll("[data-pop]").forEach((p,u)=>{p.style.opacity="0",p.style.transform="translateY(14px) scale(.96)",t.push(setTimeout(()=>{p.style.opacity="1",p.style.transform="none"},260+u*130))});let s=o.querySelector("[data-type]");s&&el(s,t);let l=o.querySelector("[data-status]");l&&t.push(setTimeout(()=>{l.textContent="Tayang",l.style.color="#15803d",l.style.background="rgba(21,128,61,.12)"},1600)),o.querySelectorAll("[data-row]").forEach((p,u)=>{p.style.opacity="0",p.style.transform="translateX(-14px)",p.style.transition=`opacity .5s ease ${u*90}ms, transform .5s cubic-bezier(.22,.9,.28,1) ${u*90}ms, background .25s`,requestAnimationFrame(()=>{p.style.opacity="1",p.style.transform="none"})}),n.unobserve(o)})},{threshold:.14,rootMargin:"0px 0px -6% 0px"});return e.forEach(i=>n.observe(i)),()=>{n.disconnect(),t.forEach(i=>clearTimeout(i))}}function el(a,e){let t=a.getAttribute("data-type")||"",n=0,i=()=>{a.textContent=t.slice(0,n++),n<=t.length&&e.push(setTimeout(i,42))};i()}function tl(a){let e=[];return a("[data-tilt]").forEach(t=>{let n=r=>{let o=t.getBoundingClientRect(),s=(r.clientX-o.left)/o.width-.5,l=(r.clientY-o.top)/o.height-.5;t.style.transform=`perspective(1000px) rotateY(${(s*6).toFixed(2)}deg) rotateX(${(-l*6).toFixed(2)}deg) translateY(-5px)`,t.style.transitionDuration=".12s"},i=()=>{t.style.transitionDuration=".5s",t.style.transform="none"};t.addEventListener("pointermove",n),t.addEventListener("pointerleave",i),e.push(()=>{t.removeEventListener("pointermove",n),t.removeEventListener("pointerleave",i)})}),()=>e.forEach(t=>t())}function nl(a){let e=[];return a("[data-magnet]").forEach(t=>{let n=r=>{let o=t.getBoundingClientRect(),s=(r.clientX-(o.left+o.width/2))*.22,l=(r.clientY-(o.top+o.height/2))*.3;t.style.transform=`translate(${s.toFixed(1)}px,${l.toFixed(1)}px)`},i=()=>{t.style.transform="none"};t.addEventListener("pointermove",n),t.addEventListener("pointerleave",i),e.push(()=>{t.removeEventListener("pointermove",n),t.removeEventListener("pointerleave",i)})}),()=>e.forEach(t=>t())}function il(a){let e=[];return a("[style-hover]").forEach(t=>{let n=rl(t.getAttribute("style-hover"));if(!n.length)return;let i=null,r=()=>{i=n.map(([s])=>[s,t.style.getPropertyValue(s)]),n.forEach(([s,l])=>t.style.setProperty(s,l))},o=()=>{(i||[]).forEach(([s,l])=>{l?t.style.setProperty(s,l):t.style.removeProperty(s)}),i=null};t.addEventListener("pointerenter",r),t.addEventListener("pointerleave",o),e.push(()=>{t.removeEventListener("pointerenter",r),t.removeEventListener("pointerleave",o)})}),()=>e.forEach(t=>t())}function rl(a){return String(a||"").split(";").map(e=>e.trim()).filter(Boolean).map(e=>{let t=e.indexOf(":");return t===-1?null:[e.slice(0,t).trim(),e.slice(t+1).trim()]}).filter(Boolean)}function ol(a,e){let t=a("[data-progress]"),n=a("[data-scrollhint]"),i=e("[data-navlink]"),r=!1,o=()=>{r||(r=!0,requestAnimationFrame(()=>{r=!1;let s=window.scrollY,l=Math.max(document.body.scrollHeight-window.innerHeight,1),p=Math.min(s/l,1);t&&(t.style.width=`${(p*100).toFixed(2)}%`),n&&(n.style.opacity=s>120?"0":"1");let u=-1;Qs.forEach((b,c)=>{let g=document.getElementById(`saas_landing_${b}`);g&&g.getBoundingClientRect().top<window.innerHeight*.45&&(u=c)}),i.forEach((b,c)=>{b.style.color=c===u?"#17698F":"rgba(28,25,23,.62)"})}))};return window.addEventListener("scroll",o,{passive:!0}),o(),()=>window.removeEventListener("scroll",o)}function sl(a){let e=t=>{let n=t.target.closest("[data-scroll]");!n||!a.contains(n)||(t.preventDefault(),ll(n.getAttribute("data-scroll")))};return a.addEventListener("click",e),()=>a.removeEventListener("click",e)}function ll(a){let e=document.getElementById(`saas_landing_${a}`);e&&e.scrollIntoView({behavior:document.hidden?"instant":"smooth",block:"start"})}var La="saas-landing-active",Di="saas_landing_style",Hi="saas_landing_font",Fi="saas_landing_font_preconnect",dl="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap",pl=["https://fonts.googleapis.com","https://fonts.gstatic.com"],cl=`
#saas_landing_root, #saas_landing_root *{box-sizing:border-box}
html.${La}{scroll-behavior:smooth}
body.${La}{background:#fdfdfc;overflow-x:clip}
#saas_landing_root{color:#1c1917;font-family:"DM Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#saas_landing_root a{color:#1e81b0;text-decoration:none}
#saas_landing_root a:hover{color:#17698f}
#saas_landing_root ::selection{background:#1e81b0;color:#ffffff}

/* --- Tata letak lajur -------------------------------------------------
   Semua bagian isi memakai model yang sama dengan showcase 01/02/03: satu
   lajur konten menempel di salah satu sisi, sisi lain dibiarkan kosong
   supaya mobil dan panorama tetap terlihat sepanjang halaman. Sisi lajur
   berselang-seling, dan kamera diarahkan ke sisi yang kosong. */
#saas_landing_root [data-lajur]{max-width:1180px;margin:0 auto;padding:0 24px;display:flex}
#saas_landing_root [data-lajur="kiri"]{justify-content:flex-start}
#saas_landing_root [data-lajur="kanan"]{justify-content:flex-end}
#saas_landing_root [data-kolom]{width:min(600px,100%);display:grid;gap:30px;align-content:start}

/* Panel teks. Latar bagian dibuat tembus pandang, jadi keterbacaan teks
   ditopang panel ini, bukan lagi blok #faf4ed penuh selebar layar. */
#saas_landing_root [data-panel]{
  background:rgba(255,255,255,.62);
  -webkit-backdrop-filter:blur(18px);
  backdrop-filter:blur(18px);
  border:1px solid rgba(28,25,23,.09);
  border-radius:24px;
  padding:34px 32px 36px;
  box-shadow:0 30px 80px rgba(28,25,23,.12);
}
#saas_landing_root [data-pita]{background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#saas_landing_root [data-kaki]{background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}

@keyframes pulseRing{0%{transform:scale(.9);opacity:.6}100%{transform:scale(2.2);opacity:0}}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes barGrow{from{transform:scaleY(.12)}to{transform:scaleY(1)}}
@keyframes caret{0%,100%{opacity:1}50%{opacity:0}}
@media (prefers-reduced-motion:reduce){#saas_landing_root *{animation-duration:.01ms !important;transition-duration:.01ms !important}}
@media (max-width:760px){
  #saas_landing_root [data-navlinks]{display:none !important}
  #saas_landing_root [data-scrollhint]{display:none !important}
  #saas_landing_root [data-hero]{min-height:88vh !important;padding:56px 0 40px !important}
  #saas_landing_root [data-heromono]{gap:10px 18px !important;font-size:9.1px !important;margin-top:30px !important}
  #saas_landing_halaman,#saas_landing_listing,#saas_landing_marketing{padding:72px 0 20px !important}
  #saas_landing_daftar{padding:80px 0 72px !important}
  /* Tidak ada sisi kosong yang berarti di layar sempit, jadi lajur memenuhi
     lebar penuh. */
  #saas_landing_root [data-lajur]{justify-content:center !important}
  #saas_landing_root [data-kolom]{width:100% !important}
  #saas_landing_root [data-panel]{padding:26px 22px 28px !important}
}
`;function Oi(){if(!document.getElementById(Di)){let a=document.createElement("style");a.id=Di,a.textContent=cl,document.head.append(a)}if(document.getElementById(Fi)||pl.forEach((a,e)=>{let t=document.createElement("link");e===0&&(t.id=Fi),t.rel="preconnect",t.href=a,t.crossOrigin="anonymous",document.head.append(t)}),!document.getElementById(Hi)){let a=document.createElement("link");a.id=Hi,a.rel="stylesheet",a.href=dl,document.head.append(a)}document.documentElement.classList.add(La),document.body.classList.add(La)}function Ki(){document.documentElement.classList.remove(La),document.body.classList.remove(La)}function Ui(){let a=null,e=null,t=null,n=null;return ma({mount(){return a=document.createElement("div"),a.id="saas_landing_root",a.className="relative w-full overflow-x-clip",a.style.overflowX="clip",a.style.background="#FDFDFC",a.innerHTML=Ri({namaMerek:B.appName,tagline:B.appTagline,tautanWhatsapp:ul(),alamatEtalase:gl(),logoUrl:Qa(B.uploadedLogoUrl)}),Oi(),i(),a},bindEvents(){!a||e||(e=Ii(a))},unmount(){e?.(),e=null},dispose(){e?.(),e=null,Ki(),r(),a=null}});function i(){t=document.querySelector("#app header"),t&&(n=t.style.display,t.style.display="none")}function r(){t&&(t.style.display=n??"",t=null,n=null)}}function ul(){let a=String(B.contact?.whatsapp??"").replace(/\D/g,"").replace(/^0/,"62");return a?`https://wa.me/${a}`:""}var ml="carlynk.id";function gl(){return`${ml}/s/showroom-anda`}var Gi="public.carlynk-landing",it=Object.freeze([{name:"public.carlynk-landing",label:"Landing Carlynk",path:"/carlynk-landing",description:"Halaman marketing Carlynk mengikuti berkas desain, menyasar pemilik showroom.",page:Ti},{name:"public.saas-landing",label:"Landing SaaS Jual Beli Mobil",path:"/saas-landing",description:"Halaman marketing SaaS untuk showroom, marketing, dan buyer.",page:Ui},{name:"public.catalog-alias",label:"Katalog Mobil Publik",path:"/public",description:"Halaman katalog mobil lama yang tetap tersedia di #/public.",page:Bn},{name:"public.auth-landing",label:"Login / Register",path:"/auth",description:"Halaman autentikasi publik untuk buyer, showroom, admin, dan marketing.",page:qn}]);function Oc(){return it.map(({name:a,label:e,path:t,description:n})=>({name:a,label:e,path:t,description:n}))}function bl(a=""){return it.find(e=>e.name===a)??it.find(e=>e.name===Gi)}function Kc(){let a=M.get("working.adminWebConfig.config.data",null),e=M.get("snapshot.admin.webConfig.data",null),t=Un(),n=a?.landing_page_route_name??e?.landing_page_route_name??t?.landingPage?.routeName??t?.landing_page_route_name??"";return bl(n)?.name??Gi}export{Vt as a,Ba as b,Qa as c,or as d,an as e,zl as f,Rl as g,en as h,dn as i,Yl as j,Xl as k,ln as l,he as m,Ll as n,ae as o,Wn as p,Re as q,Bn as r,qn as s,Yn as t,Xn as u,Qn as v,Xe as w,Tp as x,Rp as y,ai as z,w as A,ni as B,Op as C,Kp as D,ls as E,ws as F,$s as G,et as H,de as I,m as J,wi as K,Si as L,Mi as M,Ei as N,Pi as O,Bi as P,Ni as Q,Ti as R,Ui as S,Oc as T,bl as U,Kc as V};
