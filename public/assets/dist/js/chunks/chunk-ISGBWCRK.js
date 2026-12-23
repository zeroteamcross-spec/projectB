import{a as Lt,b as Ot}from"./chunk-V3FUPCGC.js";import{c as Tt,e as zt,f as Mt}from"./chunk-XXN7HEH4.js";import{a as Ht,b as jt}from"./chunk-TYVARTFW.js";import{b as Dt}from"./chunk-WLQOWV3N.js";import{d as Bt}from"./chunk-OZV3XIXV.js";import{b as $t}from"./chunk-KVXMNHWO.js";import{a as Nt,b as qe,c as Ge,d as Ae,e as It,g as Ce,h as Y,j as ue,k as me,m as Pt,o as S,v as M,w as Ft,x as Ut}from"./chunk-YMXN4PMA.js";import{a as Ve}from"./chunk-DFA2SNUK.js";import{a as Ke,e as Ye}from"./chunk-GOIFOI7T.js";import{a as Rt}from"./chunk-UEGNDU4E.js";import{b as w,f as U,j as te,l as Ct,m as re,t as E}from"./chunk-SBIDK4UX.js";import{c as C}from"./chunk-XX6NXZGY.js";import{a as At}from"./chunk-S3RRST75.js";function mn(e,t){return e[t]||e.default||null}function Yt(e){return new Set(Object.values(e))}function Ri({locationRef:e=window.location,windowRef:t=window}={}){let r=Wt({locationRef:e}),n=()=>Wt({locationRef:e});return t.addEventListener("popstate",n),{redirected:r,dispose:()=>t.removeEventListener("popstate",n)}}function Wt({locationRef:e=window.location}={}){let t=Ke();if(!t.default)return!1;let r=Ye(e.hostname||e.host);if(!Yt(t).has(r))return!1;let n=_n(e);if(n==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let i=yn(t,r);if(n==="/"&&i!==null)return Je(e,r,i),!0;let o=qt(t,r);if(o&&hn({locationRef:e,path:n,host:r,role:o}))return!0;let a=`${e.search??""}${e.hash??""}`,s=Xe(`${n}${a}`,{locationRef:e,peta:t,currentHost:r});return s?(e.replace(s),!0):!1}function Xe(e,{locationRef:t=window.location,peta:r=Ke(),currentHost:n=Ye(t.hostname||t.host),inBuyerPreview:i=te()}={}){if(!r.default||!Yt(r).has(n))return null;let o=e.startsWith("/")?e:`/${e}`,a=o.search(/[?#]/),s=a===-1?o:o.slice(0,a),c=a===-1?"":o.slice(a);if(s==="/admin/tasks")return`${t.protocol}//${r.default}/tasks`;let l=qt(r,n);if(l)return bn(l,s)||Gt(l,s)||gn(s)||i&&l==="seller"&&!Kt(s)?null:`${t.protocol}//${r.default}${s}${c}`;let p=Kt(s),d=p?mn(r,p):null;return!d||d===n?null:`${t.protocol}//${d}${s}${c}`}function Je(e,t,r){e.replace(`${e.protocol}//${t}${r}`)}function qt(e,t){return Object.keys(e).find(r=>r!=="default"&&e[r]===t)??null}var fn={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"],mitra:["/mitra"]};function bn(e,t){return(fn[e]??[]).some(r=>t===r||t.startsWith(`${r}/`))}function Gt(e,t){return e==="mitra"?t==="/login/mitra":t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function hn({locationRef:e,path:t,host:r,role:n}){return t.startsWith("/google-login/")?Gt(n,t)?!1:(Je(e,r,n==="mitra"?"/login/mitra":`/google-login/${n}`),!0):t.startsWith("/login/")&&t!==`/login/${n}`?(Je(e,r,`/login/${n}`),!0):!1}function gn(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function yn(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":e.mitra&&t===e.mitra?"/login/mitra":null}function Kt(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e==="/mitra"||e.startsWith("/mitra/")||e==="/login/mitra"?"mitra":e.startsWith("/google-login/")||e.startsWith("/login/")?xn(e):null}function xn(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":t==="mitra"?"mitra":null}function _n(e){let r=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}function Ti(e,t){let r=null,n=null,i=()=>r?Promise.resolve(r):(n??(n=Promise.resolve().then(e).then(a=>{let s=a?.[t];if(typeof s!="function")throw new Error(`Halaman ${t} tidak ditemukan di modulnya.`);return r=s,s}).catch(a=>{throw n=null,a})),n),o=(...a)=>{if(!r)throw new Error(`Halaman ${t} dipanggil sebelum kodenya dimuat.`);return r(...a)};return o.load=i,o.isLoaded=()=>!!r,o}function Ze(e){return typeof e?.load=="function"?e.load:typeof e?.page?.load=="function"?e.page.load:null}var Vt="projectB:page-code-reload",wn=60*1e3;function F(e){let t=vn(e);if(!Ct(t)){re();return}let r=Xe(t);if(r){window.location.replace(r);return}let n=window.location.pathname+window.location.search;t!==n&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function vn(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function Fi(e=document){let t=r=>{if(r.defaultPrevented||r.button!==0||r.metaKey||r.ctrlKey||r.shiftKey||r.altKey)return;let n=r.target.closest?.("a[href]");if(!n||n.target&&n.target!=="_self"||n.hasAttribute("download"))return;let i=n.getAttribute("href")||"";if(i.startsWith("#/")){r.preventDefault(),F(i);return}if(i===""||i==="#"){r.preventDefault();return}let o;try{o=new URL(n.href,window.location.href)}catch{return}o.origin!==window.location.origin||o.pathname===window.location.pathname&&o.search===window.location.search&&o.hash||(r.preventDefault(),F(o.pathname+o.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function kn(e,t=null){if(!Array.isArray(e))return e??"public";let r=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(r)?r:e[0]??"public"}var Jt=class{constructor({outlet:t,store:r,preloadManager:n,bus:i,notFound:o=null,guard:a=null,resolveMissing:s=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=c,this.outletResolver=t,this.store=r,this.preloadManager=n,this.bus=i,this.notFound=o,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){F(t)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let t=this.navigationSeq;E.beginNavigation();let r=this.location(),n=this.match(r.path);if(!n&&typeof this.resolveMissing=="function")try{await this.resolveMissing(r.path)&&(n=this.match(r.path))}catch(f){console.error("Gagal memuat modul rute secara malas.",f)}let i=n?.route??null,o=n?.params??{},a=this.guard?.({route:i,params:o,location:r,router:this,store:this.store,bus:this.bus})??{type:"allow",route:i},s=a.route??i,c=a.params??o;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let l=s?null:this.resolveArea?.(r.path)??null,p={name:s?.name??null,path:r.path,params:c,query:r.query,route:s,requestedRoute:i,area:l,access:a,store:this.store,router:this,bus:this.bus},[,d]=await Promise.all([this.ensureRoleSnapshot(s,l),this.loadRoutePage(s,r)]);if(t!==this.navigationSeq||!d)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:p.name,path:p.path,params:p.params,query:p.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:l?{name:null,path:r.path,shell:l.shell??"app",role:l.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",p);let m=this.jalurTampil!==r.path;if(this.jalurTampil=r.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,p).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",p):null).catch(f=>this.bus?.emit("route:hydrate-error",{error:f,route:s,context:p}))}pulangkanGulir(t){let r=this.gulirDitahan;this.gulirDitahan=!1,!(!t||r)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,r){let n=this.outlet(),i=En(t);i.__workingStateKey=r.route?.workingStateKey??null,i.__routeName=r.route?.name??null,this.activePage=i,await this.call(i,"bootstrap",r);let o=await i.mount(r);n.replaceChildren(o),await this.call(i,"bindEvents",r)}async loadRoutePage(t,r){let n=Ze(t);if(!n)return!0;try{return await n(),!0}catch(o){console.error(`Gagal memuat kode halaman ${t?.name??""}.`,o)}let i=`${r?.path??"/"}${window.location.search??""}`;return Sn(i)||this.bus?.emit("route:page-load-error",{route:t,path:r?.path??null}),!1}prefetchNextPages(t){let r=t?.prefetch;try{r=typeof r=="function"?r():r}catch{return}if(!Array.isArray(r)||!r.length)return;let n=()=>r.forEach(i=>{Ze({page:i})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(n,{timeout:1200}):window.setTimeout(n,600)}async ensureRoleSnapshot(t,r=null){if(!this.preloadManager)return null;if(!t)return r?.role&&r.role!=="public"?(this.preloadManager.ensureBackground(r.role),null):r?null:this.preloadManager.boot("public");let n=kn(t.role,this.store);if(n==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let o=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");o&&o!=="public"&&this.preloadManager.ensureBackground(o)}return null}let i=t.preload?.snapshot;return Array.isArray(i)?this.preloadManager.ensureForRoute(n,i):this.preloadManager.boot(n)}async call(t,r,n={}){typeof t?.[r]=="function"&&await t[r](n)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",r=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(r))}}match(t){for(let r of this.routes){let n=t.match(r.pattern);if(n)return{route:r,params:n.groups??{}}}return null}compile(t){let r=this.normalize(t),n=[],i=r.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(o,a)=>(n.push(a),`__PARAM_${n.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(o,a)=>`(?<${n[Number(a)]}>[^/]+)`);return new RegExp(`^${i}$`)}normalize(t){let r=`/${String(t||"/").replace(/^#?\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function Sn(e){try{let t=JSON.parse(window.sessionStorage.getItem(Vt)||"null");if(t?.target===e&&Date.now()-Number(t.at??0)<wn)return!1;window.sessionStorage.setItem(Vt,JSON.stringify({target:e,at:Date.now()}))}catch{return!1}return window.location.assign(e),!0}function En(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}var H="modules.public.context",Xt={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},$={get(){return w.get(H,{...Xt})},current(){return this.get()},activeAffiliate(){return w.get(`${H}.affiliate`,null)},activeShowroom(){return w.get(`${H}.showroom`,null)},isAffiliateActive(){return w.get(`${H}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return w.get(`${H}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return w.get(`${H}.invalidSlug`,"")},setAffiliate(e){w.patchState(H,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){w.patchState(H,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){w.patchState(H,{...Xt,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){w.patchState(H,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Zt(e,t="",r=""){let i=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(i.length<2||["af","a"].includes(i[0].toLowerCase()))return"";let[o,,...a]=i,s=String(r??"").trim()?encodeURIComponent(String(r).trim()):o,c=String(t??""),l=c&&!c.startsWith("?")?`?${c}`:c;return`/${[s,...a].join("/")}${l}`}var ie=["icon","shortcut icon","apple-touch-icon"],Qt=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),nr=new RegExp(`^(?:${Nt.join("|")})$`),X=null,ne=null,Z=null,Ne="",J=null,Ie=null,Pe="",er="",fe=null,tr="",Qe=null;function An(e){let t=typeof window<"u"?window.location.pathname:"";return rr(t,e)||rr(Ae(),e)}function rr(e,t){let[r="",n=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(i=>{try{return decodeURIComponent(i).toLowerCase()}catch{return i.toLowerCase()}});return!r||n!==t||r==="af"||r==="a"||nr.test(r)?"":r}function j(e){let t=String(e?.showroom?.icon_url??"").trim(),r=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!r||(X===null&&(X={title:document.title,icons:Object.fromEntries(ie.map(n=>[n,document.head.querySelector(`link[rel="${n}"]`)?.getAttribute("href")??null]))}),ne=e?.id??null,r&&(document.title=r),t&&ie.forEach(n=>$e(n,t)))}function Le(){X!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(X.title):X.title,ie.forEach(e=>{let t=X.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):$e(e,t)}),X=null,ne=null)}function $e(e,t){let r=`link[rel="${e.replace(/"/g,'\\"')}"]`,n=document.head.querySelectorAll(r),i=n[0];i?n.forEach((o,a)=>a>0&&o.remove()):(i=document.createElement("link"),i.rel=e,document.head.append(i)),i.href=t}var q={restore(){return $.setDefault(),null},current(){return $.current()},activeAffiliate(){return $.activeAffiliate()},activeShowroom(){return $.activeShowroom()},isAffiliateActive(){return $.isAffiliateActive()},invalidSlug(){return $.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=String(t.showroomSlug??An(r)).trim().toLowerCase(),i=this.activeAffiliate(),o=String(i?.showroom?.slug??"").toLowerCase();if(i?.slug?.toLowerCase?.()===r&&i.sellerUserId&&(!n||!o||o===n))return i.showroom&&j({id:i.showroom.id,showroom:i.showroom}),Ge(i.slug,i.showroom?.slug??""),me(S.user()),i;let a=await Lt.validateReferralCode(r,{...t,showroomSlug:n});if(t.isStale?.())return null;if(!a?.is_valid||!a?.affiliate_id||!a?.seller_user_id)return Qe=a?.affiliate_id?{slug:r,showroomSlug:String(a?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(r),null;Qe=null;let s={id:Number(a.affiliate_id),slug:a.referral_code??r,sellerUserId:Number(a.seller_user_id),contactWhatsapp:a.contact_whatsapp??a?.affiliate?.phone_number??a?.showroom?.phone_number??a?.seller?.phone_number??"",profile:a.affiliate??null,seller:a.seller??null,showroom:a.showroom??null,isActive:a.showroom?.is_active!==!1};return $.setAffiliate(s),s.showroom?j({id:s.showroom.id,showroom:s.showroom}):ne!==null&&Le(),Ge(s.slug,s.showroom?.slug??""),me(S.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(fe)return fe;let e=It(),t=Ae(),r=()=>S.role()==="buyer"&&Re(window.location.pathname);if(!e||t===tr||!r())return Promise.resolve(null);let n=()=>!!(this.activeAffiliate()||this.activeShowroom())||Ae()!==t||!r();return fe=this.activateAffiliateBySlug(e,{isStale:n}).then(i=>(!i&&!n()&&(tr=t),i)).catch(()=>null).finally(()=>{fe=null}),fe},async activateShowroomBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r&&n.sellerUserId)return j(n),qe(n.slug),me(S.user()),n;let i=await ue.validateSlug(r,t);if(!i?.is_valid||!i?.seller_user_id)return this.clearInvalidSlug(r),null;let o={id:Number(i.showroom?.id??0),slug:i.slug??i.showroom?.slug??r,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.showroom?.phone_number??i?.seller?.phone_number??"",seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return $.setShowroom(o),j(o),qe(o.slug),me(S.user()),o},clear(){ne!==null&&Le(),$.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(S.role()!=="buyer"||!Re(e))return Promise.resolve(null);let t=S.user(),r=Y(t);if(!r)return Promise.resolve(null);let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r)return Ne=r,J=n,j(n),Promise.resolve(n);let i=this.activeAffiliate();if(i?.showroom?.slug?.toLowerCase?.()===r){let a={id:i.showroom.id,showroom:i.showroom};return Ne=r,J=a,j(a),Promise.resolve(a)}if(Ne===r&&J)return j(J),Promise.resolve(J);if(Pe===r&&Ie)return Ie;if(er===r)return Promise.resolve(null);Ne=r,J=null,er=r,Pe=r;let o=ue.validateSlug(r).then(a=>{let s=S.user(),c=Y(s);if(S.role()!=="buyer"||c!==r||!Re(window.location.pathname)||!a?.is_valid||!a?.seller_user_id||!a?.showroom)return null;let l={id:Number(a.showroom.id??0),slug:a.slug??a.showroom.slug??r,sellerUserId:Number(a.seller_user_id),showroom:a.showroom,isActive:a.showroom.is_active!==!1};return J=l,j(l),l}).catch(()=>null).finally(()=>{Pe===r&&(Ie=null,Pe="")});return Ie=o,o},syncBrandingFromPath(e=""){let t=String(e??""),r=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&r==="/daftar-showroom"){ne!==null&&Le(),($.activeShowroom()||$.activeAffiliate())&&$.setDefault(),Cn();return}if(Nn(),Re(r)&&S.role()==="buyer"){let s=Y(S.user()),c=this.activeShowroom(),l=this.activeAffiliate();c&&(!s||c.slug?.toLowerCase?.()===s)?j(c):l?.showroom&&(!s||l.showroom.slug?.toLowerCase?.()===s)?j({id:l.showroom.id,showroom:l.showroom}):this.syncBuyerShowroomBranding(r);return}if(this.isCustomDomainShowroomPath(t))return;let i=/^\/(?:showrooms|s|af|a)\//.test(t),o=t.match(/^\/([^/]+)/),a=!!o&&!nr.test(o[1]);i||a||(ne!==null&&Le(),($.activeShowroom()||$.activeAffiliate())&&$.setDefault())},clearInvalidSlug(e){$.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),r=Qe;if(!t||!e.params?.marketingSlug||r?.slug!==t||this.customDomainShowroomSlug())return!1;let n=Zt(window.location.pathname,window.location.search,r.showroomSlug);return n?(window.location.replace(n),await new Promise(i=>setTimeout(i,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let r=String(e.path??""),n=this.customDomainShowroomSlug();if(n&&this.isCustomDomainShowroomPath(r))return n;let i=String(e.params?.slug??"").trim().toLowerCase();if(!i)return"";let o=r.startsWith(`/showrooms/${i}`)||r.startsWith(`/s/${i}`)||r===`/${i}`||r.startsWith(`/${i}/`),a=t.includes("showroom");return o||a?i:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let r=this.activeShowroom();return r?.id?{...e,showroom_id:r.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let r=this.activeShowroom();if(r?.contactWhatsapp)return{phone:r.contactWhatsapp,label:r.showroom?.name?`Showroom ${r.showroom.name}`:"Showroom",showroomSlug:r.slug??r.showroom?.slug??""};let n=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return n?{phone:n,label:"Listing"}:{phone:At.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),r=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!r&&Number(r.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let i=String(e.showroom_slug??"").trim();return i?`/${encodeURIComponent(i)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Re(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Cn(){Z===null&&(Z={title:document.title,icons:Object.fromEntries(ie.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Qt&&ie.forEach(e=>$e(e,Qt))}function Nn(){Z!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(Z.title):Z.title,ie.forEach(e=>{let t=Z.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):$e(e,t)}),Z=null)}function Q(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([n,i])=>{i!=null&&i!==""&&t.set(n,i)});let r=t.toString();return r?`?${r}`:""}var oe={async snapshot(e={},t={}){let r=await E.get(`/notifications/snapshot${Q(e)}`,t);return{unread_count:r.data?.unread_count??0,items:r.data?.items??[]}},async list(e={},t={}){let r=await E.get(`/notifications${Q(e)}`,t);return{items:r.data?.items??[],next_cursor:r.data?.next_cursor??null,unread_count:r.data?.unread_count??0}},async markRead(e,t={}){let r=await E.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:r.data?.id??e,is_read:!!r.data?.is_read,read_at:r.data?.read_at??null,unread_count:r.data?.unread_count??0}},async markAllRead(e={}){let t=await E.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var nt="modules.notifications",ir=5,K=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),I={get(){return In(),w.get(nt,ae())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),r=sr(t),n=cr(ze(e.items).slice(0,ir),t,r);return B({...t,unreadCount:lr(e,t,r),items:n,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:r=null}={}){let n=this.get(),i=sr(n),o=ze(e.items),a=t?et(n.workingItems??[],o):o,s=cr(a,n,i);return B({...n,unreadCount:lr(e,n,i),workingItems:s,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:r??n.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let r=it(e.status??this.get().activeFilter??"all"),n=e.cursor??null;this.setLoading(!0);try{let i=await oe.list({...e,status:r},t);return this.hydrate(i,{append:!!n,filter:r})}catch(i){throw this.setError(i),i}},setLoading(e){B({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){B({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:Tn(e)},"notifications:error")},applyMarkRead(e,t=be()){let r=this.get(),n=String(e),i=ar(r.items,n)||ar(r.workingItems,n);B({...r,unreadCount:i?Math.max(0,Number(r.unreadCount??0)-1):Number(r.unreadCount??0),items:Te(r.items,n,t),workingItems:Te(r.workingItems,n,t),markingIds:{...r.markingIds??{},[n]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let r=this.get(),n=String(e),i={...r.markingIds??{}};delete i[n];let o=t.read_at??t.readAt??be();return B({...r,unreadCount:rt(t.unread_count,t.unreadCount,r.unreadCount,0),items:Te(r.items,n,o),workingItems:Te(r.workingItems,n,o),markingIds:i,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let r=String(e??"");if(!r)return this.get();let n=this.get();if(Rn(n,r)?.isRead)return n;this.applyMarkRead(r);try{let o=await oe.markRead(r,t);return this.completeMarkRead(r,o)}catch(o){throw this.restore(n,"notifications:mark-read-rollback"),this.setError(o),o}},applyMarkAllRead(e=be()){let t=this.get();B({...t,unreadCount:0,items:tt(t.items,e),workingItems:tt(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return B({...t,unreadCount:rt(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let r=await oe.markAllRead(e);return this.completeMarkAllRead(r)}catch(r){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(r),r}},restore(e,t="notifications:rollback"){B(e??ae(),t)},pushNotification(e){let t=pr(e);if(!t.id)return this.get();let r=this.get(),n=or(r.items,t.id),i=or(r.workingItems,t.id),o=!n&&!i&&!t.isRead?1:0,a=et([t],r.items??[]).slice(0,ir),s=Ln(t,r.activeFilter)?et([t],r.workingItems??[]):r.workingItems??[];return B({...r,unreadCount:Math.max(0,Number(r.unreadCount??0)+o),items:a,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){B(ae(),"notifications:reset")},subscribe(e){return w.subscribe((t,r)=>{e(t.modules?.notifications??ae(),r)},{includeScoped:!0})}};function In(){w.get(nt,void 0)===void 0&&B(ae(),"notifications:init")}function B(e,t){w.patchState(nt,Pn(e),t)}function ae(){return{unreadCount:K.unreadCount,items:[],workingItems:[],nextCursor:K.nextCursor,activeFilter:K.activeFilter,isHydrated:K.isHydrated,isLoading:K.isLoading,isMarkingAllRead:K.isMarkingAllRead,markingIds:{},error:K.error,lastSyncedAt:K.lastSyncedAt,lastMutationAt:K.lastMutationAt}}function Pn(e={}){return{...ae(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:ze(e.items),workingItems:ze(e.workingItems),activeFilter:it(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function ze(e=[]){return(Array.isArray(e)?e:[]).map(pr).filter(t=>t.id!=="")}function pr(e={}){let t=e.id??e.notification_id??"",r=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:$n(r)?r:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function it(e){return["all","unread","read"].includes(e)?e:"all"}function Ln(e,t="all"){let r=it(t);return r==="unread"?!e.isRead:r==="read"?e.isRead:!0}function et(e=[],t=[]){let r=new Set;return[...e,...t].filter(n=>{let i=String(n.id??"");return!i||r.has(i)?!1:(r.add(i),!0)})}function or(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r)}function ar(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r&&!n.isRead)}function Rn(e,t){let r=String(t);return[...e.items??[],...e.workingItems??[]].find(n=>String(n.id)===r)??null}function Te(e=[],t,r){let n=String(t);return(e??[]).map(i=>String(i.id)===n?{...i,isRead:!0,readAt:i.readAt??r}:i)}function tt(e=[],t){return(e??[]).map(r=>({...r,isRead:!0,readAt:r.readAt??t}))}function sr(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function lr(e={},t={},r=!1){let n=rt(e.unread_count,e.unreadCount,t.unreadCount,0);return r?Math.min(n,Number(t.unreadCount??0)):n}function cr(e=[],t={},r=!1){if(!r)return e;if(t.isMarkingAllRead)return tt(e,be());let n=new Map;return[...t.items??[],...t.workingItems??[]].filter(i=>i?.isRead).forEach(i=>n.set(String(i.id),i.readAt??be())),e.map(i=>{let o=n.get(String(i.id));return o?{...i,isRead:!0,readAt:o}:i})}function rt(...e){for(let t of e){let r=Number(t);if(Number.isFinite(r))return Math.max(0,r)}return 0}function $n(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Tn(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function be(){return new Date().toISOString()}var dr={async list(e={},t={}){let r=await E.get(`/cars${Q(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async detail(e,t={}){return(await E.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await E.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let r=await E.get(`/seller/cars${Q(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async sellerStats(e={}){return(await E.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let r=await E.get(`/admin/cars${Q(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async adminDetail(e,t={}){return(await E.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await E.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},r={}){return(await E.patch(`/seller/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async sellerArchive(e,t={}){return(await E.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await E.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},r={}){return(await E.patch(`/admin/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async adminArchive(e,t={}){return(await E.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,r={}){return(await E.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},r)).data?.car??null}};var ur="",he=null;function zn(){return Y(S.user())}function ot({signal:e}={}){let t=zn();return t?(ur===t&&he||(ur=t,he=ue.validateSlug(t,{signal:e}).then(r=>!r?.is_valid||!r?.showroom?null:{slug:t,id:Number(r.showroom.id??0),name:String(r.showroom.name??"").trim(),logoUrl:String(r.showroom.header_logo_url??"").trim(),headerColor:String(r.showroom.header_color??"").trim(),whatsapp:String(r.contact_whatsapp??r.showroom.phone_number??r.seller?.phone_number??"").trim()}).catch(()=>(he=null,null))),he):Promise.resolve(null)}var mr="",Me=null;async function fr(){let e=Ce(S.user());return e?((mr!==e||!Me)&&(mr=e,Me=Ot(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>(Me=null,null))),await Me??ot()):null}async function xo({limit:e=4,signal:t}={}){let r=await ot({signal:t});return r?.id?{cars:(await dr.list({limit:e,showroom_id:r.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:r}:{cars:[],showroom:r}}async function _o(e,t){if(!t?.id)return;let r=window.location.pathname;await q.restoreLastViewedMarketing(),window.location.pathname===r&&e?.navigate(q.carDetailPathFor(t))}async function br(){if(await q.restoreLastViewedMarketing(),q.activeAffiliate()||q.activeShowroom())return q.resolveWhatsAppTarget(null);let e=await ot();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:q.resolveWhatsAppTarget(null)}var Mn=45e3,ve=45e3,Dn=2e3,ge=null,ye="",xe=null,_e=w,hr=ve,at=!1,G={setSnapshot(e={}){return I.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:r=w,...n}=t;I.setLoading(!0);try{let i=await oe.snapshot(e,n);return ye=se(r.get?.("auth",null)),I.setSnapshot(i)}catch(i){throw I.setError(i),i}},async ensureSnapshot({force:e=!1,ttlMs:t=Mn,store:r=w}={}){let n=r?.get?.("auth",null)??w.get("auth",null);if(!Be(n))return I.snapshot();let i=se(n),o=I.get(),a=Number(o.lastSyncedAt??0),s=!!o.isHydrated&&ye===i&&a>0&&Date.now()-a<t,c=!!o.isHydrated&&ye===i&&a>0&&Date.now()-a<Dn;return!e&&s||c?I.snapshot():(ge&&ye===i||(ye=i,ge=this.loadSnapshot({},{store:r}).catch(l=>(I.setError(l),I.snapshot())).finally(()=>{ge=null})),ge)},hydrate(e={},t={}){return I.hydrate(e,t)},async loadList(e={},t={}){return I.loadList(e,t)},async markRead(e,t={}){return I.markRead(e,t)},async markAllRead(e={}){return I.markAllRead(e)},pushNotification(e){return I.pushNotification(e)},reset(){I.reset()},snapshot(){return I.snapshot()},working(){return I.working()},subscribe(e){return I.subscribe(e)},startPolling({intervalMs:e=ve,store:t=w,immediate:r=!1}={}){return _e=t??w,hr=Bn(e),at=!0,!De(_e)||we()?(this.stopPolling({keepEnabled:!0}),!1):(xe!==null||(xe=window.setInterval(()=>{this.pollSnapshot({store:_e})},hr),r&&this.pollSnapshot({store:_e})),!0)},stopPolling({keepEnabled:e=!1}={}){xe!==null&&(window.clearInterval(xe),xe=null),e||(at=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=_e}={}){return!De(e)||we()?Promise.resolve(I.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=w,intervalMs:t=ve}={}){if(typeof document>"u")return()=>{};let r=()=>{if(we()){this.stopPolling({keepEnabled:!0});return}at&&De(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",r),()=>document.removeEventListener("visibilitychange",r)},bindAuthReset(e){let t=se(e?.get("auth",null));return e?.subscribe?.(r=>{let n=se(r.auth);t!==n&&(t=n,I.reset())})??(()=>{})},bindAuthLifecycle(e=w){let t=se(e?.get("auth",null));return e?.subscribe?.(r=>{let n=se(r.auth);t!==n&&(t=n,I.reset(),Be(r.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=w,{intervalMs:t=ve}={}){let r=[];r.push(this.bindAuthLifecycle(e)),r.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),De(e)&&!we()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let n=e?.subscribe?.(i=>{if(!Be(i.auth)){this.stopPolling();return}we()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return n&&r.push(n),()=>{r.splice(0).forEach(i=>i?.()),this.stopPolling()}}};function se(e=null){let t=e?.user?.id??e?.user?.user_id??"",r=e?.role??e?.user?.role??"public";return`${t}:${r}`}function Be(e=null){let t=e?.role??e?.user?.role??"public",r=e?.user?.id??e?.user?.user_id??null;return $t({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&r&&t!=="public")}function De(e=w){return Be(e?.get?.("auth",null)??w.get("auth",null))}function we(){return typeof document<"u"&&document.visibilityState==="hidden"}function Bn(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):ve}var On={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",showroom:"showroom",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},Fn={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function gr({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",r=On[t]??"bell",n=Fn[t]??"blue",i=document.createElement("span");return i.className=`pb-notification-icon pb-notification-icon--${n}`,i.setAttribute("aria-hidden","true"),i.append(C(r,{className:"pb-notification-icon__svg"})),i}function le(e,t){let r=String(e??"").trim();if(!r)return;let n=r.startsWith("#")?r.slice(1):r,i=n.startsWith("/")?n:`/${n}`;if(typeof t=="function"){t(i);return}F(i)}var Un=/^Komisi dari (.+?) sudah tercatat\.?$/i;function xr(e={}){let t=String(e.type??""),r=e.data&&typeof e.data=="object"?e.data:{},n=String(e.title??"").trim(),i=String(e.body??"").trim();if(t==="commission_accrued"){let o=yr(r.commission_amount),a=i.match(Un)?.[1]?.trim()??"";return st("Komisi masuk",a?`Dari ${a}`:i,o)}if(t==="settlement_paid"){let o=yr(r.requested_amount),a=Number(r.ledger_count??0)||0,s=a>0?`${a.toLocaleString("id-ID")} komisi sudah dibayarkan admin`:"Pembayaran komisi dari admin sudah selesai";return st("Komisi dibayarkan",s,o)}return st(n||"Notifikasi",i||"Aktivitas baru tersedia.",null)}function st(e,t,r){let n=r===null?"":Rt(r);return{title:e,detail:t,amount:r,amountLabel:n,summary:[n,t].filter(Boolean).join(" \xB7 ")}}function yr(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:null}var Hn=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];function jn(e){let t=String(e??"").trim();if(!t)return null;let r=new Date(/^\d{4}-\d{2}-\d{2} \d/.test(t)?t.replace(" ","T"):t);return Number.isFinite(r.getTime())?r:null}function _r(e,t=new Date){let r=jn(e);if(!r)return"";let n=Math.floor(Math.max(0,t.getTime()-r.getTime())/6e4);if(n<1)return"Baru saja";if(n<60)return`${n} menit lalu`;let i=Math.floor(n/60);if(i<24)return`${i} jam lalu`;let o=Math.floor(i/24);if(o<7)return`${o} hari lalu`;let a=r.getFullYear()===t.getFullYear()?"":` ${r.getFullYear()}`;return`${r.getDate()} ${Hn[r.getMonth()]}${a}`}function vr({item:e={},onNavigate:t=null,onClose:r=null}={}){let n=document.createElement("article");n.className="pb-notification-item",n.id=`ntf_item_${Wn(e.id)}`;let i=document.createElement("button");i.type="button",i.className="pb-notification-item__button",i.addEventListener("click",async()=>{let l=!wr(e);try{l&&e.id&&await G.markRead(e.id);let p=e.linkUrl??e.link_url??"";p&&(r?.(),le(p,t))}catch(p){U(p.message||"Gagal menandai notifikasi.",{type:"error"})}});let o=document.createElement("span");o.className=wr(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",o.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content";let s=xr(e);a.append(lt("h3",s.title),lt("p",s.summary));let c=lt("span",_r(e.createdAt??e.created_at));return c.className="pb-notification-item__time",i.append(o,gr({item:e}),a,c),n.append(i),n}function wr(e={}){return!!(e.isRead??e.is_read)}function lt(e,t){let r=document.createElement(e);return r.textContent=t??"",r}function Wn(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Sr({id:e="ntf_popover",open:t=!1,snapshot:r={},onClose:n=null,onNavigate:i=null}={}){let o=document.createElement("section");o.id=e,o.className=t?"pb-notification-popover is-open":"pb-notification-popover",o.hidden=!t,o.setAttribute("aria-hidden",t?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let l=document.createElement("button");l.type="button",l.className="pb-notification-popover__mark",l.textContent=r.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",l.disabled=!!(r.isMarkingAllRead||!Number(r.unreadCount??0)),l.addEventListener("click",async()=>{try{await G.markAllRead(),U("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(b){U(b.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(c,l);let p=document.createElement("section");p.className="pb-notification-popover__list";let d=Array.isArray(r.items)?r.items.slice(0,5):[];r.error?p.append(kr({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):d.length?d.forEach(b=>{p.append(vr({item:b,onNavigate:i,onClose:n}))}):p.append(kr({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let m=document.createElement("button");m.type="button",m.className="pb-notification-popover__footer",m.addEventListener("click",()=>{n?.(),le("/notifications",i)});let f=document.createElement("span");return f.className="pb-notification-popover__footer-label",f.append(ct("bell","pb-notification-popover__footer-icon"),pt("span","Lihat semua notifikasi")),m.append(f,ct("chevronRight","pb-notification-popover__chevron")),o.append(a,s,p,m),o}function kr({title:e,body:t,icon:r}){let n=document.createElement("section");return n.className="pb-notification-popover__state",n.append(ct(r,"pb-notification-popover__state-icon"),pt("h3",e),pt("p",t)),n}function ct(e,t){let r=document.createElement("span");return r.className=t,r.append(C(e,{className:"block h-4 w-4 leading-none"})),r}function pt(e,t){let r=document.createElement(e);return r.textContent=t??"",r}var Er="pb-notification-components-style",Ar="notification_overlay_root";function Ir({idPrefix:e="ntf",onNavigate:t=null,compact:r=!1,subscribe:n=!0,withBackdrop:i=!1}={}){Yn();let o=document.createElement("section");o.className="pb-notification-bell",o.id=`${e}_notification_host`;let a=!1,s=!1,c=null,l=null,p=null,d=null,m=null,f=()=>{a&&(a=!1,P(),y(),A())},b=()=>f(),A=()=>{if(s)return;if(P(),y(),!w.get("auth",{})?.isAuthenticated){o.hidden=!0,o.classList.remove("is-open"),o.replaceChildren(),a=!1;return}o.hidden=!1,o.classList.toggle("is-open",a);let _=G.snapshot(),u=G.working(),x={..._,isMarkingAllRead:u.isMarkingAllRead},g=Number(x.unreadCount??0),L=`${e}_ntf_popover`,V=`${e}_ntf_backdrop`,N=document.createElement("button");if(N.id=`${e}_ntf_bell_button`,N.type="button",N.className=r?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",N.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),N.setAttribute("aria-haspopup","dialog"),N.setAttribute("aria-expanded",a?"true":"false"),N.setAttribute("aria-controls",L),N.addEventListener("click",()=>{a=!a,A()}),N.append(C("bell",{className:"pb-notification-bell__icon"})),g>0){let D=document.createElement("span");D.id=`${e}_ntf_bell_badge`,D.className=g>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",D.textContent=g>99?"99+":g>9?String(g):"",D.dataset.count=g>99?"99+":String(g),D.setAttribute("aria-label",`${g} notifikasi belum dibaca`),N.append(D)}let R=a?Sr({id:L,open:a,snapshot:x,onClose:f,onNavigate:D=>le(D,t)}):null;i&&R?(R.classList.add("pb-notification-popover--portal"),o.replaceChildren(N),h(V,R,N),v({button:N,popover:R})):R?(o.replaceChildren(N,R),v({button:N,popover:R})):o.replaceChildren(N)};return n&&(c=G.subscribe(A)),A(),window.addEventListener("popstate",b),o.dispose=()=>{s=!0,P(),y(),c?.(),window.removeEventListener("popstate",b)},o;function v({button:k,popover:_}){if(!a)return;let u=x=>{let g=x.target;g instanceof Node&&(_.contains(g)||k.contains(g)||f())};document.addEventListener("pointerdown",u,!0),l=()=>document.removeEventListener("pointerdown",u,!0)}function P(){l?.(),l=null}function h(k,_,u){if(!a||!i||typeof document>"u"){y();return}let x=Kn(),g=document.createElement("button");g.id=k,g.type="button",g.className="pb-notification-popover__backdrop is-open",g.hidden=!1,g.setAttribute("aria-hidden","true"),g.tabIndex=-1,g.addEventListener("click",f),x.append(g,_),d=g,m=_,Cr(u,_);let L=()=>Cr(u,_);window.addEventListener("resize",L,{passive:!0}),window.addEventListener("scroll",L,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",L),window.removeEventListener("scroll",L,{capture:!0})}}function y(){p?.(),p=null,d?.remove(),d=null,m?.remove(),m=null}}function Kn(){let e=document.getElementById(Ar);return e||(e=document.createElement("div"),e.id=Ar,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Cr(e,t){if(!e?.isConnected||!t?.isConnected)return;let r=e.getBoundingClientRect(),n=window.innerWidth||document.documentElement.clientWidth||0,i=window.innerHeight||document.documentElement.clientHeight||0,o=12,a=Math.min(340,n-o*2),s=r.left+r.width/2,c=Math.max(o,r.bottom+10),l=Math.max(o,n-o-a),p=r.right+4-a,d=p<o?l:Nr(p,o,l),m=Nr(d+a-s-6,14,Math.max(14,a-26)),f=Math.max(220,i-c-o);t.style.setProperty("--pb-notification-popover-top",`${Math.round(c)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(f)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(m)}px`)}function Nr(e,t,r){return Math.min(Math.max(e,t),r)}function Yn(){if(document.getElementById(Er))return;let e=document.createElement("style");e.id=Er,e.textContent=`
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
  `,document.head.append(e)}var Pr={record({customerName:e,customerPhone:t,showroomSlug:r,referralCode:n=""}={}){return E.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:r,...n?{referral_code:n}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let r=await E.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:r.data?.contacts??[],meta:r.meta??{}}}};var Lr="pb-buyer-capsule-footer-style",$r="byr_favorites_section";function pa({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:r=()=>"/"}={}){return qn({items:Ve,isActive:n=>Dr(n,e,r),resolveTarget:n=>Tr(n,r),onNavigate:t})}function qn({items:e=[],isActive:t=()=>!1,resolveTarget:r=l=>l.path,onNavigate:n=null,navId:i="byr_mobile_footer_nav",containerId:o="byr_mobile_footer_nav_container",idPrefix:a="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:c="buyer.mobile.footer"}={}){dt();let l=document.createElement("nav");l.id=i,l.className="byr-capsule-nav",l.dataset.ds=c,l.setAttribute("aria-label",s);let p=document.createElement("section");return p.id=o,p.className="byr-capsule-nav__bar",e.forEach(d=>{p.append(zr({item:d,active:t(d),getTarget:()=>r(d),onNavigate:n,idPrefix:a}))}),l.append(p),l}function Tr(e,t){return e.id==="catalog"?t():e.path}function zr({item:e,active:t,getTarget:r,onNavigate:n,idPrefix:i="byr_nav_mobile"}){let o=e.action?document.createElement("button"):document.createElement("a");if(o.id=`${i}_${e.id}`,o.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)o.type="button";else{let c=r();c?o.href=e.id==="catalog"?c:`#${c}`:o.setAttribute("aria-disabled","true")}o.addEventListener("click",c=>{if(c.preventDefault(),e.action==="whatsapp"){ri();return}let l=r();l&&n?.(l)}),t&&o.setAttribute("aria-current","page");let a=document.createElement("span");a.className="byr-capsule-nav__icon",a.append(C(e.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=e.label,o.append(a,s),o.setAttribute("aria-label",e.label),o.title=e.label,o}function da({activePath:e="",onNavigate:t=null,resolveCatalogTarget:r=()=>"/",className:n=""}={}){dt();let i=document.createElement("nav");return i.className=n,i.setAttribute("aria-label","Navigasi buyer"),Ve.forEach(o=>{i.append(zr({item:o,active:Dr(o,e,r),getTarget:()=>Tr(o,r),onNavigate:t,idPrefix:"byr_nav_header"}))}),i}var Gn="byr-whatsapp-form-modal",Mr="carlynk.whatsappContact";function Vn(){try{let e=JSON.parse(window.localStorage.getItem(Mr)||"null"),t=String(e?.name??"").trim(),r=String(e?.phone??"").trim(),n=r.replace(/[^\d]/g,"");return t&&n.length>=9&&n.length<=15?{name:t,phone:r}:null}catch{return null}}function Jn(e){try{window.localStorage.setItem(Mr,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function Xn(e,t){let r=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!r)return null;let n=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:r,message:n,url:`https://wa.me/${r}?text=${encodeURIComponent(n)}`}}function Zn(e,{mobile:t,popup:r}){t?ti(e.phone,e.message,e.url):r?(r.opener=null,r.location.href=e.url):window.location.href=e.url}function Qn(e,t){let r=String(e?.showroomSlug??"").trim();r&&Pr.record({customerName:t.name,customerPhone:t.phone,showroomSlug:r,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function ei(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function ti(e,t,r){let n=!1,i=()=>{document.hidden&&(n=!0)};document.addEventListener("visibilitychange",i),window.addEventListener("pagehide",i),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",i),window.removeEventListener("pagehide",i),!n&&!document.hidden&&(window.location.href=r)},1600)}function ri(){if(te()){re();return}dt();let e=br().catch(()=>null),t=S.isAuthenticated()?S.user():null,r=Vn(),n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let i=Rr({id:"byr_whatsapp_name_input",label:"Nama",value:r?r.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),o=Rr({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:r?r.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),a=document.createElement("p");a.id="byr_whatsapp_form_error",a.className="byr-wa-form__error",a.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let c=document.createElement("button");c.id="byr_whatsapp_submit_button",c.type="submit",c.className="byr-wa-form__submit",c.append(C("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(i.wrap,o.wrap,a,s,c),n.addEventListener("submit",async l=>{l.preventDefault();let p=i.input.value.trim(),d=o.input.value.replace(/[^\d]/g,""),m=p?d.length<9||d.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(a.textContent=m,a.hidden=!m,m){(p?o.input:i.input).focus();return}if(c.disabled)return;c.disabled=!0;let f=ei(),b=f?null:window.open("","_blank"),A=await e,v={name:p,phone:o.input.value.trim()},P=Xn(A,v);if(!P){c.disabled=!1,b?.close(),U("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}Jn(v),Qn(A,v),jt({notify:!1}),Zn(P,{mobile:f,popup:b})}),Ht(n,{key:Gn,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{i.input.value?o.input.value?c.focus():o.input.focus():i.input.focus()})}function Rr({id:e,label:t,value:r="",placeholder:n="",autocomplete:i="",type:o="text",inputMode:a=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=e;let c=document.createElement("span");c.className="byr-wa-form__label",c.textContent=t;let l=document.createElement("input");return l.id=e,l.type=o,l.className="byr-wa-form__input",l.value=r,l.placeholder=n,i&&(l.autocomplete=i),a&&(l.inputMode=a),s.append(c,l),{wrap:s,input:l}}function Dr(e,t,r=null){let n=String(t??"");return e.id==="home"?n==="/buyer":e.id==="favorites"?n==="/buyer/favorites":e.id==="history"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):e.id==="catalog"?n==="/"||n==="/buyer/cars"||ni(n,r):!1}function ni(e,t){try{let r=typeof t=="function"?t():"";if(!r)return!1;let n=i=>String(i||"/").replace(/\/+$/,"")||"/";return n(new URL(r,window.location.origin).pathname)===n(e)}catch{return!1}}function dt(){if(document.getElementById(Lr))return;let e=document.createElement("style");e.id=Lr,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${M("(min-width: 768px) and (max-width: 1023px)",`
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
      outline: 2px solid #1f5b60;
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
      color: #1f5b60;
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

    ${M("(min-width: 768px)",`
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
  `,document.head.append(e)}function Br(e=S.role()){if(e==="buyer"){let t=S.sessionUser(),r=Pt(t)||Y(t);return r?`/${encodeURIComponent(r)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=w.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return e==="partner"?"/login/mitra":"/"}var Or="pb-profile-menu-style",Oe="pb-profile-menu-root",Hr=264;function jr(e,{getUser:t,getRole:r,idPrefix:n="global"}){si();let i=`${n}_profile_menu`,o=null,a=null,s=!1,c=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",i);let l=()=>{if(o){d();return}p()};return e.addEventListener("click",l),{close:d,dispose(){d({restoreFocus:!1}),e.removeEventListener("click",l)}};function p(){let h=ai();o=document.createElement("div"),o.className="pb-profile-menu";let y=document.createElement("button");y.type="button",y.className="pb-profile-menu__backdrop",y.tabIndex=-1,y.setAttribute("aria-hidden","true"),y.addEventListener("click",()=>d()),a=m(),o.append(y,a),h.append(o),P(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>o?.classList.add("is-open")),v()?.focus({preventScroll:!0});let k=x=>b(x),_=()=>P(),u=()=>d({restoreFocus:!1});document.addEventListener("keydown",k,!0),window.addEventListener("resize",_,{passive:!0}),window.addEventListener("scroll",_,{passive:!0,capture:!0}),window.addEventListener("popstate",u),c=[()=>document.removeEventListener("keydown",k,!0),()=>window.removeEventListener("resize",_),()=>window.removeEventListener("scroll",_,{capture:!0}),()=>window.removeEventListener("popstate",u)]}function d({restoreFocus:h=!0}={}){o&&(c.forEach(y=>y()),c=[],o.remove(),o=null,a=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),h&&e.isConnected&&e.focus({preventScroll:!0}))}function m(){let h=t?.()??null,y=document.createElement("div");y.className="pb-profile-menu__panel";let k=document.createElement("span");k.className="pb-profile-menu__pointer",k.setAttribute("aria-hidden","true");let _=document.createElement("div");_.className="pb-profile-menu__who";let u=document.createElement("strong");u.className="pb-profile-menu__name",u.id=`${i}_name`,u.textContent=String(h?.name??"").trim()||"Akun saya";let x=document.createElement("span");x.className="pb-profile-menu__email",x.textContent=String(h?.email??"").trim();let g=document.createElement("div");g.className="pb-profile-menu__who-text",g.append(u),x.textContent&&g.append(x),_.append(ii(h),g);let L=document.createElement("div");L.id=i,L.className="pb-profile-menu__items",L.setAttribute("role","menu"),L.setAttribute("aria-labelledby",u.id);let V=Fr({id:`${n}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{d({restoreFocus:!1}),F("/profile")}}),N=document.createElement("div");N.className="pb-profile-menu__sep",N.setAttribute("role","separator");let R=Fr({id:`${n}_profile_menu_logout`,icon:"logout",label:s?"Memproses...":"Logout",danger:!0,onClick:()=>f(R)});return R.disabled=s,L.append(V,N,R),y.append(k,_,L),y}async function f(h){if(s)return;s=!0,h.disabled=!0,h.querySelector(".pb-profile-menu__label").textContent="Memproses...";let y=Br(r?.());try{await Dt.logout(),s=!1,d({restoreFocus:!1}),U("Logout berhasil.",{type:"success"}),F(y)}catch(k){s=!1,h.isConnected&&(h.disabled=!1,h.querySelector(".pb-profile-menu__label").textContent="Logout"),U(k?.message||"Logout gagal.",{type:"error"})}}function b(h){if(!a)return;let y=A(),k=y.indexOf(document.activeElement);if(h.key==="Escape"){h.preventDefault(),h.stopPropagation(),d();return}if(h.key==="Tab"){h.preventDefault(),d();return}if(h.key==="ArrowDown"||h.key==="ArrowUp"){if(h.preventDefault(),y.length===0)return;let _=h.key==="ArrowDown"?1:-1,u=k<0?0:(k+_+y.length)%y.length;y[u].focus();return}(h.key==="Home"||h.key==="End")&&(h.preventDefault(),y[h.key==="Home"?0:y.length-1]?.focus())}function A(){return a?[...a.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function v(){return A()[0]??null}function P(){if(!a||!e.isConnected)return;let h=e.getBoundingClientRect(),y=window.innerWidth||document.documentElement.clientWidth||0,k=12,_=Math.min(Hr,y-k*2),u=Math.max(k,y-k-_),x=Ur(h.right+4-_,k,u),g=Math.max(k,h.bottom+10),L=h.left+h.width/2,V=Ur(x+_-L-6,14,Math.max(14,_-26));a.style.setProperty("--pbpm-top",`${Math.round(g)}px`),a.style.setProperty("--pbpm-left",`${Math.round(x)}px`),a.style.setProperty("--pbpm-width",`${Math.round(_)}px`),a.style.setProperty("--pbpm-pointer-right",`${Math.round(V)}px`)}}function Fr({id:e,icon:t,label:r,danger:n=!1,onClick:i}){let o=document.createElement("button");o.type="button",o.id=e,o.className=`pb-profile-menu__item${n?" is-danger":""}`,o.setAttribute("role","menuitem");let a=document.createElement("span");a.className="pb-profile-menu__icon",a.append(C(t,{className:"block leading-none"}));let s=document.createElement("span");return s.className="pb-profile-menu__label",s.textContent=r,o.append(a,s),o.addEventListener("click",i),o}function ii(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",n=()=>{t.textContent=oi(e)};if(r){let i=document.createElement("img");i.src=r,i.alt="",i.addEventListener("error",n,{once:!0}),t.append(i)}else n();return t}function oi(e){let t=String(e?.name??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function Ur(e,t,r){return Math.min(Math.max(e,t),r)}function ai(){let e=document.getElementById(Oe);return e||(e=document.createElement("div"),e.id=Oe,document.body.append(e)),e}function si(){if(document.getElementById(Or))return;let e=document.createElement("style");e.id=Or,e.textContent=`
    #${Oe} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${Oe}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${Hr}px);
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
  `,document.head.append(e)}var li=/^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function ut(e,t=640){let r=String(e??"").trim();return t!==640&&t!==1280?r:li.test(r)?`${r}?w=${t}`:r}var Vr={elegant_gradient:"Elegant Gradient Hero",glassmorphism:"Glassmorphism Banner",minimal_product:"Minimal Product Highlight",full_image:"Full Image Banner"},Wr=!1;function Pa({sliders:e=[],fallback:t=null,idPrefix:r="sld",context:n="public",onNavigate:i=null,resolveCtaUrl:o=null}={}){let a=xi(e);if(!a.length)return typeof t=="function"?t():t;ki();let s=a[0],c=mt(s),l=["public","buyer"].includes(n)&&a.length>1,p=`${r}_slider_banner`,d=document.createElement("section");d.id=p,d.className=["pb-slider-banner",l?"pb-slider-side-peek":"",l?"pb-slider-layout-pending":"",`pb-slider-${c}`,`pb-slider-anim-${qr(s)}`,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].join(" "),d.dataset.ds=`${n}.slider.banner`,d.dataset.template=c;let m=document.createElement("section");m.className="pb-slider-track";let b=(l?[a[a.length-1],...a,a[0]]:a).map((T,O)=>{let z=document.createElement("section");return z.className="pb-slider-item",z.dataset.sliderItemIndex=String(l?Yr(O-1,a.length):O),z.append(ui(T,{idPrefix:r,onNavigate:i,resolveCtaUrl:o,count:a.length})),z});m.append(...b);let A=bi(a.length,0),v=0,P=l?1:0,h=null,y=null,k=()=>{window.clearTimeout(y),y=window.setTimeout(()=>_(0,!1),80)},_=(T=0,O=!0)=>{let z=b[P];if(!z)return;let je=l?(d.clientWidth-z.offsetWidth)/2:0;m.style.transition=O?"":"none",m.style.transform=`translate3d(${T+je-z.offsetLeft}px,0,0)`},u=(T,O="initial",z=!0,je=null)=>{v=Yr(T,a.length),P=je??(l?v+1:v);let kt=a[v],St=mt(kt),pn=O==="prev"?"pb-slider-direction-prev":O==="next"?"pb-slider-direction-next":O==="initial"?"pb-slider-initial-static":"";d.dataset.template=St,d.className=["pb-slider-banner",l?"pb-slider-side-peek":"",l&&d.classList.contains("pb-slider-layout-pending")?"pb-slider-layout-pending":"",`pb-slider-${St}`,`pb-slider-anim-${qr(kt)}`,pn,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].filter(Boolean).join(" "),b.forEach((Ee,We)=>{let Et=We===P,dn=l&&We===P-1,un=l&&We===P+1;Ee.classList.toggle("pb-slider-item-active",Et),Ee.classList.toggle("pb-slider-item-before-active",dn),Ee.classList.toggle("pb-slider-item-after-active",un),Ee.setAttribute("aria-hidden",Et?"false":"true")}),_(0,z),yi(A,v)},x=()=>{if(l){if(P===0){u(a.length-1,"initial",!1,a.length);return}P===a.length+1&&u(0,"initial",!1,1)}},g=()=>{let T=l?P+1:v+1;u(v+1,"next",!0,T)},L=()=>{let T=l?P-1:v-1;u(v-1,"prev",!0,T)},V=()=>{g(),R()},N=()=>{L(),R()},R=()=>{D(),!(a.length<=1)&&(h=window.setTimeout(()=>{g(),R()},5200))},D=()=>{h&&(window.clearTimeout(h),h=null)};A.addEventListener("click",T=>{let O=T.target?.closest?.("[data-slider-index]");if(!O)return;let z=Number(O.dataset.sliderIndex);u(z,z<v?"prev":"next",!0,l?z+1:z),R()}),hi(d,m,{enabled:a.length>1,slideCount:a.length,getActiveIndex:()=>v,onDrag:T=>_(T,!1),onSnapBack:()=>_(0,!0),onNext:V,onPrevious:N});let vt=l&&typeof ResizeObserver=="function"?new ResizeObserver(k):null;return vt?.observe(d),d.dispose=()=>{D(),window.clearTimeout(y),window.removeEventListener("resize",k),vt?.disconnect()},d.addEventListener("pb-slider:pause",D),d.addEventListener("pb-slider:resume",R),window.addEventListener("resize",k),m.addEventListener("transitionend",T=>{T.target!==m||T.propertyName!=="transform"||x()}),d.append(m,A),u(0,"initial",!1),l&&requestAnimationFrame(()=>{requestAnimationFrame(()=>{_(0,!1),d.classList.remove("pb-slider-layout-pending")})}),R(),d}function La(){return Object.entries(Vr).map(([e,t])=>({value:e,label:t}))}function Ra(){return[{value:"landing_hero",label:"Landing Hero"},{value:"buyer_home",label:"Buyer Home"},{value:"public_home",label:"Public Home"}]}function $a(){return[{value:"fade",label:"Fade"},{value:"slide",label:"Slide"},{value:"zoom",label:"Zoom"},{value:"rise",label:"Rise"},{value:"none",label:"None"}]}function ci(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-gradient-inner";let a=document.createElement("section");a.className="pb-slider-copy",a.append(bt("Promo utama","sparkles"),ce("h1","pb-slider-title",e.title||"Promo pilihan"),ce("p","pb-slider-description",e.description||e.body_text||"Konten promo terbaru tersedia untuk katalog pilihan."),ft(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}));let s=Fe(e,"pb-slider-image-panel");return o.append(a,s),o}function pi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-glass-inner";let a=Fe(e,"pb-slider-image-panel pb-slider-floating-media"),s=document.createElement("section");return s.className="pb-slider-glass-card",s.append(bt("Buyer banner","crown"),ce("h1","pb-slider-title",e.title||"Rekomendasi premium"),ce("p","pb-slider-description",e.description||e.body_text||"Banner personal untuk highlight terbaru."),ft(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o.append(a,s),o}function di(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");return o.className="pb-slider-inner pb-slider-minimal-inner",o.append(Fe(e,"pb-slider-image-panel pb-slider-product-media"),fi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o}function ui(e,t){let r=mt(e);return r==="full_image"?mi(e):r==="glassmorphism"?pi(e,t):r==="minimal_product"?di(e,t):ci(e,t)}function mi(e){let t=document.createElement("section");return t.className="pb-slider-inner pb-slider-full-image-inner",t.append(Fe(e,"pb-slider-full-image-panel")),t}function fi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=document.createElement("section");return i.className="pb-slider-copy pb-slider-product-copy",i.append(bt("Featured collection","tag"),ce("h1","pb-slider-title",e.title||"Pilihan unggulan"),ce("p","pb-slider-description",e.description||e.body_text||"Highlight produk terbaru dengan tampilan bersih."),ft(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),i}function Fe(e,t){let r=document.createElement("section");r.className=t;let n=_i(e.image_url);if(n){let i=document.createElement("img");i.src=n,i.alt=e.image_alt||e.title||"Slider image",i.loading="eager",i.className="pb-slider-image",r.append(i)}else r.append(C("car",{className:"pb-slider-placeholder-icon"}));return r}function ft(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=e.cta_text||"Lihat Detail",o=typeof n=="function"?String(n(e.cta_url||"",e)||"").trim():String(e.cta_url||"").trim(),a=Bt({label:i,variant:"primary",onClick:()=>{if(o){if(o.startsWith("#/")){let s=o.slice(1);r?r(s):F(s);return}if(o.startsWith("/")){r?r(o):F(o);return}if(te()){re();return}window.location.href=o}},designHook:"shared.button.primary"});return a.id=`${t}_slider_cta_button`,a.classList.add("pb-slider-cta"),a.append(C("arrowRight",{className:"block h-4 w-4 leading-none"})),a}function bt(e,t){let r=document.createElement("span");return r.className="pb-slider-pill",r.append(C(t,{className:"block h-3.5 w-3.5 leading-none"}),document.createTextNode(e)),r}function bi(e,t=0){let r=document.createElement("section");return r.className="pb-slider-dots",Array.from({length:Math.max(1,Math.min(Number(e||1),5))}).forEach((n,i)=>{let o=document.createElement("button");o.type="button",o.className=i===t?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",o.dataset.sliderIndex=String(i),o.setAttribute("aria-label",`Tampilkan slider ${i+1}`),o.setAttribute("aria-current",i===t?"true":"false"),r.append(o)}),r}function hi(e,t,{enabled:r,slideCount:n,getActiveIndex:i,onDrag:o,onSnapBack:a,onNext:s,onPrevious:c}){if(!r)return;let l=0,p=0,d=0,m=!1,f=!1,b=null,A=48,v=64;e.classList.add("pb-slider-swipeable");let P=u=>u?.closest?.("button,a,input,select,textarea"),h=(u,x,g)=>{P(g)||(m=!0,f=!1,l=u,p=x,d=u,e.dispatchEvent(new CustomEvent("pb-slider:pause")))},y=(u,x)=>{if(!m)return!1;let g=u-l,L=x-p;return d=u,!f&&Math.abs(L)>v&&Math.abs(L)>Math.abs(g)?(m=!1,a(),e.dispatchEvent(new CustomEvent("pb-slider:resume")),!1):Math.abs(g)<8?!1:(f=!0,t.classList.add("pb-slider-track-dragging"),o(gi(g,i(),n)),!0)},k=u=>{if(!m)return;m=!1,t.classList.remove("pb-slider-track-dragging");let x=d-l,g=u-p;if(Math.abs(x)<A||Math.abs(g)>v){a(),e.dispatchEvent(new CustomEvent("pb-slider:resume"));return}if(x<0){s();return}c()},_=()=>{m=!1,f=!1,t.classList.remove("pb-slider-track-dragging"),a(),e.dispatchEvent(new CustomEvent("pb-slider:resume"))};e.addEventListener("pointerdown",u=>{u.pointerType==="mouse"&&u.button!==0||(h(u.clientX,u.clientY,u.target),m&&e.setPointerCapture&&e.setPointerCapture(u.pointerId))}),e.addEventListener("pointermove",u=>{y(u.clientX,u.clientY)&&u.preventDefault()}),e.addEventListener("pointerup",u=>{k(u.clientY),e.hasPointerCapture?.(u.pointerId)&&e.releasePointerCapture(u.pointerId)}),e.addEventListener("pointercancel",u=>{_(),e.hasPointerCapture?.(u.pointerId)&&e.releasePointerCapture(u.pointerId)}),e.addEventListener("touchstart",u=>{if(b!==null||!u.changedTouches.length)return;let x=u.changedTouches[0];b=x.identifier,h(x.clientX,x.clientY,u.target)},{passive:!0}),e.addEventListener("touchmove",u=>{if(b===null)return;let x=Kr(u.changedTouches,b);x&&y(x.clientX,x.clientY)&&u.preventDefault()},{passive:!1}),e.addEventListener("touchend",u=>{if(b===null)return;let x=Kr(u.changedTouches,b);x&&(b=null,k(x.clientY))},{passive:!0}),e.addEventListener("touchcancel",()=>{b=null,_()},{passive:!0})}function Kr(e,t){return Array.from(e).find(r=>r.identifier===t)??null}function gi(e,t,r){let n=t<=0,i=t>=r-1;return n&&e>0||i&&e<0?e*.32:e}function yi(e,t){e.querySelectorAll("[data-slider-index]").forEach(r=>{let n=Number(r.dataset.sliderIndex)===Number(t);r.className=n?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",r.setAttribute("aria-current",n?"true":"false")})}function xi(e){return(Array.isArray(e)?e:[]).filter(Boolean).filter(t=>t.is_active!==!1).sort((t,r)=>Number(t.sort_order??0)-Number(r.sort_order??0)).slice(0,5)}function Yr(e,t){return t<=0?0:(Number(e)%t+t)%t}function mt(e){return Object.prototype.hasOwnProperty.call(Vr,e?.template_key)?e.template_key:"elegant_gradient"}function qr(e){let t=String(e?.animation_key||"fade");return["fade","slide","zoom","rise","none"].includes(t)?t:"fade"}function _i(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function ce(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}var wi="pb-slider-phone-scope",Jr="pb-slider-compact",vi=".pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner:not(.pb-slider-full-image-inner){grid-template-columns:minmax(0,1fr) 38%;grid-template-rows:minmax(0,1fr);align-items:stretch;align-content:stretch;gap:10px;padding:12px 12px 12px 14px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner.pb-slider-glass-inner{grid-template-columns:38% minmax(0,1fr);padding:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-image-panel{order:2;width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-image-panel{order:1}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-copy,.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-card{order:1;align-content:center;gap:5px;max-width:100%;min-height:0}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-glass-card{order:2;padding:8px 10px;border-radius:12px;box-shadow:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-pill{display:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-title{font-size:15px;line-height:1.12;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-description{font-size:10px;line-height:1.3;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 10px!important;font-size:10px!important}",Gr=".pb-slider-banner{aspect-ratio:16/6.4;border-radius:16px}.pb-slider-side-peek{border-radius:0}.pb-slider-item{flex-basis:78%;border-radius:12px}.pb-slider-item-before-active{border-radius:0 12px 12px 0}.pb-slider-item-after-active{border-radius:12px 0 0 12px}.pb-slider-item-active{border-radius:12px}.pb-slider-track{gap:10px}.pb-slider-context-buyer:not(.pb-slider-side-peek){aspect-ratio:auto;min-height:250px}.pb-slider-inner{grid-template-columns:minmax(0,58%) minmax(86px,42%);gap:9px;padding:12px}#pubcat_slider_banner .pb-slider-inner,#byr_slider_banner .pb-slider-inner{padding-top:9px;padding-bottom:9px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr);align-content:start;gap:7px;padding:11px 12px 28px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-inner,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-minimal-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr)}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-image-panel,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-media{order:1;min-height:0;aspect-ratio:16/7;width:100%;height:auto}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-copy,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-card,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-copy{order:2}.pb-slider-full-image-inner{padding:0}.pb-slider-glass-inner{grid-template-columns:minmax(86px,42%) minmax(0,58%)}.pb-slider-copy,.pb-slider-glass-card{gap:6px}.pb-slider-context-buyer .pb-slider-copy,.pb-slider-context-buyer .pb-slider-glass-card{gap:4px;max-width:100%}.pb-slider-title{font-size:13.3px;line-height:1.08}.pb-slider-context-buyer .pb-slider-title{font-size:11.6px;line-height:1.08;-webkit-line-clamp:2}.pb-slider-description{font-size:8.3px;line-height:1.32}.pb-slider-context-buyer .pb-slider-description{font-size:8px;line-height:1.25;-webkit-line-clamp:1}.pb-slider-pill{padding:4px 7px;font-size:8px}.pb-slider-context-buyer .pb-slider-pill{padding:3px 6px;font-size:8px}.pb-slider-glass-card{border-radius:14px;padding:10px}.pb-slider-context-buyer .pb-slider-glass-card{padding:8px}.pb-slider-image-panel{border-radius:14px}.pb-slider-full-image-panel{border-radius:inherit}.pb-slider-cta{min-height:30px!important;padding:5px 9px!important;font-size:8.3px!important}.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 8px!important;font-size:8px!important}.pb-slider-dots{bottom:8px}.pb-slider-dot{width:6px;height:6px}.pb-slider-dot-active{width:16px}";function ki(){if(Wr||typeof document>"u")return;Wr=!0;let e=document.createElement("style");e.id="pb-slider-banner-styles",e.textContent=`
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
    ${Ft("(max-width:640px)",Gr)}
    ${M("(min-width:641px) and (max-width:1023px)",".pb-slider-banner{aspect-ratio:16/7.2}.pb-slider-item{flex-basis:78%;border-radius:14px}.pb-slider-item-before-active{border-radius:0 14px 14px 0}.pb-slider-item-after-active{border-radius:14px 0 0 14px}.pb-slider-item-active{border-radius:14px}.pb-slider-track{gap:14px}.pb-slider-inner{padding:20px;gap:14px}#pubcat_slider_banner .pb-slider-inner{padding-top:15px;padding-bottom:15px}.pb-slider-title{font-size:19.9px}.pb-slider-description{font-size:10.8px}.pb-slider-glass-card{padding:15px}")}
    ${Ut(Gr,`:where(.${wi})`)}
    ${vi}
    @media (prefers-reduced-motion:reduce){.pb-slider-banner *{animation:none!important;transition:none!important}}
  `,document.head.append(e)}var Xr="pb-buyer-mobile-home-style",pe=2,nn="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function Wa({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:i=0,favoritesExpanded:o=!1,latest:a=[],latestLoading:s=!1,favoritesLoading:c=!1,favoritesFailed:l=!1,latestFailed:p=!1,search:d="",actions:m={}}={}){W();let f=document.createElement("section");f.id="byrm_page",f.className="byrm",f.dataset.ds="buyer.dashboard.mobile";let b=document.createElement("section");if(b.className="byrm-top",b.append(an({search:d,actions:m,withFilter:!1})),r){let v=document.createElement("section");v.className=`byrm-slider ${Jr}`,v.append(r),b.append(v)}let A=document.createElement("section");return A.className="byrm-body",A.append(Ci({cars:n,total:i,expanded:o,searching:!!d,loading:c,failed:l,actions:m}),Ni({cars:a,loading:s,searching:!!d,failed:p,actions:m})),f.append(on({user:e,showroom:t,actions:m}),b,A),f}var ke=Object.freeze({});function Se(e,t){return t?e&&e!==ke&&e.id===t.id?e:t:e??ke}function ht(e){return W(),on(e)}function Ka(e){return W(),an(e)}function Ya(e){return W(),yt(e)}function qa(e,t,r){return W(),xt(e,t,r)}function Ga(e=pe){return W(),gt(e)}function gt(e){let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function Va(e){return W(),de(e)}function Ja({id:e="",title:t="",subtitle:r=""}={}){W();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,n.append(i),r){let o=document.createElement("p");o.className="byrm-title__note",o.textContent=r,n.append(o)}return n}function Xa({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){W();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let o=document.createElement("section");if(o.className="byrm-filters__scroll",e.forEach(a=>o.append(Si(a))),t&&o.append(t),i.append(o),n){let a=document.createElement("button");a.id="byrm_filter_button",a.type="button",a.className="byrm-filters__open",a.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let s=document.createElement("span");if(s.className="byrm-filters__open-icon",s.append(C("filter")),r){let l=document.createElement("span");l.className="byrm-search__badge",l.textContent=String(r),s.append(l)}let c=document.createElement("span");c.textContent="Filter",a.append(s,c),a.addEventListener("click",()=>n()),i.append(a)}return i}function Si({id:e,label:t,value:r="",options:n=[],onChange:i}){let o=document.createElement("label");o.className=r?"byrm-select byrm-select--active":"byrm-select";let a=document.createElement("select");a.id=e,a.className="byrm-select__input",a.setAttribute("aria-label",t);let s=document.createElement("option");s.value="",s.textContent=t,a.append(s);let c=n.map(([d])=>String(d));(r&&!c.includes(String(r))?[[r,String(r)],...n]:n).forEach(([d,m])=>{let f=document.createElement("option");f.value=String(d),f.textContent=m,a.append(f)}),a.value=String(r??""),a.addEventListener("change",()=>i?.(a.value));let p=document.createElement("span");return p.className="byrm-select__caret",p.setAttribute("aria-hidden","true"),p.append(C("chevron-down")),o.append(a,p),o}function Za({transaction:e={},status:t=null,onOpen:r=null}={}){W();let n={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let o=document.createElement("span");o.className="byrm-history__media";let a=document.createElement("img");a.src=ut(sn(n),640)||He(),a.alt=ee(n),a.loading="lazy",a.addEventListener("error",()=>{a.src=He()},{once:!0}),o.append(a);let s=document.createElement("span");s.className="byrm-history__body";let c=document.createElement("span");c.className="byrm-history__code",c.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let l=document.createElement("span");l.className="byrm-history__title",l.textContent=ee(n);let p=document.createElement("span");p.className="byrm-card__meta";let d=/^\d{4}/.exec(String(n.registration_date??""))?.[0];d&&p.append(Ue("settings",d));let m=Number(n.mileage_km??0);m>0&&p.append(Ue("gauge",`${m.toLocaleString("id-ID")} KM`));let f=document.createElement("span");f.className="byrm-history__price",f.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let b=document.createElement("span");b.className="byrm-history__foot";let A=document.createElement("span");if(A.className="byrm-history__date",A.append(C("calendar"),document.createTextNode(Ei(e.created_at))),b.append(A),t?.label){let v=document.createElement("span");v.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,v.textContent=t.label,b.append(v)}return s.append(c,l,p,f,b),i.append(o,s),i}function Ei(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function on({user:e,showroom:t,actions:r,nav:n=null,brandLabel:i=""}){let o=document.createElement("header");if(o.id="byr_profile_header",o.className="byrm-header",o.dataset.ds="buyer.dashboard.profile_header",t==null)return o.classList.add("byrm-header--pending"),o.setAttribute("aria-busy","true"),o;let a=Tt(t?.headerColor);a&&(o.style.setProperty("--byrm-header-bg",Mt(a)),o.style.setProperty("--byrm-header-fg",zt(a)));let s=document.createElement("button");if(s.id="byrm_brand_button",s.type="button",s.className="byrm-brand",s.setAttribute("aria-label",i||(t?.name?`Katalog ${t.name}`:"Katalog showroom")),s.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let l=document.createElement("img");l.className="byrm-brand__logo",l.src=_t(t.logoUrl),l.alt=t.name||"Logo showroom",l.addEventListener("error",()=>{l.replaceWith(...Zr(t))},{once:!0}),s.append(l)}else s.append(...Zr(t));let c=document.createElement("section");if(c.className="byrm-header__actions",e)c.append(Ir({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),Ai({user:e,actions:r}));else{let l=document.createElement("button");l.id="byrm_login_button",l.type="button",l.className="byrm-login",l.textContent="Masuk",l.addEventListener("click",()=>r.login?.()),c.append(l)}return o.append(...[s,n,c].filter(Boolean)),o}function Zr(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(C("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function Ai({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let r=jr(t,{getUser:()=>S.user()??e,getRole:()=>S.role(),idPrefix:"byrm"});t.dispose=()=>r.dispose();let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let i=document.createElement("img");i.src=_t(n),i.alt="Avatar buyer",i.addEventListener("error",()=>{t.textContent=tn(e)},{once:!0}),t.append(i)}else t.textContent=tn(e);return t}function an({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:i=!0}){let o=document.createElement("form");o.id="byrm_search_form",o.className="byrm-search",o.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder=n,a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label",n);let s=document.createElement("button");if(s.id="byrm_search_button",s.type="submit",s.className="byrm-search__button",s.setAttribute("aria-label","Cari"),s.append(C("search")),o.addEventListener("submit",c=>{c.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),o.append(a),t.openFilter&&i){let c=document.createElement("button");if(c.id="byrm_filter_button",c.type="button",c.className="byrm-search__button byrm-search__button--filter",c.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),c.append(C("filter")),r){let l=document.createElement("span");l.className="byrm-search__badge",l.textContent=String(r),c.append(l)}c.addEventListener("click",()=>t.openFilter()),o.append(c)}return o.append(s),o}function Ci({cars:e,total:t,expanded:r,searching:n,loading:i=!1,failed:o=!1,actions:a}){let s=yt({id:$r,title:"Mobil Favoritmu",linkLabel:t>pe&&!n?a.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:a.openFavorites??a.toggleFavorites});if(!t&&i)return s.setAttribute("aria-busy","true"),s.append(gt(pe)),s;if(!t&&o)return s.append(de(nn)),s;if(!t)return s.append(de("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),s;if(!e.length)return s.append(de("Tidak ada mobil favorit yang cocok dengan pencarian.")),s;let c=r||n?e:e.slice(0,pe);return s.append(xt("byrm_favorites_grid",c,a)),s}function Ni({cars:e,loading:t,searching:r,failed:n=!1,actions:i}){let o=yt({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});return t&&!e.length?(o.append(gt(pe)),o):!e.length&&n?(o.append(de(nn)),o):e.length?(o.append(xt("byrm_latest_grid",e.slice(0,pe),i)),o):(o.append(de(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),o)}function yt({id:e,title:t,linkLabel:r,onLink:n}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let a=document.createElement("h2");if(a.className="byrm-section__title",a.textContent=t,o.append(a),r){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${r} >`,s.addEventListener("click",()=>n?.()),o.append(s)}return i.append(o),i}function xt(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(i=>n.append(Ii(i,r))),n}function Ii(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${ee(e)}, ${en(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let i=document.createElement("img");if(i.src=ut(sn(e),640)||He(),i.alt=ee(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=He()},{once:!0}),n.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let b=document.createElement("span");b.className="byrm-card__sold",b.textContent="Terjual",n.append(b)}else if(t.showPromo&&Qr(e)>0){let b=document.createElement("span");b.className="byrm-card__sold byrm-card__promo",b.textContent=`Promo ${Qr(e)}%`,n.append(b)}let o=document.createElement("span");o.className="byrm-card__body";let a=document.createElement("span");a.className="byrm-card__title",a.textContent=ee(e);let s=document.createElement("span");s.className="byrm-card__meta";let c=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];c&&s.append(Ue("settings",String(c)));let l=Number(e.mileage_km??0);l>0&&s.append(Ue("gauge",`${l.toLocaleString("id-ID")} KM`));let p=document.createElement("span");if(p.className="byrm-card__price",p.textContent=en(e),o.append(a,s,p),r.append(n,o),!t.toggleFavorite)return r;let d=document.createElement("section");d.className="byrm-card-wrap";let m=!!t.isFavorite?.(e),f=document.createElement("button");return f.id=`byrm_car_${e.id??"unknown"}_favorite`,f.type="button",f.className=m?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",f.setAttribute("aria-pressed",m?"true":"false"),f.setAttribute("aria-label",m?`Hapus ${ee(e)} dari favorit`:`Simpan ${ee(e)} ke favorit`),f.append(C("heart")),f.addEventListener("click",b=>{b.preventDefault(),b.stopPropagation(),t.toggleFavorite(e)}),d.append(r,f),d}function Qr(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function Ue(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(C(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function de(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function ee(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function en(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function sn(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return _t(n)}function _t(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function He(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function tn(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function W(){if(document.getElementById(Xr))return;let e=document.createElement("style");e.id=Xr,e.textContent=`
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

    ${M("(min-width: 640px)",`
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

    /* ".byrm" di depan: aturan HP slider (min-height 250px untuk satu
       slider) sama kuatnya dan bisa termuat sesudah gaya ini bila slider
       datang belakangan; tanpa ini tinggi banner berganti 144/250 px. */
    .byrm .byrm-slider .pb-slider-banner {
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
    ${M("(min-width: 768px)",`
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
    ${M("(min-width: 768px)",`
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

    ${M("(min-width: 768px) and (max-width: 1023px)",`
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${M("(min-width: 1100px)",`
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var ln="pb-buyer-mobile-themed-bar-style",wt={path:null,showroom:null};function os({id:e="",actions:t={},flush:r=!1}={}){cn();let n=document.createElement("section");n.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(n.id=e);let i=S.user(),o=Ce(i),a=s=>{n.querySelectorAll("*").forEach(c=>c.dispose?.()),n.replaceChildren(ht({user:i??{},showroom:s,actions:t}))};return wt.path===o?(a(Se(null,wt.showroom)),n):(a(null),fr().then(s=>{wt={path:o,showroom:s},a(Se(null,s))}).catch(()=>a(ke)),n)}function as({id:e="",actions:t={},flush:r=!1,source:n,brandLabel:i=""}={}){cn();let o=document.createElement("section");o.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(o.id=e);let a=S.user(),s=l=>{o.querySelectorAll("*").forEach(p=>p.dispose?.()),o.replaceChildren(ht({user:a??{},showroom:l,actions:t,brandLabel:i}))},c=n?.cached?.();return c!==void 0?(s(Se(null,c)),o):(s(null),Promise.resolve(n?.load?.()).then(l=>s(Se(null,l))).catch(()=>s(ke)),o)}function cn(){if(document.getElementById(ln))return;let e=document.createElement("style");e.id=ln,e.textContent=`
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
    ${M("(min-width: 768px)",`
      .byrm.byrm-bar { display: none; }
    `)}
  `,document.head.append(e)}export{Ri as a,Ti as b,Ze as c,F as d,Fi as e,Jt as f,Q as g,dr as h,q as i,K as j,G as k,gr as l,le as m,xr as n,jn as o,_r as p,Ir as q,Br as r,jr as s,zn as t,ot as u,fr as v,xo as w,_o as x,Pr as y,$r as z,pa as A,qn as B,da as C,Pa as D,La as E,Ra as F,$a as G,wi as H,Jr as I,ut as J,Wa as K,ke as L,Se as M,ht as N,Ka as O,Ya as P,qa as Q,Ga as R,Va as S,Ja as T,Xa as U,Za as V,os as W,as as X};
