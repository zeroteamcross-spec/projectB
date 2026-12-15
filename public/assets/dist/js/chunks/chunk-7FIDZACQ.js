import{a as Y}from"./chunk-THTGZPTB.js";import{b as ve,c as ee,d as at,h as ot,i as Ke,j as it}from"./chunk-2NVZ7CSD.js";import{b as de}from"./chunk-47VTAUQ3.js";import{a as Ia,b as Oa,e as Ga,f as xe,g as tt,h as nt,i as b,j as rt,k as Ue}from"./chunk-MTBDGWIP.js";import{b as Fa,c as Ha,e as Da,g as Ua,i as Ka,m as ke,p as _e,q as ae}from"./chunk-DJ2PCAQH.js";import{a as Wa,c as Ja,e as Ya,f as Va,i as st,j as lt,k as ct,l as dt,m as pt,n as ut,p as mt}from"./chunk-N763R2S2.js";import{b as et}from"./chunk-ZSGW6YP2.js";import{a as He}from"./chunk-TGGEQAAX.js";import{a as De}from"./chunk-TGBH7JYR.js";import{$ as K,A as S,B as f,C as T,E as M,G as Q,L as qa,O as R,P as Xa,Q as Za,R as ye,_ as Qa,a as be,b as ja,c as Oe,d as Pa,e as Ba,g as ce,j as Ta,k,l as Ra,m as za,n as he,t as B,v as E,y as Fe}from"./chunk-H3KOP7LL.js";import{c as A}from"./chunk-Q3RS5IM2.js";var we={get(e,a=null){return k.get(`snapshot.${e}`,a)},set(e,a,t={}){k.patchState(`snapshot.${e}`,{data:a,fetchedAt:Date.now(),ttl:t.ttl??300,version:t.version??e,stale:!1},"snapshot:set")},markStale(e){let a=this.get(e,{});k.patchState(`snapshot.${e}`,{...a,stale:!0},"snapshot:stale")},clearRole(e){k.patchState(`snapshot.${e}`,{},"snapshot:clear-role")}};var gt={async listUsers(e={},a={}){let t=new URLSearchParams;Object.entries(e).forEach(([o,i])=>{i!=null&&i!==""&&t.set(o,String(i))});let n=t.toString()?`?${t.toString()}`:"",r=await A.get(`/admin/users${n}`,a);return{users:r.data?.users??[],meta:r.meta??{}}},async pendingUsers(e={},a={}){let t=new URLSearchParams;Object.entries(e).forEach(([o,i])=>{i!=null&&i!==""&&t.set(o,String(i))});let n=t.toString()?`?${t.toString()}`:"",r=await A.get(`/auth/pending-users${n}`,a);return{users:r.data?.users??[],meta:r.meta??{}}},async userDetail(e,a={}){return(await A.get(`/users/${encodeURIComponent(e)}`,a)).data?.user??null},async approveUsers(e=[],a={}){let t=await A.post("/auth/approve-users",{user_ids:e.map(n=>Number(n)).filter(n=>Number.isInteger(n)&&n>0)},a);return{approvedCount:t.data?.approved_count??0,userIds:t.data?.user_ids??[],blocked:t.data?.blocked??[]}},async listSettlements(e={},a={}){let t=new URLSearchParams;Object.entries(e).forEach(([o,i])=>{i!=null&&i!==""&&t.set(o,String(i))});let n=t.toString()?`?${t.toString()}`:"",r=await A.get(`/admin/affiliate-settlements${n}`,a);return{settlements:r.data?.settlements??[],meta:r.meta??{}}},async settlementDetail(e,a={}){return(await A.get(`/admin/affiliate-settlements/${encodeURIComponent(e)}`,a)).data?.settlement??null},async listAffiliateLedgers(e={},a={}){let t=new URLSearchParams;Object.entries(e).forEach(([o,i])=>{i!=null&&i!==""&&t.set(o,String(i))});let n=t.toString()?`?${t.toString()}`:"",r=await A.get(`/admin/affiliate-ledgers${n}`,a);return{ledgers:r.data?.ledgers??[],meta:r.meta??{}}},async createSettlement(e={},a={}){return(await A.post("/admin/affiliate-settlements",e,a)).data?.settlement??null},async updateSettlementStatus(e,a={},t={}){return(await A.patch(`/admin/affiliate-settlements/${encodeURIComponent(e)}/status`,a,t)).data?.settlement??null},async settleSettlement(e,a={},t={}){return(await A.post(`/admin/affiliate-settlements/${encodeURIComponent(e)}/settle`,a,t)).data?.settlement??null},async cancelSettlement(e,a={},t={}){return(await A.post(`/admin/affiliate-settlements/${encodeURIComponent(e)}/cancel`,a,t)).data?.settlement??null},async startAffiliateImpersonation(e,a={}){let t=await A.post(`/admin/affiliates/${encodeURIComponent(e)}/impersonate`,{reason:typeof a?.reason=="string"?a.reason.trim():""});return this.applyImpersonationContext(t.data),t},async startSellerImpersonation(e,a={}){let t=await A.post(`/admin/sellers/${encodeURIComponent(e)}/impersonate`,{reason:typeof a?.reason=="string"?a.reason.trim():""});return this.applyImpersonationContext(t.data),t},async startImpersonation(e,a={}){let t=String(a?.targetRole??"").trim();if(t==="seller")return this.startSellerImpersonation(e,a);if(t==="affiliate_admin")return this.startAffiliateImpersonation(e,a);let n=await A.post("/admin/impersonations",{target_user_id:Number(e),reason:typeof a?.reason=="string"?a.reason.trim():""});return this.applyImpersonationContext(n.data),n},async stopImpersonation(){let e=await A.post("/admin/impersonations/stop",{});return this.applyImpersonationContext(e.data),e},applyImpersonationContext(e={}){k.destroyWorkingState(),we.clearRole("admin"),we.clearRole("seller"),we.clearRole("affiliate_admin"),k.patchState("app.routeHydrateError",null,"impersonation:clear-hydrate-error"),k.patchState("ui.sidebarOpen",!1,"impersonation:close-sidebar"),k.patchState("ui.sidebarCollapsed",!1,"impersonation:expand-sidebar"),E.setContext({user:e?.user??null,actor:e?.actor??null,impersonation:e?.impersonation??null})}};var Un=Object.freeze({googleLoginDefaultEnabled:!0,showLegacyLoginLinks:!1});function Ge(e="buyer"){return`/google-login/${{buyer:"buyer",seller:"seller",admin:"admin",affiliate_admin:"affiliate",affiliate:"affiliate",public:"buyer"}[e]??"buyer"}`}function qe(e="buyer"){return Un.googleLoginDefaultEnabled?Ge(e):"/auth"}var G="public",Kn="admin",We="super_admin",ft={public:"/",buyer:"/buyer",seller:"/seller",admin:"/admin",super_admin:"/super-admin",affiliate_admin:"/affiliate",seller_staff:"/seller"};function Ti({auth:e}={}){return function({route:t,location:n}){if(!t)return pe(t);let r=e?.isAuthenticated?.()??!1,o=e?.user?.()??{},i=e?.role?.()??G;if(r&&!o.is_approved&&i==="seller"&&n.path!=="/google-login/complete"&&n.path!=="/daftar-showroom")return{type:"redirect",path:"/google-login/complete?status=pending_approval&role=seller",meta:{reason:"unapproved-seller-redirect"}};if(n.path==="/google-login")return i===We?pe(t):{type:"redirect",path:Je(),meta:{currentRole:i,blockedRouteName:t.name,blockedPath:n.path,reason:"google-login-chooser-restricted"}};if(t.authRequired)return!r||i===G?bt({route:t,location:n,requiredRole:t.role??i??G}):pe(t);let s=t.role??G;return s===G?pe(t):!r||i===G?bt({route:t,location:n,requiredRole:s}):t.ownerOnly&&i!=="seller"?ht({route:t,currentRole:i,requiredRole:"seller",fromPath:n.path}):!Gn(i,s)&&!qn(i,s)?ht({route:t,currentRole:i,requiredRole:s,fromPath:n.path}):pe(t)}}function Gn(e,a){return Array.isArray(a)?a.includes(e):e===a}function qn(e,a){return e===We||e===Kn&&a!==G}function pe(e){return{type:"allow",route:e}}function bt({route:e,location:a,requiredRole:t}){return{type:"redirect",path:Yn(t,a.path),meta:{requiredRole:t,blockedRouteName:e.name,blockedPath:a.path,reason:"unauthenticated"}}}function ht({route:e,currentRole:a,requiredRole:t,fromPath:n}){return{type:"redirect",path:Jn(a),meta:{currentRole:a,requiredRole:t,blockedRouteName:e.name,blockedPath:n,reason:"role-mismatch",message:Wn(a,t)}}}function Wn(e,a){let t=Array.isArray(a)?a[0]:a;return`Akun ${de(e)} tidak dapat membuka area ${de(t)}.`}function Jn(e){return ft[e]??ft.public}function Yn(e,a){let t=Array.isArray(e)?e[0]:e,n=t===G?qe("buyer"):Vn(t),r=new URLSearchParams;return r.set("from",a),`${n}?${r.toString()}`}function Vn(e){return Oe()===kt(e)?`/login/${kt(e)}`:Ge(e)}function kt(e){return e==="affiliate_admin"?"affiliate":e===We?"admin":e}var Xn=["admin","seller","affiliate"];function Je(){let e=Oe();return Xn.includes(e)?`/login/${e}`:qe("buyer")}var Zn=3e4,Ye=new Map,Se=new Map,ue={async list({page:e=1,limit:a=12,filters:t={},affiliateSlug:n="",showroomSlug:r=""}={},o={}){let i=xt(n),s=xt(r),l=null,c=null;if(i){let x=await f.activateAffiliateBySlug(i,o);if(!x)return{cars:[],meta:{}};l=x.sellerUserId}if(s){let x=await f.activateShowroomBySlug(s,o);if(!x)return{cars:[],meta:{}};c=x.id}let d=Object.fromEntries(Object.entries(t).filter(([x,C])=>x!=="brand_names"&&C!==""&&C!==null&&C!==void 0)),p=Array.isArray(t.brand_names)?[...new Set(t.brand_names.map(x=>String(x??"").trim()).filter(Boolean))]:[];p.length&&(d.brand_names=p.join(","));let u={page:yt(e,1),limit:yt(a,12),...d,listing_status:"published"};l?u.seller_user_id=l:c&&(u.showroom_id=c);let m=l||c?u:f.applyCatalogFilters(u),g=Qn({affiliateSlug:i,showroomSlug:s,filters:m}),_=er(g);if(_)return _;let v=Se.get(g);if(v)return v;let w=Fe.list(m,o).then(x=>(Ye.set(g,{data:x,expiresAt:Date.now()+Zn}),x));return o.signal||(Se.set(g,w),w.then(()=>Se.delete(g),()=>Se.delete(g))),w},async detail(e,a={}){let t=null,n=null;if(a.affiliateSlug){let p=await f.activateAffiliateBySlug(a.affiliateSlug,a);if(!p)return null;t=p.sellerUserId}if(a.showroomSlug){let p=await f.activateShowroomBySlug(a.showroomSlug,a);if(!p)return null;n=p.id}let r=null;try{r=await Fe.detail(e,a)}catch(p){if(p.status===404)return null;throw p}if(!r||t&&Number(r.seller_user_id)!==Number(t)||n&&Number(r.showroom_id)!==Number(n))return null;let o=String(r.listing_status??"").toLowerCase()==="published",i=["partial","completed"].includes(String(r.inspection_summary_status??"").toLowerCase()),[s,l]=await Promise.allSettled([o?Ia.listByCar(e,a):Promise.resolve([]),o&&i?Oa.byCar(e,a):Promise.resolve(null)]),c=s.status==="fulfilled"?s.value:[],d=l.status==="fulfilled"?l.value:null;return{car:{...r,images:c.length?c:r.images??[]},images:c,inspection:d}}};function xt(e){return String(e??"").trim().toLowerCase()}function yt(e,a){let t=Number(e);return Number.isFinite(t)&&t>0?Math.floor(t):a}function Qn({affiliateSlug:e="",showroomSlug:a="",filters:t={}}={}){return JSON.stringify({affiliateSlug:e,showroomSlug:a,filters:Ve(t)})}function Ve(e){return Array.isArray(e)?e.map(a=>Ve(a)):e&&typeof e=="object"?Object.fromEntries(Object.keys(e).sort().map(a=>[a,Ve(e[a])])):e}function er(e){let a=Ye.get(e);return a?a.expiresAt<=Date.now()?(Ye.delete(e),null):a.data:null}var ar={brand:{logoMark:"",logoWordmark:""},placeholders:{carCard:"",showroom:""},illustrations:{emptyState:""}};function Ee(e,a=""){let t=String(e??"").trim();return/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:t.split(".").reduce((n,r)=>n&&r in n?n[r]:a,ar)}var tr="/admin/design-studio-v2";function Ui({store:e=null,currentUser:a=null}={}){let n=(a??e?.get?.("auth.user",null)??null)?.role??e?.get?.("auth.role","public")??"public",r=!!e?.get?.("runtime.designStudioV2.enabled",!1),o=!!e?.get?.("runtime.designStudioV2.designMode",!1);return r&&o&&n==="super_admin"}function Ki(){return{href:tr,label:"Design Studio V2",icon:"sparkles"}}var nr="block h-auto w-auto max-h-12 max-w-[200px] object-contain";function _t(e,a=[],{markClass:t="",imageClass:n=nr,markLogoClass:r="flex w-full min-w-0 flex-1 items-center",iconName:o=null,iconClass:i="block h-5 w-5 leading-none",pakaiLogo:s=!0,logoUrlOverride:l="",tandaiNadaLogo:c=!1}={}){if(!e)return!1;e.replaceChildren();let d=l||S.uploadedLogoUrl,p=s?Ee(d):"",u=a.filter(Boolean);if(p){e.className=r,Ce(e);let m=document.createElement("img");return m.src=p,m.alt=l?"Logo showroom":S.appName,m.className=n,l&&(m.dataset.brandLogo="showroom",c&&Ga(m,p)),m.addEventListener("error",()=>{e.className=t,e.replaceChildren(B(o??S.logoIcon,{className:i})),u.forEach(Ce)},{once:!0}),e.append(m),u.forEach(rr),!0}return e.className=t,Ce(e),e.append(B(o??S.logoIcon,{className:i})),u.forEach(Ce),!1}function rr(e){e.hidden=!0,e.style.display="none"}function Ce(e){e.hidden=!1,e.style.removeProperty("display")}function vt({error:e=null,onDismiss:a=null}={}){if(!e)return null;let t=document.createElement("section");t.className=T.alert.error;let n=document.createElement("div");n.className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between";let r=document.createElement("div");r.className="grid gap-1";let o=document.createElement("p");o.className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",o.textContent="Route hydrate";let i=document.createElement("strong");i.className="text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",i.textContent="Hydrate route gagal";let s=document.createElement("p");s.className=T.alert.errorMeta,s.textContent=e.path?`Route: ${e.path}${e.routeName?` | ${e.routeName}`:""}`:"Route aktif gagal dihydrate.";let l=document.createElement("p");if(l.className="text-xs text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",l.textContent=e.message||"Terjadi kegagalan saat menyiapkan data page.",r.append(o,i,s,l),n.append(r),typeof a=="function"){let c=R({label:"Tutup",variant:"secondary",onClick:a});c.classList.add("w-fit"),n.append(c)}return t.append(n),t}var or="/google-login/buyer",wt="buyer_login_header_style",I=new Map,me=new Map;function z(e){let a=String(e??"").split(/[?#]/,1)[0].replace(/\/+$/,"");if(/^\/[^/]+\/login$/.test(a))return he(a);if(a!==or)return"";let t=new URLSearchParams(window.location.search).get("from");return he(t)||he(za())}function St(e){let a=z(e);return!!a&&(I.get(a)?.loading??!0)}function Xe(e){return I.get(z(e))?.logoUrl??""}function ns(e){let a=z(e);if(!a)return null;let t=I.get(a);return!t||t.loading?{loading:!0}:t.valid?{name:t.name,logoUrl:t.logoUrl,headerColor:t.headerColor}:null}function Et(e){return I.get(z(e))?.name??""}function Ct(e,a,t=null){let n=t??I.get(z(a));if(!n?.logoUrl&&!n?.name)return e.removeAttribute("data-buyer-login-header"),!1;ir();let r=Ja(n.headerColor)||Wa;return e.style.setProperty("--blh-bg",Va(r)),e.style.setProperty("--blh-fg",Ya(r)),e.setAttribute("data-buyer-login-header",""),!0}function ir(){if(document.getElementById(wt))return;let e=document.createElement("style");e.id=wt,e.textContent=`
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
  `,document.head.append(e)}function At(e){let a=z(e);return I.get(a)?.valid?a:""}function rs(e){let a=I.get(z(e));return a?.valid?a.slug:""}function Lt(e,a){let t=z(e);if(!t)return;let n=I.get(t);n&&!n.loading||(typeof a=="function"&&(me.has(t)||me.set(t,new Set),me.get(t).add(a)),!n&&(I.set(t,{loading:!0,valid:!1,logoUrl:""}),Xa(t).catch(()=>null).then(r=>{I.set(t,{loading:!1,valid:!!r,slug:String(r?.slug??"").trim(),name:String(r?.name??"").trim(),logoUrl:String(r?.header_logo_url??"").trim(),headerColor:String(r?.header_color??"").trim()});let o=[...me.get(t)??[]];me.delete(t),o.forEach(i=>i())})))}function Nt(e,a,{redirectTo:t="/admin"}={}){if(!e)return;let n=a?.get("auth.impersonation",null)??null;if(!n?.is_impersonating){e.classList.add("hidden"),e.replaceChildren();return}e.classList.remove("hidden");let r=document.createElement("div");r.id="global_impersonation_banner",r.className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--pb-warning)_42%,white)] bg-[color-mix(in_srgb,var(--pb-warning)_8%,white)] px-4 py-3 text-xs text-[color-mix(in_srgb,var(--pb-warning)_84%,black)] shadow-sm md:flex-row md:items-center md:justify-between";let o=document.createElement("div");o.className="grid min-w-0 gap-1";let s=String(n.impersonated_role??n.target?.role??"").trim()==="seller"?"Seller":"Marketing",l=n.target?.name??n.target?.email??s,c=n.actor?.name??n.actor?.email??"Admin",d=document.createElement("strong");d.className="break-words",d.textContent=`Anda sedang login sebagai ${s}: ${l}`;let p=document.createElement("span");p.className="break-words text-[color-mix(in_srgb,var(--pb-warning)_84%,black)]",p.textContent=`Admin asli: ${c}`;let u=document.createElement("button");u.id="global_impersonation_return_button",u.type="button",u.className=`${T.button.base} ${T.button.secondary}`,u.textContent="Kembali ke Admin",u.addEventListener("click",async()=>{u.disabled=!0,u.textContent="Memproses...";try{await gt.stopImpersonation(),M("Kembali ke akun admin.",{type:"success"}),ce(t)}catch(m){M(m.message||"Gagal menghentikan impersonation.",{type:"error"}),u.disabled=!1,u.textContent="Kembali ke Admin"}}),o.append(d,p),r.append(o,u),e.replaceChildren(r)}var sr=Object.freeze(["/daftar-showroom","/login/seller","/google-login/buyer"]),ea=new RegExp(`^(?:${Ra.join("|")})$`);function aa(e){let a=String(e??"").match(/^\/([^/]+)/);return a&&!ea.test(a[1])?a[1]:""}var Le="/contoh-katalog";function ta(e){return String(e??"").split("?",1)[0].replace(/\/+$/,"")===Le}var lr=Object.freeze(["cars","transactions","login"]);function cr(e){let a=String(e??"/").split("?",1)[0];if(a==="/"||a==="")return!!f.customDomainShowroomSlug();let t=a.replace(/^\/+|\/+$/g,"").split("/");if(t.length>2||t.some(r=>r==="")||!aa(a)||t.length===2&&lr.includes(t[1]))return!1;let n=String(f.invalidSlug()??"").toLowerCase();return!n||!t.some(r=>r.toLowerCase()===n)}var $t="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] bg-[linear-gradient(135deg,var(--pb-brand-primary),var(--pb-brand-accent),var(--pb-brand-secondary))] text-white leading-none shadow-[var(--pb-shadow-card)]",Ae=class{constructor({store:a}={}){this.store=a,this.root=null,this.outlet=document.createElement("main"),this.outlet.className=T.brand.page,this.headerNode=null,this.actionLink=null,this.bannerHost=null,this.alertHost=document.createElement("div"),this.alertHost.className="mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-6 2xl:max-w-[1240px]",this.unsubscribe=null}render(){return this.root||(this.root=document.createElement("div"),this.root.className=T.layout.publicRoot,Q(this.root,"shell.public.root"),this.headerNode=this.header(),this.outlet.className=T.layout.publicMain,this.mobileFooterContainer=document.createElement("div"),this.root.append(this.headerNode,this.alertHost,this.outlet,this.mobileFooterContainer),this.unsubscribe=this.store?.subscribe?.(()=>this.syncActionLink())??null,window.addEventListener("popstate",()=>this.syncActionLink())),this.syncActionLink(),this.renderHydrateAlert(),this.root}header(){let a=document.createElement("header");a.className="sticky top-0 z-30 border-b border-[var(--pb-border)] bg-[var(--pb-shell-public-header)] shadow-[var(--pb-shadow-soft)] backdrop-blur-xl",Q(a,"shell.public.header");let t=document.createElement("div");t.className="mx-auto flex min-w-0 w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 2xl:max-w-[1240px]";let n=document.createElement("a");n.href="/",n.className="flex min-w-0 flex-1 items-center gap-2.5 no-underline",this.brandLinkNode=n;let r=document.createElement("span"),o=document.createElement("span");o.className="grid min-w-0";let i=document.createElement("strong");i.className=`min-w-0 truncate text-sm font-bold tracking-normal ${T.text.gradientBrand}`,i.textContent=S.appName;let s=document.createElement("span");s.className="hidden text-[10px] font-medium text-[var(--pb-text-muted)] sm:block",s.textContent="Showroom mobil pilihan",o.append(i,s);let l=window.location.pathname||"/";jt(r,[o],l),n.append(r,o);let c=document.createElement("div");c.className="flex shrink-0 items-center gap-1.5 sm:gap-2";let d=document.createElement("a");return this.actionLink=d,d.className="inline-flex h-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] px-3 text-xs font-semibold text-[var(--pb-btn-secondary-text)] leading-none shadow-[var(--pb-shadow-soft)] transition hover:brightness-95",d.setAttribute("aria-label","Akun"),this.syncActionLink(),c.append(d),t.append(n,c),this.bannerHost=document.createElement("div"),this.bannerHost.id="public_impersonation_banner_host",this.bannerHost.className="mx-auto hidden w-full max-w-[1200px] px-4 pb-3 pt-2 sm:px-6 2xl:max-w-[1240px]",this.brandTitleNode=i,this.brandSubtitleNode=s,this.brandMarkNode=r,this.brandCopyNode=o,a.append(t),a.append(this.bannerHost),a}contentOutlet(){return this.outlet}syncActionLink(){let a=window.location.pathname||"/";if(f.syncBrandingFromPath(a),Lt(a,()=>this.syncActionLink()),!this.actionLink)return;let t=this.store?.get("auth.isAuthenticated",!1)??!1,n=this.store?.get("auth.role","public")??"public",r=t?br(n):Ze()??Qe();this.actionLink.style.display=!t&&dr()?"none":"",this.brandTitleNode&&(this.brandTitleNode.textContent=ra(a)||S.appName),this.brandSubtitleNode&&(this.brandSubtitleNode.textContent=S.appTagline||"Showroom mobil pilihan"),jt(this.brandMarkNode,[this.brandCopyNode],a),this.brandLinkNode&&(this.brandLinkNode.href=fr(a)),this.actionLink.href=r,this.actionLink.title=t?"Dashboard akun":"Masuk";let o=t&&r==="/buyer";this.actionLink.classList.toggle("w-10",t&&!o),this.actionLink.classList.toggle("px-0",t&&!o),this.actionLink.classList.toggle("px-3",!t||o);let i=this.headerNode?Ct(this.headerNode,a,ur(a)):!1;this.actionLink.replaceChildren(t?o?document.createTextNode("Back To Home"):B("user",{className:"block h-4 w-4 leading-none"}):document.createTextNode(i?"Masuk":"Login")),this.renderImpersonationBanner();let s=t&&n==="buyer",l=f.customDomainShowroomSlug()&&f.isCustomDomainShowroomPath(a),c=a==="/"&&!f.customDomainShowroomSlug(),d=/^\/(?:s|showrooms)\/[^/]+/.test(a)||!!aa(a)||!!l,p=ta(a),u=!Mt(a)&&(s||d||p);if(this.headerNode){let m=this.store?.get("auth.checked",!0)??!0;this.headerNode.classList.toggle("hidden",!m||t||c||cr(a)||p||Mt(a)),this.headerNode.classList.toggle("sm:block",!1)}if(this.mobileFooterContainer)if(this.mobileFooterContainer.replaceChildren(),u){let m=window.location.pathname||"/",g=et({activePath:m,...p?{resolveCatalogTarget:()=>Le}:{},onNavigate:v=>{if(!s){ce(Ze()??Qe());return}ce(v)}});this.mobileFooterContainer.append(g);let _=g.getBoundingClientRect().height;document.documentElement.style.setProperty("--pb-mobile-footer-height",`${_}px`)}else document.documentElement.style.setProperty("--pb-mobile-footer-height","0px")}dispose(){this.unsubscribe?.()}};function Mt(e){return/^\/(?:(?:google-)?login(?:\/|$)|[^/]+\/login\/?$)/.test(String(e??""))}function dr(){let e=window.location.pathname||"/",a=e.length>1?e.replace(/\/$/,""):e;return sr.includes(a)}function pr(){return S.logoIcon==="bell"?"brandMark":S.logoIcon}function na(){let e=f.activeShowroom(),a=String(e?.showroom?.header_logo_url??"").trim();if(a)return a;let t=f.activeAffiliate();return String(t?.showroom?.header_logo_url??"").trim()}function ra(e){if(z(e))return Xe(e)?"":Et(e);if(na()||!Ne(e))return"";let a=f.activeShowroom()||f.activeAffiliate();return String(a?.showroom?.name??"").trim()}function ur(e){let a=na(),t=ra(e);if(!a&&!t||z(e)||!Ne(e))return null;let n=f.activeShowroom()||f.activeAffiliate();return{logoUrl:a,name:t,headerColor:n?.showroom?.header_color}}var Pt=new Set(["cars","transactions","login"]);function mr(e){let a=String(e??""),t=f.customDomainShowroomSlug();if(t&&f.isCustomDomainShowroomPath(a))return t;let n=a.match(/^\/(?:showrooms|s)\/([^/]+)/);if(n)return n[1];let r=a.match(/^\/([^/]+)(?:\/([^/]+))?/);return r&&(!r[2]||Pt.has(r[2]))?aa(a):""}function gr(e){let a=String(e??""),t=a.match(/^\/(?:af|a)\/([^/]+)/);if(t)return t[1];let n=a.match(/^\/([^/]+)\/([^/]+)/);return n&&!ea.test(n[1])&&!Pt.has(n[2])?n[2]:""}function Ne(e){let a=mr(e).toLowerCase();if(a)return f.activeShowroom()?.slug?.toLowerCase?.()===a;let t=gr(e).toLowerCase();return t?f.activeAffiliate()?.slug?.toLowerCase?.()===t:!0}function jt(e,a,t){if(!e)return;let n=z(t)?St(t):!Ne(t);if(a.forEach(o=>{o&&(o.hidden=n,n?o.style.display="none":o.style.removeProperty("display"))}),n){e.className=$t,e.replaceChildren(),e.style.visibility="hidden";return}e.style.removeProperty("visibility");let r=!!ra(t);_t(e,a,{markClass:r?"pb-showroom-mark":$t,iconName:r?"carFront":pr(),pakaiLogo:!r,logoUrlOverride:na()||Xe(t)})}function fr(e){let a=At(e);return a||(Ne(e)?f.catalogPath():"/public")}function br(e){return e==="admin"?"/admin":e==="affiliate_admin"?"/affiliate":e==="seller"?"/seller":e==="buyer"?"/buyer":"/"}function Ze(){let e=window.location.pathname||"/",a=f.customDomainShowroomSlug();if(a&&f.isCustomDomainShowroomPath(e))return`/${encodeURIComponent(a)}/login`;let t=e.match(/^\/(?:s|showrooms)\/([^/]+)$/);if(t)return`/${t[1]}/login`;let n=e.match(/^\/([^/]+)$/);return n&&!ea.test(n[1])?`/${n[1]}/login`:null}function Qe(){return Je()}function oa(){return Ze()??Qe()}Ae.prototype.renderImpersonationBanner=function(){Nt(this.bannerHost,this.store,{redirectTo:"/admin"})};Ae.prototype.renderHydrateAlert=function(){if(!this.alertHost)return;let a=this.store?.get("app.routeHydrateError",null)??null,t=vt({error:a,onDismiss:()=>this.store?.patchState("app.routeHydrateError",null,"route:hydrate-error-dismiss")});this.alertHost.classList.toggle("hidden",!t),this.alertHost.replaceChildren(...t?[t]:[])};var hr=500,Pe=[],sa=new Set,ge=new Set,Bt=new Map,$e=new Map,ia=null,Me=!1,pa={enqueueCars(e=[],a={}){let t=String(a.affiliateSlug??"").trim(),n=String(a.showroomSlug??"").trim();(Array.isArray(e)?e:[]).forEach(o=>{let i=da(o?.id);!i||sa.has(i)||ge.has(i)||la(i)||(sa.add(i),Pe.push({id:i,affiliateSlug:t,showroomSlug:n}))}),je()},async detailOrFetch(e,a={}){let t=da(e),n=la(t);if(n)return ca(t,n),n;let r=await Tt(t,e,a);return ge.add(t),Rt(t,r),ca(t,r),r}};function je(){ia||Me||Pe.length===0||(ia=window.setTimeout(()=>{ia=null,kr()},hr))}async function kr(){if(Me||Pe.length===0){je();return}let e=Pe.shift();if(sa.delete(e.id),ge.has(e.id)||la(e.id)){je();return}Me=!0;try{if(e.affiliateSlug&&!xr(e.affiliateSlug)||e.showroomSlug&&!yr(e.showroomSlug))return;let a=await Tt(e.id,e.id,{affiliateSlug:e.affiliateSlug,showroomSlug:e.showroomSlug});ge.add(e.id),Rt(e.id,a),ca(e.id,a)}catch{}finally{Me=!1,je()}}function Tt(e,a,t={}){if($e.has(e))return $e.get(e);let n=ue.detail(a,t).finally(()=>{$e.delete(e)});return $e.set(e,n),n}function Rt(e,a){!e||!a||(ge.add(e),Bt.set(e,a))}function la(e){return e?Bt.get(e)??null:null}function ca(e,a){if(!e||!a)return;let t=k.get("app.currentRoute",null),n=da(t?.params?.id),r=String(t?.name??"");n!==e||!r.includes("car-detail")||k.patchState("working.publicCarDetail.detail",{data:a,hydratedAt:Date.now()},"public:car-detail-preload-hit")}function da(e){return String(e??"").trim()||""}function xr(e){let a=k.get("app.currentRoute",null),t=String(e??"").trim().toLowerCase();return t?String(a?.name??"").includes("affiliate")?String(a?.params?.marketingSlug??a?.params?.slug??"").trim().toLowerCase()===t:!1:!0}function yr(e){let a=k.get("app.currentRoute",null),t=String(e??"").trim().toLowerCase();return t?String(a?.name??"").includes("affiliate")?!1:String(a?.params?.slug??"").trim().toLowerCase()===t:!0}var Ft="pub-local-filter-modal";function ua({open:e=!1,filters:a={},options:t={},onApply:n=null,onClose:r=null,onReset:o=null}={}){let i=document.createElement("span");if(i.hidden=!0,!e)return vr(),i;_r();let s=document.createElement("section");s.id="pub_filter_modal_content",s.className="grid min-w-0 gap-5";let l={brands:Ar(a)};s.append(It("Merek",Ot(t.brands??[],"Semua merek").map(u=>({label:u.label,value:u.value,icon:"car",active:u.value===""?l.brands.length===0:l.brands.includes(u.value),onClick:(m,g)=>{u.value===""?l.brands=[]:l.brands=Lr(l.brands,u.value),Er(g,l.brands)}}))),It("Transmisi",Ot(t.transmissions??[],"Semua transmisi").map(u=>({label:u.label,value:u.value,icon:"sort",active:String(a.transmission??"")===u.value,onClick:(m,g)=>Cr(m,g)})),"transmission"),wr(a));let c=document.createElement("section");c.id="pub_filter_modal_actions",c.className="grid grid-cols-2 gap-3";let d=R({label:"Reset",variant:"secondary",onClick:()=>{ye({notify:!1}),o?.()},designHook:"shared.button.secondary"});d.id="pub_filter_reset_button",d.classList.add("w-full","min-h-11","px-4","py-2","text-xs");let p=R({label:"Terapkan",onClick:()=>{ye({notify:!1});let u=Sr(s);n?.({...u,brand_name:"",brand_names:[...l.brands],location_name:"",location_names:[]})},designHook:"shared.button.primary"});return p.id="pub_filter_apply_button",p.classList.add("w-full","min-h-11","px-4","py-2","text-xs"),c.append(d,p),s.append(c),Za(s,{key:Ft,title:"Filter Mobil",size:"lg",footer:null,panelId:"pub_filter_modal",headerId:"pub_filter_modal_header",bodyId:"pub_filter_modal_body",closeButtonId:"pub_filter_modal_close_button",onClose:r}),i}var zt="pb-public-filter-sheet-style";function _r(){if(document.getElementById(zt))return;let e=document.createElement("style");e.id=zt,e.textContent=`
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
  `,document.head.append(e)}function vr(){k.get("ui.modal",null)?.key===Ft&&ye({notify:!1})}function wr(e){let a=document.createElement("section");return a.className="grid gap-4",a.append(Ue({name:"min_price_cash",type:"number",label:"Harga minimum",value:e.min_price_cash??"",placeholder:"Contoh 100000000"}),Ue({name:"max_price_cash",type:"number",label:"Harga maksimum",value:e.max_price_cash??"",placeholder:"Contoh 300000000"})),a}function Sr(e){let a={transmission:"",location_name:"",min_price_cash:"",max_price_cash:""};return e.querySelectorAll("[data-filter-name]").forEach(t=>{t.dataset.active==="true"&&(a[t.dataset.filterName]=t.dataset.value??"")}),e.querySelectorAll("input").forEach(t=>{a[t.name]=t.value??""}),a}function It(e,a,t=""){let n=document.createElement("section");n.className="grid min-w-0 gap-3";let r=document.createElement("h3");r.className="text-xs font-black text-[var(--pb-text)]",r.textContent=e;let o=document.createElement("section");o.className="grid grid-cols-2 gap-2 sm:grid-cols-3";let i=[];return a.forEach(s=>{let l=document.createElement("button");l.type="button",l.className=ma(s.active),l.dataset.active=s.active?"true":"false",l.dataset.value=s.value??"",t&&(l.dataset.filterName=t),l.append(Nr({icon:s.icon}),$r("span","min-w-0 truncate text-left",s.label)),l.addEventListener("click",()=>s.onClick(l,i)),i.push(l),o.append(l)}),n.append(r,o),n}function ma(e){return e?"inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[color-mix(in_srgb,var(--pb-brand-primary)_30%,var(--pb-border))] bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-xs font-black text-[var(--pb-brand-secondary)]":"inline-flex min-w-0 items-center gap-2 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] px-3 py-2 text-xs font-bold text-[var(--pb-text-strong)] transition hover:bg-[var(--pb-surface-muted)]"}function Er(e,a){let t=new Set(a.map(String));e.forEach(n=>{let r=String(n.dataset.value??""),o=r===""?t.size===0:t.has(r);n.dataset.active=o?"true":"false",n.className=ma(o)})}function Cr(e,a){a.forEach(t=>{let n=t===e;t.dataset.active=n?"true":"false",t.className=ma(n)})}function Ar(e){if(Array.isArray(e?.brand_names))return[...new Set(e.brand_names.map(String).filter(Boolean))];let a=String(e?.brand_name??"");return a?[a]:[]}function Lr(e,a){let t=new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean));return t.has(a)?t.delete(a):t.add(a),[...t]}function Nr({icon:e="info"}={}){let a=document.createElement("span");return a.className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--pb-brand-secondary)]",a.append(B(e,{className:"h-4 w-4"})),a}function $r(e,a,t){let n=document.createElement(e);return n.className=a,n.textContent=t,n}function Ot(e,a){return[{value:"",label:a},...e.filter(Boolean).map(t=>({value:t,label:t}))]}var ga=[{value:"newest",label:"Terbaru"},{value:"promo",label:"Promo"},{value:"price-low",label:"Termurah"},{value:"mileage-low",label:"KM rendah"}];function Dt({user:e=null,showroom:a=null,slider:t=null,cars:n=[],loading:r=!1,loadFailed:o=!1,search:i="",filterCount:s=0,sort:l="newest",canLoadMore:c=!1,isLoadingMore:d=!1,headerNav:p=null,bodyTypes:u=null,filterRow:m=null,actions:g={}}={}){let _=document.createElement("section");_.id="pubm_page",_.className="byrm byrm--public",_.dataset.ds="catalog.mobile";let v=document.createElement("section");if(v.className="byrm-top",v.append(lt({search:i,actions:g,filterCount:s,placeholder:m?"Cari merk, tipe, atau model mobil":"Cari mobil impianmu",withFilter:!m})),m)v.append(mt({...m,extra:u?Ht({...u,onSelect:g.bodyType}):null,onOpenFilter:g.openFilter}));else if(u)v.append(Ht({...u,onSelect:g.bodyType}));else if(t){let $=document.createElement("section");$.className="byrm-slider",$.append(t),v.append($)}let w=document.createElement("section");w.className="byrm-body";let x=String(u?.active??""),C=ct({id:"pubm_catalog_section",title:i||s?"Hasil Pencarian":x?`Mobil ${Da(x)}`:"Koleksi Mobil"});return C.querySelector(".byrm-section__head")?.append(Mr({sort:l,onSort:g.sort})),o&&!n.length?C.append(_e("Katalog gagal dimuat")):r&&!n.length?C.append(pt(4)):n.length?(C.append(dt("pubm_catalog_grid",n,g)),C.append(jr({canLoadMore:c,isLoadingMore:d,onLoadMore:g.loadMore}))):C.append(ut(i||s||x?"Mobil tidak ditemukan. Ubah kata kunci atau filter untuk melihat mobil lainnya.":"Belum ada mobil di katalog showroom ini.")),w.append(C),_.append(st({user:e,showroom:a,actions:g,nav:p}),v,w),_}function Ht({active:e="",counts:a=null,onSelect:t}={}){let n=document.createElement("nav");return n.id="pubm_body_type_row",n.className="byrm-types",n.setAttribute("aria-label","Filter jenis mobil"),[{value:"",label:"Semua",icon:"list"},...Fa.filter(o=>o.always||o.value===e||!a||Number(a[o.value]??0)>0)].forEach(o=>{let i=o.value===e,s=document.createElement("button");s.type="button",s.id=`pubm_body_type_${o.value||"semua"}`,s.className=i?"byrm-type byrm-type--active":"byrm-type",s.setAttribute("aria-pressed",i?"true":"false");let l=document.createElement("span");l.className="byrm-type__icon",l.append(B(o.icon));let c=document.createElement("span");c.textContent=o.label,s.append(l,c),s.addEventListener("click",()=>{i||t?.(o.value)}),n.append(s)}),n}function Mr({sort:e,onSort:a}){let t=document.createElement("section");t.className="byrm-sort";let n=ga.find(l=>l.value===e)??ga[0],r=document.createElement("button");r.id="pubm_sort_button",r.type="button",r.className="byrm-section__link",r.textContent=`${n.label} >`,r.setAttribute("aria-haspopup","menu"),r.setAttribute("aria-expanded","false"),r.setAttribute("aria-label",`Urutkan: ${n.label}`);let o=document.createElement("section");o.className="byrm-sort__menu",o.setAttribute("role","menu"),o.hidden=!0;let i=()=>{o.hidden=!0,r.setAttribute("aria-expanded","false"),document.removeEventListener("pointerdown",s,!0)},s=l=>{t.contains(l.target)||i()};return ga.forEach(l=>{let c=document.createElement("button");c.type="button",c.className="byrm-sort__option",c.setAttribute("role","menuitemradio"),c.setAttribute("aria-checked",l.value===n.value?"true":"false"),c.textContent=l.label,c.addEventListener("click",()=>{i(),l.value!==n.value&&a?.(l.value)}),o.append(c)}),r.addEventListener("click",()=>{if(!o.hidden){i();return}o.hidden=!1,r.setAttribute("aria-expanded","true"),document.addEventListener("pointerdown",s,!0)}),t.append(r,o),t}function jr({canLoadMore:e,isLoadingMore:a,onLoadMore:t}){let n=document.createElement("section");if(n.className="byrm-more",!e){let o=document.createElement("p");return o.className="byrm-more__note",o.textContent="Semua mobil sudah ditampilkan.",n.append(o),n}let r=document.createElement("button");return r.id="pubm_load_more_button",r.type="button",r.className="byrm-more__button",r.disabled=a,r.textContent=a?"Memuat...":"Muat lebih banyak",r.addEventListener("click",()=>t?.()),n.append(r),n}var Xt="(max-width: 767px)";function Zt(){return typeof window<"u"&&!!window.matchMedia?.(Xt).matches}var Pr=`${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??""}images/landing/logo-carlynk-putih.webp`,ya="bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--pb-brand-accent)_22%,transparent),transparent_22%),radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_12%),linear-gradient(180deg,var(--pb-public-canvas-start)_0%,var(--pb-public-canvas-mid)_45%,var(--pb-public-canvas-end)_100%)]",Ut=[];function Qt({notFound:e=!1}={}){let a=null,t=null,n=null,r=!1,o=!1,i=()=>(n??(n=xe({id:"public_catalog_background_video_layer",fallbackClassName:ya,overlayClassName:"bg-black/35"})),n);return K({async bootstrap(s){f.syncRouteContext(s);let l=f.routeAffiliateSlug(s),c=f.routeShowroomSlug(s);l&&(await f.activateAffiliateBySlug(l).catch(()=>null),await f.redirectInactiveMarketingLink(s))||(c&&await f.activateShowroomBySlug(c).catch(()=>null),(l||c)&&ve()&&await ee.load().catch(()=>null))},mount(s){return a=document.createElement("div"),a.className="min-h-screen",te(a,s,{notFound:e,isLoadingMore:r,isRefreshing:o,getBackgroundVideoLayer:i}),tt.trackCurrentPage(),Gr(s),a},hydrate(s){te(a,s,{notFound:e,isLoadingMore:r,isRefreshing:o,getBackgroundVideoLayer:i})},bindEvents(s){t=k.subscribe((d,p)=>{Br(p)&&te(a,s,{notFound:e,isLoadingMore:r,isRefreshing:o,getBackgroundVideoLayer:i})});let l=window.matchMedia?.(Xt),c=()=>te(a,s,{notFound:e,isLoadingMore:r,isRefreshing:o,getBackgroundVideoLayer:i});return l?.addEventListener?.("change",c),()=>{t?.(),l?.removeEventListener?.("change",c)}},unmount(){b.setFilterOpen(!1)},dispose(){ka(a),n?.dispose?.(),n=null,t=null}})}function Br(e){let a=String(e??"");return a?a.startsWith("ui:")||a==="public:selected-car"||a==="public:scroll-save"||a==="public:scroll-consume"?!1:["auth.","auth:","favorites:","public:","public-context:","working:","snapshot:set","route:","app.route"].some(t=>a.startsWith(t)||a.includes(t)):!0}function te(e,a,t){if(!e)return;let n=Ur(a,t);if(e.__catalogRenderSignature===n)return;e.__catalogRenderSignature=n;let r=f.activeAffiliate(),o=f.activeShowroom(),i=f.routeAffiliateSlug(a),s=f.routeShowroomSlug(a),l=!!i,c=!!s,d=l&&f.invalidSlug()===i,p=c&&f.invalidSlug()===s,u=r||o;if(l||c){let L=f.inactiveShowroomContext();if(L.isInactive){ka(e),e.replaceChildren(nt({showroomName:L.showroomName}));return}}let m=b.get(),g=m.filters??{},_={affiliateSlug:i,showroomSlug:s,filters:g,page:m.page},v=b.cachedCatalog(_),w=b.snapshotCatalog({cars:[],meta:{}}),x=b.workingCatalog(null),$=ln(x??v??(l||c?{cars:[],meta:{}}:w),v,m.page),ie=k.get("working.publicCatalog.catalog.hydratedAt",0)??0,X=!!k.get("working.publicCatalog.catalog.data",null)?.loadFailed;ie&&$&&!X&&b.rememberCatalog($,_);let J=$?.meta??{},O=va($?.cars??[]),D=eo(ao(O,g),m.quickFilter),Z=Jr(O,Xr(),J);(i||s)&&Wr(g,$,{affiliateSlug:i,showroomSlug:s});let fe=Qr(J,D.length,m.page,m.limit),y=(!l||(r?.slug??"")===i)&&(!c||(o?.slug??"")===s),U=Yt(a),On=en(),$a=l||c,se=no(a),Ma=$a&&!d&&!p||se,Re=Ma&&Zt(),ze=d||p||Re?null:Dr(e,On,a,{isAffiliateRoute:l,isShowroomRoute:c,affiliateSlug:i,showroomSlug:s,affiliate:r});if(Ma){Tr(e,a,t,{activeContext:se?null:u,identity:se?ro():null,catalogTarget:se?Le:"",allowFavorites:!se,sliderNode:ze,filters:g,catalogState:m,cars:D,sourceCars:O,filterOptions:Z,canLoadMore:fe,loading:!y||!ie&&!v,loadFailed:X,affiliateSlug:i,showroomSlug:s,bodyTypes:Re?{active:String(g.body_type??""),counts:J.body_type_counts??null}:null,filterRow:Re?Yr(g):null});return}if($a&&!d&&!p&&(!y||!ie&&!v)){e.replaceChildren(Hr(g,m.quickFilter,Z,U?t.getBackgroundVideoLayer?.():null,U,u,{root:e,context:a,sliderNode:ze}));return}let le=document.createElement("div");le.className=U?"relative isolate min-h-screen overflow-x-clip bg-transparent":`relative isolate min-h-screen overflow-x-clip ${ya}`,Q(le,"catalog.page"),on(le,U?t.getBackgroundVideoLayer?.():null,rn());let Fn=E.isAuthenticated(),Hn=E.role(),Dn=Fn&&Hn==="buyer"&&Yt(a)||c||l,F=document.createElement("div");if(F.className=Dn?"relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-3 pb-28 pt-4 sm:gap-6 sm:px-6 sm:pb-32 sm:pt-6 md:pb-6 2xl:max-w-[1240px]":"relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 2xl:max-w-[1240px]",tn(F,e,a),u){let L=rt({affiliate:u,onClear:()=>{f.clear(),a.router.navigate("/public")}});L&&F.append(L)}if(d||p){let[L]=String(a?.path??window.location.pathname).split(/[?#]/,1)[0].split("/").filter(Boolean),Ie=!p&&L&&L!=="af"?`/${L}`:"";F.append(De({title:p?"Showroom tidak ditemukan":"Marketing tidak ditemukan",description:Ie?"Tautan marketing ini sudah tidak aktif. Anda tetap bisa melihat semua mobil di showroom ini.":"Tautan ini tidak aktif atau sudah tidak tersedia.",action:R({label:Ie?"Lihat Katalog Showroom":"Lihat Semua Mobil",onClick:()=>a.router.navigate(Ie||"/public")})}))}else F.append(Ke({filters:g,quickFilter:m.quickFilter,activeFilterCount:Be(g),options:Z,onSearch:L=>b.setFilters(L),onQuickFilter:L=>b.setQuickFilter(L),onOpenFilter:()=>b.setFilterOpen(!0)})),F.append(ze),F.append(nn({count:D.length,meta:J,affiliate:u})),F.append(Or(D.length,J,u),Fr({cars:D,router:a.router,isRefreshing:t.isRefreshing,loadFailed:X,showFavorite:(c||l)&&ve()}),qr({canLoadMore:fe,isLoadingMore:t.isLoadingMore,onLoadMore:()=>sn(e,a,t)}));le.append(F,ua({open:!!m.isFilterOpen,filters:g,options:Z,onApply:L=>{b.setFilterOpen(!1),b.setFilters(L)},onReset:()=>{b.resetFilters(),b.setFilterOpen(!1)},onClose:()=>b.setFilterOpen(!1)})),ka(e),e.replaceChildren(le),pa.enqueueCars(D,{affiliateSlug:i,showroomSlug:s})}function Tr(e,a,t,{activeContext:n,identity:r=null,catalogTarget:o="",allowFavorites:i=!0,sliderNode:s,filters:l,catalogState:c,cars:d,sourceCars:p,filterOptions:u,canLoadMore:m,loading:g,loadFailed:_=!1,affiliateSlug:v,showroomSlug:w,bodyTypes:x=null,filterRow:C=null}){let $=n?.showroom??null,ie=Number(n?.id??$?.id??0),X=E.isAuthenticated(),J=i&&ve(),O=a.router,D=y=>{b.saveScrollPosition(window.scrollY),b.setSelectedCar(y.id),O.navigate(f.carDetailPath(y.id))},Z=Dt({user:X?E.user():null,showroom:r??{id:ie,name:String($?.name??n?.name??"").trim(),logoUrl:String($?.header_logo_url??"").trim(),headerColor:String($?.header_color??"").trim()},slider:s,cars:d,loading:g,loadFailed:_,search:String(l.keyword??""),filterCount:Be(l),sort:c.quickFilter,canLoadMore:m,isLoadingMore:t.isLoadingMore,bodyTypes:x,filterRow:C?{...C,selects:C.selects.map(y=>({...y,onChange:U=>b.setFilters(y.toFilters(U))}))}:null,headerNav:Qa({activePath:a?.path??window.location.pathname,className:"byrm-header__nav",resolveCatalogTarget:()=>o||f.catalogPath(),onNavigate:y=>{if(!X||E.role()!=="buyer"){O.navigate(oa());return}O.navigate(y)}}),actions:{navigate:y=>O.navigate(y),login:()=>O.navigate(oa()),openCatalog:()=>window.scrollTo({top:0,behavior:"smooth"}),search:y=>b.setFilters({...l,keyword:String(y??"").trim()}),bodyType:y=>b.setFilters({...l,body_type:String(y??"")}),openFilter:()=>b.setFilterOpen(!0),sort:y=>b.setQuickFilter(y),openCar:D,loadMore:()=>sn(e,a,t),showPromo:!0,...J?{isFavorite:y=>ee.isFavorited(y.id),toggleFavorite:y=>ee.toggle(y.id).catch(U=>{M(U?.message||"Favorit gagal disimpan.",{type:"error",key:"favorite-toggle-error",dedupeMs:3e3})})}:{}}}),fe=ua({open:!!c.isFilterOpen,filters:l,options:u,onApply:y=>{b.setFilterOpen(!1),b.setFilters(y)},onReset:()=>{b.resetFilters(),b.setFilterOpen(!1)},onClose:()=>b.setFilterOpen(!1)});e.querySelectorAll(".pb-slider-banner").forEach(y=>{y!==s&&y.dispose?.()}),e.replaceChildren(Z,fe),g||pa.enqueueCars(d,{affiliateSlug:v,showroomSlug:w})}function en(){let e=k.get("working.publicCatalog.sliders.data",null),a=k.get("snapshot.public.slidersPublicHome.data",null),t=k.get("snapshot.public.slidersLandingHero.data",null),n=[...fa(e),...fa(a),...fa(t)],r=new Set,o=n.filter(i=>{let s=String(i?.id??i?.code??"");return!s||r.has(s)?!1:(r.add(s),!0)}).slice(0,5);return o.length?(Ut=o,o):Ut}function Rr(e,a,t=""){let n=t?`/${encodeURIComponent(t)}/${encodeURIComponent(a)}`:`/af/${encodeURIComponent(a)}`,r=String(e||"").trim();if(!r)return n;let o=an(r);return!o||o==="/"||o==="/public"?n:o.startsWith("/cars/")||o.startsWith("/transactions/")?`${n}${o}`:o.startsWith("/af/")||o.startsWith("/a/")?o:n}function zr(e,a){let t=`/${encodeURIComponent(a)}`,n=String(e||"").trim();if(!n)return t;let r=an(n);return!r||r==="/"||r==="/public"?t:r.startsWith("/cars/")||r.startsWith("/transactions/")?`/${encodeURIComponent(a)}${r}`:r.startsWith("/showrooms/")||r.startsWith("/s/")?r:t}function an(e){let a=String(e||"").trim();if(a.startsWith("#/"))return a.slice(1);if(a.startsWith("/#/"))return a.slice(2);if(a.startsWith("/"))return a.replace(/\/$/,"")||"/";try{let t=new URL(a,window.location.origin);if(t.hash.startsWith("#/"))return t.hash.slice(1);if(t.origin===window.location.origin||Ir(t.hostname))return t.pathname.replace(/\/$/,"")||"/"}catch{}return""}function Ir(e){let a=Ba(e),t=be(),n=t.default;return a?Object.keys(t).some(r=>t[r]===a)?!0:!!n&&a.endsWith(`.${n}`):!1}function fa(e){return Array.isArray(e)?e.filter(Boolean):Array.isArray(e?.sliders)?e.sliders.filter(Boolean):Array.isArray(e?.data?.sliders)?e.data.sliders.filter(Boolean):[]}function Or(e,a,t=null){let n=document.createElement("div");n.className="mt-1 rounded-[24px] border border-white/16 bg-white/10 px-4 py-3 backdrop-blur md:flex md:items-center md:justify-between xl:px-5",Q(n,"catalog.filter.toolbar");let r=document.createElement("div");r.className="";let o=document.createElement("h2");o.className="break-words text-xs font-bold tracking-normal text-[var(--pb-text-strong)]",o.textContent=t?.showroom?.name?`Mobil Pilihan ${t.showroom.name}`:"Mobil Pilihan Terbaik";let i=document.createElement("p");i.className="text-xs font-medium text-[var(--pb-text-muted)]";let s=document.createElement("a");return s.href=f.catalogPath(),s.className="hidden inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--pb-brand-accent)] no-underline",s.textContent="Semua >",r.append(o,i),n.append(r,s),n}function Fr({cars:e,router:a,isRefreshing:t,loadFailed:n=!1,showFavorite:r=!1}){if(t){let i=document.createElement("div");return i.className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3",i.append(ae({lines:4}),ae({lines:4}),ae({lines:4}),ae({lines:4})),i}if(!e.length&&n)return _e("Katalog gagal dimuat");if(!e.length)return De({title:"Mobil tidak ditemukan",description:"Ubah kata kunci atau filter untuk melihat katalog lainnya."});let o=document.createElement("div");return o.className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3",e.forEach(i=>{o.append(ot({car:i,showFavorite:r,isFavorite:r&&ee.isFavorited(i.id),onToggleFavorite:s=>ee.toggle(s.id).catch(l=>{M(l?.message||"Favorit gagal disimpan.",{type:"error",key:"favorite-toggle-error",dedupeMs:3e3})}),onOpenDetail:s=>{b.saveScrollPosition(window.scrollY),b.setSelectedCar(s.id),a.navigate(f.carDetailPath(s.id))}}))}),o}function Hr(e={},a="newest",t={},n=null,r=!1,o=null,{root:i=null,context:s=null,sliderNode:l=null}={}){let c=document.createElement("div");c.className=r?"relative isolate min-h-screen overflow-x-clip bg-transparent":`relative isolate min-h-screen overflow-x-clip ${ya}`,on(c,n,rn());let d=document.createElement("div");return d.className="relative z-10 mx-auto grid w-full max-w-[1200px] gap-5 px-4 py-4 sm:px-6 sm:py-6 2xl:max-w-[1240px]",tn(d,i,s),d.append(Ke({filters:e,quickFilter:a,options:t,activeFilterCount:Be(e)}),l??ha(),nn({count:0,meta:{},affiliate:o}),ae({lines:8})),c.append(d),c}function tn(e,a,t){let n=E.isAuthenticated(),r=E.role();if(!n||!["buyer","seller"].includes(r))return;let o=t?.path??"/",i=E.user(),s=JSON.stringify({activePath:o,role:r,user:[i?.id,i?.name,i?.full_name,i?.username,i?.email,i?.avatar_url,i?.photo_url,i?.profile_photo_url]}),l=a?.querySelector?.("#byrtx_desktop_top_nav"),c=l?.dataset.catalogHeaderSignature===s?l:it({activePath:o,brandLabel:r==="seller"?"Marketing":wa(i),brandIcon:r==="seller"?"showroom":"car",user:i,onNavigate:m=>t?.router?.navigate(m)});c.dataset.catalogHeaderSignature=s;let d={navigate:m=>t?.router?.navigate(m)},p=a?.querySelector?.("#byr_profile_header"),u=p?.dataset.catalogHeaderSignature===s?p:oo({user:i,actions:d});u.dataset.catalogHeaderSignature=s,e.append(c,u)}function Dr(e,a,t,{isAffiliateRoute:n,isShowroomRoute:r,affiliateSlug:o,showroomSlug:i,affiliate:s}={}){let l=JSON.stringify(a),c=e?.querySelector?.("#pubcat_slider_banner, #pubcat_slider_skeleton");if(c?.dataset.renderSignature===l)return c;c?.classList.contains("pb-slider-banner")&&c.dispose?.(),c?.remove?.();let d=a.length?at({sliders:a,idPrefix:"pubcat",context:"public",onNavigate:p=>t?.router?.navigate(p),resolveCtaUrl:p=>n?Rr(p,o,s?.showroom?.slug??""):r?zr(p,i):p,fallback:()=>ha()}):ha();return d.dataset.renderSignature=l,d}function Ur(e,a={}){let t=k.getState(),n=t.modules?.public?.catalog??{},r=t.modules?.public?.context??{},o=t.auth?.user??null;return JSON.stringify({path:e?.path,route:e?.name??e?.route?.name,auth:[t.auth?.isAuthenticated,t.auth?.role,o],publicContext:[r.mode,r.affiliate,r.showroom,r.invalidSlug],filters:[n.filters,n.quickFilter,n.page,n.limit,n.isFilterOpen],catalogData:[t.working?.publicCatalog?.catalog?.data,t.snapshot?.public?.catalog?.data],sliders:en(),favorites:t.runtime?.favorites,locations:[t.working?.publicCatalog?.masterLocation?.data,t.snapshot?.public?.masterLocation?.data],flags:[!!a.notFound,!!a.isLoadingMore,!!a.isRefreshing],mobile:Zt()})}function ha(){let e=document.createElement("section");e.id="pubcat_slider_skeleton",e.className="relative overflow-hidden rounded-[24px] border border-white/45 bg-white/20 shadow-[0_22px_58px_rgba(15,23,42,.10)] backdrop-blur",e.style.aspectRatio="16 / 5",e.setAttribute("aria-hidden","true");let a=document.createElement("span");a.className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.58),transparent)] animate-[pbPublicSliderShimmer_1.2s_infinite]";let t=document.createElement("span");t.className="absolute inset-4 grid grid-cols-[minmax(0,1fr)_34%] items-center gap-4";let n=document.createElement("span");n.className="grid gap-3",["h-4 w-24","h-8 w-3/4","h-4 w-1/2"].forEach(o=>{let i=document.createElement("span");i.className=`${o} rounded-full bg-white/55`,n.append(i)});let r=document.createElement("span");return r.className="h-full min-h-0 rounded-[18px] bg-white/45",t.append(n,r),e.append(a,t),Kr(),e}var Kt=!1;function Kr(){if(Kt||typeof document>"u")return;Kt=!0;let e=document.createElement("style");e.id="pubcat-slider-skeleton-style",e.textContent="@keyframes pbPublicSliderShimmer{100%{transform:translateX(100%)}}",document.head.append(e)}function Gr(e){let a=b.consumeScrollPosition();a!==null&&(e?.router?.tahanGulirSekali?.(),requestAnimationFrame(()=>{window.scrollTo({top:a,left:0,behavior:"instant"})}))}function qr({canLoadMore:e,isLoadingMore:a,onLoadMore:t}){let n=document.createElement("div");if(n.className="mt-6 grid gap-4 place-items-center",!e){let o=document.createElement("p");return o.className="text-xs text-[var(--pb-text-muted)]",o.textContent="Semua mobil yang cocok sudah ditampilkan.",n.append(o,Gt()),n}let r=R({label:a?"Memuat...":"Muat lebih banyak",variant:"secondary",disabled:a,onClick:t,designHook:"catalog.load_more.button"});return r.classList.add("w-full","xsm:w-auto","px-6","py-3"),n.append(r,Gt()),n}function nn({count:e,meta:a,affiliate:t}){return""}function rn(){let e=document.createElement("div");return e.className="pointer-events-none absolute inset-0",e.innerHTML=`
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(255,255,255,0.18)_0,transparent_2px),radial-gradient(circle_at_72%_18%,rgba(255,255,255,0.14)_0,transparent_2px),radial-gradient(circle_at_36%_42%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_83%_34%,rgba(255,255,255,0.14)_0,transparent_2px),radial-gradient(circle_at_22%_62%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_64%_72%,rgba(255,255,255,0.12)_0,transparent_2px),radial-gradient(circle_at_48%_88%,rgba(255,255,255,0.14)_0,transparent_2px)] bg-[length:100%_100%] opacity-70"></div>
  `,e}function on(e,...a){a.filter(Boolean).forEach(t=>e.append(t))}function ka(e){Array.from(e?.querySelectorAll?.(".pb-slider-banner")??[]).forEach(t=>t.dispose?.())}function Gt(){let e=document.createElement("div");return e.className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-medium text-[var(--pb-text-muted)]",["Inspeksi jelas","Harga terarah","Support cepat"].forEach(a=>{let t=document.createElement("span");t.className="inline-flex items-center gap-2";let n=document.createElement("span");n.className="h-2 w-2 rounded-full bg-[var(--pb-brand-primary)]";let r=document.createElement("span");r.textContent=a,t.append(n,r),e.append(t)}),e}async function sn(e,a,t){t.isLoadingMore=!0,te(e,a,t);try{let n=f.routeAffiliateSlug(a),r=f.routeShowroomSlug(a),o=b.page()+1,i={affiliateSlug:n,showroomSlug:r,filters:b.filters(),page:b.page()},s=b.cachedCatalog(i),l=ln(b.workingCatalog(null)??s??{cars:[],meta:{}},s,b.page()),c=await ue.list({page:o,limit:b.limit(),filters:b.filters(),affiliateSlug:n,showroomSlug:r});b.incrementPage(),b.setWorkingCatalog({cars:[...l?.cars??[],...c?.cars??[]],meta:c?.meta??l?.meta??{},brandKey:l?.brandKey??""})}catch(n){M(n.message||"Gagal memuat mobil tambahan.",{type:"error"})}finally{t.isLoadingMore=!1,te(e,a,t)}}function ln(e,a,t){if(!e||!a||Number(t)<=1)return e;let n=Array.isArray(e.cars)?e.cars:[],r=Array.isArray(a.cars)?a.cars:[];if(r.length<=n.length)return e;let o=new Set(n.map(i=>String(i?.id??"")));return{...a,...e,cars:[...n,...r.filter(i=>!o.has(String(i?.id??"")))]}}function Be(e){return Object.entries(e).reduce((a,[t,n])=>t==="keyword"||t==="brand_name"||t==="location_name"||t==="body_type"?a:t==="brand_names"&&Array.isArray(n)||t==="location_names"&&Array.isArray(n)?a+n.filter(Boolean).length:n!==""&&n!==null&&n!==void 0?a+1:a,0)}var ba="";function qt(e){return _a(e).map(a=>a.trim().toLowerCase()).filter(Boolean).sort().join(",")}function Wr(e,a,{affiliateSlug:t,showroomSlug:n}){let r=qt(e);if(r===String(a?.brandKey??""))return;let o=`${n}|${t}|${r}`;ba!==o&&(ba=o,ue.list({page:1,limit:b.limit(),filters:{brand_names:_a(e)},affiliateSlug:t,showroomSlug:n}).then(i=>{ba!==o||qt(b.filters())!==r||b.setWorkingCatalog({cars:i?.cars??[],meta:i?.meta??{},brandKey:r})}).catch(i=>{i?.name!=="AbortError"&&M(i?.message||"Mobil untuk merek ini gagal dimuat.",{type:"error",key:"catalog-brand-filter"})}))}function Jr(e,a=null,t={}){e=va(e);let n=Array.isArray(t?.brand_options)?t.brand_options.map(r=>String(r?.name??"").trim()).filter(Boolean):[];return{brands:n.length?n:Wt(e.map(r=>r.brand_name)),transmissions:Wt(e.map(r=>r.transmission)),locations:Zr(a)}}function Yr(e){return{hiddenCount:Be(e),selects:[]}}function Vr(e={}){return/^\d{4}/.exec(String(e.registration_date??""))?.[0]??""}function Wt(e){return[...new Set(e.filter(Boolean))].sort()}function Xr(){return ke.normalizeLocationMaster(k.get("working.publicCatalog.masterLocation.data",null)??k.get("snapshot.public.masterLocation.data",null))}function Zr(e){return(e?.data?.cities??[]).filter(a=>a.status==="active").map(a=>cn(a.name)).filter(Boolean).sort((a,t)=>a.localeCompare(t))}function cn(e){return String(e??"").trim().replace(/^kabupaten\s+/i,"")}function Qr(e,a,t,n){return e?.total?a<Number(e.total):a>=t*n}function eo(e,a){let t=[...e];return a==="promo"?t.filter(n=>Number(n.price_discount??0)>0&&Number(n.price_discount)<Number(n.price_cash??0)):a==="price-low"?t.sort((n,r)=>xa(n)-xa(r)):a==="mileage-low"?t.sort((n,r)=>Number(n.mileage_km??999999999)-Number(r.mileage_km??999999999)):t.sort((n,r)=>{let o=Date.parse(n.published_at??n.created_at??"")||Number(n.id??0);return(Date.parse(r.published_at??r.created_at??"")||Number(r.id??0))-o})}function ao(e,a={}){let t=String(a.keyword??"").trim().toLowerCase(),n=_a(a).map(d=>d.toLowerCase()),r=String(a.transmission??"").trim().toLowerCase(),o=to(a).map(Jt),i=Number(a.min_price_cash??0),s=Number(a.max_price_cash??0),l=String(a.body_type??"").trim().toLowerCase(),c=String(a.year??"").trim();return va(e).filter(d=>{let p=[d.brand_name,d.model_name,d.sub_model_name,d.location_name,d.transmission].filter(Boolean).join(" ").toLowerCase(),u=xa(d);return!(t&&!p.includes(t)||n.length>0&&!n.includes(String(d.brand_name??"").toLowerCase())||r&&String(d.transmission??"").toLowerCase()!==r||o.length>0&&!o.includes(Jt(d.location_name))||i>0&&u<i||s>0&&u>s||c&&Vr(d)!==c||l&&String(d.body_type||Ha).toLowerCase()!==l)})}function _a(e){if(Array.isArray(e?.brand_names))return[...new Set(e.brand_names.map(String).filter(Boolean))];let a=String(e?.brand_name??"");return a?[a]:[]}function to(e){if(Array.isArray(e?.location_names))return[...new Set(e.location_names.map(String).filter(Boolean))];let a=String(e?.location_name??"");return a?[a]:[]}function Jt(e){return cn(e).replace(/^kota\s+/i,"").toLowerCase()}function va(e=[]){return(Array.isArray(e)?e:[]).filter(a=>["published","view_sold"].includes(String(a?.listing_status??"").toLowerCase()))}function xa(e){let a=Number(e.price_discount??0),t=Number(e.price_cash??0);return a>0&&a<t?a:t}function no(e){return String(e?.name??e?.route?.name??"")==="public.example-catalog"||ta(e?.path)}function ro(){return{id:0,name:S.appName,logoUrl:Pr,headerColor:""}}function Yt(e){let a=String(e?.name??e?.route?.name??""),t=String(e?.path??"");return a==="public.catalog"||a==="public.catalog-alias"||t==="/"&&!f.customDomainShowroomSlug()||t==="/public"}function oo({user:e,actions:a}){let t=document.createElement("header");t.id="byr_profile_header",t.className="relative flex min-w-0 items-start justify-between gap-3 px-1 py-1 md:hidden",t.dataset.ds="buyer.dashboard.profile_header";let n=document.createElement("section");n.className="flex min-w-0 flex-1 items-start gap-3";let r=document.createElement("button");r.id="byr_mobile_menu_button",r.type="button",r.hidden=!0,r.className="hidden",r.setAttribute("aria-hidden","true"),r.setAttribute("aria-label","Open menu"),r.append(B("bars",{className:"block h-5 w-5 leading-none"})),n.append(r,io(e));let o=document.createElement("section");return o.className="relative z-20 inline-flex shrink-0 items-center justify-end gap-2",o.append(qa({idPrefix:"byr_mobile",compact:!0,onNavigate:a.navigate,withBackdrop:!0}),so({user:e,actions:a,compact:!0})),t.append(n,o),t}function io(e){let a=wa(e)||"User",t=document.createElement("section");t.className="grid min-w-0 gap-0.5";let n=document.createElement("h1");return n.className="truncate text-lg font-black leading-tight tracking-normal text-[var(--pb-text-strong)]",n.textContent=` ${a}`,t.append(n,co("p","truncate text-[5] font-semibold text-[var(--pb-text-muted)]","Selamat datang kembali!")),t}function wa(e={}){return e.name??e.full_name??e.username??e.email?.split("@")[0]??"User"}function Vt(e={}){return wa(e).split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0]?.toUpperCase()).join("")||"U"}function so({user:e,actions:a,compact:t=!1}={}){let n=document.createElement("button");n.type="button",n.className=t?"inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]":"inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",n.setAttribute("aria-label","Buka profil buyer"),n.title="Profil",n.addEventListener("click",()=>a?.navigate?.("/profile"));let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(r){let o=document.createElement("img");return o.src=lo(r),o.alt="Avatar buyer",o.loading="lazy",o.className="block h-full w-full object-cover",o.addEventListener("error",()=>{n.textContent=Vt(e)},{once:!0}),n.append(o),n}return n.textContent=Vt(e),n}function lo(e){let a=String(e??"").trim();return a?/^(https?:|data:|blob:)/.test(a)||a.startsWith("/")?a:`/storage/${a.replace(/^\/+/,"")}`:""}function co(e,a,t){let n=document.createElement(e);return n.className=a,n.textContent=t??"",n}var po={brand:{appName:"BeliMobil",shortMark:"BM",tagline:"Jual beli mobil terpercaya",logoIcon:"brandMark",logoMarkAsset:"brand.logoMark"},contact:{whatsapp:""},colors:{primary:"#1e81b0",secondary:"#17698f",accent:"#eab676",pageBg:"#faf4ed",surface:"#ffffff",surfaceMuted:"#faf4ed",inset:"#f5ece1",text:"#1c1917",textStrong:"#2f2a26",textMuted:"#6f665e",border:"#e7dccd",borderStrong:"#d8c9b4",overlay:"rgba(28, 25, 23, 0.55)",success:"#15803d",warning:"#b45309",danger:"#b91c1c",info:"#1e81b0",publicCanvasStart:"#ffffff",publicCanvasMid:"#faf4ed",publicCanvasEnd:"#f5ece1"},shell:{publicHeaderBg:"rgba(255, 255, 255, 0.92)",appHeaderBg:"rgba(255, 255, 255, 0.95)",sidebarStart:"#1e81b0",sidebarEnd:"#17698f",navActiveBg:"rgba(255, 255, 255, 0.18)",navText:"#ffffff"},button:{primaryFrom:"#15803d",primaryTo:"#1a9a49",secondaryBg:"#ffffff",secondaryText:"#17698f",ghostText:"#17698f"},surface:{cardBg:"#ffffff",cardBorder:"#e7dccd",panelBg:"#ffffff",insetBg:"#faf4ed"},form:{searchBg:"#ffffff",inputBg:"#ffffff",controlBorder:"#d8c9b4",focus:"#1e81b0",chipBg:"#ffffff",chipText:"#4a423b",chipActiveFrom:"#1e81b0",chipActiveTo:"#17698f"},state:{emptyBg:"#ffffff",errorBg:"#ffffff",errorBorder:"#f0c9c9",badgeNeutralBg:"#f3ece3"},layout:{spacingScale:1,radiusScale:1,shadowDepth:1}},dn=globalThis.__PROJECTB_THEME_DEFAULTS__?typeof structuredClone=="function"?structuredClone(globalThis.__PROJECTB_THEME_DEFAULTS__):JSON.parse(JSON.stringify(globalThis.__PROJECTB_THEME_DEFAULTS__)):po;function pn(){return Ta(globalThis.__PROJECTB_GET_THEME__?.()??globalThis.__PROJECTB_THEME__??dn)}var un={public:"/",buyer:"/buyer",seller:"/seller",admin:"/admin",affiliate_admin:"/affiliate"},j={async loginForRole(e,a){let t=await Y.login(a),n=Y.user()?.role??"public";if(n!==e){await Y.logout();let r=new Error(this.roleMismatchMessage(e,n));throw r.code="ROLE_MISMATCH",r.selectedRole=e,r.actualRole=n,r}return t},login(e){return Y.login(e)},async registerForRole(e,a){if(!this.canRegisterRole(e))throw new Error(`Registrasi ${this.roleLabel(e)} tidak tersedia dari halaman ini.`);return await Y.register({...a,role:e}),e!=="buyer"?{authenticated:!1}:(await this.loginForRole(e,{email:a.email,password:a.password}),{authenticated:!0})},logout(){return Y.logout()},supportedRoles(){return["buyer","seller","admin","affiliate_admin"]},normalizeRole(e){return this.supportedRoles().includes(e)?e:"buyer"},normalizeAuthMode(e){return e==="register"?"register":"login"},canRegisterRole(e){return e==="buyer"},registerPathForRole(e){return e==="seller"?"/daftar-showroom":null},homeForRole(e){return un[e]??un.public},canOpenPath(e,a){return!a||typeof a!="string"?!1:e==="admin"?a==="/admin"||a.startsWith("/admin/"):e==="affiliate_admin"?a==="/affiliate"||a.startsWith("/affiliate/"):e==="buyer"?a==="/buyer"||a.startsWith("/buyer/"):e==="seller"?a==="/seller"||a.startsWith("/seller/"):a==="/"||a.startsWith("/cars/")||a.startsWith("/transactions/")},resolveAfterLogin({selectedRole:e,actualRole:a,fromPath:t}){return a===e&&this.canOpenPath(a,t)?t:this.homeForRole(a)},roleMismatchMessage(e,a){return`Akun ${this.roleLabel(a)} tidak bisa masuk lewat jalur ${this.roleLabel(e)}.`},roleLabel(e){return de(e)},roleCopy(e){return e==="seller"?{title:"Masuk sebagai showroom",description:"Kelola showroom, listing, dan transaksi."}:e==="admin"?{title:"Masuk sebagai admin",description:"Pantau user, approval, dan operasional."}:e==="affiliate_admin"?{title:"Masuk sebagai marketing",description:"Pantau aktivitas, ledger, dan settlement."}:{title:"Masuk sebagai buyer",description:"Lanjutkan transaksi dan pembayaran."}}};function mn(e,a){let t=String(e??"").trim();return t.includes("@")?{email:t,password:a}:{buyer_username:t.toLowerCase(),password:a}}var uo=[{role:"buyer",label:"Buyer",icon:"transaction",futureCopy:"Transaksi dan pembayaran."},{role:"seller",label:"Showroom",icon:"showroom",futureCopy:"Showroom dan listing."},{role:"admin",label:"Admin",icon:"dashboard",futureCopy:"Operasi dan approval."},{role:"affiliate_admin",label:"Marketing",icon:"affiliate",futureCopy:"Aktivitas dan komisi."}],mo=Object.freeze({seller:"seller",admin:"admin",affiliate_admin:"affiliate"}),H=!1,go="bg-[radial-gradient(circle_at_12%_10%,color-mix(in_srgb,var(--pb-brand-primary)_18%,transparent),transparent_32%),radial-gradient(circle_at_88%_18%,color-mix(in_srgb,var(--pb-brand-accent)_16%,transparent),transparent_30%),linear-gradient(135deg,#faf4ed,#f8fafc_44%,#eaf4f9)]";function bn(){let e=null,a=null,t={selectedRole:"buyer",authMode:"login",isSubmitting:!1,error:""},n=()=>(a??(a=xe({id:"auth_background_video_layer",fallbackClassName:go,overlayClassName:"bg-white/42"})),a);return t.getBackgroundVideoLayer=n,K({bootstrap(r){t.selectedRole=j.normalizeRole(r.query.role),t.authMode=j.normalizeAuthMode(r.query.mode),t.error="",t.isSubmitting=!1},mount(r){return e=document.createElement("div"),e.className="relative isolate min-h-screen overflow-hidden bg-transparent",q(e,r,t,n),e},hydrate(r){q(e,r,t,n)},dispose(){a?.dispose?.(),a=null}})}function q(e,a,t,n=null){if(!e)return;let r=E.role(),o=Sa(a.query.from),i=mo[t.selectedRole];if(i&&!E.isAuthenticated()&&be()[i]){a.router.navigate(`/login/${i}`);return}let s=document.createElement("main");s.id="hr_auth_frame",s.className=H?"relative z-10 mx-auto grid min-h-screen w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,430px)] lg:items-center":"relative z-10 mx-auto grid min-h-screen w-full items-center justify-items-center px-4 py-6 sm:px-6 sm:py-10 lg:justify-items-end lg:px-10";let l=document.createElement("div");l.className=H?"grid gap-5":"hidden",H||l.setAttribute("aria-hidden","true"),l.append(ho({requestedPath:o}),ko({selectedRole:t.selectedRole,onChange:p=>{t.selectedRole=p,j.canRegisterRole(p)||(t.authMode="login"),t.error="",q(e,a,t)}}));let c=document.createElement("aside");if(c.className="grid w-full max-w-[460px] gap-4",c.append(bo(a.router)),E.isAuthenticated()){let p=j.resolveAfterLogin({selectedRole:r,actualRole:r,fromPath:o});c.append(fo(j.roleLabel(r))),window.setTimeout(()=>{E.isAuthenticated()&&a.router.navigate(p)},0)}else c.append(xo({selectedRole:t.selectedRole,authMode:t.authMode,requestedPath:o,isSubmitting:t.isSubmitting,error:t.error,onModeChange:p=>{t.authMode=p,t.error="",q(e,a,t)},onLogin:p=>So(p,a,t,e),onRegister:p=>Eo(p,a,t,e),onNavigate:p=>a?.router?.navigate(p)}));s.append(l,c);let d=n?.()??t.getBackgroundVideoLayer?.();e.replaceChildren(...[d,s].filter(Boolean)),wo(s)}function fo(e){let a=document.createElement("section");a.id="hr_auth_redirecting_section",a.className="grid gap-2 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 px-5 py-6 text-center shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl";let t=document.createElement("p");t.className="text-xs font-black text-gray-900",t.textContent="Sesi Anda masih aktif";let n=document.createElement("p");return n.className="text-xs leading-6 text-gray-600",n.textContent=`Mengarahkan ke dashboard ${e}...`,a.append(t,n),a}function bo(e){let a=R({label:"Kembali ke landing page",variant:"secondary",onClick:()=>e.navigate("/")});return a.id="hr_auth_back_landing_button",a.classList.add("justify-self-start","rounded-full","px-4","shadow-sm","backdrop-blur","transition","duration-200","hover:-translate-y-0.5"),a}function ho({requestedPath:e}){let a=document.createElement("section");a.id="hr_auth_brand_section",a.hidden=!H,a.setAttribute("aria-hidden",String(!H)),a.className=H?"relative overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/70 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:p-8":"hidden";let t=document.createElement("div");t.className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_20%,transparent)] blur-3xl";let n=document.createElement("div");n.className="relative grid max-w-xl gap-5";let r=document.createElement("div");r.className="grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--pb-brand-primary),var(--pb-brand-accent))] text-base font-black text-white shadow-[0_16px_40px_rgba(30,129,176,0.28)] transition duration-200 hover:scale-[1.02]",r.textContent="BM";let o=document.createElement("h1");o.className="max-w-lg text-3xl font-black leading-[0.98] tracking-[-0.04em] text-gray-950 sm:text-4xl",o.textContent="Masuk dengan akun yang tepat.";let i=document.createElement("p");i.className="max-w-md text-xs leading-6 text-gray-600 sm:text-sm",i.textContent=e?"Pilih level user, lalu lanjutkan ke halaman tujuan.":"Satu pintu untuk buyer, showroom, admin, dan marketing.";let s=document.createElement("div");return s.className="flex flex-wrap gap-2 text-[10px] font-semibold text-gray-600",["Cepat","Aman","Ringkas"].forEach((l,c)=>{let d=document.createElement("span");d.className="rounded-full border border-[var(--pb-card-border)] bg-white/75 px-3 py-1 shadow-sm",d.textContent=l,d.id=`hr_auth_brand_pill_${c+1}`,s.append(d)}),n.append(r,o,i,s),a.append(t,n),a}function ko({selectedRole:e,onChange:a}){let t=document.createElement("section");return t.id="hr_auth_role_section",t.hidden=!H,t.setAttribute("aria-hidden",String(!H)),t.className=H?"grid gap-3 sm:grid-cols-2":"hidden",uo.forEach(n=>{let r=document.createElement("button");r.id=`hr_auth_role_${n.role}_button`,r.type="button",r.className=n.role===e?"group grid gap-3 rounded-[1.35rem] border border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] bg-white/90 p-4 text-left shadow-[0_18px_45px_rgba(30,129,176,0.16)] ring-2 ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)] transition duration-200 hover:-translate-y-0.5":"group grid gap-3 rounded-[1.35rem] border border-[var(--pb-card-border)] bg-white/65 p-4 text-left shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]",r.addEventListener("click",()=>a(n.role));let o=document.createElement("div");o.className="flex items-center gap-3";let i=document.createElement("div");i.className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pb-brand-primary)_12%,white),color-mix(in_srgb,var(--pb-brand-accent)_16%,white))] text-[var(--pb-brand-secondary)] shadow-sm transition duration-200 group-hover:scale-105",i.append(B(n.icon,{className:"h-5 w-5"}));let s=document.createElement("div");s.className="grid gap-1";let l=document.createElement("strong");l.className="text-xs font-black text-gray-950",l.textContent=n.label;let c=document.createElement("span");c.className="text-[10px] leading-5 text-gray-500",c.textContent=n.futureCopy,s.append(l,c),o.append(i,s);let d=document.createElement("span");d.className=n.role===e?"w-fit rounded-full bg-[color-mix(in_srgb,var(--pb-brand-accent)_28%,white)] px-2.5 py-1 text-[10px] font-bold text-[var(--pb-brand-secondary)]":"w-fit rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-gray-500",d.textContent=n.role===e?"Aktif":"Pilih",r.append(o,d),t.append(r)}),t}function xo({selectedRole:e,authMode:a,requestedPath:t,isSubmitting:n,error:r,onModeChange:o,onLogin:i,onRegister:s,onNavigate:l}){let c=j.roleCopy(e),d=j.canRegisterRole(e),p=d?a:"login",u=document.createElement("section");u.id="hr_auth_panel_section",u.className="relative grid gap-5 overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/80 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl transition duration-300 sm:p-6";let m=document.createElement("div");m.className="grid gap-1.5";let g=document.createElement("h2");g.className="text-xl font-black tracking-[-0.03em] text-gray-950",g.textContent=p==="register"?`Daftar ${j.roleLabel(e)}`:"Masuk ke akun";let _=document.createElement("p");if(_.className="text-xs leading-6 text-gray-600",_.textContent=t?"Masuk, lalu kembali ke halaman tujuan.":e==="buyer"&&p==="login"?"Gunakan username atau email beserta password akun Buyer Anda.":"Gunakan email dan password sesuai akun Anda.",m.append(g,_),u.append(m),d&&u.append(yo({activeMode:p,onModeChange:o})),!d){let v=j.registerPathForRole(e),w=document.createElement("p");if(w.id=`hr_auth_${e}_no_register_note`,w.className="rounded-2xl bg-[var(--pb-surface-muted)] px-3 py-2 text-xs leading-6 text-gray-600",v){w.append(document.createTextNode("Belum punya showroom? Pendaftaran ada di halaman terpisah."));let x=document.createElement("button");x.id="hr_auth_seller_register_link",x.type="button",x.className="ml-1 font-bold text-[var(--pb-brand-secondary)] underline underline-offset-2",x.textContent="Daftarkan showroom",x.addEventListener("click",()=>l?.(v)),w.append(x)}else w.textContent="Level User ini memakai akun dari admin.";u.append(w)}return u.append(p==="register"?vo({selectedRole:e,isSubmitting:n,error:r,onSubmit:s}):_o({selectedRole:e,isSubmitting:n,error:r,onSubmit:i})),u}function yo({activeMode:e,onModeChange:a}){let t=document.createElement("div");return t.className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-100/80 p-1",t.append(gn("login","Masuk",e,a),gn("register","Daftar",e,a)),t}function gn(e,a,t,n){let r=document.createElement("button");return r.id=`hr_auth_tab_${e}_button`,r.type="button",r.className=e===t?"rounded-xl bg-white px-3 py-2.5 text-xs font-black text-gray-950 shadow-sm transition duration-200":"rounded-xl px-3 py-2.5 text-xs font-bold text-gray-500 transition duration-200 hover:bg-white/70 hover:text-gray-800",r.textContent=a,r.addEventListener("click",()=>n?.(e)),r}function _o({selectedRole:e,isSubmitting:a,error:t,onSubmit:n}){let r=document.createElement("form");r.className="grid gap-3";let o=e==="buyer";if(r.append(V({id:`hr_auth_login_${e}_email_input`,name:o?"identifier":"email",label:o?"Username atau email":"Email",type:o?"text":"email",placeholder:Co(e)}),V({id:`hr_auth_login_${e}_password_input`,name:"password",label:"Password",type:"password",placeholder:"Password akun"})),t){let s=document.createElement("p");s.className="rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",s.textContent=t,r.append(s)}let i=R({label:a?"Memproses...":`Masuk ${e}`,variant:"primary",disabled:a});return i.id=`hr_auth_login_${e}_submit_button`,i.type="submit",i.classList.add("w-full","shadow-[0_16px_34px_rgba(30,129,176,0.24)]","transition","duration-200","hover:-translate-y-0.5","active:translate-y-0"),r.append(i),r.addEventListener("submit",s=>{s.preventDefault();let l=Object.fromEntries(new FormData(r));n?.(o?mn(l.identifier,l.password):{email:l.email,password:l.password})}),r}function vo({selectedRole:e,isSubmitting:a,error:t,onSubmit:n}){let r=document.createElement("form");if(r.className="grid gap-3",r.append(V({id:`hr_auth_register_${e}_name_input`,name:"name",label:"Nama",placeholder:e==="seller"?"Nama pemilik showroom":"Nama buyer"}),V({id:`hr_auth_register_${e}_phone_input`,name:"phone_number",label:"Nomor WhatsApp",placeholder:"081234567890",required:!1}),V({id:`hr_auth_register_${e}_email_input`,name:"email",label:"Email",type:"email",placeholder:Ao(e)}),V({id:`hr_auth_register_${e}_password_input`,name:"password",label:"Password",type:"password",placeholder:"Minimal 6 karakter"}),fn({id:`hr_auth_register_${e}_address_input`,name:"address",label:"Alamat",placeholder:"Alamat domisili",required:!1})),e==="seller"&&r.append(V({id:"hr_auth_register_seller_showroom_name_input",name:"showroom_name",label:"Nama showroom",placeholder:"Nama showroom"}),fn({id:"hr_auth_register_seller_showroom_address_input",name:"showroom_address",label:"Alamat showroom",placeholder:"Alamat showroom",required:!1})),t){let s=document.createElement("p");s.className="rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",s.textContent=t,r.append(s)}let o=R({label:a?"Mendaftarkan...":Lo(e),variant:"primary",disabled:a});o.id=`hr_auth_register_${e}_submit_button`,o.type="submit",o.classList.add("w-full","shadow-[0_16px_34px_rgba(30,129,176,0.24)]","transition","duration-200","hover:-translate-y-0.5","active:translate-y-0"),r.append(o);let i=document.createElement("p");return i.className="text-xs leading-6 text-gray-600",i.textContent=e==="seller"?"Akun showroom akan masuk antrean approval admin sebelum bisa login.":"Akun buyer aktif setelah registrasi dan akan langsung diarahkan ke area buyer.",r.append(i),r.addEventListener("submit",s=>{s.preventDefault();let l=Object.fromEntries(new FormData(r)),c={name:l.name,phone_number:l.phone_number,email:l.email,password:l.password,address:l.address};e==="seller"&&(c.showroom={name:l.showroom_name,address:l.showroom_address,phone_number:l.phone_number}),n?.(c)}),r}function V({id:e,name:a,label:t,type:n="text",placeholder:r="",required:o=!0}){let i=document.createElement("label");i.className="grid gap-1.5 text-xs font-semibold text-gray-700",i.textContent=t;let s=document.createElement("input");return s.id=e,s.name=a,s.type=n,s.required=o,s.placeholder=r,s.className="min-h-11 min-w-0 w-full rounded-2xl border border-gray-200 bg-white/90 px-4 py-2.5 text-xs text-gray-950 outline-none transition duration-200 placeholder:text-[var(--pb-text-muted)] focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] focus:bg-white focus:ring-4 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)]",i.append(s),i}function fn({id:e,name:a,label:t,placeholder:n="",required:r=!0}){let o=document.createElement("label");o.className="grid gap-1.5 text-xs font-semibold text-gray-700",o.textContent=t;let i=document.createElement("textarea");return i.id=e,i.name=a,i.required=r,i.placeholder=n,i.rows=3,i.className="min-h-24 min-w-0 w-full resize-y rounded-2xl border border-gray-200 bg-white/90 px-4 py-2.5 text-xs text-gray-950 outline-none transition duration-200 placeholder:text-[var(--pb-text-muted)] focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] focus:bg-white focus:ring-4 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)]",o.append(i),o}function wo(e){!e||typeof e.animate!="function"||e.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:240,easing:"cubic-bezier(0.22, 1, 0.36, 1)"})}async function So(e,a,t,n){t.isSubmitting=!0,t.error="",q(n,a,t);try{await j.login(e);let r=E.role(),o=Sa(a.query.from),i=j.resolveAfterLogin({selectedRole:r,actualRole:r,fromPath:o});M(`Login ${r} berhasil.`,{type:"success",key:"auth-login-success",dedupeMs:3e3}),a.router.navigate(i);return}catch(r){t.error=r.message||"Login gagal.",M(t.error,{type:"error",key:"auth-login-error",dedupeMs:3e3})}t.isSubmitting=!1,q(n,a,t)}async function Eo(e,a,t,n){t.isSubmitting=!0,t.error="",q(n,a,t);try{if((await j.registerForRole(t.selectedRole,e))?.authenticated){let o=E.role(),i=t.selectedRole,s=Sa(a.query.from),l=j.resolveAfterLogin({selectedRole:i,actualRole:o,fromPath:s});M(`Registrasi ${i} berhasil.`,{type:"success"}),a.router.navigate(l);return}t.authMode="login",M("Registrasi showroom berhasil. Tunggu approval admin sebelum login.",{type:"success"})}catch(r){t.error=r.message||"Registrasi gagal.",M(t.error,{type:"error"})}finally{t.isSubmitting=!1,q(n,a,t)}}function Sa(e){return!e||typeof e!="string"||!e.startsWith("/")?"":e}function Co(e){return e==="seller"?"seller@projectb.local":e==="admin"?"admin@projectb.local":e==="affiliate_admin"?"affiliate@projectb.local":"Username atau buyer@projectb.local"}function Ao(e){return e==="seller"?"seller-baru@projectb.local":"buyer-baru@projectb.local"}function Lo(e){return e==="seller"?"Daftar showroom":"Daftar buyer"}function Ea(e=[]){return(Array.isArray(e)?e:[]).filter(a=>(a?.status??"active")==="active").sort((a,t)=>Number(a?.price??0)-Number(t?.price??0))}function zl(e=[],a=""){let t=String(a??"").trim().toLocaleLowerCase("id-ID");return t?Ea(e).find(n=>String(n?.name??"").trim().toLocaleLowerCase("id-ID")===t)??null:null}function hn(e,a){let t=String(e??""),n=t.includes("?")?"&":"?";return`${t}${n}paket=${encodeURIComponent(String(a?.name??""))}`}var N=`${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??""}images/landing/`,P=Object.freeze({nav:{logoTeal:`${N}logo-carlynk-teal.webp`,logoPutih:`${N}logo-carlynk-putih.webp`,daftar:"Daftar",masuk:"Masuk"},hero:{judul:"Bikin Showroom Digital Profesional *Dalam Hitungan Menit*",deskripsi:"Kelola katalog, jangkau pembeli nasional serta terima DP otomatis dalam satu platform terpadu.",gambar:`${N}hero-showroom-digital.webp`,alt:"Katalog mobil showroom tampil di layar ponsel",tombolUtama:"Buat Showroom Sekarang",tombolKedua:"Contoh Katalog"},masalah:{judul:"*Masih Mengandalkan* Jualan Mobil Hanya Lewat Media Sosial & Brosur?",subjudul:"Hambatan utama dalam meningkatkan omzet penjualan di era digital",latar:`${N}bg-showroom-teal.jpg`,slides:[[{teks:"Calon pembeli sering *bingung mencari stok* mobil yang masih ready karena *postingan tertimbun*.",gambar:`${N}masalah-bingung-cari-stok.webp`,alt:"Pembeli kebingungan mencari stok mobil"},{teks:"Harus *membalas chat satu per satu* untuk menanyakan spesifikasi, harga, atau kondisi unit.",gambar:`${N}masalah-balas-chat.webp`,alt:"Penjual membalas chat satu per satu"}]]},fitur:{judul:"Semua Fitur yang Dibutuhkan Showroom Mobil Anda Ada di Carlynk",slides:[[{ikon:`${N}ikon-katalog.webp`,judul:"Katalog Digital Interaktif & Real-Time",deskripsi:"Upload foto HD, detail spesifikasi, jarak tempuh (KM), status unit (Ready/Sold/Booked) dengan mudah."},{ikon:`${N}ikon-pembayaran.webp`,judul:"Sistem Pembayaran & DP Otomatis",deskripsi:"Terima pembayaran DP/Tanda Jadi secara aman menggunakan Payment Gateway."}]]},kenapa:{judul:"Kenapa Harus Carlynk?",gambar:`${N}kenapa-carlynk-orang.webp`,alt:"Pemilik showroom menunjukkan halaman Carlynk di ponsel",poin:[{judul:"Tanpa Perlu Coding / Keahlian IT",deskripsi:"Siapa pun bisa mengoperasikannya, upload unit semudah bikin status di media sosial."},{judul:"Website Mobile-Friendly",deskripsi:"Didesain khusus agar nyaman dibuka di HP pembeli dengan koneksi apa saja."},{judul:"Transaksi Transparan",deskripsi:"Meningkatkan kepercayaan (trust rate) pembeli luar kota untuk bertransaksi."}]},testimoni:{judul:"Review Jujur Pengguna Carlynk",bintang:5,slides:[[{kutipan:"Dulu sering kehilangan pembeli luar kota karena ragu mau DP. Sekarang pakai Carlynk, showroom kelihatan jauh lebih profesional dan closing DP jadi lebih cepat.",nama:"Randy Utama",jabatan:"Owner AutoMobil, Jakarta",foto:`${N}testimoni-randy-utama.jpg`},{kutipan:"Manajemen stok jadi rapi banget. Pembeli tinggal saya kasih link website, langsung bisa pilih unit, cek harga, dan langsung WhatsApp unit yang ditaksir.",nama:"Ridwan Widada",jabatan:"Owner GibranAuto, Solo",foto:`${N}testimoni-ridwan-widada.jpg`}]]},partner:{label:"Our Partner",latar:`${N}bg-partner.jpg`,logo:[{nama:"KT88 Cars",gambar:`${N}partner-kt88cars.webp`},{nama:"Garasi.id",gambar:`${N}partner-garasi-id.webp`},{nama:"Kacunk Motor",gambar:""}]},penutup:{judul:"Siap Bikin Showroom Mobil Anda *Naik Kelas* dan *Jual Lebih Banyak* Unit?",deskripsi:"Bergabunglah dengan puluhan showroom digital lainnya di seluruh Indonesia sekarang.",tombolUtama:"Buat Showroom Sekarang",tombolKedua:"Chat Konsultasi"},footer:{latar:`${N}bg-footer.jpg`,kolom:[[{label:"Tentang Carlynk",kunci:"tentang"},{label:"Fitur",kunci:"fitur"},{label:"Harga",kunci:"harga"}],[{label:"Demo Showroom",kunci:"demo"},{label:"Syarat & Ketentuan",kunci:"syarat"},{label:"Kebijakan Privasi",kunci:"privasi"}]],sosial:[{label:"Facebook",ikon:"facebook",kunci:"facebook"},{label:"Instagram",ikon:"instagram",kunci:"instagram"},{label:"WhatsApp",ikon:"whatsapp",kunci:"konsultasi"}],hakCipta:"Copyright \xA9 2026 Carlynk"}});function kn(e="",a=""){let t=e||"#";return Object.freeze({daftar:"/daftar-showroom",masuk:a||"/login/seller",demo:"/contoh-katalog",konsultasi:t,tentang:t,fitur:"#fitur",harga:"#harga",syarat:"/syarat-ketentuan",privasi:"/kebijakan-privasi",facebook:null,instagram:null})}function yn({rute:e,plans:a=[],pricingLoading:t=!1,pricingError:n=!1}){return[No(e),Mo(e),jo(),Bo(),Ro(),zo(),Oo(),Uo(a,e,{loading:t,error:n}),Fo(e),Ko(e)].join("")}function No({daftar:e,masuk:a}){let{logoTeal:t}=P.nav;return`
<header class="ck-nav" data-nav style="--ck-latar:url('${P.masalah.latar}')">
  ${$o()}
  <div class="ck-lajur ck-nav__isi">
    <a href="/" aria-label="Carlynk">
      <img class="ck-nav__logo" src="${t}" alt="Carlynk" width="1930" height="365">
    </a>
    <div class="ck-nav__aksi">
      <a class="ck-tombol ck-tombol--emas" href="${e}">${h(P.nav.daftar)}</a>
      <a class="ck-tombol ck-tombol--putih" href="${a}">${h(P.nav.masuk)}</a>
    </div>
  </div>
</header>`}function $o(){return`
<div class="ck-nav__putih" aria-hidden="true"></div>
<svg class="ck-nav__lengkung" viewBox="0 0 308 318" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <path d="M0 0 C12 110 85 315 308 318 H0 Z" fill="#ffffff"/>
</svg>`}function Mo({daftar:e,demo:a}){let t=P.hero;return`
<section class="ck-hero">
  <div class="ck-lajur ck-hero__kisi">
    <div class="ck-hero__teks">
      <h1 data-reveal>${Te(t.judul)}</h1>
      <p class="ck-hero__deskripsi" data-reveal>${h(t.deskripsi)}</p>
      <div class="ck-hero__aksi" data-reveal>
        <a class="ck-tombol ck-tombol--emas" href="${e}">${h(t.tombolUtama)}</a>
        <a class="ck-tombol ck-tombol--abu" href="${a}">${h(t.tombolKedua)}</a>
      </div>
    </div>
    <img class="ck-hero__gambar" src="${t.gambar}" alt="${h(t.alt)}" width="894" height="745" fetchpriority="high">
  </div>
</section>`}function jo(){let e=P.masalah,a=e.slides.map(t=>t.map(Po).join("")).join("|");return`
<section class="ck-masalah" style="--ck-latar:url('${e.latar}')">
  <div class="ck-lajur">
    <h2 data-reveal>${Te(e.judul)}</h2>
    <p class="ck-masalah__subjudul" data-reveal>${h(e.subjudul)}</p>
    ${La({nama:"masalah",slides:a,gelap:!0})}
  </div>
</section>`}function Po(e){return`
<article class="ck-masalah__kartu" data-reveal>
  <p>${Jo(e.teks)}</p>
  <img class="ck-masalah__foto" src="${e.gambar}" alt="${h(e.alt)}" loading="lazy">
</article>`}function Bo(){let e=P.fitur,a=e.slides.map(t=>t.map(To).join("")).join("|");return`
<section class="ck-fitur" id="fitur">
  <div class="ck-lajur">
    <h2 data-reveal>${Te(e.judul)}</h2>
    ${La({nama:"fitur",slides:a,satuLajur:!0})}
  </div>
</section>`}function To(e){return`
<article class="ck-fitur__kartu" data-reveal>
  <img class="ck-fitur__ikon" src="${e.ikon}" alt="" aria-hidden="true" loading="lazy" width="604" height="604">
  <div>
    <h3>${h(e.judul)}</h3>
    <p>${h(e.deskripsi)}</p>
  </div>
</article>`}function Ro(){let e=P.kenapa;return`
<section class="ck-kenapa">
  <div class="ck-kenapa__hias" aria-hidden="true">
    <div class="ck-kenapa__busur"></div>
    <div class="ck-kenapa__kotak"></div>
  </div>
  <div class="ck-lajur ck-kenapa__kisi">
    <div class="ck-kenapa__kiri">
      <h2 data-reveal>${h(e.judul)}</h2>
      <img class="ck-kenapa__foto" src="${e.gambar}" alt="${h(e.alt)}" loading="lazy" width="1000" height="1568">
    </div>
    <ul class="ck-kenapa__poin">
      ${e.poin.map(a=>`
      <li data-reveal>
        <h3>${h(a.judul)}</h3>
        <p>${h(a.deskripsi)}</p>
      </li>`).join("")}
    </ul>
  </div>
</section>`}function zo(){let e=P.testimoni,a=e.slides.map(t=>t.map(Io).join("")).join("|");return`
<section class="ck-testimoni">
  ${Wo()}
  <div class="ck-lajur">
    <h2 data-reveal>${h(e.judul)}</h2>
    <div class="ck-testimoni__bintang" data-reveal aria-label="${e.bintang} dari 5">
      ${Array.from({length:e.bintang},qo).join("")}
    </div>
    ${La({nama:"testimoni",slides:a,berpanah:!0})}
  </div>
</section>`}function Io(e){return`
<figure class="ck-testimoni__kartu" data-reveal>
  <img class="ck-testimoni__foto" src="${e.foto}" alt="${h(e.nama)}" loading="lazy" width="310" height="310">
  <blockquote class="ck-testimoni__kutipan">&ldquo;${h(e.kutipan)}&rdquo;</blockquote>
  <figcaption>
    <div class="ck-testimoni__nama">${h(e.nama)}</div>
    <div class="ck-testimoni__jabatan">${h(e.jabatan)}</div>
  </figcaption>
</figure>`}function Oo(){let e=P.partner;return`
<section class="ck-partner" style="--ck-latar:url('${e.latar}')">
  <div class="ck-lajur">
    <div class="ck-partner__label">${h(e.label)}</div>
    <div class="ck-partner__daftar" data-reveal>
      ${e.logo.map(a=>a.gambar?`<img src="${a.gambar}" alt="${h(a.nama)}" loading="lazy">`:`<div class="ck-partner__teks">${h(a.nama).replace(" ","<br>")}</div>`).join("")}
    </div>
  </div>
</section>`}function Fo({daftar:e,konsultasi:a}){let t=P.penutup;return`
<section class="ck-penutup">
  <div class="ck-lajur">
    <h2 data-reveal>${Te(t.judul)}</h2>
    <p data-reveal>${h(t.deskripsi)}</p>
    <div class="ck-penutup__aksi" data-reveal>
      <a class="ck-tombol ck-tombol--emas" href="${e}">${h(t.tombolUtama)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${a}">${Ca("whatsapp")}${h(t.tombolKedua)}</a>
    </div>
  </div>
</section>`}function Aa(e,a,{loading:t=!1,error:n=!1}={}){return t?'<p class="ck-harga__belum" role="status">Memuat harga paket terbaru...</p>':n?'<p class="ck-harga__belum" role="status">Harga paket belum dapat dimuat. Silakan muat ulang halaman.</p>':e.length?e.map(r=>{let o=!!r.is_recommended,i=hn(a.daftar,r);return`<article class="ck-harga__kartu${o?" ck-harga__kartu--utama":""}">
          ${o?'<span class="ck-harga__rekomendasi">Paling diminati</span>':""}
          <h3>${h(r.name)}</h3>
          ${Ho(r)}
          <p class="ck-harga__nominal">${h(He(r.price))}</p>
          <p class="ck-harga__periode">${h(r.billing_period||"per bulan")}</p>
          ${Do(r)}
          ${Array.isArray(r.features)&&r.features.length?`<ul>${r.features.map(s=>`<li>${h(s)}</li>`).join("")}</ul>`:'<p class="ck-harga__kosong">Fitur paket dapat dilihat saat pendaftaran.</p>'}
          <a class="ck-harga__pilih" href="${i}" aria-label="Pilih Paket ${h(r.name)}">Pilih Paket</a>
        </article>`}).join(""):'<p class="ck-harga__belum">Paket aktif sedang disiapkan. Hubungi tim Carlynk untuk informasi harga terbaru.</p>'}function Ho(e){let a=Ua(e);if(!a.hasDiscount)return"";let t=a.discountPercent>=1?`<span class="ck-harga__hemat">Hemat ${a.discountPercent}%</span>`:"";return`<p class="ck-harga__asli"><span class="ck-harga__sr">Harga asli</span><s>${h(He(a.originalPrice))}</s>${t}</p>`}function Do(e){let a=Ka(e);return a?`<p class="ck-harga__promo">${h(a)}</p>`:""}function Uo(e,a,{loading:t=!1,error:n=!1}={}){let r=Aa(e,a,{loading:t,error:n});return`<section class="ck-harga" id="harga" aria-labelledby="ck_harga_title">
    <div class="ck-lajur">
      <div class="ck-harga__kepala">
        <p>PILIH PAKET SHOWROOM</p>
        <h2 id="ck_harga_title">Harga yang jelas untuk showroom Anda</h2>
        <span>Semua paket aktif diambil dari daftar harga Carlynk saat ini.</span>
      </div>
      <div class="ck-harga__kisi" id="ck_harga_grid" aria-live="polite" aria-busy="${t}">${r}</div>
    </div>
  </section>`}function Ko(e){let a=P.footer;return`
<footer class="ck-footer" style="--ck-latar:url('${a.latar}')">
  <div class="ck-lajur ck-footer__kisi">
    <div>
      <img class="ck-footer__logo" src="${P.nav.logoPutih}" alt="Carlynk" loading="lazy" width="1412" height="267">
    </div>
    ${a.kolom.map(t=>`
    <nav class="ck-footer__kolom">
      ${t.map(n=>`<a href="${e[n.kunci]??"#"}">${h(n.label)}</a>`).join("")}
    </nav>`).join("")}
    <div>
      <div class="ck-footer__sosial">
        ${a.sosial.map(t=>e[t.kunci]?`<a href="${e[t.kunci]}" aria-label="${h(t.label)}" rel="noopener">${Ca(t.ikon)}</a>`:`<button type="button" disabled aria-label="${h(t.label)} \u2014 segera hadir" title="Segera hadir">${Ca(t.ikon)}</button>`).join("")}
      </div>
      <div class="ck-footer__hak">${h(a.hakCipta)}</div>
    </div>
  </div>
</footer>`}function La({nama:e,slides:a,gelap:t=!1,berpanah:n=!1,satuLajur:r=!1}){let o=a.split("|").filter(Boolean),i=o.length>1,s=["ck-korsel",t?"ck-korsel--gelap":"",i&&n?"ck-korsel--berpanah":""].filter(Boolean).join(" "),l=r?' style="grid-template-columns:1fr"':"";return`
<div class="${s}" data-korsel="${e}">
  ${i&&n?xn("kiri"):""}
  <div class="ck-korsel__bingkai">
    <div class="ck-korsel__rel" data-korsel-rel>
      ${o.map(c=>`<div class="ck-korsel__slide"${l}>${c}</div>`).join("")}
    </div>
  </div>
  ${i&&n?xn("kanan"):""}
  ${i?Go(o.length):""}
</div>`}function Go(e){return`
<div class="ck-korsel__titik" role="tablist">
  ${Array.from({length:e},(a,t)=>`
  <button type="button" role="tab" data-korsel-titik="${t}"
          aria-label="Slide ${t+1}" aria-current="${t===0}"></button>`).join("")}
</div>`}function xn(e){return`
<button type="button" class="ck-korsel__panah ck-korsel__panah--${e}"
        data-korsel-panah="${e}" aria-label="${e==="kiri"?"Sebelumnya":"Berikutnya"}">
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="${e==="kiri"?"M10 3 L4 8 L10 13":"M6 3 L12 8 L6 13"}" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
</button>`}function qo(){return`
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z"/>
</svg>`}function Wo(){let e="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z";return`
<div class="ck-testimoni__latar" aria-hidden="true">
  <svg viewBox="0 0 24 24" style="right:-6%;top:6%;width:min(34vw,420px)"><path d="${e}"/></svg>
  <svg viewBox="0 0 24 24" style="left:-8%;bottom:-6%;width:min(26vw,320px)"><path d="${e}"/></svg>
</div>`}function Ca(e){return`
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${{facebook:"M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H16.7V3.6A21 21 0 0 0 14.3 3.5c-2.4 0-4 1.45-4 4.1v2.3H7.6V13h2.7v8z",instagram:"M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23C21.8 8.4 21.8 8.8 21.8 12s0 3.6-.07 4.85c-.05 1.17-.25 1.8-.42 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.25.07-1.65.07-4.85.07s-3.6 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.4 2.2 8.8 2.2 12 2.2m0 2.15c-3.14 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.6-.07 4.78s.01 3.54.07 4.78c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.6.07-4.78s-.01-3.54-.07-4.78c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.6-.07-4.74-.07m0 3.65a5.99 5.99 0 1 1 0 11.98 5.99 5.99 0 0 1 0-11.98m0 2.15a3.84 3.84 0 1 0 0 7.68 3.84 3.84 0 0 0 0-7.68m6.24-3.87a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8",whatsapp:"M12.04 2.2a9.7 9.7 0 0 0-8.3 14.7L2.2 22l5.25-1.37A9.7 9.7 0 1 0 12.04 2.2m0 1.77a7.93 7.93 0 1 1-4.03 14.76l-.29-.17-3.1.81.83-3.03-.19-.3A7.93 7.93 0 0 1 12.04 3.97m-3.6 4.1c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.76 2.8 4.32 3.8 2.13.84 2.56.67 3.02.63.46-.04 1.5-.61 1.71-1.2.21-.6.21-1.1.15-1.2-.06-.11-.23-.17-.48-.29-.25-.13-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.12-.17.25-.65.82-.8.99-.14.17-.29.19-.54.06-.25-.12-1.07-.39-2.04-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.38.11-.5.11-.11.25-.29.38-.44.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.36-.77-1.86-.2-.49-.4-.42-.55-.43z"}[e]??""}"/></svg>`}function Te(e){return h(e).replace(/\*([^*]+)\*/g,(a,t)=>`<span class="ck-emas">${t}</span>`)}function Jo(e){return h(e).replace(/\*([^*]+)\*/g,(a,t)=>`<b>${t}</b>`)}function h(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function _n(e){let a=Array.from(e.querySelectorAll("[data-korsel]")).map(Yo).filter(Boolean);return()=>a.splice(0).forEach(t=>t())}function Yo(e){let a=e.querySelector("[data-korsel-rel]"),t=a?Array.from(a.children):[];if(!a||t.length<2)return null;let n=Array.from(e.querySelectorAll("[data-korsel-titik]")),r=Array.from(e.querySelectorAll("[data-korsel-panah]")),o=0,i=c=>{o=(c+t.length)%t.length,a.style.transform=`translateX(-${o*100}%)`,n.forEach((d,p)=>d.setAttribute("aria-current",String(p===o))),t.forEach((d,p)=>d.setAttribute("aria-hidden",String(p!==o)))},s=[];n.forEach((c,d)=>{let p=()=>i(d);c.addEventListener("click",p),s.push(()=>c.removeEventListener("click",p))}),r.forEach(c=>{let d=c.dataset.korselPanah==="kiri"?-1:1,p=()=>i(o+d);c.addEventListener("click",p),s.push(()=>c.removeEventListener("click",p))});let l=c=>{if(c.key==="ArrowLeft")i(o-1);else if(c.key==="ArrowRight")i(o+1);else return;c.preventDefault()};return e.addEventListener("keydown",l),s.push(()=>e.removeEventListener("keydown",l)),s.push(Vo(e,{maju:()=>i(o+1),mundur:()=>i(o-1),posisi:()=>o,rel:a,jumlah:t.length})),i(0),()=>s.splice(0).forEach(c=>c())}function Vo(e,{maju:a,mundur:t,posisi:n,rel:r,jumlah:o}){let i=0,s=0,l=!1,c=null,d=m=>{m.isPrimary&&(l=!0,c=null,i=m.clientX,s=m.clientY)},p=m=>{if(!l)return;let g=m.clientX-i,_=m.clientY-s;if(c===null){if(Math.abs(g)<5&&Math.abs(_)<5)return;c=Math.abs(g)>Math.abs(_),c&&(e.setPointerCapture?.(m.pointerId),r.style.transition="none")}if(!c)return;let w=n()===0&&g>0||n()===o-1&&g<0?g*.32:g;r.style.transform=`translateX(calc(-${n()*100}% + ${w}px))`},u=m=>{if(!l||(l=!1,r.style.transition="",!c))return;e.releasePointerCapture?.(m.pointerId);let g=m.clientX-i;g<=-48?a():g>=48?t():r.style.transform=`translateX(-${n()*100}%)`};return e.addEventListener("pointerdown",d),e.addEventListener("pointermove",p),e.addEventListener("pointerup",u),e.addEventListener("pointercancel",u),()=>{e.removeEventListener("pointerdown",d),e.removeEventListener("pointermove",p),e.removeEventListener("pointerup",u),e.removeEventListener("pointercancel",u)}}function vn(e){let a=[Xo(e),Qo(e),_n(e),ei(e)];return()=>a.splice(0).forEach(t=>t?.())}function Xo(e){let a=Array.from(e.querySelectorAll("[data-reveal]"));if(!a.length)return()=>{};if(typeof IntersectionObserver!="function")return a.forEach(n=>n.classList.add("ck-tampil")),()=>{};let t=new IntersectionObserver(n=>{n.forEach(r=>{r.isIntersecting&&(r.target.style.transitionDelay=`${Math.min(Zo(r.target),4)*70}ms`,r.target.classList.add("ck-tampil"),t.unobserve(r.target))})},{threshold:.12,rootMargin:"0px 0px -8% 0px"});return a.forEach(n=>t.observe(n)),()=>t.disconnect()}function Zo(e){return Array.from(e.parentElement?.children??[]).indexOf(e)}function Qo(e){let a=e.querySelector("[data-nav]");if(!a)return()=>{};let t=!1,n=()=>{t=!1,a.classList.toggle("ck-nav--kecil",window.scrollY>40)},r=()=>{t||(t=!0,requestAnimationFrame(n))};return n(),window.addEventListener("scroll",r,{passive:!0}),()=>window.removeEventListener("scroll",r)}function ei(e){let a=t=>{let r=t.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1);if(!r||r.startsWith("/"))return;let o=e.querySelector(`#${CSS.escape(r)}`);o&&(t.preventDefault(),o.scrollIntoView({behavior:"smooth",block:"start"}))};return e.addEventListener("click",a),()=>e.removeEventListener("click",a)}var ne="carlynk-landing-active",wn="carlynk_landing_style",Sn="carlynk_landing_font",En="carlynk_landing_font_preconnect",ai="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap",ti=["https://fonts.googleapis.com","https://fonts.gstatic.com"],ni=`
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
  /* Tempat tepi lurus bidang putih berhenti dan bajinya mulai.

     Dihitung mundur dari tepi kanan lajur isi, bukan sebagai persentase lebar
     layar: yang harus tetap adalah jarak lengkung ke tombol Daftar, dan tombol
     itu menempel di kanan lajur. Kalau dipatok dari kiri, jaraknya menyempit
     sendiri begitu layar melebar.

     --ck-nav-kanan menampung padding lajur, lebar dua tombol, dan jarak
     lengkung ke tombol. Lebar bajinya sendiri lahir dari tinggi navbar
     (86,5% tinggi pita putih, dikali perbandingan 308/318). */
  --ck-nav-kanan:294px;
  --ck-nav-belok:calc(
    min(100%,calc(50% + var(--ck-lajur) / 2)) - var(--ck-nav-kanan) - var(--ck-nav) * .837
  );

  color:var(--ck-tinta);
  font-family:"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,sans-serif;
  -webkit-font-smoothing:antialiased;
  background:var(--ck-langit-1);
}
#carlynk_landing_root,#carlynk_landing_root *{box-sizing:border-box}
#carlynk_landing_root img{max-width:100%;display:block}
#carlynk_landing_root a{text-decoration:none;color:inherit}
#carlynk_landing_root ::selection{background:var(--ck-teal-judul);color:#fff}
html.${ne}{scroll-behavior:smooth}
body.${ne}{background:#f3fafc;overflow-x:clip}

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
#carlynk_landing_root .ck-tombol--putih{background:#fff;color:var(--ck-teal-judul)}
#carlynk_landing_root .ck-tombol--putih:hover{background:#eaf5f9}

/* --- Navbar ----------------------------------------------------------
   Pita teal memakai foto showroom yang sudah ditint, dan bidang putihnya
   adalah satu SVG selebar header dengan preserveAspectRatio="none" supaya
   lengkungnya ikut melar mengikuti lebar layar. Dicoba dengan border-radius
   lebih dulu, tapi tepi kanannya bukan busur tunggal. */
#carlynk_landing_root .ck-nav{
  position:sticky;top:0;z-index:70;height:var(--ck-nav);
  background:var(--ck-latar,none) var(--ck-teal) center/cover no-repeat;
  transition:height .28s ease;
}
/* Kotak putih dan bajinya.

   Lebar kotak diukur dari tepi kanan lajur isi, bukan tepi layar: tombol
   Daftar/Masuk berhenti di situ juga, jadi keduanya tidak saling kejar
   berapa pun lebar layarnya -- tanpa itu putihnya terus melar dan menelan
   tombol di 1920 px ke atas.

   Baji lengkungnya tidak ikut melar. Tingginya mengikuti navbar, lebarnya
   lahir dari aspect-ratio, jadi perbandingan aslinya terjaga. Itu pokok
   soalnya: dulu baji dan kotak jadi satu SVG yang dibentangkan, dan
   lengkungnya terbaca melar. */
#carlynk_landing_root .ck-nav__putih,
#carlynk_landing_root .ck-nav__lengkung{
  position:absolute;top:13.5%;bottom:0;pointer-events:none;
}
#carlynk_landing_root .ck-nav__putih{
  left:0;width:var(--ck-nav-belok);background:#fff;
}
/* Tingginya dipatok, lebarnya dibiarkan lahir dari aspect-ratio. Dipasang
   dengan top+bottom sekaligus, peramban justru menghitung lebarnya dulu
   (mengisi sampai tepi kanan) lalu tingginya ikut aspect-ratio -- bajinya
   membengkak jadi 731 px. */
#carlynk_landing_root .ck-nav__lengkung{
  left:var(--ck-nav-belok);bottom:auto;
  height:86.5%;width:auto;aspect-ratio:308 / 318;
}
#carlynk_landing_root .ck-nav__isi{
  position:relative;height:100%;display:flex;align-items:center;justify-content:space-between;gap:24px;
}
#carlynk_landing_root .ck-nav__logo{height:clamp(30px,3.4vw,50px);width:auto}
#carlynk_landing_root .ck-nav__aksi{display:flex;align-items:center;gap:12px}
#carlynk_landing_root .ck-nav .ck-tombol{padding:13px 30px;font-size:15px}
#carlynk_landing_root .ck-nav--kecil{--ck-nav:74px}

/* --- Hero ------------------------------------------------------------ */
#carlynk_landing_root .ck-hero{
  background:linear-gradient(118deg,var(--ck-langit-1) 0%,var(--ck-langit-2) 55%,#e4f2f7 100%);
  padding:clamp(40px,5vw,72px) 0 clamp(48px,6vw,88px);
}
#carlynk_landing_root .ck-hero__kisi{
  display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);
  gap:clamp(24px,4vw,56px);align-items:center;
}
#carlynk_landing_root .ck-hero__teks{display:grid;gap:22px;justify-items:start}
#carlynk_landing_root .ck-hero__deskripsi{font-size:clamp(15px,1.25vw,18px);color:var(--ck-tinta);max-width:30em}
#carlynk_landing_root .ck-hero__aksi{display:flex;flex-wrap:wrap;gap:14px}
#carlynk_landing_root .ck-hero__gambar{width:100%;height:auto;filter:drop-shadow(0 30px 60px rgba(0,73,80,.16))}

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

/* --- Bagian fitur ----------------------------------------------------- */
#carlynk_landing_root .ck-fitur{
  background:linear-gradient(180deg,var(--ck-langit-2),var(--ck-langit-1));
  padding:clamp(52px,6vw,88px) 0 clamp(40px,5vw,64px);
}
#carlynk_landing_root .ck-fitur h2{text-align:center;max-width:20em;margin:0 auto}
#carlynk_landing_root .ck-fitur__kartu{
  display:flex;gap:22px;align-items:flex-start;
  background:var(--ck-kartu);border:1px solid rgba(176,155,119,.45);border-radius:16px;
  padding:22px 26px;box-shadow:0 12px 30px rgba(0,73,80,.05);
}
#carlynk_landing_root .ck-fitur__ikon{width:clamp(56px,5vw,76px);height:auto;flex:none}
#carlynk_landing_root .ck-fitur__kartu p{margin-top:6px;font-size:clamp(14.5px,1.15vw,17px);color:var(--ck-tinta)}

/* --- Kenapa Carlynk ----------------------------------------------------
   Blob dan kotak teal di sisi kiri digambar di sini, bukan diambil dari
   desain: di PDF bentuk-bentuk itu menempel jadi satu bitmap dengan orangnya. */
#carlynk_landing_root .ck-kenapa{position:relative;overflow:hidden;background:var(--ck-langit-1);padding:clamp(40px,5vw,64px) 0 0}
#carlynk_landing_root .ck-kenapa__kisi{
  position:relative;z-index:2;display:grid;
  grid-template-columns:minmax(0,.46fr) minmax(0,.54fr);
  gap:clamp(20px,3vw,44px);align-items:end;
}
/* Judulnya duduk di pojok kiri-atas lajur dan orangnya di sebelah kanannya,
   persis seperti desain. Ditumpuk lewat position:absolute, bukan didorong
   dengan margin, supaya tinggi lajur tetap ditentukan fotonya saja. */
#carlynk_landing_root .ck-kenapa__kiri{position:relative}
#carlynk_landing_root .ck-kenapa__kiri h2{position:absolute;top:0;left:0;z-index:2;max-width:5.4em}
#carlynk_landing_root .ck-kenapa__foto{width:100%;height:auto;display:block}
#carlynk_landing_root .ck-kenapa__poin{display:grid;gap:16px;padding-bottom:clamp(28px,4vw,56px)}
#carlynk_landing_root .ck-kenapa__poin li{
  list-style:none;background:var(--ck-kartu);border:1px solid var(--ck-garis);
  border-radius:14px;padding:18px 22px;box-shadow:0 10px 26px rgba(0,73,80,.04);
}
#carlynk_landing_root .ck-kenapa__poin p{margin-top:5px;font-size:clamp(14px,1.1vw,16.5px);color:var(--ck-tinta)}
#carlynk_landing_root .ck-kenapa__hias{position:absolute;left:0;bottom:0;z-index:1;pointer-events:none}
#carlynk_landing_root .ck-kenapa__busur{
  width:clamp(220px,26vw,420px);aspect-ratio:1;border-radius:50%;
  border:clamp(30px,3.4vw,54px) solid var(--ck-teal);
  transform:translate(-42%,34%);
}
#carlynk_landing_root .ck-kenapa__kotak{
  position:absolute;left:clamp(96px,11vw,176px);bottom:0;
  width:clamp(52px,6vw,96px);aspect-ratio:1;background:var(--ck-teal);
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
#carlynk_landing_root .ck-harga{padding:clamp(56px,7vw,96px) 0;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950);color:#fff;scroll-margin-top:88px}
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
}

@media (max-width:1024px){
  #carlynk_landing_root{--ck-nav:88px}
  #carlynk_landing_root .ck-nav--kecil{--ck-nav:70px}
  #carlynk_landing_root .ck-hero__kisi{grid-template-columns:1fr;gap:28px}
  #carlynk_landing_root .ck-hero__gambar{max-width:540px;margin:0 auto}
  #carlynk_landing_root .ck-kenapa__kisi{grid-template-columns:1fr;align-items:start}
  /* Di layar sempit tidak ada ruang kosong di samping orangnya, jadi judulnya
     kembali mengalir di atas foto. */
  #carlynk_landing_root .ck-kenapa__kiri{display:grid;gap:16px}
  #carlynk_landing_root .ck-kenapa__kiri h2{position:static;max-width:none}
  #carlynk_landing_root .ck-kenapa__foto{max-width:420px;margin:0 auto}
  #carlynk_landing_root .ck-kenapa__poin{padding-bottom:36px}
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
}

/* Di bawah 355 px lengkungnya sudah tidak mungkin: menyeberang dari 56% ke
   67% lebar butuh 39 px, dan logo beserta dua tombol sudah menghabiskan
   seluruh baris. Daripada memaksakannya sampai saling tindih, pitanya dibuat
   putih polos. Tombol Masuk yang tadinya putih di atas teal diberi garis tepi
   supaya tetap terbaca. */
@media (max-width:355px){
  #carlynk_landing_root .ck-nav{background:#fff}
  #carlynk_landing_root .ck-nav__putih,
  #carlynk_landing_root .ck-nav__lengkung{display:none}
  #carlynk_landing_root .ck-nav__logo{height:22px}
  #carlynk_landing_root .ck-tombol--putih{border-color:var(--ck-teal-judul)}
}

@media (max-width:680px){
  #carlynk_landing_root{--ck-nav:72px}
  #carlynk_landing_root .ck-nav--kecil{--ck-nav:62px}
  /* Lengkungnya memakan 11% lebar untuk menyeberang dari 56% ke 67%. Di 390 px
     itu 43 px yang tidak boleh ditempati logo maupun tombol, dan ketiganya
     tidak muat. Jadi di sini bidang putihnya dipersempit, logonya dikecilkan,
     dan tombolnya dirapatkan -- ketiganya sekaligus. Menyempitkan yang putih
     saja membuat ekor logo jatuh di atas teal dan hilang, karena warnanya
     sama. */
  #carlynk_landing_root{--ck-nav-kanan:193px}
  #carlynk_landing_root .ck-nav__logo{height:clamp(25px,4.4vw,34px)}
  #carlynk_landing_root .ck-nav__aksi{gap:8px}
  #carlynk_landing_root .ck-lajur{padding:0 18px}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:9px 14px;font-size:13px}
  #carlynk_landing_root .ck-korsel__slide{grid-template-columns:1fr;gap:16px}
  /* Kartunya menumpuk jadi satu lajur di sini, jadi lebarnya melar dan
     teksnya cukup dua-tiga baris. Tanpa tinggi minimum kartunya jadi pendek
     sekali dan fotonya -- yang tingginya mengikuti kartu -- terjepit di pojok.
     190 px cukup untuk orangnya tetap terbaca. */
  #carlynk_landing_root .ck-masalah__kartu{min-height:190px}
  #carlynk_landing_root .ck-masalah__kartu p{max-width:58%;padding:22px 20px}
  #carlynk_landing_root .ck-fitur__kartu{gap:16px;padding:18px}
  #carlynk_landing_root .ck-hero__aksi .ck-tombol{flex:1 1 auto}
  #carlynk_landing_root .ck-footer__kisi{grid-template-columns:1fr;text-align:left}
  #carlynk_landing_root .ck-korsel__panah{display:none}
}

/* Baji lengkungnya memakan 60 px yang tidak boleh ditempati apa pun. Di lebar
   ini logo dan dua tombol sudah menghabiskan barisnya, jadi keduanya
   dirapatkan lagi -- kalau tidak, logo jatuh di atas teal dan tombol Daftar
   tertindih lengkungnya. */
@media (max-width:420px){
  /* Di lebar ini menghitung mundur dari kanan membuat belok jatuh di kiri
     logo. Diambil sebagai rasio lebar saja, lalu logo dan tombol dirapatkan
     supaya tetap muat. */
  #carlynk_landing_root{--ck-nav-belok:calc(100% * .40)}
  #carlynk_landing_root .ck-nav__logo{height:22px}
  #carlynk_landing_root .ck-nav__aksi{gap:6px}
  #carlynk_landing_root .ck-nav .ck-tombol{padding:8px 11px;font-size:12.5px}
}
`;function Cn(){if(!document.getElementById(wn)){let e=document.createElement("style");e.id=wn,e.textContent=ni,document.head.append(e)}if(document.getElementById(En)||ti.forEach((e,a)=>{let t=document.createElement("link");a===0&&(t.id=En),t.rel="preconnect",t.href=e,t.crossOrigin="anonymous",document.head.append(t)}),!document.getElementById(Sn)){let e=document.createElement("link");e.id=Sn,e.rel="stylesheet",e.href=ai,document.head.append(e)}document.documentElement.classList.add(ne),document.body.classList.add(ne)}function An(){document.documentElement.classList.remove(ne),document.body.classList.remove(ne)}function Ln(){let e=null,a=null,t=null,n=null;return K({mount(){e=document.createElement("div"),e.id="carlynk_landing_root",e.className="relative w-full";let l=kn(oi(),ri());return e.innerHTML=yn({rute:l,pricingLoading:!0}),Cn(),r(),i(e,l),e},bindEvents(){!e||a||(a=vn(e))},unmount(){a?.(),a=null},dispose(){a?.(),a=null,An(),o(),e=null}});function r(){t=document.querySelector("#app header"),t&&(n=t.style.display,t.style.display="none")}function o(){if(!t)return;let l=t,c=n??"",d=e,p=d?.parentNode,u=()=>{p?.querySelector("#carlynk_landing_root")||(l.style.display=c)};if(d?.isConnected&&p){let m=new MutationObserver(()=>{d.isConnected||(m.disconnect(),u())});m.observe(p,{childList:!0})}else u();t=null,n=null}async function i(l,c){try{let d=await ke.getPricingMaster();s(l,c,Ea(d?.data?.plans))}catch{s(l,c,[],{error:!0})}}function s(l,c,d,p={}){if(e!==l)return;let u=l.querySelector("#ck_harga_grid");u&&(u.innerHTML=Aa(d,c,p),u.setAttribute("aria-busy","false"))}}function ri(){let e=ja("seller");return e&&e!==Pa()?`${window.location.protocol}//${e}/login/seller`:""}function oi(){let e=String(S.contact?.whatsapp??"").replace(/\D/g,"").replace(/^0/,"62");return e?`https://wa.me/${e}`:""}var W=Object.freeze({daftar:"/daftar-showroom",masuk:"/login/seller"});function $n({namaMerek:e,tagline:a,tautanWhatsapp:t,alamatEtalase:n,logoUrl:r=""}){let o=re(e),i=Nn(r,o,24,18),s=Nn(r,o,22,17);return`
<div style="position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(70% 55% at 18% 8%,rgba(30,129,176,.10),transparent 62%),radial-gradient(60% 50% at 88% 22%,rgba(234,182,118,.12),transparent 60%),linear-gradient(180deg,#ffffff,#fdfdfc 55%,#fbfaf8)"></div>

<div style="position:relative;z-index:2">

<div style="position:sticky;top:0;z-index:60;backdrop-filter:blur(18px);background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.5));border-bottom:1px solid rgba(28,25,23,.06)">
  <div style="max-width:1180px;margin:0 auto;padding:15px 24px;display:flex;align-items:center;gap:36px">
    <div style="display:flex;align-items:center;gap:11px">
      ${i}
    </div>
    <div data-navlinks="" style="display:flex;gap:26px;font-size:12px;margin-left:8px">
      <a href="#halaman" data-scroll="halaman" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Halaman showroom</a>
      <a href="#listing" data-scroll="listing" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Kelola listing</a>
      <a href="#marketing" data-scroll="marketing" data-navlink="" style="color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Marketing</a>
    </div>
    <div style="margin-left:auto;display:flex;align-items:center;gap:14px">
      <a href="${W.masuk}" id="saas_landing_nav_login_button" style="font-size:12px;color:#1c1917;transition:color .25s" style-hover="color:#1c1917">Masuk</a>
      <a href="${W.daftar}" id="saas_landing_nav_register_button" data-magnet="" style="display:inline-flex;align-items:center;background:#1e81b0;color:#ffffff;font-weight:700;font-size:11.6px;padding:10px 18px;border-radius:999px;transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 10px 26px rgba(30,129,176,.4);color:#ffffff">Daftar</a>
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
      <a href="${W.daftar}" id="saas_landing_hero_register_button" data-magnet="" style="display:inline-flex;align-items:center;gap:10px;background:#1e81b0;color:#ffffff;font-weight:700;font-size:13.3px;padding:17px 30px;border-radius:999px;box-shadow:0 14px 44px rgba(30,129,176,.3);transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 22px 62px rgba(30,129,176,.5);color:#ffffff">Buat Showroom Anda <span style="font-size:14.1px;line-height:1">&rarr;</span></a>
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
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Alamat khusus <span style="font-family:'JetBrains Mono',monospace;color:#17698f">${re(n)}</span></span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Logo, foto lokasi, jam operasional, dan peta</span></div>
        <div style="display:flex;gap:13px;align-items:flex-start"><span style="margin-top:7px;width:6px;height:6px;border-radius:50%;background:#1e81b0;flex:none"></span><span style="font-size:12.9px;color:#1c1917;line-height:1.55">Tombol WhatsApp dan telepon langsung ke sales</span></div>
      </div>
    </div>

    <div data-reveal="" data-tilt="" style="position:relative;transition:transform .5s cubic-bezier(.22,.9,.28,1)">
      <div style="position:absolute;inset:-40px;background:radial-gradient(60% 60% at 50% 45%,rgba(30,129,176,.16),transparent 70%);filter:blur(20px);pointer-events:none"></div>
      <div style="position:relative;border:1px solid rgba(28,25,23,.12);border-radius:16px;overflow:hidden;background:#ffffff;box-shadow:0 40px 90px rgba(28,25,23,.14)">
        <div style="display:flex;align-items:center;gap:9px;padding:11px 14px;background:#faf4ed;border-bottom:1px solid rgba(28,25,23,.07)">
          <span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span><span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span><span style="width:9px;height:9px;border-radius:50%;background:#d8c9b4"></span>
          <div style="margin-left:8px;flex:1;background:#f5ece1;border-radius:6px;padding:5px 11px;font-family:'JetBrains Mono',monospace;font-size:9.1px;color:#1c1917;display:flex"><span data-type="${re(n.replace("showroom-anda","auto-prima-motor"))}"></span><span style="width:6px;background:#1e81b0;margin-left:2px;animation:caret 1s step-end infinite"></span></div>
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
          <a href="${W.daftar}" id="saas_landing_bottom_register_button" data-magnet="" style="display:inline-flex;align-items:center;gap:10px;background:#1e81b0;color:#ffffff;font-weight:700;font-size:13.7px;padding:17px 30px;border-radius:999px;box-shadow:0 14px 44px rgba(30,129,176,.35);transition:box-shadow .3s,transform .12s linear" style-hover="box-shadow:0 22px 64px rgba(30,129,176,.5);color:#ffffff">Buat akun mitra <span style="font-size:14.1px;line-height:1">&rarr;</span></a>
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
      <p style="color:#1c1917;font-size:11.6px;line-height:1.6;margin:0;max-width:30ch">${re(a)}</p>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">PLATFORM</span>
      <a href="#halaman" data-scroll="halaman" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Halaman showroom</a>
      <a href="#listing" data-scroll="listing" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Kelola listing</a>
      <a href="#marketing" data-scroll="marketing" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Perangkat pemasaran</a>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">MITRA</span>
      <a href="${W.daftar}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Daftar gratis</a>
      <a href="${W.masuk}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Masuk dashboard</a>
      <a href="#halaman" data-scroll="halaman" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Panduan mitra</a>
    </div>
    <div style="display:grid;gap:11px;align-content:start">
      <span style="font-family:'JetBrains Mono',monospace;font-size:9.1px;letter-spacing:.12em;color:#1c1917">KONTAK</span>
      <a href="${W.daftar}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Formulir pendaftaran mitra</a>
      ${t?`<a href="${re(t)}" target="_blank" rel="noopener noreferrer" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">WhatsApp bisnis</a>`:`<a href="${W.masuk}" style="color:#1c1917;font-size:12px" style-hover="color:#1e81b0">Masuk ke dashboard</a>`}
    </div>
  </div>
  <div style="max-width:1180px;margin:0 auto;padding:0 24px 40px;border-top:1px solid rgba(28,25,23,.05)">
    <div style="padding-top:22px;display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;font-size:10.8px;color:#1c1917">
      <span>&copy; ${new Date().getFullYear()} ${o}</span><span>Syarat layanan &middot; Kebijakan privasi</span>
    </div>
  </div>
</div>

</div>
`}function Nn(e,a,t,n){let r=String(e||"").trim();return r!==""?`<img data-logo="" src="${re(r)}" alt="${a}" style="height:${t+8}px;width:auto;max-width:190px;object-fit:contain;display:block;transition:transform .5s cubic-bezier(.22,.9,.28,1)">`:`<div data-logo="" style="width:${t}px;height:${t}px;border-radius:7px;background:linear-gradient(135deg,#1e81b0,#eab676);box-shadow:0 0 20px rgba(30,129,176,.5);transition:transform .5s cubic-bezier(.22,.9,.28,1)"></div><span style="font-family:Sora,sans-serif;font-weight:700;font-size:${n}px;letter-spacing:-.03em">${a}</span>`}function re(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var ii=Object.freeze(["halaman","listing","marketing"]);function Mn(e){let a=[],t=r=>Array.from(e.querySelectorAll(r)),n=r=>e.querySelector(r);return a.push(si(t)),a.push(li(t)),a.push(di(t)),a.push(pi(t)),a.push(gi(n,t)),a.push(ui(t)),a.push(fi(e)),()=>a.splice(0).forEach(r=>r())}function si(e){let a=[];return e("[data-word]").forEach((t,n)=>{t.style.display="inline-block",t.style.opacity="0",t.style.filter="blur(10px)",t.style.transform="translateY(28px) rotateX(-40deg)",t.style.transition="opacity .8s cubic-bezier(.22,.9,.28,1), transform .9s cubic-bezier(.22,.9,.28,1), filter .8s ease",t.style.transitionDelay=`${200+n*75}ms`,a.push(setTimeout(()=>{t.style.opacity="1",t.style.filter="none",t.style.transform="none"},60))}),()=>a.forEach(t=>clearTimeout(t))}function li(e){let a=e("[data-reveal]"),t=[];if(!a.length)return()=>{};a.forEach((r,o)=>{r.style.opacity="0",r.style.transform="translateY(26px)",r.style.transition="opacity .9s cubic-bezier(.22,.9,.28,1), transform .9s cubic-bezier(.22,.9,.28,1)",r.style.transitionDelay=`${Math.min(o,4)*80}ms`});let n=new IntersectionObserver(r=>{r.forEach(o=>{if(!o.isIntersecting)return;let i=o.target;i.style.opacity="1",i.style.transform="none",i.querySelectorAll("[data-bar]").forEach((c,d)=>{c.style.animation=`barGrow .85s cubic-bezier(.22,.9,.28,1) ${d*110}ms both`}),i.querySelectorAll("[data-lead]").forEach((c,d)=>{t.push(setTimeout(()=>{c.style.opacity="1",c.style.transform="none"},300+d*420))}),i.querySelectorAll("[data-pop]").forEach((c,d)=>{c.style.opacity="0",c.style.transform="translateY(14px) scale(.96)",t.push(setTimeout(()=>{c.style.opacity="1",c.style.transform="none"},260+d*130))});let s=i.querySelector("[data-type]");s&&ci(s,t);let l=i.querySelector("[data-status]");l&&t.push(setTimeout(()=>{l.textContent="Tayang",l.style.color="#15803d",l.style.background="rgba(21,128,61,.12)"},1600)),i.querySelectorAll("[data-row]").forEach((c,d)=>{c.style.opacity="0",c.style.transform="translateX(-14px)",c.style.transition=`opacity .5s ease ${d*90}ms, transform .5s cubic-bezier(.22,.9,.28,1) ${d*90}ms, background .25s`,requestAnimationFrame(()=>{c.style.opacity="1",c.style.transform="none"})}),n.unobserve(i)})},{threshold:.14,rootMargin:"0px 0px -6% 0px"});return a.forEach(r=>n.observe(r)),()=>{n.disconnect(),t.forEach(r=>clearTimeout(r))}}function ci(e,a){let t=e.getAttribute("data-type")||"",n=0,r=()=>{e.textContent=t.slice(0,n++),n<=t.length&&a.push(setTimeout(r,42))};r()}function di(e){let a=[];return e("[data-tilt]").forEach(t=>{let n=o=>{let i=t.getBoundingClientRect(),s=(o.clientX-i.left)/i.width-.5,l=(o.clientY-i.top)/i.height-.5;t.style.transform=`perspective(1000px) rotateY(${(s*6).toFixed(2)}deg) rotateX(${(-l*6).toFixed(2)}deg) translateY(-5px)`,t.style.transitionDuration=".12s"},r=()=>{t.style.transitionDuration=".5s",t.style.transform="none"};t.addEventListener("pointermove",n),t.addEventListener("pointerleave",r),a.push(()=>{t.removeEventListener("pointermove",n),t.removeEventListener("pointerleave",r)})}),()=>a.forEach(t=>t())}function pi(e){let a=[];return e("[data-magnet]").forEach(t=>{let n=o=>{let i=t.getBoundingClientRect(),s=(o.clientX-(i.left+i.width/2))*.22,l=(o.clientY-(i.top+i.height/2))*.3;t.style.transform=`translate(${s.toFixed(1)}px,${l.toFixed(1)}px)`},r=()=>{t.style.transform="none"};t.addEventListener("pointermove",n),t.addEventListener("pointerleave",r),a.push(()=>{t.removeEventListener("pointermove",n),t.removeEventListener("pointerleave",r)})}),()=>a.forEach(t=>t())}function ui(e){let a=[];return e("[style-hover]").forEach(t=>{let n=mi(t.getAttribute("style-hover"));if(!n.length)return;let r=null,o=()=>{r=n.map(([s])=>[s,t.style.getPropertyValue(s)]),n.forEach(([s,l])=>t.style.setProperty(s,l))},i=()=>{(r||[]).forEach(([s,l])=>{l?t.style.setProperty(s,l):t.style.removeProperty(s)}),r=null};t.addEventListener("pointerenter",o),t.addEventListener("pointerleave",i),a.push(()=>{t.removeEventListener("pointerenter",o),t.removeEventListener("pointerleave",i)})}),()=>a.forEach(t=>t())}function mi(e){return String(e||"").split(";").map(a=>a.trim()).filter(Boolean).map(a=>{let t=a.indexOf(":");return t===-1?null:[a.slice(0,t).trim(),a.slice(t+1).trim()]}).filter(Boolean)}function gi(e,a){let t=e("[data-progress]"),n=e("[data-scrollhint]"),r=a("[data-navlink]"),o=!1,i=()=>{o||(o=!0,requestAnimationFrame(()=>{o=!1;let s=window.scrollY,l=Math.max(document.body.scrollHeight-window.innerHeight,1),c=Math.min(s/l,1);t&&(t.style.width=`${(c*100).toFixed(2)}%`),n&&(n.style.opacity=s>120?"0":"1");let d=-1;ii.forEach((p,u)=>{let m=document.getElementById(`saas_landing_${p}`);m&&m.getBoundingClientRect().top<window.innerHeight*.45&&(d=u)}),r.forEach((p,u)=>{p.style.color=u===d?"#17698F":"rgba(28,25,23,.62)"})}))};return window.addEventListener("scroll",i,{passive:!0}),i(),()=>window.removeEventListener("scroll",i)}function fi(e){let a=t=>{let n=t.target.closest("[data-scroll]");!n||!e.contains(n)||(t.preventDefault(),bi(n.getAttribute("data-scroll")))};return e.addEventListener("click",a),()=>e.removeEventListener("click",a)}function bi(e){let a=document.getElementById(`saas_landing_${e}`);a&&a.scrollIntoView({behavior:document.hidden?"instant":"smooth",block:"start"})}var oe="saas-landing-active",jn="saas_landing_style",Pn="saas_landing_font",Bn="saas_landing_font_preconnect",hi="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap",ki=["https://fonts.googleapis.com","https://fonts.gstatic.com"],xi=`
#saas_landing_root, #saas_landing_root *{box-sizing:border-box}
html.${oe}{scroll-behavior:smooth}
body.${oe}{background:#fdfdfc;overflow-x:clip}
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
`;function Tn(){if(!document.getElementById(jn)){let e=document.createElement("style");e.id=jn,e.textContent=xi,document.head.append(e)}if(document.getElementById(Bn)||ki.forEach((e,a)=>{let t=document.createElement("link");a===0&&(t.id=Bn),t.rel="preconnect",t.href=e,t.crossOrigin="anonymous",document.head.append(t)}),!document.getElementById(Pn)){let e=document.createElement("link");e.id=Pn,e.rel="stylesheet",e.href=hi,document.head.append(e)}document.documentElement.classList.add(oe),document.body.classList.add(oe)}function Rn(){document.documentElement.classList.remove(oe),document.body.classList.remove(oe)}function zn(){let e=null,a=null,t=null,n=null;return K({mount(){return e=document.createElement("div"),e.id="saas_landing_root",e.className="relative w-full overflow-x-clip",e.style.overflowX="clip",e.style.background="#FDFDFC",e.innerHTML=$n({namaMerek:S.appName,tagline:S.appTagline,tautanWhatsapp:yi(),alamatEtalase:vi(),logoUrl:Ee(S.uploadedLogoUrl)}),Tn(),r(),e},bindEvents(){!e||a||(a=Mn(e))},unmount(){a?.(),a=null},dispose(){a?.(),a=null,Rn(),o(),e=null}});function r(){t=document.querySelector("#app header"),t&&(n=t.style.display,t.style.display="none")}function o(){t&&(t.style.display=n??"",t=null,n=null)}}function yi(){let e=String(S.contact?.whatsapp??"").replace(/\D/g,"").replace(/^0/,"62");return e?`https://wa.me/${e}`:""}var _i="carlynk.id";function vi(){return`${_i}/s/showroom-anda`}var In="public.carlynk-landing",Na=Object.freeze([{name:"public.carlynk-landing",label:"Landing Carlynk",path:"/carlynk-landing",description:"Halaman marketing Carlynk mengikuti berkas desain, menyasar pemilik showroom.",page:Ln},{name:"public.saas-landing",label:"Landing SaaS Jual Beli Mobil",path:"/saas-landing",description:"Halaman marketing SaaS untuk showroom, marketing, dan buyer.",page:zn},{name:"public.catalog-alias",label:"Katalog Mobil Publik",path:"/public",description:"Halaman katalog mobil lama yang tetap tersedia di #/public.",page:Qt},{name:"public.auth-landing",label:"Login / Register",path:"/auth",description:"Halaman autentikasi publik untuk buyer, showroom, admin, dan marketing.",page:bn}]);function _c(){return Na.map(({name:e,label:a,path:t,description:n})=>({name:e,label:a,path:t,description:n}))}function wi(e=""){return Na.find(a=>a.name===e)??Na.find(a=>a.name===In)}function vc(){let e=k.get("working.adminWebConfig.config.data",null),a=k.get("snapshot.admin.webConfig.data",null),t=pn(),n=e?.landing_page_route_name??a?.landing_page_route_name??t?.landingPage?.routeName??t?.landing_page_route_name??"";return wi(n)?.name??In}export{gt as a,ue as b,Ee as c,nr as d,_t as e,Ui as f,Ki as g,vt as h,Nt as i,ns as j,rs as k,Lt as l,qe as m,Ti as n,Ae as o,mn as p,pa as q,Qt as r,bn as s,Ea as t,zl as u,Ln as v,zn as w,_c as x,wi as y,vc as z};
