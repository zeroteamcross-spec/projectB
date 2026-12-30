import{a as hr,b as _r}from"./chunk-4A3STIKT.js";import{a as xr,c as X,d as Qe,e as ye,f as xe}from"./chunk-XXN7HEH4.js";import{a as et,b as tt}from"./chunk-HPUNBYTZ.js";import{b as wr}from"./chunk-KWJP3EII.js";import{d as Ze}from"./chunk-JUAJ3KFT.js";import{b as yr}from"./chunk-KVXMNHWO.js";import{a as mr,b as Pt,c as $t,d as Je,e as fr,g as Xe,h as ee,j as $e,k as Ie,m as br,o as z,w as q,x as vr,y as kr}from"./chunk-Z7XJWIQN.js";import{a as It}from"./chunk-ZQPKB4PK.js";import{a as Nt,e as Lt}from"./chunk-GOIFOI7T.js";import{a as gr}from"./chunk-UEGNDU4E.js";import{b as T,d as V,h as be,j as ur,k as he,o as ge,r as $}from"./chunk-FNRMQDU6.js";import{c as M}from"./chunk-NO2PYAMW.js";import{a as dr}from"./chunk-S3RRST75.js";function Ei(e,t){return e[t]||e.default||null}function Ar(e){return new Set(Object.values(e))}function Ba({locationRef:e=window.location,windowRef:t=window}={}){let r=Sr({locationRef:e}),n=()=>Sr({locationRef:e});return t.addEventListener("popstate",n),{redirected:r,dispose:()=>t.removeEventListener("popstate",n)}}function Sr({locationRef:e=window.location}={}){let t=Nt();if(!t.default)return!1;let r=Lt(e.hostname||e.host);if(!Ar(t).has(r))return!1;let n=Ii(e);if(n==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let i=Pi(t,r);if(n==="/"&&i!==null)return Rt(e,r,i),!0;let a=Cr(t,r);if(a&&Ni({locationRef:e,path:n,host:r,role:a}))return!0;let o=`${e.search??""}${e.hash??""}`,s=Tt(`${n}${o}`,{locationRef:e,peta:t,currentHost:r});return s?(e.replace(s),!0):!1}function Tt(e,{locationRef:t=window.location,peta:r=Nt(),currentHost:n=Lt(t.hostname||t.host),inBuyerPreview:i=be()}={}){if(!r.default||!Ar(r).has(n))return null;let a=e.startsWith("/")?e:`/${e}`,o=a.search(/[?#]/),s=o===-1?a:a.slice(0,o),l=o===-1?"":a.slice(o);if(s==="/admin/tasks")return`${t.protocol}//${r.default}/tasks`;let c=Cr(r,n);if(c)return Ci(c,s)||Nr(c,s)||Li(s)||i&&c==="seller"&&!Er(s)?null:`${t.protocol}//${r.default}${s}${l}`;let p=Er(s),d=p?Ei(r,p):null;return!d||d===n?null:`${t.protocol}//${d}${s}${l}`}function Rt(e,t,r){e.replace(`${e.protocol}//${t}${r}`)}function Cr(e,t){return Object.keys(e).find(r=>r!=="default"&&e[r]===t)??null}var Ai={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"],mitra:["/mitra"]};function Ci(e,t){return(Ai[e]??[]).some(r=>t===r||t.startsWith(`${r}/`))}function Nr(e,t){return e==="mitra"?t==="/login/mitra":t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function Ni({locationRef:e,path:t,host:r,role:n}){return t.startsWith("/google-login/")?Nr(n,t)?!1:(Rt(e,r,n==="mitra"?"/login/mitra":`/google-login/${n}`),!0):t.startsWith("/login/")&&t!==`/login/${n}`?(Rt(e,r,`/login/${n}`),!0):!1}function Li(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function Pi(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":e.mitra&&t===e.mitra?"/login/mitra":null}function Er(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e==="/mitra"||e.startsWith("/mitra/")||e==="/login/mitra"?"mitra":e.startsWith("/google-login/")||e.startsWith("/login/")?$i(e):null}function $i(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":t==="mitra"?"mitra":null}function Ii(e){let r=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}function Ua(e,t){let r=null,n=null,i=()=>r?Promise.resolve(r):(n??(n=Promise.resolve().then(e).then(o=>{let s=o?.[t];if(typeof s!="function")throw new Error(`Halaman ${t} tidak ditemukan di modulnya.`);return r=s,s}).catch(o=>{throw n=null,o})),n),a=(...o)=>{if(!r)throw new Error(`Halaman ${t} dipanggil sebelum kodenya dimuat.`);return r(...o)};return a.load=i,a.isLoaded=()=>!!r,a}function Mt(e){return typeof e?.load=="function"?e.load:typeof e?.page?.load=="function"?e.page.load:null}var Lr="projectB:page-code-reload",Ri=60*1e3;function Y(e){let t=Ti(e);if(!ur(t)){he();return}let r=Tt(t);if(r){window.location.replace(r);return}let n=window.location.pathname+window.location.search;t!==n&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function Ti(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function Ka(e=document){let t=r=>{if(r.defaultPrevented||r.button!==0||r.metaKey||r.ctrlKey||r.shiftKey||r.altKey)return;let n=r.target.closest?.("a[href]");if(!n||n.target&&n.target!=="_self"||n.hasAttribute("download"))return;let i=n.getAttribute("href")||"";if(i.startsWith("#/")){r.preventDefault(),Y(i);return}if(i===""||i==="#"){r.preventDefault();return}let a;try{a=new URL(n.href,window.location.href)}catch{return}a.origin!==window.location.origin||a.pathname===window.location.pathname&&a.search===window.location.search&&a.hash||(r.preventDefault(),Y(a.pathname+a.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function Mi(e,t=null){if(!Array.isArray(e))return e??"public";let r=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(r)?r:e[0]??"public"}var Pr=class{constructor({outlet:t,store:r,preloadManager:n,bus:i,notFound:a=null,guard:o=null,resolveMissing:s=null,resolveArea:l=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=l,this.outletResolver=t,this.store=r,this.preloadManager=n,this.bus=i,this.notFound=a,this.guard=o,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){Y(t)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let t=this.navigationSeq;$.beginNavigation();let r=this.location(),n=this.match(r.path);if(!n&&typeof this.resolveMissing=="function")try{await this.resolveMissing(r.path)&&(n=this.match(r.path))}catch(y){console.error("Gagal memuat modul rute secara malas.",y)}let i=n?.route??null,a=n?.params??{},o=this.guard?.({route:i,params:a,location:r,router:this,store:this.store,bus:this.bus})??{type:"allow",route:i},s=o.route??i,l=o.params??a;if(o.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...o.meta,toPath:o.path}),this.navigate(o.path);return}let c=s?null:this.resolveArea?.(r.path)??null,p={name:s?.name??null,path:r.path,params:l,query:r.query,route:s,requestedRoute:i,area:c,access:o,store:this.store,router:this,bus:this.bus},[,d]=await Promise.all([this.ensureRoleSnapshot(s,c),this.loadRoutePage(s,r)]);if(t!==this.navigationSeq||!d)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:p.name,path:p.path,params:p.params,query:p.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:c?{name:null,path:r.path,shell:c.shell??"app",role:c.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",p);let m=this.jalurTampil!==r.path;if(this.jalurTampil=r.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,p).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",p):null).catch(y=>this.bus?.emit("route:hydrate-error",{error:y,route:s,context:p}))}pulangkanGulir(t){let r=this.gulirDitahan;this.gulirDitahan=!1,!(!t||r)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,r){let n=this.outlet(),i=zi(t);i.__workingStateKey=r.route?.workingStateKey??null,i.__routeName=r.route?.name??null,this.activePage=i,await this.call(i,"bootstrap",r);let a=await i.mount(r);n.replaceChildren(a),await this.call(i,"bindEvents",r)}async loadRoutePage(t,r){let n=Mt(t);if(!n)return!0;try{return await n(),!0}catch(a){console.error(`Gagal memuat kode halaman ${t?.name??""}.`,a)}let i=`${r?.path??"/"}${window.location.search??""}`;return Di(i)||this.bus?.emit("route:page-load-error",{route:t,path:r?.path??null}),!1}prefetchNextPages(t){let r=t?.prefetch;try{r=typeof r=="function"?r():r}catch{return}if(!Array.isArray(r)||!r.length)return;let n=()=>r.forEach(i=>{Mt({page:i})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(n,{timeout:1200}):window.setTimeout(n,600)}async ensureRoleSnapshot(t,r=null){if(!this.preloadManager)return null;if(!t)return r?.role&&r.role!=="public"?(this.preloadManager.ensureBackground(r.role),null):r?null:this.preloadManager.boot("public");let n=Mi(t.role,this.store);if(n==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let a=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");a&&a!=="public"&&this.preloadManager.ensureBackground(a)}return null}let i=t.preload?.snapshot;return Array.isArray(i)?this.preloadManager.ensureForRoute(n,i):this.preloadManager.boot(n)}async call(t,r,n={}){typeof t?.[r]=="function"&&await t[r](n)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",r=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(r))}}match(t){for(let r of this.routes){let n=t.match(r.pattern);if(n)return{route:r,params:n.groups??{}}}return null}compile(t){let r=this.normalize(t),n=[],i=r.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(a,o)=>(n.push(o),`__PARAM_${n.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(a,o)=>`(?<${n[Number(o)]}>[^/]+)`);return new RegExp(`^${i}$`)}normalize(t){let r=`/${String(t||"/").replace(/^#?\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function Di(e){try{let t=JSON.parse(window.sessionStorage.getItem(Lr)||"null");if(t?.target===e&&Date.now()-Number(t.at??0)<Ri)return!1;window.sessionStorage.setItem(Lr,JSON.stringify({target:e,at:Date.now()}))}catch{return!1}return window.location.assign(e),!0}function zi(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}var G="modules.public.context",$r={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},H={get(){return T.get(G,{...$r})},current(){return this.get()},activeAffiliate(){return T.get(`${G}.affiliate`,null)},activeShowroom(){return T.get(`${G}.showroom`,null)},isAffiliateActive(){return T.get(`${G}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return T.get(`${G}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return T.get(`${G}.invalidSlug`,"")},setAffiliate(e){T.patchState(G,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){T.patchState(G,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){T.patchState(G,{...$r,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){T.patchState(G,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Ir(e,t="",r=""){let i=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(i.length<2||["af","a"].includes(i[0].toLowerCase()))return"";let[a,,...o]=i,s=String(r??"").trim()?encodeURIComponent(String(r).trim()):a,l=String(t??""),c=l&&!l.startsWith("?")?`?${l}`:l;return`/${[s,...o].join("/")}${c}`}var _e=["icon","shortcut icon","apple-touch-icon"],Rr=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),zr=new RegExp(`^(?:${mr.join("|")})$`),le=null,we=null,ce=null,rt="",se=null,nt=null,it="",Tr="",ot=null,Re=null,Mr="",Dt=null;function Bi(e){let t=typeof window<"u"?window.location.pathname:"";return Dr(t,e)||Dr(Je(),e)}function Dr(e,t){let[r="",n=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(i=>{try{return decodeURIComponent(i).toLowerCase()}catch{return i.toLowerCase()}});return!r||n!==t||r==="af"||r==="a"||zr.test(r)?"":r}var lt="",ct="";function Br(e){return lt?`${lt} | ${e}`:e}function W(e){let t=String(e?.showroom?.icon_url??"").trim(),r=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!r||(le===null&&(le={title:document.title,icons:Object.fromEntries(_e.map(n=>[n,document.head.querySelector(`link[rel="${n}"]`)?.getAttribute("href")??null]))}),we=e?.id??null,r&&(ct=r,document.title=Br(r)),t&&_e.forEach(n=>pt(n,t)))}function at(){le!==null&&(ct="",document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(le.title):le.title,_e.forEach(e=>{let t=le.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):pt(e,t)}),le=null,we=null)}function pt(e,t){let r=`link[rel="${e.replace(/"/g,'\\"')}"]`,n=document.head.querySelectorAll(r),i=n[0];i?n.forEach((a,o)=>o>0&&a.remove()):(i=document.createElement("link"),i.rel=e,document.head.append(i)),i.getAttribute("href")!==t&&(i.href=t)}var te={setPageTitle(e=""){let t=String(e??"").trim();t!==lt&&(lt=t,ct&&(document.title=Br(ct)))},restore(){return H.setDefault(),null},current(){return H.current()},activeAffiliate(){return H.activeAffiliate()},activeShowroom(){return H.activeShowroom()},isAffiliateActive(){return H.isAffiliateActive()},invalidSlug(){return H.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=String(t.showroomSlug??Bi(r)).trim().toLowerCase(),i=this.activeAffiliate(),a=String(i?.showroom?.slug??"").toLowerCase();if(i?.slug?.toLowerCase?.()===r&&i.sellerUserId&&(!n||!a||a===n))return i.showroom&&W({id:i.showroom.id,showroom:i.showroom}),$t(i.slug,i.showroom?.slug??""),Ie(z.user()),i;let o=await hr.validateReferralCode(r,{...t,showroomSlug:n});if(t.isStale?.())return null;if(!o?.is_valid||!o?.affiliate_id||!o?.seller_user_id)return Dt=o?.affiliate_id?{slug:r,showroomSlug:String(o?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(r),null;Dt=null;let s={id:Number(o.affiliate_id),slug:o.referral_code??r,sellerUserId:Number(o.seller_user_id),contactWhatsapp:o.contact_whatsapp??o?.affiliate?.phone_number??o?.showroom?.phone_number??o?.seller?.phone_number??"",chatToShowroom:o.chat_to_showroom===!0,profile:o.affiliate??null,seller:o.seller??null,showroom:o.showroom??null,isActive:o.showroom?.is_active!==!1};return H.setAffiliate(s),s.showroom?W({id:s.showroom.id,showroom:s.showroom}):we!==null&&at(),$t(s.slug,s.showroom?.slug??""),Ie(z.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(Re)return Re;let e=fr(),t=Je(),r=()=>z.role()==="buyer"&&st(window.location.pathname);if(!e||t===Mr||!r())return Promise.resolve(null);let n=()=>!!(this.activeAffiliate()||this.activeShowroom())||Je()!==t||!r();return Re=this.activateAffiliateBySlug(e,{isStale:n}).then(i=>(!i&&!n()&&(Mr=t),i)).catch(()=>null).finally(()=>{Re=null}),Re},async activateShowroomBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r&&n.sellerUserId)return W(n),Pt(n.slug),Ie(z.user()),n;let i=await $e.validateSlug(r,t);if(!i?.is_valid||!i?.seller_user_id)return this.clearInvalidSlug(r),null;let a={id:Number(i.showroom?.id??0),slug:i.slug??i.showroom?.slug??r,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.showroom?.phone_number??i?.seller?.phone_number??"",seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return H.setShowroom(a),W(a),Pt(a.slug),Ie(z.user()),a},clear(){we!==null&&at(),H.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(z.role()!=="buyer"||!st(e))return Promise.resolve(null);let t=z.user(),r=ee(t);if(!r)return Promise.resolve(null);let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r)return rt=r,se=n,W(n),Promise.resolve(n);let i=this.activeAffiliate();if(i?.showroom?.slug?.toLowerCase?.()===r){let o={id:i.showroom.id,showroom:i.showroom};return rt=r,se=o,W(o),Promise.resolve(o)}if(rt===r&&se)return W(se),Promise.resolve(se);if(it===r&&nt)return nt;if(Tr===r)return Promise.resolve(null);rt=r,se=null,Tr=r,it=r;let a=$e.validateSlug(r).then(o=>{let s=z.user(),l=ee(s);if(z.role()!=="buyer"||l!==r||!st(window.location.pathname)||!o?.is_valid||!o?.seller_user_id||!o?.showroom)return null;let c={id:Number(o.showroom.id??0),slug:o.slug??o.showroom.slug??r,sellerUserId:Number(o.seller_user_id),showroom:o.showroom,isActive:o.showroom.is_active!==!1};return se=c,W(c),c}).catch(()=>null).finally(()=>{it===r&&(nt=null,it="")});return nt=a,a},applyAffiliateAccountBranding(e){let t=Number(e?.id??0);t&&(ot={id:t,showroom:{icon_url:e.iconUrl??"",tab_title:e.tabTitle??"",name:e.name??""}},W(ot))},syncBrandingFromPath(e=""){let t=String(e??""),r=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&r==="/daftar-showroom"){we!==null&&at(),(H.activeShowroom()||H.activeAffiliate())&&H.setDefault(),Ui();return}if(Hi(),st(r)&&z.role()==="buyer"){let s=ee(z.user()),l=this.activeShowroom(),c=this.activeAffiliate();l&&(!s||l.slug?.toLowerCase?.()===s)?W(l):c?.showroom&&(!s||c.showroom.slug?.toLowerCase?.()===s)?W({id:c.showroom.id,showroom:c.showroom}):this.syncBuyerShowroomBranding(r);return}if(z.role()==="affiliate_admin"&&Oi(r)){ot&&W(ot);return}if(this.isCustomDomainShowroomPath(t))return;let i=/^\/(?:showrooms|s|af|a)\//.test(t),a=t.match(/^\/([^/]+)/),o=!!a&&!zr.test(a[1]);i||o||(we!==null&&at(),(H.activeShowroom()||H.activeAffiliate())&&H.setDefault())},clearInvalidSlug(e){H.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),r=Dt;if(!t||!e.params?.marketingSlug||r?.slug!==t||this.customDomainShowroomSlug())return!1;let n=Ir(window.location.pathname,window.location.search,r.showroomSlug);return n?(window.location.replace(n),await new Promise(i=>setTimeout(i,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let r=String(e.path??""),n=this.customDomainShowroomSlug();if(n&&this.isCustomDomainShowroomPath(r))return n;let i=String(e.params?.slug??"").trim().toLowerCase();if(!i)return"";let a=r.startsWith(`/showrooms/${i}`)||r.startsWith(`/s/${i}`)||r===`/${i}`||r.startsWith(`/${i}/`),o=t.includes("showroom");return a||o?i:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let r=this.activeShowroom();return r?.id?{...e,showroom_id:r.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp){let i=t.showroom?.name??"";return{phone:t.contactWhatsapp,label:t.chatToShowroom?i?`Showroom ${i}`:"Showroom":t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""}}let r=this.activeShowroom();if(r?.contactWhatsapp)return{phone:r.contactWhatsapp,label:r.showroom?.name?`Showroom ${r.showroom.name}`:"Showroom",showroomSlug:r.slug??r.showroom?.slug??""};let n=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return n?{phone:n,label:"Listing"}:{phone:dr.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),r=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!r&&Number(r.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let i=String(e.showroom_slug??"").trim();return i?`/${encodeURIComponent(i)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Oi(e=""){return/^\/(?:affiliate|profile|notifications)(?:\/|$)/.test(String(e??""))}function st(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Ui(){ce===null&&(ce={title:document.title,icons:Object.fromEntries(_e.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Rr&&_e.forEach(e=>pt(e,Rr))}function Hi(){ce!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(ce.title):ce.title,_e.forEach(e=>{let t=ce.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):pt(e,t)}),ce=null)}function pe(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([n,i])=>{i!=null&&i!==""&&t.set(n,i)});let r=t.toString();return r?`?${r}`:""}var ve={async snapshot(e={},t={}){let r=await $.get(`/notifications/snapshot${pe(e)}`,t);return{unread_count:r.data?.unread_count??0,items:r.data?.items??[]}},async list(e={},t={}){let r=await $.get(`/notifications${pe(e)}`,t);return{items:r.data?.items??[],next_cursor:r.data?.next_cursor??null,unread_count:r.data?.unread_count??0}},async markRead(e,t={}){let r=await $.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:r.data?.id??e,is_read:!!r.data?.is_read,read_at:r.data?.read_at??null,unread_count:r.data?.unread_count??0}},async markAllRead(e={}){let t=await $.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var Ut="modules.notifications",Or=5,Q=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),O={get(){return Fi(),T.get(Ut,ke())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),r=Fr(t),n=qr(ut(e.items).slice(0,Or),t,r);return K({...t,unreadCount:jr(e,t,r),items:n,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:r=null}={}){let n=this.get(),i=Fr(n),a=ut(e.items),o=t?zt(n.workingItems??[],a):a,s=qr(o,n,i);return K({...n,unreadCount:jr(e,n,i),workingItems:s,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:r??n.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let r=Ht(e.status??this.get().activeFilter??"all"),n=e.cursor??null;this.setLoading(!0);try{let i=await ve.list({...e,status:r},t);return this.hydrate(i,{append:!!n,filter:r})}catch(i){throw this.setError(i),i}},setLoading(e){K({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){K({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:Yi(e)},"notifications:error")},applyMarkRead(e,t=Te()){let r=this.get(),n=String(e),i=Hr(r.items,n)||Hr(r.workingItems,n);K({...r,unreadCount:i?Math.max(0,Number(r.unreadCount??0)-1):Number(r.unreadCount??0),items:dt(r.items,n,t),workingItems:dt(r.workingItems,n,t),markingIds:{...r.markingIds??{},[n]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let r=this.get(),n=String(e),i={...r.markingIds??{}};delete i[n];let a=t.read_at??t.readAt??Te();return K({...r,unreadCount:Ot(t.unread_count,t.unreadCount,r.unreadCount,0),items:dt(r.items,n,a),workingItems:dt(r.workingItems,n,a),markingIds:i,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let r=String(e??"");if(!r)return this.get();let n=this.get();if(Wi(n,r)?.isRead)return n;this.applyMarkRead(r);try{let a=await ve.markRead(r,t);return this.completeMarkRead(r,a)}catch(a){throw this.restore(n,"notifications:mark-read-rollback"),this.setError(a),a}},applyMarkAllRead(e=Te()){let t=this.get();K({...t,unreadCount:0,items:Bt(t.items,e),workingItems:Bt(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return K({...t,unreadCount:Ot(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let r=await ve.markAllRead(e);return this.completeMarkAllRead(r)}catch(r){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(r),r}},restore(e,t="notifications:rollback"){K(e??ke(),t)},pushNotification(e){let t=Wr(e);if(!t.id)return this.get();let r=this.get(),n=Ur(r.items,t.id),i=Ur(r.workingItems,t.id),a=!n&&!i&&!t.isRead?1:0,o=zt([t],r.items??[]).slice(0,Or),s=qi(t,r.activeFilter)?zt([t],r.workingItems??[]):r.workingItems??[];return K({...r,unreadCount:Math.max(0,Number(r.unreadCount??0)+a),items:o,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){K(ke(),"notifications:reset")},subscribe(e){return T.subscribe((t,r)=>{e(t.modules?.notifications??ke(),r)},{includeScoped:!0})}};function Fi(){T.get(Ut,void 0)===void 0&&K(ke(),"notifications:init")}function K(e,t){T.patchState(Ut,ji(e),t)}function ke(){return{unreadCount:Q.unreadCount,items:[],workingItems:[],nextCursor:Q.nextCursor,activeFilter:Q.activeFilter,isHydrated:Q.isHydrated,isLoading:Q.isLoading,isMarkingAllRead:Q.isMarkingAllRead,markingIds:{},error:Q.error,lastSyncedAt:Q.lastSyncedAt,lastMutationAt:Q.lastMutationAt}}function ji(e={}){return{...ke(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:ut(e.items),workingItems:ut(e.workingItems),activeFilter:Ht(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function ut(e=[]){return(Array.isArray(e)?e:[]).map(Wr).filter(t=>t.id!=="")}function Wr(e={}){let t=e.id??e.notification_id??"",r=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:Ki(r)?r:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function Ht(e){return["all","unread","read"].includes(e)?e:"all"}function qi(e,t="all"){let r=Ht(t);return r==="unread"?!e.isRead:r==="read"?e.isRead:!0}function zt(e=[],t=[]){let r=new Set;return[...e,...t].filter(n=>{let i=String(n.id??"");return!i||r.has(i)?!1:(r.add(i),!0)})}function Ur(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r)}function Hr(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r&&!n.isRead)}function Wi(e,t){let r=String(t);return[...e.items??[],...e.workingItems??[]].find(n=>String(n.id)===r)??null}function dt(e=[],t,r){let n=String(t);return(e??[]).map(i=>String(i.id)===n?{...i,isRead:!0,readAt:i.readAt??r}:i)}function Bt(e=[],t){return(e??[]).map(r=>({...r,isRead:!0,readAt:r.readAt??t}))}function Fr(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function jr(e={},t={},r=!1){let n=Ot(e.unread_count,e.unreadCount,t.unreadCount,0);return r?Math.min(n,Number(t.unreadCount??0)):n}function qr(e=[],t={},r=!1){if(!r)return e;if(t.isMarkingAllRead)return Bt(e,Te());let n=new Map;return[...t.items??[],...t.workingItems??[]].filter(i=>i?.isRead).forEach(i=>n.set(String(i.id),i.readAt??Te())),e.map(i=>{let a=n.get(String(i.id));return a?{...i,isRead:!0,readAt:a}:i})}function Ot(...e){for(let t of e){let r=Number(t);if(Number.isFinite(r))return Math.max(0,r)}return 0}function Ki(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Yi(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function Te(){return new Date().toISOString()}var Kr={async list(e={},t={}){let r=await $.get(`/cars${pe(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async detail(e,t={}){return(await $.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await $.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let r=await $.get(`/seller/cars${pe(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async sellerStats(e={}){return(await $.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let r=await $.get(`/admin/cars${pe(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async adminDetail(e,t={}){return(await $.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await $.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},r={}){return(await $.patch(`/seller/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async sellerArchive(e,t={}){return(await $.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await $.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},r={}){return(await $.patch(`/admin/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async adminArchive(e,t={}){return(await $.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,r={}){return(await $.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},r)).data?.car??null}};var Yr="",Me=null;function Vi(){return ee(z.user())}function Ft({signal:e}={}){let t=Vi();return t?(Yr===t&&Me||(Yr=t,Me=$e.validateSlug(t,{signal:e}).then(r=>!r?.is_valid||!r?.showroom?null:{slug:t,id:Number(r.showroom.id??0),name:String(r.showroom.name??"").trim(),logoUrl:String(r.showroom.header_logo_url??"").trim(),headerColor:String(r.showroom.header_color??"").trim(),...Gr(r.showroom),whatsapp:String(r.contact_whatsapp??r.showroom.phone_number??r.seller?.phone_number??"").trim()}).catch(()=>(Me=null,null))),Me):Promise.resolve(null)}function Gr(e){return{iconUrl:String(e?.icon_url??"").trim(),phone:String(e?.phone_number??"").trim(),address:String(e?.address??"").trim(),cityName:String(e?.city_name??"").trim(),socials:{instagram_url:String(e?.instagram_url??"").trim(),facebook_url:String(e?.facebook_url??"").trim(),youtube_url:String(e?.youtube_url??"").trim(),tiktok_url:String(e?.tiktok_url??"").trim()}}}var Vr="",mt=null;async function Jr(){let e=Xe(z.user());return e?((Vr!==e||!mt)&&(Vr=e,mt=_r(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim(),...Gr(t)}).catch(()=>(mt=null,null))),await mt??Ft()):null}async function Ss({limit:e=4,signal:t}={}){let r=await Ft({signal:t});return r?.id?{cars:(await Kr.list({limit:e,showroom_id:r.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:r}:{cars:[],showroom:r}}async function Es(e,t){if(!t?.id)return;let r=window.location.pathname;await te.restoreLastViewedMarketing(),window.location.pathname===r&&e?.navigate(te.carDetailPathFor(t))}async function Xr(){if(await te.restoreLastViewedMarketing(),te.activeAffiliate()||te.activeShowroom())return te.resolveWhatsAppTarget(null);let e=await Ft();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:te.resolveWhatsAppTarget(null)}var Gi=Object.freeze([Object.freeze({key:"instagram",field:"instagram_url",label:"Instagram",icon:"instagram",placeholder:"@namaakun atau link Instagram",domains:["instagram.com","instagr.am"]}),Object.freeze({key:"facebook",field:"facebook_url",label:"Facebook",icon:"facebook",placeholder:"Nama halaman atau link Facebook",domains:["facebook.com","fb.com","fb.me"]}),Object.freeze({key:"youtube",field:"youtube_url",label:"YouTube",icon:"youtube",placeholder:"@namakanal atau link YouTube",domains:["youtube.com","youtu.be"]}),Object.freeze({key:"tiktok",field:"tiktok_url",label:"TikTok",icon:"tiktok",placeholder:"@namaakun atau link TikTok",domains:["tiktok.com"]})]);function Qr(e){return Gi.flatMap(t=>{let r=Xi(e?.[t.field],t.domains);return r?[{...t,url:r,display:Ji(r)}]:[]})}function Ji(e){try{let t=new URL(String(e??"")),r=t.hostname.replace(/^www\./,""),n=t.pathname.replace(/\/+$/,"");return`${r}${n}${t.search}`}catch{return String(e??"")}}function Xi(e,t){let r=String(e??"").trim();if(!r)return"";try{let n=new URL(r),i=n.hostname.toLowerCase(),a=t.some(o=>i===o||i.endsWith(`.${o}`));return n.protocol==="https:"&&a&&!n.username&&!n.password?n.href:""}catch{return""}}var Zr="pb-showroom-info-card-style";function en({id:e="showroom_info",title:t="Info Showroom",showroom:r=null,ownerName:n=null,phone:i="",socials:a=null,emptyName:o="Belum ada showroom",className:s=""}={}){to();let l=X(r?.header_color)||xr,c=document.createElement("section");c.id=e,c.className=`sic${s?` ${s}`:""}`,c.style.setProperty("--sic",l),c.style.setProperty("--sic-bg",xe(l,"135deg")),c.style.setProperty("--sic-fg",ye(l));let p=document.createElement("div");p.id=`${e}_band`,p.className="sic-band";let d=document.createElement("div");d.className="sic-top",d.append(Se("h2","sic-label",t));let m=tn(r?.header_logo_url);if(m){let C=document.createElement("img");C.id=`${e}_logo`,C.className="sic-logo",C.src=m,C.alt="",C.loading="lazy",C.addEventListener("error",()=>C.remove(),{once:!0}),d.append(C)}let y=document.createElement("div");y.className="sic-row";let _=Se("p","sic-name",String(r?.name??"").trim()||o);_.id=`${e}_name`,y.append(eo(e,r),_),p.append(d,y),c.append(p);let S=document.createElement("dl");S.id=`${e}_facts`,S.className="sic-facts";let N=[];n!==null&&N.push(["pemilik","Pemilik",String(n).trim()||"-"]);let L=String(i??"").trim();L&&N.push(["telepon","Telepon",L]),N.push(["alamat","Alamat",Zi(r)||"Alamat showroom belum diisi."]);let w=N.length===2;N.forEach(([C,P,v])=>{let u=document.createElement("div");if(u.id=`${e}_${C}`,w&&C!=="alamat"&&(u.className="sic-full"),C==="alamat"){u.className="sic-wide";let b=document.createElement("dt");b.append(M("location",{className:"h-3 w-3 shrink-0"}),document.createTextNode(P)),u.append(b,Se("dd","",v))}else u.append(Se("dt","",P),Se("dd","",v));S.append(u)}),c.append(S);let A=Qi(e,a);return A&&c.append(A),c}function Qi(e,t){let r=Qr(t);if(!r.length)return null;let n=document.createElement("ul");return n.id=`${e}_socials`,n.className="sic-socials",n.setAttribute("aria-label","Sosial media showroom"),r.length===1&&n.classList.add("is-single"),r.forEach(i=>{let a=document.createElement("li"),o=document.createElement("a");o.id=`${e}_social_${i.key}`,o.className=`sic-social is-${i.key}`,o.href=i.url,o.target="_blank",o.rel="noopener noreferrer",o.title=i.display,o.setAttribute("aria-label",`${i.label} showroom (buka di tab baru)`);let s=document.createElement("span");s.className="sic-social-mark",s.append(M(i.icon,{className:"h-3.5 w-3.5"})),o.append(s,Se("span","sic-social-name",i.label)),a.append(o),n.append(a)}),n}function Zi(e){let t=String(e?.address??"").trim(),r=String(e?.city_name??"").trim();return!r||t.toLowerCase().includes(r.toLowerCase())?t:t?`${t}, ${r}`:r}function eo(e,t){let r=document.createElement("span");r.id=`${e}_avatar`,r.className="sic-avatar",r.setAttribute("aria-hidden","true");let n=()=>M("showroom",{className:"h-5 w-5"}),i=tn(t?.icon_url);if(i){let a=document.createElement("img");a.src=i,a.alt="",a.loading="lazy",a.addEventListener("error",()=>a.replaceWith(n()),{once:!0}),r.append(a)}else r.append(n());return r}function tn(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function Se(e,t,r){let n=document.createElement(e);return t&&(n.className=t),n.textContent=r??"",n}function to(){if(typeof document>"u"||document.getElementById(Zr))return;let e=document.createElement("style");e.id=Zr,e.textContent=`
    .sic { display: grid; min-width: 0; overflow: hidden; border: 1px solid #e8ebf0; border-radius: 1.25rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -18px rgba(15, 23, 42, 0.25); }
    .sic-band { position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 0.85rem; padding: 1rem; color: var(--sic-fg); background: var(--sic-bg); }
    .sic-band::after { content: ""; position: absolute; right: -2.5rem; bottom: -3.5rem; z-index: -1; width: 9rem; height: 9rem; border-radius: 999px; background: color-mix(in srgb, var(--sic-fg) 9%, transparent); }
    .sic-top { display: flex; min-width: 0; align-items: center; justify-content: space-between; gap: 0.75rem; }
    .sic-label { margin: 0; font-size: 0.8rem; font-weight: 700; opacity: 0.85; }
    .sic-logo { display: block; max-width: 45%; height: 1.6rem; object-fit: contain; object-position: right center; }
    .sic-row { display: flex; min-width: 0; align-items: center; gap: 0.75rem; }
    .sic-avatar { display: grid; flex-shrink: 0; place-items: center; overflow: hidden; width: 3rem; height: 3rem; border-radius: 0.95rem; color: var(--sic); background: #ffffff; box-shadow: 0 6px 14px -8px rgba(0, 0, 0, 0.45); }
    .sic-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .sic-name { display: -webkit-box; overflow: hidden; margin: 0; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: 1rem; font-weight: 800; line-height: 1.3rem; overflow-wrap: anywhere; }
    .sic-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: 0; padding: 0.85rem 1rem 1rem; }
    .sic-facts > div { display: grid; gap: 0.1rem; min-width: 0; border-radius: 0.85rem; padding: 0.55rem 0.7rem; background: color-mix(in srgb, var(--sic) 7%, white); }
    .sic-facts dt { font-size: 10.5px; font-weight: 600; color: color-mix(in srgb, var(--sic) 45%, #4b5563); }
    .sic-facts dd { overflow: hidden; margin: 0; text-overflow: ellipsis; white-space: nowrap; font-size: 0.82rem; font-weight: 700; color: #111827; }
    .sic-facts > .sic-wide, .sic-facts > .sic-full { grid-column: 1 / -1; }
    .sic-wide dt { display: flex; align-items: center; gap: 0.3rem; }
    .sic-wide dd { overflow: visible; white-space: normal; line-height: 1.15rem; overflow-wrap: anywhere; }
    .sic-socials { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: -0.35rem 0 0; padding: 0 1rem 1rem; list-style: none; }
    .sic-socials.is-single { grid-template-columns: minmax(0, 1fr); }
    .sic-socials li { min-width: 0; }
    .sic-social { display: flex; min-width: 0; min-height: 2.75rem; align-items: center; gap: 0.45rem; border: 1px solid color-mix(in srgb, var(--sic) 14%, #e8ebf0); border-radius: 0.85rem; padding: 0.4rem 0.5rem; color: #111827; background: #ffffff; text-decoration: none; font-size: 0.8rem; font-weight: 700; transition: border-color 150ms ease, background-color 150ms ease; }
    .sic-social:hover { border-color: color-mix(in srgb, var(--sic) 40%, #e8ebf0); background: color-mix(in srgb, var(--sic) 5%, white); }
    .sic-social:focus-visible { outline: 2px solid var(--sic); outline-offset: 2px; }
    .sic-social-mark { display: grid; flex-shrink: 0; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 0.5rem; color: #ffffff; background: #111827; }
    .sic-social.is-instagram .sic-social-mark { background: linear-gradient(45deg, #f9a33b, #e1306c 55%, #833ab4); }
    .sic-social.is-facebook .sic-social-mark { background: #1877f2; }
    .sic-social.is-youtube .sic-social-mark { background: #ff0000; }
    .sic-social.is-tiktok .sic-social-mark { background: #111111; }
    .sic-social-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (min-width: 400px) { .sic-socials:not(.is-single) { grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr)); } }
  `,document.head.append(e)}var rn="pb-buyer-transaction-recap-style",ro="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.",no="http://www.w3.org/2000/svg",Z=132,De=18,io=1700,nn=[{key:"waiting",label:"Menunggu Pembayaran",color:"#f2a600"},{key:"booking",label:"Menunggu Pelunasan",color:"#257de0"},{key:"paid",label:"Lunas",color:"#00b894"},{key:"done",label:"Selesai",color:"#008a17"},{key:"cancel",label:"Batal",color:"#ec4647"}],oo={pending_payment:"waiting",dp_paid:"booking",paid:"paid",completed:"done",cancelled:"cancel",expired:"cancel",returned:"cancel"},ft=new Map;function ao(e=[],t=Date.now()){let r=Object.fromEntries(nn.map(i=>[i.key,0]));(Array.isArray(e)?e:[]).forEach(i=>{let a=oo[String(i?.transaction_status??"").toLowerCase()];a==="waiting"&&ho(i?.expires_at,t)&&(a="cancel"),a&&(r[a]+=1)});let n=nn.map(i=>({...i,count:r[i.key]}));return{total:n.reduce((i,a)=>i+a.count,0),parts:n}}function so(e,t){if(!t||!e)return"0%";let r=Math.round(e/t*100);return r===0?"<1%":`${r}%`}function an({transactions:e=[],loading:t=!1,failed:r=!1,onOpenHistory:n=null,onOpenCatalog:i=null}={}){yo();let a=ao(e),o=document.createElement("section");o.id="byrm_trx_recap",o.className="byrm-section",o.append(lo(a.total>0?n:null));let s=document.createElement("div");if(s.id="byrm_trx_recap_card",s.className="byrr",o.append(s),t&&!a.total)return s.classList.add("byrr--loading"),s.setAttribute("aria-busy","true"),s.append(jt(null),po()),o;if(r&&!a.total){let l=document.createElement("p");return l.className="byrr-note",l.textContent=ro,s.append(l),o}return a.total?(s.append(jt(a),co(a)),mo(s,a)):(s.classList.add("byrr--empty"),s.append(jt(a),uo(i))),fo(s,JSON.stringify(a.parts.map(l=>l.count))),o}function lo(e){let t=document.createElement("div");t.className="byrm-section__head";let r=document.createElement("h2");if(r.className="byrm-section__title",r.textContent="Rekap Transaksi",t.append(r),e){let n=document.createElement("button");n.id="byrm_trx_recap_more_button",n.type="button",n.className="byrm-section__link",n.textContent="Lihat Riwayat >",n.addEventListener("click",()=>e()),t.append(n)}return t}function jt(e){let t=document.createElement("div");t.className="byrr-chart";let r=Z/2,n=(Z-De)/2,i=bt("svg",{width:Z,height:Z,viewBox:`0 0 ${Z} ${Z}`}),a=bt("g",{class:"byrr-ring"});if(a.append(bt("circle",{class:"byrr-track",cx:r,cy:r,r:n,fill:"none","stroke-width":De})),e?.total){i.setAttribute("role","img"),i.setAttribute("aria-label",`Donat rekap transaksi: ${e.parts.filter(d=>d.count).map(d=>`${d.count} ${d.label}`).join(", ")}`);let s=e.parts.filter(d=>d.count>0),l=s.length>1?2/(2*Math.PI*n)*100:0,c=0,p=260;s.forEach(d=>{let m=d.count/e.total*100,y=Math.max(.6,m-l),_=bt("circle",{class:"byrr-seg",cx:r,cy:r,r:n,fill:"none",stroke:d.color,"stroke-width":De,pathLength:100,"stroke-dasharray":`${y.toFixed(2)} 100`,transform:`rotate(${(-90+c*3.6).toFixed(2)} ${r} ${r})`,"data-part":d.key});_.style.setProperty("--seg",y.toFixed(2)),_.style.setProperty("--d",`${p}ms`),p+=Math.round(140+m*3),c+=m,a.append(_)})}else i.setAttribute("aria-hidden","true");i.append(a);let o=document.createElement("div");if(o.className="byrr-center",e){let s=document.createElement("strong");s.id="byrm_trx_recap_total",s.className="byrr-total",s.dataset.count=String(e.total),s.textContent=ht(e.total);let l=document.createElement("span");l.id="byrm_trx_recap_caption",l.className="byrr-caption",l.textContent="transaksi",o.append(s,l)}return t.append(i,o),t}function co(e){let t=document.createElement("ul");return t.id="byrm_trx_recap_legend",t.className="byrr-legend",e.parts.forEach((r,n)=>{let i=document.createElement("li"),a=document.createElement("button");a.type="button",a.id=`byrm_trx_recap_${r.key}`,a.className="byrr-row",a.dataset.part=r.key,a.disabled=r.count===0,a.setAttribute("aria-pressed","false"),a.style.setProperty("--c",r.color),a.style.setProperty("--i",String(n)),a.style.setProperty("--w",`${r.count?Math.max(3,r.count/e.total*100):0}%`);let o=document.createElement("span");o.className="byrr-dot",o.setAttribute("aria-hidden","true");let s=document.createElement("span");s.className="byrr-name",s.textContent=r.label;let l=document.createElement("span");l.className="byrr-value";let c=document.createElement("b");c.dataset.count=String(r.count),c.textContent=ht(r.count);let p=document.createElement("small");p.textContent=so(r.count,e.total),l.append(c,p);let d=document.createElement("span");d.className="byrr-bar",d.setAttribute("aria-hidden","true"),d.append(document.createElement("i")),a.append(o,s,l,d),i.append(a),t.append(i)}),t}function po(){let e=document.createElement("div");e.className="byrr-legend",e.setAttribute("aria-hidden","true");for(let t=0;t<4;t+=1){let r=document.createElement("span");r.className="byrr-skeleton",e.append(r)}return e}function uo(e){let t=document.createElement("div");t.className="byrr-empty";let r=document.createElement("p");return r.id="byrm_trx_recap_empty",r.textContent="Belum ada transaksi",t.append(r),e&&t.append(Ze({id:"byrm_trx_recap_catalog_button",label:"Cari Mobil",onClick:()=>e(),designHook:"shared.button.primary"})),t}function mo(e,t){let r=e.querySelector("#byrm_trx_recap_total"),n=e.querySelector("#byrm_trx_recap_caption"),i="",a=o=>{i=i===o?"":o;let s=t.parts.find(l=>l.key===i);e.toggleAttribute("data-selected",!!s),e.querySelectorAll("[data-part]").forEach(l=>{let c=l.dataset.part===i;l.classList.toggle("is-sel",c),l.tagName==="BUTTON"&&l.setAttribute("aria-pressed",c?"true":"false")}),r.textContent=ht(s?s.count:t.total),n.textContent=s?s.label:"transaksi",r.classList.remove("byrr-pop"),r.offsetWidth,r.classList.add("byrr-pop")};e.addEventListener("click",o=>{let s=o.target instanceof Element?o.target.closest("[data-part]"):null;s&&!s.disabled&&a(s.dataset.part)})}function fo(e,t){if(go())return;let r=ft.get(t);if(r!==void 0){let a=Date.now()-r;a<io&&on(e,a);return}e.classList.add("byrr--armed");let n=()=>{ft.has(t)||ft.set(t,Date.now()),on(e,Date.now()-ft.get(t))};if(typeof IntersectionObserver!="function"){requestAnimationFrame(n);return}let i=new IntersectionObserver(a=>{a.some(o=>o.isIntersecting)&&(i.disconnect(),n())},{threshold:.35});i.observe(e),e.dispose=()=>i.disconnect()}function on(e,t){e.style.setProperty("--shift",`${-Math.round(t)}ms`),e.classList.remove("byrr--armed"),e.classList.add("byrr--play"),e.querySelectorAll("[data-count]").forEach((r,n)=>{bo(r,Number(r.dataset.count)||0,n===0?260:420+n*70,t)})}function bo(e,t,r,n){let a=performance.now()-Math.max(0,n-r),o=Math.max(0,r-n),s=l=>{let c=Math.min(1,Math.max(0,(l-a-o)/900)),p=1-(1-c)**3;e.id==="byrm_trx_recap_total"&&e.closest(".byrr")?.hasAttribute("data-selected")||(e.textContent=ht(Math.round(t*p))),c<1&&requestAnimationFrame(s)};s(performance.now())}function ho(e,t){if(!e)return!1;let r=Date.parse(e);return Number.isFinite(r)&&r<t}function ht(e){return Number(e||0).toLocaleString("id-ID")}function go(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===!0}function bt(e,t={}){let r=document.createElementNS(no,e);return Object.entries(t).forEach(([n,i])=>r.setAttribute(n,String(i))),r}function yo(){if(typeof document>"u"||document.getElementById(rn))return;let e=document.createElement("style");e.id=rn,e.textContent=`
    .byrr {
      position: relative;
      display: grid;
      grid-template-columns: ${Z}px minmax(0, 1fr);
      align-items: center;
      gap: 16px;
      padding: 16px;
      border-radius: 14px;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.05);
      overflow: hidden;
    }
    .byrr-chart { position: relative; width: ${Z}px; height: ${Z}px; }
    .byrr-chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .byrr-ring { transform-box: fill-box; transform-origin: center; }
    .byrr-track { stroke: #eef0f3; }
    .byrr-seg { cursor: pointer; transition: opacity 180ms ease, stroke-width 180ms ease; }
    .byrr[data-selected] .byrr-seg:not(.is-sel) { opacity: 0.22; }
    .byrr-seg.is-sel { stroke-width: ${De+5}; }
    .byrr-center {
      position: absolute;
      inset: ${De+4}px;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 2px;
      text-align: center;
      pointer-events: none;
    }
    .byrr-total { font-size: 26px; font-weight: 800; line-height: 1; color: #111111; font-variant-numeric: tabular-nums; }
    .byrr-caption { max-width: 78px; font-size: 10px; font-weight: 600; line-height: 1.25; color: #6b6b6b; }
    .byrr-pop { animation: byrrPop 260ms cubic-bezier(0.3, 1.5, 0.5, 1); }

    .byrr-legend { display: grid; gap: 2px; min-width: 0; margin: 0; padding: 0; list-style: none; }
    .byrr-row {
      display: grid;
      grid-template-columns: 8px minmax(0, 1fr) auto;
      align-items: center;
      column-gap: 7px;
      row-gap: 4px;
      width: 100%;
      margin: 0;
      padding: 5px 7px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      font: inherit;
      text-align: left;
      color: #111111;
      cursor: pointer;
      transition: background-color 160ms ease, opacity 160ms ease;
    }
    .byrr-row:disabled { cursor: default; opacity: 0.5; }
    .byrr-row.is-sel { background: #f3f5f8; }
    .byrr[data-selected] .byrr-row:not(.is-sel):not(:disabled) { opacity: 0.55; }
    .byrr-row:focus-visible { outline: 2px solid #1f5b60; outline-offset: 1px; }
    .byrr-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--c); }
    .byrr-name { min-width: 0; font-size: 11px; font-weight: 600; line-height: 1.25; color: #333333; }
    .byrr-value { display: inline-flex; align-items: baseline; gap: 4px; white-space: nowrap; }
    .byrr-value b { font-size: 12px; font-weight: 800; color: #111111; font-variant-numeric: tabular-nums; }
    .byrr-value small { min-width: 26px; font-size: 10px; text-align: right; color: #6b6b6b; font-variant-numeric: tabular-nums; }
    .byrr-bar { grid-column: 2 / 4; height: 3px; border-radius: 999px; background: #f1f2f4; overflow: hidden; }
    .byrr-bar i { display: block; width: var(--w); height: 100%; border-radius: inherit; background: var(--c); transform-origin: left; }

    .byrr-empty { display: grid; justify-items: start; gap: 10px; }
    .byrr-empty p { margin: 0; font-size: 12px; font-weight: 700; color: #333333; }
    .byrr-note { grid-column: 1 / -1; margin: 0; font-size: 11px; line-height: 1.5; color: #6b6b6b; }
    .byrr-skeleton { display: block; height: 16px; margin: 6px 0; border-radius: 6px; background: #eef0f3; animation: byrrPulse 1.2s ease-in-out infinite; }
    .byrr--loading .byrr-track { animation: byrrPulse 1.2s ease-in-out infinite; }

    /* Animasi pembuka: menunggu kartu terlihat (armed), lalu diputar (play). */
    .byrr--armed .byrr-ring, .byrr--armed .byrr-center { opacity: 0; }
    .byrr--armed .byrr-seg { stroke-dasharray: 0 100; }
    .byrr--armed .byrr-row, .byrr--armed .byrr-empty { opacity: 0; transform: translateY(6px); }
    .byrr--armed .byrr-bar i { transform: scaleX(0); }
    .byrr--play .byrr-ring { animation: byrrSpin 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--shift, 0ms); }
    .byrr--play .byrr-center { animation: byrrFade 500ms ease-out both; animation-delay: calc(200ms + var(--shift, 0ms)); }
    .byrr--play .byrr-seg { animation: byrrSeg 760ms cubic-bezier(0.3, 0.7, 0.2, 1) both; animation-delay: calc(var(--d, 260ms) + var(--shift, 0ms)); }
    /* backwards: setelah selesai, redup sorotan dan baris kosong berlaku lagi. */
    .byrr--play .byrr-row { animation: byrrRow 460ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards; animation-delay: calc(380ms + var(--i, 0) * 70ms + var(--shift, 0ms)); }
    .byrr--play .byrr-empty { animation: byrrRow 460ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards; animation-delay: calc(380ms + var(--shift, 0ms)); }
    .byrr--play .byrr-bar i { animation: byrrBar 800ms cubic-bezier(0.3, 0.7, 0.2, 1) both; animation-delay: calc(520ms + var(--i, 0) * 70ms + var(--shift, 0ms)); }
    @keyframes byrrSpin { from { opacity: 0; transform: rotate(-120deg) scale(0.8); } to { opacity: 1; transform: none; } }
    @keyframes byrrSeg { from { stroke-dasharray: 0 100; } to { stroke-dasharray: var(--seg) 100; } }
    @keyframes byrrFade { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: none; } }
    @keyframes byrrRow { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes byrrBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes byrrPop { 0% { transform: scale(0.8); } 100% { transform: scale(1); } }
    @keyframes byrrPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }

    @media (max-width: 359px) {
      .byrr { grid-template-columns: minmax(0, 1fr); justify-items: center; }
      .byrr-legend, .byrr-empty { width: 100%; }
    }
    @media (prefers-reduced-motion: reduce) {
      .byrr *, .byrr { animation: none !important; transition: none !important; }
    }
  `,document.head.append(e)}var Ms={async listByCar(e,t={}){return(await $.get(`/cars/${encodeURIComponent(e)}/images`,t)).data?.images??[]},async upload(e,t,{isCover:r=!1}={},n={}){let i=new FormData;return i.append("image",t),i.append("is_cover",r?"1":"0"),(await $.post(`/cars/${encodeURIComponent(e)}/images`,i,n)).data?.image??null},async uploadWithProgress(e,t,{isCover:r=!1,onProgress:n=null}={}){let i=new FormData;return i.append("image",t),i.append("is_cover",r?"1":"0"),(await ze({method:"POST",path:`/cars/${encodeURIComponent(e)}/images`,body:i,onProgress:n})).data?.image??null},async replaceWithProgress(e,t,r,{onProgress:n=null}={}){let i=new FormData;return i.append("image",r),(await ze({method:"POST",path:`/cars/${encodeURIComponent(e)}/images/${encodeURIComponent(t)}/replace`,body:i,onProgress:n})).data?.image??null},async setCover(e,t,r={}){return(await $.patch(`/cars/${encodeURIComponent(e)}/images/${encodeURIComponent(t)}/cover`,{},r)).data?.image??null},async reorder(e,t=[],r={}){return(await $.patch(`/cars/${encodeURIComponent(e)}/images/reorder`,{items:t},r)).data?.images??[]},async delete(e,t,r={}){return(await $.delete(`/cars/${encodeURIComponent(e)}/images/${encodeURIComponent(t)}`,r)).data?.image??null}};function ze({method:e="GET",path:t="",body:r=null,onProgress:n=null}={}){return new Promise((i,a)=>{let o=new XMLHttpRequest;o.open(e,$.url(t),!0),o.setRequestHeader("Accept","application/json"),o.upload.onprogress=s=>{!s.lengthComputable||typeof n!="function"||n(Math.round(s.loaded/s.total*100))},o.onload=()=>{let s=null;try{s=xo(o.responseText,o.status)}catch(l){a(l);return}if(!s||!$.isStandardPayload(s)){a(new ge("Invalid API response contract.",s,o.status));return}if(o.status<200||o.status>=300||s.success===!1){a(new ge(s.message||"Request failed",s,o.status));return}i(s)},o.onerror=()=>a(new ge("Upload request failed.",null,o.status||0)),o.onabort=()=>a(new ge("Upload dibatalkan.",null,o.status||0)),o.send(r)})}function xo(e,t){if(!e)return{success:t>=200&&t<300,message:t>=200&&t<300?"OK":"Request failed",data:null,meta:{},errors:[]};try{return JSON.parse(e)}catch{throw new ge("Response is not valid JSON.",{raw:e},t)}}var ln={async buyerCurrent(e,t={}){return(await $.get(`/dealer-visits/mine?car_id=${encodeURIComponent(e)}`,t)).data?.visit??null},async buyerScheduled(e={}){let t=await $.get("/dealer-visits/mine/scheduled",e);return Array.isArray(t.data?.visits)?t.data.visits:[]},async checkIn(e,t,r={}){return(await $.post(`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits/check-in`,{code:t},r)).data?.visit??null},async schedule({carId:e,customerName:t,customerPhone:r,scheduledAt:n,referralCode:i=""}={},a={}){return(await $.post("/dealer-visits",{car_id:e,customer_name:t,customer_phone:r,scheduled_at:n,...i?{affiliate_referral_code:i}:{}},a)).data?.visit??null},async buyerStatus(e,t={}){return(await $.get(`/dealer-visits/${encodeURIComponent(e)}/status`,t)).data?.visit??null},async cancel(e,t={}){return(await $.post(`/dealer-visits/${encodeURIComponent(e)}/cancel`,{},t)).data?.visit??null},async listForShowroom(e,t={}){let r=await $.get(`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits`,t);return{visits:Array.isArray(r.data?.visits)?r.data.visits:[],affiliates:Array.isArray(r.data?.affiliates)?r.data.affiliates:[],cars:Array.isArray(r.data?.cars)?r.data.cars:[],meta:r.meta??{}}},async record(e,t,{onProgress:r=null}={}){return(await ze({method:"POST",path:`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits`,body:sn(t),onProgress:r})).data?.visit??null},async markVisited(e,t,r,{onProgress:n=null}={}){return(await ze({method:"POST",path:`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits/${encodeURIComponent(t)}/visited`,body:sn(r),onProgress:n})).data?.visit??null},async markNoShow(e,t,r={}){return(await $.post(`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits/${encodeURIComponent(t)}/no-show`,{},r)).data?.visit??null},async remove(e,t,r={}){return(await $.delete(`/showrooms/${encodeURIComponent(e)}/mine/dealer-visits/${encodeURIComponent(t)}`,r)).data?.visit??null},photoUrl(e,t,r=""){let n=r?`?v=${encodeURIComponent(r)}`:"";return`/api/showrooms/${encodeURIComponent(e)}/mine/dealer-visits/${encodeURIComponent(t)}/photo${n}`},async affiliateList(e={}){let t=await $.get("/affiliate/dealer-visits",e);return Array.isArray(t.data?.visits)?t.data.visits:[]}};function sn(e={}){let t=new FormData;return Object.entries(e).forEach(([r,n])=>{n==null||n===""||t.append(r,n)}),t}var Ee=function(e,t){let i=e,a=Be[t],o=null,s=0,l=null,c=[],p={},d=function(u,b){s=i*4+17,o=(function(f){let g=new Array(f);for(let h=0;h<f;h+=1){g[h]=new Array(f);for(let x=0;x<f;x+=1)g[h][x]=null}return g})(s),m(0,0),m(s-7,0),m(0,s-7),S(),_(),L(u,b),i>=7&&N(u),l==null&&(l=C(i,a,c)),w(l,b)},m=function(u,b){for(let f=-1;f<=7;f+=1)if(!(u+f<=-1||s<=u+f))for(let g=-1;g<=7;g+=1)b+g<=-1||s<=b+g||(0<=f&&f<=6&&(g==0||g==6)||0<=g&&g<=6&&(f==0||f==6)||2<=f&&f<=4&&2<=g&&g<=4?o[u+f][b+g]=!0:o[u+f][b+g]=!1)},y=function(){let u=0,b=0;for(let f=0;f<8;f+=1){d(!0,f);let g=ne.getLostPoint(p);(f==0||u>g)&&(u=g,b=f)}return b},_=function(){for(let u=8;u<s-8;u+=1)o[u][6]==null&&(o[u][6]=u%2==0);for(let u=8;u<s-8;u+=1)o[6][u]==null&&(o[6][u]=u%2==0)},S=function(){let u=ne.getPatternPosition(i);for(let b=0;b<u.length;b+=1)for(let f=0;f<u.length;f+=1){let g=u[b],h=u[f];if(o[g][h]==null)for(let x=-2;x<=2;x+=1)for(let k=-2;k<=2;k+=1)x==-2||x==2||k==-2||k==2||x==0&&k==0?o[g+x][h+k]=!0:o[g+x][h+k]=!1}},N=function(u){let b=ne.getBCHTypeNumber(i);for(let f=0;f<18;f+=1){let g=!u&&(b>>f&1)==1;o[Math.floor(f/3)][f%3+s-8-3]=g}for(let f=0;f<18;f+=1){let g=!u&&(b>>f&1)==1;o[f%3+s-8-3][Math.floor(f/3)]=g}},L=function(u,b){let f=a<<3|b,g=ne.getBCHTypeInfo(f);for(let h=0;h<15;h+=1){let x=!u&&(g>>h&1)==1;h<6?o[h][8]=x:h<8?o[h+1][8]=x:o[s-15+h][8]=x}for(let h=0;h<15;h+=1){let x=!u&&(g>>h&1)==1;h<8?o[8][s-h-1]=x:h<9?o[8][15-h-1+1]=x:o[8][15-h-1]=x}o[s-8][8]=!u},w=function(u,b){let f=-1,g=s-1,h=7,x=0,k=ne.getMaskFunction(b);for(let D=s-1;D>0;D-=2)for(D==6&&(D-=1);;){for(let B=0;B<2;B+=1)if(o[g][D-B]==null){let I=!1;x<u.length&&(I=(u[x]>>>h&1)==1),k(g,D-B)&&(I=!I),o[g][D-B]=I,h-=1,h==-1&&(x+=1,h=7)}if(g+=f,g<0||s<=g){g-=f,f=-f;break}}},A=function(u,b){let f=0,g=0,h=0,x=new Array(b.length),k=new Array(b.length);for(let E=0;E<b.length;E+=1){let R=b[E].dataCount,U=b[E].totalCount-R;g=Math.max(g,R),h=Math.max(h,U),x[E]=new Array(R);for(let j=0;j<x[E].length;j+=1)x[E][j]=255&u.getBuffer()[j+f];f+=R;let me=ne.getErrorCorrectPolynomial(U),Ge=Oe(x[E],me.getLength()-1).mod(me);k[E]=new Array(me.getLength()-1);for(let j=0;j<k[E].length;j+=1){let fe=j+Ge.getLength()-k[E].length;k[E][j]=fe>=0?Ge.getAt(fe):0}}let D=0;for(let E=0;E<b.length;E+=1)D+=b[E].totalCount;let B=new Array(D),I=0;for(let E=0;E<g;E+=1)for(let R=0;R<b.length;R+=1)E<x[R].length&&(B[I]=x[R][E],I+=1);for(let E=0;E<h;E+=1)for(let R=0;R<b.length;R+=1)E<k[R].length&&(B[I]=k[R][E],I+=1);return B},C=function(u,b,f){let g=cn.getRSBlocks(u,b),h=pn();for(let k=0;k<f.length;k+=1){let D=f[k];h.put(D.getMode(),4),h.put(D.getLength(),ne.getLengthInBits(D.getMode(),u)),D.write(h)}let x=0;for(let k=0;k<g.length;k+=1)x+=g[k].dataCount;if(h.getLengthInBits()>x*8)throw"code length overflow. ("+h.getLengthInBits()+">"+x*8+")";for(h.getLengthInBits()+4<=x*8&&h.put(0,4);h.getLengthInBits()%8!=0;)h.putBit(!1);for(;!(h.getLengthInBits()>=x*8||(h.put(236,8),h.getLengthInBits()>=x*8));)h.put(17,8);return A(h,g)};p.addData=function(u,b){b=b||"Byte";let f=null;switch(b){case"Numeric":f=wo(u);break;case"Alphanumeric":f=_o(u);break;case"Byte":f=vo(u);break;case"Kanji":f=ko(u);break;default:throw"mode:"+b}c.push(f),l=null},p.isDark=function(u,b){if(u<0||s<=u||b<0||s<=b)throw u+","+b;return o[u][b]},p.getModuleCount=function(){return s},p.make=function(){if(i<1){let u=1;for(;u<40;u++){let b=cn.getRSBlocks(u,a),f=pn();for(let h=0;h<c.length;h++){let x=c[h];f.put(x.getMode(),4),f.put(x.getLength(),ne.getLengthInBits(x.getMode(),u)),x.write(f)}let g=0;for(let h=0;h<b.length;h++)g+=b[h].dataCount;if(f.getLengthInBits()<=g*8)break}i=u}d(!1,y())},p.createTableTag=function(u,b){u=u||2,b=typeof b>"u"?u*4:b;let f="";f+='<table style="',f+=" border-width: 0px; border-style: none;",f+=" border-collapse: collapse;",f+=" padding: 0px; margin: "+b+"px;",f+='">',f+="<tbody>";for(let g=0;g<p.getModuleCount();g+=1){f+="<tr>";for(let h=0;h<p.getModuleCount();h+=1)f+='<td style="',f+=" border-width: 0px; border-style: none;",f+=" border-collapse: collapse;",f+=" padding: 0px; margin: 0px;",f+=" width: "+u+"px;",f+=" height: "+u+"px;",f+=" background-color: ",f+=p.isDark(g,h)?"#000000":"#ffffff",f+=";",f+='"/>';f+="</tr>"}return f+="</tbody>",f+="</table>",f},p.createSvgTag=function(u,b,f,g){let h={};typeof arguments[0]=="object"&&(h=arguments[0],u=h.cellSize,b=h.margin,f=h.alt,g=h.title),u=u||2,b=typeof b>"u"?u*4:b,f=typeof f=="string"?{text:f}:f||{},f.text=f.text||null,f.id=f.text?f.id||"qrcode-description":null,g=typeof g=="string"?{text:g}:g||{},g.text=g.text||null,g.id=g.text?g.id||"qrcode-title":null;let x=p.getModuleCount()*u+b*2,k,D,B,I,E="",R;for(R="l"+u+",0 0,"+u+" -"+u+",0 0,-"+u+"z ",E+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',E+=h.scalable?"":' width="'+x+'px" height="'+x+'px"',E+=' viewBox="0 0 '+x+" "+x+'" ',E+=' preserveAspectRatio="xMinYMin meet"',E+=g.text||f.text?' role="img" aria-labelledby="'+P([g.id,f.id].join(" ").trim())+'"':"",E+=">",E+=g.text?'<title id="'+P(g.id)+'">'+P(g.text)+"</title>":"",E+=f.text?'<description id="'+P(f.id)+'">'+P(f.text)+"</description>":"",E+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',E+='<path d="',B=0;B<p.getModuleCount();B+=1)for(I=B*u+b,k=0;k<p.getModuleCount();k+=1)p.isDark(B,k)&&(D=k*u+b,E+="M"+D+","+I+R);return E+='" stroke="transparent" fill="black"/>',E+="</svg>",E},p.createDataURL=function(u,b){u=u||2,b=typeof b>"u"?u*4:b;let f=p.getModuleCount()*u+b*2,g=b,h=f-b;return Co(f,f,function(x,k){if(g<=x&&x<h&&g<=k&&k<h){let D=Math.floor((x-g)/u),B=Math.floor((k-g)/u);return p.isDark(B,D)?0:1}else return 1})},p.createImgTag=function(u,b,f){u=u||2,b=typeof b>"u"?u*4:b;let g=p.getModuleCount()*u+b*2,h="";return h+="<img",h+=' src="',h+=p.createDataURL(u,b),h+='"',h+=' width="',h+=g,h+='"',h+=' height="',h+=g,h+='"',f&&(h+=' alt="',h+=P(f),h+='"'),h+="/>",h};let P=function(u){let b="";for(let f=0;f<u.length;f+=1){let g=u.charAt(f);switch(g){case"<":b+="&lt;";break;case">":b+="&gt;";break;case"&":b+="&amp;";break;case'"':b+="&quot;";break;default:b+=g;break}}return b},v=function(u){u=typeof u>"u"?2:u;let f=p.getModuleCount()*1+u*2,g=u,h=f-u,x,k,D,B,I,E={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},R={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},U="";for(x=0;x<f;x+=2){for(D=Math.floor((x-g)/1),B=Math.floor((x+1-g)/1),k=0;k<f;k+=1)I="\u2588",g<=k&&k<h&&g<=x&&x<h&&p.isDark(D,Math.floor((k-g)/1))&&(I=" "),g<=k&&k<h&&g<=x+1&&x+1<h&&p.isDark(B,Math.floor((k-g)/1))?I+=" ":I+="\u2588",U+=u<1&&x+1>=h?R[I]:E[I];U+=`
`}return f%2&&u>0?U.substring(0,U.length-f-1)+Array(f+1).join("\u2580"):U.substring(0,U.length-1)};return p.createASCII=function(u,b){if(u=u||1,u<2)return v(b);u-=1,b=typeof b>"u"?u*2:b;let f=p.getModuleCount()*u+b*2,g=b,h=f-b,x,k,D,B,I=Array(u+1).join("\u2588\u2588"),E=Array(u+1).join("  "),R="",U="";for(x=0;x<f;x+=1){for(D=Math.floor((x-g)/u),U="",k=0;k<f;k+=1)B=1,g<=k&&k<h&&g<=x&&x<h&&p.isDark(D,Math.floor((k-g)/u))&&(B=0),U+=B?I:E;for(D=0;D<u;D+=1)R+=U+`
`}return R.substring(0,R.length-1)},p.renderTo2dContext=function(u,b){b=b||2;let f=p.getModuleCount();for(let g=0;g<f;g++)for(let h=0;h<f;h++)u.fillStyle=p.isDark(g,h)?"black":"white",u.fillRect(h*b,g*b,b,b)},p};Ee.stringToBytes=function(e){let t=[];for(let r=0;r<e.length;r+=1){let n=e.charCodeAt(r);t.push(n&255)}return t};Ee.createStringToBytes=function(e,t){let r=(function(){let i=Eo(e),a=function(){let l=i.read();if(l==-1)throw"eof";return l},o=0,s={};for(;;){let l=i.read();if(l==-1)break;let c=a(),p=a(),d=a(),m=String.fromCharCode(l<<8|c),y=p<<8|d;s[m]=y,o+=1}if(o!=t)throw o+" != "+t;return s})(),n=63;return function(i){let a=[];for(let o=0;o<i.length;o+=1){let s=i.charCodeAt(o);if(s<128)a.push(s);else{let l=r[i.charAt(o)];typeof l=="number"?(l&255)==l?a.push(l):(a.push(l>>>8),a.push(l&255)):a.push(n)}}return a}};var F={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},Be={L:1,M:0,Q:3,H:2},re={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},ne=(function(){let e=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],t=1335,r=7973,n=21522,i={},a=function(o){let s=0;for(;o!=0;)s+=1,o>>>=1;return s};return i.getBCHTypeInfo=function(o){let s=o<<10;for(;a(s)-a(t)>=0;)s^=t<<a(s)-a(t);return(o<<10|s)^n},i.getBCHTypeNumber=function(o){let s=o<<12;for(;a(s)-a(r)>=0;)s^=r<<a(s)-a(r);return o<<12|s},i.getPatternPosition=function(o){return e[o-1]},i.getMaskFunction=function(o){switch(o){case re.PATTERN000:return function(s,l){return(s+l)%2==0};case re.PATTERN001:return function(s,l){return s%2==0};case re.PATTERN010:return function(s,l){return l%3==0};case re.PATTERN011:return function(s,l){return(s+l)%3==0};case re.PATTERN100:return function(s,l){return(Math.floor(s/2)+Math.floor(l/3))%2==0};case re.PATTERN101:return function(s,l){return s*l%2+s*l%3==0};case re.PATTERN110:return function(s,l){return(s*l%2+s*l%3)%2==0};case re.PATTERN111:return function(s,l){return(s*l%3+(s+l)%2)%2==0};default:throw"bad maskPattern:"+o}},i.getErrorCorrectPolynomial=function(o){let s=Oe([1],0);for(let l=0;l<o;l+=1)s=s.multiply(Oe([1,ie.gexp(l)],0));return s},i.getLengthInBits=function(o,s){if(1<=s&&s<10)switch(o){case F.MODE_NUMBER:return 10;case F.MODE_ALPHA_NUM:return 9;case F.MODE_8BIT_BYTE:return 8;case F.MODE_KANJI:return 8;default:throw"mode:"+o}else if(s<27)switch(o){case F.MODE_NUMBER:return 12;case F.MODE_ALPHA_NUM:return 11;case F.MODE_8BIT_BYTE:return 16;case F.MODE_KANJI:return 10;default:throw"mode:"+o}else if(s<41)switch(o){case F.MODE_NUMBER:return 14;case F.MODE_ALPHA_NUM:return 13;case F.MODE_8BIT_BYTE:return 16;case F.MODE_KANJI:return 12;default:throw"mode:"+o}else throw"type:"+s},i.getLostPoint=function(o){let s=o.getModuleCount(),l=0;for(let d=0;d<s;d+=1)for(let m=0;m<s;m+=1){let y=0,_=o.isDark(d,m);for(let S=-1;S<=1;S+=1)if(!(d+S<0||s<=d+S))for(let N=-1;N<=1;N+=1)m+N<0||s<=m+N||S==0&&N==0||_==o.isDark(d+S,m+N)&&(y+=1);y>5&&(l+=3+y-5)}for(let d=0;d<s-1;d+=1)for(let m=0;m<s-1;m+=1){let y=0;o.isDark(d,m)&&(y+=1),o.isDark(d+1,m)&&(y+=1),o.isDark(d,m+1)&&(y+=1),o.isDark(d+1,m+1)&&(y+=1),(y==0||y==4)&&(l+=3)}for(let d=0;d<s;d+=1)for(let m=0;m<s-6;m+=1)o.isDark(d,m)&&!o.isDark(d,m+1)&&o.isDark(d,m+2)&&o.isDark(d,m+3)&&o.isDark(d,m+4)&&!o.isDark(d,m+5)&&o.isDark(d,m+6)&&(l+=40);for(let d=0;d<s;d+=1)for(let m=0;m<s-6;m+=1)o.isDark(m,d)&&!o.isDark(m+1,d)&&o.isDark(m+2,d)&&o.isDark(m+3,d)&&o.isDark(m+4,d)&&!o.isDark(m+5,d)&&o.isDark(m+6,d)&&(l+=40);let c=0;for(let d=0;d<s;d+=1)for(let m=0;m<s;m+=1)o.isDark(m,d)&&(c+=1);let p=Math.abs(100*c/s/s-50)/5;return l+=p*10,l},i})(),ie=(function(){let e=new Array(256),t=new Array(256);for(let n=0;n<8;n+=1)e[n]=1<<n;for(let n=8;n<256;n+=1)e[n]=e[n-4]^e[n-5]^e[n-6]^e[n-8];for(let n=0;n<255;n+=1)t[e[n]]=n;let r={};return r.glog=function(n){if(n<1)throw"glog("+n+")";return t[n]},r.gexp=function(n){for(;n<0;)n+=255;for(;n>=256;)n-=255;return e[n]},r})(),Oe=function(e,t){if(typeof e.length>"u")throw e.length+"/"+t;let r=(function(){let i=0;for(;i<e.length&&e[i]==0;)i+=1;let a=new Array(e.length-i+t);for(let o=0;o<e.length-i;o+=1)a[o]=e[o+i];return a})(),n={};return n.getAt=function(i){return r[i]},n.getLength=function(){return r.length},n.multiply=function(i){let a=new Array(n.getLength()+i.getLength()-1);for(let o=0;o<n.getLength();o+=1)for(let s=0;s<i.getLength();s+=1)a[o+s]^=ie.gexp(ie.glog(n.getAt(o))+ie.glog(i.getAt(s)));return Oe(a,0)},n.mod=function(i){if(n.getLength()-i.getLength()<0)return n;let a=ie.glog(n.getAt(0))-ie.glog(i.getAt(0)),o=new Array(n.getLength());for(let s=0;s<n.getLength();s+=1)o[s]=n.getAt(s);for(let s=0;s<i.getLength();s+=1)o[s]^=ie.gexp(ie.glog(i.getAt(s))+a);return Oe(o,0).mod(i)},n},cn=(function(){let e=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],t=function(i,a){let o={};return o.totalCount=i,o.dataCount=a,o},r={},n=function(i,a){switch(a){case Be.L:return e[(i-1)*4+0];case Be.M:return e[(i-1)*4+1];case Be.Q:return e[(i-1)*4+2];case Be.H:return e[(i-1)*4+3];default:return}};return r.getRSBlocks=function(i,a){let o=n(i,a);if(typeof o>"u")throw"bad rs block @ typeNumber:"+i+"/errorCorrectionLevel:"+a;let s=o.length/3,l=[];for(let c=0;c<s;c+=1){let p=o[c*3+0],d=o[c*3+1],m=o[c*3+2];for(let y=0;y<p;y+=1)l.push(t(d,m))}return l},r})(),pn=function(){let e=[],t=0,r={};return r.getBuffer=function(){return e},r.getAt=function(n){let i=Math.floor(n/8);return(e[i]>>>7-n%8&1)==1},r.put=function(n,i){for(let a=0;a<i;a+=1)r.putBit((n>>>i-a-1&1)==1)},r.getLengthInBits=function(){return t},r.putBit=function(n){let i=Math.floor(t/8);e.length<=i&&e.push(0),n&&(e[i]|=128>>>t%8),t+=1},r},wo=function(e){let t=F.MODE_NUMBER,r=e,n={};n.getMode=function(){return t},n.getLength=function(o){return r.length},n.write=function(o){let s=r,l=0;for(;l+2<s.length;)o.put(i(s.substring(l,l+3)),10),l+=3;l<s.length&&(s.length-l==1?o.put(i(s.substring(l,l+1)),4):s.length-l==2&&o.put(i(s.substring(l,l+2)),7))};let i=function(o){let s=0;for(let l=0;l<o.length;l+=1)s=s*10+a(o.charAt(l));return s},a=function(o){if("0"<=o&&o<="9")return o.charCodeAt(0)-48;throw"illegal char :"+o};return n},_o=function(e){let t=F.MODE_ALPHA_NUM,r=e,n={};n.getMode=function(){return t},n.getLength=function(a){return r.length},n.write=function(a){let o=r,s=0;for(;s+1<o.length;)a.put(i(o.charAt(s))*45+i(o.charAt(s+1)),11),s+=2;s<o.length&&a.put(i(o.charAt(s)),6)};let i=function(a){if("0"<=a&&a<="9")return a.charCodeAt(0)-48;if("A"<=a&&a<="Z")return a.charCodeAt(0)-65+10;switch(a){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+a}};return n},vo=function(e){let t=F.MODE_8BIT_BYTE,r=e,n=Ee.stringToBytes(e),i={};return i.getMode=function(){return t},i.getLength=function(a){return n.length},i.write=function(a){for(let o=0;o<n.length;o+=1)a.put(n[o],8)},i},ko=function(e){let t=F.MODE_KANJI,r=e,n=Ee.stringToBytes;(function(o,s){let l=n(o);if(l.length!=2||(l[0]<<8|l[1])!=s)throw"sjis not supported."})("\u53CB",38726);let i=n(e),a={};return a.getMode=function(){return t},a.getLength=function(o){return~~(i.length/2)},a.write=function(o){let s=i,l=0;for(;l+1<s.length;){let c=(255&s[l])<<8|255&s[l+1];if(33088<=c&&c<=40956)c-=33088;else if(57408<=c&&c<=60351)c-=49472;else throw"illegal char at "+(l+1)+"/"+c;c=(c>>>8&255)*192+(c&255),o.put(c,13),l+=2}if(l<s.length)throw"illegal char at "+(l+1)},a},dn=function(){let e=[],t={};return t.writeByte=function(r){e.push(r&255)},t.writeShort=function(r){t.writeByte(r),t.writeByte(r>>>8)},t.writeBytes=function(r,n,i){n=n||0,i=i||r.length;for(let a=0;a<i;a+=1)t.writeByte(r[a+n])},t.writeString=function(r){for(let n=0;n<r.length;n+=1)t.writeByte(r.charCodeAt(n))},t.toByteArray=function(){return e},t.toString=function(){let r="";r+="[";for(let n=0;n<e.length;n+=1)n>0&&(r+=","),r+=e[n];return r+="]",r},t},So=function(){let e=0,t=0,r=0,n="",i={},a=function(s){n+=String.fromCharCode(o(s&63))},o=function(s){if(s<0)throw"n:"+s;if(s<26)return 65+s;if(s<52)return 97+(s-26);if(s<62)return 48+(s-52);if(s==62)return 43;if(s==63)return 47;throw"n:"+s};return i.writeByte=function(s){for(e=e<<8|s&255,t+=8,r+=1;t>=6;)a(e>>>t-6),t-=6},i.flush=function(){if(t>0&&(a(e<<6-t),e=0,t=0),r%3!=0){let s=3-r%3;for(let l=0;l<s;l+=1)n+="="}},i.toString=function(){return n},i},Eo=function(e){let t=e,r=0,n=0,i=0,a={};a.read=function(){for(;i<8;){if(r>=t.length){if(i==0)return-1;throw"unexpected end of file./"+i}let l=t.charAt(r);if(r+=1,l=="=")return i=0,-1;if(l.match(/^\s$/))continue;n=n<<6|o(l.charCodeAt(0)),i+=6}let s=n>>>i-8&255;return i-=8,s};let o=function(s){if(65<=s&&s<=90)return s-65;if(97<=s&&s<=122)return s-97+26;if(48<=s&&s<=57)return s-48+52;if(s==43)return 62;if(s==47)return 63;throw"c:"+s};return a},Ao=function(e,t){let r=e,n=t,i=new Array(e*t),a={};a.setPixel=function(c,p,d){i[p*r+c]=d},a.write=function(c){c.writeString("GIF87a"),c.writeShort(r),c.writeShort(n),c.writeByte(128),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(255),c.writeByte(255),c.writeByte(255),c.writeString(","),c.writeShort(0),c.writeShort(0),c.writeShort(r),c.writeShort(n),c.writeByte(0);let p=2,d=s(p);c.writeByte(p);let m=0;for(;d.length-m>255;)c.writeByte(255),c.writeBytes(d,m,255),m+=255;c.writeByte(d.length-m),c.writeBytes(d,m,d.length-m),c.writeByte(0),c.writeString(";")};let o=function(c){let p=c,d=0,m=0,y={};return y.write=function(_,S){if(_>>>S)throw"length over";for(;d+S>=8;)p.writeByte(255&(_<<d|m)),S-=8-d,_>>>=8-d,m=0,d=0;m=_<<d|m,d=d+S},y.flush=function(){d>0&&p.writeByte(m)},y},s=function(c){let p=1<<c,d=(1<<c)+1,m=c+1,y=l();for(let w=0;w<p;w+=1)y.add(String.fromCharCode(w));y.add(String.fromCharCode(p)),y.add(String.fromCharCode(d));let _=dn(),S=o(_);S.write(p,m);let N=0,L=String.fromCharCode(i[N]);for(N+=1;N<i.length;){let w=String.fromCharCode(i[N]);N+=1,y.contains(L+w)?L=L+w:(S.write(y.indexOf(L),m),y.size()<4095&&(y.size()==1<<m&&(m+=1),y.add(L+w)),L=w)}return S.write(y.indexOf(L),m),S.write(d,m),S.flush(),_.toByteArray()},l=function(){let c={},p=0,d={};return d.add=function(m){if(d.contains(m))throw"dup key:"+m;c[m]=p,p+=1},d.size=function(){return p},d.indexOf=function(m){return c[m]},d.contains=function(m){return typeof c[m]<"u"},d};return a},Co=function(e,t,r){let n=Ao(e,t);for(let s=0;s<t;s+=1)for(let l=0;l<e;l+=1)n.setPixel(l,s,r(l,s));let i=dn();n.write(i);let a=So(),o=i.toByteArray();for(let s=0;s<o.length;s+=1)a.writeByte(o[s]);return a.flush(),"data:image/gif;base64,"+a},un=Ee,Us=Ee.stringToBytes;var Ue="http://www.w3.org/2000/svg";function mn(e,{size:t=220,dark:r="#0b2f33",light:n="#ffffff",label:i="QR code"}={}){let a=un(0,"Q"),o=String(e??"");a.addData(o,/^\d+$/.test(o)?"Numeric":"Byte"),a.make();let s=a.getModuleCount(),l=4,c=s+l*2,p="";for(let _=0;_<s;_+=1)for(let S=0;S<s;S+=1)a.isDark(_,S)&&(p+=`M${S+l} ${_+l}h1v1h-1z`);let d=document.createElementNS(Ue,"svg");d.setAttribute("viewBox",`0 0 ${c} ${c}`),d.setAttribute("width",String(t)),d.setAttribute("height",String(t)),d.setAttribute("shape-rendering","crispEdges"),d.setAttribute("role","img"),d.setAttribute("aria-label",i);let m=document.createElementNS(Ue,"rect");m.setAttribute("width",String(c)),m.setAttribute("height",String(c)),m.setAttribute("fill",n);let y=document.createElementNS(Ue,"path");return y.setAttribute("d",p),y.setAttribute("fill",r),d.append(m,y),d}function fn({className:e="",size:t=20}={}){let r=document.createElementNS(Ue,"svg");r.setAttribute("viewBox","0 0 24 24"),r.setAttribute("width",String(t)),r.setAttribute("height",String(t)),r.setAttribute("fill","currentColor"),r.setAttribute("aria-hidden","true"),e&&r.setAttribute("class",e);let n=document.createElementNS(Ue,"path");return n.setAttribute("fill-rule","evenodd"),n.setAttribute("d",["M3 3h8v8H3zM5 5v4h4V5z","M13 3h8v8h-8zM15 5v4h4V5z","M3 13h8v8H3zM5 15v4h4v-4z","M6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6z","M13 13h2v2h-2zM15 15h2v2h-2zM17 13h4v2h-4zM13 17h2v4h-2zM17 17h2v2h-2zM19 19h2v2h-2zM15 19h2v2h-2zM19 15h2v2h-2z"].join("")),r.append(n),r}var No=/^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i,hn=new Set([320,640,1280]);function He(e,t=640){let r=String(e??"").trim();return hn.has(t)&&No.test(r)?`${r}?w=${t}`:r}var Lo=/^\/storage\/uploads\/inspections\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function qs(e,t=320){let r=String(e??"").trim();return hn.has(t)&&Lo.test(r)?`${r}?w=${t}`:r}var bn=960,Po=/^\/storage\/uploads\/sliders\/(?:showrooms\/\d+\/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function gn(e,t=bn){let r=String(e??"").trim();return t!==bn?r:Po.test(r)?`${r}?w=${t}`:r}var $o=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],Io=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"],qt=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/;function Wt(e){let t=qt.exec(String(e??""));if(!t)return"";let[,r,n,i,a,o]=t,s=new Date(Number(r),Number(n)-1,Number(i),12);return`${$o[s.getDay()]}, ${Number(i)} ${Io[Number(n)-1]} ${r} pukul ${a}.${o}`}function yn(e){let t=qt.exec(String(e??""));return t?{date:`${t[1]}-${t[2]}-${t[3]}`,time:`${t[4]}:${t[5]}`}:{date:"",time:""}}function xn(e){let t=qt.exec(String(e??""));if(!t)return Number.NaN;let[,r,n,i,a,o]=t;return new Date(Number(r),Number(n)-1,Number(i),Number(a),Number(o)).getTime()}function Kt(e=new Date){return`${e.getFullYear()}-${gt(e.getMonth()+1)}-${gt(e.getDate())}`}function Ks(e=new Date){return`${gt(e.getHours())}:${gt(e.getMinutes())}`}function gt(e){return String(e).padStart(2,"0")}var wn="pb-buyer-visit-schedule-style",kn="buyer-visit-qr",_n="working.buyerDashboard.dealerVisits.data.visits",Ro=4e3,To=1800,de="#1f5b60";function Mo(e){let t=String(e??"").trim();return t.length===8?`${t.slice(0,4)}-${t.slice(4)}`:t}function Do(e,t=new Date){let{date:r}=yn(e);if(!r)return null;let n=xn(e);if(Number.isFinite(n)&&n<t.getTime())return{label:"Terlewat",tone:"late"};if(r===Kt(t))return{label:"Hari ini",tone:"today"};let i=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1,12);return r===Kt(i)?{label:"Besok",tone:"soon"}:null}function Sn({visits:e=[],showroom:t=null}={}){En();let r=(Array.isArray(e)?e:[]).filter(c=>c?.check_in_code);if(!r.length)return null;let n=X(t?.headerColor)||de,i=document.createElement("section");i.id="byrm_visit_section",i.className="byrm-section",i.style.setProperty("--byrv-accent",n),i.style.setProperty("--byrv-bg",xe(n,"135deg")),i.style.setProperty("--byrv-fg",ye(n));let a=Qe(n)==="light";i.style.setProperty("--byrv-ink",a?"#111111":n),i.style.setProperty("--byrv-edge",`color-mix(in srgb, ${n} ${a?55:62}%, #000000)`);let o=document.createElement("div");o.className="byrm-section__head";let s=document.createElement("h2");s.className="byrm-section__title",s.textContent="Jadwal Visit",o.append(s);let l=document.createElement("div");return l.id="byrm_visit_list",l.className="byrv-list",r.forEach(c=>l.append(zo(c,n))),i.append(o,l),i}function zo(e,t){let r=Do(e.scheduled_at),n=document.createElement("button");n.type="button",n.id=`byrm_visit_card_${e.id}`,n.className=`byrv-card${r?` byrv-card--${r.tone}`:""}`,n.setAttribute("aria-label",`Buka QR Visit ${e.car_label||"Dealer"}`);let i=document.createElement("span");i.className="byrv-top";let a=document.createElement("span");if(a.className="byrv-kicker",a.append(M("showroom",{className:"byrv-kicker-icon"}),document.createTextNode("Kunjungan Showroom")),i.append(a),r){let w=document.createElement("span");w.className=`byrv-chip byrv-chip--${r.tone}`;let A=document.createElement("i");A.className="byrv-chip-dot",A.setAttribute("aria-hidden","true"),w.append(A,document.createTextNode(r.label)),i.append(w)}let o=document.createElement("span");o.className="byrv-thumb";let s=e.car_image_url?He(e.car_image_url,320):"";if(s){let w=document.createElement("img");w.src=s,w.alt="",w.loading="lazy",w.decoding="async",o.append(w)}else o.append(M("car",{className:"byrv-thumb-icon"}));let l=document.createElement("span");l.className="byrv-text";let c=document.createElement("span");c.className="byrv-name",c.textContent=e.car_label||"Visit Dealer";let p=document.createElement("span");p.className="byrv-when";let[d,m=""]=Wt(e.scheduled_at).split(" pukul ");if(p.append(M("calendar",{className:"byrv-when-icon"}),document.createTextNode(d)),l.append(c,p),m){let w=document.createElement("span");w.className="byrv-time",w.append(M("clock",{className:"byrv-when-icon"}),document.createTextNode(`pukul ${m}`)),l.append(w)}let y=document.createElement("span");y.className="byrv-qr-tile",y.append(fn({size:28}));let _=document.createElement("span");_.className="byrv-main",_.append(o,l,y);let S=document.createElement("span");S.className="byrv-foot";let N=document.createElement("span");N.textContent="Ketuk untuk tampilkan QR",S.append(N,M("chevronRight",{className:"byrv-foot-icon"}));let L=document.createElement("span");return L.className="byrv-inner",L.append(i,_,S),n.append(L),n.addEventListener("click",()=>Bo(e,t)),n}function Bo(e,t=de){En();let r=document.createElement("div");r.id="byrm_visit_qr",r.className="byrv-dialog",r.style.setProperty("--byrv-accent",t);let n=document.createElement("div");n.className="byrv-dialog__qr",n.append(mn(e.check_in_code,{size:232,dark:"#0b1f22",label:"QR Visit Dealer"}));let i=document.createElement("p");i.id="byrm_visit_qr_code",i.className="byrv-dialog__code",i.textContent=Mo(e.check_in_code);let a=document.createElement("dl");a.className="byrv-dialog__facts",[["Mobil",e.car_label||"-"],["Jadwal",Wt(e.scheduled_at)||"-"],["Showroom",e.showroom_name||"-"]].forEach(([l,c])=>{let p=document.createElement("div"),d=document.createElement("dt");d.textContent=l;let m=document.createElement("dd");m.textContent=c,p.append(d,m),a.append(p)});let o=document.createElement("p");o.className="byrv-dialog__hint",o.textContent="Tunjukkan QR ini ke petugas showroom saat tiba.",r.append(n,i,a,o);let s=Oo(e.id,l=>{if(Uo(e.id),l!=="visited"){vn();return}Ho(r,e),navigator.vibrate?.(90),window.setTimeout(vn,To)});et(r,{key:kn,title:"QR Visit Dealer",size:"md",footer:null,panelId:"byrm_visit_qr_modal",onClose:()=>s.stop()}),s.start()}function Oo(e,t){let r=0,n=!1,i=!1,a=()=>{window.clearTimeout(r),n||(r=window.setTimeout(s,Ro))},o=p=>{c(),t(p)};async function s(){if(!(n||i||document.visibilityState==="hidden")){i=!0;try{let p=await ln.buyerStatus(e),d=String(p?.visit_status??"");if(!n&&d&&d!=="scheduled"){o(d);return}}catch(p){if(!n&&Number(p?.status)===404){o("gone");return}}finally{i=!1}a()}}let l=()=>{!n&&document.visibilityState==="visible"&&(window.clearTimeout(r),s())};function c(){n=!0,window.clearTimeout(r),document.removeEventListener("visibilitychange",l)}return{start(){document.addEventListener("visibilitychange",l),a()},stop:c}}function Uo(e){let t=T.get(_n,null);Array.isArray(t)&&T.patchState(_n,t.filter(r=>Number(r?.id)!==Number(e)),"buyer-dashboard:visit-checked-in")}function vn(){T.get("ui.modal",null)?.key===kn&&tt({notify:!1})}function Ho(e,t){let r=document.createElement("div");r.id="byrm_visit_qr_done",r.className="byrv-done";let n=document.createElement("span");n.className="byrv-done__badge",n.append(M("circleCheck",{className:"byrv-done__icon"}));let i=document.createElement("p");if(i.className="byrv-done__title",i.textContent="Kehadiran tercatat",r.append(n,i),t.showroom_name){let a=document.createElement("p");a.className="byrv-done__text",a.textContent=`Selamat datang di ${t.showroom_name}.`,r.append(a)}e.replaceChildren(r)}function En(){if(typeof document>"u"||document.getElementById(wn))return;let e=document.createElement("style");e.id=wn,e.textContent=`
    .byrv-list { display: grid; gap: 12px; }
    .byrv-card {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      display: block;
      width: 100%;
      margin: 0;
      padding: 3px;
      border: 0;
      border-radius: 19px;
      background: var(--byrv-edge, var(--byrv-accent, ${de}));
      box-shadow: 0 12px 26px -14px color-mix(in srgb, var(--byrv-accent, ${de}) 85%, #000000), 0 2px 6px rgba(16, 24, 40, 0.08);
      font: inherit;
      text-align: left;
      color: var(--byrv-fg, #ffffff);
      cursor: pointer;
      transition: transform 140ms ease;
    }
    /* Cahaya yang berjalan mengitari tepi kartu: kotak conic besar di
       belakang kartu dalam, diputar (transform saja, ringan). */
    .byrv-card::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      z-index: 0;
      width: 170%;
      aspect-ratio: 1 / 1;
      /* Dua cahaya berseberangan, masing-masing dengan ekor memudar. */
      background: conic-gradient(
        from 0deg,
        transparent 0deg 100deg,
        rgba(255, 255, 255, 0.35) 140deg,
        #ffffff 172deg,
        transparent 180deg 280deg,
        rgba(255, 255, 255, 0.35) 320deg,
        #ffffff 352deg,
        transparent 360deg
      );
      transform: translate(-50%, -50%) rotate(0deg);
      animation: byrvOrbit 4s linear infinite;
      pointer-events: none;
    }
    @keyframes byrvOrbit { to { transform: translate(-50%, -50%) rotate(360deg); } }
    .byrv-inner {
      position: relative;
      z-index: 1;
      isolation: isolate;
      overflow: hidden;
      display: grid;
      gap: 10px;
      padding: 10px 12px 9px;
      border-radius: 16px;
      background: var(--byrv-bg, var(--byrv-accent, ${de}));
    }
    /* Lingkaran samar di pojok, seperti kartu Info Showroom. */
    .byrv-inner::before {
      content: "";
      position: absolute;
      top: -54px;
      right: -38px;
      z-index: -1;
      width: 150px;
      height: 150px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--byrv-fg, #ffffff) 10%, transparent);
    }
    /* Kilau yang lewat sesekali: hanya transform, ringan. */
    .byrv-inner::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(105deg, transparent 38%, rgba(255, 255, 255, 0.22) 50%, transparent 62%);
      transform: translateX(-130%);
      animation: byrvShine 5.2s ease-in-out 0.8s infinite;
      pointer-events: none;
    }
    @keyframes byrvShine { 0% { transform: translateX(-130%); } 30%, 100% { transform: translateX(130%); } }
    .byrv-card:active { transform: scale(0.985); }
    .byrv-card:focus-visible { outline: 3px solid var(--byrv-accent, ${de}); outline-offset: 3px; }
    .byrv-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 22px; }
    .byrv-kicker { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; opacity: 0.92; }
    .byrv-kicker-icon { font-size: 11px; }
    .byrv-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: #ffffff;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
      font-size: 11px;
      font-weight: 800;
      line-height: 1.35;
    }
    .byrv-chip-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; }
    .byrv-chip--today { color: #0f7a30; }
    .byrv-chip--today .byrv-chip-dot { animation: byrvDot 1.6s ease-out infinite; }
    @keyframes byrvDot { 0% { box-shadow: 0 0 0 0 rgba(15, 122, 48, 0.55); } 100% { box-shadow: 0 0 0 7px rgba(15, 122, 48, 0); } }
    .byrv-chip--soon { color: #1b5fae; }
    .byrv-chip--late { background: #fff3dc; color: #8a5200; }
    .byrv-main { display: grid; grid-template-columns: 74px minmax(0, 1fr) 58px; align-items: center; gap: 12px; }
    .byrv-thumb {
      display: grid;
      place-items: center;
      width: 74px;
      height: 56px;
      overflow: hidden;
      border-radius: 12px;
      background: color-mix(in srgb, var(--byrv-fg, #ffffff) 16%, transparent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--byrv-fg, #ffffff) 32%, transparent);
      color: var(--byrv-fg, #ffffff);
    }
    .byrv-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .byrv-thumb-icon { font-size: 20px; opacity: 0.85; }
    .byrv-text { display: grid; gap: 4px; min-width: 0; justify-items: start; }
    .byrv-name { max-width: 100%; overflow: hidden; font-size: 15px; font-weight: 800; line-height: 1.25; white-space: nowrap; text-overflow: ellipsis; }
    .byrv-when, .byrv-time { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; white-space: nowrap; }
    .byrv-when { font-size: 12px; font-weight: 600; line-height: 1.35; opacity: 0.92; }
    .byrv-time { font-size: 13.5px; font-weight: 800; line-height: 1.3; }
    .byrv-when-icon { width: 12px; font-size: 11px; text-align: center; }
    .byrv-qr-tile {
      display: grid;
      place-items: center;
      width: 58px;
      height: 58px;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
      color: var(--byrv-ink, var(--byrv-accent, ${de}));
    }
    .byrv-card--today .byrv-qr-tile { animation: byrvPulse 2.2s ease-out infinite; }
    @keyframes byrvPulse {
      0% { box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2), 0 0 0 0 rgba(255, 255, 255, 0.7); }
      100% { box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2), 0 0 0 12px rgba(255, 255, 255, 0); }
    }
    .byrv-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 9px;
      border-top: 1.5px dashed color-mix(in srgb, var(--byrv-fg, #ffffff) 38%, transparent);
      font-size: 12px;
      font-weight: 700;
    }
    .byrv-foot-icon { font-size: 11px; }
    @media (prefers-reduced-motion: reduce) {
      .byrv-card::before, .byrv-inner::after, .byrv-chip--today .byrv-chip-dot, .byrv-card--today .byrv-qr-tile { animation: none; }
      .byrv-card::before, .byrv-inner::after { display: none; }
    }

    .byrv-dialog { display: grid; justify-items: center; gap: 12px; padding-bottom: 4px; }
    .byrv-dialog__qr {
      padding: 10px;
      border: 1px solid #e3e7ec;
      border-radius: 18px;
      background: #ffffff;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
      line-height: 0;
    }
    .byrv-dialog__qr svg { display: block; width: min(232px, 64vw); height: auto; }
    .byrv-dialog__code {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #111111;
    }
    .byrv-dialog__facts { display: grid; gap: 6px; width: 100%; margin: 0; padding: 12px 14px; border-radius: 12px; background: #f4f6f8; }
    .byrv-dialog__facts div { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 8px; font-size: 12px; line-height: 1.4; }
    .byrv-dialog__facts dt { color: #6b6b6b; }
    .byrv-dialog__facts dd { margin: 0; font-weight: 700; color: #111111; }
    .byrv-dialog__hint { margin: 0; font-size: 11.5px; text-align: center; color: #555555; }
    .byrv-done { display: grid; justify-items: center; gap: 8px; width: 100%; padding: 28px 0 22px; text-align: center; }
    .byrv-done__badge {
      display: grid;
      place-items: center;
      width: 84px;
      height: 84px;
      border-radius: 999px;
      background: #e7f6ec;
      color: #16a34a;
      animation: byrvDonePop 420ms cubic-bezier(0.2, 0.9, 0.3, 1.4) both;
    }
    .byrv-done__icon { font-size: 46px; }
    .byrv-done__title { margin: 6px 0 0; font-size: 18px; font-weight: 800; color: #111111; }
    .byrv-done__text { margin: 0; font-size: 13px; color: #555555; }
    @keyframes byrvDonePop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .byrv-done__badge { animation: none; } }
  `,document.head.append(e)}var Fo=45e3,Ye=45e3,jo=2e3,Fe=null,je="",qe=null,We=T,An=Ye,Yt=!1,oe={setSnapshot(e={}){return O.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:r=T,...n}=t;O.setLoading(!0);try{let i=await ve.snapshot(e,n);return je=Ae(r.get?.("auth",null)),O.setSnapshot(i)}catch(i){throw O.setError(i),i}},async ensureSnapshot({force:e=!1,ttlMs:t=Fo,store:r=T}={}){let n=r?.get?.("auth",null)??T.get("auth",null);if(!wt(n))return O.snapshot();let i=Ae(n),a=O.get(),o=Number(a.lastSyncedAt??0),s=!!a.isHydrated&&je===i&&o>0&&Date.now()-o<t,l=!!a.isHydrated&&je===i&&o>0&&Date.now()-o<jo;return!e&&s||l?O.snapshot():(Fe&&je===i||(je=i,Fe=this.loadSnapshot({},{store:r}).catch(c=>(O.setError(c),O.snapshot())).finally(()=>{Fe=null})),Fe)},hydrate(e={},t={}){return O.hydrate(e,t)},async loadList(e={},t={}){return O.loadList(e,t)},async markRead(e,t={}){return O.markRead(e,t)},async markAllRead(e={}){return O.markAllRead(e)},pushNotification(e){return O.pushNotification(e)},reset(){O.reset()},snapshot(){return O.snapshot()},working(){return O.working()},subscribe(e){return O.subscribe(e)},startPolling({intervalMs:e=Ye,store:t=T,immediate:r=!1}={}){return We=t??T,An=qo(e),Yt=!0,!xt(We)||Ke()?(this.stopPolling({keepEnabled:!0}),!1):(qe!==null||(qe=window.setInterval(()=>{this.pollSnapshot({store:We})},An),r&&this.pollSnapshot({store:We})),!0)},stopPolling({keepEnabled:e=!1}={}){qe!==null&&(window.clearInterval(qe),qe=null),e||(Yt=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=We}={}){return!xt(e)||Ke()?Promise.resolve(O.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=T,intervalMs:t=Ye}={}){if(typeof document>"u")return()=>{};let r=()=>{if(Ke()){this.stopPolling({keepEnabled:!0});return}Yt&&xt(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",r),()=>document.removeEventListener("visibilitychange",r)},bindAuthReset(e){let t=Ae(e?.get("auth",null));return e?.subscribe?.(r=>{let n=Ae(r.auth);t!==n&&(t=n,O.reset())})??(()=>{})},bindAuthLifecycle(e=T){let t=Ae(e?.get("auth",null));return e?.subscribe?.(r=>{let n=Ae(r.auth);t!==n&&(t=n,O.reset(),wt(r.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=T,{intervalMs:t=Ye}={}){let r=[];r.push(this.bindAuthLifecycle(e)),r.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),xt(e)&&!Ke()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let n=e?.subscribe?.(i=>{if(!wt(i.auth)){this.stopPolling();return}Ke()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return n&&r.push(n),()=>{r.splice(0).forEach(i=>i?.()),this.stopPolling()}}};function Ae(e=null){let t=e?.user?.id??e?.user?.user_id??"",r=e?.role??e?.user?.role??"public";return`${t}:${r}`}function wt(e=null){let t=e?.role??e?.user?.role??"public",r=e?.user?.id??e?.user?.user_id??null;return yr({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&r&&t!=="public")}function xt(e=T){return wt(e?.get?.("auth",null)??T.get("auth",null))}function Ke(){return typeof document<"u"&&document.visibilityState==="hidden"}function qo(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):Ye}var Cn={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",showroom:"showroom",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell",dealer_visit_scheduled:"calendar",dealer_visit_visited:"circleCheck"},Nn={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue",dealer_visit_scheduled:"blue",dealer_visit_visited:"green"},Wo={blue:"#257de0",red:"#dc3c3d",green:"#15803d",purple:"#7c3aed"};function cl(e={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system";return{icon:Cn[t]??"bell",color:Wo[Nn[t]??"blue"]}}function Ln({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",r=Cn[t]??"bell",n=Nn[t]??"blue",i=document.createElement("span");return i.className=`pb-notification-icon pb-notification-icon--${n}`,i.setAttribute("aria-hidden","true"),i.append(M(r,{className:"pb-notification-icon__svg"})),i}function Ce(e,t){let r=String(e??"").trim();if(!r)return;let n=r.startsWith("#")?r.slice(1):r,i=n.startsWith("/")?n:`/${n}`;if(typeof t=="function"){t(i);return}Y(i)}var Ko=/^Komisi dari (.+?) sudah tercatat\.?$/i;function $n(e={}){let t=String(e.type??""),r=e.data&&typeof e.data=="object"?e.data:{},n=String(e.title??"").trim(),i=String(e.body??"").trim();if(t==="commission_accrued"){let a=Pn(r.commission_amount),o=i.match(Ko)?.[1]?.trim()??"";return Vt("Komisi masuk",o?`Dari ${o}`:i,a)}if(t==="settlement_paid"){let a=Pn(r.requested_amount),o=Number(r.ledger_count??0)||0,s=o>0?`${o.toLocaleString("id-ID")} komisi sudah dibayarkan admin`:"Pembayaran komisi dari admin sudah selesai";return Vt("Komisi dibayarkan",s,a)}return Vt(n||"Notifikasi",i||"Aktivitas baru tersedia.",null)}function Vt(e,t,r){let n=r===null?"":gr(r);return{title:e,detail:t,amount:r,amountLabel:n,summary:[n,t].filter(Boolean).join(" \xB7 ")}}function Pn(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:null}var Yo=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];function Vo(e){let t=String(e??"").trim();if(!t)return null;let r=new Date(/^\d{4}-\d{2}-\d{2} \d/.test(t)?t.replace(" ","T"):t);return Number.isFinite(r.getTime())?r:null}function In(e,t=new Date){let r=Vo(e);if(!r)return"";let n=Math.floor(Math.max(0,t.getTime()-r.getTime())/6e4);if(n<1)return"Baru saja";if(n<60)return`${n} menit lalu`;let i=Math.floor(n/60);if(i<24)return`${i} jam lalu`;let a=Math.floor(i/24);if(a<7)return`${a} hari lalu`;let o=r.getFullYear()===t.getFullYear()?"":` ${r.getFullYear()}`;return`${r.getDate()} ${Yo[r.getMonth()]}${o}`}function Tn({item:e={},onNavigate:t=null,onClose:r=null}={}){let n=document.createElement("article");n.className="pb-notification-item",n.id=`ntf_item_${Go(e.id)}`;let i=document.createElement("button");i.type="button",i.className="pb-notification-item__button",i.addEventListener("click",async()=>{let c=!Rn(e);try{c&&e.id&&await oe.markRead(e.id);let p=e.linkUrl??e.link_url??"";p&&(r?.(),Ce(p,t))}catch(p){V(p.message||"Gagal menandai notifikasi.",{type:"error"})}});let a=document.createElement("span");a.className=Rn(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",a.setAttribute("aria-hidden","true");let o=document.createElement("section");o.className="pb-notification-item__content";let s=$n(e);o.append(Gt("h3",s.title),Gt("p",s.summary));let l=Gt("span",In(e.createdAt??e.created_at));return l.className="pb-notification-item__time",i.append(a,Ln({item:e}),o,l),n.append(i),n}function Rn(e={}){return!!(e.isRead??e.is_read)}function Gt(e,t){let r=document.createElement(e);return r.textContent=t??"",r}function Go(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Dn({id:e="ntf_popover",open:t=!1,snapshot:r={},onClose:n=null,onNavigate:i=null}={}){let a=document.createElement("section");a.id=e,a.className=t?"pb-notification-popover is-open":"pb-notification-popover",a.hidden=!t,a.setAttribute("aria-hidden",t?"false":"true");let o=document.createElement("span");o.className="pb-notification-popover__pointer",o.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let l=document.createElement("h2");l.className="pb-notification-popover__title",l.textContent="Notifikasi";let c=document.createElement("button");c.type="button",c.className="pb-notification-popover__mark",c.textContent=r.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",c.disabled=!!(r.isMarkingAllRead||!Number(r.unreadCount??0)),c.addEventListener("click",async()=>{try{await oe.markAllRead(),V("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(_){V(_.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(l,c);let p=document.createElement("section");p.className="pb-notification-popover__list";let d=Array.isArray(r.items)?r.items.slice(0,5):[];r.error?p.append(Mn({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):d.length?d.forEach(_=>{p.append(Tn({item:_,onNavigate:i,onClose:n}))}):p.append(Mn({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let m=document.createElement("button");m.type="button",m.className="pb-notification-popover__footer",m.addEventListener("click",()=>{n?.(),Ce("/notifications",i)});let y=document.createElement("span");return y.className="pb-notification-popover__footer-label",y.append(Jt("bell","pb-notification-popover__footer-icon"),Xt("span","Lihat semua notifikasi")),m.append(y,Jt("chevronRight","pb-notification-popover__chevron")),a.append(o,s,p,m),a}function Mn({title:e,body:t,icon:r}){let n=document.createElement("section");return n.className="pb-notification-popover__state",n.append(Jt(r,"pb-notification-popover__state-icon"),Xt("h3",e),Xt("p",t)),n}function Jt(e,t){let r=document.createElement("span");return r.className=t,r.append(M(e,{className:"block h-4 w-4 leading-none"})),r}function Xt(e,t){let r=document.createElement(e);return r.textContent=t??"",r}var zn="pb-notification-components-style",Bn="notification_overlay_root";function Hn({idPrefix:e="ntf",onNavigate:t=null,compact:r=!1,subscribe:n=!0,withBackdrop:i=!1}={}){Xo();let a=document.createElement("section");a.className="pb-notification-bell",a.id=`${e}_notification_host`;let o=!1,s=!1,l=null,c=null,p=null,d=null,m=null,y=()=>{o&&(o=!1,L(),A(),S())},_=()=>y(),S=()=>{if(s)return;if(L(),A(),!T.get("auth",{})?.isAuthenticated){a.hidden=!0,a.classList.remove("is-open"),a.replaceChildren(),o=!1;return}a.hidden=!1,a.classList.toggle("is-open",o);let P=oe.snapshot(),v=oe.working(),u={...P,isMarkingAllRead:v.isMarkingAllRead},b=Number(u.unreadCount??0),f=`${e}_ntf_popover`,g=`${e}_ntf_backdrop`,h=document.createElement("button");if(h.id=`${e}_ntf_bell_button`,h.type="button",h.className=r?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",h.setAttribute("aria-label",o?"Tutup notifikasi":"Buka notifikasi"),h.setAttribute("aria-haspopup","dialog"),h.setAttribute("aria-expanded",o?"true":"false"),h.setAttribute("aria-controls",f),h.addEventListener("click",()=>{o=!o,S()}),h.append(M("bell",{className:"pb-notification-bell__icon"})),b>0){let k=document.createElement("span");k.id=`${e}_ntf_bell_badge`,k.className=b>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",k.textContent=b>99?"99+":b>9?String(b):"",k.dataset.count=b>99?"99+":String(b),k.setAttribute("aria-label",`${b} notifikasi belum dibaca`),h.append(k)}let x=o?Dn({id:f,open:o,snapshot:u,onClose:y,onNavigate:k=>Ce(k,t)}):null;i&&x?(x.classList.add("pb-notification-popover--portal"),a.replaceChildren(h),w(g,x,h),N({button:h,popover:x})):x?(a.replaceChildren(h,x),N({button:h,popover:x})):a.replaceChildren(h)};return n&&(l=oe.subscribe(S)),S(),window.addEventListener("popstate",_),a.dispose=()=>{s=!0,L(),A(),l?.(),window.removeEventListener("popstate",_)},a;function N({button:C,popover:P}){if(!o)return;let v=u=>{let b=u.target;b instanceof Node&&(P.contains(b)||C.contains(b)||y())};document.addEventListener("pointerdown",v,!0),c=()=>document.removeEventListener("pointerdown",v,!0)}function L(){c?.(),c=null}function w(C,P,v){if(!o||!i||typeof document>"u"){A();return}let u=Jo(),b=document.createElement("button");b.id=C,b.type="button",b.className="pb-notification-popover__backdrop is-open",b.hidden=!1,b.setAttribute("aria-hidden","true"),b.tabIndex=-1,b.addEventListener("click",y),u.append(b,P),d=b,m=P,On(v,P);let f=()=>On(v,P);window.addEventListener("resize",f,{passive:!0}),window.addEventListener("scroll",f,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",f),window.removeEventListener("scroll",f,{capture:!0})}}function A(){p?.(),p=null,d?.remove(),d=null,m?.remove(),m=null}}function Jo(){let e=document.getElementById(Bn);return e||(e=document.createElement("div"),e.id=Bn,e.className="pb-notification-overlay-root",document.body.append(e),e)}function On(e,t){if(!e?.isConnected||!t?.isConnected)return;let r=e.getBoundingClientRect(),n=window.innerWidth||document.documentElement.clientWidth||0,i=window.innerHeight||document.documentElement.clientHeight||0,a=12,o=Math.min(340,n-a*2),s=r.left+r.width/2,l=Math.max(a,r.bottom+10),c=Math.max(a,n-a-o),p=r.right+4-o,d=p<a?c:Un(p,a,c),m=Un(d+o-s-6,14,Math.max(14,o-26)),y=Math.max(220,i-l-a);t.style.setProperty("--pb-notification-popover-top",`${Math.round(l)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(o)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(y)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(m)}px`)}function Un(e,t,r){return Math.min(Math.max(e,t),r)}function Xo(){if(document.getElementById(zn))return;let e=document.createElement("style");e.id=zn,e.textContent=`
    .pb-notification-overlay-root {
      position: fixed;
      inset: 0;
      z-index: 79;
      pointer-events: none;
    }

    .pb-notification-bell {
      position: relative;
      z-index: 65;
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
    }

    .pb-notification-bell.is-open {
      z-index: 78;
    }

    .pb-notification-bell__button {
      position: relative;
      z-index: 79;
      display: inline-flex;
      width: 46px;
      height: 46px;
      min-width: 46px;
      min-height: 46px;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--pb-border);
      border-radius: 999px;
      background: var(--pb-surface-card);
      color: var(--pb-brand-secondary);
      box-shadow: var(--pb-shadow-soft);
      cursor: pointer;
      transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
    }

    .pb-notification-bell__button:hover {
      border-color: color-mix(in srgb, var(--pb-brand-primary) 34%, var(--pb-border));
      background: var(--pb-surface-muted);
      color: var(--pb-brand-secondary);
    }

    .pb-notification-bell__button:focus {
      outline: none;
      box-shadow: 0 0 0 3px var(--pb-form-focus), var(--pb-shadow-soft);
    }

    .pb-notification-bell__button--compact {
      width: 48px;
      height: 48px;
      min-width: 48px;
      min-height: 48px;
    }

    .pb-notification-bell__icon {
      display: inline-flex;
      width: 1.1rem;
      height: 1.1rem;
      align-items: center;
      justify-content: center;
      color: currentColor;
      font-size: 1.08rem;
      line-height: 1;
    }

    .pb-notification-bell__badge {
      position: absolute;
      top: 8px;
      right: 8px;
      display: inline-flex;
      width: 11px;
      height: 11px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: var(--pb-danger);
      color: white;
      box-shadow: 0 0 0 2px var(--pb-surface-card);
      font-size: 10px;
      font-weight: 900;
      line-height: 1;
    }

    .pb-notification-bell__badge--count {
      top: 5px;
      right: 3px;
      width: auto;
      min-width: 20px;
      height: 18px;
      padding: 0 5px;
    }

    .pb-notification-popover__backdrop {
      position: fixed;
      inset: 0;
      z-index: 0;
      display: block;
      width: 100vw;
      height: 100vh;
      border: 0;
      background: color-mix(in srgb, var(--pb-overlay) 34%, transparent);
      backdrop-filter: blur(1px);
      cursor: default;
      opacity: 0;
      pointer-events: none;
      transition: opacity 160ms ease;
    }

    .pb-notification-popover__backdrop[hidden] {
      display: none;
    }

    .pb-notification-popover__backdrop.is-open {
      opacity: 1;
      pointer-events: auto;
    }

    .pb-notification-popover {
      position: absolute;
      top: calc(100% + 0.75rem);
      right: 0;
      z-index: 1;
      width: min(calc(100vw - 1.5rem), 340px);
      max-height: min(520px, calc(100vh - 6rem));
      display: flex;
      flex-direction: column;
      overflow: visible;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);
      color: #111827;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-6px);
      transform-origin: top right;
      transition: opacity 160ms ease, transform 160ms ease;
    }

    .pb-notification-popover--portal {
      position: fixed;
      top: var(--pb-notification-popover-top, 5rem);
      right: auto;
      left: var(--pb-notification-popover-left, 1rem);
      z-index: 1;
      width: var(--pb-notification-popover-width, min(calc(100vw - 1.5rem), 340px));
      max-height: var(--pb-notification-popover-max-height, min(520px, calc(100vh - 6rem)));
      pointer-events: auto;
    }

    .pb-notification-popover.is-open {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0);
    }

    .pb-notification-popover[hidden] {
      display: none;
    }

    .pb-notification-popover__pointer {
      position: absolute;
      top: -6px;
      right: 22px;
      width: 12px;
      height: 12px;
      border-left: 1px solid #e5e7eb;
      border-top: 1px solid #e5e7eb;
      border-top-left-radius: 3px;
      background: #ffffff;
      transform: rotate(45deg);
    }

    .pb-notification-popover--portal .pb-notification-popover__pointer {
      right: var(--pb-notification-popover-pointer-right, 22px);
    }

    .pb-notification-popover__header {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 12px 14px 10px 16px;
      border-bottom: 1px solid #f1f5f9;
      border-radius: 16px 16px 0 0;
      background: #ffffff;
    }

    .pb-notification-popover__title {
      margin: 0;
      color: #111827;
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.2;
    }

    .pb-notification-popover__mark {
      min-height: 1.75rem;
      padding: 0 0.5rem;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--pb-brand-primary, #1f5b60);
      cursor: pointer;
      font: inherit;
      font-size: 0.7rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .pb-notification-popover__mark:hover {
      background: color-mix(in srgb, var(--pb-brand-primary, #1f5b60) 10%, transparent);
    }

    .pb-notification-popover__mark:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .pb-notification-popover__list {
      display: grid;
      min-width: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4px 0;
    }

    .pb-notification-item {
      min-width: 0;
      background: #ffffff;
    }

    .pb-notification-item + .pb-notification-item {
      border-top: 1px solid #f3f4f6;
    }

    .pb-notification-item__button {
      display: grid;
      width: 100%;
      grid-template-columns: 6px 34px minmax(0, 1fr) auto;
      align-items: start;
      gap: 10px;
      border: 0;
      background: transparent;
      cursor: pointer;
      padding: 10px 14px 10px 10px;
      text-align: left;
    }

    .pb-notification-item__button:hover {
      background: #f8fafc;
    }

    .pb-notification-item__button:focus {
      outline: none;
      box-shadow: inset 0 0 0 2px var(--pb-form-focus);
    }

    .pb-notification-item__dot {
      align-self: center;
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--pb-danger);
    }

    .pb-notification-item__dot--hidden {
      opacity: 0;
    }

    .pb-notification-icon {
      display: inline-flex;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      overflow: hidden;
    }

    .pb-notification-icon--red {
      background: #fbeaea;
      color: #c53030;
    }

    .pb-notification-icon--blue {
      background: #e6f1f7;
      color: #1e81b0;
    }

    .pb-notification-icon--green {
      background: #e6f2ea;
      color: #15803d;
    }

    /* Palet baru tidak punya ungu. Nada keempat ini dipetakan ke peach, warna
       kedua, supaya masih terbaca beda dari merah/biru/hijau di sebelahnya. */
    .pb-notification-icon--purple {
      background: #f8eddf;
      color: #b45309;
    }

    .pb-notification-icon__svg {
      display: block;
      width: 0.95rem;
      height: 0.95rem;
      font-size: 0.95rem;
      line-height: 1;
    }

    .pb-notification-item__content {
      display: grid;
      min-width: 0;
      gap: 2px;
    }

    .pb-notification-item__content h3 {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      color: #111827;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.3;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    .pb-notification-item__content p {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      overflow-wrap: anywhere;
      color: #6b7280;
      font-size: 0.72rem;
      font-weight: 400;
      line-height: 1.4;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    .pb-notification-item__time {
      padding-top: 1px;
      color: #9ca3af;
      font-size: 0.66rem;
      font-weight: 500;
      line-height: 1.3;
      white-space: nowrap;
    }

    .pb-notification-popover__state {
      display: grid;
      min-height: 132px;
      place-items: center;
      align-content: center;
      gap: 6px;
      padding: 22px 20px;
      text-align: center;
    }

    .pb-notification-popover__state-icon {
      display: inline-flex;
      width: 38px;
      height: 38px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: #eef2f6;
      color: #64748b;
    }

    .pb-notification-popover__state h3,
    .pb-notification-popover__state p {
      margin: 0;
    }

    .pb-notification-popover__state h3 {
      color: #111827;
      font-size: 0.85rem;
      font-weight: 700;
    }

    .pb-notification-popover__state p {
      color: #6b7280;
      font-size: 0.74rem;
      font-weight: 400;
    }

    .pb-notification-popover__footer {
      display: flex;
      min-height: 40px;
      width: 100%;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      border: 0;
      border-top: 1px solid #f1f5f9;
      border-radius: 0 0 16px 16px;
      background: #ffffff;
      color: var(--pb-brand-primary, #1f5b60);
      cursor: pointer;
      padding: 10px 16px;
      text-align: center;
    }

    .pb-notification-popover__footer:hover {
      background: #f8fafc;
    }

    .pb-notification-popover__footer-label {
      display: inline-flex;
      min-width: 0;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 600;
      line-height: 1.2;
    }

    .pb-notification-popover__footer-icon {
      display: none;
    }

    .pb-notification-popover__chevron {
      display: inline-flex;
      width: 0.8rem;
      height: 0.8rem;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      color: currentColor;
      font-size: 0.7rem;
      line-height: 1;
    }

    @media (max-width: 520px) {
      .pb-notification-popover {
        position: fixed;
        top: max(4.4rem, calc(env(safe-area-inset-top) + 4rem));
        left: auto;
        right: 12px;
        width: min(calc(100vw - 24px), 340px);
        max-height: calc(100vh - 6.5rem - env(safe-area-inset-bottom));
      }

      .pb-notification-popover--portal {
        top: var(--pb-notification-popover-top, max(4.4rem, calc(env(safe-area-inset-top) + 4rem)));
        left: var(--pb-notification-popover-left, 12px);
        right: auto;
        width: var(--pb-notification-popover-width, min(calc(100vw - 24px), 340px));
        max-height: var(--pb-notification-popover-max-height, calc(100vh - 6.5rem - env(safe-area-inset-bottom)));
      }
    }
  `,document.head.append(e)}var Fn={record({customerName:e,customerPhone:t,showroomSlug:r,referralCode:n=""}={}){return $.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:r,...n?{referral_code:n}:{}},{keepalive:!0})},async listForAffiliate(e={}){let t=await $.get("/affiliate/me/customer-contacts",e);return{contacts:t.data?.contacts??[],meta:t.meta??{}}},async listForShowroom(e,t={}){let r=await $.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:r.data?.contacts??[],meta:r.meta??{}}}};var jn="pb-buyer-capsule-footer-style",Wn="byr_favorites_section";function Kn(e){let t=globalThis.document?.documentElement;if(!t)return;let r=X(e);if(!r){t.style.removeProperty("--byr-nav-accent");return}t.style.setProperty("--byr-nav-accent",Qe(r)==="light"?"#1f1f1f":r)}function Yl({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:r=()=>"/",catalogActive:n=!1}={}){return Qo({items:It,isActive:i=>n&&i.id==="catalog"||Jn(i,e,r),resolveTarget:i=>Yn(i,r),onNavigate:t})}function Qo({items:e=[],isActive:t=()=>!1,resolveTarget:r=c=>c.path,onNavigate:n=null,navId:i="byr_mobile_footer_nav",containerId:a="byr_mobile_footer_nav_container",idPrefix:o="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:l="buyer.mobile.footer"}={}){Qt();let c=document.createElement("nav");c.id=i,c.className="byr-capsule-nav",c.dataset.ds=l,c.setAttribute("aria-label",s);let p=document.createElement("section");return p.id=a,p.className="byr-capsule-nav__bar",e.forEach(d=>{p.append(Vn({item:d,active:t(d),getTarget:()=>r(d),onNavigate:n,idPrefix:o}))}),c.append(p),c}function Yn(e,t){return e.id==="catalog"?t():e.path}function Vn({item:e,active:t,getTarget:r,onNavigate:n,idPrefix:i="byr_nav_mobile"}){let a=e.action?document.createElement("button"):document.createElement("a");if(a.id=`${i}_${e.id}`,a.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)a.type="button";else{let l=r();l?a.href=e.id==="catalog"?l:`#${l}`:a.setAttribute("aria-disabled","true")}a.addEventListener("click",l=>{if(l.preventDefault(),e.action==="whatsapp"){sa();return}let c=r();c&&n?.(c)}),t&&a.setAttribute("aria-current","page");let o=document.createElement("span");o.className="byr-capsule-nav__icon",o.append(M(e.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=e.label,a.append(o,s),a.setAttribute("aria-label",e.label),a.title=e.label,a}function Vl({activePath:e="",onNavigate:t=null,resolveCatalogTarget:r=()=>"/",className:n=""}={}){Qt();let i=document.createElement("nav");return i.className=n,i.setAttribute("aria-label","Navigasi buyer"),It.forEach(a=>{i.append(Vn({item:a,active:Jn(a,e,r),getTarget:()=>Yn(a,r),onNavigate:t,idPrefix:"byr_nav_header"}))}),i}var Zo="byr-whatsapp-form-modal",Gn="carlynk.whatsappContact";function ea(){try{let e=JSON.parse(window.localStorage.getItem(Gn)||"null"),t=String(e?.name??"").trim(),r=String(e?.phone??"").trim(),n=r.replace(/[^\d]/g,"");return t&&n.length>=9&&n.length<=15?{name:t,phone:r}:null}catch{return null}}function ta(e){try{window.localStorage.setItem(Gn,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function ra(e,t){let r=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!r)return null;let n=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:r,message:n,url:`https://wa.me/${r}?text=${encodeURIComponent(n)}`}}function na(e,{mobile:t,popup:r}){t?aa(e.phone,e.message,e.url):r?(r.opener=null,r.location.href=e.url):window.location.href=e.url}function ia(e,t){let r=String(e?.showroomSlug??"").trim();r&&Fn.record({customerName:t.name,customerPhone:t.phone,showroomSlug:r,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function oa(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function aa(e,t,r){let n=!1,i=()=>{document.hidden&&(n=!0)};document.addEventListener("visibilitychange",i),window.addEventListener("pagehide",i),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",i),window.removeEventListener("pagehide",i),!n&&!document.hidden&&(window.location.href=r)},1600)}function sa(){if(be()){he();return}Qt();let e=Xr().catch(()=>null),t=z.isAuthenticated()?z.user():null,r=ea(),n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let i=qn({id:"byr_whatsapp_name_input",label:"Nama",value:r?r.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),a=qn({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:r?r.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),o=document.createElement("p");o.id="byr_whatsapp_form_error",o.className="byr-wa-form__error",o.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let l=document.createElement("button");l.id="byr_whatsapp_submit_button",l.type="submit",l.className="byr-wa-form__submit",l.append(M("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(i.wrap,a.wrap,o,s,l),n.addEventListener("submit",async c=>{c.preventDefault();let p=i.input.value.trim(),d=a.input.value.replace(/[^\d]/g,""),m=p?d.length<9||d.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(o.textContent=m,o.hidden=!m,m){(p?a.input:i.input).focus();return}if(l.disabled)return;l.disabled=!0;let y=oa(),_=y?null:window.open("","_blank"),S=await e,N={name:p,phone:a.input.value.trim()},L=ra(S,N);if(!L){l.disabled=!1,_?.close(),V("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}ta(N),ia(S,N),tt({notify:!1}),na(L,{mobile:y,popup:_})}),et(n,{key:Zo,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{i.input.value?a.input.value?l.focus():a.input.focus():i.input.focus()})}function qn({id:e,label:t,value:r="",placeholder:n="",autocomplete:i="",type:a="text",inputMode:o=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=e;let l=document.createElement("span");l.className="byr-wa-form__label",l.textContent=t;let c=document.createElement("input");return c.id=e,c.type=a,c.className="byr-wa-form__input",c.value=r,c.placeholder=n,i&&(c.autocomplete=i),o&&(c.inputMode=o),s.append(l,c),{wrap:s,input:c}}function Jn(e,t,r=null){let n=String(t??"");return e.id==="home"?n==="/buyer":e.id==="favorites"?n==="/buyer/favorites":e.id==="history"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):e.id==="catalog"?n==="/"||n==="/buyer/cars"||la(n,r):!1}function la(e,t){try{let r=typeof t=="function"?t():"";if(!r)return!1;let n=i=>String(i||"/").replace(/\/+$/,"")||"/";return n(new URL(r,window.location.origin).pathname)===n(e)}catch{return!1}}function Qt(){if(document.getElementById(jn))return;let e=document.createElement("style");e.id=jn,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${q("(min-width: 768px) and (max-width: 1023px)",`
      nav[aria-label="Navigasi buyer desktop"] a > span:last-child {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    `)}

    .byr-capsule-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 58;
      display: block;
      /* Jarak bawah ikut dihitung di tinggi elemen: publicShell mengukur
         tinggi footer untuk menaruh tombol sticky di atasnya. */
      padding: 0 23px calc(18px + env(safe-area-inset-bottom, 0px));
      pointer-events: none;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
    }

    .byr-capsule-nav__bar {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
      max-width: 430px;
      height: 62px;
      margin: 0 auto;
      padding: 0 12px;
      border-radius: 999px;
      background: #ffffff;
      box-shadow: 0 8px 28px rgba(15, 23, 42, 0.08);
      pointer-events: auto;
    }

    .byr-capsule-nav__item {
      display: grid;
      min-width: 0;
      height: 100%;
      place-items: center;
      align-content: center;
      gap: 4px;
      border: 0;
      background: transparent;
      color: #111111;
      text-decoration: none;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .byr-capsule-nav__item:focus-visible {
      outline: 2px solid var(--byr-nav-accent, #1f5b60);
      outline-offset: -6px;
      border-radius: 999px;
    }

    .byr-capsule-nav__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 24px;
      font-size: 23px;
      line-height: 1;
      color: #a7a7a7;
    }

    .byr-capsule-nav__item--active .byr-capsule-nav__icon {
      color: var(--byr-nav-accent, #1f5b60);
    }

    /* Favorit yang sedang dibuka: hanya ikon hati yang merah. */
    #byr_nav_mobile_favorites.byr-capsule-nav__item--active .byr-capsule-nav__icon {
      color: #e53935;
    }

    .byr-capsule-nav__label {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 10px;
      font-weight: 500;
      line-height: 1.1;
      color: #111111;
    }

    ${q("(min-width: 768px)",`
      .byr-capsule-nav {
        display: none;
      }
    `)}

    /* Popup tombol Pesan: form Nama + Nmr WA. */
    .byr-wa-form { display: grid; gap: 14px; }
    .byr-wa-form__field { display: grid; gap: 6px; }
    .byr-wa-form__label { font-size: 12px; font-weight: 700; color: #1f2937; }
    .byr-wa-form__input {
      width: 100%;
      min-height: 44px;
      padding: 0 16px;
      /* Pola modal halaman pembeli (tailwind.src.css, #modal-root): kolom
         abu muda bergaris tepi di atas panel putih, putih saat diisi. */
      border: 1.5px solid #d3dae3;
      border-radius: 999px;
      background: #f3f5f8;
      color: #111111;
      font: inherit;
      font-size: 14px;
      outline: none;
    }
    .byr-wa-form__input:focus { border-color: #1f5b60; background: #ffffff; box-shadow: 0 0 0 3px rgba(31, 91, 96, 0.15); }
    .byr-wa-form__error { margin: -4px 0 0; font-size: 12px; font-weight: 600; color: #b91c1c; }
    .byr-wa-form__note { margin: -4px 0 0; font-size: 11px; line-height: 1.5; color: #6b7280; }
    .byr-wa-form__submit {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 46px;
      margin-top: 4px;
      border: 0;
      border-radius: 999px;
      background: #1f9d55;
      color: #ffffff;
      font: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .byr-wa-form__submit:hover { background: #188a49; }
  `,document.head.append(e)}function Xn(e=z.role()){if(e==="buyer"){let t=z.sessionUser(),r=br(t)||ee(t);return r?`/${encodeURIComponent(r)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=T.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return e==="partner"?"/login/mitra":"/"}var Qn="pb-profile-menu-style",_t="pb-profile-menu-root",ti=264;function ri(e,{getUser:t,getRole:r,idPrefix:n="global"}){ua();let i=`${n}_profile_menu`,a=null,o=null,s=!1,l=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",i);let c=()=>{if(a){d();return}p()};return e.addEventListener("click",c),{close:d,dispose(){d({restoreFocus:!1}),e.removeEventListener("click",c)}};function p(){let w=da();a=document.createElement("div"),a.className="pb-profile-menu";let A=document.createElement("button");A.type="button",A.className="pb-profile-menu__backdrop",A.tabIndex=-1,A.setAttribute("aria-hidden","true"),A.addEventListener("click",()=>d()),o=m(),a.append(A,o),w.append(a),L(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>a?.classList.add("is-open")),N()?.focus({preventScroll:!0});let C=u=>_(u),P=()=>L(),v=()=>d({restoreFocus:!1});document.addEventListener("keydown",C,!0),window.addEventListener("resize",P,{passive:!0}),window.addEventListener("scroll",P,{passive:!0,capture:!0}),window.addEventListener("popstate",v),l=[()=>document.removeEventListener("keydown",C,!0),()=>window.removeEventListener("resize",P),()=>window.removeEventListener("scroll",P,{capture:!0}),()=>window.removeEventListener("popstate",v)]}function d({restoreFocus:w=!0}={}){a&&(l.forEach(A=>A()),l=[],a.remove(),a=null,o=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),w&&e.isConnected&&e.focus({preventScroll:!0}))}function m(){let w=t?.()??null,A=document.createElement("div");A.className="pb-profile-menu__panel";let C=document.createElement("span");C.className="pb-profile-menu__pointer",C.setAttribute("aria-hidden","true");let P=document.createElement("div");P.className="pb-profile-menu__who";let v=document.createElement("strong");v.className="pb-profile-menu__name",v.id=`${i}_name`,v.textContent=String(w?.name??"").trim()||"Akun saya";let u=document.createElement("span");u.className="pb-profile-menu__email",u.textContent=String(w?.email??"").trim();let b=document.createElement("div");b.className="pb-profile-menu__who-text",b.append(v),u.textContent&&b.append(u),P.append(ca(w),b);let f=document.createElement("div");f.id=i,f.className="pb-profile-menu__items",f.setAttribute("role","menu"),f.setAttribute("aria-labelledby",v.id);let g=Zn({id:`${n}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{d({restoreFocus:!1}),Y("/profile")}}),h=document.createElement("div");h.className="pb-profile-menu__sep",h.setAttribute("role","separator");let x=Zn({id:`${n}_profile_menu_logout`,icon:"logout",label:s?"Memproses...":"Logout",danger:!0,onClick:()=>y(x)});return x.disabled=s,f.append(g,h,x),A.append(C,P,f),A}async function y(w){if(s)return;s=!0,w.disabled=!0,w.querySelector(".pb-profile-menu__label").textContent="Memproses...";let A=Xn(r?.());try{await wr.logout(),s=!1,d({restoreFocus:!1}),V("Logout berhasil.",{type:"success"}),Y(A)}catch(C){s=!1,w.isConnected&&(w.disabled=!1,w.querySelector(".pb-profile-menu__label").textContent="Logout"),V(C?.message||"Logout gagal.",{type:"error"})}}function _(w){if(!o)return;let A=S(),C=A.indexOf(document.activeElement);if(w.key==="Escape"){w.preventDefault(),w.stopPropagation(),d();return}if(w.key==="Tab"){w.preventDefault(),d();return}if(w.key==="ArrowDown"||w.key==="ArrowUp"){if(w.preventDefault(),A.length===0)return;let P=w.key==="ArrowDown"?1:-1,v=C<0?0:(C+P+A.length)%A.length;A[v].focus();return}(w.key==="Home"||w.key==="End")&&(w.preventDefault(),A[w.key==="Home"?0:A.length-1]?.focus())}function S(){return o?[...o.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function N(){return S()[0]??null}function L(){if(!o||!e.isConnected)return;let w=e.getBoundingClientRect(),A=window.innerWidth||document.documentElement.clientWidth||0,C=12,P=Math.min(ti,A-C*2),v=Math.max(C,A-C-P),u=ei(w.right+4-P,C,v),b=Math.max(C,w.bottom+10),f=w.left+w.width/2,g=ei(u+P-f-6,14,Math.max(14,P-26));o.style.setProperty("--pbpm-top",`${Math.round(b)}px`),o.style.setProperty("--pbpm-left",`${Math.round(u)}px`),o.style.setProperty("--pbpm-width",`${Math.round(P)}px`),o.style.setProperty("--pbpm-pointer-right",`${Math.round(g)}px`)}}function Zn({id:e,icon:t,label:r,danger:n=!1,onClick:i}){let a=document.createElement("button");a.type="button",a.id=e,a.className=`pb-profile-menu__item${n?" is-danger":""}`,a.setAttribute("role","menuitem");let o=document.createElement("span");o.className="pb-profile-menu__icon",o.append(M(t,{className:"block leading-none"}));let s=document.createElement("span");return s.className="pb-profile-menu__label",s.textContent=r,a.append(o,s),a.addEventListener("click",i),a}function ca(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",n=()=>{t.textContent=pa(e)};if(r){let i=document.createElement("img");i.src=r,i.alt="",i.addEventListener("error",n,{once:!0}),t.append(i)}else n();return t}function pa(e){let t=String(e?.name??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function ei(e,t,r){return Math.min(Math.max(e,t),r)}function da(){let e=document.getElementById(_t);return e||(e=document.createElement("div"),e.id=_t,document.body.append(e)),e}function ua(){if(document.getElementById(Qn))return;let e=document.createElement("style");e.id=Qn,e.textContent=`
    #${_t} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${_t}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${ti}px);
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
  `,document.head.append(e)}var li={elegant_gradient:"Elegant Gradient Hero",glassmorphism:"Glassmorphism Banner",minimal_product:"Minimal Product Highlight",full_image:"Full Image Banner"},tr=["shape_triangle","shape_circle","shape_slant","shape_arch","shape_wave"],ni=!1;function mc({sliders:e=[],fallback:t=null,idPrefix:r="sld",context:n="public",onNavigate:i=null,resolveCtaUrl:a=null,imageWidth:o=null}={}){let s=Sa(e).map(I=>o&&I.image_url?{...I,image_url:gn(nr(I.image_url),o)}:I);if(!s.length)return typeof t=="function"?t():t;di();let l=s[0],c=er(l),p=["public","buyer"].includes(n)&&s.length>1,d=`${r}_slider_banner`,m=document.createElement("section");m.id=d,m.className=["pb-slider-banner",p?"pb-slider-side-peek":"",p?"pb-slider-layout-pending":"",`pb-slider-${c}`,`pb-slider-anim-${ai(l)}`,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].join(" "),m.dataset.ds=`${n}.slider.banner`,m.dataset.template=c;let y=document.createElement("section");y.className="pb-slider-track";let S=(p?[s[s.length-1],...s,s[0]]:s).map((I,E)=>{let R=document.createElement("section");return R.className="pb-slider-item",R.dataset.sliderItemIndex=String(p?oi(E-1,s.length):E),R.append(ha(I,{idPrefix:r,onNavigate:i,resolveCtaUrl:a,count:s.length})),R});y.append(...S);let N=wa(s.length,0),L=0,w=p?1:0,A=null,C=null,P=()=>{window.clearTimeout(C),C=window.setTimeout(()=>v(0,!1),80)},v=(I=0,E=!0)=>{let R=S[w];if(!R)return;let U=p?(m.clientWidth-R.offsetWidth)/2:0;y.style.transition=E?"":"none",y.style.transform=`translate3d(${I+U-R.offsetLeft}px,0,0)`},u=(I,E="initial",R=!0,U=null)=>{L=oi(I,s.length),w=U??(p?L+1:L);let me=s[L],Ct=er(me),Ge=E==="prev"?"pb-slider-direction-prev":E==="next"?"pb-slider-direction-next":E==="initial"?"pb-slider-initial-static":"";m.dataset.template=Ct,m.className=["pb-slider-banner",p?"pb-slider-side-peek":"",p&&m.classList.contains("pb-slider-layout-pending")?"pb-slider-layout-pending":"",`pb-slider-${Ct}`,`pb-slider-anim-${ai(me)}`,Ge,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].filter(Boolean).join(" "),S.forEach((j,fe)=>{let pr=fe===w,ki=p&&fe===w-1,Si=p&&fe===w+1;j.classList.toggle("pb-slider-item-active",pr),j.classList.toggle("pb-slider-item-before-active",ki),j.classList.toggle("pb-slider-item-after-active",Si),j.setAttribute("aria-hidden",pr?"false":"true")}),v(0,R),ka(N,L)},b=()=>{if(p){if(w===0){u(s.length-1,"initial",!1,s.length);return}w===s.length+1&&u(0,"initial",!1,1)}},f=()=>{let I=p?w+1:L+1;u(L+1,"next",!0,I)},g=()=>{let I=p?w-1:L-1;u(L-1,"prev",!0,I)},h=()=>{f(),k()},x=()=>{g(),k()},k=()=>{D(),!(s.length<=1)&&(A=window.setTimeout(()=>{f(),k()},5200))},D=()=>{A&&(window.clearTimeout(A),A=null)};N.addEventListener("click",I=>{let E=I.target?.closest?.("[data-slider-index]");if(!E)return;let R=Number(E.dataset.sliderIndex);u(R,R<L?"prev":"next",!0,p?R+1:R),k()}),_a(m,y,{enabled:s.length>1,slideCount:s.length,getActiveIndex:()=>L,onDrag:I=>v(I,!1),onSnapBack:()=>v(0,!0),onNext:h,onPrevious:x});let B=p&&typeof ResizeObserver=="function"?new ResizeObserver(P):null;return B?.observe(m),m.dispose=()=>{D(),window.clearTimeout(C),window.removeEventListener("resize",P),B?.disconnect()},m.addEventListener("pb-slider:pause",D),m.addEventListener("pb-slider:resume",k),window.addEventListener("resize",P),y.addEventListener("transitionend",I=>{I.target!==y||I.propertyName!=="transform"||b()}),m.append(y,N),u(0,"initial",!1),p&&requestAnimationFrame(()=>{requestAnimationFrame(()=>{v(0,!1),m.classList.remove("pb-slider-layout-pending")})}),k(),m}function fc(){return Object.entries(li).map(([e,t])=>({value:e,label:t}))}function bc(){return[{value:"landing_hero",label:"Landing Hero"},{value:"buyer_home",label:"Buyer Home"},{value:"public_home",label:"Public Home"}]}function hc(){return[{value:"fade",label:"Fade"},{value:"slide",label:"Slide"},{value:"zoom",label:"Zoom"},{value:"rise",label:"Rise"},{value:"none",label:"None"}]}function ma(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let a=document.createElement("section");a.className="pb-slider-inner pb-slider-gradient-inner";let o=document.createElement("section");o.className="pb-slider-copy",o.append(rr("Promo utama","sparkles"),ae("h1","pb-slider-title",e.title||"Promo pilihan"),ae("p","pb-slider-description",e.description||e.body_text||"Konten promo terbaru tersedia untuk katalog pilihan."),St(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}));let s=kt(e,"pb-slider-image-panel");return a.append(o,s),a}function fa(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let a=document.createElement("section");a.className="pb-slider-inner pb-slider-glass-inner";let o=kt(e,"pb-slider-image-panel pb-slider-floating-media"),s=document.createElement("section");return s.className="pb-slider-glass-card",s.append(rr("Buyer banner","crown"),ae("h1","pb-slider-title",e.title||"Rekomendasi premium"),ae("p","pb-slider-description",e.description||e.body_text||"Banner personal untuk highlight terbaru."),St(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),a.append(o,s),a}function ba(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let a=document.createElement("section");return a.className="pb-slider-inner pb-slider-minimal-inner",a.append(kt(e,"pb-slider-image-panel pb-slider-product-media"),xa(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),a}function ha(e,t){let r=er(e);return tr.includes(r)?ya(e,t,r):r==="full_image"?ga(e):r==="glassmorphism"?fa(e,t):r==="minimal_product"?ba(e,t):ma(e,t)}function ga(e){let t=document.createElement("section");return t.className="pb-slider-inner pb-slider-full-image-inner",t.append(kt(e,"pb-slider-full-image-panel")),t}function ci(e,t,r,n){let i=document.createElement(e);i.className=`pb-shape-inner pb-${t.replace("_","-")}`;let a=l=>{let c=document.createElement("span");return c.className=`pb-shape-layer is-${l}`,c.setAttribute("aria-hidden","true"),c},o=document.createElement("span");o.className="pb-shape-photo";let s=nr(r);if(s){let l=document.createElement("img");l.src=s,l.alt=n,l.loading="eager",l.decoding="async",l.className="pb-shape-img",o.append(l)}else o.append(M("car",{className:"pb-shape-placeholder"}));return i.append(a("a"),a("b"),a("c"),o,a("d")),i}function ya(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n},i){let a=ci("section",i,e.image_url,e.image_alt||e.title||"Gambar slider");a.classList.add("pb-slider-inner");let o=document.createElement("section");o.className="pb-shape-copy",o.append(ae("h2","pb-shape-title",e.title||"Promo pilihan"));let s=String(e.description||e.body_text||"").trim();s&&o.append(ae("p","pb-shape-text",s));let l=St(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n});return l.classList.add("pb-shape-cta"),o.append(l),a.append(o),a}function gc(e,t=""){di();let r=tr.includes(e)?e:"full_image",n=ci("span",r==="full_image"?"shape_full":r,t,"");if(n.classList.add("pb-shape-art"),n.setAttribute("aria-hidden","true"),r!=="full_image"){let i=document.createElement("span");i.className="pb-shape-copy";for(let a of["is-1","is-2","is-pill"]){let o=document.createElement("span");o.className=`pb-shape-line ${a}`,i.append(o)}n.append(i)}return n}function xa(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=document.createElement("section");return i.className="pb-slider-copy pb-slider-product-copy",i.append(rr("Featured collection","tag"),ae("h1","pb-slider-title",e.title||"Pilihan unggulan"),ae("p","pb-slider-description",e.description||e.body_text||"Highlight produk terbaru dengan tampilan bersih."),St(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),i}function kt(e,t){let r=document.createElement("section");r.className=t;let n=nr(e.image_url);if(n){let i=document.createElement("img");i.src=n,i.alt=e.image_alt||e.title||"Slider image",i.loading="eager",i.className="pb-slider-image",r.append(i)}else r.append(M("car",{className:"pb-slider-placeholder-icon"}));return r}function St(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=e.cta_text||"Lihat Detail",a=typeof n=="function"?String(n(e.cta_url||"",e)||"").trim():String(e.cta_url||"").trim(),o=Ze({label:i,variant:"primary",onClick:()=>{if(a){if(a.startsWith("#/")){let s=a.slice(1);r?r(s):Y(s);return}if(a.startsWith("/")){r?r(a):Y(a);return}if(be()){he();return}window.location.href=a}},designHook:"shared.button.primary"});return o.id=`${t}_slider_cta_button`,o.classList.add("pb-slider-cta"),o.append(M("arrowRight",{className:"block h-4 w-4 leading-none"})),o}function rr(e,t){let r=document.createElement("span");return r.className="pb-slider-pill",r.append(M(t,{className:"block h-3.5 w-3.5 leading-none"}),document.createTextNode(e)),r}function wa(e,t=0){let r=document.createElement("section");return r.className="pb-slider-dots",Array.from({length:Math.max(1,Math.min(Number(e||1),5))}).forEach((n,i)=>{let a=document.createElement("button");a.type="button",a.className=i===t?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",a.dataset.sliderIndex=String(i),a.setAttribute("aria-label",`Tampilkan slider ${i+1}`),a.setAttribute("aria-current",i===t?"true":"false"),r.append(a)}),r}function _a(e,t,{enabled:r,slideCount:n,getActiveIndex:i,onDrag:a,onSnapBack:o,onNext:s,onPrevious:l}){if(!r)return;let c=0,p=0,d=0,m=!1,y=!1,_=null,S=48,N=64;e.classList.add("pb-slider-swipeable");let L=v=>v?.closest?.("button,a,input,select,textarea"),w=(v,u,b)=>{L(b)||(m=!0,y=!1,c=v,p=u,d=v,e.dispatchEvent(new CustomEvent("pb-slider:pause")))},A=(v,u)=>{if(!m)return!1;let b=v-c,f=u-p;return d=v,!y&&Math.abs(f)>N&&Math.abs(f)>Math.abs(b)?(m=!1,o(),e.dispatchEvent(new CustomEvent("pb-slider:resume")),!1):Math.abs(b)<8?!1:(y=!0,t.classList.add("pb-slider-track-dragging"),a(va(b,i(),n)),!0)},C=v=>{if(!m)return;m=!1,t.classList.remove("pb-slider-track-dragging");let u=d-c,b=v-p;if(Math.abs(u)<S||Math.abs(b)>N){o(),e.dispatchEvent(new CustomEvent("pb-slider:resume"));return}if(u<0){s();return}l()},P=()=>{m=!1,y=!1,t.classList.remove("pb-slider-track-dragging"),o(),e.dispatchEvent(new CustomEvent("pb-slider:resume"))};e.addEventListener("pointerdown",v=>{v.pointerType==="mouse"&&v.button!==0||(w(v.clientX,v.clientY,v.target),m&&e.setPointerCapture&&e.setPointerCapture(v.pointerId))}),e.addEventListener("pointermove",v=>{A(v.clientX,v.clientY)&&v.preventDefault()}),e.addEventListener("pointerup",v=>{C(v.clientY),e.hasPointerCapture?.(v.pointerId)&&e.releasePointerCapture(v.pointerId)}),e.addEventListener("pointercancel",v=>{P(),e.hasPointerCapture?.(v.pointerId)&&e.releasePointerCapture(v.pointerId)}),e.addEventListener("touchstart",v=>{if(_!==null||!v.changedTouches.length)return;let u=v.changedTouches[0];_=u.identifier,w(u.clientX,u.clientY,v.target)},{passive:!0}),e.addEventListener("touchmove",v=>{if(_===null)return;let u=ii(v.changedTouches,_);u&&A(u.clientX,u.clientY)&&v.preventDefault()},{passive:!1}),e.addEventListener("touchend",v=>{if(_===null)return;let u=ii(v.changedTouches,_);u&&(_=null,C(u.clientY))},{passive:!0}),e.addEventListener("touchcancel",()=>{_=null,P()},{passive:!0})}function ii(e,t){return Array.from(e).find(r=>r.identifier===t)??null}function va(e,t,r){let n=t<=0,i=t>=r-1;return n&&e>0||i&&e<0?e*.32:e}function ka(e,t){e.querySelectorAll("[data-slider-index]").forEach(r=>{let n=Number(r.dataset.sliderIndex)===Number(t);r.className=n?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",r.setAttribute("aria-current",n?"true":"false")})}function Sa(e){return(Array.isArray(e)?e:[]).filter(Boolean).filter(t=>t.is_active!==!1).sort((t,r)=>Number(t.sort_order??0)-Number(r.sort_order??0)).slice(0,5)}function oi(e,t){return t<=0?0:(Number(e)%t+t)%t}function er(e){return tr.includes(e?.template_key)||Object.prototype.hasOwnProperty.call(li,e?.template_key)?e.template_key:"elegant_gradient"}function ai(e){let t=String(e?.animation_key||"fade");return["fade","slide","zoom","rise","none"].includes(t)?t:"fade"}function nr(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function ae(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}var Ea="pb-slider-phone-scope",pi="pb-slider-compact",Aa=".pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner:not(.pb-slider-full-image-inner){grid-template-columns:minmax(0,1fr) 38%;grid-template-rows:minmax(0,1fr);align-items:stretch;align-content:stretch;gap:10px;padding:12px 12px 12px 14px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner.pb-slider-glass-inner{grid-template-columns:38% minmax(0,1fr);padding:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-image-panel{order:2;width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-image-panel{order:1}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-copy,.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-card{order:1;align-content:center;gap:5px;max-width:100%;min-height:0}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-glass-card{order:2;padding:8px 10px;border-radius:12px;box-shadow:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-pill{display:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-title{font-size:15px;line-height:1.12;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-description{font-size:10px;line-height:1.3;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 10px!important;font-size:10px!important}",si=".pb-slider-banner{aspect-ratio:16/6.4;border-radius:16px}.pb-slider-side-peek{border-radius:0}.pb-slider-item{flex-basis:78%;border-radius:12px}.pb-slider-item-before-active{border-radius:0 12px 12px 0}.pb-slider-item-after-active{border-radius:12px 0 0 12px}.pb-slider-item-active{border-radius:12px}.pb-slider-track{gap:10px}.pb-slider-context-buyer:not(.pb-slider-side-peek){aspect-ratio:auto;min-height:250px}.pb-slider-inner{grid-template-columns:minmax(0,58%) minmax(86px,42%);gap:9px;padding:12px}#pubcat_slider_banner .pb-slider-inner,#byr_slider_banner .pb-slider-inner{padding-top:9px;padding-bottom:9px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr);align-content:start;gap:7px;padding:11px 12px 28px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-inner,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-minimal-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr)}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-image-panel,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-media{order:1;min-height:0;aspect-ratio:16/7;width:100%;height:auto}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-copy,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-card,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-copy{order:2}.pb-slider-full-image-inner{padding:0}.pb-slider-glass-inner{grid-template-columns:minmax(86px,42%) minmax(0,58%)}.pb-slider-copy,.pb-slider-glass-card{gap:6px}.pb-slider-context-buyer .pb-slider-copy,.pb-slider-context-buyer .pb-slider-glass-card{gap:4px;max-width:100%}.pb-slider-title{font-size:13.3px;line-height:1.08}.pb-slider-context-buyer .pb-slider-title{font-size:11.6px;line-height:1.08;-webkit-line-clamp:2}.pb-slider-description{font-size:8.3px;line-height:1.32}.pb-slider-context-buyer .pb-slider-description{font-size:8px;line-height:1.25;-webkit-line-clamp:1}.pb-slider-pill{padding:4px 7px;font-size:8px}.pb-slider-context-buyer .pb-slider-pill{padding:3px 6px;font-size:8px}.pb-slider-glass-card{border-radius:14px;padding:10px}.pb-slider-context-buyer .pb-slider-glass-card{padding:8px}.pb-slider-image-panel{border-radius:14px}.pb-slider-full-image-panel{border-radius:inherit}.pb-slider-cta{min-height:30px!important;padding:5px 9px!important;font-size:8.3px!important}.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 8px!important;font-size:8px!important}.pb-slider-dots{bottom:8px}.pb-slider-dot{width:6px;height:6px}.pb-slider-dot-active{width:16px}",Zt=(e=0)=>{let t=n=>n-e,r=`M${t(38)} 0C${t(20)} 20 ${t(52)} 40 ${t(32)} 62C${t(18)} 78 ${t(24)} 90 ${t(36)} 100H100V0Z`;return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${r}'/></svg>`)}")`},vt=e=>`-webkit-mask-image:${e};mask-image:${e};-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat`,Ca=[".pb-shape-inner{--sh-tone:var(--pb-slider-tone,#2d6d70);--sh-ink:color-mix(in srgb,var(--sh-tone) 62%,#000000);--sh-deep:color-mix(in srgb,var(--sh-tone) 38%,#000000);--sh-soft:color-mix(in srgb,var(--sh-tone) 15%,#ffffff);--sh-paper:color-mix(in srgb,var(--sh-tone) 5%,#ffffff);--sh-gold:#f2c66d;--sh-cta-bg:#ffffff;--sh-cta-fg:var(--sh-ink);position:absolute;inset:0;display:block;overflow:hidden;container-type:size;isolation:isolate;color:#ffffff}",".pb-slider-banner .pb-slider-inner.pb-shape-inner{display:block;padding:0!important}",".pb-shape-inner>*{position:absolute;display:block}",".pb-shape-layer{pointer-events:none}",".pb-shape-photo{z-index:2;overflow:hidden;background:var(--sh-soft)}",".pb-shape-img{display:block;width:100%;height:100%;object-fit:cover}",".pb-shape-placeholder{position:absolute;inset:0;display:grid;place-items:center;font-size:24cqh;color:var(--sh-ink);opacity:.35}",".pb-shape-copy{z-index:5;top:0;bottom:0;left:5.4cqw;width:47cqw;display:grid;align-content:center;justify-items:start;gap:2.6cqh;min-width:0}",".pb-shape-title{margin:0;font-size:clamp(12px,10.6cqh,26px);line-height:1.14;font-weight:850;letter-spacing:-.005em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",".pb-shape-text{margin:0;font-size:clamp(9px,6.8cqh,15px);line-height:1.38;font-weight:600;opacity:.9;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",".pb-slider-banner .pb-shape-inner .pb-slider-cta.pb-shape-cta{margin-top:1.8cqh;min-height:clamp(22px,18cqh,38px)!important;padding:0 clamp(9px,7.6cqh,16px)!important;gap:clamp(4px,3.4cqh,7px)!important;border:0!important;border-radius:999px!important;background:var(--sh-cta-bg)!important;color:var(--sh-cta-fg)!important;font-size:clamp(9px,6.9cqh,14px)!important;font-weight:800!important;box-shadow:0 4px 14px rgba(0,0,0,.16)}",".pb-slider-banner .pb-shape-inner .pb-shape-cta>i,.pb-slider-banner .pb-shape-inner .pb-shape-cta>svg{width:1.05em!important;height:1.05em!important;font-size:1em}",".pb-shape-line{position:static!important;display:block;height:8cqh;border-radius:999px;background:currentColor}",".pb-shape-line.is-1{width:78%}",".pb-shape-line.is-2{width:54%;opacity:.55}",".pb-shape-line.is-pill{width:40%;height:14cqh;margin-top:2.5cqh;background:var(--sh-cta-bg);opacity:1}",".pb-shape-art .pb-shape-copy{gap:6cqh}",".pb-shape-full{background:var(--sh-ink)}.pb-shape-full .pb-shape-photo{inset:0}",".pb-shape-triangle{background:radial-gradient(130% 160% at 0% 0%,var(--sh-tone) 0%,var(--sh-ink) 52%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}",".pb-shape-triangle .is-a{inset:0;z-index:1;background:rgba(255,255,255,.12);clip-path:polygon(88% 0,100% 0,100% 100%,27% 100%)}",".pb-shape-triangle .is-b{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(95.4% 0,100% 0,100% 100%,34.4% 100%)}",`.pb-shape-triangle .is-c{left:0;top:0;width:36cqw;height:64cqh;z-index:1;background-image:radial-gradient(rgba(255,255,255,.2) 1px,transparent 1.6px);background-size:9px 9px;${vt("linear-gradient(140deg,#000 0%,transparent 72%)")}}`,".pb-shape-triangle .pb-shape-photo{inset:0 0 0 39%;clip-path:polygon(100% 0,100% 100%,0 100%)}",".pb-shape-triangle .is-d{display:none}",".pb-shape-circle{background:radial-gradient(90% 140% at 0% 0%,#ffffff 0%,var(--sh-paper) 55%,var(--sh-soft) 160%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}",".pb-shape-circle .is-a{z-index:1;width:156cqh;height:156cqh;right:-40cqh;top:-28cqh;border-radius:50%;background:var(--sh-soft)}",".pb-shape-circle .is-b{z-index:1;width:98cqh;height:98cqh;top:1cqh;right:calc(6cqw - 8cqh);border-radius:50%;border:1.5px dashed color-mix(in srgb,var(--sh-tone) 50%,transparent)}",".pb-shape-circle .pb-shape-photo{width:82cqh;height:82cqh;top:9cqh;right:6cqw;border-radius:50%;box-shadow:0 0 0 2.5px #ffffff,0 10px 26px color-mix(in srgb,var(--sh-ink) 30%,transparent)}",".pb-shape-circle .is-c{z-index:3;width:13cqh;height:13cqh;top:9cqh;right:calc(6cqw + 70cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 0 0 2.5px #ffffff}",".pb-shape-circle .is-d{z-index:3;width:7cqh;height:7cqh;bottom:11cqh;right:calc(6cqw - 1cqh);border-radius:50%;background:var(--sh-tone)}",".pb-shape-circle .pb-shape-text{color:#4b5563;opacity:1}",".pb-shape-slant{background:linear-gradient(110deg,var(--sh-deep) 0%,var(--sh-ink) 50%,var(--sh-tone) 100%)}",".pb-shape-slant .is-a{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(63.4% 0,65% 0,53% 100%,51.4% 100%)}",".pb-shape-slant .is-b{inset:0;z-index:1;background:rgba(255,255,255,.4);clip-path:polygon(59.6% 0,60.4% 0,48.4% 100%,47.6% 100%)}",".pb-shape-slant .is-c{z-index:1;width:90cqh;height:90cqh;left:-26cqh;top:-38cqh;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 68%)}",".pb-shape-slant .pb-shape-photo{inset:0 0 0 56%;clip-path:polygon(27.3% 0,100% 0,100% 100%,0 100%)}",".pb-shape-slant .is-d{display:none}",".pb-shape-slant .pb-shape-copy{width:44cqw}",".pb-shape-arch{background:linear-gradient(135deg,#fffdf9 0%,color-mix(in srgb,var(--sh-tone) 7%,#fbf5ec) 100%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}",".pb-shape-arch .is-a{z-index:1;width:62cqw;height:30cqh;right:-8cqw;bottom:-15cqh;border-radius:50%;background:var(--sh-soft)}",".pb-shape-arch .is-b{z-index:1;width:62cqh;height:76cqh;bottom:0;right:calc(9cqw + 52cqh);border-radius:999px 999px 0 0;background:var(--sh-soft)}",".pb-shape-arch .pb-shape-photo{width:70cqh;height:90cqh;bottom:0;right:9cqw;border-radius:999px 999px 0 0;box-shadow:0 0 0 2.5px #ffffff}",".pb-shape-arch .is-c{z-index:3;width:20cqh;height:20cqh;top:7cqh;right:calc(9cqw - 5cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 6px 16px rgba(242,198,109,.45)}",".pb-shape-arch .is-d{z-index:1;width:82cqh;height:96cqh;bottom:0;right:calc(9cqw - 6cqh);border:1.5px solid color-mix(in srgb,var(--sh-tone) 42%,transparent);border-bottom:0;border-radius:999px 999px 0 0}",".pb-shape-arch .pb-shape-text{color:#4b5563;opacity:1}",".pb-shape-wave{background:linear-gradient(125deg,var(--sh-ink) 0%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}",`.pb-shape-wave .is-a{inset:0 0 0 40%;z-index:1;background:rgba(255,255,255,.12);${vt(Zt(15))}}`,`.pb-shape-wave .is-b{inset:0 0 0 40%;z-index:1;background:var(--sh-gold);${vt(Zt(6))}}`,".pb-shape-wave .is-c{z-index:1;width:64cqh;height:64cqh;left:-18cqh;bottom:-30cqh;border-radius:50%;border:1.5px solid rgba(255,255,255,.14)}",`.pb-shape-wave .pb-shape-photo{inset:0 0 0 40%;${vt(Zt(0))}}`,".pb-shape-wave .is-d{display:none}",".pb-shape-triangle .pb-shape-title,.pb-shape-slant .pb-shape-title,.pb-shape-wave .pb-shape-title{text-shadow:0 1px 2px rgba(0,0,0,.22)}",".pb-slider-anim-fade .pb-shape-copy{animation:pbSliderFade .45s ease both}",".pb-slider-anim-slide .pb-shape-copy{animation:pbSliderSlide .48s ease both}",".pb-slider-anim-rise .pb-shape-copy{animation:pbSliderRise .48s ease both}",".pb-slider-anim-zoom .pb-shape-img{animation:pbShapeZoom .7s ease both}",".pb-slider-initial-static .pb-shape-copy,.pb-slider-initial-static .pb-shape-img{animation:none!important}","@keyframes pbShapeZoom{from{transform:scale(1.1)}to{transform:scale(1)}}"].join("");function di(){if(ni||typeof document>"u")return;ni=!0;let e=document.createElement("style");e.id="pb-slider-banner-styles",e.textContent=`
    .pb-slider-banner{position:relative;overflow:hidden;aspect-ratio:16/5;border-radius:24px;box-shadow:0 22px 58px rgba(15,23,42,.11)}
    .pb-slider-side-peek{border-radius:0;box-shadow:none}
    .pb-slider-layout-pending{visibility:hidden}
    .pb-slider-swipeable{touch-action:pan-y;cursor:grab}
    .pb-slider-swipeable:active{cursor:grabbing}
    .pb-slider-track{position:absolute;inset:0;display:flex;gap:16px;overflow:visible;will-change:transform;transition:transform .46s cubic-bezier(.2,.8,.2,1)}
    .pb-slider-track-dragging{transition:none}
    .pb-slider-item{position:relative;flex:0 0 78%;height:100%;overflow:hidden;border-radius:14px;transform:scale(1);opacity:1;transition:opacity .24s ease,transform .24s ease}
    .pb-slider-item-before-active{border-radius:0 14px 14px 0}
    .pb-slider-item-after-active{border-radius:14px 0 0 14px}
    .pb-slider-item-active{border-radius:14px;box-shadow:0 22px 58px rgba(15,23,42,.11);transform:scale(1);opacity:1}
    .pb-slider-inner{position:absolute;inset:0;padding:24px;display:grid;grid-template-columns:minmax(0,58%) minmax(112px,42%);align-items:center;gap:18px;isolation:isolate}
    #pubcat_slider_banner .pb-slider-inner{padding-top:18px;padding-bottom:18px}
    .pb-slider-gradient-inner{background:linear-gradient(135deg,#eab676 0%,#c53030 48%,#111827 100%);color:#fff}
    .pb-slider-glass-inner{grid-template-columns:minmax(112px,42%) minmax(0,58%);background:linear-gradient(135deg,#f8fafc 0%,#f5ece1 54%,#e0eff7 100%);color:#111827}
    .pb-slider-minimal-inner{background:#fff;color:#111827;border:1px solid rgba(226,232,240,.9)}
    .pb-slider-full-image-inner{display:block;padding:0;background:#111827}
    .pb-slider-copy{position:relative;z-index:2;display:grid;align-content:center;justify-items:start;gap:10px;min-width:0;max-width:560px}
    .pb-slider-title{font-size:24.9px;line-height:1.08;font-weight:900;letter-spacing:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .pb-slider-description{max-width:32rem;font-size:11.6px;line-height:1.5;font-weight:650;color:currentColor;opacity:.82;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .pb-slider-pill{display:inline-flex;align-items:center;gap:7px;max-width:100%;border-radius:999px;background:rgba(255,255,255,.16);padding:7px 11px;font-size:9.1px;font-weight:900;text-transform:uppercase;letter-spacing:0;color:currentColor;white-space:nowrap}
    .pb-slider-image-panel{position:relative;z-index:1;display:grid;place-items:center;height:100%;min-height:0;border-radius:24px;background:rgba(255,255,255,.15);overflow:hidden}
    .pb-slider-image{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 24px 28px rgba(15,23,42,.22))}
    .pb-slider-full-image-panel{position:absolute;inset:0;display:block;border-radius:inherit;background:#111827;overflow:hidden}
    .pb-slider-full-image-panel .pb-slider-image{width:100%;height:100%;object-fit:cover;filter:none}
    .pb-slider-full-image-panel .pb-slider-placeholder-icon{position:absolute;inset:0;display:grid;place-items:center;color:#fff}
    .pb-slider-placeholder-icon{font-size:59.8px;opacity:.24}
    .pb-slider-glass-card{position:relative;z-index:2;display:grid;align-content:center;justify-items:start;gap:10px;min-width:0;border:1px solid rgba(255,255,255,.72);background:rgba(255,255,255,.58);border-radius:22px;padding:18px;box-shadow:0 18px 48px rgba(15,23,42,.10);backdrop-filter:blur(18px)}
    .pb-slider-product-copy{padding:0}
    .pb-slider-product-media{order:2}
    .pb-slider-product-copy{order:1}
    .pb-slider-cta{box-shadow:0 0 0 rgba(30,129,176,0);transition:transform .18s ease,box-shadow .18s ease,filter .18s ease}
    .pb-slider-cta:hover{transform:translateY(-1px);box-shadow:0 14px 34px rgba(30,129,176,.28);filter:brightness(1.02)}
    .pb-slider-dots{position:absolute;left:0;right:0;bottom:18px;z-index:3;display:flex;justify-content:center;gap:8px}
    .pb-slider-dot{width:9px;height:9px;border:0;border-radius:999px;background:rgba(255,255,255,.56);padding:0;cursor:pointer;transition:width .22s ease,background .22s ease,transform .22s ease}
    .pb-slider-dot:hover{transform:translateY(-1px);background:rgba(255,255,255,.78)}
    .pb-slider-dot-active{width:24px;background:#1e81b0}
    .pb-slider-minimal-inner .pb-slider-dot{background:#cbd5e1}.pb-slider-minimal-inner .pb-slider-dot-active{background:#1e81b0}
    .pb-slider-anim-fade .pb-slider-copy,.pb-slider-anim-fade .pb-slider-glass-card{animation:pbSliderFade .45s ease both}
    .pb-slider-anim-slide .pb-slider-copy,.pb-slider-anim-slide .pb-slider-glass-card{animation:pbSliderSlide .48s ease both}
    .pb-slider-anim-zoom .pb-slider-image{animation:pbSliderZoom .62s ease both}
    .pb-slider-anim-rise .pb-slider-copy,.pb-slider-anim-rise .pb-slider-glass-card{animation:pbSliderRise .48s ease both}
    .pb-slider-initial-static .pb-slider-copy,.pb-slider-initial-static .pb-slider-glass-card,.pb-slider-initial-static .pb-slider-image{animation:none!important}
    .pb-slider-floating-media{animation:pbSliderFloat 4.8s ease-in-out infinite}
    .pb-slider-direction-next .pb-slider-item-active .pb-slider-inner{animation:pbSliderCarouselNext .58s cubic-bezier(.2,.8,.2,1) both}
    .pb-slider-direction-prev .pb-slider-item-active .pb-slider-inner{animation:pbSliderCarouselPrev .58s cubic-bezier(.2,.8,.2,1) both}
    @keyframes pbSliderFade{from{opacity:0}to{opacity:1}}
    @keyframes pbSliderSlide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
    @keyframes pbSliderZoom{from{opacity:.82;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
    @keyframes pbSliderRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pbSliderFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes pbSliderCarouselNext{0%{opacity:0;transform:translateX(24px) scale(.985);filter:blur(4px)}100%{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}
    @keyframes pbSliderCarouselPrev{0%{opacity:0;transform:translateX(-24px) scale(.985);filter:blur(4px)}100%{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}
    ${vr("(max-width:640px)",si)}
    ${q("(min-width:641px) and (max-width:1023px)",".pb-slider-banner{aspect-ratio:16/7.2}.pb-slider-item{flex-basis:78%;border-radius:14px}.pb-slider-item-before-active{border-radius:0 14px 14px 0}.pb-slider-item-after-active{border-radius:14px 0 0 14px}.pb-slider-item-active{border-radius:14px}.pb-slider-track{gap:14px}.pb-slider-inner{padding:20px;gap:14px}#pubcat_slider_banner .pb-slider-inner{padding-top:15px;padding-bottom:15px}.pb-slider-title{font-size:19.9px}.pb-slider-description{font-size:10.8px}.pb-slider-glass-card{padding:15px}")}
    ${kr(si,`:where(.${Ea})`)}
    ${Aa}
    ${Ca}
    @media (prefers-reduced-motion:reduce){.pb-slider-banner *{animation:none!important;transition:none!important}}
  `,document.head.append(e)}var ui="pb-buyer-mobile-home-style",Ne=2,gi="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function $c({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:i=0,favoritesExpanded:a=!1,latest:o=[],latestLoading:s=!1,favoritesLoading:l=!1,favoritesFailed:c=!1,latestFailed:p=!1,search:d="",transactionRecap:m=null,visits:y=[],actions:_={}}={}){J();let S=document.createElement("section");S.id="byrm_page",S.className="byrm",S.dataset.ds="buyer.dashboard.mobile";let N=document.createElement("section");if(N.className="byrm-top",N.append(xi({search:d,actions:_,withFilter:!1})),r){let C=document.createElement("section");C.className=`byrm-slider ${pi}`;let P=X(t?.headerColor);P&&C.style.setProperty("--pb-slider-tone",P),C.append(r),N.append(C)}let L=document.createElement("section");L.className="byrm-body";let w=Sn({visits:y,showroom:t});w&&L.append(w),L.append(Ia({cars:n,total:i,expanded:a,searching:!!d,loading:l,failed:c,actions:_}),Ra({cars:o,loading:s,searching:!!d,failed:p,actions:_})),m&&L.append(an({...m,onOpenHistory:_.navigate?()=>_.navigate("/buyer/portfolio"):null,onOpenCatalog:_.openCatalog??null}));let A=Na(t);return A&&L.append(A),S.append(yi({user:e,showroom:t,actions:_}),N,L),S}function Na(e){return!e||e===Pe||!e.id?null:en({id:"byrm_showroom_info",title:"Info Showroom",showroom:{name:e.name,address:e.address,city_name:e.cityName,header_color:e.headerColor,header_logo_url:e.logoUrl,icon_url:e.iconUrl},phone:e.phone??"",socials:e.socials??null})}var Pe=Object.freeze({});function Ve(e,t){return t?e&&e!==Pe&&e.id===t.id?e:t:e??Pe}function ir(e){return J(),yi(e)}function Ic(e){return J(),xi(e)}function Rc(e){return J(),ar(e)}function Tc(e,t,r){return J(),sr(e,t,r)}function Mc(e=Ne){return J(),or(e)}function or(e){let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function Dc(e){return J(),Le(e)}function zc({id:e="",title:t="",subtitle:r=""}={}){J();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,n.append(i),r){let a=document.createElement("p");a.className="byrm-title__note",a.textContent=r,n.append(a)}return n}function Bc({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){J();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let a=document.createElement("section");if(a.className="byrm-filters__scroll",e.forEach(o=>a.append(La(o))),t&&a.append(t),i.append(a),n){let o=document.createElement("button");o.id="byrm_filter_button",o.type="button",o.className="byrm-filters__open",o.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let s=document.createElement("span");if(s.className="byrm-filters__open-icon",s.append(M("filter")),r){let c=document.createElement("span");c.className="byrm-search__badge",c.textContent=String(r),s.append(c)}let l=document.createElement("span");l.textContent="Filter",o.append(s,l),o.addEventListener("click",()=>n()),i.append(o)}return i}function La({id:e,label:t,value:r="",options:n=[],onChange:i}){let a=document.createElement("label");a.className=r?"byrm-select byrm-select--active":"byrm-select";let o=document.createElement("select");o.id=e,o.className="byrm-select__input",o.setAttribute("aria-label",t);let s=document.createElement("option");s.value="",s.textContent=t,o.append(s);let l=n.map(([d])=>String(d));(r&&!l.includes(String(r))?[[r,String(r)],...n]:n).forEach(([d,m])=>{let y=document.createElement("option");y.value=String(d),y.textContent=m,o.append(y)}),o.value=String(r??""),o.addEventListener("change",()=>i?.(o.value));let p=document.createElement("span");return p.className="byrm-select__caret",p.setAttribute("aria-hidden","true"),p.append(M("chevron-down")),a.append(o,p),a}function Oc({transaction:e={},status:t=null,onOpen:r=null}={}){J();let n={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let a=document.createElement("span");a.className="byrm-history__media";let o=document.createElement("img");o.src=He(wi(n),320)||At(),o.alt=ue(n),o.loading="lazy",o.addEventListener("error",()=>{o.src=At()},{once:!0}),a.append(o);let s=document.createElement("span");s.className="byrm-history__body";let l=document.createElement("span");l.className="byrm-history__code",l.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let c=document.createElement("span");c.className="byrm-history__title",c.textContent=ue(n);let p=document.createElement("span");p.className="byrm-card__meta";let d=/^\d{4}/.exec(String(n.registration_date??""))?.[0];d&&p.append(Et("settings",d));let m=Number(n.mileage_km??0);m>0&&p.append(Et("gauge",`${m.toLocaleString("id-ID")} KM`));let y=document.createElement("span");y.className="byrm-history__price",y.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let _=document.createElement("span");_.className="byrm-history__foot";let S=document.createElement("span");if(S.className="byrm-history__date",S.append(M("calendar"),document.createTextNode(Pa(e.created_at))),_.append(S),t?.label){let N=document.createElement("span");N.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,N.textContent=t.label,_.append(N)}return s.append(l,c,p,y,_),i.append(a,s),i}function Pa(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function yi({user:e,showroom:t,actions:r,nav:n=null,brandLabel:i=""}){let a=document.createElement("header");if(a.id="byr_profile_header",a.className="byrm-header",a.dataset.ds="buyer.dashboard.profile_header",t==null)return a.classList.add("byrm-header--pending"),a.setAttribute("aria-busy","true"),a;let o=X(t?.headerColor);Kn(o),o&&(a.style.setProperty("--byrm-header-bg",xe(o)),a.style.setProperty("--byrm-header-fg",ye(o)));let s=document.createElement("button");if(s.id="byrm_brand_button",s.type="button",s.className="byrm-brand",s.setAttribute("aria-label",i||(t?.name?`Katalog ${t.name}`:"Katalog showroom")),s.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let c=document.createElement("img");c.className="byrm-brand__logo",c.src=lr(t.logoUrl),c.alt=t.name||"Logo showroom",c.addEventListener("error",()=>{c.replaceWith(...mi(t))},{once:!0}),s.append(c)}else s.append(...mi(t));let l=document.createElement("section");if(l.className="byrm-header__actions",e)l.append(Hn({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),$a({user:e,actions:r}));else{let c=document.createElement("button");c.id="byrm_login_button",c.type="button",c.className="byrm-login",c.textContent="Masuk",c.addEventListener("click",()=>r.login?.()),l.append(c)}return a.append(...[s,n,l].filter(Boolean)),a}function mi(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(M("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function $a({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let r=ri(t,{getUser:()=>z.user()??e,getRole:()=>z.role(),idPrefix:"byrm"});t.dispose=()=>r.dispose();let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let i=document.createElement("img");i.src=lr(n),i.alt="Avatar buyer",i.addEventListener("error",()=>{t.textContent=hi(e)},{once:!0}),t.append(i)}else t.textContent=hi(e);return t}function xi({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:i=!0}){let a=document.createElement("form");a.id="byrm_search_form",a.className="byrm-search",a.setAttribute("role","search");let o=document.createElement("input");o.id="byrm_search_input",o.type="search",o.name="keyword",o.className="byrm-search__input",o.placeholder=n,o.autocomplete="off",o.enterKeyHint="search",o.value=e,o.setAttribute("aria-label",n);let s=document.createElement("button");if(s.id="byrm_search_button",s.type="submit",s.className="byrm-search__button",s.setAttribute("aria-label","Cari"),s.append(M("search")),a.addEventListener("submit",l=>{l.preventDefault(),o.blur(),t.search?.(o.value)}),o.addEventListener("search",()=>{o.value||t.search?.("")}),a.append(o),t.openFilter&&i){let l=document.createElement("button");if(l.id="byrm_filter_button",l.type="button",l.className="byrm-search__button byrm-search__button--filter",l.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),l.append(M("filter")),r){let c=document.createElement("span");c.className="byrm-search__badge",c.textContent=String(r),l.append(c)}l.addEventListener("click",()=>t.openFilter()),a.append(l)}return a.append(s),a}function Ia({cars:e,total:t,expanded:r,searching:n,loading:i=!1,failed:a=!1,actions:o}){let s=ar({id:Wn,title:"Mobil Favoritmu",linkLabel:t>Ne&&!n?o.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:o.openFavorites??o.toggleFavorites});if(!t&&i)return s.setAttribute("aria-busy","true"),s.append(or(Ne)),s;if(!t&&a)return s.append(Le(gi)),s;if(!t)return s.append(Le("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),s;if(!e.length)return s.append(Le("Tidak ada mobil favorit yang cocok dengan pencarian.")),s;let l=r||n?e:e.slice(0,Ne);return s.append(sr("byrm_favorites_grid",l,o)),s}function Ra({cars:e,loading:t,searching:r,failed:n=!1,actions:i}){let a=ar({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});return t&&!e.length?(a.append(or(Ne)),a):!e.length&&n?(a.append(Le(gi)),a):e.length?(a.append(sr("byrm_latest_grid",e.slice(0,Ne),i)),a):(a.append(Le(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),a)}function ar({id:e,title:t,linkLabel:r,onLink:n}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let a=document.createElement("section");a.className="byrm-section__head";let o=document.createElement("h2");if(o.className="byrm-section__title",o.textContent=t,a.append(o),r){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${r} >`,s.addEventListener("click",()=>n?.()),a.append(s)}return i.append(a),i}function sr(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(i=>n.append(Ta(i,r))),n}function Ta(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${ue(e)}, ${bi(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let i=document.createElement("img");if(i.src=He(wi(e),320)||At(),i.alt=ue(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=At()},{once:!0}),n.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let _=document.createElement("span");_.className="byrm-card__sold",_.textContent="Terjual",n.append(_)}else if(t.showPromo&&fi(e)>0){let _=document.createElement("span");_.className="byrm-card__sold byrm-card__promo",_.textContent=`Promo ${fi(e)}%`,n.append(_)}let a=document.createElement("span");a.className="byrm-card__body";let o=document.createElement("span");o.className="byrm-card__title",o.textContent=ue(e);let s=document.createElement("span");s.className="byrm-card__meta";let l=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];l&&s.append(Et("settings",String(l)));let c=Number(e.mileage_km??0);c>0&&s.append(Et("gauge",`${c.toLocaleString("id-ID")} KM`));let p=document.createElement("span");if(p.className="byrm-card__price",p.textContent=bi(e),a.append(o,s,p),r.append(n,a),!t.toggleFavorite)return r;let d=document.createElement("section");d.className="byrm-card-wrap";let m=!!t.isFavorite?.(e),y=document.createElement("button");return y.id=`byrm_car_${e.id??"unknown"}_favorite`,y.type="button",y.className=m?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",y.setAttribute("aria-pressed",m?"true":"false"),y.setAttribute("aria-label",m?`Hapus ${ue(e)} dari favorit`:`Simpan ${ue(e)} ke favorit`),y.append(M("heart")),y.addEventListener("click",_=>{_.preventDefault(),_.stopPropagation(),t.toggleFavorite(e)}),d.append(r,y),d}function fi(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function Et(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(M(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function Le(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function ue(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function bi(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function wi(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return lr(n)}function lr(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function At(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function hi(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function J(){if(document.getElementById(ui))return;let e=document.createElement("style");e.id=ui,e.textContent=`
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

    ${q("(min-width: 640px)",`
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

    /* Lebar kolom slider: tinggi banner dihitung dari lebar ini. */
    .byrm-slider { container-type: inline-size; }

    /* ".byrm" di depan: aturan HP slider (min-height 250px untuk satu
       slider) sama kuatnya dan bisa termuat sesudah gaya ini bila slider
       datang belakangan; tanpa ini tinggi banner berganti 144/250 px.
       Tinggi mengikuti lebar slider dengan bentuk 1600 x 670 (344 x 144 di
       HP 390 px), jadi di HP lebar dan kolom 520 px di laptop gambar tidak
       makin terpotong atas-bawahnya. 144px untuk peramban tanpa cqw. */
    .byrm .byrm-slider .pb-slider-banner {
      aspect-ratio: auto;
      height: 144px;
      height: calc((100cqw - var(--byrm-gutter) * 2) * 670 / 1600);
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

    /* Satu slider (tidak bisa digeser): di tengah, sejajar dengan kotak
       pencarian, bukan menempel di tepi kiri layar. */
    .byrm .byrm-slider .pb-slider-banner:not(.pb-slider-side-peek) .pb-slider-track {
      justify-content: center;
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

    /* Bidang sentuh 36px; margin negatif menjaga tinggi barisnya tetap. */
    .byrm-section__link {
      flex-shrink: 0;
      margin: -7px 0;
      padding: 11px 0 11px 10px;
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
      font-size: 10px;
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
      min-height: 14px;
      font-size: 11px;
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
      font-size: 9px;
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
    ${q("(min-width: 768px)",`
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
    ${q("(min-width: 768px)",`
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

    ${q("(min-width: 768px) and (max-width: 1023px)",`
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${q("(min-width: 1100px)",`
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var _i="pb-buyer-mobile-themed-bar-style",cr={path:null,showroom:null};function Kc({id:e="",actions:t={},flush:r=!1}={}){vi();let n=document.createElement("section");return n.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(n.id=e),n.append(Ma({actions:t})),n}function Ma({actions:e={}}={}){let t=document.createElement("div");t.style.display="contents";let r=z.user(),n=Xe(r),i=a=>{t.querySelectorAll("*").forEach(o=>o.dispose?.()),t.replaceChildren(ir({user:r??{},showroom:a,actions:e}))};return cr.path===n?(i(Ve(null,cr.showroom)),t):(i(null),Jr().then(a=>{cr={path:n,showroom:a},i(Ve(null,a))}).catch(()=>i(Pe)),t)}function Yc({id:e="",actions:t={},flush:r=!1,source:n,brandLabel:i=""}={}){vi();let a=document.createElement("section");a.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(a.id=e);let o=z.user(),s=c=>{a.querySelectorAll("*").forEach(p=>p.dispose?.()),a.replaceChildren(ir({user:o??{},showroom:c,actions:t,brandLabel:i}))},l=n?.cached?.();return l!==void 0?(s(Ve(null,l)),a):(s(null),Promise.resolve(n?.load?.()).then(c=>s(Ve(null,c))).catch(()=>s(Pe)),a)}function vi(){if(document.getElementById(_i))return;let e=document.createElement("style");e.id=_i,e.textContent=`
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
    ${q("(min-width: 768px)",`
      .byrm.byrm-bar { display: none; }
    `)}
  `,document.head.append(e)}export{Ba as a,Ua as b,Mt as c,Y as d,Ka as e,Pr as f,pe as g,Kr as h,Ms as i,ze as j,te as k,Q as l,oe as m,cl as n,Ln as o,Ce as p,$n as q,Vo as r,In as s,Hn as t,Xn as u,ri as v,Vi as w,Ft as x,Jr as y,Ss as z,Es as A,Fn as B,Wn as C,Yl as D,Qo as E,Vl as F,He as G,qs as H,bn as I,mc as J,fc as K,bc as L,hc as M,gc as N,Ea as O,pi as P,Gi as Q,Qr as R,en as S,ln as T,un as U,Wt as V,yn as W,xn as X,Kt as Y,Ks as Z,$c as _,Pe as $,Ve as aa,ir as ba,Ic as ca,Rc as da,Tc as ea,Mc as fa,Dc as ga,zc as ha,Bc as ia,Oc as ja,Kc as ka,Ma as la,Yc as ma};
