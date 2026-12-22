import{a as ht,b as kt}from"./chunk-S4BJ6M5I.js";import{c as _t,e as wt,f as xt}from"./chunk-XXN7HEH4.js";import{a as St,b as At}from"./chunk-TYVARTFW.js";import{b as vt}from"./chunk-VVV7TXTW.js";import{b as yt}from"./chunk-KVXMNHWO.js";import{a as mt,b as Oe,c as Ue,d as xe,e as ft,g as ve,h as H,j as ae,k as se,m as bt,o as _,v as M}from"./chunk-SWZOW72M.js";import{a as Fe}from"./chunk-DFA2SNUK.js";import{a as Be,e as De}from"./chunk-GOIFOI7T.js";import{a as gt}from"./chunk-UEGNDU4E.js";import{b as h,f as T,j as _e,l as dt,m as we,t as x}from"./chunk-SBIDK4UX.js";import{c as E}from"./chunk-XX6NXZGY.js";import{a as ut}from"./chunk-S3RRST75.js";function On(e,t){return e[t]||e.default||null}function Nt(e){return new Set(Object.values(e))}function jr({locationRef:e=window.location,windowRef:t=window}={}){let n=Et({locationRef:e}),r=()=>Et({locationRef:e});return t.addEventListener("popstate",r),{redirected:n,dispose:()=>t.removeEventListener("popstate",r)}}function Et({locationRef:e=window.location}={}){let t=Be();if(!t.default)return!1;let n=De(e.hostname||e.host);if(!Nt(t).has(n))return!1;let r=qn(e);if(r==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let o=Wn(t,n);if(r==="/"&&o!==null)return He(e,n,o),!0;let i=Rt(t,n);if(i&&Hn({locationRef:e,path:r,host:n,role:i}))return!0;let a=`${e.search??""}${e.hash??""}`,s=je(`${r}${a}`,{locationRef:e,peta:t,currentHost:n});return s?(e.replace(s),!0):!1}function je(e,{locationRef:t=window.location,peta:n=Be(),currentHost:r=De(t.hostname||t.host),inBuyerPreview:o=_e()}={}){if(!n.default||!Nt(n).has(r))return null;let i=e.startsWith("/")?e:`/${e}`,a=i.search(/[?#]/),s=a===-1?i:i.slice(0,a),c=a===-1?"":i.slice(a);if(s==="/admin/tasks")return`${t.protocol}//${n.default}/tasks`;let l=Rt(n,r);if(l)return Fn(l,s)||It(l,s)||jn(s)||o&&l==="seller"&&!Ct(s)?null:`${t.protocol}//${n.default}${s}${c}`;let p=Ct(s),u=p?On(n,p):null;return!u||u===r?null:`${t.protocol}//${u}${s}${c}`}function He(e,t,n){e.replace(`${e.protocol}//${t}${n}`)}function Rt(e,t){return Object.keys(e).find(n=>n!=="default"&&e[n]===t)??null}var Un={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"],mitra:["/mitra"]};function Fn(e,t){return(Un[e]??[]).some(n=>t===n||t.startsWith(`${n}/`))}function It(e,t){return e==="mitra"?t==="/login/mitra":t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function Hn({locationRef:e,path:t,host:n,role:r}){return t.startsWith("/google-login/")?It(r,t)?!1:(He(e,n,r==="mitra"?"/login/mitra":`/google-login/${r}`),!0):t.startsWith("/login/")&&t!==`/login/${r}`?(He(e,n,`/login/${r}`),!0):!1}function jn(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function Wn(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":e.mitra&&t===e.mitra?"/login/mitra":null}function Ct(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e==="/mitra"||e.startsWith("/mitra/")||e==="/login/mitra"?"mitra":e.startsWith("/google-login/")||e.startsWith("/login/")?Kn(e):null}function Kn(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":t==="mitra"?"mitra":null}function qn(e){let n=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}function Kr(e,t){let n=null,r=null,o=()=>n?Promise.resolve(n):(r??(r=Promise.resolve().then(e).then(a=>{let s=a?.[t];if(typeof s!="function")throw new Error(`Halaman ${t} tidak ditemukan di modulnya.`);return n=s,s}).catch(a=>{throw r=null,a})),r),i=(...a)=>{if(!n)throw new Error(`Halaman ${t} dipanggil sebelum kodenya dimuat.`);return n(...a)};return i.load=o,i.isLoaded=()=>!!n,i}function We(e){return typeof e?.load=="function"?e.load:typeof e?.page?.load=="function"?e.page.load:null}var Pt="projectB:page-code-reload",Vn=60*1e3;function j(e){let t=Yn(e);if(!dt(t)){we();return}let n=je(t);if(n){window.location.replace(n);return}let r=window.location.pathname+window.location.search;t!==r&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function Yn(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function Qr(e=document){let t=n=>{if(n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey)return;let r=n.target.closest?.("a[href]");if(!r||r.target&&r.target!=="_self"||r.hasAttribute("download"))return;let o=r.getAttribute("href")||"";if(o.startsWith("#/")){n.preventDefault(),j(o);return}if(o===""||o==="#"){n.preventDefault();return}let i;try{i=new URL(r.href,window.location.href)}catch{return}i.origin!==window.location.origin||i.pathname===window.location.pathname&&i.search===window.location.search&&i.hash||(n.preventDefault(),j(i.pathname+i.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function Gn(e,t=null){if(!Array.isArray(e))return e??"public";let n=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(n)?n:e[0]??"public"}var $t=class{constructor({outlet:t,store:n,preloadManager:r,bus:o,notFound:i=null,guard:a=null,resolveMissing:s=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=c,this.outletResolver=t,this.store=n,this.preloadManager=r,this.bus=o,this.notFound=i,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){j(t)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let t=this.navigationSeq;x.beginNavigation();let n=this.location(),r=this.match(n.path);if(!r&&typeof this.resolveMissing=="function")try{await this.resolveMissing(n.path)&&(r=this.match(n.path))}catch(d){console.error("Gagal memuat modul rute secara malas.",d)}let o=r?.route??null,i=r?.params??{},a=this.guard?.({route:o,params:i,location:n,router:this,store:this.store,bus:this.bus})??{type:"allow",route:o},s=a.route??o,c=a.params??i;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let l=s?null:this.resolveArea?.(n.path)??null,p={name:s?.name??null,path:n.path,params:c,query:n.query,route:s,requestedRoute:o,area:l,access:a,store:this.store,router:this,bus:this.bus},[,u]=await Promise.all([this.ensureRoleSnapshot(s,l),this.loadRoutePage(s,n)]);if(t!==this.navigationSeq||!u)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:p.name,path:p.path,params:p.params,query:p.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:l?{name:null,path:n.path,shell:l.shell??"app",role:l.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",p);let m=this.jalurTampil!==n.path;if(this.jalurTampil=n.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(p),p),this.pulangkanGulir(m),this.bus?.emit("route:mounted",p),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,p).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",p):null).catch(d=>this.bus?.emit("route:hydrate-error",{error:d,route:s,context:p}))}pulangkanGulir(t){let n=this.gulirDitahan;this.gulirDitahan=!1,!(!t||n)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,n){let r=this.outlet(),o=Qn(t);o.__workingStateKey=n.route?.workingStateKey??null,o.__routeName=n.route?.name??null,this.activePage=o,await this.call(o,"bootstrap",n);let i=await o.mount(n);r.replaceChildren(i),await this.call(o,"bindEvents",n)}async loadRoutePage(t,n){let r=We(t);if(!r)return!0;try{return await r(),!0}catch(i){console.error(`Gagal memuat kode halaman ${t?.name??""}.`,i)}let o=`${n?.path??"/"}${window.location.search??""}`;return Jn(o)||this.bus?.emit("route:page-load-error",{route:t,path:n?.path??null}),!1}prefetchNextPages(t){let n=t?.prefetch;try{n=typeof n=="function"?n():n}catch{return}if(!Array.isArray(n)||!n.length)return;let r=()=>n.forEach(o=>{We({page:o})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(r,{timeout:1200}):window.setTimeout(r,600)}async ensureRoleSnapshot(t,n=null){if(!this.preloadManager)return null;if(!t)return n?.role&&n.role!=="public"?(this.preloadManager.ensureBackground(n.role),null):n?null:this.preloadManager.boot("public");let r=Gn(t.role,this.store);if(r==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let i=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");i&&i!=="public"&&this.preloadManager.ensureBackground(i)}return null}let o=t.preload?.snapshot;return Array.isArray(o)?this.preloadManager.ensureForRoute(r,o):this.preloadManager.boot(r)}async call(t,n,r={}){typeof t?.[n]=="function"&&await t[n](r)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",n=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(n))}}match(t){for(let n of this.routes){let r=t.match(n.pattern);if(r)return{route:n,params:r.groups??{}}}return null}compile(t){let n=this.normalize(t),r=[],o=n.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(i,a)=>(r.push(a),`__PARAM_${r.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(i,a)=>`(?<${r[Number(a)]}>[^/]+)`);return new RegExp(`^${o}$`)}normalize(t){let n=`/${String(t||"/").replace(/^#?\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function Jn(e){try{let t=JSON.parse(window.sessionStorage.getItem(Pt)||"null");if(t?.target===e&&Date.now()-Number(t.at??0)<Vn)return!1;window.sessionStorage.setItem(Pt,JSON.stringify({target:e,at:Date.now()}))}catch{return!1}return window.location.assign(e),!0}function Qn(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}var z="modules.public.context",Lt={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},N={get(){return h.get(z,{...Lt})},current(){return this.get()},activeAffiliate(){return h.get(`${z}.affiliate`,null)},activeShowroom(){return h.get(`${z}.showroom`,null)},isAffiliateActive(){return h.get(`${z}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return h.get(`${z}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return h.get(`${z}.invalidSlug`,"")},setAffiliate(e){h.patchState(z,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){h.patchState(z,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){h.patchState(z,{...Lt,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){h.patchState(z,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Mt(e,t="",n=""){let o=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(o.length<2||["af","a"].includes(o[0].toLowerCase()))return"";let[i,,...a]=o,s=String(n??"").trim()?encodeURIComponent(String(n).trim()):i,c=String(t??""),l=c&&!c.startsWith("?")?`?${c}`:c;return`/${[s,...a].join("/")}${l}`}var Z=["icon","shortcut icon","apple-touch-icon"],Tt=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),Ot=new RegExp(`^(?:${mt.join("|")})$`),V=null,Q=null,Y=null,ke="",q=null,Se=null,Ae="",zt="",le=null,Bt="",Ke=null;function Zn(e){let t=typeof window<"u"?window.location.pathname:"";return Dt(t,e)||Dt(xe(),e)}function Dt(e,t){let[n="",r=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(o=>{try{return decodeURIComponent(o).toLowerCase()}catch{return o.toLowerCase()}});return!n||r!==t||n==="af"||n==="a"||Ot.test(n)?"":n}function B(e){let t=String(e?.showroom?.icon_url??"").trim(),n=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!n||(V===null&&(V={title:document.title,icons:Object.fromEntries(Z.map(r=>[r,document.head.querySelector(`link[rel="${r}"]`)?.getAttribute("href")??null]))}),Q=e?.id??null,n&&(document.title=n),t&&Z.forEach(r=>Ne(r,t)))}function Ee(){V!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(V.title):V.title,Z.forEach(e=>{let t=V.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(n=>n.remove()):Ne(e,t)}),V=null,Q=null)}function Ne(e,t){let n=`link[rel="${e.replace(/"/g,'\\"')}"]`,r=document.head.querySelectorAll(n),o=r[0];o?r.forEach((i,a)=>a>0&&i.remove()):(o=document.createElement("link"),o.rel=e,document.head.append(o)),o.href=t}var W={restore(){return N.setDefault(),null},current(){return N.current()},activeAffiliate(){return N.activeAffiliate()},activeShowroom(){return N.activeShowroom()},isAffiliateActive(){return N.isAffiliateActive()},invalidSlug(){return N.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let n=String(e??"").trim().toLowerCase();if(!n)return this.clear(),null;let r=String(t.showroomSlug??Zn(n)).trim().toLowerCase(),o=this.activeAffiliate(),i=String(o?.showroom?.slug??"").toLowerCase();if(o?.slug?.toLowerCase?.()===n&&o.sellerUserId&&(!r||!i||i===r))return o.showroom&&B({id:o.showroom.id,showroom:o.showroom}),Ue(o.slug,o.showroom?.slug??""),se(_.user()),o;let a=await ht.validateReferralCode(n,{...t,showroomSlug:r});if(t.isStale?.())return null;if(!a?.is_valid||!a?.affiliate_id||!a?.seller_user_id)return Ke=a?.affiliate_id?{slug:n,showroomSlug:String(a?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(n),null;Ke=null;let s={id:Number(a.affiliate_id),slug:a.referral_code??n,sellerUserId:Number(a.seller_user_id),contactWhatsapp:a.contact_whatsapp??a?.affiliate?.phone_number??a?.showroom?.phone_number??a?.seller?.phone_number??"",profile:a.affiliate??null,seller:a.seller??null,showroom:a.showroom??null,isActive:a.showroom?.is_active!==!1};return N.setAffiliate(s),s.showroom?B({id:s.showroom.id,showroom:s.showroom}):Q!==null&&Ee(),Ue(s.slug,s.showroom?.slug??""),se(_.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(le)return le;let e=ft(),t=xe(),n=()=>_.role()==="buyer"&&Ce(window.location.pathname);if(!e||t===Bt||!n())return Promise.resolve(null);let r=()=>!!(this.activeAffiliate()||this.activeShowroom())||xe()!==t||!n();return le=this.activateAffiliateBySlug(e,{isStale:r}).then(o=>(!o&&!r()&&(Bt=t),o)).catch(()=>null).finally(()=>{le=null}),le},async activateShowroomBySlug(e,t={}){let n=String(e??"").trim().toLowerCase();if(!n)return this.clear(),null;let r=this.activeShowroom();if(r?.slug?.toLowerCase?.()===n&&r.sellerUserId)return B(r),Oe(r.slug),se(_.user()),r;let o=await ae.validateSlug(n,t);if(!o?.is_valid||!o?.seller_user_id)return this.clearInvalidSlug(n),null;let i={id:Number(o.showroom?.id??0),slug:o.slug??o.showroom?.slug??n,sellerUserId:Number(o.seller_user_id),contactWhatsapp:o.contact_whatsapp??o?.showroom?.phone_number??o?.seller?.phone_number??"",seller:o.seller??null,showroom:o.showroom??null,isActive:o.showroom?.is_active!==!1};return N.setShowroom(i),B(i),Oe(i.slug),se(_.user()),i},clear(){Q!==null&&Ee(),N.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(_.role()!=="buyer"||!Ce(e))return Promise.resolve(null);let t=_.user(),n=H(t);if(!n)return Promise.resolve(null);let r=this.activeShowroom();if(r?.slug?.toLowerCase?.()===n)return ke=n,q=r,B(r),Promise.resolve(r);let o=this.activeAffiliate();if(o?.showroom?.slug?.toLowerCase?.()===n){let a={id:o.showroom.id,showroom:o.showroom};return ke=n,q=a,B(a),Promise.resolve(a)}if(ke===n&&q)return B(q),Promise.resolve(q);if(Ae===n&&Se)return Se;if(zt===n)return Promise.resolve(null);ke=n,q=null,zt=n,Ae=n;let i=ae.validateSlug(n).then(a=>{let s=_.user(),c=H(s);if(_.role()!=="buyer"||c!==n||!Ce(window.location.pathname)||!a?.is_valid||!a?.seller_user_id||!a?.showroom)return null;let l={id:Number(a.showroom.id??0),slug:a.slug??a.showroom.slug??n,sellerUserId:Number(a.seller_user_id),showroom:a.showroom,isActive:a.showroom.is_active!==!1};return q=l,B(l),l}).catch(()=>null).finally(()=>{Ae===n&&(Se=null,Ae="")});return Se=i,i},syncBrandingFromPath(e=""){let t=String(e??""),n=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&n==="/daftar-showroom"){Q!==null&&Ee(),(N.activeShowroom()||N.activeAffiliate())&&N.setDefault(),Xn();return}if(er(),Ce(n)&&_.role()==="buyer"){let s=H(_.user()),c=this.activeShowroom(),l=this.activeAffiliate();c&&(!s||c.slug?.toLowerCase?.()===s)?B(c):l?.showroom&&(!s||l.showroom.slug?.toLowerCase?.()===s)?B({id:l.showroom.id,showroom:l.showroom}):this.syncBuyerShowroomBranding(n);return}if(this.isCustomDomainShowroomPath(t))return;let o=/^\/(?:showrooms|s|af|a)\//.test(t),i=t.match(/^\/([^/]+)/),a=!!i&&!Ot.test(i[1]);o||a||(Q!==null&&Ee(),(N.activeShowroom()||N.activeAffiliate())&&N.setDefault())},clearInvalidSlug(e){N.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),n=Ke;if(!t||!e.params?.marketingSlug||n?.slug!==t||this.customDomainShowroomSlug())return!1;let r=Mt(window.location.pathname,window.location.search,n.showroomSlug);return r?(window.location.replace(r),await new Promise(o=>setTimeout(o,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let n=String(e.path??""),r=this.customDomainShowroomSlug();if(r&&this.isCustomDomainShowroomPath(n))return r;let o=String(e.params?.slug??"").trim().toLowerCase();if(!o)return"";let i=n.startsWith(`/showrooms/${o}`)||n.startsWith(`/s/${o}`)||n===`/${o}`||n.startsWith(`/${o}/`),a=t.includes("showroom");return i||a?o:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let n=this.activeShowroom();return n?.id?{...e,showroom_id:n.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let n=this.activeShowroom();if(n?.contactWhatsapp)return{phone:n.contactWhatsapp,label:n.showroom?.name?`Showroom ${n.showroom.name}`:"Showroom",showroomSlug:n.slug??n.showroom?.slug??""};let r=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return r?{phone:r,label:"Listing"}:{phone:ut.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let n=this.activeShowroom();return n?.slug?`/${encodeURIComponent(n.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),n=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!n&&Number(n.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let o=String(e.showroom_slug??"").trim();return o?`/${encodeURIComponent(o)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let n=this.activeShowroom();return n?.slug?`/${encodeURIComponent(n.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Ce(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Xn(){Y===null&&(Y={title:document.title,icons:Object.fromEntries(Z.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Tt&&Z.forEach(e=>Ne(e,Tt))}function er(){Y!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(Y.title):Y.title,Z.forEach(e=>{let t=Y.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(n=>n.remove()):Ne(e,t)}),Y=null)}function G(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([r,o])=>{o!=null&&o!==""&&t.set(r,o)});let n=t.toString();return n?`?${n}`:""}var X={async snapshot(e={},t={}){let n=await x.get(`/notifications/snapshot${G(e)}`,t);return{unread_count:n.data?.unread_count??0,items:n.data?.items??[]}},async list(e={},t={}){let n=await x.get(`/notifications${G(e)}`,t);return{items:n.data?.items??[],next_cursor:n.data?.next_cursor??null,unread_count:n.data?.unread_count??0}},async markRead(e,t={}){let n=await x.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:n.data?.id??e,is_read:!!n.data?.is_read,read_at:n.data?.read_at??null,unread_count:n.data?.unread_count??0}},async markAllRead(e={}){let t=await x.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var Ge="modules.notifications",Ut=5,U=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),k={get(){return tr(),h.get(Ge,ee())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),n=jt(t),r=Kt(Ie(e.items).slice(0,Ut),t,n);return $({...t,unreadCount:Wt(e,t,n),items:r,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:n=null}={}){let r=this.get(),o=jt(r),i=Ie(e.items),a=t?qe(r.workingItems??[],i):i,s=Kt(a,r,o);return $({...r,unreadCount:Wt(e,r,o),workingItems:s,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:n??r.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let n=Je(e.status??this.get().activeFilter??"all"),r=e.cursor??null;this.setLoading(!0);try{let o=await X.list({...e,status:n},t);return this.hydrate(o,{append:!!r,filter:n})}catch(o){throw this.setError(o),o}},setLoading(e){$({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){$({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:ar(e)},"notifications:error")},applyMarkRead(e,t=ce()){let n=this.get(),r=String(e),o=Ht(n.items,r)||Ht(n.workingItems,r);$({...n,unreadCount:o?Math.max(0,Number(n.unreadCount??0)-1):Number(n.unreadCount??0),items:Re(n.items,r,t),workingItems:Re(n.workingItems,r,t),markingIds:{...n.markingIds??{},[r]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let n=this.get(),r=String(e),o={...n.markingIds??{}};delete o[r];let i=t.read_at??t.readAt??ce();return $({...n,unreadCount:Ye(t.unread_count,t.unreadCount,n.unreadCount,0),items:Re(n.items,r,i),workingItems:Re(n.workingItems,r,i),markingIds:o,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let n=String(e??"");if(!n)return this.get();let r=this.get();if(or(r,n)?.isRead)return r;this.applyMarkRead(n);try{let i=await X.markRead(n,t);return this.completeMarkRead(n,i)}catch(i){throw this.restore(r,"notifications:mark-read-rollback"),this.setError(i),i}},applyMarkAllRead(e=ce()){let t=this.get();$({...t,unreadCount:0,items:Ve(t.items,e),workingItems:Ve(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return $({...t,unreadCount:Ye(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let n=await X.markAllRead(e);return this.completeMarkAllRead(n)}catch(n){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(n),n}},restore(e,t="notifications:rollback"){$(e??ee(),t)},pushNotification(e){let t=qt(e);if(!t.id)return this.get();let n=this.get(),r=Ft(n.items,t.id),o=Ft(n.workingItems,t.id),i=!r&&!o&&!t.isRead?1:0,a=qe([t],n.items??[]).slice(0,Ut),s=rr(t,n.activeFilter)?qe([t],n.workingItems??[]):n.workingItems??[];return $({...n,unreadCount:Math.max(0,Number(n.unreadCount??0)+i),items:a,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){$(ee(),"notifications:reset")},subscribe(e){return h.subscribe((t,n)=>{e(t.modules?.notifications??ee(),n)},{includeScoped:!0})}};function tr(){h.get(Ge,void 0)===void 0&&$(ee(),"notifications:init")}function $(e,t){h.patchState(Ge,nr(e),t)}function ee(){return{unreadCount:U.unreadCount,items:[],workingItems:[],nextCursor:U.nextCursor,activeFilter:U.activeFilter,isHydrated:U.isHydrated,isLoading:U.isLoading,isMarkingAllRead:U.isMarkingAllRead,markingIds:{},error:U.error,lastSyncedAt:U.lastSyncedAt,lastMutationAt:U.lastMutationAt}}function nr(e={}){return{...ee(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:Ie(e.items),workingItems:Ie(e.workingItems),activeFilter:Je(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function Ie(e=[]){return(Array.isArray(e)?e:[]).map(qt).filter(t=>t.id!=="")}function qt(e={}){let t=e.id??e.notification_id??"",n=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:ir(n)?n:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function Je(e){return["all","unread","read"].includes(e)?e:"all"}function rr(e,t="all"){let n=Je(t);return n==="unread"?!e.isRead:n==="read"?e.isRead:!0}function qe(e=[],t=[]){let n=new Set;return[...e,...t].filter(r=>{let o=String(r.id??"");return!o||n.has(o)?!1:(n.add(o),!0)})}function Ft(e=[],t){let n=String(t);return(e??[]).some(r=>String(r.id)===n)}function Ht(e=[],t){let n=String(t);return(e??[]).some(r=>String(r.id)===n&&!r.isRead)}function or(e,t){let n=String(t);return[...e.items??[],...e.workingItems??[]].find(r=>String(r.id)===n)??null}function Re(e=[],t,n){let r=String(t);return(e??[]).map(o=>String(o.id)===r?{...o,isRead:!0,readAt:o.readAt??n}:o)}function Ve(e=[],t){return(e??[]).map(n=>({...n,isRead:!0,readAt:n.readAt??t}))}function jt(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function Wt(e={},t={},n=!1){let r=Ye(e.unread_count,e.unreadCount,t.unreadCount,0);return n?Math.min(r,Number(t.unreadCount??0)):r}function Kt(e=[],t={},n=!1){if(!n)return e;if(t.isMarkingAllRead)return Ve(e,ce());let r=new Map;return[...t.items??[],...t.workingItems??[]].filter(o=>o?.isRead).forEach(o=>r.set(String(o.id),o.readAt??ce())),e.map(o=>{let i=r.get(String(o.id));return i?{...o,isRead:!0,readAt:i}:o})}function Ye(...e){for(let t of e){let n=Number(t);if(Number.isFinite(n))return Math.max(0,n)}return 0}function ir(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function ar(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function ce(){return new Date().toISOString()}var Vt={async list(e={},t={}){let n=await x.get(`/cars${G(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async detail(e,t={}){return(await x.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await x.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let n=await x.get(`/seller/cars${G(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async sellerStats(e={}){return(await x.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let n=await x.get(`/admin/cars${G(e)}`,t);return{cars:n.data?.cars??[],meta:n.meta??{}}},async adminDetail(e,t={}){return(await x.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await x.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},n={}){return(await x.patch(`/seller/cars/${encodeURIComponent(e)}`,t,n)).data?.car??null},async sellerArchive(e,t={}){return(await x.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await x.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},n={}){return(await x.patch(`/admin/cars/${encodeURIComponent(e)}`,t,n)).data?.car??null},async adminArchive(e,t={}){return(await x.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,n={}){return(await x.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},n)).data?.car??null}};var Yt="",pe=null;function sr(){return H(_.user())}function Qe({signal:e}={}){let t=sr();return t?(Yt===t&&pe||(Yt=t,pe=ae.validateSlug(t,{signal:e}).then(n=>!n?.is_valid||!n?.showroom?null:{slug:t,id:Number(n.showroom.id??0),name:String(n.showroom.name??"").trim(),logoUrl:String(n.showroom.header_logo_url??"").trim(),headerColor:String(n.showroom.header_color??"").trim(),whatsapp:String(n.contact_whatsapp??n.showroom.phone_number??n.seller?.phone_number??"").trim()}).catch(()=>(pe=null,null))),pe):Promise.resolve(null)}var Gt="",Pe=null;async function Jt(){let e=ve(_.user());return e?((Gt!==e||!Pe)&&(Gt=e,Pe=kt(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>(Pe=null,null))),await Pe??Qe()):null}async function Io({limit:e=4,signal:t}={}){let n=await Qe({signal:t});return n?.id?{cars:(await Vt.list({limit:e,showroom_id:n.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:n}:{cars:[],showroom:n}}async function Po(e,t){if(!t?.id)return;let n=window.location.pathname;await W.restoreLastViewedMarketing(),window.location.pathname===n&&e?.navigate(W.carDetailPathFor(t))}async function Qt(){if(await W.restoreLastViewedMarketing(),W.activeAffiliate()||W.activeShowroom())return W.resolveWhatsAppTarget(null);let e=await Qe();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:W.resolveWhatsAppTarget(null)}var lr=45e3,he=45e3,cr=2e3,ue=null,de="",me=null,fe=h,Zt=he,Ze=!1,K={setSnapshot(e={}){return k.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:n=h,...r}=t;k.setLoading(!0);try{let o=await X.snapshot(e,r);return de=te(n.get?.("auth",null)),k.setSnapshot(o)}catch(o){throw k.setError(o),o}},async ensureSnapshot({force:e=!1,ttlMs:t=lr,store:n=h}={}){let r=n?.get?.("auth",null)??h.get("auth",null);if(!Le(r))return k.snapshot();let o=te(r),i=k.get(),a=Number(i.lastSyncedAt??0),s=!!i.isHydrated&&de===o&&a>0&&Date.now()-a<t,c=!!i.isHydrated&&de===o&&a>0&&Date.now()-a<cr;return!e&&s||c?k.snapshot():(ue&&de===o||(de=o,ue=this.loadSnapshot({},{store:n}).catch(l=>(k.setError(l),k.snapshot())).finally(()=>{ue=null})),ue)},hydrate(e={},t={}){return k.hydrate(e,t)},async loadList(e={},t={}){return k.loadList(e,t)},async markRead(e,t={}){return k.markRead(e,t)},async markAllRead(e={}){return k.markAllRead(e)},pushNotification(e){return k.pushNotification(e)},reset(){k.reset()},snapshot(){return k.snapshot()},working(){return k.working()},subscribe(e){return k.subscribe(e)},startPolling({intervalMs:e=he,store:t=h,immediate:n=!1}={}){return fe=t??h,Zt=pr(e),Ze=!0,!$e(fe)||be()?(this.stopPolling({keepEnabled:!0}),!1):(me!==null||(me=window.setInterval(()=>{this.pollSnapshot({store:fe})},Zt),n&&this.pollSnapshot({store:fe})),!0)},stopPolling({keepEnabled:e=!1}={}){me!==null&&(window.clearInterval(me),me=null),e||(Ze=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=fe}={}){return!$e(e)||be()?Promise.resolve(k.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=h,intervalMs:t=he}={}){if(typeof document>"u")return()=>{};let n=()=>{if(be()){this.stopPolling({keepEnabled:!0});return}Ze&&$e(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",n),()=>document.removeEventListener("visibilitychange",n)},bindAuthReset(e){let t=te(e?.get("auth",null));return e?.subscribe?.(n=>{let r=te(n.auth);t!==r&&(t=r,k.reset())})??(()=>{})},bindAuthLifecycle(e=h){let t=te(e?.get("auth",null));return e?.subscribe?.(n=>{let r=te(n.auth);t!==r&&(t=r,k.reset(),Le(n.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=h,{intervalMs:t=he}={}){let n=[];n.push(this.bindAuthLifecycle(e)),n.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),$e(e)&&!be()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let r=e?.subscribe?.(o=>{if(!Le(o.auth)){this.stopPolling();return}be()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return r&&n.push(r),()=>{n.splice(0).forEach(o=>o?.()),this.stopPolling()}}};function te(e=null){let t=e?.user?.id??e?.user?.user_id??"",n=e?.role??e?.user?.role??"public";return`${t}:${n}`}function Le(e=null){let t=e?.role??e?.user?.role??"public",n=e?.user?.id??e?.user?.user_id??null;return yt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&n&&t!=="public")}function $e(e=h){return Le(e?.get?.("auth",null)??h.get("auth",null))}function be(){return typeof document<"u"&&document.visibilityState==="hidden"}function pr(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):he}var ur={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",showroom:"showroom",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},dr={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Xt({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",n=ur[t]??"bell",r=dr[t]??"blue",o=document.createElement("span");return o.className=`pb-notification-icon pb-notification-icon--${r}`,o.setAttribute("aria-hidden","true"),o.append(E(n,{className:"pb-notification-icon__svg"})),o}function ne(e,t){let n=String(e??"").trim();if(!n)return;let r=n.startsWith("#")?n.slice(1):n,o=r.startsWith("/")?r:`/${r}`;if(typeof t=="function"){t(o);return}j(o)}var mr=/^Komisi dari (.+?) sudah tercatat\.?$/i;function tn(e={}){let t=String(e.type??""),n=e.data&&typeof e.data=="object"?e.data:{},r=String(e.title??"").trim(),o=String(e.body??"").trim();if(t==="commission_accrued"){let i=en(n.commission_amount),a=o.match(mr)?.[1]?.trim()??"";return Xe("Komisi masuk",a?`Dari ${a}`:o,i)}if(t==="settlement_paid"){let i=en(n.requested_amount),a=Number(n.ledger_count??0)||0,s=a>0?`${a.toLocaleString("id-ID")} komisi sudah dibayarkan admin`:"Pembayaran komisi dari admin sudah selesai";return Xe("Komisi dibayarkan",s,i)}return Xe(r||"Notifikasi",o||"Aktivitas baru tersedia.",null)}function Xe(e,t,n){let r=n===null?"":gt(n);return{title:e,detail:t,amount:n,amountLabel:r,summary:[r,t].filter(Boolean).join(" \xB7 ")}}function en(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:null}var fr=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];function br(e){let t=String(e??"").trim();if(!t)return null;let n=new Date(/^\d{4}-\d{2}-\d{2} \d/.test(t)?t.replace(" ","T"):t);return Number.isFinite(n.getTime())?n:null}function nn(e,t=new Date){let n=br(e);if(!n)return"";let r=Math.floor(Math.max(0,t.getTime()-n.getTime())/6e4);if(r<1)return"Baru saja";if(r<60)return`${r} menit lalu`;let o=Math.floor(r/60);if(o<24)return`${o} jam lalu`;let i=Math.floor(o/24);if(i<7)return`${i} hari lalu`;let a=n.getFullYear()===t.getFullYear()?"":` ${n.getFullYear()}`;return`${n.getDate()} ${fr[n.getMonth()]}${a}`}function on({item:e={},onNavigate:t=null,onClose:n=null}={}){let r=document.createElement("article");r.className="pb-notification-item",r.id=`ntf_item_${hr(e.id)}`;let o=document.createElement("button");o.type="button",o.className="pb-notification-item__button",o.addEventListener("click",async()=>{let l=!rn(e);try{l&&e.id&&await K.markRead(e.id);let p=e.linkUrl??e.link_url??"";p&&(n?.(),ne(p,t))}catch(p){T(p.message||"Gagal menandai notifikasi.",{type:"error"})}});let i=document.createElement("span");i.className=rn(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",i.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content";let s=tn(e);a.append(et("h3",s.title),et("p",s.summary));let c=et("span",nn(e.createdAt??e.created_at));return c.className="pb-notification-item__time",o.append(i,Xt({item:e}),a,c),r.append(o),r}function rn(e={}){return!!(e.isRead??e.is_read)}function et(e,t){let n=document.createElement(e);return n.textContent=t??"",n}function hr(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function sn({id:e="ntf_popover",open:t=!1,snapshot:n={},onClose:r=null,onNavigate:o=null}={}){let i=document.createElement("section");i.id=e,i.className=t?"pb-notification-popover is-open":"pb-notification-popover",i.hidden=!t,i.setAttribute("aria-hidden",t?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let l=document.createElement("button");l.type="button",l.className="pb-notification-popover__mark",l.textContent=n.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",l.disabled=!!(n.isMarkingAllRead||!Number(n.unreadCount??0)),l.addEventListener("click",async()=>{try{await K.markAllRead(),T("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(b){T(b.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(c,l);let p=document.createElement("section");p.className="pb-notification-popover__list";let u=Array.isArray(n.items)?n.items.slice(0,5):[];n.error?p.append(an({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):u.length?u.forEach(b=>{p.append(on({item:b,onNavigate:o,onClose:r}))}):p.append(an({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let m=document.createElement("button");m.type="button",m.className="pb-notification-popover__footer",m.addEventListener("click",()=>{r?.(),ne("/notifications",o)});let d=document.createElement("span");return d.className="pb-notification-popover__footer-label",d.append(tt("bell","pb-notification-popover__footer-icon"),nt("span","Lihat semua notifikasi")),m.append(d,tt("chevronRight","pb-notification-popover__chevron")),i.append(a,s,p,m),i}function an({title:e,body:t,icon:n}){let r=document.createElement("section");return r.className="pb-notification-popover__state",r.append(tt(n,"pb-notification-popover__state-icon"),nt("h3",e),nt("p",t)),r}function tt(e,t){let n=document.createElement("span");return n.className=t,n.append(E(e,{className:"block h-4 w-4 leading-none"})),n}function nt(e,t){let n=document.createElement(e);return n.textContent=t??"",n}var ln="pb-notification-components-style",cn="notification_overlay_root";function dn({idPrefix:e="ntf",onNavigate:t=null,compact:n=!1,subscribe:r=!0,withBackdrop:o=!1}={}){yr();let i=document.createElement("section");i.className="pb-notification-bell",i.id=`${e}_notification_host`;let a=!1,s=!1,c=null,l=null,p=null,u=null,m=null,d=()=>{a&&(a=!1,O(),g(),C())},b=()=>d(),C=()=>{if(s)return;if(O(),g(),!h.get("auth",{})?.isAuthenticated){i.hidden=!0,i.classList.remove("is-open"),i.replaceChildren(),a=!1;return}i.hidden=!1,i.classList.toggle("is-open",a);let w=K.snapshot(),S=K.working(),I={...w,isMarkingAllRead:S.isMarkingAllRead},y=Number(I.unreadCount??0),P=`${e}_ntf_popover`,ie=`${e}_ntf_backdrop`,A=document.createElement("button");if(A.id=`${e}_ntf_bell_button`,A.type="button",A.className=n?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",A.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),A.setAttribute("aria-haspopup","dialog"),A.setAttribute("aria-expanded",a?"true":"false"),A.setAttribute("aria-controls",P),A.addEventListener("click",()=>{a=!a,C()}),A.append(E("bell",{className:"pb-notification-bell__icon"})),y>0){let F=document.createElement("span");F.id=`${e}_ntf_bell_badge`,F.className=y>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",F.textContent=y>99?"99+":y>9?String(y):"",F.dataset.count=y>99?"99+":String(y),F.setAttribute("aria-label",`${y} notifikasi belum dibaca`),A.append(F)}let L=a?sn({id:P,open:a,snapshot:I,onClose:d,onNavigate:F=>ne(F,t)}):null;o&&L?(L.classList.add("pb-notification-popover--portal"),i.replaceChildren(A),f(ie,L,A),R({button:A,popover:L})):L?(i.replaceChildren(A,L),R({button:A,popover:L})):i.replaceChildren(A)};return r&&(c=K.subscribe(C)),C(),window.addEventListener("popstate",b),i.dispose=()=>{s=!0,O(),g(),c?.(),window.removeEventListener("popstate",b)},i;function R({button:v,popover:w}){if(!a)return;let S=I=>{let y=I.target;y instanceof Node&&(w.contains(y)||v.contains(y)||d())};document.addEventListener("pointerdown",S,!0),l=()=>document.removeEventListener("pointerdown",S,!0)}function O(){l?.(),l=null}function f(v,w,S){if(!a||!o||typeof document>"u"){g();return}let I=gr(),y=document.createElement("button");y.id=v,y.type="button",y.className="pb-notification-popover__backdrop is-open",y.hidden=!1,y.setAttribute("aria-hidden","true"),y.tabIndex=-1,y.addEventListener("click",d),I.append(y,w),u=y,m=w,pn(S,w);let P=()=>pn(S,w);window.addEventListener("resize",P,{passive:!0}),window.addEventListener("scroll",P,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",P),window.removeEventListener("scroll",P,{capture:!0})}}function g(){p?.(),p=null,u?.remove(),u=null,m?.remove(),m=null}}function gr(){let e=document.getElementById(cn);return e||(e=document.createElement("div"),e.id=cn,e.className="pb-notification-overlay-root",document.body.append(e),e)}function pn(e,t){if(!e?.isConnected||!t?.isConnected)return;let n=e.getBoundingClientRect(),r=window.innerWidth||document.documentElement.clientWidth||0,o=window.innerHeight||document.documentElement.clientHeight||0,i=12,a=Math.min(340,r-i*2),s=n.left+n.width/2,c=Math.max(i,n.bottom+10),l=Math.max(i,r-i-a),p=n.right+4-a,u=p<i?l:un(p,i,l),m=un(u+a-s-6,14,Math.max(14,a-26)),d=Math.max(220,o-c-i);t.style.setProperty("--pb-notification-popover-top",`${Math.round(c)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(u)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(m)}px`)}function un(e,t,n){return Math.min(Math.max(e,t),n)}function yr(){if(document.getElementById(ln))return;let e=document.createElement("style");e.id=ln,e.textContent=`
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
  `,document.head.append(e)}var mn={record({customerName:e,customerPhone:t,showroomSlug:n,referralCode:r=""}={}){return x.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:n,...r?{referral_code:r}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let n=await x.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:n.data?.contacts??[],meta:n.meta??{}}}};var fn="pb-buyer-capsule-footer-style",hn="byr_favorites_section";function xi({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:n=()=>"/"}={}){return _r({items:Fe,isActive:r=>wn(r,e,n),resolveTarget:r=>gn(r,n),onNavigate:t})}function _r({items:e=[],isActive:t=()=>!1,resolveTarget:n=l=>l.path,onNavigate:r=null,navId:o="byr_mobile_footer_nav",containerId:i="byr_mobile_footer_nav_container",idPrefix:a="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:c="buyer.mobile.footer"}={}){rt();let l=document.createElement("nav");l.id=o,l.className="byr-capsule-nav",l.dataset.ds=c,l.setAttribute("aria-label",s);let p=document.createElement("section");return p.id=i,p.className="byr-capsule-nav__bar",e.forEach(u=>{p.append(yn({item:u,active:t(u),getTarget:()=>n(u),onNavigate:r,idPrefix:a}))}),l.append(p),l}function gn(e,t){return e.id==="catalog"?t():e.path}function yn({item:e,active:t,getTarget:n,onNavigate:r,idPrefix:o="byr_nav_mobile"}){let i=e.action?document.createElement("button"):document.createElement("a");if(i.id=`${o}_${e.id}`,i.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)i.type="button";else{let c=n();c?i.href=e.id==="catalog"?c:`#${c}`:i.setAttribute("aria-disabled","true")}i.addEventListener("click",c=>{if(c.preventDefault(),e.action==="whatsapp"){Nr();return}let l=n();l&&r?.(l)}),t&&i.setAttribute("aria-current","page");let a=document.createElement("span");a.className="byr-capsule-nav__icon",a.append(E(e.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=e.label,i.append(a,s),i.setAttribute("aria-label",e.label),i.title=e.label,i}function vi({activePath:e="",onNavigate:t=null,resolveCatalogTarget:n=()=>"/",className:r=""}={}){rt();let o=document.createElement("nav");return o.className=r,o.setAttribute("aria-label","Navigasi buyer"),Fe.forEach(i=>{o.append(yn({item:i,active:wn(i,e,n),getTarget:()=>gn(i,n),onNavigate:t,idPrefix:"byr_nav_header"}))}),o}var wr="byr-whatsapp-form-modal",_n="carlynk.whatsappContact";function xr(){try{let e=JSON.parse(window.localStorage.getItem(_n)||"null"),t=String(e?.name??"").trim(),n=String(e?.phone??"").trim(),r=n.replace(/[^\d]/g,"");return t&&r.length>=9&&r.length<=15?{name:t,phone:n}:null}catch{return null}}function vr(e){try{window.localStorage.setItem(_n,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function kr(e,t){let n=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!n)return null;let r=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:n,message:r,url:`https://wa.me/${n}?text=${encodeURIComponent(r)}`}}function Sr(e,{mobile:t,popup:n}){t?Cr(e.phone,e.message,e.url):n?(n.opener=null,n.location.href=e.url):window.location.href=e.url}function Ar(e,t){let n=String(e?.showroomSlug??"").trim();n&&mn.record({customerName:t.name,customerPhone:t.phone,showroomSlug:n,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function Er(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function Cr(e,t,n){let r=!1,o=()=>{document.hidden&&(r=!0)};document.addEventListener("visibilitychange",o),window.addEventListener("pagehide",o),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",o),window.removeEventListener("pagehide",o),!r&&!document.hidden&&(window.location.href=n)},1600)}function Nr(){if(_e()){we();return}rt();let e=Qt().catch(()=>null),t=_.isAuthenticated()?_.user():null,n=xr(),r=document.createElement("form");r.id="byr_whatsapp_form",r.className="byr-wa-form",r.noValidate=!0;let o=bn({id:"byr_whatsapp_name_input",label:"Nama",value:n?n.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),i=bn({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:n?n.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),a=document.createElement("p");a.id="byr_whatsapp_form_error",a.className="byr-wa-form__error",a.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let c=document.createElement("button");c.id="byr_whatsapp_submit_button",c.type="submit",c.className="byr-wa-form__submit",c.append(E("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),r.append(o.wrap,i.wrap,a,s,c),r.addEventListener("submit",async l=>{l.preventDefault();let p=o.input.value.trim(),u=i.input.value.replace(/[^\d]/g,""),m=p?u.length<9||u.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(a.textContent=m,a.hidden=!m,m){(p?i.input:o.input).focus();return}if(c.disabled)return;c.disabled=!0;let d=Er(),b=d?null:window.open("","_blank"),C=await e,R={name:p,phone:i.input.value.trim()},O=kr(C,R);if(!O){c.disabled=!1,b?.close(),T("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}vr(R),Ar(C,R),At({notify:!1}),Sr(O,{mobile:d,popup:b})}),St(r,{key:wr,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{o.input.value?i.input.value?c.focus():i.input.focus():o.input.focus()})}function bn({id:e,label:t,value:n="",placeholder:r="",autocomplete:o="",type:i="text",inputMode:a=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=e;let c=document.createElement("span");c.className="byr-wa-form__label",c.textContent=t;let l=document.createElement("input");return l.id=e,l.type=i,l.className="byr-wa-form__input",l.value=n,l.placeholder=r,o&&(l.autocomplete=o),a&&(l.inputMode=a),s.append(c,l),{wrap:s,input:l}}function wn(e,t,n=null){let r=String(t??"");return e.id==="home"?r==="/buyer":e.id==="favorites"?r==="/buyer/favorites":e.id==="history"?r==="/buyer/portfolio"||r.startsWith("/buyer/transactions"):e.id==="catalog"?r==="/"||r==="/buyer/cars"||Rr(r,n):!1}function Rr(e,t){try{let n=typeof t=="function"?t():"";if(!n)return!1;let r=o=>String(o||"/").replace(/\/+$/,"")||"/";return r(new URL(n,window.location.origin).pathname)===r(e)}catch{return!1}}function rt(){if(document.getElementById(fn))return;let e=document.createElement("style");e.id=fn,e.textContent=`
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
  `,document.head.append(e)}function xn(e=_.role()){if(e==="buyer"){let t=_.sessionUser(),n=bt(t)||H(t);return n?`/${encodeURIComponent(n)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=h.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return e==="partner"?"/login/mitra":"/"}var vn="pb-profile-menu-style",Me="pb-profile-menu-root",An=264;function En(e,{getUser:t,getRole:n,idPrefix:r="global"}){Lr();let o=`${r}_profile_menu`,i=null,a=null,s=!1,c=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",o);let l=()=>{if(i){u();return}p()};return e.addEventListener("click",l),{close:u,dispose(){u({restoreFocus:!1}),e.removeEventListener("click",l)}};function p(){let f=$r();i=document.createElement("div"),i.className="pb-profile-menu";let g=document.createElement("button");g.type="button",g.className="pb-profile-menu__backdrop",g.tabIndex=-1,g.setAttribute("aria-hidden","true"),g.addEventListener("click",()=>u()),a=m(),i.append(g,a),f.append(i),O(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>i?.classList.add("is-open")),R()?.focus({preventScroll:!0});let v=I=>b(I),w=()=>O(),S=()=>u({restoreFocus:!1});document.addEventListener("keydown",v,!0),window.addEventListener("resize",w,{passive:!0}),window.addEventListener("scroll",w,{passive:!0,capture:!0}),window.addEventListener("popstate",S),c=[()=>document.removeEventListener("keydown",v,!0),()=>window.removeEventListener("resize",w),()=>window.removeEventListener("scroll",w,{capture:!0}),()=>window.removeEventListener("popstate",S)]}function u({restoreFocus:f=!0}={}){i&&(c.forEach(g=>g()),c=[],i.remove(),i=null,a=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),f&&e.isConnected&&e.focus({preventScroll:!0}))}function m(){let f=t?.()??null,g=document.createElement("div");g.className="pb-profile-menu__panel";let v=document.createElement("span");v.className="pb-profile-menu__pointer",v.setAttribute("aria-hidden","true");let w=document.createElement("div");w.className="pb-profile-menu__who";let S=document.createElement("strong");S.className="pb-profile-menu__name",S.id=`${o}_name`,S.textContent=String(f?.name??"").trim()||"Akun saya";let I=document.createElement("span");I.className="pb-profile-menu__email",I.textContent=String(f?.email??"").trim();let y=document.createElement("div");y.className="pb-profile-menu__who-text",y.append(S),I.textContent&&y.append(I),w.append(Ir(f),y);let P=document.createElement("div");P.id=o,P.className="pb-profile-menu__items",P.setAttribute("role","menu"),P.setAttribute("aria-labelledby",S.id);let ie=kn({id:`${r}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{u({restoreFocus:!1}),j("/profile")}}),A=document.createElement("div");A.className="pb-profile-menu__sep",A.setAttribute("role","separator");let L=kn({id:`${r}_profile_menu_logout`,icon:"logout",label:s?"Memproses...":"Logout",danger:!0,onClick:()=>d(L)});return L.disabled=s,P.append(ie,A,L),g.append(v,w,P),g}async function d(f){if(s)return;s=!0,f.disabled=!0,f.querySelector(".pb-profile-menu__label").textContent="Memproses...";let g=xn(n?.());try{await vt.logout(),s=!1,u({restoreFocus:!1}),T("Logout berhasil.",{type:"success"}),j(g)}catch(v){s=!1,f.isConnected&&(f.disabled=!1,f.querySelector(".pb-profile-menu__label").textContent="Logout"),T(v?.message||"Logout gagal.",{type:"error"})}}function b(f){if(!a)return;let g=C(),v=g.indexOf(document.activeElement);if(f.key==="Escape"){f.preventDefault(),f.stopPropagation(),u();return}if(f.key==="Tab"){f.preventDefault(),u();return}if(f.key==="ArrowDown"||f.key==="ArrowUp"){if(f.preventDefault(),g.length===0)return;let w=f.key==="ArrowDown"?1:-1,S=v<0?0:(v+w+g.length)%g.length;g[S].focus();return}(f.key==="Home"||f.key==="End")&&(f.preventDefault(),g[f.key==="Home"?0:g.length-1]?.focus())}function C(){return a?[...a.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function R(){return C()[0]??null}function O(){if(!a||!e.isConnected)return;let f=e.getBoundingClientRect(),g=window.innerWidth||document.documentElement.clientWidth||0,v=12,w=Math.min(An,g-v*2),S=Math.max(v,g-v-w),I=Sn(f.right+4-w,v,S),y=Math.max(v,f.bottom+10),P=f.left+f.width/2,ie=Sn(I+w-P-6,14,Math.max(14,w-26));a.style.setProperty("--pbpm-top",`${Math.round(y)}px`),a.style.setProperty("--pbpm-left",`${Math.round(I)}px`),a.style.setProperty("--pbpm-width",`${Math.round(w)}px`),a.style.setProperty("--pbpm-pointer-right",`${Math.round(ie)}px`)}}function kn({id:e,icon:t,label:n,danger:r=!1,onClick:o}){let i=document.createElement("button");i.type="button",i.id=e,i.className=`pb-profile-menu__item${r?" is-danger":""}`,i.setAttribute("role","menuitem");let a=document.createElement("span");a.className="pb-profile-menu__icon",a.append(E(t,{className:"block leading-none"}));let s=document.createElement("span");return s.className="pb-profile-menu__label",s.textContent=n,i.append(a,s),i.addEventListener("click",o),i}function Ir(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",r=()=>{t.textContent=Pr(e)};if(n){let o=document.createElement("img");o.src=n,o.alt="",o.addEventListener("error",r,{once:!0}),t.append(o)}else r();return t}function Pr(e){let t=String(e?.name??e?.email??"U").trim(),n=t.split(/\s+/).filter(Boolean);return n.length>=2?`${n[0][0]??""}${n[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function Sn(e,t,n){return Math.min(Math.max(e,t),n)}function $r(){let e=document.getElementById(Me);return e||(e=document.createElement("div"),e.id=Me,document.body.append(e)),e}function Lr(){if(document.getElementById(vn))return;let e=document.createElement("style");e.id=vn,e.textContent=`
    #${Me} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${Me}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${An}px);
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
  `,document.head.append(e)}var Mr=/^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function ot(e,t=640){let n=String(e??"").trim();return t!==640&&t!==1280?n:Mr.test(n)?`${n}?w=${t}`:n}var Cn="pb-buyer-mobile-home-style",re=2,Ln="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function Wi({user:e=null,showroom:t=null,slider:n=null,favorites:r=[],favoritesTotal:o=0,favoritesExpanded:i=!1,latest:a=[],latestLoading:s=!1,favoritesLoading:c=!1,favoritesFailed:l=!1,latestFailed:p=!1,search:u="",actions:m={}}={}){D();let d=document.createElement("section");d.id="byrm_page",d.className="byrm",d.dataset.ds="buyer.dashboard.mobile";let b=document.createElement("section");if(b.className="byrm-top",b.append(Tn({search:u,actions:m,withFilter:!1})),n){let R=document.createElement("section");R.className="byrm-slider",R.append(n),b.append(R)}let C=document.createElement("section");return C.className="byrm-body",C.append(Dr({cars:r,total:o,expanded:i,searching:!!u,loading:c,failed:l,actions:m}),Or({cars:a,loading:s,searching:!!u,failed:p,actions:m})),d.append(Mn({user:e,showroom:t,actions:m}),b,C),d}var ge=Object.freeze({});function ye(e,t){return t?e&&e!==ge&&e.id===t.id?e:t:e??ge}function it(e){return D(),Mn(e)}function Ki(e){return D(),Tn(e)}function qi(e){return D(),st(e)}function Vi(e,t,n){return D(),lt(e,t,n)}function Yi(e=re){return D(),at(e)}function at(e){let t=document.createElement("section");t.className="byrm-grid";for(let n=0;n<e;n+=1){let r=document.createElement("span");r.className="byrm-card byrm-card--skeleton",r.setAttribute("aria-hidden","true"),t.append(r)}return t}function Gi(e){return D(),oe(e)}function Ji({id:e="",title:t="",subtitle:n=""}={}){D();let r=document.createElement("section");e&&(r.id=e),r.className="byrm-title";let o=document.createElement("h1");if(o.className="byrm-title__text",o.textContent=t,r.append(o),n){let i=document.createElement("p");i.className="byrm-title__note",i.textContent=n,r.append(i)}return r}function Qi({selects:e=[],extra:t=null,hiddenCount:n=0,onOpenFilter:r=null}={}){D();let o=document.createElement("section");o.id="byrm_filter_row",o.className="byrm-filters";let i=document.createElement("section");if(i.className="byrm-filters__scroll",e.forEach(a=>i.append(Tr(a))),t&&i.append(t),o.append(i),r){let a=document.createElement("button");a.id="byrm_filter_button",a.type="button",a.className="byrm-filters__open",a.setAttribute("aria-label",n?`Filter lengkap (${n} aktif)`:"Filter lengkap");let s=document.createElement("span");if(s.className="byrm-filters__open-icon",s.append(E("filter")),n){let l=document.createElement("span");l.className="byrm-search__badge",l.textContent=String(n),s.append(l)}let c=document.createElement("span");c.textContent="Filter",a.append(s,c),a.addEventListener("click",()=>r()),o.append(a)}return o}function Tr({id:e,label:t,value:n="",options:r=[],onChange:o}){let i=document.createElement("label");i.className=n?"byrm-select byrm-select--active":"byrm-select";let a=document.createElement("select");a.id=e,a.className="byrm-select__input",a.setAttribute("aria-label",t);let s=document.createElement("option");s.value="",s.textContent=t,a.append(s);let c=r.map(([u])=>String(u));(n&&!c.includes(String(n))?[[n,String(n)],...r]:r).forEach(([u,m])=>{let d=document.createElement("option");d.value=String(u),d.textContent=m,a.append(d)}),a.value=String(n??""),a.addEventListener("change",()=>o?.(a.value));let p=document.createElement("span");return p.className="byrm-select__caret",p.setAttribute("aria-hidden","true"),p.append(E("chevron-down")),i.append(a,p),i}function Zi({transaction:e={},status:t=null,onOpen:n=null}={}){D();let r={...e.car??{}},o=document.createElement("button");o.id=`byrm_history_${e.id??"unknown"}_card`,o.type="button",o.className="byrm-history",o.addEventListener("click",()=>n?.(e));let i=document.createElement("span");i.className="byrm-history__media";let a=document.createElement("img");a.src=ot(zn(r),640)||ze(),a.alt=J(r),a.loading="lazy",a.addEventListener("error",()=>{a.src=ze()},{once:!0}),i.append(a);let s=document.createElement("span");s.className="byrm-history__body";let c=document.createElement("span");c.className="byrm-history__code",c.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let l=document.createElement("span");l.className="byrm-history__title",l.textContent=J(r);let p=document.createElement("span");p.className="byrm-card__meta";let u=/^\d{4}/.exec(String(r.registration_date??""))?.[0];u&&p.append(Te("settings",u));let m=Number(r.mileage_km??0);m>0&&p.append(Te("gauge",`${m.toLocaleString("id-ID")} KM`));let d=document.createElement("span");d.className="byrm-history__price",d.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let b=document.createElement("span");b.className="byrm-history__foot";let C=document.createElement("span");if(C.className="byrm-history__date",C.append(E("calendar"),document.createTextNode(zr(e.created_at))),b.append(C),t?.label){let R=document.createElement("span");R.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,R.textContent=t.label,b.append(R)}return s.append(c,l,p,d,b),o.append(i,s),o}function zr(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let n=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${n[Number(t[2])-1]??""} ${t[1]}`}function Mn({user:e,showroom:t,actions:n,nav:r=null,brandLabel:o=""}){let i=document.createElement("header");if(i.id="byr_profile_header",i.className="byrm-header",i.dataset.ds="buyer.dashboard.profile_header",t==null)return i.classList.add("byrm-header--pending"),i.setAttribute("aria-busy","true"),i;let a=_t(t?.headerColor);a&&(i.style.setProperty("--byrm-header-bg",xt(a)),i.style.setProperty("--byrm-header-fg",wt(a)));let s=document.createElement("button");if(s.id="byrm_brand_button",s.type="button",s.className="byrm-brand",s.setAttribute("aria-label",o||(t?.name?`Katalog ${t.name}`:"Katalog showroom")),s.addEventListener("click",()=>n.openCatalog?.()),t?.logoUrl){let l=document.createElement("img");l.className="byrm-brand__logo",l.src=ct(t.logoUrl),l.alt=t.name||"Logo showroom",l.addEventListener("error",()=>{l.replaceWith(...Nn(t))},{once:!0}),s.append(l)}else s.append(...Nn(t));let c=document.createElement("section");if(c.className="byrm-header__actions",e)c.append(dn({idPrefix:"byr_mobile",compact:!0,onNavigate:n.navigate,withBackdrop:!0}),Br({user:e,actions:n}));else{let l=document.createElement("button");l.id="byrm_login_button",l.type="button",l.className="byrm-login",l.textContent="Masuk",l.addEventListener("click",()=>n.login?.()),c.append(l)}return i.append(...[s,r,c].filter(Boolean)),i}function Nn(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(E("carFront"));let n=document.createElement("span");return n.className="byrm-brand__name",n.textContent=e?.name||"Showroom",[t,n]}function Br({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let n=En(t,{getUser:()=>_.user()??e,getRole:()=>_.role(),idPrefix:"byrm"});t.dispose=()=>n.dispose();let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(r){let o=document.createElement("img");o.src=ct(r),o.alt="Avatar buyer",o.addEventListener("error",()=>{t.textContent=Pn(e)},{once:!0}),t.append(o)}else t.textContent=Pn(e);return t}function Tn({search:e,actions:t,filterCount:n=0,placeholder:r="Cari mobil impianmu",withFilter:o=!0}){let i=document.createElement("form");i.id="byrm_search_form",i.className="byrm-search",i.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder=r,a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label",r);let s=document.createElement("button");if(s.id="byrm_search_button",s.type="submit",s.className="byrm-search__button",s.setAttribute("aria-label","Cari"),s.append(E("search")),i.addEventListener("submit",c=>{c.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),i.append(a),t.openFilter&&o){let c=document.createElement("button");if(c.id="byrm_filter_button",c.type="button",c.className="byrm-search__button byrm-search__button--filter",c.setAttribute("aria-label",n?`Filter (${n} aktif)`:"Filter"),c.append(E("filter")),n){let l=document.createElement("span");l.className="byrm-search__badge",l.textContent=String(n),c.append(l)}c.addEventListener("click",()=>t.openFilter()),i.append(c)}return i.append(s),i}function Dr({cars:e,total:t,expanded:n,searching:r,loading:o=!1,failed:i=!1,actions:a}){let s=st({id:hn,title:"Mobil Favoritmu",linkLabel:t>re&&!r?a.openFavorites?"Lihat Semua":n?"Ringkas":"Lihat Semua":"",onLink:a.openFavorites??a.toggleFavorites});if(!t&&o)return s.setAttribute("aria-busy","true"),s.append(at(re)),s;if(!t&&i)return s.append(oe(Ln)),s;if(!t)return s.append(oe("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),s;if(!e.length)return s.append(oe("Tidak ada mobil favorit yang cocok dengan pencarian.")),s;let c=n||r?e:e.slice(0,re);return s.append(lt("byrm_favorites_grid",c,a)),s}function Or({cars:e,loading:t,searching:n,failed:r=!1,actions:o}){let i=st({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:o.openCatalog});return t&&!e.length?(i.append(at(re)),i):!e.length&&r?(i.append(oe(Ln)),i):e.length?(i.append(lt("byrm_latest_grid",e.slice(0,re),o)),i):(i.append(oe(n?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),i)}function st({id:e,title:t,linkLabel:n,onLink:r}){let o=document.createElement("section");o.id=e,o.className="byrm-section";let i=document.createElement("section");i.className="byrm-section__head";let a=document.createElement("h2");if(a.className="byrm-section__title",a.textContent=t,i.append(a),n){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${n} >`,s.addEventListener("click",()=>r?.()),i.append(s)}return o.append(i),o}function lt(e,t,n){let r=document.createElement("section");return r.id=e,r.className="byrm-grid",t.forEach(o=>r.append(Ur(o,n))),r}function Ur(e,t){let n=document.createElement("button");n.id=`byrm_car_${e.id??"unknown"}_card`,n.type="button",n.className="byrm-card",n.setAttribute("aria-label",`${J(e)}, ${In(e)}`),n.addEventListener("click",()=>t.openCar?.(e));let r=document.createElement("span");r.className="byrm-card__media";let o=document.createElement("img");if(o.src=ot(zn(e),640)||ze(),o.alt=J(e),o.loading="lazy",o.addEventListener("error",()=>{o.src=ze()},{once:!0}),r.append(o),String(e.listing_status??"").toLowerCase()==="view_sold"){n.classList.add("byrm-card--sold");let b=document.createElement("span");b.className="byrm-card__sold",b.textContent="Terjual",r.append(b)}else if(t.showPromo&&Rn(e)>0){let b=document.createElement("span");b.className="byrm-card__sold byrm-card__promo",b.textContent=`Promo ${Rn(e)}%`,r.append(b)}let i=document.createElement("span");i.className="byrm-card__body";let a=document.createElement("span");a.className="byrm-card__title",a.textContent=J(e);let s=document.createElement("span");s.className="byrm-card__meta";let c=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];c&&s.append(Te("settings",String(c)));let l=Number(e.mileage_km??0);l>0&&s.append(Te("gauge",`${l.toLocaleString("id-ID")} KM`));let p=document.createElement("span");if(p.className="byrm-card__price",p.textContent=In(e),i.append(a,s,p),n.append(r,i),!t.toggleFavorite)return n;let u=document.createElement("section");u.className="byrm-card-wrap";let m=!!t.isFavorite?.(e),d=document.createElement("button");return d.id=`byrm_car_${e.id??"unknown"}_favorite`,d.type="button",d.className=m?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",d.setAttribute("aria-pressed",m?"true":"false"),d.setAttribute("aria-label",m?`Hapus ${J(e)} dari favorit`:`Simpan ${J(e)} ke favorit`),d.append(E("heart")),d.addEventListener("click",b=>{b.preventDefault(),b.stopPropagation(),t.toggleFavorite(e)}),u.append(n,d),u}function Rn(e={}){let t=Number(e.price_cash??0),n=Number(e.price_discount??0);return!t||!n||n>=t?0:Math.round((t-n)/t*100)}function Te(e,t){let n=document.createElement("span");return n.className="byrm-card__meta-item",n.append(E(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),n}function oe(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function J(e={}){let t=String(e.model_name??"").trim(),n=String(e.sub_model_name??"").trim();return t&&n?`${t} ${n}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function In(e={}){let t=Number(e.price_cash??0),n=Number(e.price_discount??0),r=n>0&&(!t||n<t)?n:t||Number(e.price_credit??0);return`Rp${Math.round(r).toLocaleString("id-ID")}`}function zn(e){let t=Array.isArray(e?.images)?e.images:[],n=t.find(o=>o?.is_cover||o?.is_primary)??t[0]??null,r=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof n=="string"?n:n?.url||n?.public_url||n?.file_url||n?.file_path)||"";return ct(r)}function ct(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function ze(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function Pn(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(n=>n[0]?.toUpperCase()).join("")||"B"}function D(){if(document.getElementById(Cn))return;let e=document.createElement("style");e.id=Cn,e.textContent=`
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
  `,document.head.append(e)}var Bn="pb-buyer-mobile-themed-bar-style",pt={path:null,showroom:null};function ia({id:e="",actions:t={},flush:n=!1}={}){Dn();let r=document.createElement("section");r.className=`byrm byrm-bar${n?" byrm-bar--flush":""}`,e&&(r.id=e);let o=_.user(),i=ve(o),a=s=>{r.querySelectorAll("*").forEach(c=>c.dispose?.()),r.replaceChildren(it({user:o??{},showroom:s,actions:t}))};return pt.path===i?(a(ye(null,pt.showroom)),r):(a(null),Jt().then(s=>{pt={path:i,showroom:s},a(ye(null,s))}).catch(()=>a(ge)),r)}function aa({id:e="",actions:t={},flush:n=!1,source:r,brandLabel:o=""}={}){Dn();let i=document.createElement("section");i.className=`byrm byrm-bar${n?" byrm-bar--flush":""}`,e&&(i.id=e);let a=_.user(),s=l=>{i.querySelectorAll("*").forEach(p=>p.dispose?.()),i.replaceChildren(it({user:a??{},showroom:l,actions:t,brandLabel:o}))},c=r?.cached?.();return c!==void 0?(s(ye(null,c)),i):(s(null),Promise.resolve(r?.load?.()).then(l=>s(ye(null,l))).catch(()=>s(ge)),i)}function Dn(){if(document.getElementById(Bn))return;let e=document.createElement("style");e.id=Bn,e.textContent=`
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
  `,document.head.append(e)}export{jr as a,Kr as b,We as c,j as d,Qr as e,$t as f,G as g,Vt as h,W as i,U as j,K as k,Xt as l,ne as m,tn as n,br as o,nn as p,dn as q,xn as r,En as s,Qe as t,Jt as u,Io as v,Po as w,mn as x,hn as y,xi as z,_r as A,vi as B,ot as C,Wi as D,ye as E,it as F,Ki as G,qi as H,Vi as I,Yi as J,Gi as K,Ji as L,Qi as M,Zi as N,ia as O,aa as P};
