import{b as m,c as Te,d as dt,e as F,f as mt,i as v,j as W,n as we,p as pt,q as ye,w as u}from"./chunk-23JEVT3J.js";function ae(){let e=typeof window<"u"&&window.__PROJECTB_ROLE_HOSTS__||{},t={};return Object.keys(e).forEach(o=>{let n=X(e[o]);n&&(t[o]=n)}),t}function zn(e){let t=ae();return t[e]||t.default||null}function qn(e=vo()){let t=ae(),o=X(e);return Object.keys(t).find(r=>r!=="default"&&t[r]===o)??null}function vo(){return typeof window>"u"?"":X(window.location.hostname||window.location.host)}function X(e){return String(e||"").toLowerCase().split(":",1)[0]}function ko(e,t){return e[t]||e.default||null}function ht(e){return new Set(Object.values(e))}function Gn({locationRef:e=window.location,windowRef:t=window}={}){let o=ft({locationRef:e}),n=()=>ft({locationRef:e});return t.addEventListener("popstate",n),{redirected:o,dispose:()=>t.removeEventListener("popstate",n)}}function ft({locationRef:e=window.location}={}){let t=ae();if(!t.default)return!1;let o=X(e.hostname||e.host);if(!ht(t).has(o))return!1;let n=Po(e);if(n==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let r=Ro(t,o);if(n==="/"&&r!==null)return Oe(e,o,r),!0;let a=gt(t,o);if(a&&Ao({locationRef:e,path:n,host:o,role:a}))return!0;let i=`${e.search??""}${e.hash??""}`,l=De(`${n}${i}`,{locationRef:e,peta:t,currentHost:o});return l?(e.replace(l),!0):!1}function De(e,{locationRef:t=window.location,peta:o=ae(),currentHost:n=X(t.hostname||t.host)}={}){if(!o.default||!ht(o).has(n))return null;let r=e.startsWith("/")?e:`/${e}`,a=r.search(/[?#]/),i=a===-1?r:r.slice(0,a),l=a===-1?"":r.slice(a);if(i==="/admin/tasks")return`${t.protocol}//${o.default}/tasks`;let d=gt(o,n);if(d)return Co(d,i)||bt(d,i)||Bo(i)?null:`${t.protocol}//${o.default}${i}${l}`;let c=Io(i),p=c?ko(o,c):null;return!p||p===n?null:`${t.protocol}//${p}${i}${l}`}function Oe(e,t,o){e.replace(`${e.protocol}//${t}${o}`)}function gt(e,t){return Object.keys(e).find(o=>o!=="default"&&e[o]===t)??null}var xo={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function Co(e,t){return(xo[e]??[]).some(o=>t===o||t.startsWith(`${o}/`))}function bt(e,t){return t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function Ao({locationRef:e,path:t,host:o,role:n}){return t.startsWith("/google-login/")?bt(n,t)?!1:(Oe(e,o,`/google-login/${n}`),!0):t.startsWith("/login/")&&t!==`/login/${n}`?(Oe(e,o,`/login/${n}`),!0):!1}function Bo(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function Ro(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":null}function Io(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e.startsWith("/google-login/")||e.startsWith("/login/")?Eo(e):null}function Eo(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":null}function Po(e){let o=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}function ie(e){let t=$o(e);if(!pt(t)){ye();return}let o=De(t);if(o){window.location.replace(o);return}let n=window.location.pathname+window.location.search;t!==n&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function $o(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function Qn(e=document){let t=o=>{if(o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey)return;let n=o.target.closest?.("a[href]");if(!n||n.target&&n.target!=="_self"||n.hasAttribute("download"))return;let r=n.getAttribute("href")||"";if(r.startsWith("#/")){o.preventDefault(),ie(r);return}if(r===""||r==="#"){o.preventDefault();return}let a;try{a=new URL(n.href,window.location.href)}catch{return}a.origin!==window.location.origin||a.pathname===window.location.pathname&&a.search===window.location.search&&a.hash||(o.preventDefault(),ie(a.pathname+a.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function Lo(e,t=null){if(!Array.isArray(e))return e??"public";let o=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(o)?o:e[0]??"public"}var wt=class{constructor({outlet:t,store:o,preloadManager:n,bus:r,notFound:a=null,guard:i=null,resolveMissing:l=null,resolveArea:d=null}={}){this.routes=[],this.resolveMissing=l,this.resolveArea=d,this.outletResolver=t,this.store=o,this.preloadManager=n,this.bus=r,this.notFound=a,this.guard=i,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){ie(t)}async handleChange(){let t=this.location(),o=this.match(t.path);if(!o&&typeof this.resolveMissing=="function")try{await this.resolveMissing(t.path)&&(o=this.match(t.path))}catch(g){console.error("Gagal memuat modul rute secara malas.",g)}let n=o?.route??null,r=o?.params??{},a=this.guard?.({route:n,params:r,location:t,router:this,store:this.store,bus:this.bus})??{type:"allow",route:n},i=a.route??n,l=a.params??r;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let d=i?null:this.resolveArea?.(t.path)??null,c={name:i?.name??null,path:t.path,params:l,query:t.query,route:i,requestedRoute:n,area:d,access:a,store:this.store,router:this,bus:this.bus};await this.ensureRoleSnapshot(i),await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:c.name,path:c.path,params:c.params,query:c.query,route:i?{name:i.name,path:i.path,shell:i.shell??"public",role:i.role??"public",workingStateKey:i.workingStateKey??null}:d?{name:null,path:t.path,shell:d.shell??"app",role:d.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",c);let p=this.jalurTampil!==t.path;if(this.jalurTampil=t.path,this.gulirDitahan=!1,!i){await this.mountPage(this.notFound(c),c),this.pulangkanGulir(p),this.bus?.emit("route:mounted",c);return}i.workingStateKey&&this.store.destroyWorkingState(i.workingStateKey),await this.mountPage(i.page(c),c),this.pulangkanGulir(p),this.bus?.emit("route:mounted",c),this.preloadManager?.hydrateRoute(i,c).then(()=>this.activePage?.__routeName===i.name?this.call(this.activePage,"hydrate",c):null).catch(g=>this.bus?.emit("route:hydrate-error",{error:g,route:i,context:c}))}pulangkanGulir(t){let o=this.gulirDitahan;this.gulirDitahan=!1,!(!t||o)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,o){let n=this.outlet(),r=No(t);r.__workingStateKey=o.route?.workingStateKey??null,r.__routeName=o.route?.name??null,this.activePage=r,await this.call(r,"bootstrap",o);let a=await r.mount(o);n.replaceChildren(a),await this.call(r,"bindEvents",o)}async ensureRoleSnapshot(t){let o=Lo(t?.role,this.store);return!this.preloadManager||o==="public"?null:this.preloadManager.boot(o)}async call(t,o,n={}){typeof t?.[o]=="function"&&await t[o](n)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",o=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(o))}}match(t){for(let o of this.routes){let n=t.match(o.pattern);if(n)return{route:o,params:n.groups??{}}}return null}compile(t){let o=this.normalize(t),n=[],r=o.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(a,i)=>(n.push(i),`__PARAM_${n.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(a,i)=>`(?<${n[Number(i)]}>[^/]+)`);return new RegExp(`^${r}$`)}normalize(t){let o=`/${String(t||"/").replace(/^#?\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function No(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}function H(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([n,r])=>{r!=null&&r!==""&&t.set(n,r)});let o=t.toString();return o?`?${o}`:""}var Q={async snapshot(e={},t={}){let o=await u.get(`/notifications/snapshot${H(e)}`,t);return{unread_count:o.data?.unread_count??0,items:o.data?.items??[]}},async list(e={},t={}){let o=await u.get(`/notifications${H(e)}`,t);return{items:o.data?.items??[],next_cursor:o.data?.next_cursor??null,unread_count:o.data?.unread_count??0}},async markRead(e,t={}){let o=await u.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:o.data?.id??e,is_read:!!o.data?.is_read,read_at:o.data?.read_at??null,unread_count:o.data?.unread_count??0}},async markAllRead(e={}){let t=await u.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var He="modules.notifications",yt=5,B=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),h={get(){return Mo(),m.get(He,Z())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),o=vt(t),n=xt(Se(e.items).slice(0,yt),t,o);return k({...t,unreadCount:kt(e,t,o),items:n,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:o=null}={}){let n=this.get(),r=vt(n),a=Se(e.items),i=t?Ue(n.workingItems??[],a):a,l=xt(i,n,r);return k({...n,unreadCount:kt(e,n,r),workingItems:l,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:o??n.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let o=je(e.status??this.get().activeFilter??"all"),n=e.cursor??null;this.setLoading(!0);try{let r=await Q.list({...e,status:o},t);return this.hydrate(r,{append:!!n,filter:o})}catch(r){throw this.setError(r),r}},setLoading(e){k({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){k({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:Fo(e)},"notifications:error")},applyMarkRead(e,t=se()){let o=this.get(),n=String(e),r=St(o.items,n)||St(o.workingItems,n);k({...o,unreadCount:r?Math.max(0,Number(o.unreadCount??0)-1):Number(o.unreadCount??0),items:_e(o.items,n,t),workingItems:_e(o.workingItems,n,t),markingIds:{...o.markingIds??{},[n]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let o=this.get(),n=String(e),r={...o.markingIds??{}};delete r[n];let a=t.read_at??t.readAt??se();return k({...o,unreadCount:We(t.unread_count,t.unreadCount,o.unreadCount,0),items:_e(o.items,n,a),workingItems:_e(o.workingItems,n,a),markingIds:r,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let o=String(e??"");if(!o)return this.get();let n=this.get();if(Do(n,o)?.isRead)return n;this.applyMarkRead(o);try{let a=await Q.markRead(o,t);return this.completeMarkRead(o,a)}catch(a){throw this.restore(n,"notifications:mark-read-rollback"),this.setError(a),a}},applyMarkAllRead(e=se()){let t=this.get();k({...t,unreadCount:0,items:Fe(t.items,e),workingItems:Fe(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return k({...t,unreadCount:We(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let o=await Q.markAllRead(e);return this.completeMarkAllRead(o)}catch(o){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(o),o}},restore(e,t="notifications:rollback"){k(e??Z(),t)},pushNotification(e){let t=Ct(e);if(!t.id)return this.get();let o=this.get(),n=_t(o.items,t.id),r=_t(o.workingItems,t.id),a=!n&&!r&&!t.isRead?1:0,i=Ue([t],o.items??[]).slice(0,yt),l=Oo(t,o.activeFilter)?Ue([t],o.workingItems??[]):o.workingItems??[];return k({...o,unreadCount:Math.max(0,Number(o.unreadCount??0)+a),items:i,workingItems:l,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){k(Z(),"notifications:reset")},subscribe(e){return m.subscribe((t,o)=>{e(t.modules?.notifications??Z(),o)})}};function Mo(){m.get(He,void 0)===void 0&&k(Z(),"notifications:init")}function k(e,t){m.patchState(He,To(e),t)}function Z(){return{unreadCount:B.unreadCount,items:[],workingItems:[],nextCursor:B.nextCursor,activeFilter:B.activeFilter,isHydrated:B.isHydrated,isLoading:B.isLoading,isMarkingAllRead:B.isMarkingAllRead,markingIds:{},error:B.error,lastSyncedAt:B.lastSyncedAt,lastMutationAt:B.lastMutationAt}}function To(e={}){return{...Z(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:Se(e.items),workingItems:Se(e.workingItems),activeFilter:je(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function Se(e=[]){return(Array.isArray(e)?e:[]).map(Ct).filter(t=>t.id!=="")}function Ct(e={}){let t=e.id??e.notification_id??"",o=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:Uo(o)?o:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function je(e){return["all","unread","read"].includes(e)?e:"all"}function Oo(e,t="all"){let o=je(t);return o==="unread"?!e.isRead:o==="read"?e.isRead:!0}function Ue(e=[],t=[]){let o=new Set;return[...e,...t].filter(n=>{let r=String(n.id??"");return!r||o.has(r)?!1:(o.add(r),!0)})}function _t(e=[],t){let o=String(t);return(e??[]).some(n=>String(n.id)===o)}function St(e=[],t){let o=String(t);return(e??[]).some(n=>String(n.id)===o&&!n.isRead)}function Do(e,t){let o=String(t);return[...e.items??[],...e.workingItems??[]].find(n=>String(n.id)===o)??null}function _e(e=[],t,o){let n=String(t);return(e??[]).map(r=>String(r.id)===n?{...r,isRead:!0,readAt:r.readAt??o}:r)}function Fe(e=[],t){return(e??[]).map(o=>({...o,isRead:!0,readAt:o.readAt??t}))}function vt(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function kt(e={},t={},o=!1){let n=We(e.unread_count,e.unreadCount,t.unreadCount,0);return o?Math.min(n,Number(t.unreadCount??0)):n}function xt(e=[],t={},o=!1){if(!o)return e;if(t.isMarkingAllRead)return Fe(e,se());let n=new Map;return[...t.items??[],...t.workingItems??[]].filter(r=>r?.isRead).forEach(r=>n.set(String(r.id),r.readAt??se())),e.map(r=>{let a=n.get(String(r.id));return a?{...r,isRead:!0,readAt:a}:r})}function We(...e){for(let t of e){let o=Number(t);if(Number.isFinite(o))return Math.max(0,o)}return 0}function Uo(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Fo(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function se(){return new Date().toISOString()}var Wo=["admin","tasks","fitur","features","syarat-ketentuan","kebijakan-privasi","security-report","laporan-keamanan","super-admin","seller","buyer","affiliate","login","google-login","auth","api","cars","transactions","profile","notifications","public","showrooms","af","a","s","daftar-showroom","saas-landing","carlynk-landing","contoh-katalog","produk","health","uploads","assets","tester","app"],At=globalThis.__PROJECTB_RESERVED_ROUTE_PREFIXES__,Ho=Array.isArray(At)?At:Wo,ve=Object.freeze([...new Set(Ho.map(e=>String(e??"").trim().toLowerCase()).filter(e=>/^[a-z0-9-]+$/.test(e)))]);var Bt="projectB:public:last-viewed-context",ze=/^[a-z0-9-]+$/,jo=new RegExp(`^(?:${ve.join("|")})$`),zo=new Set(["cars","transactions","login"]);function Rt(e){if(!(!e||typeof window>"u"||we()))try{window.localStorage?.setItem(Bt,JSON.stringify({path:e}))}catch{}}function qe(e){let t=String(e??"").trim().toLowerCase();ze.test(t)&&Rt(`/${t}`)}function Ke(e,t=""){let o=String(e??"").trim().toLowerCase();if(!ze.test(o))return;let n=String(t??"").trim().toLowerCase();Rt(n&&ze.test(n)?`/${n}/${o}`:`/af/${o}`)}function R(){if(typeof window>"u")return"";try{let e=window.localStorage?.getItem(Bt);if(!e)return"";let t=JSON.parse(e);return String(t?.path??"")}catch{return""}}function It(){let[,e=""]=ee(R()).split("/").filter(Boolean);return e.toLowerCase()}function ee(e){let t=String(e??""),o=t.match(/^\/(?:showrooms|s)\/([^/]+)/);if(o)return`/${o[1]}`;let n=t.match(/^\/(?:af|a)\/([^/]+)/);if(n)return`/af/${n[1]}`;let r=t.match(/^\/([^/]+)(?:\/([^/]+))?/);return r&&!jo.test(r[1])?r[2]&&!zo.has(r[2])?`/${r[1]}/${r[2]}`:`/${r[1]}`:""}function le(e){let t=typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase();return t?`/${t}`:ee(R())||Et(e)}function L(e){let t=le(e),[o=""]=(t.startsWith("/af/")?Et(e):t).replace(/^\/+/,"").split("/");return o.toLowerCase()}function Et(e){let t=String(e?.session_showroom_slug||e?.home_showroom_slug||"").trim().toLowerCase();return t?`/${t}`:""}var qo="projectB:buyer:showroom-url";function Ko(e){let t=String(e??"").trim();return t?`/${encodeURIComponent(t)}`:""}function Pt(e){let t=e?.role==="buyer"?Ko(e.home_showroom_slug):"";if(typeof window<"u")try{window.localStorage?.removeItem(qo)}catch{}return t}function hr(){let e=m.get("auth.user",null);return e?.role!=="buyer"?"":(typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim())?"/":le(e)||"/public"}var I={async validateSlug(e,t={}){return(await u.get(`/showrooms/slugs/${encodeURIComponent(e)}/validate`,t)).data?.showroom??null},async mine(e={}){return(await u.get("/showrooms/me",e)).data?.showroom??null},async updateMine(e={},t={}){return(await u.patch("/showrooms/me",e,t)).data?.showroom??null},async uploadBrandingIcon(e,t={}){let o=new FormData;return o.append("icon",e),(await u.post("/showrooms/me/branding-icon",o,t)).data?.asset??null},async uploadBrandingLogo(e,t={}){let o=new FormData;return o.append("icon",e),(await u.post("/showrooms/me/branding-logo",o,t)).data?.asset??null},async submitSubscriptionProof(e,t="",o={}){let n=new FormData;return n.append("proof",e),t&&n.append("note",t),(await u.post("/showrooms/me/subscription/proof",n,o)).data?.showroom??null},async deactivate(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/deactivate`,{reason:t},o)).data?.showroom??null},async activate(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/activate`,{},t)).data?.showroom??null},async confirmSubscriptionPayment(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/subscription/confirm`,{},t)).data?.showroom??null},async rejectSubscriptionPayment(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/subscription/reject`,{reason:t},o)).data?.showroom??null},async requestCustomDomain(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,{domain:t},o)).data?.showroom??null},async checkCustomDomainAvailability(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/availability`,{domain:t},o)).data?.availability??null},async checkCustomDomainDns(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/check`,{},t)).data?.showroom??null},async removeCustomDomain(e,t={}){return(await u.delete(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,t)).data?.showroom??null},async activateCustomDomain(e,t={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/custom-domain/activate`,{},t)).data?.showroom??null},async dueSubscriptions(e={}){return(await u.get("/showrooms/subscriptions/due",e)).data?.showrooms??[]},async planUsage(e={}){return(await u.get("/showrooms/plan-usage",e)).data?.plans??[]},async sendSubscriptionManualInstructions(e={}){return!!(await u.post("/showrooms/me/subscription/manual/instructions",{},e)).data?.queued},async sendSubscriptionManualInstructionsFor(e,t={}){return!!(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/manual/instructions`,{},t)).data?.queued},async createSubscriptionMidtransCharge(e,t={}){return(await u.post("/showrooms/me/subscription/midtrans/charge",{bank:e},t)).data?.showroom??null},async subscriptionHistory(e={}){return(await u.get("/showrooms/me/subscription/history",e)).data?.history??[]},async subscriptionHistoryFor(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/subscription/history`,t)).data?.history??[]},async mineList(e={}){return(await u.get("/showrooms/mine",e)).data?.showrooms??[]},async createBranch(e={},t={}){return(await u.post("/showrooms",e,t)).data?.showroom??null},async mineById(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/mine`,t)).data?.showroom??null},async updateBranch(e,t={},o={}){return(await u.patch(`/showrooms/${encodeURIComponent(e)}/mine`,t,o)).data?.showroom??null},async uploadBrandingIconFor(e,t,o={}){let n=new FormData;return n.append("icon",t),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-icon`,n,o)).data?.asset??null},async uploadBrandingLogoFor(e,t,o={}){let n=new FormData;return n.append("icon",t),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-logo`,n,o)).data?.asset??null},async submitSubscriptionProofFor(e,t,o="",n={}){let r=new FormData;return r.append("proof",t),o&&r.append("note",o),(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/proof`,r,n)).data?.showroom??null},async createSubscriptionMidtransChargeFor(e,t,o={}){return(await u.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/midtrans/charge`,{bank:t},o)).data?.showroom??null},async subscriptionHistoryForOwned(e,t={}){return(await u.get(`/showrooms/${encodeURIComponent(e)}/mine/subscription/history`,t)).data?.history??[]},async addons(e={}){return(await u.get("/showrooms/me/addons",e)).data?.addons??null},async purchaseAddonWithProof(e,t,o="",n={}){let r=new FormData;return r.append("addon_option_id",e),r.append("proof",t),o&&r.append("note",o),(await u.post("/showrooms/me/addons/payments/proof",r,n)).data?.addons??null},async sendAddonManualInstructions(e,t={}){return!!(await u.post("/showrooms/me/addons/payments/manual/instructions",{addon_option_id:e},t)).data?.queued},async purchaseAddonWithMidtrans(e,t,o={}){return(await u.post("/showrooms/me/addons/payments/midtrans/charge",{addon_option_id:e,bank:t},o)).data?.addons??null},async setAddonRenewal(e,t={},o={}){return(await u.patch(`/showrooms/me/addons/${encodeURIComponent(e)}/renewal`,t,o)).data?.addons??null},async pendingAddonPayments(e={}){return(await u.get("/showrooms/addon-payments/pending",e)).data?.payments??[]},async confirmAddonPayment(e,t={}){return(await u.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/confirm`,{},t)).data?.payment??null},async rejectAddonPayment(e,t,o={}){return(await u.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/reject`,{reason:t},o)).data?.payment??null}};var Ye="projectB:buyer:showroom-icon-url",Ve="projectB:buyer:showroom-icon-slug";async function j(e){let t=L(e);if(e?.role!=="buyer"||!t)return $t(),"";try{if(window.localStorage?.getItem(Ve)===t)return Ge()}catch{}try{let o=await I.validateSlug(t),n=String(o?.showroom?.icon_url??"").trim();return n?(window.localStorage?.setItem(Ye,n),window.localStorage?.setItem(Ve,t),n):($t(),"")}catch{return Ge()}}function $t(){try{window.localStorage?.removeItem(Ye),window.localStorage?.removeItem(Ve)}catch{}}function Ge(){if(typeof window>"u")return"";try{return String(window.localStorage?.getItem(Ye)??"").trim()}catch{return""}}function vr({size:e="h-11 w-11",wrapperClassName:t="",icon:o="car",iconSize:n="h-5 w-5"}={}){let r=document.createElement("span");r.className=["inline-flex shrink-0 items-center justify-center overflow-hidden leading-none",e,t].filter(Boolean).join(" ");let a=Ge();if(a){let i=document.createElement("img");return i.src=Vo(a),i.alt="Logo showroom",i.loading="lazy",i.className="block h-full w-full object-cover",i.addEventListener("error",()=>{r.replaceChildren(v(o,{className:`block ${n} leading-none`}))},{once:!0}),r.append(i),r}return r.append(v(o,{className:`block ${n} leading-none`})),r}function Vo(e){let t=String(e??"").trim();return!t||t.startsWith("http://")||t.startsWith("https://")||t.startsWith("data:")||t.startsWith("/")?t:`/${t.replace(/^\/+/,"")}`}function Lt(e){return e?.role!=="buyer"?"":String(e?.session_showroom_slug??"").trim().toLowerCase()}var Go=new Set(["/login/buyer","/google-login/buyer","/auth"]);function Cr({route:e=null,params:t={},path:o="",query:n={}}={}){let r=String(e?.name??""),a=Jo();return Go.has(String(o??""))?a||Yo(ee(n?.from)||ee(R())):r.startsWith("public.")?a||(r.startsWith("public.showroom.")||r.startsWith("public.affiliate.")?String(t?.slug??"").trim().toLowerCase():""):""}function Yo(e){let t=String(e??"");return!t||t.startsWith("/af/")?"":(t.replace(/^\/+/,"").split("/")[0]??"").toLowerCase()}function Jo(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()}var Nt=Object.freeze({user:null,actor:null,impersonation:null});function Je(e,t,o){let n=t?Nt:e;m.patchState("auth",{user:n.user,actor:n.actor,impersonation:n.impersonation,isAuthenticated:!!n.user,role:n.user?.role??"public",session:e,outsideSessionShowroom:t,checked:m.get("auth.checked",!1)},o),m.patchState("app.activeRole",n.user?.role??"public","auth:set-role"),t||(Pt(e.user),j(e.user))}var b={setContext(e={}){let{user:t=null,actor:o=null,impersonation:n=null}=e??{};Je({user:t,actor:o,impersonation:n},!1,"auth:set-context")},setUser(e){this.setContext({user:e,actor:null,impersonation:null})},patchUser(e={}){let t=this.session(),o=t.user;if(!e||typeof e!="object"||Array.isArray(e))return this.user();if(!o)return Object.keys(e).length?(this.setContext({user:e,actor:t.actor,impersonation:t.impersonation}),e):o;let n={...o,...e};return Je({...t,user:n},this.isOutsideSessionShowroom(),"auth:set-context"),n},scopeToShowroom(e){let t=this.session(),o=Lt(t.user),n=String(e??"").trim().toLowerCase(),r=!!(o&&n&&n!==o);return r!==this.isOutsideSessionShowroom()&&Je(t,r,"auth:showroom-scope"),r},session(){return m.get("auth.session",null)??Nt},sessionUser(){return this.session().user??null},isOutsideSessionShowroom(){return m.get("auth.outsideSessionShowroom",!1)===!0},user(){return m.get("auth.user",null)},actor(){return m.get("auth.actor",null)},impersonation(){return m.get("auth.impersonation",null)},role(){return m.get("auth.role","public")},isAuthenticated(){return m.get("auth.isAuthenticated",!1)}};function Xo(e){return e?typeof e.registration_complete=="boolean"?e.registration_complete:!!e.is_approved:!1}function Mt({isAuthenticated:e=!1,role:t="public",user:o=null}={}){return!!e&&t==="seller"&&!Xo(o)}function $r(e){return e?!["pending_verification","paid"].includes(e.subscription_payment_status):!1}var Tt={async list(e={},t={}){let o=await u.get(`/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async detail(e,t={}){return(await u.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await u.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let o=await u.get(`/seller/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async sellerStats(e={}){return(await u.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let o=await u.get(`/admin/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async adminDetail(e,t={}){return(await u.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await u.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},o={}){return(await u.patch(`/seller/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async sellerArchive(e,t={}){return(await u.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await u.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},o={}){return(await u.patch(`/admin/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async adminArchive(e,t={}){return(await u.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,o={}){return(await u.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},o)).data?.car??null}};var ke={async validateReferralCode(e,{showroomSlug:t="",...o}={}){let n=t?`?showroom_slug=${encodeURIComponent(t)}`:"";return(await u.get(`/affiliate/referral-codes/${encodeURIComponent(e)}/validate${n}`,o)).data?.referral_code??null},async sellerList(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let n=o.toString()?`?${o.toString()}`:"",r=await u.get(`/seller/affiliates${n}`,t);return{affiliates:r.data?.affiliates??[],meta:r.meta??{}}},async sellerDetail(e,t={}){return(await u.get(`/seller/affiliates/${encodeURIComponent(e)}`,t)).data?.affiliate??null},async sellerCreate(e={},t={}){return(await u.post("/seller/affiliates",e,t)).data?.affiliate??null},async sellerUpdate(e,t={},o={}){return(await u.patch(`/seller/affiliates/${encodeURIComponent(e)}`,t,o)).data?.affiliate??null},async sellerCheckSlugAvailability(e,{ignoreAffiliateId:t=null,...o}={}){let n=t?`?ignore_affiliate_id=${encodeURIComponent(t)}`:"";return(await u.get(`/seller/affiliate-slugs/${encodeURIComponent(e)}/availability${n}`,o)).data?.availability??null},async sellerCommissionRules(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let n=o.toString()?`?${o.toString()}`:"",r=await u.get(`/seller/affiliate-commission-rules${n}`,t);return{global_rule:r.data?.global_rule??null,overrides:r.data?.overrides??[],meta:r.meta??{}}},async sellerUpsertGlobalCommissionRule(e={},t={}){return(await u.patch("/seller/affiliate-commission-rules/global",e,t)).data?.rule??null},async sellerCreateCommissionOverride(e={},t={}){return(await u.post("/seller/affiliate-commission-rules/overrides",e,t)).data?.rule??null},async sellerUpdateCommissionOverride(e,t={},o={}){return(await u.patch(`/seller/affiliate-commission-rules/overrides/${encodeURIComponent(e)}`,t,o)).data?.rule??null},async recordClick(e={},t={}){return(await u.post("/affiliate/clicks",e,t)).data?.click??null}};var x="modules.public.context",Ot={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},w={get(){return m.get(x,{...Ot})},current(){return this.get()},activeAffiliate(){return m.get(`${x}.affiliate`,null)},activeShowroom(){return m.get(`${x}.showroom`,null)},isAffiliateActive(){return m.get(`${x}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return m.get(`${x}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return m.get(`${x}.invalidSlug`,"")},setAffiliate(e){m.patchState(x,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){m.patchState(x,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){m.patchState(x,{...Ot,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){m.patchState(x,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Dt(e,t="",o=""){let r=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(r.length<2||["af","a"].includes(r[0].toLowerCase()))return"";let[a,,...i]=r,l=String(o??"").trim()?encodeURIComponent(String(o).trim()):a,d=String(t??""),c=d&&!d.startsWith("?")?`?${d}`:d;return`/${[l,...i].join("/")}${c}`}var oe=["icon","shortcut icon","apple-touch-icon"],Ut=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),jt=new RegExp(`^(?:${ve.join("|")})$`),q=null,te=null,K=null,xe="",z=null,Ce=null,Ae="",Ft="",ce=null,Wt="",Xe=null;function Qo(e){let t=typeof window<"u"?window.location.pathname:"";return Ht(t,e)||Ht(R(),e)}function Ht(e,t){let[o="",n=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(r=>{try{return decodeURIComponent(r).toLowerCase()}catch{return r.toLowerCase()}});return!o||n!==t||o==="af"||o==="a"||jt.test(o)?"":o}function C(e){let t=String(e?.showroom?.icon_url??"").trim(),o=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!o||(q===null&&(q={title:document.title,icons:Object.fromEntries(oe.map(n=>[n,document.head.querySelector(`link[rel="${n}"]`)?.getAttribute("href")??null]))}),te=e?.id??null,o&&(document.title=o),t&&oe.forEach(n=>Ie(n,t)))}function Be(){q!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(q.title):q.title,oe.forEach(e=>{let t=q.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Ie(e,t)}),q=null,te=null)}function Ie(e,t){let o=`link[rel="${e.replace(/"/g,'\\"')}"]`,n=document.head.querySelectorAll(o),r=n[0];r?n.forEach((a,i)=>i>0&&a.remove()):(r=document.createElement("link"),r.rel=e,document.head.append(r)),r.href=t}var N={restore(){return w.setDefault(),null},current(){return w.current()},activeAffiliate(){return w.activeAffiliate()},activeShowroom(){return w.activeShowroom()},isAffiliateActive(){return w.isAffiliateActive()},invalidSlug(){return w.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let n=String(t.showroomSlug??Qo(o)).trim().toLowerCase(),r=this.activeAffiliate(),a=String(r?.showroom?.slug??"").toLowerCase();if(r?.slug?.toLowerCase?.()===o&&r.sellerUserId&&(!n||!a||a===n))return r.showroom&&C({id:r.showroom.id,showroom:r.showroom}),Ke(r.slug,r.showroom?.slug??""),j(b.user()),r;let i=await ke.validateReferralCode(o,{...t,showroomSlug:n});if(t.isStale?.())return null;if(!i?.is_valid||!i?.affiliate_id||!i?.seller_user_id)return Xe=i?.affiliate_id?{slug:o,showroomSlug:String(i?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(o),null;Xe=null;let l={id:Number(i.affiliate_id),slug:i.referral_code??o,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.affiliate?.phone_number??i?.showroom?.phone_number??i?.seller?.phone_number??"",profile:i.affiliate??null,seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return w.setAffiliate(l),l.showroom?C({id:l.showroom.id,showroom:l.showroom}):te!==null&&Be(),Ke(l.slug,l.showroom?.slug??""),j(b.user()),l},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(ce)return ce;let e=It(),t=R(),o=()=>b.role()==="buyer"&&Re(window.location.pathname);if(!e||t===Wt||!o())return Promise.resolve(null);let n=()=>!!(this.activeAffiliate()||this.activeShowroom())||R()!==t||!o();return ce=this.activateAffiliateBySlug(e,{isStale:n}).then(r=>(!r&&!n()&&(Wt=t),r)).catch(()=>null).finally(()=>{ce=null}),ce},async activateShowroomBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===o&&n.sellerUserId)return C(n),qe(n.slug),j(b.user()),n;let r=await I.validateSlug(o,t);if(!r?.is_valid||!r?.seller_user_id)return this.clearInvalidSlug(o),null;let a={id:Number(r.showroom?.id??0),slug:r.slug??r.showroom?.slug??o,sellerUserId:Number(r.seller_user_id),contactWhatsapp:r.contact_whatsapp??r?.showroom?.phone_number??r?.seller?.phone_number??"",seller:r.seller??null,showroom:r.showroom??null,isActive:r.showroom?.is_active!==!1};return w.setShowroom(a),C(a),qe(a.slug),j(b.user()),a},clear(){te!==null&&Be(),w.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(b.role()!=="buyer"||!Re(e))return Promise.resolve(null);let t=b.user(),o=L(t);if(!o)return Promise.resolve(null);let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===o)return xe=o,z=n,C(n),Promise.resolve(n);let r=this.activeAffiliate();if(r?.showroom?.slug?.toLowerCase?.()===o){let i={id:r.showroom.id,showroom:r.showroom};return xe=o,z=i,C(i),Promise.resolve(i)}if(xe===o&&z)return C(z),Promise.resolve(z);if(Ae===o&&Ce)return Ce;if(Ft===o)return Promise.resolve(null);xe=o,z=null,Ft=o,Ae=o;let a=I.validateSlug(o).then(i=>{let l=b.user(),d=L(l);if(b.role()!=="buyer"||d!==o||!Re(window.location.pathname)||!i?.is_valid||!i?.seller_user_id||!i?.showroom)return null;let c={id:Number(i.showroom.id??0),slug:i.slug??i.showroom.slug??o,sellerUserId:Number(i.seller_user_id),showroom:i.showroom,isActive:i.showroom.is_active!==!1};return z=c,C(c),c}).catch(()=>null).finally(()=>{Ae===o&&(Ce=null,Ae="")});return Ce=a,a},syncBrandingFromPath(e=""){let t=String(e??""),o=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&o==="/daftar-showroom"){te!==null&&Be(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault(),Zo();return}if(en(),Re(o)&&b.role()==="buyer"){let l=L(b.user()),d=this.activeShowroom(),c=this.activeAffiliate();d&&(!l||d.slug?.toLowerCase?.()===l)?C(d):c?.showroom&&(!l||c.showroom.slug?.toLowerCase?.()===l)?C({id:c.showroom.id,showroom:c.showroom}):this.syncBuyerShowroomBranding(o);return}if(this.isCustomDomainShowroomPath(t))return;let r=/^\/(?:showrooms|s|af|a)\//.test(t),a=t.match(/^\/([^/]+)/),i=!!a&&!jt.test(a[1]);r||i||(te!==null&&Be(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault())},clearInvalidSlug(e){w.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),o=Xe;if(!t||!e.params?.marketingSlug||o?.slug!==t||this.customDomainShowroomSlug())return!1;let n=Dt(window.location.pathname,window.location.search,o.showroomSlug);return n?(window.location.replace(n),await new Promise(r=>setTimeout(r,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let o=String(e.path??""),n=this.customDomainShowroomSlug();if(n&&this.isCustomDomainShowroomPath(o))return n;let r=String(e.params?.slug??"").trim().toLowerCase();if(!r)return"";let a=o.startsWith(`/showrooms/${r}`)||o.startsWith(`/s/${r}`)||o===`/${r}`||o.startsWith(`/${r}/`),i=t.includes("showroom");return a||i?r:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let o=this.activeShowroom();return o?.id?{...e,showroom_id:o.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let o=this.activeShowroom();if(o?.contactWhatsapp)return{phone:o.contactWhatsapp,label:o.showroom?.name?`Showroom ${o.showroom.name}`:"Showroom",showroomSlug:o.slug??o.showroom?.slug??""};let n=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return n?{phone:n,label:"Listing"}:{phone:dt.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),o=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!o&&Number(o.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let r=String(e.showroom_slug??"").trim();return r?`/${encodeURIComponent(r)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Re(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Zo(){K===null&&(K={title:document.title,icons:Object.fromEntries(oe.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Ut&&oe.forEach(e=>Ie(e,Ut))}function en(){K!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(K.title):K.title,oe.forEach(e=>{let t=K.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Ie(e,t)}),K=null)}var tn=[s("shell.app.root","Shell aplikasi","Kerangka utama halaman internal setelah login.","Shared layout",["shell","layout"],["shell.appHeaderBg","shell.sidebarStart","shell.sidebarEnd"]),s("shell.app.header","Header aplikasi","Header global untuk halaman buyer, showroom, admin, dan marketing.","Shared layout",["shell"],["shell.appHeaderBg","brand.appName","brand.logoIcon"]),s("shell.app.sidebar","Sidebar aplikasi","Sidebar navigasi internal yang mengikuti tone shell.","Shared layout",["shell"],["shell.sidebarStart","shell.sidebarEnd","shell.navActiveBg"]),s("shell.public.root","Shell publik","Kontainer utama pengalaman public/landing.","Shared layout",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("shell.public.header","Header publik","Header sticky untuk katalog dan detail mobil public.","Shared layout",["shell"],["shell.publicHeaderBg","brand.appName","brand.logoIcon"]),s("shared.section_header","Section header","Header judul halaman/module yang dipakai lintas level user.","Shared elements",["shell","layout"],["colors.text","colors.textMuted"]),s("shared.card.panel","Card / panel","Surface card atau panel yang dipakai di banyak area studio.","Shared elements",["surface","layout"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("shared.button.primary","Tombol utama","CTA utama yang memakai token button primary.","Shared elements",["surface"],["button.primaryFrom","button.primaryTo"]),s("shared.button.secondary","Tombol sekunder","Aksi sekunder netral yang sering dipakai di toolbar dan panel.","Shared elements",["surface"],["button.secondaryBg","button.secondaryText"]),s("shared.button.ghost","Tombol ghost","Aksi ringan tanpa fill utama.","Shared elements",["surface"],["button.ghostText"]),s("shared.input.control","Input umum","Kontrol input standar untuk form dan pencarian.","Shared elements",["form"],["form.inputBg","form.controlBorder","form.focus"]),s("shared.badge.status","Badge status","Badge status/label kecil lintas halaman.","Shared elements",["layout","colors"],["state.badgeNeutralBg","colors.success","colors.warning","colors.danger","colors.info"]),s("shared.state.empty","Empty state","Keadaan kosong saat data belum tersedia.","Shared states",["layout"],["state.emptyBg","colors.textMuted"]),s("shared.state.error","Error state","Panel error ringan untuk halaman dan operasi studio.","Shared states",["layout","colors"],["state.errorBg","state.errorBorder","colors.danger"]),s("catalog.page","Halaman katalog","Kontainer utama katalog public dan landing katalog.","Public catalog",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("catalog.hero.banner","Banner katalog","Hero/banner utama katalog public.","Public catalog",["shell","surface"],["colors.publicCanvasStart","button.primaryFrom","button.primaryTo"]),s("public.affiliate.banner","Banner marketing","Banner context marketing aktif di public flow.","Public catalog",["surface","colors"],["surface.panelBg","colors.accent"]),s("catalog.search.bar","Bar pencarian katalog","Panel pencarian dan filter utama katalog.","Public catalog",["form","surface"],["form.searchBg","surface.cardBg","surface.cardBorder"]),s("catalog.search.input","Input pencarian katalog","Kolom kata kunci di katalog.","Public catalog",["form"],["form.searchBg","form.focus","colors.textMuted"]),s("catalog.filter.toolbar","Toolbar filter katalog","Baris quick filter, sort, dan lokasi katalog.","Public catalog",["form"],["form.chipBg","form.chipActiveFrom","form.chipActiveTo"]),s("catalog.stats.panel","Ringkasan katalog","Panel ringkasan metrik singkat di katalog.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder"]),s("catalog.card.root","Card mobil katalog","Card mobil pada listing katalog public.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("catalog.card.price","Harga mobil katalog","Blok harga utama di card mobil katalog.","Public catalog",["surface","colors"],["button.primaryFrom","button.primaryTo"]),s("catalog.load_more.button","Tombol muat katalog","CTA untuk memuat data katalog tambahan.","Public catalog",["surface"],["button.secondaryBg","button.secondaryText"]),s("public.car_detail.page","Halaman detail mobil","Kontainer utama detail mobil public.","Public detail",["shell","layout"],["colors.pageBg"]),s("public.car_detail.gallery","Galeri mobil","Galeri gambar utama pada detail mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.title","Judul detail mobil","Blok judul dan identitas mobil.","Public detail",["surface"],["colors.text","colors.textMuted"]),s("public.car_detail.inspection","Ringkasan inspeksi","Panel ringkasan inspeksi mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.price_panel","Panel harga detail","Panel harga di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.primaryTo"]),s("public.car_detail.cta_panel","Panel CTA detail","Panel CTA desktop di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.secondaryBg"]),s("public.car_detail.seller_summary","Ringkasan showroom","Panel informasi showroom di detail mobil.","Public detail",["surface"],["surface.panelBg","surface.cardBorder"]),s("public.car_detail.description","Deskripsi mobil","Panel catatan atau deskripsi listing mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.sticky_cta","Sticky CTA detail mobil","CTA sticky pada mobile untuk lanjutkan minat buyer.","Public detail",["surface"],["button.primaryFrom","button.primaryTo"]),s("buyer.transaction.hero","Hero transaksi buyer","Hero copy pada entry transaksi buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.summary","Ringkasan mobil buyer","Ringkasan mobil yang akan ditransaksikan buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.form","Form transaksi buyer","Form utama create transaction buyer.","Buyer",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("buyer.payment.header","Header status pembayaran","Header halaman payment status buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.summary","Ringkasan payment buyer","Panel status dan nominal pembayaran buyer.","Buyer",["surface","colors"],["surface.cardBg","colors.warning","colors.success","colors.info"]),s("buyer.payment.instructions","Instruksi payment buyer","Panel instruksi pembayaran buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.actions","Aksi payment buyer","Panel aksi refresh/pelunasan buyer.","Buyer",["surface"],["surface.panelBg","button.primaryFrom","button.secondaryBg"]),s("buyer.payment.completion","Panel pelunasan buyer","Panel membuat sesi pelunasan buyer.","Buyer",["surface","form"],["surface.cardBg","form.inputBg","button.primaryFrom"]),s("seller.dashboard.showroom","Panel showroom","Ringkasan showroom pada dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.summary","Ringkasan dashboard showroom","Stat card dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.tasks","Task launcher showroom","Shortcut tugas utama showroom.","Seller",["surface"],["surface.panelBg","button.secondaryBg"]),s("seller.affiliates.summary","Ringkasan marketing showroom","Card jumlah marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.list","Daftar marketing showroom","List marketing showroom beserta CTA landing.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.form","Form marketing showroom","Form create/edit marketing showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.summary","Ringkasan komisi showroom","Summary komisi marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.priority","Panel prioritas komisi","Panel penjelasan prioritas rule komisi.","Seller",["surface"],["surface.panelBg","colors.info"]),s("seller.commissions.overrides","Daftar override komisi","Daftar override komisi per mobil.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.global_form","Form rule global komisi","Form rule komisi global showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.override_form","Form override komisi","Form override komisi per mobil.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("admin.dashboard.summary","Ringkasan dashboard admin","Summary cards untuk monitoring admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.quick_actions","Quick actions admin","Shortcut aksi utama dashboard admin.","Admin",["surface"],["surface.panelBg","button.secondaryBg"]),s("admin.dashboard.transactions","Panel transaksi admin","Panel transaksi terbaru pada dashboard admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.queues","Panel queue admin","Panel queue pending dan approval admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.filters","Filter user admin","Filter bar user management admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.users.list","Daftar user admin","List user management admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.detail","Detail user admin","Detail panel user terpilih.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.transactions.filters","Filter transaksi admin","Filter monitoring transaksi admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.transactions.list","Daftar transaksi admin","List transaksi admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.transactions.detail","Detail transaksi admin","Detail panel transaksi admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.approvals.filters","Filter approval admin","Filter approval queue admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.approvals.list","Daftar approval admin","Daftar approval queue admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.approvals.detail","Detail approval admin","Panel detail approval admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.settlements.summary","Ringkasan settlement admin","Summary settlement marketing di admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.settlements.filters","Filter settlement admin","Filter status settlement admin.","Admin",["surface"],["button.primaryFrom","button.secondaryBg"]),s("admin.settlements.list","Daftar settlement admin","Daftar batch settlement admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.summary","Ringkasan dashboard marketing","Ringkasan utama dashboard marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.quick_actions","Quick actions marketing","Shortcut aksi marketing untuk landing dan laporan.","Marketing",["surface"],["surface.panelBg","button.secondaryBg"]),s("affiliate.dashboard.identity","Identitas marketing","Panel identitas dan landing marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.activity","Aktivitas marketing","Panel ringkas aktivitas marketing di dashboard.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.owner","Owner panel marketing","Panel informasi owner/showroom marketing.","Marketing",["surface"],["surface.panelBg","surface.cardBorder"]),s("affiliate.activity.summary","Ringkasan activity marketing","Summary click/activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.activity.list","Daftar click marketing","Daftar click activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.summary","Ringkasan ledger marketing","Summary ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.list","Daftar ledger marketing","Daftar ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.summary","Ringkasan settlement marketing","Summary payout baseline marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.eligible","Ledger eligible marketing","Daftar ledger yang eligible untuk settlement.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.history","Riwayat settlement marketing","Daftar riwayat settlement marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"])],on=new Map(tn.map(e=>[e.id,e]));function nn(e){let t=on.get(String(e||"").trim());return t?{...t,relatedSections:[...t.relatedSections],tokens:[...t.tokens]}:null}function zt(e,t,o={}){if(!(e instanceof HTMLElement)||!t)return e;let n=nn(t);return e.dataset.ds=t,n?.label&&(e.dataset.dsLabel=o.label??n.label),n?.category&&(e.dataset.dsCategory=o.category??n.category),n?.description&&(e.dataset.dsDescription=o.description??n.description),e}function s(e,t,o,n,r=[],a=[]){return{id:e,label:t,description:o,category:n,relatedSections:r,tokens:a}}var rn=45e3,fe=45e3,ue=null,Ee="",de=null,me=m,qt=fe,Qe=!1,M={setSnapshot(e={}){return h.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:o=m,...n}=t;h.setLoading(!0);try{let r=await Q.snapshot(e,n);return Ee=ne(o.get?.("auth",null)),h.setSnapshot(r)}catch(r){throw h.setError(r),r}},async ensureSnapshot({force:e=!1,ttlMs:t=rn,store:o=m}={}){let n=o?.get?.("auth",null)??m.get("auth",null);if(!$e(n))return h.snapshot();let r=ne(n),a=h.get(),i=Number(a.lastSyncedAt??0),l=!!a.isHydrated&&Ee===r&&i>0&&Date.now()-i<t;return!e&&l?h.snapshot():(ue&&Ee===r||(Ee=r,ue=this.loadSnapshot({},{store:o}).catch(d=>(h.setError(d),h.snapshot())).finally(()=>{ue=null})),ue)},hydrate(e={},t={}){return h.hydrate(e,t)},async loadList(e={},t={}){return h.loadList(e,t)},async markRead(e,t={}){return h.markRead(e,t)},async markAllRead(e={}){return h.markAllRead(e)},pushNotification(e){return h.pushNotification(e)},reset(){h.reset()},snapshot(){return h.snapshot()},working(){return h.working()},subscribe(e){return h.subscribe(e)},startPolling({intervalMs:e=fe,store:t=m,immediate:o=!1}={}){return me=t??m,qt=an(e),Qe=!0,!Pe(me)||pe()?(this.stopPolling({keepEnabled:!0}),!1):(de!==null||(de=window.setInterval(()=>{this.pollSnapshot({store:me})},qt),o&&this.pollSnapshot({store:me})),!0)},stopPolling({keepEnabled:e=!1}={}){de!==null&&(window.clearInterval(de),de=null),e||(Qe=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=me}={}){return!Pe(e)||pe()?Promise.resolve(h.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=m,intervalMs:t=fe}={}){if(typeof document>"u")return()=>{};let o=()=>{if(pe()){this.stopPolling({keepEnabled:!0});return}Qe&&Pe(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",o),()=>document.removeEventListener("visibilitychange",o)},bindAuthReset(e){let t=ne(e?.get("auth",null));return e?.subscribe?.(o=>{let n=ne(o.auth);t!==n&&(t=n,h.reset())})??(()=>{})},bindAuthLifecycle(e=m){let t=ne(e?.get("auth",null));return e?.subscribe?.(o=>{let n=ne(o.auth);t!==n&&(t=n,h.reset(),$e(o.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=m,{intervalMs:t=fe}={}){let o=[];o.push(this.bindAuthLifecycle(e)),o.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),Pe(e)&&!pe()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let n=e?.subscribe?.(r=>{if(!$e(r.auth)){this.stopPolling();return}pe()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return n&&o.push(n),()=>{o.splice(0).forEach(r=>r?.()),this.stopPolling()}}};function ne(e=null){let t=e?.user?.id??e?.user?.user_id??"",o=e?.role??e?.user?.role??"public";return`${t}:${o}`}function $e(e=null){let t=e?.role??e?.user?.role??"public",o=e?.user?.id??e?.user?.user_id??null;return Mt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&o&&t!=="public")}function Pe(e=m){return $e(e?.get?.("auth",null)??m.get("auth",null))}function pe(){return typeof document<"u"&&document.visibilityState==="hidden"}function an(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):fe}var sn={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},ln={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Kt({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",o=sn[t]??"bell",n=ln[t]??"blue",r=document.createElement("span");return r.className=`pb-notification-icon pb-notification-icon--${n}`,r.setAttribute("aria-hidden","true"),r.append(v(o,{className:"pb-notification-icon__svg"})),r}function re(e,t){let o=String(e??"").trim();if(!o)return;let n=o.startsWith("#")?o.slice(1):o,r=n.startsWith("/")?n:`/${n}`;if(typeof t=="function"){t(r);return}ie(r)}function Gt({item:e={},onNavigate:t=null,onClose:o=null}={}){let n=document.createElement("article");n.className="pb-notification-item",n.id=`ntf_item_${un(e.id)}`;let r=document.createElement("button");r.type="button",r.className="pb-notification-item__button",r.addEventListener("click",async()=>{let d=!Vt(e);try{d&&e.id&&await M.markRead(e.id);let c=e.linkUrl??e.link_url??"";c&&(o?.(),re(c,t))}catch(c){W(c.message||"Gagal menandai notifikasi.",{type:"error"})}});let a=document.createElement("span");a.className=Vt(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",a.setAttribute("aria-hidden","true");let i=document.createElement("section");i.className="pb-notification-item__content",i.append(Ze("h3",e.title||"Notifikasi"),Ze("p",e.body||"Aktivitas baru tersedia."));let l=Ze("span",cn(e.createdAt??e.created_at));return l.className="pb-notification-item__time",r.append(a,Kt({item:e}),i,l),n.append(r),n}function Vt(e={}){return!!(e.isRead??e.is_read)}function cn(e){if(!e)return"";let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let o=Math.max(0,Math.floor((Date.now()-t)/1e3));if(o<60)return"Baru saja";let n=Math.floor(o/60);if(n<60)return`${n}m lalu`;let r=Math.floor(n/60);if(r<24)return`${r}j lalu`;let a=Math.floor(r/24);return a<7?`${a}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(t))}function Ze(e,t){let o=document.createElement(e);return o.textContent=t??"",o}function un(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function Jt({id:e="ntf_popover",open:t=!1,snapshot:o={},onClose:n=null,onNavigate:r=null}={}){let a=document.createElement("section");a.id=e,a.className=t?"pb-notification-popover is-open":"pb-notification-popover",a.hidden=!t,a.setAttribute("aria-hidden",t?"false":"true");let i=document.createElement("span");i.className="pb-notification-popover__pointer",i.setAttribute("aria-hidden","true");let l=document.createElement("section");l.className="pb-notification-popover__header";let d=document.createElement("h2");d.className="pb-notification-popover__title",d.textContent="Notifikasi";let c=document.createElement("button");c.type="button",c.className="pb-notification-popover__mark",c.textContent=o.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",c.disabled=!!(o.isMarkingAllRead||!Number(o.unreadCount??0)),c.addEventListener("click",async()=>{try{await M.markAllRead(),W("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(A){W(A.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),l.append(d,c);let p=document.createElement("section");p.className="pb-notification-popover__list";let g=Array.isArray(o.items)?o.items.slice(0,5):[];o.error?p.append(Yt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):g.length?g.forEach(A=>{p.append(Gt({item:A,onNavigate:r,onClose:n}))}):p.append(Yt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let _=document.createElement("button");_.type="button",_.className="pb-notification-popover__footer",_.addEventListener("click",()=>{n?.(),re("/notifications",r)});let S=document.createElement("span");return S.className="pb-notification-popover__footer-label",S.append(et("bell","pb-notification-popover__footer-icon"),tt("span","Lihat semua notifikasi")),_.append(S,et("chevronRight","pb-notification-popover__chevron")),a.append(i,l,p,_),a}function Yt({title:e,body:t,icon:o}){let n=document.createElement("section");return n.className="pb-notification-popover__state",n.append(et(o,"pb-notification-popover__state-icon"),tt("h3",e),tt("p",t)),n}function et(e,t){let o=document.createElement("span");return o.className=t,o.append(v(e,{className:"block h-4 w-4 leading-none"})),o}function tt(e,t){let o=document.createElement(e);return o.textContent=t??"",o}var Xt="pb-notification-components-style",Qt="notification_overlay_root";function Ca({idPrefix:e="ntf",onNavigate:t=null,compact:o=!1,subscribe:n=!0,withBackdrop:r=!1}={}){mn();let a=document.createElement("section");a.className="pb-notification-bell",a.id=`${e}_notification_host`;let i=!1,l=!1,d=null,c=null,p=null,g=null,_=null,S=()=>{i&&(i=!1,Y(),ge(),T())},A=()=>S(),T=()=>{if(l)return;if(Y(),ge(),!m.get("auth",{})?.isAuthenticated){a.hidden=!0,a.classList.remove("is-open"),a.replaceChildren(),i=!1;return}a.hidden=!1,a.classList.toggle("is-open",i);let P=M.snapshot(),O=M.working(),J={...P,isMarkingAllRead:O.isMarkingAllRead},f=Number(J.unreadCount??0),D=`${e}_ntf_popover`,So=`${e}_ntf_backdrop`,y=document.createElement("button");if(y.id=`${e}_ntf_bell_button`,y.type="button",y.className=o?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",y.setAttribute("aria-label",i?"Tutup notifikasi":"Buka notifikasi"),y.setAttribute("aria-haspopup","dialog"),y.setAttribute("aria-expanded",i?"true":"false"),y.setAttribute("aria-controls",D),y.addEventListener("click",()=>{i=!i,T()}),y.append(v("bell",{className:"pb-notification-bell__icon"})),f>0){let $=document.createElement("span");$.id=`${e}_ntf_bell_badge`,$.className=f>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",$.textContent=f>99?"99+":f>9?String(f):"",$.dataset.count=f>99?"99+":String(f),$.setAttribute("aria-label",`${f} notifikasi belum dibaca`),y.append($)}let U=i?Jt({id:D,open:i,snapshot:J,onClose:S,onNavigate:$=>re($,t)}):null;r&&U?(U.classList.add("pb-notification-popover--portal"),a.replaceChildren(y),_o(So,U,y),G({button:y,popover:U})):U?(a.replaceChildren(y,U),G({button:y,popover:U})):a.replaceChildren(y)};return n&&(d=M.subscribe(T)),T(),window.addEventListener("popstate",A),a.dispose=()=>{l=!0,Y(),ge(),d?.(),window.removeEventListener("popstate",A)},a;function G({button:be,popover:P}){if(!i)return;let O=J=>{let f=J.target;f instanceof Node&&(P.contains(f)||be.contains(f)||S())};document.addEventListener("pointerdown",O,!0),c=()=>document.removeEventListener("pointerdown",O,!0)}function Y(){c?.(),c=null}function _o(be,P,O){if(!i||!r||typeof document>"u"){ge();return}let J=dn(),f=document.createElement("button");f.id=be,f.type="button",f.className="pb-notification-popover__backdrop is-open",f.hidden=!1,f.setAttribute("aria-hidden","true"),f.tabIndex=-1,f.addEventListener("click",S),J.append(f,P),g=f,_=P,Zt(O,P);let D=()=>Zt(O,P);window.addEventListener("resize",D,{passive:!0}),window.addEventListener("scroll",D,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",D),window.removeEventListener("scroll",D,{capture:!0})}}function ge(){p?.(),p=null,g?.remove(),g=null,_?.remove(),_=null}}function dn(){let e=document.getElementById(Qt);return e||(e=document.createElement("div"),e.id=Qt,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Zt(e,t){if(!e?.isConnected||!t?.isConnected)return;let o=e.getBoundingClientRect(),n=window.innerWidth||document.documentElement.clientWidth||0,r=window.innerHeight||document.documentElement.clientHeight||0,a=12,i=Math.min(340,n-a*2),l=o.left+o.width/2,d=Math.max(a,o.bottom+10),c=Math.max(a,n-a-i),p=o.right+4-i,g=p<a?c:eo(p,a,c),_=eo(g+i-l-6,14,Math.max(14,i-26)),S=Math.max(220,r-d-a);t.style.setProperty("--pb-notification-popover-top",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(g)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(i)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(S)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(_)}px`)}function eo(e,t,o){return Math.min(Math.max(e,t),o)}function mn(){if(document.getElementById(Xt))return;let e=document.createElement("style");e.id=Xt,e.textContent=`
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
  `,document.head.append(e)}var ot="button, input, select, textarea",V=new Map;function nt(e,t=""){if(!e||!ot.split(", ").includes(e.tagName?.toLowerCase()))return e;let o=String(e.id??"").trim(),n=o?document.getElementById(o):null,r=o?V.get(o):null;if(o&&(!r||r===e||!r.isConnected)&&(!n||n===e))return V.set(o,e),e;let a=hn(t);if(a)return e.id=a,V.set(a,e),e;let i=pn(e),l=i,d=2;for(;V.has(l)&&V.get(l)!==e&&V.get(l)?.isConnected||document.getElementById(l)&&document.getElementById(l)!==e;)l=`${i}-${d}`,d+=1;return e.id=l,V.set(l,e),e}function to(e=document){if(!e)return;let t=[];e.matches?.(ot)&&t.push(e),t.push(...e.querySelectorAll?.(ot)??[]),t.forEach(o=>nt(o))}function Ba(e=document.body){if(!e)return()=>{};to(e);let t=globalThis.MutationObserver;if(!t)return()=>{};let o=new t(n=>{n.forEach(r=>{r.addedNodes.forEach(a=>{a.nodeType===1&&to(a)})})});return o.observe(e,{childList:!0,subtree:!0}),()=>o.disconnect()}function pn(e){let t=e.tagName.toLowerCase(),o=e.getAttribute("name")||e.getAttribute("aria-label")||e.getAttribute("title")||(t==="button"?e.textContent:"")||t;return`pb-${t}-${fn(o)||"control"}`}function fn(e){return String(e??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)}function hn(e){return String(e??"").trim().replace(/[^A-Za-z0-9_:-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)}var gn=/\b(batal|batalkan|tutup|kembali|hapus|archive|arsip|retur|tolak|logout|keluar|cancel|close|reset|kosongkan|stop|hentikan|buang|nonaktifkan)\b/i,bn=/\b(detail|lihat|buka|tampilkan|preview|pratinjau|foto|galeri|inspeksi|salin|copy|unduh|download|cari|filter|urutkan|muat|selengkapnya|kelola|edit|review|riwayat|dashboard|beranda|katalog|sebelumnya|berikutnya|previous)\b/i,wn=/\b(simpan|save|daftar|daftarkan|masuk|login|lanjut|lanjutkan|next|tambah|tambahkan|buat|kirim|submit|approve|setujui|selesai|selesaikan|booking|bayar|terapkan|pilih|unggah|upload|publish|tayangkan|aktifkan|konfirmasi|ya)\b/i,yn=new Set(["ya","tidak","netral","ghost"]);function rt({id:e="",label:t,variant:o="primary",disabled:n=!1,onClick:r=null,designHook:a=null}={}){let i=document.createElement("button");return i.type="button",i.className=mt(F.button.base,F.button[_n(t,o)]??F.button.netral),i.disabled=n,i.textContent=t??"Aksi",nt(i,e),zt(i,a),r&&i.addEventListener("click",r),i}function _n(e,t="primary"){if(yn.has(t))return t;let o=String(e??"");return gn.test(o)?"tidak":bn.test(o)?"netral":wn.test(o)?"ya":t==="danger"?"tidak":t==="primary"?"ya":"netral"}var Le="pb-mobile-frame";var Sn=`:where(html:not(.${Le}))`,vn=`:where(html.${Le})`,kn=Object.freeze(["public.showroom.","public.showroom-legacy-showrooms.","public.showroom-legacy-s.","public.affiliate.","public.affiliate-legacy-af.","public.affiliate-legacy-a."]),xn=Object.freeze(["public.example-catalog","public.car-detail","public.transaction-entry","auth.login.buyer","auth.google-login.buyer"]),at=new Set;function La({name:e=null,path:t="",shell:o="public",role:n="",customDomainShowroom:r=!1}={}){if(o==="app")return n==="buyer"&&Cn(t);let a=String(e??"");return a?a==="public.landing-home"?!!r:xn.includes(a)||kn.some(i=>a.startsWith(i)):!1}function Cn(e){let t=String(e??"");return t==="/profile"||t==="/notifications"||t.startsWith("/buyer")}function it(){return typeof document<"u"&&!!document.documentElement?.classList.contains(Le)}function Na(e){if(typeof document>"u"||!document.documentElement)return;let t=!!e;it()!==t&&(document.documentElement.classList.toggle(Le,t),at.forEach(o=>{try{o(t)}catch(n){console.error("Mobile frame listener failed.",n)}}))}function An(e){return at.add(e),()=>at.delete(e)}function oo(e){return typeof window<"u"&&!!window.matchMedia?.(e)?.matches}function Ma(e){return it()||oo(e)}function Ta(e){return!it()&&oo(e)}function Oa(e,t){let o=typeof window<"u"?window.matchMedia?.(e)??null:null;o?.addEventListener?.("change",t);let n=An(t);return()=>{o?.removeEventListener?.("change",t),n()}}function st(e,t){return`@media ${e} {
${no(t,Sn)}
}`}function Da(e,t){return`@media ${e} {
${t}
}
${no(t,vn)}`}function no(e,t){let o=String(e??"").replace(/\/\*[\s\S]*?\*\//g,""),n="",r=0;for(;r<o.length;){let a=o.indexOf("{",r);if(a===-1){if(o.slice(r).trim())throw new Error(`scopeSelectors: teks tanpa aturan: ${o.slice(r).trim().slice(0,60)}`);n+=o.slice(r);break}let i=o.indexOf("}",a),l=o.indexOf("{",a+1);if(i===-1||l!==-1&&l<i)throw new Error(`scopeSelectors: aturan bersarang atau tidak ditutup: ${o.slice(r,a).trim().slice(0,60)}`);let d=o.slice(r,a);if(d.trim().startsWith("@"))throw new Error(`scopeSelectors: at-rule tidak didukung: ${d.trim().slice(0,60)}`);let c=d.match(/^\s*/)[0];n+=c+Bn(d.trim()).map(p=>`${t} ${p}`).join(", ")+" "+o.slice(a,i+1),r=i+1}return n}function Bn(e){let t=[],o=0,n="";for(let r of e){if((r==="("||r==="[")&&(o+=1),(r===")"||r==="]")&&(o-=1),r===","&&o===0){t.push(n.trim()),n="";continue}n+=r}return n.trim()&&t.push(n.trim()),t.filter(Boolean)}var E=new Map;function ro(e,t){Rn(e,t),En(e,t),Pn(e,t)}function Rn(e,t){let o=e.querySelector('[data-modal-part="header"]');if(!!!(t.title||t.description)){o?.remove();return}let r=o??document.createElement("div");r.dataset.modalPart="header",r.className="flex min-w-0 items-start justify-between gap-4 border-b border-[var(--pb-border)] px-5 py-4 sm:px-6",t.headerId?r.id=t.headerId:r.removeAttribute("id");let a=r.querySelector('[data-modal-part="header-copy"]')??document.createElement("div");a.dataset.modalPart="header-copy",a.className="grid min-w-0 gap-1";let i=a.querySelector("h2")??document.createElement("h2");if(i.className="break-words text-base font-black tracking-normal text-gray-950 sm:text-lg",i.textContent=t.title??"",a.replaceChildren(i),t.description){let p=document.createElement("p");p.className="break-words text-xs leading-6 text-[var(--pb-text-muted)]",p.textContent=t.description,a.append(p)}let l=E.get(t.key)?.headerActions,d=typeof l=="function"?l():l,c=d instanceof Node?d:t.hideClose?null:In(r,t);r.replaceChildren(...[a,c].filter(Boolean)),o||e.prepend(r)}function In(e,t){let o=e.querySelector('[data-modal-part="close"]')??rt({label:"",variant:"secondary",onClick:()=>Ne()});o.dataset.modalPart="close",o.className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] text-[var(--pb-btn-secondary-text)] leading-none shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",o.setAttribute("aria-label",t.closeLabel??"Tutup"),t.closeButtonId?o.id=t.closeButtonId:o.removeAttribute("id");let n=document.createElement("i");return n.className="fa-solid fa-xmark block h-4 w-4 leading-none",n.setAttribute("aria-hidden","true"),o.replaceChildren(n),o}function En(e,t){let o=e.querySelector('[data-modal-part="body"]')??document.createElement("div");o.dataset.modalPart="body",o.className=t.bodyClassName||"modal-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6",t.bodyId?o.id=t.bodyId:o.removeAttribute("id");let r=E.get(t.key)?.content??"";if(r instanceof Node)(o.childNodes.length!==1||o.firstChild!==r)&&o.replaceChildren(r);else{let a=String(r??"");(o.textContent!==a||o.childNodes.length!==1||o.firstChild.nodeType!==Node.TEXT_NODE)&&o.replaceChildren(document.createTextNode(a))}o.parentNode||e.append(o)}function Pn(e,t){let o=e.querySelector('[data-modal-part="footer"]');if(t.footer===null){o?.remove();return}let n=o??document.createElement("div");n.dataset.modalPart="footer",n.className="flex flex-wrap justify-end gap-2 border-t border-[var(--pb-border)] bg-white/70 px-5 py-4 sm:px-6";let a=E.get(t.key)?.footer??null;a instanceof Node?(n.childNodes.length!==1||n.firstChild!==a)&&n.replaceChildren(a):typeof a=="function"?n.replaceChildren(a()):n.replaceChildren(rt({label:t.closeLabel??"Tutup",variant:"secondary",onClick:Ne})),o||e.append(n)}function io(e,t){if(!t){e.hidden=!0,e.className="",e.removeAttribute("style"),delete e.dataset.modalKey,e.onclick=null,e.replaceChildren();return}e.hidden=!1,e.className=[F.modal.root,t.rootClassName??""].filter(Boolean).join(" "),e.onclick=null;let o=e.firstElementChild;if(e.dataset.modalKey===t.key&&o){o.className=ao(t),ro(o,t);return}e.dataset.modalKey=t.key;let n=document.createElement("div");n.className=ao(t),t.panelId&&(n.id=t.panelId),n.addEventListener("click",r=>r.stopPropagation()),ro(n,t),e.replaceChildren(n)}function so(e,t={}){let o=m.get("ui.modal",null);if(t.key&&o?.key===t.key){let r=E.get(o.key),a=t.contentSignature??"";if(t.preserveContentOnSameSignature&&r?.contentSignature===a){E.set(o.key,{...r,footer:t.footerNode??r?.footer??null,headerActions:t.headerActions??r?.headerActions??null,onClose:t.onClose??r?.onClose??null,contentSignature:a});return}E.set(o.key,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:a});let i=document.querySelector("#modal-root");i&&io(i,o);return}let n=t.key??`modal-${Date.now()}-${Math.random().toString(16).slice(2)}`;E.set(n,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:t.contentSignature??""}),Te.openModal({key:n,title:t.title??"",description:t.description??"",size:t.size??"md",footer:t.footer===null?null:t.footer??"default",closeLabel:t.closeLabel??"Tutup",closeButtonId:t.closeButtonId??"",hideClose:!!t.hideClose,panelId:t.panelId??"",bodyId:t.bodyId??"",headerId:t.headerId??"",panelClassName:t.panelClassName??"",rootClassName:t.rootClassName??"",bodyClassName:t.bodyClassName??""})}function ao(e){return[F.modal.panel,e.size==="lg"?"max-w-3xl":"",e.size==="xl"?"max-w-5xl":"",e.panelClassName??""].filter(Boolean).join(" ")}function Ne({notify:e=!0}={}){let t=m.get("ui.modal",null);if(!t)return;let o=E.get(t.key);e&&typeof o?.onClose=="function"&&o.onClose(),Te.closeModal(),E.delete(t.key)}function za(e){let t=typeof e=="string"?document.querySelector(e):e;if(!t)return()=>{};let o=m.subscribe(n=>{let r=n?.ui?.modal??null;io(t,r)});return()=>{o()}}async function lo(e){let[t,o]=e.replace(/^\/+/,"").split("/").map(decodeURIComponent),n=t==="af"?await ke.validateReferralCode(o):await I.validateSlug(t);return n?.is_valid?n.showroom??null:null}var co="",he=null;function $n(){return L(b.user())}function lt({signal:e}={}){let t=$n();return t?(co===t&&he||(co=t,he=I.validateSlug(t,{signal:e}).then(o=>!o?.is_valid||!o?.showroom?null:{slug:t,id:Number(o.showroom.id??0),name:String(o.showroom.name??"").trim(),logoUrl:String(o.showroom.header_logo_url??"").trim(),headerColor:String(o.showroom.header_color??"").trim(),whatsapp:String(o.contact_whatsapp??o.showroom.phone_number??o.seller?.phone_number??"").trim()}).catch(()=>(he=null,null))),he):Promise.resolve(null)}var uo="",Me=null;async function ti(){let e=le(b.user());return e?((uo!==e||!Me)&&(uo=e,Me=lo(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>(Me=null,null))),await Me??lt()):null}async function oi({limit:e=4,signal:t}={}){let o=await lt({signal:t});return o?.id?{cars:(await Tt.list({limit:e,showroom_id:o.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:o}:{cars:[],showroom:o}}async function ni(e,t){if(!t?.id)return;let o=window.location.pathname;await N.restoreLastViewedMarketing(),window.location.pathname===o&&e?.navigate(N.carDetailPathFor(t))}async function mo(){if(await N.restoreLastViewedMarketing(),N.activeAffiliate()||N.activeShowroom())return N.resolveWhatsAppTarget(null);let e=await lt();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:N.resolveWhatsAppTarget(null)}var po={record({customerName:e,customerPhone:t,showroomSlug:o,referralCode:n=""}={}){return u.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:o,...n?{referral_code:n}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let o=await u.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:o.data?.contacts??[],meta:o.meta??{}}}};var ct=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"catalog",label:"Katalog",icon:"carFront",path:"/"},{id:"favorites",label:"Favorit",icon:"heart",path:"/buyer/favorites"},{id:"history",label:"Riwayat",icon:"listCard",path:"/buyer/portfolio"},{id:"message",label:"Pesan",icon:"whatsapp",action:"whatsapp"}];var fo="pb-buyer-capsule-footer-style",bi="byr_favorites_section";function wi({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:o=()=>"/"}={}){return Ln({items:ct,isActive:n=>yo(n,e,o),resolveTarget:n=>go(n,o),onNavigate:t})}function Ln({items:e=[],isActive:t=()=>!1,resolveTarget:o=c=>c.path,onNavigate:n=null,navId:r="byr_mobile_footer_nav",containerId:a="byr_mobile_footer_nav_container",idPrefix:i="byr_nav_mobile",ariaLabel:l="Navigasi buyer mobile",ds:d="buyer.mobile.footer"}={}){ut();let c=document.createElement("nav");c.id=r,c.className="byr-capsule-nav",c.dataset.ds=d,c.setAttribute("aria-label",l);let p=document.createElement("section");return p.id=a,p.className="byr-capsule-nav__bar",e.forEach(g=>{p.append(bo({item:g,active:t(g),getTarget:()=>o(g),onNavigate:n,idPrefix:i}))}),c.append(p),c}function go(e,t){return e.id==="catalog"?t():e.path}function bo({item:e,active:t,getTarget:o,onNavigate:n,idPrefix:r="byr_nav_mobile"}){let a=e.action?document.createElement("button"):document.createElement("a");if(a.id=`${r}_${e.id}`,a.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)a.type="button";else{let d=o();d?a.href=e.id==="catalog"?d:`#${d}`:a.setAttribute("aria-disabled","true")}a.addEventListener("click",d=>{if(d.preventDefault(),e.action==="whatsapp"){Hn();return}let c=o();c&&n?.(c)}),t&&a.setAttribute("aria-current","page");let i=document.createElement("span");i.className="byr-capsule-nav__icon",i.append(v(e.icon));let l=document.createElement("span");return l.className="byr-capsule-nav__label",l.textContent=e.label,a.append(i,l),a.setAttribute("aria-label",e.label),a.title=e.label,a}function yi({activePath:e="",onNavigate:t=null,resolveCatalogTarget:o=()=>"/",className:n=""}={}){ut();let r=document.createElement("nav");return r.className=n,r.setAttribute("aria-label","Navigasi buyer"),ct.forEach(a=>{r.append(bo({item:a,active:yo(a,e,o),getTarget:()=>go(a,o),onNavigate:t,idPrefix:"byr_nav_header"}))}),r}var Nn="byr-whatsapp-form-modal",wo="carlynk.whatsappContact";function Mn(){try{let e=JSON.parse(window.localStorage.getItem(wo)||"null"),t=String(e?.name??"").trim(),o=String(e?.phone??"").trim(),n=o.replace(/[^\d]/g,"");return t&&n.length>=9&&n.length<=15?{name:t,phone:o}:null}catch{return null}}function Tn(e){try{window.localStorage.setItem(wo,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function On(e,t){let o=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!o)return null;let n=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:o,message:n,url:`https://wa.me/${o}?text=${encodeURIComponent(n)}`}}function Dn(e,{mobile:t,popup:o}){t?Wn(e.phone,e.message,e.url):o?(o.opener=null,o.location.href=e.url):window.location.href=e.url}function Un(e,t){let o=String(e?.showroomSlug??"").trim();o&&po.record({customerName:t.name,customerPhone:t.phone,showroomSlug:o,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function Fn(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function Wn(e,t,o){let n=!1,r=()=>{document.hidden&&(n=!0)};document.addEventListener("visibilitychange",r),window.addEventListener("pagehide",r),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",r),window.removeEventListener("pagehide",r),!n&&!document.hidden&&(window.location.href=o)},1600)}function Hn(){if(we()){ye();return}ut();let e=mo().catch(()=>null),t=b.isAuthenticated()?b.user():null,o=Mn(),n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let r=ho({id:"byr_whatsapp_name_input",label:"Nama",value:o?o.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),a=ho({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:o?o.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),i=document.createElement("p");i.id="byr_whatsapp_form_error",i.className="byr-wa-form__error",i.hidden=!0;let l=document.createElement("p");l.id="byr_whatsapp_form_note",l.className="byr-wa-form__note",l.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let d=document.createElement("button");d.id="byr_whatsapp_submit_button",d.type="submit",d.className="byr-wa-form__submit",d.append(v("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(r.wrap,a.wrap,i,l,d),n.addEventListener("submit",async c=>{c.preventDefault();let p=r.input.value.trim(),g=a.input.value.replace(/[^\d]/g,""),_=p?g.length<9||g.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(i.textContent=_,i.hidden=!_,_){(p?a.input:r.input).focus();return}if(d.disabled)return;d.disabled=!0;let S=Fn(),A=S?null:window.open("","_blank"),T=await e,G={name:p,phone:a.input.value.trim()},Y=On(T,G);if(!Y){d.disabled=!1,A?.close(),W("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}Tn(G),Un(T,G),Ne({notify:!1}),Dn(Y,{mobile:S,popup:A})}),so(n,{key:Nn,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{r.input.value?a.input.value?d.focus():a.input.focus():r.input.focus()})}function ho({id:e,label:t,value:o="",placeholder:n="",autocomplete:r="",type:a="text",inputMode:i=""}){let l=document.createElement("label");l.className="byr-wa-form__field",l.htmlFor=e;let d=document.createElement("span");d.className="byr-wa-form__label",d.textContent=t;let c=document.createElement("input");return c.id=e,c.type=a,c.className="byr-wa-form__input",c.value=o,c.placeholder=n,r&&(c.autocomplete=r),i&&(c.inputMode=i),l.append(d,c),{wrap:l,input:c}}function yo(e,t,o=null){let n=String(t??"");return e.id==="home"?n==="/buyer":e.id==="favorites"?n==="/buyer/favorites":e.id==="history"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):e.id==="catalog"?n==="/"||n==="/buyer/cars"||jn(n,o):!1}function jn(e,t){try{let o=typeof t=="function"?t():"";if(!o)return!1;let n=r=>String(r||"/").replace(/\/+$/,"")||"/";return n(new URL(o,window.location.origin).pathname)===n(e)}catch{return!1}}function ut(){if(document.getElementById(fo))return;let e=document.createElement("style");e.id=fo,e.textContent=`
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
  `,document.head.append(e)}function Si(e){let t=new Set;return{bootstrap:e.bootstrap??(()=>{}),mount:e.mount,hydrate:e.hydrate??(()=>{}),bindEvents(o){let n=e.bindEvents?.(o)??[];(Array.isArray(n)?n:[n]).filter(Boolean).forEach(a=>t.add(a))},unmount:e.unmount??(()=>{}),dispose(o){t.forEach(n=>n()),t.clear(),e.dispose?.(o)}}}export{ae as a,zn as b,qn as c,vo as d,X as e,Gn as f,ie as g,Qn as h,wt as i,ve as j,R as k,ee as l,le as m,L as n,hr as o,I as p,vr as q,Lt as r,Cr as s,b as t,Xo as u,Mt as v,$r as w,H as x,Tt as y,ke as z,N as A,zt as B,B as C,M as D,Kt as E,re as F,Ca as G,nt as H,Ba as I,rt as J,lo as K,Sn as L,La as M,Na as N,Ma as O,Ta as P,Oa as Q,st as R,Da as S,so as T,Ne as U,za as V,lt as W,ti as X,oi as Y,ni as Z,po as _,ct as $,bi as aa,wi as ba,Ln as ca,yi as da,Si as ea};
