import{a as Ft,b as Jt}from"./chunk-L55UH4Q4.js";import{a as Kt,c as X,d as Yt,e as Pe,f as $e}from"./chunk-XXN7HEH4.js";import{a as Qt,b as er}from"./chunk-J5DPU7WD.js";import{b as Gt}from"./chunk-NFY5V35N.js";import{d as Vt}from"./chunk-JUAJ3KFT.js";import{b as Wt}from"./chunk-KVXMNHWO.js";import{a as Ht,b as nt,c as it,d as Ne,e as Ut,g as Ie,h as K,j as be,k as fe,m as qt,o as A,w as D,x as Xt,y as Zt}from"./chunk-3HICNUHR.js";import{a as ot}from"./chunk-ZQPKB4PK.js";import{a as tt,e as rt}from"./chunk-GOIFOI7T.js";import{a as jt}from"./chunk-UEGNDU4E.js";import{b as v,d as q,h as ne,j as Ot,k as ie,r as C}from"./chunk-CENSDK4Q.js";import{c as E}from"./chunk-6CLVK232.js";import{a as Bt}from"./chunk-S3RRST75.js";function Tn(e,t){return e[t]||e.default||null}function nr(e){return new Set(Object.values(e))}function lo({locationRef:e=window.location,windowRef:t=window}={}){let r=tr({locationRef:e}),n=()=>tr({locationRef:e});return t.addEventListener("popstate",n),{redirected:r,dispose:()=>t.removeEventListener("popstate",n)}}function tr({locationRef:e=window.location}={}){let t=tt();if(!t.default)return!1;let r=rt(e.hostname||e.host);if(!nr(t).has(r))return!1;let n=qn(e);if(n==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let i=Hn(t,r);if(n==="/"&&i!==null)return at(e,r,i),!0;let o=ir(t,r);if(o&&Bn({locationRef:e,path:n,host:r,role:o}))return!0;let a=`${e.search??""}${e.hash??""}`,s=st(`${n}${a}`,{locationRef:e,peta:t,currentHost:r});return s?(e.replace(s),!0):!1}function st(e,{locationRef:t=window.location,peta:r=tt(),currentHost:n=rt(t.hostname||t.host),inBuyerPreview:i=ne()}={}){if(!r.default||!nr(r).has(n))return null;let o=e.startsWith("/")?e:`/${e}`,a=o.search(/[?#]/),s=a===-1?o:o.slice(0,a),l=a===-1?"":o.slice(a);if(s==="/admin/tasks")return`${t.protocol}//${r.default}/tasks`;let c=ir(r,n);if(c)return Dn(c,s)||or(c,s)||On(s)||i&&c==="seller"&&!rr(s)?null:`${t.protocol}//${r.default}${s}${l}`;let p=rr(s),f=p?Tn(r,p):null;return!f||f===n?null:`${t.protocol}//${f}${s}${l}`}function at(e,t,r){e.replace(`${e.protocol}//${t}${r}`)}function ir(e,t){return Object.keys(e).find(r=>r!=="default"&&e[r]===t)??null}var Mn={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"],mitra:["/mitra"]};function Dn(e,t){return(Mn[e]??[]).some(r=>t===r||t.startsWith(`${r}/`))}function or(e,t){return e==="mitra"?t==="/login/mitra":t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function Bn({locationRef:e,path:t,host:r,role:n}){return t.startsWith("/google-login/")?or(n,t)?!1:(at(e,r,n==="mitra"?"/login/mitra":`/google-login/${n}`),!0):t.startsWith("/login/")&&t!==`/login/${n}`?(at(e,r,`/login/${n}`),!0):!1}function On(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function Hn(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":e.mitra&&t===e.mitra?"/login/mitra":null}function rr(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e==="/mitra"||e.startsWith("/mitra/")||e==="/login/mitra"?"mitra":e.startsWith("/google-login/")||e.startsWith("/login/")?Un(e):null}function Un(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":t==="mitra"?"mitra":null}function qn(e){let r=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}function po(e,t){let r=null,n=null,i=()=>r?Promise.resolve(r):(n??(n=Promise.resolve().then(e).then(a=>{let s=a?.[t];if(typeof s!="function")throw new Error(`Halaman ${t} tidak ditemukan di modulnya.`);return r=s,s}).catch(a=>{throw n=null,a})),n),o=(...a)=>{if(!r)throw new Error(`Halaman ${t} dipanggil sebelum kodenya dimuat.`);return r(...a)};return o.load=i,o.isLoaded=()=>!!r,o}function lt(e){return typeof e?.load=="function"?e.load:typeof e?.page?.load=="function"?e.page.load:null}var ar="projectB:page-code-reload",Fn=60*1e3;function U(e){let t=jn(e);if(!Ot(t)){ie();return}let r=st(t);if(r){window.location.replace(r);return}let n=window.location.pathname+window.location.search;t!==n&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function jn(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function go(e=document){let t=r=>{if(r.defaultPrevented||r.button!==0||r.metaKey||r.ctrlKey||r.shiftKey||r.altKey)return;let n=r.target.closest?.("a[href]");if(!n||n.target&&n.target!=="_self"||n.hasAttribute("download"))return;let i=n.getAttribute("href")||"";if(i.startsWith("#/")){r.preventDefault(),U(i);return}if(i===""||i==="#"){r.preventDefault();return}let o;try{o=new URL(n.href,window.location.href)}catch{return}o.origin!==window.location.origin||o.pathname===window.location.pathname&&o.search===window.location.search&&o.hash||(r.preventDefault(),U(o.pathname+o.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function Wn(e,t=null){if(!Array.isArray(e))return e??"public";let r=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(r)?r:e[0]??"public"}var sr=class{constructor({outlet:t,store:r,preloadManager:n,bus:i,notFound:o=null,guard:a=null,resolveMissing:s=null,resolveArea:l=null}={}){this.routes=[],this.resolveMissing=s,this.resolveArea=l,this.outletResolver=t,this.store=r,this.preloadManager=n,this.bus=i,this.notFound=o,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){U(t)}async handleChange(){this.navigationSeq=(this.navigationSeq??0)+1;let t=this.navigationSeq;C.beginNavigation();let r=this.location(),n=this.match(r.path);if(!n&&typeof this.resolveMissing=="function")try{await this.resolveMissing(r.path)&&(n=this.match(r.path))}catch(b){console.error("Gagal memuat modul rute secara malas.",b)}let i=n?.route??null,o=n?.params??{},a=this.guard?.({route:i,params:o,location:r,router:this,store:this.store,bus:this.bus})??{type:"allow",route:i},s=a.route??i,l=a.params??o;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let c=s?null:this.resolveArea?.(r.path)??null,p={name:s?.name??null,path:r.path,params:l,query:r.query,route:s,requestedRoute:i,area:c,access:a,store:this.store,router:this,bus:this.bus},[,f]=await Promise.all([this.ensureRoleSnapshot(s,c),this.loadRoutePage(s,r)]);if(t!==this.navigationSeq||!f)return;await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:p.name,path:p.path,params:p.params,query:p.query,route:s?{name:s.name,path:s.path,shell:s.shell??"public",role:s.role??"public",workingStateKey:s.workingStateKey??null}:c?{name:null,path:r.path,shell:c.shell??"app",role:c.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",p);let u=this.jalurTampil!==r.path;if(this.jalurTampil=r.path,this.gulirDitahan=!1,!s){await this.mountPage(this.notFound(p),p),this.pulangkanGulir(u),this.bus?.emit("route:mounted",p);return}s.workingStateKey&&this.store.destroyWorkingState(s.workingStateKey),await this.mountPage(s.page(p),p),this.pulangkanGulir(u),this.bus?.emit("route:mounted",p),this.prefetchNextPages(s),this.preloadManager?.hydrateRoute(s,p).then(()=>this.activePage?.__routeName===s.name?this.call(this.activePage,"hydrate",p):null).catch(b=>this.bus?.emit("route:hydrate-error",{error:b,route:s,context:p}))}pulangkanGulir(t){let r=this.gulirDitahan;this.gulirDitahan=!1,!(!t||r)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,r){let n=this.outlet(),i=Yn(t);i.__workingStateKey=r.route?.workingStateKey??null,i.__routeName=r.route?.name??null,this.activePage=i,await this.call(i,"bootstrap",r);let o=await i.mount(r);n.replaceChildren(o),await this.call(i,"bindEvents",r)}async loadRoutePage(t,r){let n=lt(t);if(!n)return!0;try{return await n(),!0}catch(o){console.error(`Gagal memuat kode halaman ${t?.name??""}.`,o)}let i=`${r?.path??"/"}${window.location.search??""}`;return Kn(i)||this.bus?.emit("route:page-load-error",{route:t,path:r?.path??null}),!1}prefetchNextPages(t){let r=t?.prefetch;try{r=typeof r=="function"?r():r}catch{return}if(!Array.isArray(r)||!r.length)return;let n=()=>r.forEach(i=>{lt({page:i})?.().catch(()=>{})});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(n,{timeout:1200}):window.setTimeout(n,600)}async ensureRoleSnapshot(t,r=null){if(!this.preloadManager)return null;if(!t)return r?.role&&r.role!=="public"?(this.preloadManager.ensureBackground(r.role),null):r?null:this.preloadManager.boot("public");let n=Wn(t.role,this.store);if(n==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let o=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");o&&o!=="public"&&this.preloadManager.ensureBackground(o)}return null}let i=t.preload?.snapshot;return Array.isArray(i)?this.preloadManager.ensureForRoute(n,i):this.preloadManager.boot(n)}async call(t,r,n={}){typeof t?.[r]=="function"&&await t[r](n)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",r=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(r))}}match(t){for(let r of this.routes){let n=t.match(r.pattern);if(n)return{route:r,params:n.groups??{}}}return null}compile(t){let r=this.normalize(t),n=[],i=r.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(o,a)=>(n.push(a),`__PARAM_${n.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(o,a)=>`(?<${n[Number(a)]}>[^/]+)`);return new RegExp(`^${i}$`)}normalize(t){let r=`/${String(t||"/").replace(/^#?\/?/,"")}`;return r==="/"?"/":r.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function Kn(e){try{let t=JSON.parse(window.sessionStorage.getItem(ar)||"null");if(t?.target===e&&Date.now()-Number(t.at??0)<Fn)return!1;window.sessionStorage.setItem(ar,JSON.stringify({target:e,at:Date.now()}))}catch{return!1}return window.location.assign(e),!0}function Yn(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}var F="modules.public.context",lr={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},R={get(){return v.get(F,{...lr})},current(){return this.get()},activeAffiliate(){return v.get(`${F}.affiliate`,null)},activeShowroom(){return v.get(`${F}.showroom`,null)},isAffiliateActive(){return v.get(`${F}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return v.get(`${F}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return v.get(`${F}.invalidSlug`,"")},setAffiliate(e){v.patchState(F,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){v.patchState(F,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){v.patchState(F,{...lr,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){v.patchState(F,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function cr(e,t="",r=""){let i=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(i.length<2||["af","a"].includes(i[0].toLowerCase()))return"";let[o,,...a]=i,s=String(r??"").trim()?encodeURIComponent(String(r).trim()):o,l=String(t??""),c=l&&!l.startsWith("?")?`?${l}`:l;return`/${[s,...a].join("/")}${c}`}var ae=["icon","shortcut icon","apple-touch-icon"],pr=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),br=new RegExp(`^(?:${Ht.join("|")})$`),Q=null,oe=null,ee=null,Le="",Z=null,Re=null,ze="",dr="",Te=null,he=null,ur="",ct=null;function Gn(e){let t=typeof window<"u"?window.location.pathname:"";return mr(t,e)||mr(Ne(),e)}function mr(e,t){let[r="",n=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(i=>{try{return decodeURIComponent(i).toLowerCase()}catch{return i.toLowerCase()}});return!r||n!==t||r==="af"||r==="a"||br.test(r)?"":r}var Be="",Oe="";function fr(e){return Be?`${Be} | ${e}`:e}function B(e){let t=String(e?.showroom?.icon_url??"").trim(),r=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!r||(Q===null&&(Q={title:document.title,icons:Object.fromEntries(ae.map(n=>[n,document.head.querySelector(`link[rel="${n}"]`)?.getAttribute("href")??null]))}),oe=e?.id??null,r&&(Oe=r,document.title=fr(r)),t&&ae.forEach(n=>He(n,t)))}function Me(){Q!==null&&(Oe="",document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(Q.title):Q.title,ae.forEach(e=>{let t=Q.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):He(e,t)}),Q=null,oe=null)}function He(e,t){let r=`link[rel="${e.replace(/"/g,'\\"')}"]`,n=document.head.querySelectorAll(r),i=n[0];i?n.forEach((o,a)=>a>0&&o.remove()):(i=document.createElement("link"),i.rel=e,document.head.append(i)),i.getAttribute("href")!==t&&(i.href=t)}var Y={setPageTitle(e=""){let t=String(e??"").trim();t!==Be&&(Be=t,Oe&&(document.title=fr(Oe)))},restore(){return R.setDefault(),null},current(){return R.current()},activeAffiliate(){return R.activeAffiliate()},activeShowroom(){return R.activeShowroom()},isAffiliateActive(){return R.isAffiliateActive()},invalidSlug(){return R.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=String(t.showroomSlug??Gn(r)).trim().toLowerCase(),i=this.activeAffiliate(),o=String(i?.showroom?.slug??"").toLowerCase();if(i?.slug?.toLowerCase?.()===r&&i.sellerUserId&&(!n||!o||o===n))return i.showroom&&B({id:i.showroom.id,showroom:i.showroom}),it(i.slug,i.showroom?.slug??""),fe(A.user()),i;let a=await Ft.validateReferralCode(r,{...t,showroomSlug:n});if(t.isStale?.())return null;if(!a?.is_valid||!a?.affiliate_id||!a?.seller_user_id)return ct=a?.affiliate_id?{slug:r,showroomSlug:String(a?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(r),null;ct=null;let s={id:Number(a.affiliate_id),slug:a.referral_code??r,sellerUserId:Number(a.seller_user_id),contactWhatsapp:a.contact_whatsapp??a?.affiliate?.phone_number??a?.showroom?.phone_number??a?.seller?.phone_number??"",chatToShowroom:a.chat_to_showroom===!0,profile:a.affiliate??null,seller:a.seller??null,showroom:a.showroom??null,isActive:a.showroom?.is_active!==!1};return R.setAffiliate(s),s.showroom?B({id:s.showroom.id,showroom:s.showroom}):oe!==null&&Me(),it(s.slug,s.showroom?.slug??""),fe(A.user()),s},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(he)return he;let e=Ut(),t=Ne(),r=()=>A.role()==="buyer"&&De(window.location.pathname);if(!e||t===ur||!r())return Promise.resolve(null);let n=()=>!!(this.activeAffiliate()||this.activeShowroom())||Ne()!==t||!r();return he=this.activateAffiliateBySlug(e,{isStale:n}).then(i=>(!i&&!n()&&(ur=t),i)).catch(()=>null).finally(()=>{he=null}),he},async activateShowroomBySlug(e,t={}){let r=String(e??"").trim().toLowerCase();if(!r)return this.clear(),null;let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r&&n.sellerUserId)return B(n),nt(n.slug),fe(A.user()),n;let i=await be.validateSlug(r,t);if(!i?.is_valid||!i?.seller_user_id)return this.clearInvalidSlug(r),null;let o={id:Number(i.showroom?.id??0),slug:i.slug??i.showroom?.slug??r,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.showroom?.phone_number??i?.seller?.phone_number??"",seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return R.setShowroom(o),B(o),nt(o.slug),fe(A.user()),o},clear(){oe!==null&&Me(),R.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(A.role()!=="buyer"||!De(e))return Promise.resolve(null);let t=A.user(),r=K(t);if(!r)return Promise.resolve(null);let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===r)return Le=r,Z=n,B(n),Promise.resolve(n);let i=this.activeAffiliate();if(i?.showroom?.slug?.toLowerCase?.()===r){let a={id:i.showroom.id,showroom:i.showroom};return Le=r,Z=a,B(a),Promise.resolve(a)}if(Le===r&&Z)return B(Z),Promise.resolve(Z);if(ze===r&&Re)return Re;if(dr===r)return Promise.resolve(null);Le=r,Z=null,dr=r,ze=r;let o=be.validateSlug(r).then(a=>{let s=A.user(),l=K(s);if(A.role()!=="buyer"||l!==r||!De(window.location.pathname)||!a?.is_valid||!a?.seller_user_id||!a?.showroom)return null;let c={id:Number(a.showroom.id??0),slug:a.slug??a.showroom.slug??r,sellerUserId:Number(a.seller_user_id),showroom:a.showroom,isActive:a.showroom.is_active!==!1};return Z=c,B(c),c}).catch(()=>null).finally(()=>{ze===r&&(Re=null,ze="")});return Re=o,o},applyAffiliateAccountBranding(e){let t=Number(e?.id??0);t&&(Te={id:t,showroom:{icon_url:e.iconUrl??"",tab_title:e.tabTitle??"",name:e.name??""}},B(Te))},syncBrandingFromPath(e=""){let t=String(e??""),r=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&r==="/daftar-showroom"){oe!==null&&Me(),(R.activeShowroom()||R.activeAffiliate())&&R.setDefault(),Jn();return}if(Xn(),De(r)&&A.role()==="buyer"){let s=K(A.user()),l=this.activeShowroom(),c=this.activeAffiliate();l&&(!s||l.slug?.toLowerCase?.()===s)?B(l):c?.showroom&&(!s||c.showroom.slug?.toLowerCase?.()===s)?B({id:c.showroom.id,showroom:c.showroom}):this.syncBuyerShowroomBranding(r);return}if(A.role()==="affiliate_admin"&&Vn(r)){Te&&B(Te);return}if(this.isCustomDomainShowroomPath(t))return;let i=/^\/(?:showrooms|s|af|a)\//.test(t),o=t.match(/^\/([^/]+)/),a=!!o&&!br.test(o[1]);i||a||(oe!==null&&Me(),(R.activeShowroom()||R.activeAffiliate())&&R.setDefault())},clearInvalidSlug(e){R.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),r=ct;if(!t||!e.params?.marketingSlug||r?.slug!==t||this.customDomainShowroomSlug())return!1;let n=cr(window.location.pathname,window.location.search,r.showroomSlug);return n?(window.location.replace(n),await new Promise(i=>setTimeout(i,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let r=String(e.path??""),n=this.customDomainShowroomSlug();if(n&&this.isCustomDomainShowroomPath(r))return n;let i=String(e.params?.slug??"").trim().toLowerCase();if(!i)return"";let o=r.startsWith(`/showrooms/${i}`)||r.startsWith(`/s/${i}`)||r===`/${i}`||r.startsWith(`/${i}/`),a=t.includes("showroom");return o||a?i:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let r=this.activeShowroom();return r?.id?{...e,showroom_id:r.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp){let i=t.showroom?.name??"";return{phone:t.contactWhatsapp,label:t.chatToShowroom?i?`Showroom ${i}`:"Showroom":t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""}}let r=this.activeShowroom();if(r?.contactWhatsapp)return{phone:r.contactWhatsapp,label:r.showroom?.name?`Showroom ${r.showroom.name}`:"Showroom",showroomSlug:r.slug??r.showroom?.slug??""};let n=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return n?{phone:n,label:"Listing"}:{phone:Bt.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),r=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!r&&Number(r.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let i=String(e.showroom_slug??"").trim();return i?`/${encodeURIComponent(i)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let r=this.activeShowroom();return r?.slug?`/${encodeURIComponent(r.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Vn(e=""){return/^\/(?:affiliate|profile|notifications)(?:\/|$)/.test(String(e??""))}function De(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Jn(){ee===null&&(ee={title:document.title,icons:Object.fromEntries(ae.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",pr&&ae.forEach(e=>He(e,pr))}function Xn(){ee!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(ee.title):ee.title,ae.forEach(e=>{let t=ee.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(r=>r.remove()):He(e,t)}),ee=null)}function te(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([n,i])=>{i!=null&&i!==""&&t.set(n,i)});let r=t.toString();return r?`?${r}`:""}var se={async snapshot(e={},t={}){let r=await C.get(`/notifications/snapshot${te(e)}`,t);return{unread_count:r.data?.unread_count??0,items:r.data?.items??[]}},async list(e={},t={}){let r=await C.get(`/notifications${te(e)}`,t);return{items:r.data?.items??[],next_cursor:r.data?.next_cursor??null,unread_count:r.data?.unread_count??0}},async markRead(e,t={}){let r=await C.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:r.data?.id??e,is_read:!!r.data?.is_read,read_at:r.data?.read_at??null,unread_count:r.data?.unread_count??0}},async markAllRead(e={}){let t=await C.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var mt="modules.notifications",hr=5,W=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),$={get(){return Zn(),v.get(mt,le())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),r=xr(t),n=wr(qe(e.items).slice(0,hr),t,r);return O({...t,unreadCount:_r(e,t,r),items:n,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:r=null}={}){let n=this.get(),i=xr(n),o=qe(e.items),a=t?pt(n.workingItems??[],o):o,s=wr(a,n,i);return O({...n,unreadCount:_r(e,n,i),workingItems:s,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:r??n.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let r=bt(e.status??this.get().activeFilter??"all"),n=e.cursor??null;this.setLoading(!0);try{let i=await se.list({...e,status:r},t);return this.hydrate(i,{append:!!n,filter:r})}catch(i){throw this.setError(i),i}},setLoading(e){O({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){O({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:ni(e)},"notifications:error")},applyMarkRead(e,t=ge()){let r=this.get(),n=String(e),i=yr(r.items,n)||yr(r.workingItems,n);O({...r,unreadCount:i?Math.max(0,Number(r.unreadCount??0)-1):Number(r.unreadCount??0),items:Ue(r.items,n,t),workingItems:Ue(r.workingItems,n,t),markingIds:{...r.markingIds??{},[n]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let r=this.get(),n=String(e),i={...r.markingIds??{}};delete i[n];let o=t.read_at??t.readAt??ge();return O({...r,unreadCount:ut(t.unread_count,t.unreadCount,r.unreadCount,0),items:Ue(r.items,n,o),workingItems:Ue(r.workingItems,n,o),markingIds:i,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let r=String(e??"");if(!r)return this.get();let n=this.get();if(ti(n,r)?.isRead)return n;this.applyMarkRead(r);try{let o=await se.markRead(r,t);return this.completeMarkRead(r,o)}catch(o){throw this.restore(n,"notifications:mark-read-rollback"),this.setError(o),o}},applyMarkAllRead(e=ge()){let t=this.get();O({...t,unreadCount:0,items:dt(t.items,e),workingItems:dt(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return O({...t,unreadCount:ut(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let r=await se.markAllRead(e);return this.completeMarkAllRead(r)}catch(r){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(r),r}},restore(e,t="notifications:rollback"){O(e??le(),t)},pushNotification(e){let t=vr(e);if(!t.id)return this.get();let r=this.get(),n=gr(r.items,t.id),i=gr(r.workingItems,t.id),o=!n&&!i&&!t.isRead?1:0,a=pt([t],r.items??[]).slice(0,hr),s=ei(t,r.activeFilter)?pt([t],r.workingItems??[]):r.workingItems??[];return O({...r,unreadCount:Math.max(0,Number(r.unreadCount??0)+o),items:a,workingItems:s,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){O(le(),"notifications:reset")},subscribe(e){return v.subscribe((t,r)=>{e(t.modules?.notifications??le(),r)},{includeScoped:!0})}};function Zn(){v.get(mt,void 0)===void 0&&O(le(),"notifications:init")}function O(e,t){v.patchState(mt,Qn(e),t)}function le(){return{unreadCount:W.unreadCount,items:[],workingItems:[],nextCursor:W.nextCursor,activeFilter:W.activeFilter,isHydrated:W.isHydrated,isLoading:W.isLoading,isMarkingAllRead:W.isMarkingAllRead,markingIds:{},error:W.error,lastSyncedAt:W.lastSyncedAt,lastMutationAt:W.lastMutationAt}}function Qn(e={}){return{...le(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:qe(e.items),workingItems:qe(e.workingItems),activeFilter:bt(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function qe(e=[]){return(Array.isArray(e)?e:[]).map(vr).filter(t=>t.id!=="")}function vr(e={}){let t=e.id??e.notification_id??"",r=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:ri(r)?r:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function bt(e){return["all","unread","read"].includes(e)?e:"all"}function ei(e,t="all"){let r=bt(t);return r==="unread"?!e.isRead:r==="read"?e.isRead:!0}function pt(e=[],t=[]){let r=new Set;return[...e,...t].filter(n=>{let i=String(n.id??"");return!i||r.has(i)?!1:(r.add(i),!0)})}function gr(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r)}function yr(e=[],t){let r=String(t);return(e??[]).some(n=>String(n.id)===r&&!n.isRead)}function ti(e,t){let r=String(t);return[...e.items??[],...e.workingItems??[]].find(n=>String(n.id)===r)??null}function Ue(e=[],t,r){let n=String(t);return(e??[]).map(i=>String(i.id)===n?{...i,isRead:!0,readAt:i.readAt??r}:i)}function dt(e=[],t){return(e??[]).map(r=>({...r,isRead:!0,readAt:r.readAt??t}))}function xr(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function _r(e={},t={},r=!1){let n=ut(e.unread_count,e.unreadCount,t.unreadCount,0);return r?Math.min(n,Number(t.unreadCount??0)):n}function wr(e=[],t={},r=!1){if(!r)return e;if(t.isMarkingAllRead)return dt(e,ge());let n=new Map;return[...t.items??[],...t.workingItems??[]].filter(i=>i?.isRead).forEach(i=>n.set(String(i.id),i.readAt??ge())),e.map(i=>{let o=n.get(String(i.id));return o?{...i,isRead:!0,readAt:o}:i})}function ut(...e){for(let t of e){let r=Number(t);if(Number.isFinite(r))return Math.max(0,r)}return 0}function ri(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function ni(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function ge(){return new Date().toISOString()}var kr={async list(e={},t={}){let r=await C.get(`/cars${te(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async detail(e,t={}){return(await C.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await C.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let r=await C.get(`/seller/cars${te(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async sellerStats(e={}){return(await C.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let r=await C.get(`/admin/cars${te(e)}`,t);return{cars:r.data?.cars??[],meta:r.meta??{}}},async adminDetail(e,t={}){return(await C.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await C.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},r={}){return(await C.patch(`/seller/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async sellerArchive(e,t={}){return(await C.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await C.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},r={}){return(await C.patch(`/admin/cars/${encodeURIComponent(e)}`,t,r)).data?.car??null},async adminArchive(e,t={}){return(await C.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,r={}){return(await C.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},r)).data?.car??null}};var Sr="",ye=null;function ii(){return K(A.user())}function ft({signal:e}={}){let t=ii();return t?(Sr===t&&ye||(Sr=t,ye=be.validateSlug(t,{signal:e}).then(r=>!r?.is_valid||!r?.showroom?null:{slug:t,id:Number(r.showroom.id??0),name:String(r.showroom.name??"").trim(),logoUrl:String(r.showroom.header_logo_url??"").trim(),headerColor:String(r.showroom.header_color??"").trim(),...Ar(r.showroom),whatsapp:String(r.contact_whatsapp??r.showroom.phone_number??r.seller?.phone_number??"").trim()}).catch(()=>(ye=null,null))),ye):Promise.resolve(null)}function Ar(e){return{iconUrl:String(e?.icon_url??"").trim(),phone:String(e?.phone_number??"").trim(),address:String(e?.address??"").trim(),cityName:String(e?.city_name??"").trim()}}var Er="",Fe=null;async function Cr(){let e=Ie(A.user());return e?((Er!==e||!Fe)&&(Er=e,Fe=Jt(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim(),...Ar(t)}).catch(()=>(Fe=null,null))),await Fe??ft()):null}async function Vo({limit:e=4,signal:t}={}){let r=await ft({signal:t});return r?.id?{cars:(await kr.list({limit:e,showroom_id:r.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:r}:{cars:[],showroom:r}}async function Jo(e,t){if(!t?.id)return;let r=window.location.pathname;await Y.restoreLastViewedMarketing(),window.location.pathname===r&&e?.navigate(Y.carDetailPathFor(t))}async function Nr(){if(await Y.restoreLastViewedMarketing(),Y.activeAffiliate()||Y.activeShowroom())return Y.resolveWhatsAppTarget(null);let e=await ft();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:Y.resolveWhatsAppTarget(null)}var Ir="pb-showroom-info-card-style";function Pr({id:e="showroom_info",title:t="Info Showroom",showroom:r=null,ownerName:n=null,phone:i="",emptyName:o="Belum ada showroom",className:a=""}={}){si();let s=X(r?.header_color)||Kt,l=document.createElement("section");l.id=e,l.className=`sic${a?` ${a}`:""}`,l.style.setProperty("--sic",s),l.style.setProperty("--sic-bg",$e(s,"135deg")),l.style.setProperty("--sic-fg",Pe(s));let c=document.createElement("div");c.id=`${e}_band`,c.className="sic-band";let p=document.createElement("div");p.className="sic-top",p.append(xe("h2","sic-label",t));let f=$r(r?.header_logo_url);if(f){let m=document.createElement("img");m.id=`${e}_logo`,m.className="sic-logo",m.src=f,m.alt="",m.loading="lazy",m.addEventListener("error",()=>m.remove(),{once:!0}),p.append(m)}let u=document.createElement("div");u.className="sic-row";let b=xe("p","sic-name",String(r?.name??"").trim()||o);b.id=`${e}_name`,u.append(ai(e,r),b),c.append(p,u),l.append(c);let h=document.createElement("dl");h.id=`${e}_facts`,h.className="sic-facts";let k=[];n!==null&&k.push(["pemilik","Pemilik",String(n).trim()||"-"]);let N=String(i??"").trim();N&&k.push(["telepon","Telepon",N]),k.push(["alamat","Alamat",oi(r)||"Alamat showroom belum diisi."]);let S=k.length===2;return k.forEach(([m,g,w])=>{let x=document.createElement("div");if(x.id=`${e}_${m}`,S&&m!=="alamat"&&(x.className="sic-full"),m==="alamat"){x.className="sic-wide";let d=document.createElement("dt");d.append(E("location",{className:"h-3 w-3 shrink-0"}),document.createTextNode(g)),x.append(d,xe("dd","",w))}else x.append(xe("dt","",g),xe("dd","",w));h.append(x)}),l.append(h),l}function oi(e){let t=String(e?.address??"").trim(),r=String(e?.city_name??"").trim();return!r||t.toLowerCase().includes(r.toLowerCase())?t:t?`${t}, ${r}`:r}function ai(e,t){let r=document.createElement("span");r.id=`${e}_avatar`,r.className="sic-avatar",r.setAttribute("aria-hidden","true");let n=()=>E("showroom",{className:"h-5 w-5"}),i=$r(t?.icon_url);if(i){let o=document.createElement("img");o.src=i,o.alt="",o.loading="lazy",o.addEventListener("error",()=>o.replaceWith(n()),{once:!0}),r.append(o)}else r.append(n());return r}function $r(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function xe(e,t,r){let n=document.createElement(e);return t&&(n.className=t),n.textContent=r??"",n}function si(){if(typeof document>"u"||document.getElementById(Ir))return;let e=document.createElement("style");e.id=Ir,e.textContent=`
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
  `,document.head.append(e)}var li=45e3,Ee=45e3,ci=2e3,_e=null,we="",ve=null,ke=v,Lr=Ee,ht=!1,G={setSnapshot(e={}){return $.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:r=v,...n}=t;$.setLoading(!0);try{let i=await se.snapshot(e,n);return we=ce(r.get?.("auth",null)),$.setSnapshot(i)}catch(i){throw $.setError(i),i}},async ensureSnapshot({force:e=!1,ttlMs:t=li,store:r=v}={}){let n=r?.get?.("auth",null)??v.get("auth",null);if(!We(n))return $.snapshot();let i=ce(n),o=$.get(),a=Number(o.lastSyncedAt??0),s=!!o.isHydrated&&we===i&&a>0&&Date.now()-a<t,l=!!o.isHydrated&&we===i&&a>0&&Date.now()-a<ci;return!e&&s||l?$.snapshot():(_e&&we===i||(we=i,_e=this.loadSnapshot({},{store:r}).catch(c=>($.setError(c),$.snapshot())).finally(()=>{_e=null})),_e)},hydrate(e={},t={}){return $.hydrate(e,t)},async loadList(e={},t={}){return $.loadList(e,t)},async markRead(e,t={}){return $.markRead(e,t)},async markAllRead(e={}){return $.markAllRead(e)},pushNotification(e){return $.pushNotification(e)},reset(){$.reset()},snapshot(){return $.snapshot()},working(){return $.working()},subscribe(e){return $.subscribe(e)},startPolling({intervalMs:e=Ee,store:t=v,immediate:r=!1}={}){return ke=t??v,Lr=pi(e),ht=!0,!je(ke)||Se()?(this.stopPolling({keepEnabled:!0}),!1):(ve!==null||(ve=window.setInterval(()=>{this.pollSnapshot({store:ke})},Lr),r&&this.pollSnapshot({store:ke})),!0)},stopPolling({keepEnabled:e=!1}={}){ve!==null&&(window.clearInterval(ve),ve=null),e||(ht=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=ke}={}){return!je(e)||Se()?Promise.resolve($.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=v,intervalMs:t=Ee}={}){if(typeof document>"u")return()=>{};let r=()=>{if(Se()){this.stopPolling({keepEnabled:!0});return}ht&&je(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",r),()=>document.removeEventListener("visibilitychange",r)},bindAuthReset(e){let t=ce(e?.get("auth",null));return e?.subscribe?.(r=>{let n=ce(r.auth);t!==n&&(t=n,$.reset())})??(()=>{})},bindAuthLifecycle(e=v){let t=ce(e?.get("auth",null));return e?.subscribe?.(r=>{let n=ce(r.auth);t!==n&&(t=n,$.reset(),We(r.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=v,{intervalMs:t=Ee}={}){let r=[];r.push(this.bindAuthLifecycle(e)),r.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),je(e)&&!Se()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let n=e?.subscribe?.(i=>{if(!We(i.auth)){this.stopPolling();return}Se()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return n&&r.push(n),()=>{r.splice(0).forEach(i=>i?.()),this.stopPolling()}}};function ce(e=null){let t=e?.user?.id??e?.user?.user_id??"",r=e?.role??e?.user?.role??"public";return`${t}:${r}`}function We(e=null){let t=e?.role??e?.user?.role??"public",r=e?.user?.id??e?.user?.user_id??null;return Wt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&r&&t!=="public")}function je(e=v){return We(e?.get?.("auth",null)??v.get("auth",null))}function Se(){return typeof document<"u"&&document.visibilityState==="hidden"}function pi(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):Ee}var di={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",showroom:"showroom",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell",dealer_visit_scheduled:"calendar",dealer_visit_visited:"circleCheck"},ui={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue",dealer_visit_scheduled:"blue",dealer_visit_visited:"green"};function Rr({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",r=di[t]??"bell",n=ui[t]??"blue",i=document.createElement("span");return i.className=`pb-notification-icon pb-notification-icon--${n}`,i.setAttribute("aria-hidden","true"),i.append(E(r,{className:"pb-notification-icon__svg"})),i}function pe(e,t){let r=String(e??"").trim();if(!r)return;let n=r.startsWith("#")?r.slice(1):r,i=n.startsWith("/")?n:`/${n}`;if(typeof t=="function"){t(i);return}U(i)}var mi=/^Komisi dari (.+?) sudah tercatat\.?$/i;function Tr(e={}){let t=String(e.type??""),r=e.data&&typeof e.data=="object"?e.data:{},n=String(e.title??"").trim(),i=String(e.body??"").trim();if(t==="commission_accrued"){let o=zr(r.commission_amount),a=i.match(mi)?.[1]?.trim()??"";return gt("Komisi masuk",a?`Dari ${a}`:i,o)}if(t==="settlement_paid"){let o=zr(r.requested_amount),a=Number(r.ledger_count??0)||0,s=a>0?`${a.toLocaleString("id-ID")} komisi sudah dibayarkan admin`:"Pembayaran komisi dari admin sudah selesai";return gt("Komisi dibayarkan",s,o)}return gt(n||"Notifikasi",i||"Aktivitas baru tersedia.",null)}function gt(e,t,r){let n=r===null?"":jt(r);return{title:e,detail:t,amount:r,amountLabel:n,summary:[n,t].filter(Boolean).join(" \xB7 ")}}function zr(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:null}var bi=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];function fi(e){let t=String(e??"").trim();if(!t)return null;let r=new Date(/^\d{4}-\d{2}-\d{2} \d/.test(t)?t.replace(" ","T"):t);return Number.isFinite(r.getTime())?r:null}function Mr(e,t=new Date){let r=fi(e);if(!r)return"";let n=Math.floor(Math.max(0,t.getTime()-r.getTime())/6e4);if(n<1)return"Baru saja";if(n<60)return`${n} menit lalu`;let i=Math.floor(n/60);if(i<24)return`${i} jam lalu`;let o=Math.floor(i/24);if(o<7)return`${o} hari lalu`;let a=r.getFullYear()===t.getFullYear()?"":` ${r.getFullYear()}`;return`${r.getDate()} ${bi[r.getMonth()]}${a}`}function Br({item:e={},onNavigate:t=null,onClose:r=null}={}){let n=document.createElement("article");n.className="pb-notification-item",n.id=`ntf_item_${hi(e.id)}`;let i=document.createElement("button");i.type="button",i.className="pb-notification-item__button",i.addEventListener("click",async()=>{let c=!Dr(e);try{c&&e.id&&await G.markRead(e.id);let p=e.linkUrl??e.link_url??"";p&&(r?.(),pe(p,t))}catch(p){q(p.message||"Gagal menandai notifikasi.",{type:"error"})}});let o=document.createElement("span");o.className=Dr(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",o.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content";let s=Tr(e);a.append(yt("h3",s.title),yt("p",s.summary));let l=yt("span",Mr(e.createdAt??e.created_at));return l.className="pb-notification-item__time",i.append(o,Rr({item:e}),a,l),n.append(i),n}function Dr(e={}){return!!(e.isRead??e.is_read)}function yt(e,t){let r=document.createElement(e);return r.textContent=t??"",r}function hi(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Hr({id:e="ntf_popover",open:t=!1,snapshot:r={},onClose:n=null,onNavigate:i=null}={}){let o=document.createElement("section");o.id=e,o.className=t?"pb-notification-popover is-open":"pb-notification-popover",o.hidden=!t,o.setAttribute("aria-hidden",t?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let s=document.createElement("section");s.className="pb-notification-popover__header";let l=document.createElement("h2");l.className="pb-notification-popover__title",l.textContent="Notifikasi";let c=document.createElement("button");c.type="button",c.className="pb-notification-popover__mark",c.textContent=r.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",c.disabled=!!(r.isMarkingAllRead||!Number(r.unreadCount??0)),c.addEventListener("click",async()=>{try{await G.markAllRead(),q("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(h){q(h.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),s.append(l,c);let p=document.createElement("section");p.className="pb-notification-popover__list";let f=Array.isArray(r.items)?r.items.slice(0,5):[];r.error?p.append(Or({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):f.length?f.forEach(h=>{p.append(Br({item:h,onNavigate:i,onClose:n}))}):p.append(Or({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let u=document.createElement("button");u.type="button",u.className="pb-notification-popover__footer",u.addEventListener("click",()=>{n?.(),pe("/notifications",i)});let b=document.createElement("span");return b.className="pb-notification-popover__footer-label",b.append(xt("bell","pb-notification-popover__footer-icon"),_t("span","Lihat semua notifikasi")),u.append(b,xt("chevronRight","pb-notification-popover__chevron")),o.append(a,s,p,u),o}function Or({title:e,body:t,icon:r}){let n=document.createElement("section");return n.className="pb-notification-popover__state",n.append(xt(r,"pb-notification-popover__state-icon"),_t("h3",e),_t("p",t)),n}function xt(e,t){let r=document.createElement("span");return r.className=t,r.append(E(e,{className:"block h-4 w-4 leading-none"})),r}function _t(e,t){let r=document.createElement(e);return r.textContent=t??"",r}var Ur="pb-notification-components-style",qr="notification_overlay_root";function Wr({idPrefix:e="ntf",onNavigate:t=null,compact:r=!1,subscribe:n=!0,withBackdrop:i=!1}={}){yi();let o=document.createElement("section");o.className="pb-notification-bell",o.id=`${e}_notification_host`;let a=!1,s=!1,l=null,c=null,p=null,f=null,u=null,b=()=>{a&&(a=!1,S(),g(),k())},h=()=>b(),k=()=>{if(s)return;if(S(),g(),!v.get("auth",{})?.isAuthenticated){o.hidden=!0,o.classList.remove("is-open"),o.replaceChildren(),a=!1;return}o.hidden=!1,o.classList.toggle("is-open",a);let x=G.snapshot(),d=G.working(),y={...x,isMarkingAllRead:d.isMarkingAllRead},_=Number(y.unreadCount??0),I=`${e}_ntf_popover`,J=`${e}_ntf_backdrop`,P=document.createElement("button");if(P.id=`${e}_ntf_bell_button`,P.type="button",P.className=r?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",P.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),P.setAttribute("aria-haspopup","dialog"),P.setAttribute("aria-expanded",a?"true":"false"),P.setAttribute("aria-controls",I),P.addEventListener("click",()=>{a=!a,k()}),P.append(E("bell",{className:"pb-notification-bell__icon"})),_>0){let z=document.createElement("span");z.id=`${e}_ntf_bell_badge`,z.className=_>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",z.textContent=_>99?"99+":_>9?String(_):"",z.dataset.count=_>99?"99+":String(_),z.setAttribute("aria-label",`${_} notifikasi belum dibaca`),P.append(z)}let M=a?Hr({id:I,open:a,snapshot:y,onClose:b,onNavigate:z=>pe(z,t)}):null;i&&M?(M.classList.add("pb-notification-popover--portal"),o.replaceChildren(P),m(J,M,P),N({button:P,popover:M})):M?(o.replaceChildren(P,M),N({button:P,popover:M})):o.replaceChildren(P)};return n&&(l=G.subscribe(k)),k(),window.addEventListener("popstate",h),o.dispose=()=>{s=!0,S(),g(),l?.(),window.removeEventListener("popstate",h)},o;function N({button:w,popover:x}){if(!a)return;let d=y=>{let _=y.target;_ instanceof Node&&(x.contains(_)||w.contains(_)||b())};document.addEventListener("pointerdown",d,!0),c=()=>document.removeEventListener("pointerdown",d,!0)}function S(){c?.(),c=null}function m(w,x,d){if(!a||!i||typeof document>"u"){g();return}let y=gi(),_=document.createElement("button");_.id=w,_.type="button",_.className="pb-notification-popover__backdrop is-open",_.hidden=!1,_.setAttribute("aria-hidden","true"),_.tabIndex=-1,_.addEventListener("click",b),y.append(_,x),f=_,u=x,Fr(d,x);let I=()=>Fr(d,x);window.addEventListener("resize",I,{passive:!0}),window.addEventListener("scroll",I,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",I),window.removeEventListener("scroll",I,{capture:!0})}}function g(){p?.(),p=null,f?.remove(),f=null,u?.remove(),u=null}}function gi(){let e=document.getElementById(qr);return e||(e=document.createElement("div"),e.id=qr,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Fr(e,t){if(!e?.isConnected||!t?.isConnected)return;let r=e.getBoundingClientRect(),n=window.innerWidth||document.documentElement.clientWidth||0,i=window.innerHeight||document.documentElement.clientHeight||0,o=12,a=Math.min(340,n-o*2),s=r.left+r.width/2,l=Math.max(o,r.bottom+10),c=Math.max(o,n-o-a),p=r.right+4-a,f=p<o?c:jr(p,o,c),u=jr(f+a-s-6,14,Math.max(14,a-26)),b=Math.max(220,i-l-o);t.style.setProperty("--pb-notification-popover-top",`${Math.round(l)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(f)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(b)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(u)}px`)}function jr(e,t,r){return Math.min(Math.max(e,t),r)}function yi(){if(document.getElementById(Ur))return;let e=document.createElement("style");e.id=Ur,e.textContent=`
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
  `,document.head.append(e)}var Kr={record({customerName:e,customerPhone:t,showroomSlug:r,referralCode:n=""}={}){return C.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:r,...n?{referral_code:n}:{}},{keepalive:!0})},async listForAffiliate(e={}){let t=await C.get("/affiliate/me/customer-contacts",e);return{contacts:t.data?.contacts??[],meta:t.meta??{}}},async listForShowroom(e,t={}){let r=await C.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:r.data?.contacts??[],meta:r.meta??{}}}};var Yr="pb-buyer-capsule-footer-style",Vr="byr_favorites_section";function Jr(e){let t=globalThis.document?.documentElement;if(!t)return;let r=X(e);if(!r){t.style.removeProperty("--byr-nav-accent");return}t.style.setProperty("--byr-nav-accent",Yt(r)==="light"?"#1f1f1f":r)}function ja({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:r=()=>"/",catalogActive:n=!1}={}){return xi({items:ot,isActive:i=>n&&i.id==="catalog"||en(i,e,r),resolveTarget:i=>Xr(i,r),onNavigate:t})}function xi({items:e=[],isActive:t=()=>!1,resolveTarget:r=c=>c.path,onNavigate:n=null,navId:i="byr_mobile_footer_nav",containerId:o="byr_mobile_footer_nav_container",idPrefix:a="byr_nav_mobile",ariaLabel:s="Navigasi buyer mobile",ds:l="buyer.mobile.footer"}={}){wt();let c=document.createElement("nav");c.id=i,c.className="byr-capsule-nav",c.dataset.ds=l,c.setAttribute("aria-label",s);let p=document.createElement("section");return p.id=o,p.className="byr-capsule-nav__bar",e.forEach(f=>{p.append(Zr({item:f,active:t(f),getTarget:()=>r(f),onNavigate:n,idPrefix:a}))}),c.append(p),c}function Xr(e,t){return e.id==="catalog"?t():e.path}function Zr({item:e,active:t,getTarget:r,onNavigate:n,idPrefix:i="byr_nav_mobile"}){let o=e.action?document.createElement("button"):document.createElement("a");if(o.id=`${i}_${e.id}`,o.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)o.type="button";else{let l=r();l?o.href=e.id==="catalog"?l:`#${l}`:o.setAttribute("aria-disabled","true")}o.addEventListener("click",l=>{if(l.preventDefault(),e.action==="whatsapp"){Ni();return}let c=r();c&&n?.(c)}),t&&o.setAttribute("aria-current","page");let a=document.createElement("span");a.className="byr-capsule-nav__icon",a.append(E(e.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=e.label,o.append(a,s),o.setAttribute("aria-label",e.label),o.title=e.label,o}function Wa({activePath:e="",onNavigate:t=null,resolveCatalogTarget:r=()=>"/",className:n=""}={}){wt();let i=document.createElement("nav");return i.className=n,i.setAttribute("aria-label","Navigasi buyer"),ot.forEach(o=>{i.append(Zr({item:o,active:en(o,e,r),getTarget:()=>Xr(o,r),onNavigate:t,idPrefix:"byr_nav_header"}))}),i}var _i="byr-whatsapp-form-modal",Qr="carlynk.whatsappContact";function wi(){try{let e=JSON.parse(window.localStorage.getItem(Qr)||"null"),t=String(e?.name??"").trim(),r=String(e?.phone??"").trim(),n=r.replace(/[^\d]/g,"");return t&&n.length>=9&&n.length<=15?{name:t,phone:r}:null}catch{return null}}function vi(e){try{window.localStorage.setItem(Qr,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function ki(e,t){let r=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!r)return null;let n=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:r,message:n,url:`https://wa.me/${r}?text=${encodeURIComponent(n)}`}}function Si(e,{mobile:t,popup:r}){t?Ci(e.phone,e.message,e.url):r?(r.opener=null,r.location.href=e.url):window.location.href=e.url}function Ei(e,t){let r=String(e?.showroomSlug??"").trim();r&&Kr.record({customerName:t.name,customerPhone:t.phone,showroomSlug:r,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function Ai(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function Ci(e,t,r){let n=!1,i=()=>{document.hidden&&(n=!0)};document.addEventListener("visibilitychange",i),window.addEventListener("pagehide",i),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",i),window.removeEventListener("pagehide",i),!n&&!document.hidden&&(window.location.href=r)},1600)}function Ni(){if(ne()){ie();return}wt();let e=Nr().catch(()=>null),t=A.isAuthenticated()?A.user():null,r=wi(),n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let i=Gr({id:"byr_whatsapp_name_input",label:"Nama",value:r?r.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),o=Gr({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:r?r.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),a=document.createElement("p");a.id="byr_whatsapp_form_error",a.className="byr-wa-form__error",a.hidden=!0;let s=document.createElement("p");s.id="byr_whatsapp_form_note",s.className="byr-wa-form__note",s.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let l=document.createElement("button");l.id="byr_whatsapp_submit_button",l.type="submit",l.className="byr-wa-form__submit",l.append(E("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(i.wrap,o.wrap,a,s,l),n.addEventListener("submit",async c=>{c.preventDefault();let p=i.input.value.trim(),f=o.input.value.replace(/[^\d]/g,""),u=p?f.length<9||f.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(a.textContent=u,a.hidden=!u,u){(p?o.input:i.input).focus();return}if(l.disabled)return;l.disabled=!0;let b=Ai(),h=b?null:window.open("","_blank"),k=await e,N={name:p,phone:o.input.value.trim()},S=ki(k,N);if(!S){l.disabled=!1,h?.close(),q("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}vi(N),Ei(k,N),er({notify:!1}),Si(S,{mobile:b,popup:h})}),Qt(n,{key:_i,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{i.input.value?o.input.value?l.focus():o.input.focus():i.input.focus()})}function Gr({id:e,label:t,value:r="",placeholder:n="",autocomplete:i="",type:o="text",inputMode:a=""}){let s=document.createElement("label");s.className="byr-wa-form__field",s.htmlFor=e;let l=document.createElement("span");l.className="byr-wa-form__label",l.textContent=t;let c=document.createElement("input");return c.id=e,c.type=o,c.className="byr-wa-form__input",c.value=r,c.placeholder=n,i&&(c.autocomplete=i),a&&(c.inputMode=a),s.append(l,c),{wrap:s,input:c}}function en(e,t,r=null){let n=String(t??"");return e.id==="home"?n==="/buyer":e.id==="favorites"?n==="/buyer/favorites":e.id==="history"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):e.id==="catalog"?n==="/"||n==="/buyer/cars"||Ii(n,r):!1}function Ii(e,t){try{let r=typeof t=="function"?t():"";if(!r)return!1;let n=i=>String(i||"/").replace(/\/+$/,"")||"/";return n(new URL(r,window.location.origin).pathname)===n(e)}catch{return!1}}function wt(){if(document.getElementById(Yr))return;let e=document.createElement("style");e.id=Yr,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${D("(min-width: 768px) and (max-width: 1023px)",`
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

    ${D("(min-width: 768px)",`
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
  `,document.head.append(e)}function tn(e=A.role()){if(e==="buyer"){let t=A.sessionUser(),r=qt(t)||K(t);return r?`/${encodeURIComponent(r)}/login`:"/"}if(e==="seller"||e==="seller_staff")return"/login/seller";if(e==="affiliate_admin"){let t=v.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug",null);return t?`/${encodeURIComponent(t)}`:"/"}return e==="partner"?"/login/mitra":"/"}var rn="pb-profile-menu-style",Ke="pb-profile-menu-root",an=264;function sn(e,{getUser:t,getRole:r,idPrefix:n="global"}){Ri();let i=`${n}_profile_menu`,o=null,a=null,s=!1,l=[];e.setAttribute("aria-haspopup","menu"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls",i);let c=()=>{if(o){f();return}p()};return e.addEventListener("click",c),{close:f,dispose(){f({restoreFocus:!1}),e.removeEventListener("click",c)}};function p(){let m=Li();o=document.createElement("div"),o.className="pb-profile-menu";let g=document.createElement("button");g.type="button",g.className="pb-profile-menu__backdrop",g.tabIndex=-1,g.setAttribute("aria-hidden","true"),g.addEventListener("click",()=>f()),a=u(),o.append(g,a),m.append(o),S(),e.setAttribute("aria-expanded","true"),e.setAttribute("aria-label","Tutup menu profil"),requestAnimationFrame(()=>o?.classList.add("is-open")),N()?.focus({preventScroll:!0});let w=y=>h(y),x=()=>S(),d=()=>f({restoreFocus:!1});document.addEventListener("keydown",w,!0),window.addEventListener("resize",x,{passive:!0}),window.addEventListener("scroll",x,{passive:!0,capture:!0}),window.addEventListener("popstate",d),l=[()=>document.removeEventListener("keydown",w,!0),()=>window.removeEventListener("resize",x),()=>window.removeEventListener("scroll",x,{capture:!0}),()=>window.removeEventListener("popstate",d)]}function f({restoreFocus:m=!0}={}){o&&(l.forEach(g=>g()),l=[],o.remove(),o=null,a=null,e.setAttribute("aria-expanded","false"),e.setAttribute("aria-label","Buka menu profil"),m&&e.isConnected&&e.focus({preventScroll:!0}))}function u(){let m=t?.()??null,g=document.createElement("div");g.className="pb-profile-menu__panel";let w=document.createElement("span");w.className="pb-profile-menu__pointer",w.setAttribute("aria-hidden","true");let x=document.createElement("div");x.className="pb-profile-menu__who";let d=document.createElement("strong");d.className="pb-profile-menu__name",d.id=`${i}_name`,d.textContent=String(m?.name??"").trim()||"Akun saya";let y=document.createElement("span");y.className="pb-profile-menu__email",y.textContent=String(m?.email??"").trim();let _=document.createElement("div");_.className="pb-profile-menu__who-text",_.append(d),y.textContent&&_.append(y),x.append(Pi(m),_);let I=document.createElement("div");I.id=i,I.className="pb-profile-menu__items",I.setAttribute("role","menu"),I.setAttribute("aria-labelledby",d.id);let J=nn({id:`${n}_profile_menu_profile`,icon:"user",label:"Profil Saya",onClick:()=>{f({restoreFocus:!1}),U("/profile")}}),P=document.createElement("div");P.className="pb-profile-menu__sep",P.setAttribute("role","separator");let M=nn({id:`${n}_profile_menu_logout`,icon:"logout",label:s?"Memproses...":"Logout",danger:!0,onClick:()=>b(M)});return M.disabled=s,I.append(J,P,M),g.append(w,x,I),g}async function b(m){if(s)return;s=!0,m.disabled=!0,m.querySelector(".pb-profile-menu__label").textContent="Memproses...";let g=tn(r?.());try{await Gt.logout(),s=!1,f({restoreFocus:!1}),q("Logout berhasil.",{type:"success"}),U(g)}catch(w){s=!1,m.isConnected&&(m.disabled=!1,m.querySelector(".pb-profile-menu__label").textContent="Logout"),q(w?.message||"Logout gagal.",{type:"error"})}}function h(m){if(!a)return;let g=k(),w=g.indexOf(document.activeElement);if(m.key==="Escape"){m.preventDefault(),m.stopPropagation(),f();return}if(m.key==="Tab"){m.preventDefault(),f();return}if(m.key==="ArrowDown"||m.key==="ArrowUp"){if(m.preventDefault(),g.length===0)return;let x=m.key==="ArrowDown"?1:-1,d=w<0?0:(w+x+g.length)%g.length;g[d].focus();return}(m.key==="Home"||m.key==="End")&&(m.preventDefault(),g[m.key==="Home"?0:g.length-1]?.focus())}function k(){return a?[...a.querySelectorAll('[role="menuitem"]:not(:disabled)')]:[]}function N(){return k()[0]??null}function S(){if(!a||!e.isConnected)return;let m=e.getBoundingClientRect(),g=window.innerWidth||document.documentElement.clientWidth||0,w=12,x=Math.min(an,g-w*2),d=Math.max(w,g-w-x),y=on(m.right+4-x,w,d),_=Math.max(w,m.bottom+10),I=m.left+m.width/2,J=on(y+x-I-6,14,Math.max(14,x-26));a.style.setProperty("--pbpm-top",`${Math.round(_)}px`),a.style.setProperty("--pbpm-left",`${Math.round(y)}px`),a.style.setProperty("--pbpm-width",`${Math.round(x)}px`),a.style.setProperty("--pbpm-pointer-right",`${Math.round(J)}px`)}}function nn({id:e,icon:t,label:r,danger:n=!1,onClick:i}){let o=document.createElement("button");o.type="button",o.id=e,o.className=`pb-profile-menu__item${n?" is-danger":""}`,o.setAttribute("role","menuitem");let a=document.createElement("span");a.className="pb-profile-menu__icon",a.append(E(t,{className:"block leading-none"}));let s=document.createElement("span");return s.className="pb-profile-menu__label",s.textContent=r,o.append(a,s),o.addEventListener("click",i),o}function Pi(e){let t=document.createElement("span");t.className="pb-profile-menu__avatar",t.setAttribute("aria-hidden","true");let r=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"",n=()=>{t.textContent=$i(e)};if(r){let i=document.createElement("img");i.src=r,i.alt="",i.addEventListener("error",n,{once:!0}),t.append(i)}else n();return t}function $i(e){let t=String(e?.name??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function on(e,t,r){return Math.min(Math.max(e,t),r)}function Li(){let e=document.getElementById(Ke);return e||(e=document.createElement("div"),e.id=Ke,document.body.append(e)),e}function Ri(){if(document.getElementById(rn))return;let e=document.createElement("style");e.id=rn,e.textContent=`
    #${Ke} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${Ke}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${an}px);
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
  `,document.head.append(e)}var zi=/^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i,cn=new Set([320,640,1280]);function vt(e,t=640){let r=String(e??"").trim();return cn.has(t)&&zi.test(r)?`${r}?w=${t}`:r}var Ti=/^\/storage\/uploads\/inspections\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function is(e,t=320){let r=String(e??"").trim();return cn.has(t)&&Ti.test(r)?`${r}?w=${t}`:r}var ln=960,Mi=/^\/storage\/uploads\/sliders\/(?:showrooms\/\d+\/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;function pn(e,t=ln){let r=String(e??"").trim();return t!==ln?r:Mi.test(r)?`${r}?w=${t}`:r}var hn={elegant_gradient:"Elegant Gradient Hero",glassmorphism:"Glassmorphism Banner",minimal_product:"Minimal Product Highlight",full_image:"Full Image Banner"},Et=["shape_triangle","shape_circle","shape_slant","shape_arch","shape_wave"],dn=!1;function us({sliders:e=[],fallback:t=null,idPrefix:r="sld",context:n="public",onNavigate:i=null,resolveCtaUrl:o=null,imageWidth:a=null}={}){let s=Gi(e).map(L=>a&&L.image_url?{...L,image_url:pn(Ct(L.image_url),a)}:L);if(!s.length)return typeof t=="function"?t():t;xn();let l=s[0],c=St(l),p=["public","buyer"].includes(n)&&s.length>1,f=`${r}_slider_banner`,u=document.createElement("section");u.id=f,u.className=["pb-slider-banner",p?"pb-slider-side-peek":"",p?"pb-slider-layout-pending":"",`pb-slider-${c}`,`pb-slider-anim-${bn(l)}`,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].join(" "),u.dataset.ds=`${n}.slider.banner`,u.dataset.template=c;let b=document.createElement("section");b.className="pb-slider-track";let k=(p?[s[s.length-1],...s,s[0]]:s).map((L,H)=>{let T=document.createElement("section");return T.className="pb-slider-item",T.dataset.sliderItemIndex=String(p?mn(H-1,s.length):H),T.append(Hi(L,{idPrefix:r,onNavigate:i,resolveCtaUrl:o,count:s.length})),T});b.append(...k);let N=ji(s.length,0),S=0,m=p?1:0,g=null,w=null,x=()=>{window.clearTimeout(w),w=window.setTimeout(()=>d(0,!1),80)},d=(L=0,H=!0)=>{let T=k[m];if(!T)return;let Qe=p?(u.clientWidth-T.offsetWidth)/2:0;b.style.transition=H?"":"none",b.style.transform=`translate3d(${L+Qe-T.offsetLeft}px,0,0)`},y=(L,H="initial",T=!0,Qe=null)=>{S=mn(L,s.length),m=Qe??(p?S+1:S);let Tt=s[S],Mt=St(Tt),Ln=H==="prev"?"pb-slider-direction-prev":H==="next"?"pb-slider-direction-next":H==="initial"?"pb-slider-initial-static":"";u.dataset.template=Mt,u.className=["pb-slider-banner",p?"pb-slider-side-peek":"",p&&u.classList.contains("pb-slider-layout-pending")?"pb-slider-layout-pending":"",`pb-slider-${Mt}`,`pb-slider-anim-${bn(Tt)}`,Ln,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].filter(Boolean).join(" "),k.forEach((Ce,et)=>{let Dt=et===m,Rn=p&&et===m-1,zn=p&&et===m+1;Ce.classList.toggle("pb-slider-item-active",Dt),Ce.classList.toggle("pb-slider-item-before-active",Rn),Ce.classList.toggle("pb-slider-item-after-active",zn),Ce.setAttribute("aria-hidden",Dt?"false":"true")}),d(0,T),Yi(N,S)},_=()=>{if(p){if(m===0){y(s.length-1,"initial",!1,s.length);return}m===s.length+1&&y(0,"initial",!1,1)}},I=()=>{let L=p?m+1:S+1;y(S+1,"next",!0,L)},J=()=>{let L=p?m-1:S-1;y(S-1,"prev",!0,L)},P=()=>{I(),z()},M=()=>{J(),z()},z=()=>{Ze(),!(s.length<=1)&&(g=window.setTimeout(()=>{I(),z()},5200))},Ze=()=>{g&&(window.clearTimeout(g),g=null)};N.addEventListener("click",L=>{let H=L.target?.closest?.("[data-slider-index]");if(!H)return;let T=Number(H.dataset.sliderIndex);y(T,T<S?"prev":"next",!0,p?T+1:T),z()}),Wi(u,b,{enabled:s.length>1,slideCount:s.length,getActiveIndex:()=>S,onDrag:L=>d(L,!1),onSnapBack:()=>d(0,!0),onNext:P,onPrevious:M});let zt=p&&typeof ResizeObserver=="function"?new ResizeObserver(x):null;return zt?.observe(u),u.dispose=()=>{Ze(),window.clearTimeout(w),window.removeEventListener("resize",x),zt?.disconnect()},u.addEventListener("pb-slider:pause",Ze),u.addEventListener("pb-slider:resume",z),window.addEventListener("resize",x),b.addEventListener("transitionend",L=>{L.target!==b||L.propertyName!=="transform"||_()}),u.append(b,N),y(0,"initial",!1),p&&requestAnimationFrame(()=>{requestAnimationFrame(()=>{d(0,!1),u.classList.remove("pb-slider-layout-pending")})}),z(),u}function ms(){return Object.entries(hn).map(([e,t])=>({value:e,label:t}))}function bs(){return[{value:"landing_hero",label:"Landing Hero"},{value:"buyer_home",label:"Buyer Home"},{value:"public_home",label:"Public Home"}]}function fs(){return[{value:"fade",label:"Fade"},{value:"slide",label:"Slide"},{value:"zoom",label:"Zoom"},{value:"rise",label:"Rise"},{value:"none",label:"None"}]}function Di(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-gradient-inner";let a=document.createElement("section");a.className="pb-slider-copy",a.append(At("Promo utama","sparkles"),V("h1","pb-slider-title",e.title||"Promo pilihan"),V("p","pb-slider-description",e.description||e.body_text||"Konten promo terbaru tersedia untuk katalog pilihan."),Ve(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}));let s=Ge(e,"pb-slider-image-panel");return o.append(a,s),o}function Bi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-glass-inner";let a=Ge(e,"pb-slider-image-panel pb-slider-floating-media"),s=document.createElement("section");return s.className="pb-slider-glass-card",s.append(At("Buyer banner","crown"),V("h1","pb-slider-title",e.title||"Rekomendasi premium"),V("p","pb-slider-description",e.description||e.body_text||"Banner personal untuk highlight terbaru."),Ve(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o.append(a,s),o}function Oi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:i}){let o=document.createElement("section");return o.className="pb-slider-inner pb-slider-minimal-inner",o.append(Ge(e,"pb-slider-image-panel pb-slider-product-media"),Fi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o}function Hi(e,t){let r=St(e);return Et.includes(r)?qi(e,t,r):r==="full_image"?Ui(e):r==="glassmorphism"?Bi(e,t):r==="minimal_product"?Oi(e,t):Di(e,t)}function Ui(e){let t=document.createElement("section");return t.className="pb-slider-inner pb-slider-full-image-inner",t.append(Ge(e,"pb-slider-full-image-panel")),t}function gn(e,t,r,n){let i=document.createElement(e);i.className=`pb-shape-inner pb-${t.replace("_","-")}`;let o=l=>{let c=document.createElement("span");return c.className=`pb-shape-layer is-${l}`,c.setAttribute("aria-hidden","true"),c},a=document.createElement("span");a.className="pb-shape-photo";let s=Ct(r);if(s){let l=document.createElement("img");l.src=s,l.alt=n,l.loading="eager",l.decoding="async",l.className="pb-shape-img",a.append(l)}else a.append(E("car",{className:"pb-shape-placeholder"}));return i.append(o("a"),o("b"),o("c"),a,o("d")),i}function qi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n},i){let o=gn("section",i,e.image_url,e.image_alt||e.title||"Gambar slider");o.classList.add("pb-slider-inner");let a=document.createElement("section");a.className="pb-shape-copy",a.append(V("h2","pb-shape-title",e.title||"Promo pilihan"));let s=String(e.description||e.body_text||"").trim();s&&a.append(V("p","pb-shape-text",s));let l=Ve(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n});return l.classList.add("pb-shape-cta"),a.append(l),o.append(a),o}function hs(e,t=""){xn();let r=Et.includes(e)?e:"full_image",n=gn("span",r==="full_image"?"shape_full":r,t,"");if(n.classList.add("pb-shape-art"),n.setAttribute("aria-hidden","true"),r!=="full_image"){let i=document.createElement("span");i.className="pb-shape-copy";for(let o of["is-1","is-2","is-pill"]){let a=document.createElement("span");a.className=`pb-shape-line ${o}`,i.append(a)}n.append(i)}return n}function Fi(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=document.createElement("section");return i.className="pb-slider-copy pb-slider-product-copy",i.append(At("Featured collection","tag"),V("h1","pb-slider-title",e.title||"Pilihan unggulan"),V("p","pb-slider-description",e.description||e.body_text||"Highlight produk terbaru dengan tampilan bersih."),Ve(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),i}function Ge(e,t){let r=document.createElement("section");r.className=t;let n=Ct(e.image_url);if(n){let i=document.createElement("img");i.src=n,i.alt=e.image_alt||e.title||"Slider image",i.loading="eager",i.className="pb-slider-image",r.append(i)}else r.append(E("car",{className:"pb-slider-placeholder-icon"}));return r}function Ve(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let i=e.cta_text||"Lihat Detail",o=typeof n=="function"?String(n(e.cta_url||"",e)||"").trim():String(e.cta_url||"").trim(),a=Vt({label:i,variant:"primary",onClick:()=>{if(o){if(o.startsWith("#/")){let s=o.slice(1);r?r(s):U(s);return}if(o.startsWith("/")){r?r(o):U(o);return}if(ne()){ie();return}window.location.href=o}},designHook:"shared.button.primary"});return a.id=`${t}_slider_cta_button`,a.classList.add("pb-slider-cta"),a.append(E("arrowRight",{className:"block h-4 w-4 leading-none"})),a}function At(e,t){let r=document.createElement("span");return r.className="pb-slider-pill",r.append(E(t,{className:"block h-3.5 w-3.5 leading-none"}),document.createTextNode(e)),r}function ji(e,t=0){let r=document.createElement("section");return r.className="pb-slider-dots",Array.from({length:Math.max(1,Math.min(Number(e||1),5))}).forEach((n,i)=>{let o=document.createElement("button");o.type="button",o.className=i===t?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",o.dataset.sliderIndex=String(i),o.setAttribute("aria-label",`Tampilkan slider ${i+1}`),o.setAttribute("aria-current",i===t?"true":"false"),r.append(o)}),r}function Wi(e,t,{enabled:r,slideCount:n,getActiveIndex:i,onDrag:o,onSnapBack:a,onNext:s,onPrevious:l}){if(!r)return;let c=0,p=0,f=0,u=!1,b=!1,h=null,k=48,N=64;e.classList.add("pb-slider-swipeable");let S=d=>d?.closest?.("button,a,input,select,textarea"),m=(d,y,_)=>{S(_)||(u=!0,b=!1,c=d,p=y,f=d,e.dispatchEvent(new CustomEvent("pb-slider:pause")))},g=(d,y)=>{if(!u)return!1;let _=d-c,I=y-p;return f=d,!b&&Math.abs(I)>N&&Math.abs(I)>Math.abs(_)?(u=!1,a(),e.dispatchEvent(new CustomEvent("pb-slider:resume")),!1):Math.abs(_)<8?!1:(b=!0,t.classList.add("pb-slider-track-dragging"),o(Ki(_,i(),n)),!0)},w=d=>{if(!u)return;u=!1,t.classList.remove("pb-slider-track-dragging");let y=f-c,_=d-p;if(Math.abs(y)<k||Math.abs(_)>N){a(),e.dispatchEvent(new CustomEvent("pb-slider:resume"));return}if(y<0){s();return}l()},x=()=>{u=!1,b=!1,t.classList.remove("pb-slider-track-dragging"),a(),e.dispatchEvent(new CustomEvent("pb-slider:resume"))};e.addEventListener("pointerdown",d=>{d.pointerType==="mouse"&&d.button!==0||(m(d.clientX,d.clientY,d.target),u&&e.setPointerCapture&&e.setPointerCapture(d.pointerId))}),e.addEventListener("pointermove",d=>{g(d.clientX,d.clientY)&&d.preventDefault()}),e.addEventListener("pointerup",d=>{w(d.clientY),e.hasPointerCapture?.(d.pointerId)&&e.releasePointerCapture(d.pointerId)}),e.addEventListener("pointercancel",d=>{x(),e.hasPointerCapture?.(d.pointerId)&&e.releasePointerCapture(d.pointerId)}),e.addEventListener("touchstart",d=>{if(h!==null||!d.changedTouches.length)return;let y=d.changedTouches[0];h=y.identifier,m(y.clientX,y.clientY,d.target)},{passive:!0}),e.addEventListener("touchmove",d=>{if(h===null)return;let y=un(d.changedTouches,h);y&&g(y.clientX,y.clientY)&&d.preventDefault()},{passive:!1}),e.addEventListener("touchend",d=>{if(h===null)return;let y=un(d.changedTouches,h);y&&(h=null,w(y.clientY))},{passive:!0}),e.addEventListener("touchcancel",()=>{h=null,x()},{passive:!0})}function un(e,t){return Array.from(e).find(r=>r.identifier===t)??null}function Ki(e,t,r){let n=t<=0,i=t>=r-1;return n&&e>0||i&&e<0?e*.32:e}function Yi(e,t){e.querySelectorAll("[data-slider-index]").forEach(r=>{let n=Number(r.dataset.sliderIndex)===Number(t);r.className=n?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",r.setAttribute("aria-current",n?"true":"false")})}function Gi(e){return(Array.isArray(e)?e:[]).filter(Boolean).filter(t=>t.is_active!==!1).sort((t,r)=>Number(t.sort_order??0)-Number(r.sort_order??0)).slice(0,5)}function mn(e,t){return t<=0?0:(Number(e)%t+t)%t}function St(e){return Et.includes(e?.template_key)||Object.prototype.hasOwnProperty.call(hn,e?.template_key)?e.template_key:"elegant_gradient"}function bn(e){let t=String(e?.animation_key||"fade");return["fade","slide","zoom","rise","none"].includes(t)?t:"fade"}function Ct(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function V(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}var Vi="pb-slider-phone-scope",yn="pb-slider-compact",Ji=".pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner:not(.pb-slider-full-image-inner){grid-template-columns:minmax(0,1fr) 38%;grid-template-rows:minmax(0,1fr);align-items:stretch;align-content:stretch;gap:10px;padding:12px 12px 12px 14px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner.pb-slider-glass-inner{grid-template-columns:38% minmax(0,1fr);padding:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-image-panel{order:2;width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-image-panel{order:1}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-copy,.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-card{order:1;align-content:center;gap:5px;max-width:100%;min-height:0}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-glass-card{order:2;padding:8px 10px;border-radius:12px;box-shadow:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-pill{display:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-title{font-size:15px;line-height:1.12;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-description{font-size:10px;line-height:1.3;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 10px!important;font-size:10px!important}",fn=".pb-slider-banner{aspect-ratio:16/6.4;border-radius:16px}.pb-slider-side-peek{border-radius:0}.pb-slider-item{flex-basis:78%;border-radius:12px}.pb-slider-item-before-active{border-radius:0 12px 12px 0}.pb-slider-item-after-active{border-radius:12px 0 0 12px}.pb-slider-item-active{border-radius:12px}.pb-slider-track{gap:10px}.pb-slider-context-buyer:not(.pb-slider-side-peek){aspect-ratio:auto;min-height:250px}.pb-slider-inner{grid-template-columns:minmax(0,58%) minmax(86px,42%);gap:9px;padding:12px}#pubcat_slider_banner .pb-slider-inner,#byr_slider_banner .pb-slider-inner{padding-top:9px;padding-bottom:9px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr);align-content:start;gap:7px;padding:11px 12px 28px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-inner,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-minimal-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr)}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-image-panel,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-media{order:1;min-height:0;aspect-ratio:16/7;width:100%;height:auto}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-copy,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-card,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-copy{order:2}.pb-slider-full-image-inner{padding:0}.pb-slider-glass-inner{grid-template-columns:minmax(86px,42%) minmax(0,58%)}.pb-slider-copy,.pb-slider-glass-card{gap:6px}.pb-slider-context-buyer .pb-slider-copy,.pb-slider-context-buyer .pb-slider-glass-card{gap:4px;max-width:100%}.pb-slider-title{font-size:13.3px;line-height:1.08}.pb-slider-context-buyer .pb-slider-title{font-size:11.6px;line-height:1.08;-webkit-line-clamp:2}.pb-slider-description{font-size:8.3px;line-height:1.32}.pb-slider-context-buyer .pb-slider-description{font-size:8px;line-height:1.25;-webkit-line-clamp:1}.pb-slider-pill{padding:4px 7px;font-size:8px}.pb-slider-context-buyer .pb-slider-pill{padding:3px 6px;font-size:8px}.pb-slider-glass-card{border-radius:14px;padding:10px}.pb-slider-context-buyer .pb-slider-glass-card{padding:8px}.pb-slider-image-panel{border-radius:14px}.pb-slider-full-image-panel{border-radius:inherit}.pb-slider-cta{min-height:30px!important;padding:5px 9px!important;font-size:8.3px!important}.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 8px!important;font-size:8px!important}.pb-slider-dots{bottom:8px}.pb-slider-dot{width:6px;height:6px}.pb-slider-dot-active{width:16px}",kt=(e=0)=>{let t=n=>n-e,r=`M${t(38)} 0C${t(20)} 20 ${t(52)} 40 ${t(32)} 62C${t(18)} 78 ${t(24)} 90 ${t(36)} 100H100V0Z`;return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${r}'/></svg>`)}")`},Ye=e=>`-webkit-mask-image:${e};mask-image:${e};-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat`,Xi=[".pb-shape-inner{--sh-tone:var(--pb-slider-tone,#2d6d70);--sh-ink:color-mix(in srgb,var(--sh-tone) 62%,#000000);--sh-deep:color-mix(in srgb,var(--sh-tone) 38%,#000000);--sh-soft:color-mix(in srgb,var(--sh-tone) 15%,#ffffff);--sh-paper:color-mix(in srgb,var(--sh-tone) 5%,#ffffff);--sh-gold:#f2c66d;--sh-cta-bg:#ffffff;--sh-cta-fg:var(--sh-ink);position:absolute;inset:0;display:block;overflow:hidden;container-type:size;isolation:isolate;color:#ffffff}",".pb-slider-banner .pb-slider-inner.pb-shape-inner{display:block;padding:0!important}",".pb-shape-inner>*{position:absolute;display:block}",".pb-shape-layer{pointer-events:none}",".pb-shape-photo{z-index:2;overflow:hidden;background:var(--sh-soft)}",".pb-shape-img{display:block;width:100%;height:100%;object-fit:cover}",".pb-shape-placeholder{position:absolute;inset:0;display:grid;place-items:center;font-size:24cqh;color:var(--sh-ink);opacity:.35}",".pb-shape-copy{z-index:5;top:0;bottom:0;left:5.4cqw;width:47cqw;display:grid;align-content:center;justify-items:start;gap:2.6cqh;min-width:0}",".pb-shape-title{margin:0;font-size:clamp(12px,10.6cqh,26px);line-height:1.14;font-weight:850;letter-spacing:-.005em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",".pb-shape-text{margin:0;font-size:clamp(9px,6.8cqh,15px);line-height:1.38;font-weight:600;opacity:.9;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",".pb-slider-banner .pb-shape-inner .pb-slider-cta.pb-shape-cta{margin-top:1.8cqh;min-height:clamp(22px,18cqh,38px)!important;padding:0 clamp(9px,7.6cqh,16px)!important;gap:clamp(4px,3.4cqh,7px)!important;border:0!important;border-radius:999px!important;background:var(--sh-cta-bg)!important;color:var(--sh-cta-fg)!important;font-size:clamp(9px,6.9cqh,14px)!important;font-weight:800!important;box-shadow:0 4px 14px rgba(0,0,0,.16)}",".pb-slider-banner .pb-shape-inner .pb-shape-cta>i,.pb-slider-banner .pb-shape-inner .pb-shape-cta>svg{width:1.05em!important;height:1.05em!important;font-size:1em}",".pb-shape-line{position:static!important;display:block;height:8cqh;border-radius:999px;background:currentColor}",".pb-shape-line.is-1{width:78%}",".pb-shape-line.is-2{width:54%;opacity:.55}",".pb-shape-line.is-pill{width:40%;height:14cqh;margin-top:2.5cqh;background:var(--sh-cta-bg);opacity:1}",".pb-shape-art .pb-shape-copy{gap:6cqh}",".pb-shape-full{background:var(--sh-ink)}.pb-shape-full .pb-shape-photo{inset:0}",".pb-shape-triangle{background:radial-gradient(130% 160% at 0% 0%,var(--sh-tone) 0%,var(--sh-ink) 52%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}",".pb-shape-triangle .is-a{inset:0;z-index:1;background:rgba(255,255,255,.12);clip-path:polygon(88% 0,100% 0,100% 100%,27% 100%)}",".pb-shape-triangle .is-b{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(95.4% 0,100% 0,100% 100%,34.4% 100%)}",`.pb-shape-triangle .is-c{left:0;top:0;width:36cqw;height:64cqh;z-index:1;background-image:radial-gradient(rgba(255,255,255,.2) 1px,transparent 1.6px);background-size:9px 9px;${Ye("linear-gradient(140deg,#000 0%,transparent 72%)")}}`,".pb-shape-triangle .pb-shape-photo{inset:0 0 0 39%;clip-path:polygon(100% 0,100% 100%,0 100%)}",".pb-shape-triangle .is-d{display:none}",".pb-shape-circle{background:radial-gradient(90% 140% at 0% 0%,#ffffff 0%,var(--sh-paper) 55%,var(--sh-soft) 160%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}",".pb-shape-circle .is-a{z-index:1;width:156cqh;height:156cqh;right:-40cqh;top:-28cqh;border-radius:50%;background:var(--sh-soft)}",".pb-shape-circle .is-b{z-index:1;width:98cqh;height:98cqh;top:1cqh;right:calc(6cqw - 8cqh);border-radius:50%;border:1.5px dashed color-mix(in srgb,var(--sh-tone) 50%,transparent)}",".pb-shape-circle .pb-shape-photo{width:82cqh;height:82cqh;top:9cqh;right:6cqw;border-radius:50%;box-shadow:0 0 0 2.5px #ffffff,0 10px 26px color-mix(in srgb,var(--sh-ink) 30%,transparent)}",".pb-shape-circle .is-c{z-index:3;width:13cqh;height:13cqh;top:9cqh;right:calc(6cqw + 70cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 0 0 2.5px #ffffff}",".pb-shape-circle .is-d{z-index:3;width:7cqh;height:7cqh;bottom:11cqh;right:calc(6cqw - 1cqh);border-radius:50%;background:var(--sh-tone)}",".pb-shape-circle .pb-shape-text{color:#4b5563;opacity:1}",".pb-shape-slant{background:linear-gradient(110deg,var(--sh-deep) 0%,var(--sh-ink) 50%,var(--sh-tone) 100%)}",".pb-shape-slant .is-a{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(63.4% 0,65% 0,53% 100%,51.4% 100%)}",".pb-shape-slant .is-b{inset:0;z-index:1;background:rgba(255,255,255,.4);clip-path:polygon(59.6% 0,60.4% 0,48.4% 100%,47.6% 100%)}",".pb-shape-slant .is-c{z-index:1;width:90cqh;height:90cqh;left:-26cqh;top:-38cqh;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 68%)}",".pb-shape-slant .pb-shape-photo{inset:0 0 0 56%;clip-path:polygon(27.3% 0,100% 0,100% 100%,0 100%)}",".pb-shape-slant .is-d{display:none}",".pb-shape-slant .pb-shape-copy{width:44cqw}",".pb-shape-arch{background:linear-gradient(135deg,#fffdf9 0%,color-mix(in srgb,var(--sh-tone) 7%,#fbf5ec) 100%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}",".pb-shape-arch .is-a{z-index:1;width:62cqw;height:30cqh;right:-8cqw;bottom:-15cqh;border-radius:50%;background:var(--sh-soft)}",".pb-shape-arch .is-b{z-index:1;width:62cqh;height:76cqh;bottom:0;right:calc(9cqw + 52cqh);border-radius:999px 999px 0 0;background:var(--sh-soft)}",".pb-shape-arch .pb-shape-photo{width:70cqh;height:90cqh;bottom:0;right:9cqw;border-radius:999px 999px 0 0;box-shadow:0 0 0 2.5px #ffffff}",".pb-shape-arch .is-c{z-index:3;width:20cqh;height:20cqh;top:7cqh;right:calc(9cqw - 5cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 6px 16px rgba(242,198,109,.45)}",".pb-shape-arch .is-d{z-index:1;width:82cqh;height:96cqh;bottom:0;right:calc(9cqw - 6cqh);border:1.5px solid color-mix(in srgb,var(--sh-tone) 42%,transparent);border-bottom:0;border-radius:999px 999px 0 0}",".pb-shape-arch .pb-shape-text{color:#4b5563;opacity:1}",".pb-shape-wave{background:linear-gradient(125deg,var(--sh-ink) 0%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}",`.pb-shape-wave .is-a{inset:0 0 0 40%;z-index:1;background:rgba(255,255,255,.12);${Ye(kt(15))}}`,`.pb-shape-wave .is-b{inset:0 0 0 40%;z-index:1;background:var(--sh-gold);${Ye(kt(6))}}`,".pb-shape-wave .is-c{z-index:1;width:64cqh;height:64cqh;left:-18cqh;bottom:-30cqh;border-radius:50%;border:1.5px solid rgba(255,255,255,.14)}",`.pb-shape-wave .pb-shape-photo{inset:0 0 0 40%;${Ye(kt(0))}}`,".pb-shape-wave .is-d{display:none}",".pb-shape-triangle .pb-shape-title,.pb-shape-slant .pb-shape-title,.pb-shape-wave .pb-shape-title{text-shadow:0 1px 2px rgba(0,0,0,.22)}",".pb-slider-anim-fade .pb-shape-copy{animation:pbSliderFade .45s ease both}",".pb-slider-anim-slide .pb-shape-copy{animation:pbSliderSlide .48s ease both}",".pb-slider-anim-rise .pb-shape-copy{animation:pbSliderRise .48s ease both}",".pb-slider-anim-zoom .pb-shape-img{animation:pbShapeZoom .7s ease both}",".pb-slider-initial-static .pb-shape-copy,.pb-slider-initial-static .pb-shape-img{animation:none!important}","@keyframes pbShapeZoom{from{transform:scale(1.1)}to{transform:scale(1)}}"].join("");function xn(){if(dn||typeof document>"u")return;dn=!0;let e=document.createElement("style");e.id="pb-slider-banner-styles",e.textContent=`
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
    ${Xt("(max-width:640px)",fn)}
    ${D("(min-width:641px) and (max-width:1023px)",".pb-slider-banner{aspect-ratio:16/7.2}.pb-slider-item{flex-basis:78%;border-radius:14px}.pb-slider-item-before-active{border-radius:0 14px 14px 0}.pb-slider-item-after-active{border-radius:14px 0 0 14px}.pb-slider-item-active{border-radius:14px}.pb-slider-track{gap:14px}.pb-slider-inner{padding:20px;gap:14px}#pubcat_slider_banner .pb-slider-inner{padding-top:15px;padding-bottom:15px}.pb-slider-title{font-size:19.9px}.pb-slider-description{font-size:10.8px}.pb-slider-glass-card{padding:15px}")}
    ${Zt(fn,`:where(.${Vi})`)}
    ${Ji}
    ${Xi}
    @media (prefers-reduced-motion:reduce){.pb-slider-banner *{animation:none!important;transition:none!important}}
  `,document.head.append(e)}var _n="pb-buyer-mobile-home-style",de=2,An="Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";function Ns({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:i=0,favoritesExpanded:o=!1,latest:a=[],latestLoading:s=!1,favoritesLoading:l=!1,favoritesFailed:c=!1,latestFailed:p=!1,search:f="",actions:u={}}={}){j();let b=document.createElement("section");b.id="byrm_page",b.className="byrm",b.dataset.ds="buyer.dashboard.mobile";let h=document.createElement("section");if(h.className="byrm-top",h.append(Nn({search:f,actions:u,withFilter:!1})),r){let S=document.createElement("section");S.className=`byrm-slider ${yn}`;let m=X(t?.headerColor);m&&S.style.setProperty("--pb-slider-tone",m),S.append(r),h.append(S)}let k=document.createElement("section");k.className="byrm-body",k.append(ro({cars:n,total:i,expanded:o,searching:!!f,loading:l,failed:c,actions:u}),no({cars:a,loading:s,searching:!!f,failed:p,actions:u}));let N=Zi(t);return N&&k.append(N),b.append(Cn({user:e,showroom:t,actions:u}),h,k),b}function Zi(e){return!e||e===me||!e.id?null:Pr({id:"byrm_showroom_info",title:"Info Showroom",showroom:{name:e.name,address:e.address,city_name:e.cityName,header_color:e.headerColor,header_logo_url:e.logoUrl,icon_url:e.iconUrl},phone:e.phone??""})}var me=Object.freeze({});function Ae(e,t){return t?e&&e!==me&&e.id===t.id?e:t:e??me}function Nt(e){return j(),Cn(e)}function Is(e){return j(),Nn(e)}function Ps(e){return j(),Pt(e)}function $s(e,t,r){return j(),$t(e,t,r)}function Ls(e=de){return j(),It(e)}function It(e){let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function Rs(e){return j(),ue(e)}function zs({id:e="",title:t="",subtitle:r=""}={}){j();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let i=document.createElement("h1");if(i.className="byrm-title__text",i.textContent=t,n.append(i),r){let o=document.createElement("p");o.className="byrm-title__note",o.textContent=r,n.append(o)}return n}function Ts({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){j();let i=document.createElement("section");i.id="byrm_filter_row",i.className="byrm-filters";let o=document.createElement("section");if(o.className="byrm-filters__scroll",e.forEach(a=>o.append(Qi(a))),t&&o.append(t),i.append(o),n){let a=document.createElement("button");a.id="byrm_filter_button",a.type="button",a.className="byrm-filters__open",a.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let s=document.createElement("span");if(s.className="byrm-filters__open-icon",s.append(E("filter")),r){let c=document.createElement("span");c.className="byrm-search__badge",c.textContent=String(r),s.append(c)}let l=document.createElement("span");l.textContent="Filter",a.append(s,l),a.addEventListener("click",()=>n()),i.append(a)}return i}function Qi({id:e,label:t,value:r="",options:n=[],onChange:i}){let o=document.createElement("label");o.className=r?"byrm-select byrm-select--active":"byrm-select";let a=document.createElement("select");a.id=e,a.className="byrm-select__input",a.setAttribute("aria-label",t);let s=document.createElement("option");s.value="",s.textContent=t,a.append(s);let l=n.map(([f])=>String(f));(r&&!l.includes(String(r))?[[r,String(r)],...n]:n).forEach(([f,u])=>{let b=document.createElement("option");b.value=String(f),b.textContent=u,a.append(b)}),a.value=String(r??""),a.addEventListener("change",()=>i?.(a.value));let p=document.createElement("span");return p.className="byrm-select__caret",p.setAttribute("aria-hidden","true"),p.append(E("chevron-down")),o.append(a,p),o}function Ms({transaction:e={},status:t=null,onOpen:r=null}={}){j();let n={...e.car??{}},i=document.createElement("button");i.id=`byrm_history_${e.id??"unknown"}_card`,i.type="button",i.className="byrm-history",i.addEventListener("click",()=>r?.(e));let o=document.createElement("span");o.className="byrm-history__media";let a=document.createElement("img");a.src=vt(In(n),320)||Xe(),a.alt=re(n),a.loading="lazy",a.addEventListener("error",()=>{a.src=Xe()},{once:!0}),o.append(a);let s=document.createElement("span");s.className="byrm-history__body";let l=document.createElement("span");l.className="byrm-history__code",l.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let c=document.createElement("span");c.className="byrm-history__title",c.textContent=re(n);let p=document.createElement("span");p.className="byrm-card__meta";let f=/^\d{4}/.exec(String(n.registration_date??""))?.[0];f&&p.append(Je("settings",f));let u=Number(n.mileage_km??0);u>0&&p.append(Je("gauge",`${u.toLocaleString("id-ID")} KM`));let b=document.createElement("span");b.className="byrm-history__price",b.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let h=document.createElement("span");h.className="byrm-history__foot";let k=document.createElement("span");if(k.className="byrm-history__date",k.append(E("calendar"),document.createTextNode(eo(e.created_at))),h.append(k),t?.label){let N=document.createElement("span");N.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,N.textContent=t.label,h.append(N)}return s.append(l,c,p,b,h),i.append(o,s),i}function eo(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function Cn({user:e,showroom:t,actions:r,nav:n=null,brandLabel:i=""}){let o=document.createElement("header");if(o.id="byr_profile_header",o.className="byrm-header",o.dataset.ds="buyer.dashboard.profile_header",t==null)return o.classList.add("byrm-header--pending"),o.setAttribute("aria-busy","true"),o;let a=X(t?.headerColor);Jr(a),a&&(o.style.setProperty("--byrm-header-bg",$e(a)),o.style.setProperty("--byrm-header-fg",Pe(a)));let s=document.createElement("button");if(s.id="byrm_brand_button",s.type="button",s.className="byrm-brand",s.setAttribute("aria-label",i||(t?.name?`Katalog ${t.name}`:"Katalog showroom")),s.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let c=document.createElement("img");c.className="byrm-brand__logo",c.src=Lt(t.logoUrl),c.alt=t.name||"Logo showroom",c.addEventListener("error",()=>{c.replaceWith(...wn(t))},{once:!0}),s.append(c)}else s.append(...wn(t));let l=document.createElement("section");if(l.className="byrm-header__actions",e)l.append(Wr({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),to({user:e,actions:r}));else{let c=document.createElement("button");c.id="byrm_login_button",c.type="button",c.className="byrm-login",c.textContent="Masuk",c.addEventListener("click",()=>r.login?.()),l.append(c)}return o.append(...[s,n,l].filter(Boolean)),o}function wn(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(E("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function to({user:e}){let t=document.createElement("button");t.id="byrm_profile_button",t.type="button",t.className="byrm-avatar",t.setAttribute("aria-label","Buka menu profil"),t.title="Profil";let r=sn(t,{getUser:()=>A.user()??e,getRole:()=>A.role(),idPrefix:"byrm"});t.dispose=()=>r.dispose();let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let i=document.createElement("img");i.src=Lt(n),i.alt="Avatar buyer",i.addEventListener("error",()=>{t.textContent=Sn(e)},{once:!0}),t.append(i)}else t.textContent=Sn(e);return t}function Nn({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:i=!0}){let o=document.createElement("form");o.id="byrm_search_form",o.className="byrm-search",o.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder=n,a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label",n);let s=document.createElement("button");if(s.id="byrm_search_button",s.type="submit",s.className="byrm-search__button",s.setAttribute("aria-label","Cari"),s.append(E("search")),o.addEventListener("submit",l=>{l.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),o.append(a),t.openFilter&&i){let l=document.createElement("button");if(l.id="byrm_filter_button",l.type="button",l.className="byrm-search__button byrm-search__button--filter",l.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),l.append(E("filter")),r){let c=document.createElement("span");c.className="byrm-search__badge",c.textContent=String(r),l.append(c)}l.addEventListener("click",()=>t.openFilter()),o.append(l)}return o.append(s),o}function ro({cars:e,total:t,expanded:r,searching:n,loading:i=!1,failed:o=!1,actions:a}){let s=Pt({id:Vr,title:"Mobil Favoritmu",linkLabel:t>de&&!n?a.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:a.openFavorites??a.toggleFavorites});if(!t&&i)return s.setAttribute("aria-busy","true"),s.append(It(de)),s;if(!t&&o)return s.append(ue(An)),s;if(!t)return s.append(ue("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),s;if(!e.length)return s.append(ue("Tidak ada mobil favorit yang cocok dengan pencarian.")),s;let l=r||n?e:e.slice(0,de);return s.append($t("byrm_favorites_grid",l,a)),s}function no({cars:e,loading:t,searching:r,failed:n=!1,actions:i}){let o=Pt({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:i.openCatalog});return t&&!e.length?(o.append(It(de)),o):!e.length&&n?(o.append(ue(An)),o):e.length?(o.append($t("byrm_latest_grid",e.slice(0,de),i)),o):(o.append(ue(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),o)}function Pt({id:e,title:t,linkLabel:r,onLink:n}){let i=document.createElement("section");i.id=e,i.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let a=document.createElement("h2");if(a.className="byrm-section__title",a.textContent=t,o.append(a),r){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${r} >`,s.addEventListener("click",()=>n?.()),o.append(s)}return i.append(o),i}function $t(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(i=>n.append(io(i,r))),n}function io(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${re(e)}, ${kn(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let i=document.createElement("img");if(i.src=vt(In(e),320)||Xe(),i.alt=re(e),i.loading="lazy",i.addEventListener("error",()=>{i.src=Xe()},{once:!0}),n.append(i),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let h=document.createElement("span");h.className="byrm-card__sold",h.textContent="Terjual",n.append(h)}else if(t.showPromo&&vn(e)>0){let h=document.createElement("span");h.className="byrm-card__sold byrm-card__promo",h.textContent=`Promo ${vn(e)}%`,n.append(h)}let o=document.createElement("span");o.className="byrm-card__body";let a=document.createElement("span");a.className="byrm-card__title",a.textContent=re(e);let s=document.createElement("span");s.className="byrm-card__meta";let l=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];l&&s.append(Je("settings",String(l)));let c=Number(e.mileage_km??0);c>0&&s.append(Je("gauge",`${c.toLocaleString("id-ID")} KM`));let p=document.createElement("span");if(p.className="byrm-card__price",p.textContent=kn(e),o.append(a,s,p),r.append(n,o),!t.toggleFavorite)return r;let f=document.createElement("section");f.className="byrm-card-wrap";let u=!!t.isFavorite?.(e),b=document.createElement("button");return b.id=`byrm_car_${e.id??"unknown"}_favorite`,b.type="button",b.className=u?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",b.setAttribute("aria-pressed",u?"true":"false"),b.setAttribute("aria-label",u?`Hapus ${re(e)} dari favorit`:`Simpan ${re(e)} ke favorit`),b.append(E("heart")),b.addEventListener("click",h=>{h.preventDefault(),h.stopPropagation(),t.toggleFavorite(e)}),f.append(r,b),f}function vn(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function Je(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(E(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function ue(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function re(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function kn(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function In(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(i=>i?.is_cover||i?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return Lt(n)}function Lt(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function Xe(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function Sn(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function j(){if(document.getElementById(_n))return;let e=document.createElement("style");e.id=_n,e.textContent=`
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

    ${D("(min-width: 640px)",`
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
    ${D("(min-width: 768px)",`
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
    ${D("(min-width: 768px)",`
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

    ${D("(min-width: 768px) and (max-width: 1023px)",`
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${D("(min-width: 1100px)",`
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}var Pn="pb-buyer-mobile-themed-bar-style",Rt={path:null,showroom:null};function Fs({id:e="",actions:t={},flush:r=!1}={}){$n();let n=document.createElement("section");return n.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(n.id=e),n.append(oo({actions:t})),n}function oo({actions:e={}}={}){let t=document.createElement("div");t.style.display="contents";let r=A.user(),n=Ie(r),i=o=>{t.querySelectorAll("*").forEach(a=>a.dispose?.()),t.replaceChildren(Nt({user:r??{},showroom:o,actions:e}))};return Rt.path===n?(i(Ae(null,Rt.showroom)),t):(i(null),Cr().then(o=>{Rt={path:n,showroom:o},i(Ae(null,o))}).catch(()=>i(me)),t)}function js({id:e="",actions:t={},flush:r=!1,source:n,brandLabel:i=""}={}){$n();let o=document.createElement("section");o.className=`byrm byrm-bar${r?" byrm-bar--flush":""}`,e&&(o.id=e);let a=A.user(),s=c=>{o.querySelectorAll("*").forEach(p=>p.dispose?.()),o.replaceChildren(Nt({user:a??{},showroom:c,actions:t,brandLabel:i}))},l=n?.cached?.();return l!==void 0?(s(Ae(null,l)),o):(s(null),Promise.resolve(n?.load?.()).then(c=>s(Ae(null,c))).catch(()=>s(me)),o)}function $n(){if(document.getElementById(Pn))return;let e=document.createElement("style");e.id=Pn,e.textContent=`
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
    ${D("(min-width: 768px)",`
      .byrm.byrm-bar { display: none; }
    `)}
  `,document.head.append(e)}export{lo as a,po as b,lt as c,U as d,go as e,sr as f,te as g,kr as h,Y as i,W as j,G as k,Rr as l,pe as m,Tr as n,fi as o,Mr as p,Wr as q,tn as r,sn as s,ii as t,ft as u,Cr as v,Vo as w,Jo as x,Kr as y,Vr as z,ja as A,xi as B,Wa as C,vt as D,is as E,ln as F,us as G,ms as H,bs as I,fs as J,hs as K,Vi as L,yn as M,Pr as N,Ns as O,me as P,Ae as Q,Nt as R,Is as S,Ps as T,$s as U,Ls as V,Rs as W,zs as X,Ts as Y,Ms as Z,Fs as _,oo as $,js as aa};
