import{a as et,b as ot}from"./chunk-ADHWTGWS.js";import{a as rt,b as it}from"./chunk-ZXGABZYQ.js";import{b as nt}from"./chunk-UPQJYSYQ.js";import{b as tt}from"./chunk-KVXMNHWO.js";import{a as Je,b as Ie,c as Re,d as me,e as Qe,g as Xe,h as W,j as te,k as ne,m as Ze,o as y,v as Pe}from"./chunk-JOUML6VH.js";import{a as Ne}from"./chunk-DFA2SNUK.js";import{a as Ce,e as Ee}from"./chunk-GOIFOI7T.js";import{b as d,f as L,j as Ge,l as Ye,m as de,t as b}from"./chunk-ISD63HKT.js";import{c as N}from"./chunk-XX6NXZGY.js";import{a as Ve}from"./chunk-S3RRST75.js";function Xt(e,t){return e[t]||e.default||null}function st(e){return new Set(Object.values(e))}function Gn({locationRef:e=window.location,windowRef:t=window}={}){let n=at({locationRef:e}),o=()=>at({locationRef:e});return t.addEventListener("popstate",o),{redirected:n,dispose:()=>t.removeEventListener("popstate",o)}}function at({locationRef:e=window.location}={}){let t=Ce();if(!t.default)return!1;let n=Ee(e.hostname||e.host);if(!st(t).has(n))return!1;let o=sn(e);if(o==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let r=on(t,n);if(o==="/"&&r!==null)return $e(e,n,r),!0;let i=lt(t,n);if(i&&tn({locationRef:e,path:o,host:n,role:i}))return!0;let a=`${e.search??""}${e.hash??""}`,s=Le(`${o}${a}`,{locationRef:e,peta:t,currentHost:n});return s?(e.replace(s),!0):!1}function Le(e,{locationRef:t=window.location,peta:n=Ce(),currentHost:o=Ee(t.hostname||t.host)}={}){if(!n.default||!st(n).has(o))return null;let r=e.startsWith("/")?e:`/${e}`,i=r.search(/[?#]/),a=i===-1?r:r.slice(0,i),s=i===-1?"":r.slice(i);if(a==="/admin/tasks")return`${t.protocol}//${n.default}/tasks`;let c=lt(n,o);if(c)return en(c,a)||ct(c,a)||nn(a)?null:`${t.protocol}//${n.default}${a}${s}`;let l=rn(a),u=l?Xt(n,l):null;return!u||u===o?null:`${t.protocol}//${u}${a}${s}`}function $e(e,t,n){e.replace(`${e.protocol}//${t}${n}`)}function lt(e,t){return Object.keys(e).find(n=>n!=="default"&&e[n]===t)??null}var Zt={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function en(e,t){return(Zt[e]??[]).some(n=>t===n||t.startsWith(`${n}/`))}function ct(e,t){return t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function tn({locationRef:e,path:t,host:n,role:o}){return t.startsWith("/google-login/")?ct(o,t)?!1:($e(e,n,`/google-login/${o}`),!0):t.startsWith("/login/")&&t!==`/login/${o}`?($e(e,n,`/login/${o}`),!0):!1}function nn(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function on(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":null}function rn(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e.startsWith("/google-login/")||e.startsWith("/login/")?an(e):null}function an(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":null}function sn(e){let n=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}function Jn(e,t){let n=null,o=null,r=()=>n?Promise.resolve(n):(o??(o=Promise.resolve().then(e).then(a=>{let s=a?.[t];if(typeof s!="function")throw new Error(`Halaman ${t} tidak ditemukan di modulnya.`);return n=s,s}).catch(a=>{throw o=null,a})),o),i=(...a)=>{if(!n)throw new Error(`Halaman ${t} dipanggil sebelum kodenya dimuat.`);return n(...a)};return i.load=r,i.isLoaded=()=>!!n,i}function Me(e){return typeof e?.load=="function"?e.load:typeof e?.page?.load=="function"?e.page.load:null}var ut="projectB:page-code-reload",ln=60*1e3;function z(e){let t=cn(e);if(!Ye(t)){de();return}let n=Le(t);if(n){window.location.replace(n);return}let o=window.location.pathname+window.location.search;t!==o&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function cn(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function no(e=document){let t=n=>{if(n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey)return;let o=n.target.closest?.("a[href]");if(!o||o.target&&o.target!=="_self"||o.hasAttribute("download"))return;let r=o.getAttribute("href")||"";if(r.startsWith("#/")){n.preventDefault(),z(r);return}if(r===""||r==="#"){n.preventDefault();return}let i;try{i=new URL(o.href,window.location.href)}catch{return}i.origin!==window.location.origin||i.pathname===window.location.pathname&&i.search===window.location.search&&i.hash||(n.preventDefault(),z(i.pathname+i.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function un(e,t=null){if(!Array.isArray(e))return e??"public";let n=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(n)?n:e[0]??"public"}var pt=class{constructor({outlet:t,store:n,preloadManager:o,bus:r,notFound:i=null,guard:a=null,resolveMissing:s=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=c,this.outletResolver=t,this.store=n,this.preloadManager=o,this.bus=r,this.notFound=i,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){z(t)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let t=this.navigationSeq;b.beginNavigation();let n=this.location(),o=this.match(n.path);if(!o&&typeof this.resolveMissing=="function")try{await this.resolveMissing(n.path)&&(o=this.match(n.path))}catch(x){console.error("Gagal memuat modul rute secara malas.",x)}let r=o?.route??null,i=o?.params??{},a=this.guard?.({route:r,params:i,location:n,router:this,store:this.store,bus:this.bus})??{type:"allow",route:r},s=a.route??r,c=a.params??i;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let l=s?null:this.resolveArea?.(n.path)??null,u={name:s?.name??null,path:n.path,params:c,query:n.query,route:s,requestedRoute:r,area:l,access:a,store:this.store,router:this,bus:this.bus},[,h]=await Promise.all([this.ensureRoleSnapshot(s,l),this.loadRoutePage(s,n)]);if(t!==this.navigationSeq||!h)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:u.name,path:u.path,params:u.params,query:u.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:l?{name:null,path:n.path,shell:l.shell??"app",role:l.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",u);let v=this.jalurTampil!==n.path;if(this.jalurTampil=n.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(u),u),this.pulangkanGulir(v),this.bus?.emit("route:mounted",u);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(u),u),this.pulangkanGulir(v),this.bus?.emit("route:mounted",u),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,u).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",u):null).catch(x=>this.bus?.emit("route:hydrate-error",{error:x,route:s,context:u}))}pulangkanGulir(t){let n=this.gulirDitahan;this.gulirDitahan=!1,!(!t||n)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,n){let o=this.outlet(),r=dn(t);r.__workingStateKey=n.route?.workingStateKey??null,r.__routeName=n.route?.name??null,this.activePage=r,await this.call(r,"bootstrap",n);let i=await r.mount(n);o.replaceChildren(i),await this.call(r,"bindEvents",n)}async loadRoutePage(t,n){let o=Me(t);if(!o)return!0;try{return await o(),!0}catch(i){console.error(`Gagal memuat kode halaman ${t?.name??""}.`,i)}let r=`${n?.path??"/"}${window.location.search??""}`;return pn(r)||this.bus?.emit("route:page-load-error",{route:t,path:n?.path??null}),!1}prefetchNextPages(t){let n=t?.prefetch;try{n=typeof n=="function"?n():n}catch{return}if(!Array.isArray(n)||!n.length)return;let o=()=>n.forEach(r=>{Me({page:r})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(o,{timeout:1200}):window.setTimeout(o,600)}async ensureRoleSnapshot(t,n=null){if(!this.preloadManager)return null;if(!t)return n?.role&&n.role!=="public"?(this.preloadManager.ensureBackground(n.role),null):n?null:this.preloadManager.boot("public");let o=un(t.role,this.store);if(o==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let i=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");i&&i!=="public"&&this.preloadManager.ensureBackground(i)}return null}let r=t.preload?.snapshot;return Array.isArray(r)?this.preloadManager.ensureForRoute(o,r):this.preloadManager.boot(o)}async call(t,n,o={}){typeof t?.[n]=="function"&&await t[n](o)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",n=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(n))}}match(t){for(let n of this.routes){let o=t.match(n.pattern);if(o)return{route:n,params:o.groups??{}}}return null}compile(t){let n=this.normalize(t),o=[],r=n.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(i,a)=>(o.push(a),`__PARAM_${o.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(i,a)=>`(?<${o[Number(a)]}>[^/]+)`);return new RegExp(`^${r}$`)}normalize(t){let n=`/${String(t||"/").replace(/^#?\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function pn(e){try{let t=JSON.parse(window.sessionStorage.getItem(ut)||"null");if(t?.target===e&&Date.now()-Number(t.at??0)<ln)return!1;window.sessionStorage.setItem(ut,JSON.stringify({target:e,at:Date.now()}))}catch{return!1}return window.location.assign(e),!0}function dn(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}var M="modules.public.context",dt={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},A={get(){return d.get(M,{...dt})},current(){return this.get()},activeAffiliate(){return d.get(`${M}.affiliate`,null)},activeShowroom(){return d.get(`${M}.showroom`,null)},isAffiliateActive(){return d.get(`${M}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return d.get(`${M}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return d.get(`${M}.invalidSlug`,"")},setAffiliate(e){d.patchState(M,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){d.patchState(M,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){d.patchState(M,{...dt,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){d.patchState(M,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function mt(e,t="",n=""){let r=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(r.length<2||["af","a"].includes(r[0].toLowerCase()))return"";let[i,,...a]=r,s=String(n??"").trim()?encodeURIComponent(String(n).trim()):i,c=String(t??""),l=c&&!c.startsWith("?")?`?${c}`:c;return`/${[s,...a].join("/")}${l}`}var Y=["icon","shortcut icon","apple-touch-icon"],ft=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),wt=new RegExp(`^(?:${Je.join("|")})$`),q=null,G=null,K=null,fe="",j=null,he=null,ge="",ht="",oe=null,gt="",Te=null;function mn(e){let t=typeof window<"u"?window.location.pathname:"";return bt(t,e)||bt(me(),e)}function bt(e,t){let[n="",o=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(r=>{try{return decodeURIComponent(r).toLowerCase()}catch{return r.toLowerCase()}});return!n||o!==t||n==="af"||n==="a"||wt.test(n)?"":n}function T(e){let t=String(e?.showroom?.icon_url??"").trim(),n=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!n||(q===null&&(q={title:document.title,icons:Object.fromEntries(Y.map(o=>[o,document.head.querySelector(`link[rel="${o}"]`)?.getAttribute("href")??null]))}),G=e?.id??null,n&&(document.title=n),t&&Y.forEach(o=>_e(o,t)))}function be(){q!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(q.title):q.title,Y.forEach(e=>{let t=q.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(n=>n.remove()):_e(e,t)}),q=null,G=null)}function _e(e,t){let n=`link[rel="${e.replace(/"/g,'\\"')}"]`,o=document.head.querySelectorAll(n),r=o[0];r?o.forEach((i,a)=>a>0&&i.remove()):(r=document.createElement("link"),r.rel=e,document.head.append(r)),r.href=t}var F={restore(){return A.setDefault(),null},current(){return A.current()},activeAffiliate(){return A.activeAffiliate()},activeShowroom(){return A.activeShowroom()},isAffiliateActive(){return A.isAffiliateActive()},invalidSlug(){return A.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let n=String(e??"").trim().toLowerCase();if(!n)return this.clear(),null;let o=String(t.showroomSlug??mn(n)).trim().toLowerCase(),r=this.activeAffiliate(),i=String(r?.showroom?.slug??"").toLowerCase();if(r?.slug?.toLowerCase?.()===n&&r.sellerUserId&&(!o||!i||i===o))return r.showroom&&T({id:r.showroom.id,showroom:r.showroom}),Re(r.slug,r.showroom?.slug??""),ne(y.user()),r;let a=await et.validateReferralCode(n,{...t,showroomSlug:o});if(t.isStale?.())return null;if(!a?.is_valid||!a?.affiliate_id||!a?.seller_user_id)return Te=a?.affiliate_id?{slug:n,showroomSlug:String(a?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(n),null;Te=null;let s={id:Number(a.affiliate_id),slug:a.referral_code??n,sellerUserId:Number(a.seller_user_id),contactWhatsapp:a.contact_whatsapp??a?.affiliate?.phone_number??a?.showroom?.phone_number??a?.seller?.phone_number??"",profile:a.affiliate??null,seller:a.seller??null,showroom:a.showroom??null,isActive:a.showroom?.is_active!==!1};return A.setAffiliate(s),s.showroom?T({id:s.showroom.id,showroom:s.showroom}):G!==null&&be(),Re(s.slug,s.showroom?.slug??""),ne(y.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(oe)return oe;let e=Qe(),t=me(),n=()=>y.role()==="buyer"&&we(window.location.pathname);if(!e||t===gt||!n())return Promise.resolve(null);let o=()=>!!(this.activeAffiliate()||this.activeShowroom())||me()!==t||!n();return oe=this.activateAffiliateBySlug(e,{isStale:o}).then(r=>(!r&&!o()&&(gt=t),r)).catch(()=>null).finally(()=>{oe=null}),oe},async activateShowroomBySlug(e,t={}){let n=String(e??"").trim().toLowerCase();if(!n)return this.clear(),null;let o=this.activeShowroom();if(o?.slug?.toLowerCase?.()===n&&o.sellerUserId)return T(o),Ie(o.slug),ne(y.user()),o;let r=await te.validateSlug(n,t);if(!r?.is_valid||!r?.seller_user_id)return this.clearInvalidSlug(n),null;let i={id:Number(r.showroom?.id??0),slug:r.slug??r.showroom?.slug??n,sellerUserId:Number(r.seller_user_id),contactWhatsapp:r.contact_whatsapp??r?.showroom?.phone_number??r?.seller?.phone_number??"",seller:r.seller??null,showroom:r.showroom??null,isActive:r.showroom?.is_active!==!1};return A.setShowroom(i),T(i),Ie(i.slug),ne(y.user()),i},clear(){G!==null&&be(),A.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(y.role()!=="buyer"||!we(e))return Promise.resolve(null);let t=y.user(),n=W(t);if(!n)return Promise.resolve(null);let o=this.activeShowroom();if(o?.slug?.toLowerCase?.()===n)return fe=n,j=o,T(o),Promise.resolve(o);let r=this.activeAffiliate();if(r?.showroom?.slug?.toLowerCase?.()===n){let a={id:r.showroom.id,showroom:r.showroom};return fe=n,j=a,T(a),Promise.resolve(a)}if(fe===n&&j)return T(j),Promise.resolve(j);if(ge===n&&he)return he;if(ht===n)return Promise.resolve(null);fe=n,j=null,ht=n,ge=n;let i=te.validateSlug(n).then(a=>{let s=y.user(),c=W(s);if(y.role()!=="buyer"||c!==n||!we(window.location.pathname)||!a?.is_valid||!a?.seller_user_id||!a?.showroom)return null;let l={id:Number(a.showroom.id??0),slug:a.slug??a.showroom.slug??n,sellerUserId:Number(a.seller_user_id),showroom:a.showroom,isActive:a.showroom.is_active!==!1};return j=l,T(l),l}).catch(()=>null).finally(()=>{ge===n&&(he=null,ge="")});return he=i,i},syncBrandingFromPath(e=""){let t=String(e??""),n=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&n==="/daftar-showroom"){G!==null&&be(),(A.activeShowroom()||A.activeAffiliate())&&A.setDefault(),fn();return}if(hn(),we(n)&&y.role()==="buyer"){let s=W(y.user()),c=this.activeShowroom(),l=this.activeAffiliate();c&&(!s||c.slug?.toLowerCase?.()===s)?T(c):l?.showroom&&(!s||l.showroom.slug?.toLowerCase?.()===s)?T({id:l.showroom.id,showroom:l.showroom}):this.syncBuyerShowroomBranding(n);return}if(this.isCustomDomainShowroomPath(t))return;let r=/^\/(?:showrooms|s|af|a)\//.test(t),i=t.match(/^\/([^/]+)/),a=!!i&&!wt.test(i[1]);r||a||(G!==null&&be(),(A.activeShowroom()||A.activeAffiliate())&&A.setDefault())},clearInvalidSlug(e){A.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),n=Te;if(!t||!e.params?.marketingSlug||n?.slug!==t||this.customDomainShowroomSlug())return!1;let o=mt(window.location.pathname,window.location.search,n.showroomSlug);return o?(window.location.replace(o),await new Promise(r=>setTimeout(r,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let n=String(e.path??""),o=this.customDomainShowroomSlug();if(o&&this.isCustomDomainShowroomPath(n))return o;let r=String(e.params?.slug??"").trim().toLowerCase();if(!r)return"";let i=n.startsWith(`/showrooms/${r}`)||n.startsWith(`/s/${r}`)||n===`/${r}`||n.startsWith(`/${r}/`),a=t.includes("showroom");return i||a?r:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let n=this.activeShowroom();return n?.id?{...e,showroom_id:n.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let n=this.activeShowroom();if(n?.contactWhatsapp)return{phone:n.contactWhatsapp,label:n.showroom?.name?`Showroom ${n.showroom.name}`:"Showroom",showroomSlug:n.slug??n.showroom?.slug??""};let o=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return o?{phone:o,label:"Listing"}:{phone:Ve.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let n=this.activeShowroom();return n?.slug?`/${encodeURIComponent(n.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),n=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!n&&Number(n.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let r=String(e.showroom_slug??"").trim();return r?`/${encodeURIComponent(r)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let n=this.activeShowroom();return n?.slug?`/${encodeURIComponent(n.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function we(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function fn(){K===null&&(K={title:document.title,icons:Object.fromEntries(Y.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",ft&&Y.forEach(e=>_e(e,ft))}function hn(){K!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(K.title):K.title,Y.forEach(e=>{let t=K.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(n=>n.remove()):_e(e,t)}),K=null)}function V(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([o,r])=>{r!=null&&r!==""&&t.set(o,r)});let n=t.toString();return n?`?${n}`:""}var J={async snapshot(e={},t={}){let n=await b.get(`/notifications/snapshot${V(e)}`,t);return{unread_count:n.data?.unread_count??0,items:n.data?.items??[]}},async list(e={},t={}){let n=await b.get(`/notifications${V(e)}`,t);return{items:n.data?.items??[],next_cursor:n.data?.next_cursor??null,unread_count:n.data?.unread_count??0}},async markRead(e,t={}){let n=await b.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:n.data?.id??e,is_read:!!n.data?.is_read,read_at:n.data?.read_at??null,unread_count:n.data?.unread_count??0}},async markAllRead(e={}){let t=await b.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var Oe="modules.notifications",_t=5,B=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),_={get(){return gn(),d.get(Oe,Q())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),n=xt(t),o=kt(ve(e.items).slice(0,_t),t,n);return I({...t,unreadCount:St(e,t,n),items:o,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:n=null}={}){let o=this.get(),r=xt(o),i=ve(e.items),a=t?De(o.workingItems??[],i):i,s=kt(a,o,r);return I({...o,unreadCount:St(e,o,r),workingItems:s,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:n??o.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let n=We(e.status??this.get().activeFilter??"all"),o=e.cursor??null;this.setLoading(!0);try{let r=await J.list({...e,status:n},t);return this.hydrate(r,{append:!!o,filter:n})}catch(r){throw this.setError(r),r}},setLoading(e){I({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){I({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:vn(e)},"notifications:error")},applyMarkRead(e,t=re()){let n=this.get(),o=String(e),r=vt(n.items,o)||vt(n.workingItems,o);I({...n,unreadCount:r?Math.max(0,Number(n.unreadCount??0)-1):Number(n.unreadCount??0),items:ye(n.items,o,t),workingItems:ye(n.workingItems,o,t),markingIds:{...n.markingIds??{},[o]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let n=this.get(),o=String(e),r={...n.markingIds??{}};delete r[o];let i=t.read_at??t.readAt??re();return I({...n,unreadCount:Ue(t.unread_count,t.unreadCount,n.unreadCount,0),items:ye(n.items,o,i),workingItems:ye(n.workingItems,o,i),markingIds:r,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let n=String(e??"");if(!n)return this.get();let o=this.get();if(_n(o,n)?.isRead)return o;this.applyMarkRead(n);try{let i=await J.markRead(n,t);return this.completeMarkRead(n,i)}catch(i){throw this.restore(o,"notifications:mark-read-rollback"),this.setError(i),i}},applyMarkAllRead(e=re()){let t=this.get();I({...t,unreadCount:0,items:Be(t.items,e),workingItems:Be(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return I({...t,unreadCount:Ue(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let n=await J.markAllRead(e);return this.completeMarkAllRead(n)}catch(n){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(n),n}},restore(e,t="notifications:rollback"){I(e??Q(),t)},pushNotification(e){let t=At(e);if(!t.id)return this.get();let n=this.get(),o=yt(n.items,t.id),r=yt(n.workingItems,t.id),i=!o&&!r&&!t.isRead?1:0,a=De([t],n.items??[]).slice(0,_t),s=wn(t,n.activeFilter)?De([t],n.workingItems??[]):n.workingItems??[];return I({...n,unreadCount:Math.max(0,Number(n.unreadCount??0)+i),items:a,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){I(Q(),"notifications:reset")},subscribe(e){return d.subscribe((t,n)=>{e(t.modules?.notifications??Q(),n)})}};function gn(){d.get(Oe,void 0)===void 0&&I(Q(),"notifications:init")}function I(e,t){d.patchState(Oe,bn(e),t)}function Q(){return{unreadCount:B.unreadCount,items:[],workingItems:[],nextCursor:B.nextCursor,activeFilter:B.activeFilter,isHydrated:B.isHydrated,isLoading:B.isLoading,isMarkingAllRead:B.isMarkingAllRead,markingIds:{},error:B.error,lastSyncedAt:B.lastSyncedAt,lastMutationAt:B.lastMutationAt}}function bn(e={}){return{...Q(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:ve(e.items),workingItems:ve(e.workingItems),activeFilter:We(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function ve(e=[]){return(Array.isArray(e)?e:[]).map(At).filter(t=>t.id!=="")}function At(e={}){let t=e.id??e.notification_id??"",n=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:yn(n)?n:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function We(e){return["all","unread","read"].includes(e)?e:"all"}function wn(e,t="all"){let n=We(t);return n==="unread"?!e.isRead:n==="read"?e.isRead:!0}function De(e=[],t=[]){let n=new Set;return[...e,...t].filter(o=>{let r=String(o.id??"");return!r||n.has(r)?!1:(n.add(r),!0)})}function yt(e=[],t){let n=String(t);return(e??[]).some(o=>String(o.id)===n)}function vt(e=[],t){let n=String(t);return(e??[]).some(o=>String(o.id)===n&&!o.isRead)}function _n(e,t){let n=String(t);return[...e.items??[],...e.workingItems??[]].find(o=>String(o.id)===n)??null}function ye(e=[],t,n){let o=String(t);return(e??[]).map(r=>String(r.id)===o?{...r,isRead:!0,readAt:r.readAt??n}:r)}function Be(e=[],t){return(e??[]).map(n=>({...n,isRead:!0,readAt:n.readAt??t}))}function xt(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function St(e={},t={},n=!1){let o=Ue(e.unread_count,e.unreadCount,t.unreadCount,0);return n?Math.min(o,Number(t.unreadCount??0)):o}function kt(e=[],t={},n=!1){if(!n)return e;if(t.isMarkingAllRead)return Be(e,re());let o=new Map;return[...t.items??[],...t.workingItems??[]].filter(r=>r?.isRead).forEach(r=>o.set(String(r.id),r.readAt??re())),e.map(r=>{let i=o.get(String(r.id));return i?{...r,isRead:!0,readAt:i}:r})}function Ue(...e){for(let t of e){let n=Number(t);if(Number.isFinite(n))return Math.max(0,n)}return 0}function yn(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function vn(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function re(){return new Date().toISOString()}var Ct={async list(e={},t={}){let n=await b.get(`/cars${V(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async detail(e,t={}){return(await b.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await b.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let n=await b.get(`/seller/cars${V(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async sellerStats(e={}){return(await b.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let n=await b.get(`/admin/cars${V(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async adminDetail(e,t={}){return(await b.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await b.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},n={}){return(await b.patch(`/seller/cars/${encodeURIComponent(e)}`,t,n)).data?.car??null},async sellerArchive(e,t={}){return(await b.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await b.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},n={}){return(await b.patch(`/admin/cars/${encodeURIComponent(e)}`,t,n)).data?.car??null},async adminArchive(e,t={}){return(await b.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,n={}){return(await b.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},n)).data?.car??null}};var xn=45e3,ue=45e3,Sn=2e3,ie=null,ae="",se=null,le=d,Et=ue,ze=!1,H={setSnapshot(e={}){return _.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:n=d,...o}=t;_.setLoading(!0);try{let r=await J.snapshot(e,o);return ae=X(n.get?.("auth",null)),_.setSnapshot(r)}catch(r){throw _.setError(r),r}},async ensureSnapshot({force:e=!1,ttlMs:t=xn,store:n=d}={}){let o=n?.get?.("auth",null)??d.get("auth",null);if(!Se(o))return _.snapshot();let r=X(o),i=_.get(),a=Number(i.lastSyncedAt??0),s=!!i.isHydrated&&ae===r&&a>0&&Date.now()-a<t,c=!!i.isHydrated&&ae===r&&a>0&&Date.now()-a<Sn;return!e&&s||c?_.snapshot():(ie&&ae===r||(ae=r,ie=this.loadSnapshot({},{store:n}).catch(l=>(_.setError(l),_.snapshot())).finally(()=>{ie=null})),ie)},hydrate(e={},t={}){return _.hydrate(e,t)},async loadList(e={},t={}){return _.loadList(e,t)},async markRead(e,t={}){return _.markRead(e,t)},async markAllRead(e={}){return _.markAllRead(e)},pushNotification(e){return _.pushNotification(e)},reset(){_.reset()},snapshot(){return _.snapshot()},working(){return _.working()},subscribe(e){return _.subscribe(e)},startPolling({intervalMs:e=ue,store:t=d,immediate:n=!1}={}){return le=t??d,Et=kn(e),ze=!0,!xe(le)||ce()?(this.stopPolling({keepEnabled:!0}),!1):(se!==null||(se=window.setInterval(()=>{this.pollSnapshot({store:le})},Et),n&&this.pollSnapshot({store:le})),!0)},stopPolling({keepEnabled:e=!1}={}){se!==null&&(window.clearInterval(se),se=null),e||(ze=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=le}={}){return!xe(e)||ce()?Promise.resolve(_.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=d,intervalMs:t=ue}={}){if(typeof document>"u")return()=>{};let n=()=>{if(ce()){this.stopPolling({keepEnabled:!0});return}ze&&xe(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",n),()=>document.removeEventListener("visibilitychange",n)},bindAuthReset(e){let t=X(e?.get("auth",null));return e?.subscribe?.(n=>{let o=X(n.auth);t!==o&&(t=o,_.reset())})??(()=>{})},bindAuthLifecycle(e=d){let t=X(e?.get("auth",null));return e?.subscribe?.(n=>{let o=X(n.auth);t!==o&&(t=o,_.reset(),Se(n.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=d,{intervalMs:t=ue}={}){let n=[];n.push(this.bindAuthLifecycle(e)),n.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),xe(e)&&!ce()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let o=e?.subscribe?.(r=>{if(!Se(r.auth)){this.stopPolling();return}ce()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return o&&n.push(o),()=>{n.splice(0).forEach(r=>r?.()),this.stopPolling()}}};function X(e=null){let t=e?.user?.id??e?.user?.user_id??"",n=e?.role??e?.user?.role??"public";return`${t}:${n}`}function Se(e=null){let t=e?.role??e?.user?.role??"public",n=e?.user?.id??e?.user?.user_id??null;return tt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&n&&t!=="public")}function xe(e=d){return Se(e?.get?.("auth",null)??d.get("auth",null))}function ce(){return typeof document<"u"&&document.visibilityState==="hidden"}function kn(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):ue}var An={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},Cn={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function It({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",n=An[t]??"bell",o=Cn[t]??"blue",r=document.createElement("span");return r.className=`pb-notification-icon pb-notification-icon--${o}`,r.setAttribute("aria-hidden","true"),r.append(N(n,{className:"pb-notification-icon__svg"})),r}function Z(e,t){let n=String(e??"").trim();if(!n)return;let o=n.startsWith("#")?n.slice(1):n,r=o.startsWith("/")?o:`/${o}`;if(typeof t=="function"){t(r);return}z(r)}function Pt({item:e={},onNavigate:t=null,onClose:n=null}={}){let o=document.createElement("article");o.className="pb-notification-item",o.id=`ntf_item_${In(e.id)}`;let r=document.createElement("button");r.type="button",r.className="pb-notification-item__button",r.addEventListener("click",async()=>{let c=!Rt(e);try{c&&e.id&&await H.markRead(e.id);let l=e.linkUrl??e.link_url??"";l&&(n?.(),Z(l,t))}catch(l){L(l.message||"Gagal menandai notifikasi.",{type:"error"})}});let i=document.createElement("span");i.className=Rt(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",i.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content",a.append(Fe("h3",e.title||"Notifikasi"),Fe("p",e.body||"Aktivitas baru tersedia."));let s=Fe("span",En(e.createdAt??e.created_at));return s.className="pb-notification-item__time",r.append(i,It({item:e}),a,s),o.append(r),o}function Rt(e={}){return!!(e.isRead??e.is_read)}function En(e){if(!e)return"";let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let n=Math.max(0,Math.floor((Date.now()-t)/1e3));if(n<60)return"Baru saja";let o=Math.floor(n/60);if(o<60)return`${o}m lalu`;let r=Math.floor(o/60);if(r<24)return`${r}j lalu`;let i=Math.floor(r/24);return i<7?`${i}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(t))}function Fe(e,t){let n=document.createElement(e);return n.textContent=t??"",n}function In(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function $t({id:e="ntf_popover",open:t=!1,snapshot:n={},onClose:o=null,onNavigate:r=null}={}){let i=document.createElement("section");i.id=e,i.className=t?"pb-notification-popover is-open":"pb-notification-popover",i.hidden=!t,i.setAttribute("aria-hidden",t?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let l=document.createElement("button");l.type="button",l.className="pb-notification-popover__mark",l.textContent=n.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",l.disabled=!!(n.isMarkingAllRead||!Number(n.unreadCount??0)),l.addEventListener("click",async()=>{try{await H.markAllRead(),L("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(R){L(R.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(c,l);let u=document.createElement("section");u.className="pb-notification-popover__list";let h=Array.isArray(n.items)?n.items.slice(0,5):[];n.error?u.append(Nt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):h.length?h.forEach(R=>{u.append(Pt({item:R,onNavigate:r,onClose:o}))}):u.append(Nt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let v=document.createElement("button");v.type="button",v.className="pb-notification-popover__footer",v.addEventListener("click",()=>{o?.(),Z("/notifications",r)});let x=document.createElement("span");return x.className="pb-notification-popover__footer-label",x.append(He("bell","pb-notification-popover__footer-icon"),je("span","Lihat semua notifikasi")),v.append(x,He("chevronRight","pb-notification-popover__chevron")),i.append(a,s,u,v),i}function Nt({title:e,body:t,icon:n}){let o=document.createElement("section");return o.className="pb-notification-popover__state",o.append(He(n,"pb-notification-popover__state-icon"),je("h3",e),je("p",t)),o}function He(e,t){let n=document.createElement("span");return n.className=t,n.append(N(e,{className:"block h-4 w-4 leading-none"})),n}function je(e,t){let n=document.createElement(e);return n.textContent=t??"",n}var Lt="pb-notification-components-style",Mt="notification_overlay_root";function er({idPrefix:e="ntf",onNavigate:t=null,compact:n=!1,subscribe:o=!0,withBackdrop:r=!1}={}){Pn();let i=document.createElement("section");i.className="pb-notification-bell",i.id=`${e}_notification_host`;let a=!1,s=!1,c=null,l=null,u=null,h=null,v=null,x=()=>{a&&(a=!1,D(),m(),$())},R=()=>x(),$=()=>{if(s)return;if(D(),m(),!d.get("auth",{})?.isAuthenticated){i.hidden=!0,i.classList.remove("is-open"),i.replaceChildren(),a=!1;return}i.hidden=!1,i.classList.toggle("is-open",a);let g=H.snapshot(),S=H.working(),C={...g,isMarkingAllRead:S.isMarkingAllRead},f=Number(C.unreadCount??0),E=`${e}_ntf_popover`,ee=`${e}_ntf_backdrop`,k=document.createElement("button");if(k.id=`${e}_ntf_bell_button`,k.type="button",k.className=n?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",k.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),k.setAttribute("aria-haspopup","dialog"),k.setAttribute("aria-expanded",a?"true":"false"),k.setAttribute("aria-controls",E),k.addEventListener("click",()=>{a=!a,$()}),k.append(N("bell",{className:"pb-notification-bell__icon"})),f>0){let O=document.createElement("span");O.id=`${e}_ntf_bell_badge`,O.className=f>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",O.textContent=f>99?"99+":f>9?String(f):"",O.dataset.count=f>99?"99+":String(f),O.setAttribute("aria-label",`${f} notifikasi belum dibaca`),k.append(O)}let P=a?$t({id:E,open:a,snapshot:C,onClose:x,onNavigate:O=>Z(O,t)}):null;r&&P?(P.classList.add("pb-notification-popover--portal"),i.replaceChildren(k),p(ee,P,k),U({button:k,popover:P})):P?(i.replaceChildren(k,P),U({button:k,popover:P})):i.replaceChildren(k)};return o&&(c=H.subscribe($)),$(),window.addEventListener("popstate",R),i.dispose=()=>{s=!0,D(),m(),c?.(),window.removeEventListener("popstate",R)},i;function U({button:w,popover:g}){if(!a)return;let S=C=>{let f=C.target;f instanceof Node&&(g.contains(f)||w.contains(f)||x())};document.addEventListener("pointerdown",S,!0),l=()=>document.removeEventListener("pointerdown",S,!0)}function D(){l?.(),l=null}function p(w,g,S){if(!a||!r||typeof document>"u"){m();return}let C=Rn(),f=document.createElement("button");f.id=w,f.type="button",f.className="pb-notification-popover__backdrop is-open",f.hidden=!1,f.setAttribute("aria-hidden","true"),f.tabIndex=-1,f.addEventListener("click",x),C.append(f,g),h=f,v=g,Tt(S,g);let E=()=>Tt(S,g);window.addEventListener("resize",E,{passive:!0}),window.addEventListener("scroll",E,{passive:!0,capture:!0}),u=()=>{window.removeEventListener("resize",E),window.removeEventListener("scroll",E,{capture:!0})}}function m(){u?.(),u=null,h?.remove(),h=null,v?.remove(),v=null}}function Rn(){let e=document.getElementById(Mt);return e||(e=document.createElement("div"),e.id=Mt,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Tt(e,t){if(!e?.isConnected||!t?.isConnected)return;let n=e.getBoundingClientRect(),o=window.innerWidth||document.documentElement.clientWidth||0,r=window.innerHeight||document.documentElement.clientHeight||0,i=12,a=Math.min(340,o-i*2),s=n.left+n.width/2,c=Math.max(i,n.bottom+10),l=Math.max(i,o-i-a),u=n.right+4-a,h=u<i?l:Dt(u,i,l),v=Dt(h+a-s-6,14,Math.max(14,a-26)),x=Math.max(220,r-c-i);t.style.setProperty("--pb-notification-popover-top",`${Math.round(c)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(h)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(x)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(v)}px`)}function Dt(e,t,n){return Math.min(Math.max(e,t),n)}function Pn(){if(document.getElementById(Lt))return;let e=document.createElement("style");e.id=Lt,e.textContent=`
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
  `,document.head.append(e)}var Bt="",pe=null;function Nn(){return W(y.user())}function qe({signal:e}={}){let t=Nn();return t?(Bt===t&&pe||(Bt=t,pe=te.validateSlug(t,{signal:e}).then(n=>!n?.is_valid||!n?.showroom?null:{slug:t,id:Number(n.showroom.id??0),name:String(n.showroom.name??"").trim(),logoUrl:String(n.showroom.header_logo_url??"").trim(),headerColor:String(n.showroom.header_color??"").trim(),whatsapp:String(n.contact_whatsapp??n.showroom.phone_number??n.seller?.phone_number??"").trim()}).catch(()=>(pe=null,null))),pe):Promise.resolve(null)}var Ut="",ke=null;async function lr(){let e=Xe(y.user());return e?((Ut!==e||!ke)&&(Ut=e,ke=ot(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>(ke=null,null))),await ke??qe()):null}async function cr({limit:e=4,signal:t}={}){let n=await qe({signal:t});return n?.id?{cars:(await Ct.list({limit:e,showroom_id:n.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:n}:{cars:[],showroom:n}}async function ur(e,t){if(!t?.id)return;let n=window.location.pathname;await F.restoreLastViewedMarketing(),window.location.pathname===n&&e?.navigate(F.carDetailPathFor(t))}async function Ot(){if(await F.restoreLastViewedMarketing(),F.activeAffiliate()||F.activeShowroom())return F.resolveWhatsAppTarget(null);let e=await qe();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:F.resolveWhatsAppTarget(null)}var Wt={record({customerName:e,customerPhone:t,showroomSlug:n,referralCode:o=""}={}){return b.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:n,...o?{referral_code:o}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let n=await b.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:n.data?.contacts??[],meta:n.meta??{}}}};var zt="pb-buyer-capsule-footer-style",Sr="byr_favorites_section";function kr({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:n=()=>"/"}={}){return $n({items:Ne,isActive:o=>Kt(o,e,n),resolveTarget:o=>Ht(o,n),onNavigate:t})}function $n({items:e=[],isActive:t=()=>!1,resolveTarget:n=l=>l.path,onNavigate:o=null,navId:r="byr_mobile_footer_nav",containerId:i="byr_mobile_footer_nav_container",idPrefix:a="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:c="buyer.mobile.footer"}={}){Ke();let l=document.createElement("nav");l.id=r,l.className="byr-capsule-nav",l.dataset.ds=c,l.setAttribute("aria-label",s);let u=document.createElement("section");return u.id=i,u.className="byr-capsule-nav__bar",e.forEach(h=>{u.append(jt({item:h,active:t(h),getTarget:()=>n(h),onNavigate:o,idPrefix:a}))}),l.append(u),l}function Ht(e,t){return e.id==="catalog"?t():e.path}function jt({item:e,active:t,getTarget:n,onNavigate:o,idPrefix:r="byr_nav_mobile"}){let i=e.action?document.createElement("button"):document.createElement("a");if(i.id=`${r}_${e.id}`,i.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)i.type="button";else{let c=n();c?i.href=e.id==="catalog"?c:`#${c}`:i.setAttribute("aria-disabled","true")}i.addEventListener("click",c=>{if(c.preventDefault(),e.action==="whatsapp"){zn();return}let l=n();l&&o?.(l)}),t&&i.setAttribute("aria-current","page");let a=document.createElement("span");a.className="byr-capsule-nav__icon",a.append(N(e.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=e.label,i.append(a,s),i.setAttribute("aria-label",e.label),i.title=e.label,i}function Ar({activePath:e="",onNavigate:t=null,resolveCatalogTarget:n=()=>"/",className:o=""}={}){Ke();let r=document.createElement("nav");return r.className=o,r.setAttribute("aria-label","Navigasi buyer"),Ne.forEach(i=>{r.append(jt({item:i,active:Kt(i,e,n),getTarget:()=>Ht(i,n),onNavigate:t,idPrefix:"byr_nav_header"}))}),r}var Ln="byr-whatsapp-form-modal",qt="carlynk.whatsappContact";function Mn(){try{let e=JSON.parse(window.localStorage.getItem(qt)||"null"),t=String(e?.name??"").trim(),n=String(e?.phone??"").trim(),o=n.replace(/[^\d]/g,"");return t&&o.length>=9&&o.length<=15?{name:t,phone:n}:null}catch{return null}}function Tn(e){try{window.localStorage.setItem(qt,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function Dn(e,t){let n=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!n)return null;let o=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:n,message:o,url:`https://wa.me/${n}?text=${encodeURIComponent(o)}`}}function Bn(e,{mobile:t,popup:n}){t?Wn(e.phone,e.message,e.url):n?(n.opener=null,n.location.href=e.url):window.location.href=e.url}function Un(e,t){let n=String(e?.showroomSlug??"").trim();n&&Wt.record({customerName:t.name,customerPhone:t.phone,showroomSlug:n,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function On(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function Wn(e,t,n){let o=!1,r=()=>{document.hidden&&(o=!0)};document.addEventListener("visibilitychange",r),window.addEventListener("pagehide",r),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",r),window.removeEventListener("pagehide",r),!o&&!document.hidden&&(window.location.href=n)},1600)}function zn(){if(Ge()){de();return}Ke();let e=Ot().catch(()=>null),t=y.isAuthenticated()?y.user():null,n=Mn(),o=document.createElement("form");o.id="byr_whatsapp_form",o.className="byr-wa-form",o.noValidate=!0;let r=Ft({id:"byr_whatsapp_name_input",label:"Nama",value:n?n.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),i=Ft({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:n?n.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),a=document.createElement("p");a.id="byr_whatsapp_form_error",a.className="byr-wa-form__error",a.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let c=document.createElement("button");c.id="byr_whatsapp_submit_button",c.type="submit",c.className="byr-wa-form__submit",c.append(N("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),o.append(r.wrap,i.wrap,a,s,c),o.addEventListener("submit",async l=>{l.preventDefault();let u=r.input.value.trim(),h=i.input.value.replace(/[^\d]/g,""),v=u?h.length<9||h.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(a.textContent=v,a.hidden=!v,v){(u?i.input:r.input).focus();return}if(c.disabled)return;c.disabled=!0;let x=On(),R=x?null:window.open("","_blank"),$=await e,U={name:u,phone:i.input.value.trim()},D=Dn($,U);if(!D){c.disabled=!1,R?.close(),L("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}Tn(U),Un($,U),it({notify:!1}),Bn(D,{mobile:x,popup:R})}),rt(o,{key:Ln,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{r.input.value?i.input.value?c.focus():i.input.focus():r.input.focus()})}function Ft({id:e,label:t,value:n="",placeholder:o="",autocomplete:r="",type:i="text",inputMode:a=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=e;let c=document.createElement("span");c.className="byr-wa-form__label",c.textContent=t;let l=document.createElement("input");return l.id=e,l.type=i,l.className="byr-wa-form__input",l.value=n,l.placeholder=o,r&&(l.autocomplete=r),a&&(l.inputMode=a),s.append(c,l),{wrap:s,input:l}}function Kt(e,t,n=null){let o=String(t??"");return e.id==="home"?o==="/buyer":e.id==="favorites"?o==="/buyer/favorites":e.id==="history"?o==="/buyer/portfolio"||o.startsWith("/buyer/transactions"):e.id==="catalog"?o==="/"||o==="/buyer/cars"||Fn(o,n):!1}function Fn(e,t){try{let n=typeof t=="function"?t():"";if(!n)return!1;let o=r=>String(r||"/").replace(/\/+$/,"")||"/";return o(new URL(n,window.location.origin).pathname)===o(e)}catch{return!1}}function Ke(){if(document.getElementById(zt))return;let e=document.createElement("style");e.id=zt,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${Pe("(min-width: 768px) and (max-width: 1023px)",`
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

    ${Pe("(min-width: 768px)",`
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
  `,document.head.append(e)}function Vt(e=y.role()){if(e==="buyer"){let t=y.sessionUser(),n=Ze(t)||W(t);return n?`/${encodeURIComponent(n)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=d.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return"/"}var Gt="pb-profile-menu-style",Ae="pb-profile-menu-root",Qt=264;function Br(e,{getUser:t,getRole:n,idPrefix:o="global"}){Kn();let r=`${o}_profile_menu`,i=null,a=null,s=!1,c=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",r);let l=()=>{if(i){h();return}u()};return e.addEventListener("click",l),{close:h,dispose(){h({restoreFocus:!1}),e.removeEventListener("click",l)}};function u(){let p=qn();i=document.createElement("div"),i.className="pb-profile-menu";let m=document.createElement("button");m.type="button",m.className="pb-profile-menu__backdrop",m.tabIndex=-1,m.setAttribute("aria-hidden","true"),m.addEventListener("click",()=>h()),a=v(),i.append(m,a),p.append(i),D(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>i?.classList.add("is-open")),U()?.focus({preventScroll:!0});let w=C=>R(C),g=()=>D(),S=()=>h({restoreFocus:!1});document.addEventListener("keydown",w,!0),window.addEventListener("resize",g,{passive:!0}),window.addEventListener("scroll",g,{passive:!0,capture:!0}),window.addEventListener("popstate",S),c=[()=>document.removeEventListener("keydown",w,!0),()=>window.removeEventListener("resize",g),()=>window.removeEventListener("scroll",g,{capture:!0}),()=>window.removeEventListener("popstate",S)]}function h({restoreFocus:p=!0}={}){i&&(c.forEach(m=>m()),c=[],i.remove(),i=null,a=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),p&&e.isConnected&&e.focus({preventScroll:!0}))}function v(){let p=t?.()??null,m=document.createElement("div");m.className="pb-profile-menu__panel";let w=document.createElement("span");w.className="pb-profile-menu__pointer",w.setAttribute("aria-hidden","true");let g=document.createElement("div");g.className="pb-profile-menu__who";let S=document.createElement("strong");S.className="pb-profile-menu__name",S.id=`${r}_name`,S.textContent=String(p?.name??"").trim()||"Akun saya";let C=document.createElement("span");C.className="pb-profile-menu__email",C.textContent=String(p?.email??"").trim();let f=document.createElement("div");f.className="pb-profile-menu__who-text",f.append(S),C.textContent&&f.append(C),g.append(Hn(p),f);let E=document.createElement("div");E.id=r,E.className="pb-profile-menu__items",E.setAttribute("role","menu"),E.setAttribute("aria-labelledby",S.id);let ee=Yt({id:`${o}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{h({restoreFocus:!1}),z("/profile")}}),k=document.createElement("div");k.className="pb-profile-menu__sep",k.setAttribute("role","separator");let P=Yt({id:`${o}_profile_menu_logout`,icon:"logout",label:s?"Memproses...":"Logout",danger:!0,onClick:()=>x(P)});return P.disabled=s,E.append(ee,k,P),m.append(w,g,E),m}async function x(p){if(s)return;s=!0,p.disabled=!0,p.querySelector(".pb-profile-menu__label").textContent="Memproses...";let m=Vt(n?.());try{await nt.logout(),s=!1,h({restoreFocus:!1}),L("Logout berhasil.",{type:"success"}),z(m)}catch(w){s=!1,p.isConnected&&(p.disabled=!1,p.querySelector(".pb-profile-menu__label").textContent="Logout"),L(w?.message||"Logout gagal.",{type:"error"})}}function R(p){if(!a)return;let m=$(),w=m.indexOf(document.activeElement);if(p.key==="Escape"){p.preventDefault(),p.stopPropagation(),h();return}if(p.key==="Tab"){p.preventDefault(),h();return}if(p.key==="ArrowDown"||p.key==="ArrowUp"){if(p.preventDefault(),m.length===0)return;let g=p.key==="ArrowDown"?1:-1,S=w<0?0:(w+g+m.length)%m.length;m[S].focus();return}(p.key==="Home"||p.key==="End")&&(p.preventDefault(),m[p.key==="Home"?0:m.length-1]?.focus())}function $(){return a?[...a.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function U(){return $()[0]??null}function D(){if(!a||!e.isConnected)return;let p=e.getBoundingClientRect(),m=window.innerWidth||document.documentElement.clientWidth||0,w=12,g=Math.min(Qt,m-w*2),S=Math.max(w,m-w-g),C=Jt(p.right+4-g,w,S),f=Math.max(w,p.bottom+10),E=p.left+p.width/2,ee=Jt(C+g-E-6,14,Math.max(14,g-26));a.style.setProperty("--pbpm-top",`${Math.round(f)}px`),a.style.setProperty("--pbpm-left",`${Math.round(C)}px`),a.style.setProperty("--pbpm-width",`${Math.round(g)}px`),a.style.setProperty("--pbpm-pointer-right",`${Math.round(ee)}px`)}}function Yt({id:e,icon:t,label:n,danger:o=!1,onClick:r}){let i=document.createElement("button");i.type="button",i.id=e,i.className=`pb-profile-menu__item${o?" is-danger":""}`,i.setAttribute("role","menuitem");let a=document.createElement("span");a.className="pb-profile-menu__icon",a.append(N(t,{className:"block leading-none"}));let s=document.createElement("span");return s.className="pb-profile-menu__label",s.textContent=n,i.append(a,s),i.addEventListener("click",r),i}function Hn(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",o=()=>{t.textContent=jn(e)};if(n){let r=document.createElement("img");r.src=n,r.alt="",r.addEventListener("error",o,{once:!0}),t.append(r)}else o();return t}function jn(e){let t=String(e?.name??e?.email??"U").trim(),n=t.split(/\s+/).filter(Boolean);return n.length>=2?`${n[0][0]??""}${n[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function Jt(e,t,n){return Math.min(Math.max(e,t),n)}function qn(){let e=document.getElementById(Ae);return e||(e=document.createElement("div"),e.id=Ae,document.body.append(e)),e}function Kn(){if(document.getElementById(Gt))return;let e=document.createElement("style");e.id=Gt,e.textContent=`
    #${Ae} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${Ae}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${Qt}px);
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
  `,document.head.append(e)}export{Gn as a,Jn as b,Me as c,z as d,no as e,pt as f,V as g,Ct as h,F as i,B as j,H as k,It as l,Z as m,er as n,Vt as o,Br as p,qe as q,lr as r,cr as s,ur as t,Wt as u,Sr as v,kr as w,$n as x,Ar as y};
