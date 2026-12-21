import{b as m,c as Te,d as dt,e as F,f as mt,i as k,j as W,n as we,p as pt,q as ye,w as u}from"./chunk-23JEVT3J.js";function ae(){let e=typeof window<"u"&&window.__PROJECTB_ROLE_HOSTS__||{},t={};return Object.keys(e).forEach(o=>{let r=X(e[o]);r&&(t[o]=r)}),t}function jr(e){let t=ae();return t[e]||t.default||null}function zr(e=ko()){let t=ae(),o=X(e);return Object.keys(t).find(n=>n!=="default"&&t[n]===o)??null}function ko(){return typeof window>"u"?"":X(window.location.hostname||window.location.host)}function X(e){return String(e||"").toLowerCase().split(":",1)[0]}function vo(e,t){return e[t]||e.default||null}function ht(e){return new Set(Object.values(e))}function Vr({locationRef:e=window.location,windowRef:t=window}={}){let o=ft({locationRef:e}),r=()=>ft({locationRef:e});return t.addEventListener("popstate",r),{redirected:o,dispose:()=>t.removeEventListener("popstate",r)}}function ft({locationRef:e=window.location}={}){let t=ae();if(!t.default)return!1;let o=X(e.hostname||e.host);if(!ht(t).has(o))return!1;let r=Po(e);if(r==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let n=Ro(t,o);if(r==="/"&&n!==null)return Oe(e,o,n),!0;let a=gt(t,o);if(a&&Ao({locationRef:e,path:r,host:o,role:a}))return!0;let i=`${e.search??""}${e.hash??""}`,l=De(`${r}${i}`,{locationRef:e,peta:t,currentHost:o});return l?(e.replace(l),!0):!1}function De(e,{locationRef:t=window.location,peta:o=ae(),currentHost:r=X(t.hostname||t.host)}={}){if(!o.default||!ht(o).has(r))return null;let n=e.startsWith("/")?e:`/${e}`,a=n.search(/[?#]/),i=a===-1?n:n.slice(0,a),l=a===-1?"":n.slice(a);if(i==="/admin/tasks")return`${t.protocol}//${o.default}/tasks`;let d=gt(o,r);if(d)return Co(d,i)||bt(d,i)||Bo(i)?null:`${t.protocol}//${o.default}${i}${l}`;let c=Io(i),p=c?vo(o,c):null;return!p||p===r?null:`${t.protocol}//${p}${i}${l}`}function Oe(e,t,o){e.replace(`${e.protocol}//${t}${o}`)}function gt(e,t){return Object.keys(e).find(o=>o!=="default"&&e[o]===t)??null}var xo={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function Co(e,t){return(xo[e]??[]).some(o=>t===o||t.startsWith(`${o}/`))}function bt(e,t){return t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function Ao({locationRef:e,path:t,host:o,role:r}){return t.startsWith("/google-login/")?bt(r,t)?!1:(Oe(e,o,`/google-login/${r}`),!0):t.startsWith("/login/")&&t!==`/login/${r}`?(Oe(e,o,`/login/${r}`),!0):!1}function Bo(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function Ro(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":null}function Io(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e.startsWith("/google-login/")||e.startsWith("/login/")?Eo(e):null}function Eo(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":null}function Po(e){let o=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}function ie(e){let t=$o(e);if(!pt(t)){ye();return}let o=De(t);if(o){window.location.replace(o);return}let r=window.location.pathname+window.location.search;t!==r&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function $o(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function Xr(e=document){let t=o=>{if(o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey)return;let r=o.target.closest?.("a[href]");if(!r||r.target&&r.target!=="_self"||r.hasAttribute("download"))return;let n=r.getAttribute("href")||"";if(n.startsWith("#/")){o.preventDefault(),ie(n);return}if(n===""||n==="#"){o.preventDefault();return}let a;try{a=new URL(r.href,window.location.href)}catch{return}a.origin!==window.location.origin||a.pathname===window.location.pathname&&a.search===window.location.search&&a.hash||(o.preventDefault(),ie(a.pathname+a.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function Lo(e,t=null){if(!Array.isArray(e))return e??"public";let o=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(o)?o:e[0]??"public"}var wt=class{constructor({outlet:t,store:o,preloadManager:r,bus:n,notFound:a=null,guard:i=null,resolveMissing:l=null,resolveArea:d=null}={}){this.routes=[],this.resolveMissing=l,this.resolveArea=d,this.outletResolver=t,this.store=o,this.preloadManager=r,this.bus=n,this.notFound=a,this.guard=i,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){ie(t)}async handleChange(){let t=this.location(),o=this.match(t.path);if(!o&&typeof this.resolveMissing=="function")try{await this.resolveMissing(t.path)&&(o=this.match(t.path))}catch(g){console.error("Gagal memuat modul rute secara malas.",g)}let r=o?.route??null,n=o?.params??{},a=this.guard?.({route:r,params:n,location:t,router:this,store:this.store,bus:this.bus})??{type:"allow",route:r},i=a.route??r,l=a.params??n;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let d=i?null:this.resolveArea?.(t.path)??null,c={name:i?.name??null,path:t.path,params:l,query:t.query,route:i,requestedRoute:r,area:d,access:a,store:this.store,router:this,bus:this.bus};await this.ensureRoleSnapshot(i,d),await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:c.name,path:c.path,params:c.params,query:c.query,route:i?{name:i.name,path:i.path,shell:i.shell??"public",role:i.role??"public",workingStateKey:i.workingStateKey??null}:d?{name:null,path:t.path,shell:d.shell??"app",role:d.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",c);let p=this.jalurTampil!==t.path;if(this.jalurTampil=t.path,this.gulirDitahan=!1,!i){await this.mountPage(this.notFound(c),c),this.pulangkanGulir(p),this.bus?.emit("route:mounted",c);return}i.workingStateKey&&this.store.destroyWorkingState(i.workingStateKey),await this.mountPage(i.page(c),c),this.pulangkanGulir(p),this.bus?.emit("route:mounted",c),this.preloadManager?.hydrateRoute(i,c).then(()=>this.activePage?.__routeName===i.name?this.call(this.activePage,"hydrate",c):null).catch(g=>this.bus?.emit("route:hydrate-error",{error:g,route:i,context:c}))}pulangkanGulir(t){let o=this.gulirDitahan;this.gulirDitahan=!1,!(!t||o)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,o){let r=this.outlet(),n=No(t);n.__workingStateKey=o.route?.workingStateKey??null,n.__routeName=o.route?.name??null,this.activePage=n,await this.call(n,"bootstrap",o);let a=await n.mount(o);r.replaceChildren(a),await this.call(n,"bindEvents",o)}async ensureRoleSnapshot(t,o=null){if(!this.preloadManager)return null;if(!t)return o?.role&&o.role!=="public"?(this.preloadManager.ensureBackground(o.role),null):o?null:this.preloadManager.boot("public");let r=Lo(t.role,this.store);if(r==="public"){if(Array.isArray(t.preload?.snapshot)&&t.preload.snapshot.length)return this.preloadManager.ensure("public",t.preload.snapshot);if(t.shell==="app"){let a=this.store?.get?.("auth.role","")||this.store?.get?.("auth.user.role","");a&&a!=="public"&&this.preloadManager.ensureBackground(a)}return null}let n=t.preload?.snapshot;return Array.isArray(n)?this.preloadManager.ensureForRoute(r,n):this.preloadManager.boot(r)}async call(t,o,r={}){typeof t?.[o]=="function"&&await t[o](r)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",o=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(o))}}match(t){for(let o of this.routes){let r=t.match(o.pattern);if(r)return{route:o,params:r.groups??{}}}return null}compile(t){let o=this.normalize(t),r=[],n=o.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(a,i)=>(r.push(i),`__PARAM_${r.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(a,i)=>`(?<${r[Number(i)]}>[^/]+)`);return new RegExp(`^${n}$`)}normalize(t){let o=`/${String(t||"/").replace(/^#?\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function No(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}function H(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([r,n])=>{n!=null&&n!==""&&t.set(r,n)});let o=t.toString();return o?`?${o}`:""}var Q={async snapshot(e={},t={}){let o=await u.get(`/notifications/snapshot${H(e)}`,t);return{unread_count:o.data?.unread_count??0,items:o.data?.items??[]}},async list(e={},t={}){let o=await u.get(`/notifications${H(e)}`,t);return{items:o.data?.items??[],next_cursor:o.data?.next_cursor??null,unread_count:o.data?.unread_count??0}},async markRead(e,t={}){let o=await u.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:o.data?.id??e,is_read:!!o.data?.is_read,read_at:o.data?.read_at??null,unread_count:o.data?.unread_count??0}},async markAllRead(e={}){let t=await u.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var He="modules.notifications",yt=5,B=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),h={get(){return Mo(),m.get(He,Z())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),o=kt(t),r=xt(Se(e.items).slice(0,yt),t,o);return v({...t,unreadCount:vt(e,t,o),items:r,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:o=null}={}){let r=this.get(),n=kt(r),a=Se(e.items),i=t?Ue(r.workingItems??[],a):a,l=xt(i,r,n);return v({...r,unreadCount:vt(e,r,n),workingItems:l,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:o??r.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let o=je(e.status??this.get().activeFilter??"all"),r=e.cursor??null;this.setLoading(!0);try{let n=await Q.list({...e,status:o},t);return this.hydrate(n,{append:!!r,filter:o})}catch(n){throw this.setError(n),n}},setLoading(e){v({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){v({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:Fo(e)},"notifications:error")},applyMarkRead(e,t=se()){let o=this.get(),r=String(e),n=St(o.items,r)||St(o.workingItems,r);v({...o,unreadCount:n?Math.max(0,Number(o.unreadCount??0)-1):Number(o.unreadCount??0),items:_e(o.items,r,t),workingItems:_e(o.workingItems,r,t),markingIds:{...o.markingIds??{},[r]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let o=this.get(),r=String(e),n={...o.markingIds??{}};delete n[r];let a=t.read_at??t.readAt??se();return v({...o,unreadCount:We(t.unread_count,t.unreadCount,o.unreadCount,0),items:_e(o.items,r,a),workingItems:_e(o.workingItems,r,a),markingIds:n,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let o=String(e??"");if(!o)return this.get();let r=this.get();if(Do(r,o)?.isRead)return r;this.applyMarkRead(o);try{let a=await Q.markRead(o,t);return this.completeMarkRead(o,a)}catch(a){throw this.restore(r,"notifications:mark-read-rollback"),this.setError(a),a}},applyMarkAllRead(e=se()){let t=this.get();v({...t,unreadCount:0,items:Fe(t.items,e),workingItems:Fe(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return v({...t,unreadCount:We(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let o=await Q.markAllRead(e);return this.completeMarkAllRead(o)}catch(o){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(o),o}},restore(e,t="notifications:rollback"){v(e??Z(),t)},pushNotification(e){let t=Ct(e);if(!t.id)return this.get();let o=this.get(),r=_t(o.items,t.id),n=_t(o.workingItems,t.id),a=!r&&!n&&!t.isRead?1:0,i=Ue([t],o.items??[]).slice(0,yt),l=Oo(t,o.activeFilter)?Ue([t],o.workingItems??[]):o.workingItems??[];return v({...o,unreadCount:Math.max(0,Number(o.unreadCount??0)+a),items:i,workingItems:l,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){v(Z(),"notifications:reset")},subscribe(e){return m.subscribe((t,o)=>{e(t.modules?.notifications??Z(),o)})}};function Mo(){m.get(He,void 0)===void 0&&v(Z(),"notifications:init")}function v(e,t){m.patchState(He,To(e),t)}function Z(){return{unreadCount:B.unreadCount,items:[],workingItems:[],nextCursor:B.nextCursor,activeFilter:B.activeFilter,isHydrated:B.isHydrated,isLoading:B.isLoading,isMarkingAllRead:B.isMarkingAllRead,markingIds:{},error:B.error,lastSyncedAt:B.lastSyncedAt,lastMutationAt:B.lastMutationAt}}function To(e={}){return{...Z(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:Se(e.items),workingItems:Se(e.workingItems),activeFilter:je(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function Se(e=[]){return(Array.isArray(e)?e:[]).map(Ct).filter(t=>t.id!=="")}function Ct(e={}){let t=e.id??e.notification_id??"",o=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:Uo(o)?o:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function je(e){return["all","unread","read"].includes(e)?e:"all"}function Oo(e,t="all"){let o=je(t);return o==="unread"?!e.isRead:o==="read"?e.isRead:!0}function Ue(e=[],t=[]){let o=new Set;return[...e,...t].filter(r=>{let n=String(r.id??"");return!n||o.has(n)?!1:(o.add(n),!0)})}function _t(e=[],t){let o=String(t);return(e??[]).some(r=>String(r.id)===o)}function St(e=[],t){let o=String(t);return(e??[]).some(r=>String(r.id)===o&&!r.isRead)}function Do(e,t){let o=String(t);return[...e.items??[],...e.workingItems??[]].find(r=>String(r.id)===o)??null}function _e(e=[],t,o){let r=String(t);return(e??[]).map(n=>String(n.id)===r?{...n,isRead:!0,readAt:n.readAt??o}:n)}function Fe(e=[],t){return(e??[]).map(o=>({...o,isRead:!0,readAt:o.readAt??t}))}function kt(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function vt(e={},t={},o=!1){let r=We(e.unread_count,e.unreadCount,t.unreadCount,0);return o?Math.min(r,Number(t.unreadCount??0)):r}function xt(e=[],t={},o=!1){if(!o)return e;if(t.isMarkingAllRead)return Fe(e,se());let r=new Map;return[...t.items??[],...t.workingItems??[]].filter(n=>n?.isRead).forEach(n=>r.set(String(n.id),n.readAt??se())),e.map(n=>{let a=r.get(String(n.id));return a?{...n,isRead:!0,readAt:a}:n})}function We(...e){for(let t of e){let o=Number(t);if(Number.isFinite(o))return Math.max(0,o)}return 0}function Uo(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Fo(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function se(){return new Date().toISOString()}var Wo=["admin","tasks","fitur","features","syarat-ketentuan","kebijakan-privasi","security-report","laporan-keamanan","super-admin","seller","buyer","affiliate","login","google-login","auth","api","cars","transactions","profile","notifications","public","showrooms","af","a","s","daftar-showroom","saas-landing","carlynk-landing","contoh-katalog","produk","health","uploads","assets","tester","app"],At=globalThis.__PROJECTB_RESERVED_ROUTE_PREFIXES__,Ho=Array.isArray(At)?At:Wo,ke=Object.freeze([...new Set(Ho.map(e=>String(e??"").trim().toLowerCase()).filter(e=>/^[a-z0-9-]+$/.test(e)))]);var Bt="projectB:public:last-viewed-context",ze=/^[a-z0-9-]+$/,jo=new RegExp(`^(?:${ke.join("|")})$`),zo=new Set(["cars","transactions","login"]);function Rt(e){if(!(!e||typeof window>"u"||we()))try{window.localStorage?.setItem(Bt,JSON.stringify({path:e}))}catch{}}function qe(e){let t=String(e??"").trim().toLowerCase();ze.test(t)&&Rt(`/${t}`)}function Ke(e,t=""){let o=String(e??"").trim().toLowerCase();if(!ze.test(o))return;let r=String(t??"").trim().toLowerCase();Rt(r&&ze.test(r)?`/${r}/${o}`:`/af/${o}`)}function R(){if(typeof window>"u")return"";try{let e=window.localStorage?.getItem(Bt);if(!e)return"";let t=JSON.parse(e);return String(t?.path??"")}catch{return""}}function It(){let[,e=""]=ee(R()).split("/").filter(Boolean);return e.toLowerCase()}function ee(e){let t=String(e??""),o=t.match(/^\/(?:showrooms|s)\/([^/]+)/);if(o)return`/${o[1]}`;let r=t.match(/^\/(?:af|a)\/([^/]+)/);if(r)return`/af/${r[1]}`;let n=t.match(/^\/([^/]+)(?:\/([^/]+))?/);return n&&!jo.test(n[1])?n[2]&&!zo.has(n[2])?`/${n[1]}/${n[2]}`:`/${n[1]}`:""}function le(e){let t=typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase();return t?`/${t}`:ee(R())||Et(e)}function L(e){let t=le(e),[o=""]=(t.startsWith("/af/")?Et(e):t).replace(/^\/+/,"").split("/");return o.toLowerCase()}function Et(e){let t=String(e?.session_showroom_slug||e?.home_showroom_slug||"").trim().toLowerCase();return t?`/${t}`:""}var qo="projectB:buyer:showroom-url";function Ko(e){let t=String(e??"").trim();return t?`/${encodeURIComponent(t)}`:""}function Pt(e){let t=e?.role==="buyer"?Ko(e.home_showroom_slug):"";if(typeof window<"u")try{window.localStorage?.removeItem(qo)}catch{}return t}function hn(){let e=m.get("auth.user",null);return e?.role!=="buyer"?"":(typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim())?"/":le(e)||"/public"}var I={async validateSlug(e,t={}){return(await u.get(`/showrooms/slugs/${encodeURIComponent(e)}/validate`,t)).data?.showroom??null},async mine(e={}){return(await u.get("/showrooms/me",e)).data?.showroom??null},async updateMine(e={},t={}){return(await u.patch("/showrooms/me",e,t)).data?.showroom??null},async uploadBrandingIcon(e,t={}){let o=new FormData;return o.append("icon",e),(await u.post("/showrooms/me/branding-icon",o,t)).data?.asset??null},async uploadBrandingLogo(e,t={}){let o=new FormData;return o.append("icon",e),(await u.post("/showrooms/me/branding-logo",o,t)).data?.asset??null},async submitSubscriptionProof(e,t="",o={}){let r=new FormData;return r.append("proof",e),t&&r.append("note",t),(await u.post("/showrooms/me/subscription/proof",r,o)).data?.showroom??null},async deactivate(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/deactivate`,{reason:t},o)).data?.showroom??null},async activate(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/activate`,{},t)).data?.showroom??null},async confirmSubscriptionPayment(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/subscription/confirm`,{},t)).data?.showroom??null},async rejectSubscriptionPayment(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/subscription/reject`,{reason:t},o)).data?.showroom??null},async requestCustomDomain(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,{domain:t},o)).data?.showroom??null},async checkCustomDomainAvailability(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/availability`,{domain:t},o)).data?.availability??null},async checkCustomDomainDns(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/check`,{},t)).data?.showroom??null},async removeCustomDomain(e,t={}){return(await u.delete(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,t)).data?.showroom??null},async activateCustomDomain(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/custom-domain/activate`,{},t)).data?.showroom??null},async dueSubscriptions(e={}){return(await u.get("/showrooms/subscriptions/due",e)).data?.showrooms??[]},async planUsage(e={}){return(await u.get("/showrooms/plan-usage",e)).data?.plans??[]},async sendSubscriptionManualInstructions(e={}){return!!(await u.post("/showrooms/me/subscription/manual/instructions",{},e)).data?.queued},async sendSubscriptionManualInstructionsFor(e,t={}){return!!(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/manual/instructions`,{},t)).data?.queued},async createSubscriptionMidtransCharge(e,t={}){return(await u.post("/showrooms/me/subscription/midtrans/charge",{bank:e},t)).data?.showroom??null},async subscriptionHistory(e={}){return(await u.get("/showrooms/me/subscription/history",e)).data?.history??[]},async subscriptionHistoryFor(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/subscription/history`,t)).data?.history??[]},async mineList(e={}){return(await u.get("/showrooms/mine",e)).data?.showrooms??[]},async createBranch(e={},t={}){return(await u.post("/showrooms",e,t)).data?.showroom??null},async mineById(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/mine`,t)).data?.showroom??null},async updateBranch(e,t={},o={}){return(await u.patch(`/showrooms/${encodeURIComponent(e)}/mine`,t,o)).data?.showroom??null},async uploadBrandingIconFor(e,t,o={}){let r=new FormData;return r.append("icon",t),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-icon`,r,o)).data?.asset??null},async uploadBrandingLogoFor(e,t,o={}){let r=new FormData;return r.append("icon",t),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-logo`,r,o)).data?.asset??null},async submitSubscriptionProofFor(e,t,o="",r={}){let n=new FormData;return n.append("proof",t),o&&n.append("note",o),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/proof`,n,r)).data?.showroom??null},async createSubscriptionMidtransChargeFor(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/midtrans/charge`,{bank:t},o)).data?.showroom??null},async subscriptionHistoryForOwned(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/mine/subscription/history`,t)).data?.history??[]},async addons(e={}){return(await u.get("/showrooms/me/addons",e)).data?.addons??null},async purchaseAddonWithProof(e,t,o="",r={}){let n=new FormData;return n.append("addon_option_id",e),n.append("proof",t),o&&n.append("note",o),(await u.post("/showrooms/me/addons/payments/proof",n,r)).data?.addons??null},async sendAddonManualInstructions(e,t={}){return!!(await u.post("/showrooms/me/addons/payments/manual/instructions",{addon_option_id:e},t)).data?.queued},async purchaseAddonWithMidtrans(e,t,o={}){return(await u.post("/showrooms/me/addons/payments/midtrans/charge",{addon_option_id:e,bank:t},o)).data?.addons??null},async setAddonRenewal(e,t={},o={}){return(await u.patch(`/showrooms/me/addons/${encodeURIComponent(e)}/renewal`,t,o)).data?.addons??null},async pendingAddonPayments(e={}){return(await u.get("/showrooms/addon-payments/pending",e)).data?.payments??[]},async confirmAddonPayment(e,t={}){return(await u.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/confirm`,{},t)).data?.payment??null},async rejectAddonPayment(e,t,o={}){return(await u.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/reject`,{reason:t},o)).data?.payment??null}};var Ye="projectB:buyer:showroom-icon-url",Ve="projectB:buyer:showroom-icon-slug";async function j(e){let t=L(e);if(e?.role!=="buyer"||!t)return $t(),"";try{if(window.localStorage?.getItem(Ve)===t)return Ge()}catch{}try{let o=await I.validateSlug(t),r=String(o?.showroom?.icon_url??"").trim();return r?(window.localStorage?.setItem(Ye,r),window.localStorage?.setItem(Ve,t),r):($t(),"")}catch{return Ge()}}function $t(){try{window.localStorage?.removeItem(Ye),window.localStorage?.removeItem(Ve)}catch{}}function Ge(){if(typeof window>"u")return"";try{return String(window.localStorage?.getItem(Ye)??"").trim()}catch{return""}}function kn({size:e="h-11 w-11",wrapperClassName:t="",icon:o="car",iconSize:r="h-5 w-5"}={}){let n=document.createElement("span");n.className=["inline-flex shrink-0 items-center justify-center overflow-hidden leading-none",e,t].filter(Boolean).join(" ");let a=Ge();if(a){let i=document.createElement("img");return i.src=Vo(a),i.alt="Logo showroom",i.loading="lazy",i.className="block h-full w-full object-cover",i.addEventListener("error",()=>{n.replaceChildren(k(o,{className:`block ${r} leading-none`}))},{once:!0}),n.append(i),n}return n.append(k(o,{className:`block ${r} leading-none`})),n}function Vo(e){let t=String(e??"").trim();return!t||t.startsWith("http://")||t.startsWith("https://")||t.startsWith("data:")||t.startsWith("/")?t:`/${t.replace(/^\/+/,"")}`}function Lt(e){return e?.role!=="buyer"?"":String(e?.session_showroom_slug??"").trim().toLowerCase()}var Go=new Set(["/login/buyer","/google-login/buyer","/auth"]);function Cn({route:e=null,params:t={},path:o="",query:r={}}={}){let n=String(e?.name??""),a=Jo();return Go.has(String(o??""))?a||Yo(ee(r?.from)||ee(R())):n.startsWith("public.")?a||(n.startsWith("public.showroom.")||n.startsWith("public.affiliate.")?String(t?.slug??"").trim().toLowerCase():""):""}function Yo(e){let t=String(e??"");return!t||t.startsWith("/af/")?"":(t.replace(/^\/+/,"").split("/")[0]??"").toLowerCase()}function Jo(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()}var Nt=Object.freeze({user:null,actor:null,impersonation:null});function Je(e,t,o){let r=t?Nt:e;m.patchState("auth",{user:r.user,actor:r.actor,impersonation:r.impersonation,isAuthenticated:!!r.user,role:r.user?.role??"public",session:e,outsideSessionShowroom:t,checked:m.get("auth.checked",!1)},o),m.patchState("app.activeRole",r.user?.role??"public","auth:set-role"),t||(Pt(e.user),j(e.user))}var b={setContext(e={}){let{user:t=null,actor:o=null,impersonation:r=null}=e??{};Je({user:t,actor:o,impersonation:r},!1,"auth:set-context")},setUser(e){this.setContext({user:e,actor:null,impersonation:null})},patchUser(e={}){let t=this.session(),o=t.user;if(!e||typeof e!="object"||Array.isArray(e))return this.user();if(!o)return Object.keys(e).length?(this.setContext({user:e,actor:t.actor,impersonation:t.impersonation}),e):o;let r={...o,...e};return Je({...t,user:r},this.isOutsideSessionShowroom(),"auth:set-context"),r},scopeToShowroom(e){let t=this.session(),o=Lt(t.user),r=String(e??"").trim().toLowerCase(),n=!!(o&&r&&r!==o);return n!==this.isOutsideSessionShowroom()&&Je(t,n,"auth:showroom-scope"),n},session(){return m.get("auth.session",null)??Nt},sessionUser(){return this.session().user??null},isOutsideSessionShowroom(){return m.get("auth.outsideSessionShowroom",!1)===!0},user(){return m.get("auth.user",null)},actor(){return m.get("auth.actor",null)},impersonation(){return m.get("auth.impersonation",null)},role(){return m.get("auth.role","public")},isAuthenticated(){return m.get("auth.isAuthenticated",!1)}};var Mt={async list(e={},t={}){let o=await u.get(`/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async detail(e,t={}){return(await u.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await u.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let o=await u.get(`/seller/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async sellerStats(e={}){return(await u.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let o=await u.get(`/admin/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async adminDetail(e,t={}){return(await u.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await u.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},o={}){return(await u.patch(`/seller/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async sellerArchive(e,t={}){return(await u.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await u.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},o={}){return(await u.patch(`/admin/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async adminArchive(e,t={}){return(await u.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,o={}){return(await u.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},o)).data?.car??null}};var ve={async validateReferralCode(e,{showroomSlug:t="",...o}={}){let r=t?`?showroom_slug=${encodeURIComponent(t)}`:"";return(await u.get(`/affiliate/referral-codes/${encodeURIComponent(e)}/validate${r}`,o)).data?.referral_code??null},async sellerList(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let r=o.toString()?`?${o.toString()}`:"",n=await u.get(`/seller/affiliates${r}`,t);return{affiliates:n.data?.affiliates??[],meta:n.meta??{}}},async sellerDetail(e,t={}){return(await u.get(`/seller/affiliates/${encodeURIComponent(e)}`,t)).data?.affiliate??null},async sellerCreate(e={},t={}){return(await u.post("/seller/affiliates",e,t)).data?.affiliate??null},async sellerUpdate(e,t={},o={}){return(await u.patch(`/seller/affiliates/${encodeURIComponent(e)}`,t,o)).data?.affiliate??null},async sellerCheckSlugAvailability(e,{ignoreAffiliateId:t=null,...o}={}){let r=t?`?ignore_affiliate_id=${encodeURIComponent(t)}`:"";return(await u.get(`/seller/affiliate-slugs/${encodeURIComponent(e)}/availability${r}`,o)).data?.availability??null},async sellerCommissionRules(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let r=o.toString()?`?${o.toString()}`:"",n=await u.get(`/seller/affiliate-commission-rules${r}`,t);return{global_rule:n.data?.global_rule??null,overrides:n.data?.overrides??[],meta:n.meta??{}}},async sellerUpsertGlobalCommissionRule(e={},t={}){return(await u.patch("/seller/affiliate-commission-rules/global",e,t)).data?.rule??null},async sellerCreateCommissionOverride(e={},t={}){return(await u.post("/seller/affiliate-commission-rules/overrides",e,t)).data?.rule??null},async sellerUpdateCommissionOverride(e,t={},o={}){return(await u.patch(`/seller/affiliate-commission-rules/overrides/${encodeURIComponent(e)}`,t,o)).data?.rule??null},async recordClick(e={},t={}){return(await u.post("/affiliate/clicks",e,t)).data?.click??null}};var x="modules.public.context",Tt={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},w={get(){return m.get(x,{...Tt})},current(){return this.get()},activeAffiliate(){return m.get(`${x}.affiliate`,null)},activeShowroom(){return m.get(`${x}.showroom`,null)},isAffiliateActive(){return m.get(`${x}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return m.get(`${x}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return m.get(`${x}.invalidSlug`,"")},setAffiliate(e){m.patchState(x,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){m.patchState(x,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){m.patchState(x,{...Tt,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){m.patchState(x,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Ot(e,t="",o=""){let n=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(n.length<2||["af","a"].includes(n[0].toLowerCase()))return"";let[a,,...i]=n,l=String(o??"").trim()?encodeURIComponent(String(o).trim()):a,d=String(t??""),c=d&&!d.startsWith("?")?`?${d}`:d;return`/${[l,...i].join("/")}${c}`}var oe=["icon","shortcut icon","apple-touch-icon"],Dt=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),Ht=new RegExp(`^(?:${ke.join("|")})$`),q=null,te=null,K=null,xe="",z=null,Ce=null,Ae="",Ut="",ce=null,Ft="",Xe=null;function Xo(e){let t=typeof window<"u"?window.location.pathname:"";return Wt(t,e)||Wt(R(),e)}function Wt(e,t){let[o="",r=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(n=>{try{return decodeURIComponent(n).toLowerCase()}catch{return n.toLowerCase()}});return!o||r!==t||o==="af"||o==="a"||Ht.test(o)?"":o}function C(e){let t=String(e?.showroom?.icon_url??"").trim(),o=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!o||(q===null&&(q={title:document.title,icons:Object.fromEntries(oe.map(r=>[r,document.head.querySelector(`link[rel="${r}"]`)?.getAttribute("href")??null]))}),te=e?.id??null,o&&(document.title=o),t&&oe.forEach(r=>Ie(r,t)))}function Be(){q!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(q.title):q.title,oe.forEach(e=>{let t=q.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Ie(e,t)}),q=null,te=null)}function Ie(e,t){let o=`link[rel="${e.replace(/"/g,'\\"')}"]`,r=document.head.querySelectorAll(o),n=r[0];n?r.forEach((a,i)=>i>0&&a.remove()):(n=document.createElement("link"),n.rel=e,document.head.append(n)),n.href=t}var N={restore(){return w.setDefault(),null},current(){return w.current()},activeAffiliate(){return w.activeAffiliate()},activeShowroom(){return w.activeShowroom()},isAffiliateActive(){return w.isAffiliateActive()},invalidSlug(){return w.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let r=String(t.showroomSlug??Xo(o)).trim().toLowerCase(),n=this.activeAffiliate(),a=String(n?.showroom?.slug??"").toLowerCase();if(n?.slug?.toLowerCase?.()===o&&n.sellerUserId&&(!r||!a||a===r))return n.showroom&&C({id:n.showroom.id,showroom:n.showroom}),Ke(n.slug,n.showroom?.slug??""),j(b.user()),n;let i=await ve.validateReferralCode(o,{...t,showroomSlug:r});if(t.isStale?.())return null;if(!i?.is_valid||!i?.affiliate_id||!i?.seller_user_id)return Xe=i?.affiliate_id?{slug:o,showroomSlug:String(i?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(o),null;Xe=null;let l={id:Number(i.affiliate_id),slug:i.referral_code??o,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.affiliate?.phone_number??i?.showroom?.phone_number??i?.seller?.phone_number??"",profile:i.affiliate??null,seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return w.setAffiliate(l),l.showroom?C({id:l.showroom.id,showroom:l.showroom}):te!==null&&Be(),Ke(l.slug,l.showroom?.slug??""),j(b.user()),l},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(ce)return ce;let e=It(),t=R(),o=()=>b.role()==="buyer"&&Re(window.location.pathname);if(!e||t===Ft||!o())return Promise.resolve(null);let r=()=>!!(this.activeAffiliate()||this.activeShowroom())||R()!==t||!o();return ce=this.activateAffiliateBySlug(e,{isStale:r}).then(n=>(!n&&!r()&&(Ft=t),n)).catch(()=>null).finally(()=>{ce=null}),ce},async activateShowroomBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let r=this.activeShowroom();if(r?.slug?.toLowerCase?.()===o&&r.sellerUserId)return C(r),qe(r.slug),j(b.user()),r;let n=await I.validateSlug(o,t);if(!n?.is_valid||!n?.seller_user_id)return this.clearInvalidSlug(o),null;let a={id:Number(n.showroom?.id??0),slug:n.slug??n.showroom?.slug??o,sellerUserId:Number(n.seller_user_id),contactWhatsapp:n.contact_whatsapp??n?.showroom?.phone_number??n?.seller?.phone_number??"",seller:n.seller??null,showroom:n.showroom??null,isActive:n.showroom?.is_active!==!1};return w.setShowroom(a),C(a),qe(a.slug),j(b.user()),a},clear(){te!==null&&Be(),w.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(b.role()!=="buyer"||!Re(e))return Promise.resolve(null);let t=b.user(),o=L(t);if(!o)return Promise.resolve(null);let r=this.activeShowroom();if(r?.slug?.toLowerCase?.()===o)return xe=o,z=r,C(r),Promise.resolve(r);let n=this.activeAffiliate();if(n?.showroom?.slug?.toLowerCase?.()===o){let i={id:n.showroom.id,showroom:n.showroom};return xe=o,z=i,C(i),Promise.resolve(i)}if(xe===o&&z)return C(z),Promise.resolve(z);if(Ae===o&&Ce)return Ce;if(Ut===o)return Promise.resolve(null);xe=o,z=null,Ut=o,Ae=o;let a=I.validateSlug(o).then(i=>{let l=b.user(),d=L(l);if(b.role()!=="buyer"||d!==o||!Re(window.location.pathname)||!i?.is_valid||!i?.seller_user_id||!i?.showroom)return null;let c={id:Number(i.showroom.id??0),slug:i.slug??i.showroom.slug??o,sellerUserId:Number(i.seller_user_id),showroom:i.showroom,isActive:i.showroom.is_active!==!1};return z=c,C(c),c}).catch(()=>null).finally(()=>{Ae===o&&(Ce=null,Ae="")});return Ce=a,a},syncBrandingFromPath(e=""){let t=String(e??""),o=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&o==="/daftar-showroom"){te!==null&&Be(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault(),Qo();return}if(Zo(),Re(o)&&b.role()==="buyer"){let l=L(b.user()),d=this.activeShowroom(),c=this.activeAffiliate();d&&(!l||d.slug?.toLowerCase?.()===l)?C(d):c?.showroom&&(!l||c.showroom.slug?.toLowerCase?.()===l)?C({id:c.showroom.id,showroom:c.showroom}):this.syncBuyerShowroomBranding(o);return}if(this.isCustomDomainShowroomPath(t))return;let n=/^\/(?:showrooms|s|af|a)\//.test(t),a=t.match(/^\/([^/]+)/),i=!!a&&!Ht.test(a[1]);n||i||(te!==null&&Be(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault())},clearInvalidSlug(e){w.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),o=Xe;if(!t||!e.params?.marketingSlug||o?.slug!==t||this.customDomainShowroomSlug())return!1;let r=Ot(window.location.pathname,window.location.search,o.showroomSlug);return r?(window.location.replace(r),await new Promise(n=>setTimeout(n,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let o=String(e.path??""),r=this.customDomainShowroomSlug();if(r&&this.isCustomDomainShowroomPath(o))return r;let n=String(e.params?.slug??"").trim().toLowerCase();if(!n)return"";let a=o.startsWith(`/showrooms/${n}`)||o.startsWith(`/s/${n}`)||o===`/${n}`||o.startsWith(`/${n}/`),i=t.includes("showroom");return a||i?n:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let o=this.activeShowroom();return o?.id?{...e,showroom_id:o.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let o=this.activeShowroom();if(o?.contactWhatsapp)return{phone:o.contactWhatsapp,label:o.showroom?.name?`Showroom ${o.showroom.name}`:"Showroom",showroomSlug:o.slug??o.showroom?.slug??""};let r=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return r?{phone:r,label:"Listing"}:{phone:dt.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),o=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!o&&Number(o.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let n=String(e.showroom_slug??"").trim();return n?`/${encodeURIComponent(n)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Re(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Qo(){K===null&&(K={title:document.title,icons:Object.fromEntries(oe.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Dt&&oe.forEach(e=>Ie(e,Dt))}function Zo(){K!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(K.title):K.title,oe.forEach(e=>{let t=K.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Ie(e,t)}),K=null)}var er=[s("shell.app.root","Shell aplikasi","Kerangka utama halaman internal setelah login.","Shared layout",["shell","layout"],["shell.appHeaderBg","shell.sidebarStart","shell.sidebarEnd"]),s("shell.app.header","Header aplikasi","Header global untuk halaman buyer, showroom, admin, dan marketing.","Shared layout",["shell"],["shell.appHeaderBg","brand.appName","brand.logoIcon"]),s("shell.app.sidebar","Sidebar aplikasi","Sidebar navigasi internal yang mengikuti tone shell.","Shared layout",["shell"],["shell.sidebarStart","shell.sidebarEnd","shell.navActiveBg"]),s("shell.public.root","Shell publik","Kontainer utama pengalaman public/landing.","Shared layout",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("shell.public.header","Header publik","Header sticky untuk katalog dan detail mobil public.","Shared layout",["shell"],["shell.publicHeaderBg","brand.appName","brand.logoIcon"]),s("shared.section_header","Section header","Header judul halaman/module yang dipakai lintas level user.","Shared elements",["shell","layout"],["colors.text","colors.textMuted"]),s("shared.card.panel","Card / panel","Surface card atau panel yang dipakai di banyak area studio.","Shared elements",["surface","layout"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("shared.button.primary","Tombol utama","CTA utama yang memakai token button primary.","Shared elements",["surface"],["button.primaryFrom","button.primaryTo"]),s("shared.button.secondary","Tombol sekunder","Aksi sekunder netral yang sering dipakai di toolbar dan panel.","Shared elements",["surface"],["button.secondaryBg","button.secondaryText"]),s("shared.button.ghost","Tombol ghost","Aksi ringan tanpa fill utama.","Shared elements",["surface"],["button.ghostText"]),s("shared.input.control","Input umum","Kontrol input standar untuk form dan pencarian.","Shared elements",["form"],["form.inputBg","form.controlBorder","form.focus"]),s("shared.badge.status","Badge status","Badge status/label kecil lintas halaman.","Shared elements",["layout","colors"],["state.badgeNeutralBg","colors.success","colors.warning","colors.danger","colors.info"]),s("shared.state.empty","Empty state","Keadaan kosong saat data belum tersedia.","Shared states",["layout"],["state.emptyBg","colors.textMuted"]),s("shared.state.error","Error state","Panel error ringan untuk halaman dan operasi studio.","Shared states",["layout","colors"],["state.errorBg","state.errorBorder","colors.danger"]),s("catalog.page","Halaman katalog","Kontainer utama katalog public dan landing katalog.","Public catalog",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("catalog.hero.banner","Banner katalog","Hero/banner utama katalog public.","Public catalog",["shell","surface"],["colors.publicCanvasStart","button.primaryFrom","button.primaryTo"]),s("public.affiliate.banner","Banner marketing","Banner context marketing aktif di public flow.","Public catalog",["surface","colors"],["surface.panelBg","colors.accent"]),s("catalog.search.bar","Bar pencarian katalog","Panel pencarian dan filter utama katalog.","Public catalog",["form","surface"],["form.searchBg","surface.cardBg","surface.cardBorder"]),s("catalog.search.input","Input pencarian katalog","Kolom kata kunci di katalog.","Public catalog",["form"],["form.searchBg","form.focus","colors.textMuted"]),s("catalog.filter.toolbar","Toolbar filter katalog","Baris quick filter, sort, dan lokasi katalog.","Public catalog",["form"],["form.chipBg","form.chipActiveFrom","form.chipActiveTo"]),s("catalog.stats.panel","Ringkasan katalog","Panel ringkasan metrik singkat di katalog.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder"]),s("catalog.card.root","Card mobil katalog","Card mobil pada listing katalog public.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("catalog.card.price","Harga mobil katalog","Blok harga utama di card mobil katalog.","Public catalog",["surface","colors"],["button.primaryFrom","button.primaryTo"]),s("catalog.load_more.button","Tombol muat katalog","CTA untuk memuat data katalog tambahan.","Public catalog",["surface"],["button.secondaryBg","button.secondaryText"]),s("public.car_detail.page","Halaman detail mobil","Kontainer utama detail mobil public.","Public detail",["shell","layout"],["colors.pageBg"]),s("public.car_detail.gallery","Galeri mobil","Galeri gambar utama pada detail mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.title","Judul detail mobil","Blok judul dan identitas mobil.","Public detail",["surface"],["colors.text","colors.textMuted"]),s("public.car_detail.inspection","Ringkasan inspeksi","Panel ringkasan inspeksi mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.price_panel","Panel harga detail","Panel harga di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.primaryTo"]),s("public.car_detail.cta_panel","Panel CTA detail","Panel CTA desktop di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.secondaryBg"]),s("public.car_detail.seller_summary","Ringkasan showroom","Panel informasi showroom di detail mobil.","Public detail",["surface"],["surface.panelBg","surface.cardBorder"]),s("public.car_detail.description","Deskripsi mobil","Panel catatan atau deskripsi listing mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.sticky_cta","Sticky CTA detail mobil","CTA sticky pada mobile untuk lanjutkan minat buyer.","Public detail",["surface"],["button.primaryFrom","button.primaryTo"]),s("buyer.transaction.hero","Hero transaksi buyer","Hero copy pada entry transaksi buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.summary","Ringkasan mobil buyer","Ringkasan mobil yang akan ditransaksikan buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.form","Form transaksi buyer","Form utama create transaction buyer.","Buyer",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("buyer.payment.header","Header status pembayaran","Header halaman payment status buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.summary","Ringkasan payment buyer","Panel status dan nominal pembayaran buyer.","Buyer",["surface","colors"],["surface.cardBg","colors.warning","colors.success","colors.info"]),s("buyer.payment.instructions","Instruksi payment buyer","Panel instruksi pembayaran buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.actions","Aksi payment buyer","Panel aksi refresh/pelunasan buyer.","Buyer",["surface"],["surface.panelBg","button.primaryFrom","button.secondaryBg"]),s("buyer.payment.completion","Panel pelunasan buyer","Panel membuat sesi pelunasan buyer.","Buyer",["surface","form"],["surface.cardBg","form.inputBg","button.primaryFrom"]),s("seller.dashboard.showroom","Panel showroom","Ringkasan showroom pada dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.summary","Ringkasan dashboard showroom","Stat card dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.tasks","Task launcher showroom","Shortcut tugas utama showroom.","Seller",["surface"],["surface.panelBg","button.secondaryBg"]),s("seller.affiliates.summary","Ringkasan marketing showroom","Card jumlah marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.list","Daftar marketing showroom","List marketing showroom beserta CTA landing.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.form","Form marketing showroom","Form create/edit marketing showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.summary","Ringkasan komisi showroom","Summary komisi marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.priority","Panel prioritas komisi","Panel penjelasan prioritas rule komisi.","Seller",["surface"],["surface.panelBg","colors.info"]),s("seller.commissions.overrides","Daftar override komisi","Daftar override komisi per mobil.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.global_form","Form rule global komisi","Form rule komisi global showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.override_form","Form override komisi","Form override komisi per mobil.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("admin.dashboard.summary","Ringkasan dashboard admin","Summary cards untuk monitoring admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.quick_actions","Quick actions admin","Shortcut aksi utama dashboard admin.","Admin",["surface"],["surface.panelBg","button.secondaryBg"]),s("admin.dashboard.transactions","Panel transaksi admin","Panel transaksi terbaru pada dashboard admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.queues","Panel queue admin","Panel queue pending dan approval admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.filters","Filter user admin","Filter bar user management admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.users.list","Daftar user admin","List user management admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.detail","Detail user admin","Detail panel user terpilih.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.transactions.filters","Filter transaksi admin","Filter monitoring transaksi admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.transactions.list","Daftar transaksi admin","List transaksi admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.transactions.detail","Detail transaksi admin","Detail panel transaksi admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.approvals.filters","Filter approval admin","Filter approval queue admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.approvals.list","Daftar approval admin","Daftar approval queue admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.approvals.detail","Detail approval admin","Panel detail approval admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.settlements.summary","Ringkasan settlement admin","Summary settlement marketing di admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.settlements.filters","Filter settlement admin","Filter status settlement admin.","Admin",["surface"],["button.primaryFrom","button.secondaryBg"]),s("admin.settlements.list","Daftar settlement admin","Daftar batch settlement admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.summary","Ringkasan dashboard marketing","Ringkasan utama dashboard marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.quick_actions","Quick actions marketing","Shortcut aksi marketing untuk landing dan laporan.","Marketing",["surface"],["surface.panelBg","button.secondaryBg"]),s("affiliate.dashboard.identity","Identitas marketing","Panel identitas dan landing marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.activity","Aktivitas marketing","Panel ringkas aktivitas marketing di dashboard.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.owner","Owner panel marketing","Panel informasi owner/showroom marketing.","Marketing",["surface"],["surface.panelBg","surface.cardBorder"]),s("affiliate.activity.summary","Ringkasan activity marketing","Summary click/activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.activity.list","Daftar click marketing","Daftar click activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.summary","Ringkasan ledger marketing","Summary ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.list","Daftar ledger marketing","Daftar ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.summary","Ringkasan settlement marketing","Summary payout baseline marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.eligible","Ledger eligible marketing","Daftar ledger yang eligible untuk settlement.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.history","Riwayat settlement marketing","Daftar riwayat settlement marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"])],tr=new Map(er.map(e=>[e.id,e]));function or(e){let t=tr.get(String(e||"").trim());return t?{...t,relatedSections:[...t.relatedSections],tokens:[...t.tokens]}:null}function jt(e,t,o={}){if(!(e instanceof HTMLElement)||!t)return e;let r=or(t);return e.dataset.ds=t,r?.label&&(e.dataset.dsLabel=o.label??r.label),r?.category&&(e.dataset.dsCategory=o.category??r.category),r?.description&&(e.dataset.dsDescription=o.description??r.description),e}function s(e,t,o,r,n=[],a=[]){return{id:e,label:t,description:o,category:r,relatedSections:n,tokens:a}}function rr(e){return e?typeof e.registration_complete=="boolean"?e.registration_complete:!!e.is_approved:!1}function zt({isAuthenticated:e=!1,role:t="public",user:o=null}={}){return!!e&&t==="seller"&&!rr(o)}function Qn(e){return e?!["pending_verification","paid"].includes(e.subscription_payment_status):!1}var nr=45e3,fe=45e3,ue=null,Ee="",de=null,me=m,qt=fe,Qe=!1,M={setSnapshot(e={}){return h.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:o=m,...r}=t;h.setLoading(!0);try{let n=await Q.snapshot(e,r);return Ee=re(o.get?.("auth",null)),h.setSnapshot(n)}catch(n){throw h.setError(n),n}},async ensureSnapshot({force:e=!1,ttlMs:t=nr,store:o=m}={}){let r=o?.get?.("auth",null)??m.get("auth",null);if(!$e(r))return h.snapshot();let n=re(r),a=h.get(),i=Number(a.lastSyncedAt??0),l=!!a.isHydrated&&Ee===n&&i>0&&Date.now()-i<t;return!e&&l?h.snapshot():(ue&&Ee===n||(Ee=n,ue=this.loadSnapshot({},{store:o}).catch(d=>(h.setError(d),h.snapshot())).finally(()=>{ue=null})),ue)},hydrate(e={},t={}){return h.hydrate(e,t)},async loadList(e={},t={}){return h.loadList(e,t)},async markRead(e,t={}){return h.markRead(e,t)},async markAllRead(e={}){return h.markAllRead(e)},pushNotification(e){return h.pushNotification(e)},reset(){h.reset()},snapshot(){return h.snapshot()},working(){return h.working()},subscribe(e){return h.subscribe(e)},startPolling({intervalMs:e=fe,store:t=m,immediate:o=!1}={}){return me=t??m,qt=ar(e),Qe=!0,!Pe(me)||pe()?(this.stopPolling({keepEnabled:!0}),!1):(de!==null||(de=window.setInterval(()=>{this.pollSnapshot({store:me})},qt),o&&this.pollSnapshot({store:me})),!0)},stopPolling({keepEnabled:e=!1}={}){de!==null&&(window.clearInterval(de),de=null),e||(Qe=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=me}={}){return!Pe(e)||pe()?Promise.resolve(h.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=m,intervalMs:t=fe}={}){if(typeof document>"u")return()=>{};let o=()=>{if(pe()){this.stopPolling({keepEnabled:!0});return}Qe&&Pe(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",o),()=>document.removeEventListener("visibilitychange",o)},bindAuthReset(e){let t=re(e?.get("auth",null));return e?.subscribe?.(o=>{let r=re(o.auth);t!==r&&(t=r,h.reset())})??(()=>{})},bindAuthLifecycle(e=m){let t=re(e?.get("auth",null));return e?.subscribe?.(o=>{let r=re(o.auth);t!==r&&(t=r,h.reset(),$e(o.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=m,{intervalMs:t=fe}={}){let o=[];o.push(this.bindAuthLifecycle(e)),o.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),Pe(e)&&!pe()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let r=e?.subscribe?.(n=>{if(!$e(n.auth)){this.stopPolling();return}pe()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return r&&o.push(r),()=>{o.splice(0).forEach(n=>n?.()),this.stopPolling()}}};function re(e=null){let t=e?.user?.id??e?.user?.user_id??"",o=e?.role??e?.user?.role??"public";return`${t}:${o}`}function $e(e=null){let t=e?.role??e?.user?.role??"public",o=e?.user?.id??e?.user?.user_id??null;return zt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&o&&t!=="public")}function Pe(e=m){return $e(e?.get?.("auth",null)??m.get("auth",null))}function pe(){return typeof document<"u"&&document.visibilityState==="hidden"}function ar(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):fe}var ir={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},sr={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Kt({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",o=ir[t]??"bell",r=sr[t]??"blue",n=document.createElement("span");return n.className=`pb-notification-icon pb-notification-icon--${r}`,n.setAttribute("aria-hidden","true"),n.append(k(o,{className:"pb-notification-icon__svg"})),n}function ne(e,t){let o=String(e??"").trim();if(!o)return;let r=o.startsWith("#")?o.slice(1):o,n=r.startsWith("/")?r:`/${r}`;if(typeof t=="function"){t(n);return}ie(n)}function Gt({item:e={},onNavigate:t=null,onClose:o=null}={}){let r=document.createElement("article");r.className="pb-notification-item",r.id=`ntf_item_${cr(e.id)}`;let n=document.createElement("button");n.type="button",n.className="pb-notification-item__button",n.addEventListener("click",async()=>{let d=!Vt(e);try{d&&e.id&&await M.markRead(e.id);let c=e.linkUrl??e.link_url??"";c&&(o?.(),ne(c,t))}catch(c){W(c.message||"Gagal menandai notifikasi.",{type:"error"})}});let a=document.createElement("span");a.className=Vt(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",a.setAttribute("aria-hidden","true");let i=document.createElement("section");i.className="pb-notification-item__content",i.append(Ze("h3",e.title||"Notifikasi"),Ze("p",e.body||"Aktivitas baru tersedia."));let l=Ze("span",lr(e.createdAt??e.created_at));return l.className="pb-notification-item__time",n.append(a,Kt({item:e}),i,l),r.append(n),r}function Vt(e={}){return!!(e.isRead??e.is_read)}function lr(e){if(!e)return"";let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let o=Math.max(0,Math.floor((Date.now()-t)/1e3));if(o<60)return"Baru saja";let r=Math.floor(o/60);if(r<60)return`${r}m lalu`;let n=Math.floor(r/60);if(n<24)return`${n}j lalu`;let a=Math.floor(n/24);return a<7?`${a}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(t))}function Ze(e,t){let o=document.createElement(e);return o.textContent=t??"",o}function cr(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Jt({id:e="ntf_popover",open:t=!1,snapshot:o={},onClose:r=null,onNavigate:n=null}={}){let a=document.createElement("section");a.id=e,a.className=t?"pb-notification-popover is-open":"pb-notification-popover",a.hidden=!t,a.setAttribute("aria-hidden",t?"false":"true");let i=document.createElement("span");i.className="pb-notification-popover__pointer",i.setAttribute("aria-hidden","true");let l=document.createElement("section");l.className="pb-notification-popover__header";let d=document.createElement("h2");d.className="pb-notification-popover__title",d.textContent="Notifikasi";let c=document.createElement("button");c.type="button",c.className="pb-notification-popover__mark",c.textContent=o.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",c.disabled=!!(o.isMarkingAllRead||!Number(o.unreadCount??0)),c.addEventListener("click",async()=>{try{await M.markAllRead(),W("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(A){W(A.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),l.append(d,c);let p=document.createElement("section");p.className="pb-notification-popover__list";let g=Array.isArray(o.items)?o.items.slice(0,5):[];o.error?p.append(Yt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):g.length?g.forEach(A=>{p.append(Gt({item:A,onNavigate:n,onClose:r}))}):p.append(Yt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let _=document.createElement("button");_.type="button",_.className="pb-notification-popover__footer",_.addEventListener("click",()=>{r?.(),ne("/notifications",n)});let S=document.createElement("span");return S.className="pb-notification-popover__footer-label",S.append(et("bell","pb-notification-popover__footer-icon"),tt("span","Lihat semua notifikasi")),_.append(S,et("chevronRight","pb-notification-popover__chevron")),a.append(i,l,p,_),a}function Yt({title:e,body:t,icon:o}){let r=document.createElement("section");return r.className="pb-notification-popover__state",r.append(et(o,"pb-notification-popover__state-icon"),tt("h3",e),tt("p",t)),r}function et(e,t){let o=document.createElement("span");return o.className=t,o.append(k(e,{className:"block h-4 w-4 leading-none"})),o}function tt(e,t){let o=document.createElement(e);return o.textContent=t??"",o}var Xt="pb-notification-components-style",Qt="notification_overlay_root";function Ca({idPrefix:e="ntf",onNavigate:t=null,compact:o=!1,subscribe:r=!0,withBackdrop:n=!1}={}){dr();let a=document.createElement("section");a.className="pb-notification-bell",a.id=`${e}_notification_host`;let i=!1,l=!1,d=null,c=null,p=null,g=null,_=null,S=()=>{i&&(i=!1,Y(),ge(),T())},A=()=>S(),T=()=>{if(l)return;if(Y(),ge(),!m.get("auth",{})?.isAuthenticated){a.hidden=!0,a.classList.remove("is-open"),a.replaceChildren(),i=!1;return}a.hidden=!1,a.classList.toggle("is-open",i);let P=M.snapshot(),O=M.working(),J={...P,isMarkingAllRead:O.isMarkingAllRead},f=Number(J.unreadCount??0),D=`${e}_ntf_popover`,So=`${e}_ntf_backdrop`,y=document.createElement("button");if(y.id=`${e}_ntf_bell_button`,y.type="button",y.className=o?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",y.setAttribute("aria-label",i?"Tutup notifikasi":"Buka notifikasi"),y.setAttribute("aria-haspopup","dialog"),y.setAttribute("aria-expanded",i?"true":"false"),y.setAttribute("aria-controls",D),y.addEventListener("click",()=>{i=!i,T()}),y.append(k("bell",{className:"pb-notification-bell__icon"})),f>0){let $=document.createElement("span");$.id=`${e}_ntf_bell_badge`,$.className=f>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",$.textContent=f>99?"99+":f>9?String(f):"",$.dataset.count=f>99?"99+":String(f),$.setAttribute("aria-label",`${f} notifikasi belum dibaca`),y.append($)}let U=i?Jt({id:D,open:i,snapshot:J,onClose:S,onNavigate:$=>ne($,t)}):null;n&&U?(U.classList.add("pb-notification-popover--portal"),a.replaceChildren(y),_o(So,U,y),G({button:y,popover:U})):U?(a.replaceChildren(y,U),G({button:y,popover:U})):a.replaceChildren(y)};return r&&(d=M.subscribe(T)),T(),window.addEventListener("popstate",A),a.dispose=()=>{l=!0,Y(),ge(),d?.(),window.removeEventListener("popstate",A)},a;function G({button:be,popover:P}){if(!i)return;let O=J=>{let f=J.target;f instanceof Node&&(P.contains(f)||be.contains(f)||S())};document.addEventListener("pointerdown",O,!0),c=()=>document.removeEventListener("pointerdown",O,!0)}function Y(){c?.(),c=null}function _o(be,P,O){if(!i||!n||typeof document>"u"){ge();return}let J=ur(),f=document.createElement("button");f.id=be,f.type="button",f.className="pb-notification-popover__backdrop is-open",f.hidden=!1,f.setAttribute("aria-hidden","true"),f.tabIndex=-1,f.addEventListener("click",S),J.append(f,P),g=f,_=P,Zt(O,P);let D=()=>Zt(O,P);window.addEventListener("resize",D,{passive:!0}),window.addEventListener("scroll",D,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",D),window.removeEventListener("scroll",D,{capture:!0})}}function ge(){p?.(),p=null,g?.remove(),g=null,_?.remove(),_=null}}function ur(){let e=document.getElementById(Qt);return e||(e=document.createElement("div"),e.id=Qt,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Zt(e,t){if(!e?.isConnected||!t?.isConnected)return;let o=e.getBoundingClientRect(),r=window.innerWidth||document.documentElement.clientWidth||0,n=window.innerHeight||document.documentElement.clientHeight||0,a=12,i=Math.min(340,r-a*2),l=o.left+o.width/2,d=Math.max(a,o.bottom+10),c=Math.max(a,r-a-i),p=o.right+4-i,g=p<a?c:eo(p,a,c),_=eo(g+i-l-6,14,Math.max(14,i-26)),S=Math.max(220,n-d-a);t.style.setProperty("--pb-notification-popover-top",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(g)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(i)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(S)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(_)}px`)}function eo(e,t,o){return Math.min(Math.max(e,t),o)}function dr(){if(document.getElementById(Xt))return;let e=document.createElement("style");e.id=Xt,e.textContent=`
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
  `,document.head.append(e)}var ot="button, input, select, textarea",V=new Map;function rt(e,t=""){if(!e||!ot.split(", ").includes(e.tagName?.toLowerCase()))return e;let o=String(e.id??"").trim(),r=o?document.getElementById(o):null,n=o?V.get(o):null;if(o&&(!n||n===e||!n.isConnected)&&(!r||r===e))return V.set(o,e),e;let a=fr(t);if(a)return e.id=a,V.set(a,e),e;let i=mr(e),l=i,d=2;for(;V.has(l)&&V.get(l)!==e&&V.get(l)?.isConnected||document.getElementById(l)&&document.getElementById(l)!==e;)l=`${i}-${d}`,d+=1;return e.id=l,V.set(l,e),e}function to(e=document){if(!e)return;let t=[];e.matches?.(ot)&&t.push(e),t.push(...e.querySelectorAll?.(ot)??[]),t.forEach(o=>rt(o))}function Ba(e=document.body){if(!e)return()=>{};to(e);let t=globalThis.MutationObserver;if(!t)return()=>{};let o=new t(r=>{r.forEach(n=>{n.addedNodes.forEach(a=>{a.nodeType===1&&to(a)})})});return o.observe(e,{childList:!0,subtree:!0}),()=>o.disconnect()}function mr(e){let t=e.tagName.toLowerCase(),o=e.getAttribute("name")||e.getAttribute("aria-label")||e.getAttribute("title")||(t==="button"?e.textContent:"")||t;return`pb-${t}-${pr(o)||"control"}`}function pr(e){return String(e??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)}function fr(e){return String(e??"").trim().replace(/[^A-Za-z0-9_:-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)}var hr=/\b(batal|batalkan|tutup|kembali|hapus|archive|arsip|retur|tolak|logout|keluar|cancel|close|reset|kosongkan|stop|hentikan|buang|nonaktifkan)\b/i,gr=/\b(detail|lihat|buka|tampilkan|preview|pratinjau|foto|galeri|inspeksi|salin|copy|unduh|download|cari|filter|urutkan|muat|selengkapnya|kelola|edit|review|riwayat|dashboard|beranda|katalog|sebelumnya|berikutnya|previous)\b/i,br=/\b(simpan|save|daftar|daftarkan|masuk|login|lanjut|lanjutkan|next|tambah|tambahkan|buat|kirim|submit|approve|setujui|selesai|selesaikan|booking|bayar|terapkan|pilih|unggah|upload|publish|tayangkan|aktifkan|konfirmasi|ya)\b/i,wr=new Set(["ya","tidak","netral","ghost"]);function nt({id:e="",label:t,variant:o="primary",disabled:r=!1,onClick:n=null,designHook:a=null}={}){let i=document.createElement("button");return i.type="button",i.className=mt(F.button.base,F.button[yr(t,o)]??F.button.netral),i.disabled=r,i.textContent=t??"Aksi",rt(i,e),jt(i,a),n&&i.addEventListener("click",n),i}function yr(e,t="primary"){if(wr.has(t))return t;let o=String(e??"");return hr.test(o)?"tidak":gr.test(o)?"netral":br.test(o)?"ya":t==="danger"?"tidak":t==="primary"?"ya":"netral"}var Le="pb-mobile-frame";var _r=`:where(html:not(.${Le}))`,Sr=`:where(html.${Le})`,kr=Object.freeze(["public.showroom.","public.showroom-legacy-showrooms.","public.showroom-legacy-s.","public.affiliate.","public.affiliate-legacy-af.","public.affiliate-legacy-a."]),vr=Object.freeze(["public.example-catalog","public.car-detail","public.transaction-entry","auth.login.buyer","auth.google-login.buyer"]),at=new Set;function La({name:e=null,path:t="",shell:o="public",role:r="",customDomainShowroom:n=!1}={}){if(o==="app")return r==="buyer"&&xr(t);let a=String(e??"");return a?a==="public.landing-home"?!!n:vr.includes(a)||kr.some(i=>a.startsWith(i)):!1}function xr(e){let t=String(e??"");return t==="/profile"||t==="/notifications"||t.startsWith("/buyer")}function it(){return typeof document<"u"&&!!document.documentElement?.classList.contains(Le)}function Na(e){if(typeof document>"u"||!document.documentElement)return;let t=!!e;it()!==t&&(document.documentElement.classList.toggle(Le,t),at.forEach(o=>{try{o(t)}catch(r){console.error("Mobile frame listener failed.",r)}}))}function Cr(e){return at.add(e),()=>at.delete(e)}function oo(e){return typeof window<"u"&&!!window.matchMedia?.(e)?.matches}function Ma(e){return it()||oo(e)}function Ta(e){return!it()&&oo(e)}function Oa(e,t){let o=typeof window<"u"?window.matchMedia?.(e)??null:null;o?.addEventListener?.("change",t);let r=Cr(t);return()=>{o?.removeEventListener?.("change",t),r()}}function st(e,t){return`@media ${e} {
${ro(t,_r)}
}`}function Da(e,t){return`@media ${e} {
${t}
}
${ro(t,Sr)}`}function ro(e,t){let o=String(e??"").replace(/\/\*[\s\S]*?\*\//g,""),r="",n=0;for(;n<o.length;){let a=o.indexOf("{",n);if(a===-1){if(o.slice(n).trim())throw new Error(`scopeSelectors: teks tanpa aturan: ${o.slice(n).trim().slice(0,60)}`);r+=o.slice(n);break}let i=o.indexOf("}",a),l=o.indexOf("{",a+1);if(i===-1||l!==-1&&l<i)throw new Error(`scopeSelectors: aturan bersarang atau tidak ditutup: ${o.slice(n,a).trim().slice(0,60)}`);let d=o.slice(n,a);if(d.trim().startsWith("@"))throw new Error(`scopeSelectors: at-rule tidak didukung: ${d.trim().slice(0,60)}`);let c=d.match(/^\s*/)[0];r+=c+Ar(d.trim()).map(p=>`${t} ${p}`).join(", ")+" "+o.slice(a,i+1),n=i+1}return r}function Ar(e){let t=[],o=0,r="";for(let n of e){if((n==="("||n==="[")&&(o+=1),(n===")"||n==="]")&&(o-=1),n===","&&o===0){t.push(r.trim()),r="";continue}r+=n}return r.trim()&&t.push(r.trim()),t.filter(Boolean)}var E=new Map;function no(e,t){Br(e,t),Ir(e,t),Er(e,t)}function Br(e,t){let o=e.querySelector('[data-modal-part="header"]');if(!!!(t.title||t.description)){o?.remove();return}let n=o??document.createElement("div");n.dataset.modalPart="header",n.className="flex min-w-0 items-start justify-between gap-4 border-b border-[var(--pb-border)] px-5 py-4 sm:px-6",t.headerId?n.id=t.headerId:n.removeAttribute("id");let a=n.querySelector('[data-modal-part="header-copy"]')??document.createElement("div");a.dataset.modalPart="header-copy",a.className="grid min-w-0 gap-1";let i=a.querySelector("h2")??document.createElement("h2");if(i.className="break-words text-base font-black tracking-normal text-gray-950 sm:text-lg",i.textContent=t.title??"",a.replaceChildren(i),t.description){let p=document.createElement("p");p.className="break-words text-xs leading-6 text-[var(--pb-text-muted)]",p.textContent=t.description,a.append(p)}let l=E.get(t.key)?.headerActions,d=typeof l=="function"?l():l,c=d instanceof Node?d:t.hideClose?null:Rr(n,t);n.replaceChildren(...[a,c].filter(Boolean)),o||e.prepend(n)}function Rr(e,t){let o=e.querySelector('[data-modal-part="close"]')??nt({label:"",variant:"secondary",onClick:()=>Ne()});o.dataset.modalPart="close",o.className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] text-[var(--pb-btn-secondary-text)] leading-none shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",o.setAttribute("aria-label",t.closeLabel??"Tutup"),t.closeButtonId?o.id=t.closeButtonId:o.removeAttribute("id");let r=document.createElement("i");return r.className="fa-solid fa-xmark block h-4 w-4 leading-none",r.setAttribute("aria-hidden","true"),o.replaceChildren(r),o}function Ir(e,t){let o=e.querySelector('[data-modal-part="body"]')??document.createElement("div");o.dataset.modalPart="body",o.className=t.bodyClassName||"modal-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6",t.bodyId?o.id=t.bodyId:o.removeAttribute("id");let n=E.get(t.key)?.content??"";if(n instanceof Node)(o.childNodes.length!==1||o.firstChild!==n)&&o.replaceChildren(n);else{let a=String(n??"");(o.textContent!==a||o.childNodes.length!==1||o.firstChild.nodeType!==Node.TEXT_NODE)&&o.replaceChildren(document.createTextNode(a))}o.parentNode||e.append(o)}function Er(e,t){let o=e.querySelector('[data-modal-part="footer"]');if(t.footer===null){o?.remove();return}let r=o??document.createElement("div");r.dataset.modalPart="footer",r.className="flex flex-wrap justify-end gap-2 border-t border-[var(--pb-border)] bg-white/70 px-5 py-4 sm:px-6";let a=E.get(t.key)?.footer??null;a instanceof Node?(r.childNodes.length!==1||r.firstChild!==a)&&r.replaceChildren(a):typeof a=="function"?r.replaceChildren(a()):r.replaceChildren(nt({label:t.closeLabel??"Tutup",variant:"secondary",onClick:Ne})),o||e.append(r)}function io(e,t){if(!t){e.hidden=!0,e.className="",e.removeAttribute("style"),delete e.dataset.modalKey,e.onclick=null,e.replaceChildren();return}e.hidden=!1,e.className=[F.modal.root,t.rootClassName??""].filter(Boolean).join(" "),e.onclick=null;let o=e.firstElementChild;if(e.dataset.modalKey===t.key&&o){o.className=ao(t),no(o,t);return}e.dataset.modalKey=t.key;let r=document.createElement("div");r.className=ao(t),t.panelId&&(r.id=t.panelId),r.addEventListener("click",n=>n.stopPropagation()),no(r,t),e.replaceChildren(r)}function so(e,t={}){let o=m.get("ui.modal",null);if(t.key&&o?.key===t.key){let n=E.get(o.key),a=t.contentSignature??"";if(t.preserveContentOnSameSignature&&n?.contentSignature===a){E.set(o.key,{...n,footer:t.footerNode??n?.footer??null,headerActions:t.headerActions??n?.headerActions??null,onClose:t.onClose??n?.onClose??null,contentSignature:a});return}E.set(o.key,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:a});let i=document.querySelector("#modal-root");i&&io(i,o);return}let r=t.key??`modal-${Date.now()}-${Math.random().toString(16).slice(2)}`;E.set(r,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:t.contentSignature??""}),Te.openModal({key:r,title:t.title??"",description:t.description??"",size:t.size??"md",footer:t.footer===null?null:t.footer??"default",closeLabel:t.closeLabel??"Tutup",closeButtonId:t.closeButtonId??"",hideClose:!!t.hideClose,panelId:t.panelId??"",bodyId:t.bodyId??"",headerId:t.headerId??"",panelClassName:t.panelClassName??"",rootClassName:t.rootClassName??"",bodyClassName:t.bodyClassName??""})}function ao(e){return[F.modal.panel,e.size==="lg"?"max-w-3xl":"",e.size==="xl"?"max-w-5xl":"",e.panelClassName??""].filter(Boolean).join(" ")}function Ne({notify:e=!0}={}){let t=m.get("ui.modal",null);if(!t)return;let o=E.get(t.key);e&&typeof o?.onClose=="function"&&o.onClose(),Te.closeModal(),E.delete(t.key)}function za(e){let t=typeof e=="string"?document.querySelector(e):e;if(!t)return()=>{};let o=m.subscribe(r=>{let n=r?.ui?.modal??null;io(t,n)});return()=>{o()}}async function lo(e){let[t,o]=e.replace(/^\/+/,"").split("/").map(decodeURIComponent),r=t==="af"?await ve.validateReferralCode(o):await I.validateSlug(t);return r?.is_valid?r.showroom??null:null}var co="",he=null;function Pr(){return L(b.user())}function lt({signal:e}={}){let t=Pr();return t?(co===t&&he||(co=t,he=I.validateSlug(t,{signal:e}).then(o=>!o?.is_valid||!o?.showroom?null:{slug:t,id:Number(o.showroom.id??0),name:String(o.showroom.name??"").trim(),logoUrl:String(o.showroom.header_logo_url??"").trim(),headerColor:String(o.showroom.header_color??"").trim(),whatsapp:String(o.contact_whatsapp??o.showroom.phone_number??o.seller?.phone_number??"").trim()}).catch(()=>(he=null,null))),he):Promise.resolve(null)}var uo="",Me=null;async function ti(){let e=le(b.user());return e?((uo!==e||!Me)&&(uo=e,Me=lo(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>(Me=null,null))),await Me??lt()):null}async function oi({limit:e=4,signal:t}={}){let o=await lt({signal:t});return o?.id?{cars:(await Mt.list({limit:e,showroom_id:o.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:o}:{cars:[],showroom:o}}async function ri(e,t){if(!t?.id)return;let o=window.location.pathname;await N.restoreLastViewedMarketing(),window.location.pathname===o&&e?.navigate(N.carDetailPathFor(t))}async function mo(){if(await N.restoreLastViewedMarketing(),N.activeAffiliate()||N.activeShowroom())return N.resolveWhatsAppTarget(null);let e=await lt();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:N.resolveWhatsAppTarget(null)}var po={record({customerName:e,customerPhone:t,showroomSlug:o,referralCode:r=""}={}){return u.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:o,...r?{referral_code:r}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let o=await u.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:o.data?.contacts??[],meta:o.meta??{}}}};var ct=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"catalog",label:"Katalog",icon:"carFront",path:"/"},{id:"favorites",label:"Favorit",icon:"heart",path:"/buyer/favorites"},{id:"history",label:"Riwayat",icon:"listCard",path:"/buyer/portfolio"},{id:"message",label:"Pesan",icon:"whatsapp",action:"whatsapp"}];var fo="pb-buyer-capsule-footer-style",bi="byr_favorites_section";function wi({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:o=()=>"/"}={}){return $r({items:ct,isActive:r=>yo(r,e,o),resolveTarget:r=>go(r,o),onNavigate:t})}function $r({items:e=[],isActive:t=()=>!1,resolveTarget:o=c=>c.path,onNavigate:r=null,navId:n="byr_mobile_footer_nav",containerId:a="byr_mobile_footer_nav_container",idPrefix:i="byr_nav_mobile",ariaLabel:l="Navigasi buyer mobile",ds:d="buyer.mobile.footer"}={}){ut();let c=document.createElement("nav");c.id=n,c.className="byr-capsule-nav",c.dataset.ds=d,c.setAttribute("aria-label",l);let p=document.createElement("section");return p.id=a,p.className="byr-capsule-nav__bar",e.forEach(g=>{p.append(bo({item:g,active:t(g),getTarget:()=>o(g),onNavigate:r,idPrefix:i}))}),c.append(p),c}function go(e,t){return e.id==="catalog"?t():e.path}function bo({item:e,active:t,getTarget:o,onNavigate:r,idPrefix:n="byr_nav_mobile"}){let a=e.action?document.createElement("button"):document.createElement("a");if(a.id=`${n}_${e.id}`,a.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)a.type="button";else{let d=o();d?a.href=e.id==="catalog"?d:`#${d}`:a.setAttribute("aria-disabled","true")}a.addEventListener("click",d=>{if(d.preventDefault(),e.action==="whatsapp"){Wr();return}let c=o();c&&r?.(c)}),t&&a.setAttribute("aria-current","page");let i=document.createElement("span");i.className="byr-capsule-nav__icon",i.append(k(e.icon));let l=document.createElement("span");return l.className="byr-capsule-nav__label",l.textContent=e.label,a.append(i,l),a.setAttribute("aria-label",e.label),a.title=e.label,a}function yi({activePath:e="",onNavigate:t=null,resolveCatalogTarget:o=()=>"/",className:r=""}={}){ut();let n=document.createElement("nav");return n.className=r,n.setAttribute("aria-label","Navigasi buyer"),ct.forEach(a=>{n.append(bo({item:a,active:yo(a,e,o),getTarget:()=>go(a,o),onNavigate:t,idPrefix:"byr_nav_header"}))}),n}var Lr="byr-whatsapp-form-modal",wo="carlynk.whatsappContact";function Nr(){try{let e=JSON.parse(window.localStorage.getItem(wo)||"null"),t=String(e?.name??"").trim(),o=String(e?.phone??"").trim(),r=o.replace(/[^\d]/g,"");return t&&r.length>=9&&r.length<=15?{name:t,phone:o}:null}catch{return null}}function Mr(e){try{window.localStorage.setItem(wo,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function Tr(e,t){let o=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!o)return null;let r=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:o,message:r,url:`https://wa.me/${o}?text=${encodeURIComponent(r)}`}}function Or(e,{mobile:t,popup:o}){t?Fr(e.phone,e.message,e.url):o?(o.opener=null,o.location.href=e.url):window.location.href=e.url}function Dr(e,t){let o=String(e?.showroomSlug??"").trim();o&&po.record({customerName:t.name,customerPhone:t.phone,showroomSlug:o,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function Ur(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function Fr(e,t,o){let r=!1,n=()=>{document.hidden&&(r=!0)};document.addEventListener("visibilitychange",n),window.addEventListener("pagehide",n),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",n),window.removeEventListener("pagehide",n),!r&&!document.hidden&&(window.location.href=o)},1600)}function Wr(){if(we()){ye();return}ut();let e=mo().catch(()=>null),t=b.isAuthenticated()?b.user():null,o=Nr(),r=document.createElement("form");r.id="byr_whatsapp_form",r.className="byr-wa-form",r.noValidate=!0;let n=ho({id:"byr_whatsapp_name_input",label:"Nama",value:o?o.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),a=ho({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:o?o.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),i=document.createElement("p");i.id="byr_whatsapp_form_error",i.className="byr-wa-form__error",i.hidden=!0;let l=document.createElement("p");l.id="byr_whatsapp_form_note",l.className="byr-wa-form__note",l.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let d=document.createElement("button");d.id="byr_whatsapp_submit_button",d.type="submit",d.className="byr-wa-form__submit",d.append(k("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),r.append(n.wrap,a.wrap,i,l,d),r.addEventListener("submit",async c=>{c.preventDefault();let p=n.input.value.trim(),g=a.input.value.replace(/[^\d]/g,""),_=p?g.length<9||g.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(i.textContent=_,i.hidden=!_,_){(p?a.input:n.input).focus();return}if(d.disabled)return;d.disabled=!0;let S=Ur(),A=S?null:window.open("","_blank"),T=await e,G={name:p,phone:a.input.value.trim()},Y=Tr(T,G);if(!Y){d.disabled=!1,A?.close(),W("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}Mr(G),Dr(T,G),Ne({notify:!1}),Or(Y,{mobile:S,popup:A})}),so(r,{key:Lr,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{n.input.value?a.input.value?d.focus():a.input.focus():n.input.focus()})}function ho({id:e,label:t,value:o="",placeholder:r="",autocomplete:n="",type:a="text",inputMode:i=""}){let l=document.createElement("label");l.className="byr-wa-form__field",l.htmlFor=e;let d=document.createElement("span");d.className="byr-wa-form__label",d.textContent=t;let c=document.createElement("input");return c.id=e,c.type=a,c.className="byr-wa-form__input",c.value=o,c.placeholder=r,n&&(c.autocomplete=n),i&&(c.inputMode=i),l.append(d,c),{wrap:l,input:c}}function yo(e,t,o=null){let r=String(t??"");return e.id==="home"?r==="/buyer":e.id==="favorites"?r==="/buyer/favorites":e.id==="history"?r==="/buyer/portfolio"||r.startsWith("/buyer/transactions"):e.id==="catalog"?r==="/"||r==="/buyer/cars"||Hr(r,o):!1}function Hr(e,t){try{let o=typeof t=="function"?t():"";if(!o)return!1;let r=n=>String(n||"/").replace(/\/+$/,"")||"/";return r(new URL(o,window.location.origin).pathname)===r(e)}catch{return!1}}function ut(){if(document.getElementById(fo))return;let e=document.createElement("style");e.id=fo,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${st("(min-width: 768px) and (max-width: 1023px)",`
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

    ${st("(min-width: 768px)",`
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
  `,document.head.append(e)}function Si(e){let t=new Set;return{bootstrap:e.bootstrap??(()=>{}),mount:e.mount,hydrate:e.hydrate??(()=>{}),bindEvents(o){let r=e.bindEvents?.(o)??[];(Array.isArray(r)?r:[r]).filter(Boolean).forEach(a=>t.add(a))},unmount:e.unmount??(()=>{}),dispose(o){t.forEach(r=>r()),t.clear(),e.dispose?.(o)}}}export{ae as a,jr as b,zr as c,ko as d,X as e,Vr as f,ie as g,Xr as h,wt as i,ke as j,R as k,ee as l,le as m,L as n,hn as o,I as p,kn as q,Lt as r,Cn as s,b as t,H as u,Mt as v,ve as w,N as x,jt as y,B as z,rr as A,zt as B,Qn as C,M as D,Kt as E,ne as F,Ca as G,rt as H,Ba as I,nt as J,lo as K,_r as L,La as M,Na as N,Ma as O,Ta as P,Oa as Q,st as R,Da as S,so as T,Ne as U,za as V,lt as W,ti as X,oi as Y,ri as Z,po as _,ct as $,bi as aa,wi as ba,$r as ca,yi as da,Si as ea};
