import{a as Yt,b as Xt}from"./chunk-KGKSSY2D.js";import{a as Zt,b as te}from"./chunk-XDVVJCE7.js";import{b as Qt}from"./chunk-KVXMNHWO.js";import{a as Vt,b as At,c as Ct,d as ut,e as Gt,g as Jt,h as H,j as Y,k as Q,o as w,v as It}from"./chunk-VXRHN6FI.js";import{a as Rt}from"./chunk-DFA2SNUK.js";import{a as xt,e as kt}from"./chunk-GOIFOI7T.js";import{b as p,f as T,j as qt,l as Kt,m as ct,s as d}from"./chunk-TL6XG2C6.js";import{c as A}from"./chunk-XX6NXZGY.js";import{a as jt}from"./chunk-S3RRST75.js";function je(t,n){return t[n]||t.default||null}function ne(t){return new Set(Object.values(t))}function Tn({locationRef:t=window.location,windowRef:n=window}={}){let e=ee({locationRef:t}),o=()=>ee({locationRef:t});return n.addEventListener("popstate",o),{redirected:e,dispose:()=>n.removeEventListener("popstate",o)}}function ee({locationRef:t=window.location}={}){let n=xt();if(!n.default)return!1;let e=kt(t.hostname||t.host);if(!ne(n).has(e))return!1;let o=Xe(t);if(o==="/admin/tasks")return t.replace(`${t.protocol}//${n.default}/tasks`),!0;let r=Je(n,e);if(o==="/"&&r!==null)return Et(t,e,r),!0;let i=oe(n,e);if(i&&Ve({locationRef:t,path:o,host:e,role:i}))return!0;let a=`${t.search??""}${t.hash??""}`,s=Pt(`${o}${a}`,{locationRef:t,peta:n,currentHost:e});return s?(t.replace(s),!0):!1}function Pt(t,{locationRef:n=window.location,peta:e=xt(),currentHost:o=kt(n.hostname||n.host)}={}){if(!e.default||!ne(e).has(o))return null;let r=t.startsWith("/")?t:`/${t}`,i=r.search(/[?#]/),a=i===-1?r:r.slice(0,i),s=i===-1?"":r.slice(i);if(a==="/admin/tasks")return`${n.protocol}//${e.default}/tasks`;let c=oe(e,o);if(c)return Ke(c,a)||re(c,a)||Ge(a)?null:`${n.protocol}//${e.default}${a}${s}`;let l=Ye(a),u=l?je(e,l):null;return!u||u===o?null:`${n.protocol}//${u}${a}${s}`}function Et(t,n,e){t.replace(`${t.protocol}//${n}${e}`)}function oe(t,n){return Object.keys(t).find(e=>e!=="default"&&t[e]===n)??null}var qe={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function Ke(t,n){return(qe[t]??[]).some(e=>n===e||n.startsWith(`${e}/`))}function re(t,n){return n===`/login/${t}`||n===`/google-login/${t}`||t==="seller"&&n==="/google-login/complete"}function Ve({locationRef:t,path:n,host:e,role:o}){return n.startsWith("/google-login/")?re(o,n)?!1:(Et(t,e,`/google-login/${o}`),!0):n.startsWith("/login/")&&n!==`/login/${o}`?(Et(t,e,`/login/${o}`),!0):!1}function Ge(t){return t==="/profile"||t.startsWith("/profile/")||t==="/notifications"||t.startsWith("/notifications/")}function Je(t,n){return t.admin&&n===t.admin?"/admin":t.seller&&n===t.seller?"/seller":t.affiliate&&n===t.affiliate?"/login/affiliate":t.buyer&&n===t.buyer?"/buyer":null}function Ye(t){return t==="/admin"||t.startsWith("/admin/")||t==="/super-admin"||t.startsWith("/super-admin/")?"admin":t==="/seller"||t.startsWith("/seller/")?"seller":t==="/affiliate"||t.startsWith("/affiliate/")||t==="/login/affiliate"?"affiliate":t==="/buyer"||t.startsWith("/buyer/")?"buyer":t.startsWith("/google-login/")||t.startsWith("/login/")?Qe(t):null}function Qe(t){let n=t.split("/")[2]||"";return n==="admin"?"admin":n==="seller"?"seller":n==="affiliate"?"affiliate":n==="buyer"?"buyer":null}function Xe(t){let e=`/${String(t.pathname||"/").replace(/^\/?/,"")}`;return e==="/"?"/":e.replace(/\/$/,"")}function Dn(t,n){let e=null,o=null,r=()=>e?Promise.resolve(e):(o??(o=Promise.resolve().then(t).then(a=>{let s=a?.[n];if(typeof s!="function")throw new Error(`Halaman ${n} tidak ditemukan di modulnya.`);return e=s,s}).catch(a=>{throw o=null,a})),o),i=(...a)=>{if(!e)throw new Error(`Halaman ${n} dipanggil sebelum kodenya dimuat.`);return e(...a)};return i.load=r,i.isLoaded=()=>!!e,i}function Nt(t){return typeof t?.load=="function"?t.load:typeof t?.page?.load=="function"?t.page.load:null}var ie="projectB:page-code-reload",Ze=60*1e3;function X(t){let n=tn(t);if(!Kt(n)){ct();return}let e=Pt(n);if(e){window.location.replace(e);return}let o=window.location.pathname+window.location.search;n!==o&&(window.history.pushState(null,"",n),window.dispatchEvent(new PopStateEvent("popstate")))}function tn(t){let n=String(t??"").replace(/^#/,"");return n.startsWith("/")?n:`/${n}`}function Fn(t=document){let n=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let o=e.target.closest?.("a[href]");if(!o||o.target&&o.target!=="_self"||o.hasAttribute("download"))return;let r=o.getAttribute("href")||"";if(r.startsWith("#/")){e.preventDefault(),X(r);return}if(r===""||r==="#"){e.preventDefault();return}let i;try{i=new URL(o.href,window.location.href)}catch{return}i.origin!==window.location.origin||i.pathname===window.location.pathname&&i.search===window.location.search&&i.hash||(e.preventDefault(),X(i.pathname+i.search))};return t.addEventListener("click",n),()=>t.removeEventListener("click",n)}function en(t,n=null){if(!Array.isArray(t))return t??"public";let e=n?.get?.("auth.role","")||n?.get?.("auth.user.role","");return t.includes(e)?e:t[0]??"public"}var ae=class{constructor({outlet:n,store:e,preloadManager:o,bus:r,notFound:i=null,guard:a=null,resolveMissing:s=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=c,this.outletResolver=n,this.store=e,this.preloadManager=o,this.bus=r,this.notFound=i,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(n){return this.routes.push({...n,pattern:n.pattern??this.compile(n.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(n){X(n)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let n=this.navigationSeq,e=this.location(),o=this.match(e.path);if(!o&&typeof this.resolveMissing=="function")try{await this.resolveMissing(e.path)&&(o=this.match(e.path))}catch(b){console.error("Gagal memuat modul rute secara malas.",b)}let r=o?.route??null,i=o?.params??{},a=this.guard?.({route:r,params:i,location:e,router:this,store:this.store,bus:this.bus})??{type:"allow",route:r},s=a.route??r,c=a.params??i;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let l=s?null:this.resolveArea?.(e.path)??null,u={name:s?.name??null,path:e.path,params:c,query:e.query,route:s,requestedRoute:r,area:l,access:a,store:this.store,router:this,bus:this.bus},[,h]=await Promise.all([this.ensureRoleSnapshot(s,l),this.loadRoutePage(s,e)]);if(n!==this.navigationSeq||!h)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:u.name,path:u.path,params:u.params,query:u.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:l?{name:null,path:e.path,shell:l.shell??"app",role:l.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",u);let g=this.jalurTampil!==e.path;if(this.jalurTampil=e.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(u),u),this.pulangkanGulir(g),this.bus?.emit("route:mounted",u);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(u),u),this.pulangkanGulir(g),this.bus?.emit("route:mounted",u),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,u).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",u):null).catch(b=>this.bus?.emit("route:hydrate-error",{error:b,route:s,context:u}))}pulangkanGulir(n){let e=this.gulirDitahan;this.gulirDitahan=!1,!(!n||e)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(n,e){let o=this.outlet(),r=on(n);r.__workingStateKey=e.route?.workingStateKey??null,r.__routeName=e.route?.name??null,this.activePage=r,await this.call(r,"bootstrap",e);let i=await r.mount(e);o.replaceChildren(i),await this.call(r,"bindEvents",e)}async loadRoutePage(n,e){let o=Nt(n);if(!o)return!0;try{return await o(),!0}catch(i){console.error(`Gagal memuat kode halaman ${n?.name??""}.`,i)}let r=`${e?.path??"/"}${window.location.search??""}`;return nn(r)||this.bus?.emit("route:page-load-error",{route:n,path:e?.path??null}),!1}prefetchNextPages(n){let e=n?.prefetch;try{e=typeof e=="function"?e():e}catch{return}if(!Array.isArray(e)||!e.length)return;let o=()=>e.forEach(r=>{Nt({page:r})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(o,{timeout:1200}):window.setTimeout(o,600)}async ensureRoleSnapshot(n,e=null){if(!this.preloadManager)return null;if(!n)return e?.role&&e.role!=="public"?(this.preloadManager.ensureBackground(e.role),null):e?null:this.preloadManager.boot("public");let o=en(n.role,this.store);if(o==="public"){if(Array.isArray(n.preload?.snapshot)&&n.preload.snapshot.length)return this.preloadManager.ensure("public",n.preload.snapshot);if(n.shell==="app"){let i=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");i&&i!=="public"&&this.preloadManager.ensureBackground(i)}return null}let r=n.preload?.snapshot;return Array.isArray(r)?this.preloadManager.ensureForRoute(o,r):this.preloadManager.boot(o)}async call(n,e,o={}){typeof n?.[e]=="function"&&await n[e](o)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let n=window.location.pathname||"/",e=window.location.search.replace(/^\?/,"");return{path:this.normalize(n),query:Object.fromEntries(new URLSearchParams(e))}}match(n){for(let e of this.routes){let o=n.match(e.pattern);if(o)return{route:e,params:o.groups??{}}}return null}compile(n){let e=this.normalize(n),o=[],r=e.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(i,a)=>(o.push(a),`__PARAM_${o.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(i,a)=>`(?<${o[Number(a)]}>[^/]+)`);return new RegExp(`^${r}$`)}normalize(n){let e=`/${String(n||"/").replace(/^#?\/?/,"")}`;return e==="/"?"/":e.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function nn(t){try{let n=JSON.parse(window.sessionStorage.getItem(ie)||"null");if(n?.target===t&&Date.now()-Number(n.at??0)<Ze)return!1;window.sessionStorage.setItem(ie,JSON.stringify({target:t,at:Date.now()}))}catch{return!1}return window.location.assign(t),!0}function on(t){return t instanceof Node?{mount:()=>t,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:t}var S="modules.public.context",se={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},_={get(){return p.get(S,{...se})},current(){return this.get()},activeAffiliate(){return p.get(`${S}.affiliate`,null)},activeShowroom(){return p.get(`${S}.showroom`,null)},isAffiliateActive(){return p.get(`${S}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return p.get(`${S}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return p.get(`${S}.invalidSlug`,"")},setAffiliate(t){p.patchState(S,{mode:"affiliate",affiliate:t,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(t){p.patchState(S,{mode:"showroom",affiliate:null,showroom:t,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){p.patchState(S,{...se,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(t){p.patchState(S,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(t??""),hydratedAt:Date.now()},"public-context:invalid")}};function le(t,n="",e=""){let r=String(t??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(r.length<2||["af","a"].includes(r[0].toLowerCase()))return"";let[i,,...a]=r,s=String(e??"").trim()?encodeURIComponent(String(e).trim()):i,c=String(n??""),l=c&&!c.startsWith("?")?`?${c}`:c;return`/${[s,...a].join("/")}${l}`}var q=["icon","shortcut icon","apple-touch-icon"],ce=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),me=new RegExp(`^(?:${Vt.join("|")})$`),D=null,j=null,U=null,pt="",B=null,dt=null,mt="",ue="",Z=null,pe="",$t=null;function rn(t){let n=typeof window<"u"?window.location.pathname:"";return de(n,t)||de(ut(),t)}function de(t,n){let[e="",o=""]=String(t??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(r=>{try{return decodeURIComponent(r).toLowerCase()}catch{return r.toLowerCase()}});return!e||o!==n||e==="af"||e==="a"||me.test(e)?"":e}function x(t){let n=String(t?.showroom?.icon_url??"").trim(),e=String(t?.showroom?.tab_title??"").trim()||String(t?.showroom?.name??t?.name??"").trim();!n&&!e||(D===null&&(D={title:document.title,icons:Object.fromEntries(q.map(o=>[o,document.head.querySelector(`link[rel="${o}"]`)?.getAttribute("href")??null]))}),j=t?.id??null,e&&(document.title=e),n&&q.forEach(o=>gt(o,n)))}function ft(){D!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(D.title):D.title,q.forEach(t=>{let n=D.icons[t];n===null?document.head.querySelectorAll(`link[rel="${t.replace(/"/g,'\\"')}"]`).forEach(e=>e.remove()):gt(t,n)}),D=null,j=null)}function gt(t,n){let e=`link[rel="${t.replace(/"/g,'\\"')}"]`,o=document.head.querySelectorAll(e),r=o[0];r?o.forEach((i,a)=>a>0&&i.remove()):(r=document.createElement("link"),r.rel=t,document.head.append(r)),r.href=n}var E={restore(){return _.setDefault(),null},current(){return _.current()},activeAffiliate(){return _.activeAffiliate()},activeShowroom(){return _.activeShowroom()},isAffiliateActive(){return _.isAffiliateActive()},invalidSlug(){return _.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(t=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let n=String(t??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return n==="/"||/^\/cars\/[^/]+$/.test(n)||n==="/transactions/new"},inactiveShowroomContext(){let t=this.activeAffiliate();if(t)return t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1};let n=this.activeShowroom();return n?n.isActive===!1?{isInactive:!0,showroomName:n.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(t,n={}){let e=String(t??"").trim().toLowerCase();if(!e)return this.clear(),null;let o=String(n.showroomSlug??rn(e)).trim().toLowerCase(),r=this.activeAffiliate(),i=String(r?.showroom?.slug??"").toLowerCase();if(r?.slug?.toLowerCase?.()===e&&r.sellerUserId&&(!o||!i||i===o))return r.showroom&&x({id:r.showroom.id,showroom:r.showroom}),Ct(r.slug,r.showroom?.slug??""),Q(w.user()),r;let a=await Yt.validateReferralCode(e,{...n,showroomSlug:o});if(n.isStale?.())return null;if(!a?.is_valid||!a?.affiliate_id||!a?.seller_user_id)return $t=a?.affiliate_id?{slug:e,showroomSlug:String(a?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(e),null;$t=null;let s={id:Number(a.affiliate_id),slug:a.referral_code??e,sellerUserId:Number(a.seller_user_id),contactWhatsapp:a.contact_whatsapp??a?.affiliate?.phone_number??a?.showroom?.phone_number??a?.seller?.phone_number??"",profile:a.affiliate??null,seller:a.seller??null,showroom:a.showroom??null,isActive:a.showroom?.is_active!==!1};return _.setAffiliate(s),s.showroom?x({id:s.showroom.id,showroom:s.showroom}):j!==null&&ft(),Ct(s.slug,s.showroom?.slug??""),Q(w.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(Z)return Z;let t=Gt(),n=ut(),e=()=>w.role()==="buyer"&&ht(window.location.pathname);if(!t||n===pe||!e())return Promise.resolve(null);let o=()=>!!(this.activeAffiliate()||this.activeShowroom())||ut()!==n||!e();return Z=this.activateAffiliateBySlug(t,{isStale:o}).then(r=>(!r&&!o()&&(pe=n),r)).catch(()=>null).finally(()=>{Z=null}),Z},async activateShowroomBySlug(t,n={}){let e=String(t??"").trim().toLowerCase();if(!e)return this.clear(),null;let o=this.activeShowroom();if(o?.slug?.toLowerCase?.()===e&&o.sellerUserId)return x(o),At(o.slug),Q(w.user()),o;let r=await Y.validateSlug(e,n);if(!r?.is_valid||!r?.seller_user_id)return this.clearInvalidSlug(e),null;let i={id:Number(r.showroom?.id??0),slug:r.slug??r.showroom?.slug??e,sellerUserId:Number(r.seller_user_id),contactWhatsapp:r.contact_whatsapp??r?.showroom?.phone_number??r?.seller?.phone_number??"",seller:r.seller??null,showroom:r.showroom??null,isActive:r.showroom?.is_active!==!1};return _.setShowroom(i),x(i),At(i.slug),Q(w.user()),i},clear(){j!==null&&ft(),_.setDefault()},syncBuyerShowroomBranding(t=typeof window<"u"?window.location.pathname:"/"){if(w.role()!=="buyer"||!ht(t))return Promise.resolve(null);let n=w.user(),e=H(n);if(!e)return Promise.resolve(null);let o=this.activeShowroom();if(o?.slug?.toLowerCase?.()===e)return pt=e,B=o,x(o),Promise.resolve(o);let r=this.activeAffiliate();if(r?.showroom?.slug?.toLowerCase?.()===e){let a={id:r.showroom.id,showroom:r.showroom};return pt=e,B=a,x(a),Promise.resolve(a)}if(pt===e&&B)return x(B),Promise.resolve(B);if(mt===e&&dt)return dt;if(ue===e)return Promise.resolve(null);pt=e,B=null,ue=e,mt=e;let i=Y.validateSlug(e).then(a=>{let s=w.user(),c=H(s);if(w.role()!=="buyer"||c!==e||!ht(window.location.pathname)||!a?.is_valid||!a?.seller_user_id||!a?.showroom)return null;let l={id:Number(a.showroom.id??0),slug:a.slug??a.showroom.slug??e,sellerUserId:Number(a.seller_user_id),showroom:a.showroom,isActive:a.showroom.is_active!==!1};return B=l,x(l),l}).catch(()=>null).finally(()=>{mt===e&&(dt=null,mt="")});return dt=i,i},syncBrandingFromPath(t=""){let n=String(t??""),e=n.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&e==="/daftar-showroom"){j!==null&&ft(),(_.activeShowroom()||_.activeAffiliate())&&_.setDefault(),an();return}if(sn(),ht(e)&&w.role()==="buyer"){let s=H(w.user()),c=this.activeShowroom(),l=this.activeAffiliate();c&&(!s||c.slug?.toLowerCase?.()===s)?x(c):l?.showroom&&(!s||l.showroom.slug?.toLowerCase?.()===s)?x({id:l.showroom.id,showroom:l.showroom}):this.syncBuyerShowroomBranding(e);return}if(this.isCustomDomainShowroomPath(n))return;let r=/^\/(?:showrooms|s|af|a)\//.test(n),i=n.match(/^\/([^/]+)/),a=!!i&&!me.test(i[1]);r||a||(j!==null&&ft(),(_.activeShowroom()||_.activeAffiliate())&&_.setDefault())},clearInvalidSlug(t){_.setInvalidSlug(t)},async redirectInactiveMarketingLink(t={}){let n=this.routeAffiliateSlug(t),e=$t;if(!n||!t.params?.marketingSlug||e?.slug!==n||this.customDomainShowroomSlug())return!1;let o=le(window.location.pathname,window.location.search,e.showroomSlug);return o?(window.location.replace(o),await new Promise(r=>setTimeout(r,4e3)),!0):!1},syncRouteContext(t={}){this.routeAffiliateSlug(t)||this.routeShowroomSlug(t)||this.clear()},routeAffiliateSlug(t={}){return String(t.name??t.route?.name??"").includes("affiliate")?String(t.params?.marketingSlug??t.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(t={}){let n=String(t.name??t.route?.name??"");if(n.includes("affiliate"))return"";let e=String(t.path??""),o=this.customDomainShowroomSlug();if(o&&this.isCustomDomainShowroomPath(e))return o;let r=String(t.params?.slug??"").trim().toLowerCase();if(!r)return"";let i=e.startsWith(`/showrooms/${r}`)||e.startsWith(`/s/${r}`)||e===`/${r}`||e.startsWith(`/${r}/`),a=n.includes("showroom");return i||a?r:""},applyCatalogFilters(t={}){let n=this.activeAffiliate();if(!n?.sellerUserId){let e=this.activeShowroom();return e?.id?{...t,showroom_id:e.id}:{...t}}return{...t,seller_user_id:n.sellerUserId}},resolveWhatsAppTarget(t=null){let n=this.activeAffiliate();if(n?.contactWhatsapp)return{phone:n.contactWhatsapp,label:n.profile?.name?`Affiliate ${n.profile.name}`:"Marketing",showroomSlug:n.showroom?.slug??"",referralCode:n.slug??""};let e=this.activeShowroom();if(e?.contactWhatsapp)return{phone:e.contactWhatsapp,label:e.showroom?.name?`Showroom ${e.showroom.name}`:"Showroom",showroomSlug:e.slug??e.showroom?.slug??""};let o=t?.whatsapp_number??t?.seller_whatsapp??t?.showroom_whatsapp??"";return o?{phone:o,label:"Listing"}:{phone:jt.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`;let n=this.activeShowroom();return n?.slug?`/${encodeURIComponent(n.slug)}`:"/public"},carDetailPath(t){let n=this.activeAffiliate();if(n?.slug)return n.showroom?.slug?`/${encodeURIComponent(n.showroom.slug)}/${encodeURIComponent(n.slug)}/cars/${encodeURIComponent(t)}`:`/af/${encodeURIComponent(n.slug)}/cars/${encodeURIComponent(t)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(t)}`;let e=this.activeShowroom();return e?.slug?`/${encodeURIComponent(e.slug)}/cars/${encodeURIComponent(t)}`:`/cars/${encodeURIComponent(t)}`},carDetailPathFor(t={}){let n=this.activeAffiliate(),e=this.activeShowroom();if(n?Number(n.sellerUserId)===Number(t.seller_user_id):!!e&&Number(e.id)===Number(t.showroom_id))return this.carDetailPath(t.id);let r=String(t.showroom_slug??"").trim();return r?`/${encodeURIComponent(r)}/cars/${encodeURIComponent(t.id)}`:`/cars/${encodeURIComponent(t.id)}`},transactionEntryPath(t){let n=this.activeAffiliate();if(n?.slug)return`${n.showroom?.slug?`/${encodeURIComponent(n.showroom.slug)}/${encodeURIComponent(n.slug)}`:`/af/${encodeURIComponent(n.slug)}`}/transactions/new?car_id=${encodeURIComponent(t)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(t)}`;let e=this.activeShowroom();return e?.slug?`/${encodeURIComponent(e.slug)}/transactions/new?car_id=${encodeURIComponent(t)}`:`/transactions/new?car_id=${encodeURIComponent(t)}`}};function ht(t=""){let n=String(t??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(n)}function an(){U===null&&(U={title:document.title,icons:Object.fromEntries(q.map(t=>[t,document.head.querySelector(`link[rel="${t}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",ce&&q.forEach(t=>gt(t,ce))}function sn(){U!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(U.title):U.title,q.forEach(t=>{let n=U.icons[t];n===null?document.head.querySelectorAll(`link[rel="${t.replace(/"/g,'\\"')}"]`).forEach(e=>e.remove()):gt(t,n)}),U=null)}function O(t={}){let n=new URLSearchParams;Object.entries(t).forEach(([o,r])=>{r!=null&&r!==""&&n.set(o,r)});let e=n.toString();return e?`?${e}`:""}var K={async snapshot(t={},n={}){let e=await d.get(`/notifications/snapshot${O(t)}`,n);return{unread_count:e.data?.unread_count??0,items:e.data?.items??[]}},async list(t={},n={}){let e=await d.get(`/notifications${O(t)}`,n);return{items:e.data?.items??[],next_cursor:e.data?.next_cursor??null,unread_count:e.data?.unread_count??0}},async markRead(t,n={}){let e=await d.post(`/notifications/${encodeURIComponent(t)}/read`,{},n);return{id:e.data?.id??t,is_read:!!e.data?.is_read,read_at:e.data?.read_at??null,unread_count:e.data?.unread_count??0}},async markAllRead(t={}){let n=await d.post("/notifications/read-all",{},t);return{updated_count:n.data?.updated_count??0,unread_count:n.data?.unread_count??0}}};var Bt="modules.notifications",fe=5,C=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),f={get(){return ln(),p.get(Bt,V())},snapshot(){let t=this.get();return{unreadCount:t.unreadCount??0,items:t.items??[],isHydrated:!!t.isHydrated,isLoading:!!t.isLoading,error:t.error??null}},working(){let t=this.get();return{unreadCount:t.unreadCount??0,workingItems:t.workingItems??[],nextCursor:t.nextCursor??null,activeFilter:t.activeFilter??"all",isLoading:!!t.isLoading,isMarkingAllRead:!!t.isMarkingAllRead,markingIds:t.markingIds??{},error:t.error??null}},setSnapshot(t={}){let n=this.get(),e=be(n),o=_e(wt(t.items).slice(0,fe),n,e);return v({...n,unreadCount:we(t,n,e),items:o,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(t={},{append:n=!1,filter:e=null}={}){let o=this.get(),r=be(o),i=wt(t.items),a=n?Lt(o.workingItems??[],i):i,s=_e(a,o,r);return v({...o,unreadCount:we(t,o,r),workingItems:s,nextCursor:t.next_cursor??t.nextCursor??null,activeFilter:e??o.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(t={},n={}){let e=Dt(t.status??this.get().activeFilter??"all"),o=t.cursor??null;this.setLoading(!0);try{let r=await K.list({...t,status:e},n);return this.hydrate(r,{append:!!o,filter:e})}catch(r){throw this.setError(r),r}},setLoading(t){v({...this.get(),isLoading:!!t},"notifications:loading")},setError(t){v({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:mn(t)},"notifications:error")},applyMarkRead(t,n=tt()){let e=this.get(),o=String(t),r=ge(e.items,o)||ge(e.workingItems,o);v({...e,unreadCount:r?Math.max(0,Number(e.unreadCount??0)-1):Number(e.unreadCount??0),items:bt(e.items,o,n),workingItems:bt(e.workingItems,o,n),markingIds:{...e.markingIds??{},[o]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(t,n={}){let e=this.get(),o=String(t),r={...e.markingIds??{}};delete r[o];let i=n.read_at??n.readAt??tt();return v({...e,unreadCount:Tt(n.unread_count,n.unreadCount,e.unreadCount,0),items:bt(e.items,o,i),workingItems:bt(e.workingItems,o,i),markingIds:r,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(t,n={}){let e=String(t??"");if(!e)return this.get();let o=this.get();if(pn(o,e)?.isRead)return o;this.applyMarkRead(e);try{let i=await K.markRead(e,n);return this.completeMarkRead(e,i)}catch(i){throw this.restore(o,"notifications:mark-read-rollback"),this.setError(i),i}},applyMarkAllRead(t=tt()){let n=this.get();v({...n,unreadCount:0,items:Mt(n.items,t),workingItems:Mt(n.workingItems,t),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(t={}){let n=this.get();return v({...n,unreadCount:Tt(t.unread_count,t.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(t={}){let n=this.get();this.applyMarkAllRead();try{let e=await K.markAllRead(t);return this.completeMarkAllRead(e)}catch(e){throw this.restore(n,"notifications:mark-all-rollback"),this.setError(e),e}},restore(t,n="notifications:rollback"){v(t??V(),n)},pushNotification(t){let n=ye(t);if(!n.id)return this.get();let e=this.get(),o=he(e.items,n.id),r=he(e.workingItems,n.id),i=!o&&!r&&!n.isRead?1:0,a=Lt([n],e.items??[]).slice(0,fe),s=un(n,e.activeFilter)?Lt([n],e.workingItems??[]):e.workingItems??[];return v({...e,unreadCount:Math.max(0,Number(e.unreadCount??0)+i),items:a,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){v(V(),"notifications:reset")},subscribe(t){return p.subscribe((n,e)=>{t(n.modules?.notifications??V(),e)})}};function ln(){p.get(Bt,void 0)===void 0&&v(V(),"notifications:init")}function v(t,n){p.patchState(Bt,cn(t),n)}function V(){return{unreadCount:C.unreadCount,items:[],workingItems:[],nextCursor:C.nextCursor,activeFilter:C.activeFilter,isHydrated:C.isHydrated,isLoading:C.isLoading,isMarkingAllRead:C.isMarkingAllRead,markingIds:{},error:C.error,lastSyncedAt:C.lastSyncedAt,lastMutationAt:C.lastMutationAt}}function cn(t={}){return{...V(),...t,unreadCount:Math.max(0,Number(t.unreadCount??0)),items:wt(t.items),workingItems:wt(t.workingItems),activeFilter:Dt(t.activeFilter??"all"),markingIds:{...t.markingIds??{}}}}function wt(t=[]){return(Array.isArray(t)?t:[]).map(ye).filter(n=>n.id!=="")}function ye(t={}){let n=t.id??t.notification_id??"",e=t.data??t.data_json??{};return{id:String(n),type:String(t.type??"system_message"),title:String(t.title??""),body:String(t.body??""),data:dn(e)?e:{},linkUrl:t.linkUrl??t.link_url??null,iconKey:t.iconKey??t.icon_key??null,priority:t.priority??"normal",sourceType:t.sourceType??t.source_type??null,sourceId:t.sourceId??t.source_id??null,actorUserId:t.actorUserId??t.actor_user_id??null,isRead:!!(t.isRead??t.is_read??!1),readAt:t.readAt??t.read_at??null,createdAt:t.createdAt??t.created_at??null,expiresAt:t.expiresAt??t.expires_at??null}}function Dt(t){return["all","unread","read"].includes(t)?t:"all"}function un(t,n="all"){let e=Dt(n);return e==="unread"?!t.isRead:e==="read"?t.isRead:!0}function Lt(t=[],n=[]){let e=new Set;return[...t,...n].filter(o=>{let r=String(o.id??"");return!r||e.has(r)?!1:(e.add(r),!0)})}function he(t=[],n){let e=String(n);return(t??[]).some(o=>String(o.id)===e)}function ge(t=[],n){let e=String(n);return(t??[]).some(o=>String(o.id)===e&&!o.isRead)}function pn(t,n){let e=String(n);return[...t.items??[],...t.workingItems??[]].find(o=>String(o.id)===e)??null}function bt(t=[],n,e){let o=String(n);return(t??[]).map(r=>String(r.id)===o?{...r,isRead:!0,readAt:r.readAt??e}:r)}function Mt(t=[],n){return(t??[]).map(e=>({...e,isRead:!0,readAt:e.readAt??n}))}function be(t={}){return!!(t.isMarkingAllRead||Object.keys(t.markingIds??{}).length)}function we(t={},n={},e=!1){let o=Tt(t.unread_count,t.unreadCount,n.unreadCount,0);return e?Math.min(o,Number(n.unreadCount??0)):o}function _e(t=[],n={},e=!1){if(!e)return t;if(n.isMarkingAllRead)return Mt(t,tt());let o=new Map;return[...n.items??[],...n.workingItems??[]].filter(r=>r?.isRead).forEach(r=>o.set(String(r.id),r.readAt??tt())),t.map(r=>{let i=o.get(String(r.id));return i?{...r,isRead:!0,readAt:i}:r})}function Tt(...t){for(let n of t){let e=Number(n);if(Number.isFinite(e))return Math.max(0,e)}return 0}function dn(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)}function mn(t){return t?.message??String(t||"Notifikasi gagal diproses.")}function tt(){return new Date().toISOString()}var ve={async list(t={},n={}){let e=await d.get(`/cars${O(t)}`,n);return{cars:e.data?.cars??[],meta:e.meta??{}}},async detail(t,n={}){return(await d.get(`/cars/${encodeURIComponent(t)}`,n)).data?.car??null},async sellerDetail(t,n={}){return(await d.get(`/seller/cars/${encodeURIComponent(t)}`,n)).data?.car??null},async sellerList(t={},n={}){let e=await d.get(`/seller/cars${O(t)}`,n);return{cars:e.data?.cars??[],meta:e.meta??{}}},async sellerStats(t={}){return(await d.get("/seller/cars/stats",t)).data?.stats??null},async adminList(t={},n={}){let e=await d.get(`/admin/cars${O(t)}`,n);return{cars:e.data?.cars??[],meta:e.meta??{}}},async adminDetail(t,n={}){return(await d.get(`/admin/cars/${encodeURIComponent(t)}`,n)).data?.car??null},async sellerCreate(t={},n={}){return(await d.post("/seller/cars",t,n)).data?.car??null},async sellerUpdate(t,n={},e={}){return(await d.patch(`/seller/cars/${encodeURIComponent(t)}`,n,e)).data?.car??null},async sellerArchive(t,n={}){return(await d.delete(`/seller/cars/${encodeURIComponent(t)}`,n)).data?.car??null},async adminCreate(t={},n={}){return(await d.post("/admin/cars",t,n)).data?.car??null},async adminUpdate(t,n={},e={}){return(await d.patch(`/admin/cars/${encodeURIComponent(t)}`,n,e)).data?.car??null},async adminArchive(t,n={}){return(await d.delete(`/admin/cars/${encodeURIComponent(t)}`,n)).data?.car??null},async adminMarkSoldExternal(t,n,e={}){return(await d.post(`/admin/cars/${encodeURIComponent(t)}/mark-sold-external`,{note:n},e)).data?.car??null}};var fn=45e3,it=45e3,et=null,_t="",nt=null,ot=p,Se=it,Ut=!1,P={setSnapshot(t={}){return f.setSnapshot(t)},async loadSnapshot(t={},n={}){let{store:e=p,...o}=n;f.setLoading(!0);try{let r=await K.snapshot(t,o);return _t=G(e.get?.("auth",null)),f.setSnapshot(r)}catch(r){throw f.setError(r),r}},async ensureSnapshot({force:t=!1,ttlMs:n=fn,store:e=p}={}){let o=e?.get?.("auth",null)??p.get("auth",null);if(!vt(o))return f.snapshot();let r=G(o),i=f.get(),a=Number(i.lastSyncedAt??0),s=!!i.isHydrated&&_t===r&&a>0&&Date.now()-a<n;return!t&&s?f.snapshot():(et&&_t===r||(_t=r,et=this.loadSnapshot({},{store:e}).catch(c=>(f.setError(c),f.snapshot())).finally(()=>{et=null})),et)},hydrate(t={},n={}){return f.hydrate(t,n)},async loadList(t={},n={}){return f.loadList(t,n)},async markRead(t,n={}){return f.markRead(t,n)},async markAllRead(t={}){return f.markAllRead(t)},pushNotification(t){return f.pushNotification(t)},reset(){f.reset()},snapshot(){return f.snapshot()},working(){return f.working()},subscribe(t){return f.subscribe(t)},startPolling({intervalMs:t=it,store:n=p,immediate:e=!1}={}){return ot=n??p,Se=hn(t),Ut=!0,!yt(ot)||rt()?(this.stopPolling({keepEnabled:!0}),!1):(nt!==null||(nt=window.setInterval(()=>{this.pollSnapshot({store:ot})},Se),e&&this.pollSnapshot({store:ot})),!0)},stopPolling({keepEnabled:t=!1}={}){nt!==null&&(window.clearInterval(nt),nt=null),t||(Ut=!1)},restartPolling(t={}){return this.stopPolling(),this.startPolling(t)},pollSnapshot({store:t=ot}={}){return!yt(t)||rt()?Promise.resolve(f.snapshot()):this.ensureSnapshot({force:!0,store:t})},bindVisibilityLifecycle({store:t=p,intervalMs:n=it}={}){if(typeof document>"u")return()=>{};let e=()=>{if(rt()){this.stopPolling({keepEnabled:!0});return}Ut&&yt(t)&&this.startPolling({store:t,intervalMs:n,immediate:!0})};return document.addEventListener("visibilitychange",e),()=>document.removeEventListener("visibilitychange",e)},bindAuthReset(t){let n=G(t?.get("auth",null));return t?.subscribe?.(e=>{let o=G(e.auth);n!==o&&(n=o,f.reset())})??(()=>{})},bindAuthLifecycle(t=p){let n=G(t?.get("auth",null));return t?.subscribe?.(e=>{let o=G(e.auth);n!==o&&(n=o,f.reset(),vt(e.auth)&&this.ensureSnapshot({force:!0,store:t}))})??(()=>{})},bindRealtimeLifecycle(t=p,{intervalMs:n=it}={}){let e=[];e.push(this.bindAuthLifecycle(t)),e.push(this.bindVisibilityLifecycle({store:t,intervalMs:n})),yt(t)&&!rt()&&this.startPolling({store:t,intervalMs:n,immediate:!0});let o=t?.subscribe?.(r=>{if(!vt(r.auth)){this.stopPolling();return}rt()||this.startPolling({store:t,intervalMs:n,immediate:!0})})??null;return o&&e.push(o),()=>{e.splice(0).forEach(r=>r?.()),this.stopPolling()}}};function G(t=null){let n=t?.user?.id??t?.user?.user_id??"",e=t?.role??t?.user?.role??"public";return`${n}:${e}`}function vt(t=null){let n=t?.role??t?.user?.role??"public",e=t?.user?.id??t?.user?.user_id??null;return Qt({isAuthenticated:t?.isAuthenticated,role:n,user:t?.user})?!1:!!(t?.isAuthenticated&&e&&n!=="public")}function yt(t=p){return vt(t?.get?.("auth",null)??p.get("auth",null))}function rt(){return typeof document<"u"&&document.visibilityState==="hidden"}function hn(t){let n=Number(t);return Number.isFinite(n)?Math.max(3e4,Math.min(n,6e4)):it}var gn={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},bn={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function xe({item:t={}}={}){let n=String(t.iconKey??t.icon_key??t.type??"system").trim()||"system",e=gn[n]??"bell",o=bn[n]??"blue",r=document.createElement("span");return r.className=`pb-notification-icon pb-notification-icon--${o}`,r.setAttribute("aria-hidden","true"),r.append(A(e,{className:"pb-notification-icon__svg"})),r}function J(t,n){let e=String(t??"").trim();if(!e)return;let o=e.startsWith("#")?e.slice(1):e,r=o.startsWith("/")?o:`/${o}`;if(typeof n=="function"){n(r);return}X(r)}function Ae({item:t={},onNavigate:n=null,onClose:e=null}={}){let o=document.createElement("article");o.className="pb-notification-item",o.id=`ntf_item_${_n(t.id)}`;let r=document.createElement("button");r.type="button",r.className="pb-notification-item__button",r.addEventListener("click",async()=>{let c=!ke(t);try{c&&t.id&&await P.markRead(t.id);let l=t.linkUrl??t.link_url??"";l&&(e?.(),J(l,n))}catch(l){T(l.message||"Gagal menandai notifikasi.",{type:"error"})}});let i=document.createElement("span");i.className=ke(t)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",i.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content",a.append(Ot("h3",t.title||"Notifikasi"),Ot("p",t.body||"Aktivitas baru tersedia."));let s=Ot("span",wn(t.createdAt??t.created_at));return s.className="pb-notification-item__time",r.append(i,xe({item:t}),a,s),o.append(r),o}function ke(t={}){return!!(t.isRead??t.is_read)}function wn(t){if(!t)return"";let n=new Date(t).getTime();if(!Number.isFinite(n))return"";let e=Math.max(0,Math.floor((Date.now()-n)/1e3));if(e<60)return"Baru saja";let o=Math.floor(e/60);if(o<60)return`${o}m lalu`;let r=Math.floor(o/60);if(r<24)return`${r}j lalu`;let i=Math.floor(r/24);return i<7?`${i}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(n))}function Ot(t,n){let e=document.createElement(t);return e.textContent=n??"",e}function _n(t){return String(t??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Ie({id:t="ntf_popover",open:n=!1,snapshot:e={},onClose:o=null,onNavigate:r=null}={}){let i=document.createElement("section");i.id=t,i.className=n?"pb-notification-popover is-open":"pb-notification-popover",i.hidden=!n,i.setAttribute("aria-hidden",n?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let l=document.createElement("button");l.type="button",l.className="pb-notification-popover__mark",l.textContent=e.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",l.disabled=!!(e.isMarkingAllRead||!Number(e.unreadCount??0)),l.addEventListener("click",async()=>{try{await P.markAllRead(),T("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(k){T(k.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(c,l);let u=document.createElement("section");u.className="pb-notification-popover__list";let h=Array.isArray(e.items)?e.items.slice(0,5):[];e.error?u.append(Ce({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):h.length?h.forEach(k=>{u.append(Ae({item:k,onNavigate:r,onClose:o}))}):u.append(Ce({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let g=document.createElement("button");g.type="button",g.className="pb-notification-popover__footer",g.addEventListener("click",()=>{o?.(),J("/notifications",r)});let b=document.createElement("span");return b.className="pb-notification-popover__footer-label",b.append(Wt("bell","pb-notification-popover__footer-icon"),zt("span","Lihat semua notifikasi")),g.append(b,Wt("chevronRight","pb-notification-popover__chevron")),i.append(a,s,u,g),i}function Ce({title:t,body:n,icon:e}){let o=document.createElement("section");return o.className="pb-notification-popover__state",o.append(Wt(e,"pb-notification-popover__state-icon"),zt("h3",t),zt("p",n)),o}function Wt(t,n){let e=document.createElement("span");return e.className=n,e.append(A(t,{className:"block h-4 w-4 leading-none"})),e}function zt(t,n){let e=document.createElement(t);return e.textContent=n??"",e}var Re="pb-notification-components-style",Ee="notification_overlay_root";function Wo({idPrefix:t="ntf",onNavigate:n=null,compact:e=!1,subscribe:o=!0,withBackdrop:r=!1}={}){vn();let i=document.createElement("section");i.className="pb-notification-bell",i.id=`${t}_notification_host`;let a=!1,s=!1,c=null,l=null,u=null,h=null,g=null,b=()=>{a&&(a=!1,z(),st(),N())},k=()=>b(),N=()=>{if(s)return;if(z(),st(),!p.get("auth",{})?.isAuthenticated){i.hidden=!0,i.classList.remove("is-open"),i.replaceChildren(),a=!1;return}i.hidden=!1,i.classList.toggle("is-open",a);let I=P.snapshot(),$=P.working(),F={...I,isMarkingAllRead:$.isMarkingAllRead},m=Number(F.unreadCount??0),L=`${t}_ntf_popover`,He=`${t}_ntf_backdrop`,y=document.createElement("button");if(y.id=`${t}_ntf_bell_button`,y.type="button",y.className=e?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",y.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),y.setAttribute("aria-haspopup","dialog"),y.setAttribute("aria-expanded",a?"true":"false"),y.setAttribute("aria-controls",L),y.addEventListener("click",()=>{a=!a,N()}),y.append(A("bell",{className:"pb-notification-bell__icon"})),m>0){let R=document.createElement("span");R.id=`${t}_ntf_bell_badge`,R.className=m>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",R.textContent=m>99?"99+":m>9?String(m):"",R.dataset.count=m>99?"99+":String(m),R.setAttribute("aria-label",`${m} notifikasi belum dibaca`),y.append(R)}let M=a?Ie({id:L,open:a,snapshot:F,onClose:b,onNavigate:R=>J(R,n)}):null;r&&M?(M.classList.add("pb-notification-popover--portal"),i.replaceChildren(y),Fe(He,M,y),W({button:y,popover:M})):M?(i.replaceChildren(y,M),W({button:y,popover:M})):i.replaceChildren(y)};return o&&(c=P.subscribe(N)),N(),window.addEventListener("popstate",k),i.dispose=()=>{s=!0,z(),st(),c?.(),window.removeEventListener("popstate",k)},i;function W({button:lt,popover:I}){if(!a)return;let $=F=>{let m=F.target;m instanceof Node&&(I.contains(m)||lt.contains(m)||b())};document.addEventListener("pointerdown",$,!0),l=()=>document.removeEventListener("pointerdown",$,!0)}function z(){l?.(),l=null}function Fe(lt,I,$){if(!a||!r||typeof document>"u"){st();return}let F=yn(),m=document.createElement("button");m.id=lt,m.type="button",m.className="pb-notification-popover__backdrop is-open",m.hidden=!1,m.setAttribute("aria-hidden","true"),m.tabIndex=-1,m.addEventListener("click",b),F.append(m,I),h=m,g=I,Pe($,I);let L=()=>Pe($,I);window.addEventListener("resize",L,{passive:!0}),window.addEventListener("scroll",L,{passive:!0,capture:!0}),u=()=>{window.removeEventListener("resize",L),window.removeEventListener("scroll",L,{capture:!0})}}function st(){u?.(),u=null,h?.remove(),h=null,g?.remove(),g=null}}function yn(){let t=document.getElementById(Ee);return t||(t=document.createElement("div"),t.id=Ee,t.className="pb-notification-overlay-root",document.body.append(t),t)}function Pe(t,n){if(!t?.isConnected||!n?.isConnected)return;let e=t.getBoundingClientRect(),o=window.innerWidth||document.documentElement.clientWidth||0,r=window.innerHeight||document.documentElement.clientHeight||0,i=12,a=Math.min(340,o-i*2),s=e.left+e.width/2,c=Math.max(i,e.bottom+10),l=Math.max(i,o-i-a),u=e.right+4-a,h=u<i?l:Ne(u,i,l),g=Ne(h+a-s-6,14,Math.max(14,a-26)),b=Math.max(220,r-c-i);n.style.setProperty("--pb-notification-popover-top",`${Math.round(c)}px`),n.style.setProperty("--pb-notification-popover-left",`${Math.round(h)}px`),n.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),n.style.setProperty("--pb-notification-popover-max-height",`${Math.round(b)}px`),n.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(g)}px`)}function Ne(t,n,e){return Math.min(Math.max(t,n),e)}function vn(){if(document.getElementById(Re))return;let t=document.createElement("style");t.id=Re,t.textContent=`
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
  `,document.head.append(t)}var $e="",at=null;function Sn(){return H(w.user())}function Ft({signal:t}={}){let n=Sn();return n?($e===n&&at||($e=n,at=Y.validateSlug(n,{signal:t}).then(e=>!e?.is_valid||!e?.showroom?null:{slug:n,id:Number(e.showroom.id??0),name:String(e.showroom.name??"").trim(),logoUrl:String(e.showroom.header_logo_url??"").trim(),headerColor:String(e.showroom.header_color??"").trim(),whatsapp:String(e.contact_whatsapp??e.showroom.phone_number??e.seller?.phone_number??"").trim()}).catch(()=>(at=null,null))),at):Promise.resolve(null)}var Le="",St=null;async function Go(){let t=Jt(w.user());return t?((Le!==t||!St)&&(Le=t,St=Xt(t).then(n=>n&&{slug:String(n.slug??""),id:Number(n.id??0),name:String(n.name??"").trim(),logoUrl:String(n.header_logo_url??"").trim(),headerColor:String(n.header_color??"").trim()}).catch(()=>(St=null,null))),await St??Ft()):null}async function Jo({limit:t=4,signal:n}={}){let e=await Ft({signal:n});return e?.id?{cars:(await ve.list({limit:t,showroom_id:e.id,listing_status:"published"},{signal:n}))?.cars??[],showroom:e}:{cars:[],showroom:e}}async function Yo(t,n){if(!n?.id)return;let e=window.location.pathname;await E.restoreLastViewedMarketing(),window.location.pathname===e&&t?.navigate(E.carDetailPathFor(n))}async function Me(){if(await E.restoreLastViewedMarketing(),E.activeAffiliate()||E.activeShowroom())return E.resolveWhatsAppTarget(null);let t=await Ft();return t?.whatsapp?{phone:t.whatsapp,label:t.name?`Showroom ${t.name}`:"Showroom",showroomSlug:t.slug??""}:E.resolveWhatsAppTarget(null)}var Te={record({customerName:t,customerPhone:n,showroomSlug:e,referralCode:o=""}={}){return d.post("/customer-contacts",{customer_name:t,customer_phone:n,showroom_slug:e,...o?{referral_code:o}:{}},{keepalive:!0})},async listForShowroom(t,n={}){let e=await d.get(`/showrooms/${encodeURIComponent(t)}/mine/customer-contacts`,n);return{contacts:e.data?.contacts??[],meta:e.meta??{}}}};var Be="pb-buyer-capsule-footer-style",cr="byr_favorites_section";function ur({activePath:t="/buyer",onNavigate:n=null,resolveCatalogTarget:e=()=>"/"}={}){return xn({items:Rt,isActive:o=>ze(o,t,e),resolveTarget:o=>Ue(o,e),onNavigate:n})}function xn({items:t=[],isActive:n=()=>!1,resolveTarget:e=l=>l.path,onNavigate:o=null,navId:r="byr_mobile_footer_nav",containerId:i="byr_mobile_footer_nav_container",idPrefix:a="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:c="buyer.mobile.footer"}={}){Ht();let l=document.createElement("nav");l.id=r,l.className="byr-capsule-nav",l.dataset.ds=c,l.setAttribute("aria-label",s);let u=document.createElement("section");return u.id=i,u.className="byr-capsule-nav__bar",t.forEach(h=>{u.append(Oe({item:h,active:n(h),getTarget:()=>e(h),onNavigate:o,idPrefix:a}))}),l.append(u),l}function Ue(t,n){return t.id==="catalog"?n():t.path}function Oe({item:t,active:n,getTarget:e,onNavigate:o,idPrefix:r="byr_nav_mobile"}){let i=t.action?document.createElement("button"):document.createElement("a");if(i.id=`${r}_${t.id}`,i.className=n?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",t.action)i.type="button";else{let c=e();c?i.href=t.id==="catalog"?c:`#${c}`:i.setAttribute("aria-disabled","true")}i.addEventListener("click",c=>{if(c.preventDefault(),t.action==="whatsapp"){$n();return}let l=e();l&&o?.(l)}),n&&i.setAttribute("aria-current","page");let a=document.createElement("span");a.className="byr-capsule-nav__icon",a.append(A(t.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=t.label,i.append(a,s),i.setAttribute("aria-label",t.label),i.title=t.label,i}function pr({activePath:t="",onNavigate:n=null,resolveCatalogTarget:e=()=>"/",className:o=""}={}){Ht();let r=document.createElement("nav");return r.className=o,r.setAttribute("aria-label","Navigasi buyer"),Rt.forEach(i=>{r.append(Oe({item:i,active:ze(i,t,e),getTarget:()=>Ue(i,e),onNavigate:n,idPrefix:"byr_nav_header"}))}),r}var kn="byr-whatsapp-form-modal",We="carlynk.whatsappContact";function An(){try{let t=JSON.parse(window.localStorage.getItem(We)||"null"),n=String(t?.name??"").trim(),e=String(t?.phone??"").trim(),o=e.replace(/[^\d]/g,"");return n&&o.length>=9&&o.length<=15?{name:n,phone:e}:null}catch{return null}}function Cn(t){try{window.localStorage.setItem(We,JSON.stringify({name:t.name,phone:t.phone}))}catch{}}function In(t,n){let e=String(t?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!e)return null;let o=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${n.name}`,`Nmr WA: ${n.phone}`].join(`
`);return{phone:e,message:o,url:`https://wa.me/${e}?text=${encodeURIComponent(o)}`}}function Rn(t,{mobile:n,popup:e}){n?Nn(t.phone,t.message,t.url):e?(e.opener=null,e.location.href=t.url):window.location.href=t.url}function En(t,n){let e=String(t?.showroomSlug??"").trim();e&&Te.record({customerName:n.name,customerPhone:n.phone,showroomSlug:e,referralCode:String(t?.referralCode??"").trim()}).catch(()=>{})}function Pn(){let t=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(t)||navigator.maxTouchPoints>1&&/Macintosh/i.test(t)}function Nn(t,n,e){let o=!1,r=()=>{document.hidden&&(o=!0)};document.addEventListener("visibilitychange",r),window.addEventListener("pagehide",r),window.location.href=`whatsapp://send?phone=${t}&text=${encodeURIComponent(n)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",r),window.removeEventListener("pagehide",r),!o&&!document.hidden&&(window.location.href=e)},1600)}function $n(){if(qt()){ct();return}Ht();let t=Me().catch(()=>null),n=w.isAuthenticated()?w.user():null,e=An(),o=document.createElement("form");o.id="byr_whatsapp_form",o.className="byr-wa-form",o.noValidate=!0;let r=De({id:"byr_whatsapp_name_input",label:"Nama",value:e?e.name:String(n?.name??n?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),i=De({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:e?e.phone:String(n?.phone_number??n?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),a=document.createElement("p");a.id="byr_whatsapp_form_error",a.className="byr-wa-form__error",a.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let c=document.createElement("button");c.id="byr_whatsapp_submit_button",c.type="submit",c.className="byr-wa-form__submit",c.append(A("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),o.append(r.wrap,i.wrap,a,s,c),o.addEventListener("submit",async l=>{l.preventDefault();let u=r.input.value.trim(),h=i.input.value.replace(/[^\d]/g,""),g=u?h.length<9||h.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(a.textContent=g,a.hidden=!g,g){(u?i.input:r.input).focus();return}if(c.disabled)return;c.disabled=!0;let b=Pn(),k=b?null:window.open("","_blank"),N=await t,W={name:u,phone:i.input.value.trim()},z=In(N,W);if(!z){c.disabled=!1,k?.close(),T("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}Cn(W),En(N,W),te({notify:!1}),Rn(z,{mobile:b,popup:k})}),Zt(o,{key:kn,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{r.input.value?i.input.value?c.focus():i.input.focus():r.input.focus()})}function De({id:t,label:n,value:e="",placeholder:o="",autocomplete:r="",type:i="text",inputMode:a=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=t;let c=document.createElement("span");c.className="byr-wa-form__label",c.textContent=n;let l=document.createElement("input");return l.id=t,l.type=i,l.className="byr-wa-form__input",l.value=e,l.placeholder=o,r&&(l.autocomplete=r),a&&(l.inputMode=a),s.append(c,l),{wrap:s,input:l}}function ze(t,n,e=null){let o=String(n??"");return t.id==="home"?o==="/buyer":t.id==="favorites"?o==="/buyer/favorites":t.id==="history"?o==="/buyer/portfolio"||o.startsWith("/buyer/transactions"):t.id==="catalog"?o==="/"||o==="/buyer/cars"||Ln(o,e):!1}function Ln(t,n){try{let e=typeof n=="function"?n():"";if(!e)return!1;let o=r=>String(r||"/").replace(/\/+$/,"")||"/";return o(new URL(e,window.location.origin).pathname)===o(t)}catch{return!1}}function Ht(){if(document.getElementById(Be))return;let t=document.createElement("style");t.id=Be,t.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${It("(min-width: 768px) and (max-width: 1023px)",`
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

    ${It("(min-width: 768px)",`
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
  `,document.head.append(t)}export{Tn as a,Dn as b,Nt as c,X as d,Fn as e,ae as f,O as g,ve as h,E as i,C as j,P as k,xe as l,J as m,Wo as n,Ft as o,Go as p,Jo as q,Yo as r,Te as s,cr as t,ur as u,xn as v,pr as w};
