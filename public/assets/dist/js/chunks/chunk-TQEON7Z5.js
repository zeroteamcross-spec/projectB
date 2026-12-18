import{b as m,c as Le,d as it,e as U,f as st,i as k,j as F,n as be,p as lt,q as we,w as l}from"./chunk-23JEVT3J.js";function re(){let e=typeof window<"u"&&window.__PROJECTB_ROLE_HOSTS__||{},t={};return Object.keys(e).forEach(o=>{let n=Q(e[o]);n&&(t[o]=n)}),t}function Cn(e){let t=re();return t[e]||t.default||null}function An(e=po()){let t=re(),o=Q(e);return Object.keys(t).find(r=>r!=="default"&&t[r]===o)??null}function po(){return typeof window>"u"?"":Q(window.location.hostname||window.location.host)}function Q(e){return String(e||"").toLowerCase().split(":",1)[0]}function fo(e,t){return e[t]||e.default||null}function ut(e){return new Set(Object.values(e))}function In({locationRef:e=window.location,windowRef:t=window}={}){let o=ct({locationRef:e}),n=()=>ct({locationRef:e});return t.addEventListener("popstate",n),{redirected:o,dispose:()=>t.removeEventListener("popstate",n)}}function ct({locationRef:e=window.location}={}){let t=re();if(!t.default)return!1;let o=Q(e.hostname||e.host);if(!ut(t).has(o))return!1;let n=ko(e);if(n==="/admin/tasks")return e.replace(`${e.protocol}//${t.default}/tasks`),!0;let r=yo(t,o);if(n==="/"&&r!==null)return Me(e,o,r),!0;let a=dt(t,o);if(a&&bo({locationRef:e,path:n,host:o,role:a}))return!0;let i=`${e.search??""}${e.hash??""}`,c=Te(`${n}${i}`,{locationRef:e,peta:t,currentHost:o});return c?(e.replace(c),!0):!1}function Te(e,{locationRef:t=window.location,peta:o=re(),currentHost:n=Q(t.hostname||t.host)}={}){if(!o.default||!ut(o).has(n))return null;let r=e.startsWith("/")?e:`/${e}`,a=r.search(/[?#]/),i=a===-1?r:r.slice(0,a),c=a===-1?"":r.slice(a);if(i==="/admin/tasks")return`${t.protocol}//${o.default}/tasks`;let d=dt(o,n);if(d)return go(d,i)||mt(d,i)||wo(i)?null:`${t.protocol}//${o.default}${i}${c}`;let u=_o(i),p=u?fo(o,u):null;return!p||p===n?null:`${t.protocol}//${p}${i}${c}`}function Me(e,t,o){e.replace(`${e.protocol}//${t}${o}`)}function dt(e,t){return Object.keys(e).find(o=>o!=="default"&&e[o]===t)??null}var ho={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function go(e,t){return(ho[e]??[]).some(o=>t===o||t.startsWith(`${o}/`))}function mt(e,t){return t===`/login/${e}`||t===`/google-login/${e}`||e==="seller"&&t==="/google-login/complete"}function bo({locationRef:e,path:t,host:o,role:n}){return t.startsWith("/google-login/")?mt(n,t)?!1:(Me(e,o,`/google-login/${n}`),!0):t.startsWith("/login/")&&t!==`/login/${n}`?(Me(e,o,`/login/${n}`),!0):!1}function wo(e){return e==="/profile"||e.startsWith("/profile/")||e==="/notifications"||e.startsWith("/notifications/")}function yo(e,t){return e.admin&&t===e.admin?"/admin":e.seller&&t===e.seller?"/seller":e.affiliate&&t===e.affiliate?"/login/affiliate":e.buyer&&t===e.buyer?"/buyer":null}function _o(e){return e==="/admin"||e.startsWith("/admin/")||e==="/super-admin"||e.startsWith("/super-admin/")?"admin":e==="/seller"||e.startsWith("/seller/")?"seller":e==="/affiliate"||e.startsWith("/affiliate/")||e==="/login/affiliate"?"affiliate":e==="/buyer"||e.startsWith("/buyer/")?"buyer":e.startsWith("/google-login/")||e.startsWith("/login/")?vo(e):null}function vo(e){let t=e.split("/")[2]||"";return t==="admin"?"admin":t==="seller"?"seller":t==="affiliate"?"affiliate":t==="buyer"?"buyer":null}function ko(e){let o=`/${String(e.pathname||"/").replace(/^\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}function ae(e){let t=So(e);if(!lt(t)){we();return}let o=Te(t);if(o){window.location.replace(o);return}let n=window.location.pathname+window.location.search;t!==n&&(window.history.pushState(null,"",t),window.dispatchEvent(new PopStateEvent("popstate")))}function So(e){let t=String(e??"").replace(/^#/,"");return t.startsWith("/")?t:`/${t}`}function $n(e=document){let t=o=>{if(o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey)return;let n=o.target.closest?.("a[href]");if(!n||n.target&&n.target!=="_self"||n.hasAttribute("download"))return;let r=n.getAttribute("href")||"";if(r.startsWith("#/")){o.preventDefault(),ae(r);return}if(r===""||r==="#"){o.preventDefault();return}let a;try{a=new URL(n.href,window.location.href)}catch{return}a.origin!==window.location.origin||a.pathname===window.location.pathname&&a.search===window.location.search&&a.hash||(o.preventDefault(),ae(a.pathname+a.search))};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)}function xo(e,t=null){if(!Array.isArray(e))return e??"public";let o=t?.get?.("auth.role","")||t?.get?.("auth.user.role","");return e.includes(o)?o:e[0]??"public"}var pt=class{constructor({outlet:t,store:o,preloadManager:n,bus:r,notFound:a=null,guard:i=null,resolveMissing:c=null,resolveArea:d=null}={}){this.routes=[],this.resolveMissing=c,this.resolveArea=d,this.outletResolver=t,this.store=o,this.preloadManager=n,this.bus=r,this.notFound=a,this.guard=i,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(t){return this.routes.push({...t,pattern:t.pattern??this.compile(t.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(t){ae(t)}async handleChange(){let t=this.location(),o=this.match(t.path);if(!o&&typeof this.resolveMissing=="function")try{await this.resolveMissing(t.path)&&(o=this.match(t.path))}catch(g){console.error("Gagal memuat modul rute secara malas.",g)}let n=o?.route??null,r=o?.params??{},a=this.guard?.({route:n,params:r,location:t,router:this,store:this.store,bus:this.bus})??{type:"allow",route:n},i=a.route??n,c=a.params??r;if(a.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...a.meta,toPath:a.path}),this.navigate(a.path);return}let d=i?null:this.resolveArea?.(t.path)??null,u={name:i?.name??null,path:t.path,params:c,query:t.query,route:i,requestedRoute:n,area:d,access:a,store:this.store,router:this,bus:this.bus};await this.ensureRoleSnapshot(i),await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:u.name,path:u.path,params:u.params,query:u.query,route:i?{name:i.name,path:i.path,shell:i.shell??"public",role:i.role??"public",workingStateKey:i.workingStateKey??null}:d?{name:null,path:t.path,shell:d.shell??"app",role:d.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",u);let p=this.jalurTampil!==t.path;if(this.jalurTampil=t.path,this.gulirDitahan=!1,!i){await this.mountPage(this.notFound(u),u),this.pulangkanGulir(p),this.bus?.emit("route:mounted",u);return}i.workingStateKey&&this.store.destroyWorkingState(i.workingStateKey),await this.mountPage(i.page(u),u),this.pulangkanGulir(p),this.bus?.emit("route:mounted",u),this.preloadManager?.hydrateRoute(i,u).then(()=>this.activePage?.__routeName===i.name?this.call(this.activePage,"hydrate",u):null).catch(g=>this.bus?.emit("route:hydrate-error",{error:g,route:i,context:u}))}pulangkanGulir(t){let o=this.gulirDitahan;this.gulirDitahan=!1,!(!t||o)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(t,o){let n=this.outlet(),r=Co(t);r.__workingStateKey=o.route?.workingStateKey??null,r.__routeName=o.route?.name??null,this.activePage=r,await this.call(r,"bootstrap",o);let a=await r.mount(o);n.replaceChildren(a),await this.call(r,"bindEvents",o)}async ensureRoleSnapshot(t){let o=xo(t?.role,this.store);return!this.preloadManager||o==="public"?null:this.preloadManager.boot(o)}async call(t,o,n={}){typeof t?.[o]=="function"&&await t[o](n)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let t=window.location.pathname||"/",o=window.location.search.replace(/^\?/,"");return{path:this.normalize(t),query:Object.fromEntries(new URLSearchParams(o))}}match(t){for(let o of this.routes){let n=t.match(o.pattern);if(n)return{route:o,params:n.groups??{}}}return null}compile(t){let o=this.normalize(t),n=[],r=o.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(a,i)=>(n.push(i),`__PARAM_${n.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(a,i)=>`(?<${n[Number(i)]}>[^/]+)`);return new RegExp(`^${r}$`)}normalize(t){let o=`/${String(t||"/").replace(/^#?\/?/,"")}`;return o==="/"?"/":o.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function Co(e){return e instanceof Node?{mount:()=>e,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:e}function H(e={}){let t=new URLSearchParams;Object.entries(e).forEach(([n,r])=>{r!=null&&r!==""&&t.set(n,r)});let o=t.toString();return o?`?${o}`:""}var X={async snapshot(e={},t={}){let o=await l.get(`/notifications/snapshot${H(e)}`,t);return{unread_count:o.data?.unread_count??0,items:o.data?.items??[]}},async list(e={},t={}){let o=await l.get(`/notifications${H(e)}`,t);return{items:o.data?.items??[],next_cursor:o.data?.next_cursor??null,unread_count:o.data?.unread_count??0}},async markRead(e,t={}){let o=await l.post(`/notifications/${encodeURIComponent(e)}/read`,{},t);return{id:o.data?.id??e,is_read:!!o.data?.is_read,read_at:o.data?.read_at??null,unread_count:o.data?.unread_count??0}},async markAllRead(e={}){let t=await l.post("/notifications/read-all",{},e);return{updated_count:t.data?.updated_count??0,unread_count:t.data?.unread_count??0}}};var Fe="modules.notifications",ft=5,B=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),h={get(){return Ao(),m.get(Fe,Z())},snapshot(){let e=this.get();return{unreadCount:e.unreadCount??0,items:e.items??[],isHydrated:!!e.isHydrated,isLoading:!!e.isLoading,error:e.error??null}},working(){let e=this.get();return{unreadCount:e.unreadCount??0,workingItems:e.workingItems??[],nextCursor:e.nextCursor??null,activeFilter:e.activeFilter??"all",isLoading:!!e.isLoading,isMarkingAllRead:!!e.isMarkingAllRead,markingIds:e.markingIds??{},error:e.error??null}},setSnapshot(e={}){let t=this.get(),o=bt(t),n=yt(_e(e.items).slice(0,ft),t,o);return S({...t,unreadCount:wt(e,t,o),items:n,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(e={},{append:t=!1,filter:o=null}={}){let n=this.get(),r=bt(n),a=_e(e.items),i=t?De(n.workingItems??[],a):a,c=yt(i,n,r);return S({...n,unreadCount:wt(e,n,r),workingItems:c,nextCursor:e.next_cursor??e.nextCursor??null,activeFilter:o??n.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(e={},t={}){let o=He(e.status??this.get().activeFilter??"all"),n=e.cursor??null;this.setLoading(!0);try{let r=await X.list({...e,status:o},t);return this.hydrate(r,{append:!!n,filter:o})}catch(r){throw this.setError(r),r}},setLoading(e){S({...this.get(),isLoading:!!e},"notifications:loading")},setError(e){S({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:Eo(e)},"notifications:error")},applyMarkRead(e,t=ie()){let o=this.get(),n=String(e),r=gt(o.items,n)||gt(o.workingItems,n);S({...o,unreadCount:r?Math.max(0,Number(o.unreadCount??0)-1):Number(o.unreadCount??0),items:ye(o.items,n,t),workingItems:ye(o.workingItems,n,t),markingIds:{...o.markingIds??{},[n]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(e,t={}){let o=this.get(),n=String(e),r={...o.markingIds??{}};delete r[n];let a=t.read_at??t.readAt??ie();return S({...o,unreadCount:Ue(t.unread_count,t.unreadCount,o.unreadCount,0),items:ye(o.items,n,a),workingItems:ye(o.workingItems,n,a),markingIds:r,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(e,t={}){let o=String(e??"");if(!o)return this.get();let n=this.get();if(Io(n,o)?.isRead)return n;this.applyMarkRead(o);try{let a=await X.markRead(o,t);return this.completeMarkRead(o,a)}catch(a){throw this.restore(n,"notifications:mark-read-rollback"),this.setError(a),a}},applyMarkAllRead(e=ie()){let t=this.get();S({...t,unreadCount:0,items:Oe(t.items,e),workingItems:Oe(t.workingItems,e),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(e={}){let t=this.get();return S({...t,unreadCount:Ue(e.unread_count,e.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(e={}){let t=this.get();this.applyMarkAllRead();try{let o=await X.markAllRead(e);return this.completeMarkAllRead(o)}catch(o){throw this.restore(t,"notifications:mark-all-rollback"),this.setError(o),o}},restore(e,t="notifications:rollback"){S(e??Z(),t)},pushNotification(e){let t=_t(e);if(!t.id)return this.get();let o=this.get(),n=ht(o.items,t.id),r=ht(o.workingItems,t.id),a=!n&&!r&&!t.isRead?1:0,i=De([t],o.items??[]).slice(0,ft),c=Ro(t,o.activeFilter)?De([t],o.workingItems??[]):o.workingItems??[];return S({...o,unreadCount:Math.max(0,Number(o.unreadCount??0)+a),items:i,workingItems:c,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){S(Z(),"notifications:reset")},subscribe(e){return m.subscribe((t,o)=>{e(t.modules?.notifications??Z(),o)})}};function Ao(){m.get(Fe,void 0)===void 0&&S(Z(),"notifications:init")}function S(e,t){m.patchState(Fe,Bo(e),t)}function Z(){return{unreadCount:B.unreadCount,items:[],workingItems:[],nextCursor:B.nextCursor,activeFilter:B.activeFilter,isHydrated:B.isHydrated,isLoading:B.isLoading,isMarkingAllRead:B.isMarkingAllRead,markingIds:{},error:B.error,lastSyncedAt:B.lastSyncedAt,lastMutationAt:B.lastMutationAt}}function Bo(e={}){return{...Z(),...e,unreadCount:Math.max(0,Number(e.unreadCount??0)),items:_e(e.items),workingItems:_e(e.workingItems),activeFilter:He(e.activeFilter??"all"),markingIds:{...e.markingIds??{}}}}function _e(e=[]){return(Array.isArray(e)?e:[]).map(_t).filter(t=>t.id!=="")}function _t(e={}){let t=e.id??e.notification_id??"",o=e.data??e.data_json??{};return{id:String(t),type:String(e.type??"system_message"),title:String(e.title??""),body:String(e.body??""),data:Po(o)?o:{},linkUrl:e.linkUrl??e.link_url??null,iconKey:e.iconKey??e.icon_key??null,priority:e.priority??"normal",sourceType:e.sourceType??e.source_type??null,sourceId:e.sourceId??e.source_id??null,actorUserId:e.actorUserId??e.actor_user_id??null,isRead:!!(e.isRead??e.is_read??!1),readAt:e.readAt??e.read_at??null,createdAt:e.createdAt??e.created_at??null,expiresAt:e.expiresAt??e.expires_at??null}}function He(e){return["all","unread","read"].includes(e)?e:"all"}function Ro(e,t="all"){let o=He(t);return o==="unread"?!e.isRead:o==="read"?e.isRead:!0}function De(e=[],t=[]){let o=new Set;return[...e,...t].filter(n=>{let r=String(n.id??"");return!r||o.has(r)?!1:(o.add(r),!0)})}function ht(e=[],t){let o=String(t);return(e??[]).some(n=>String(n.id)===o)}function gt(e=[],t){let o=String(t);return(e??[]).some(n=>String(n.id)===o&&!n.isRead)}function Io(e,t){let o=String(t);return[...e.items??[],...e.workingItems??[]].find(n=>String(n.id)===o)??null}function ye(e=[],t,o){let n=String(t);return(e??[]).map(r=>String(r.id)===n?{...r,isRead:!0,readAt:r.readAt??o}:r)}function Oe(e=[],t){return(e??[]).map(o=>({...o,isRead:!0,readAt:o.readAt??t}))}function bt(e={}){return!!(e.isMarkingAllRead||Object.keys(e.markingIds??{}).length)}function wt(e={},t={},o=!1){let n=Ue(e.unread_count,e.unreadCount,t.unreadCount,0);return o?Math.min(n,Number(t.unreadCount??0)):n}function yt(e=[],t={},o=!1){if(!o)return e;if(t.isMarkingAllRead)return Oe(e,ie());let n=new Map;return[...t.items??[],...t.workingItems??[]].filter(r=>r?.isRead).forEach(r=>n.set(String(r.id),r.readAt??ie())),e.map(r=>{let a=n.get(String(r.id));return a?{...r,isRead:!0,readAt:a}:r})}function Ue(...e){for(let t of e){let o=Number(t);if(Number.isFinite(o))return Math.max(0,o)}return 0}function Po(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Eo(e){return e?.message??String(e||"Notifikasi gagal diproses.")}function ie(){return new Date().toISOString()}var No=["admin","tasks","fitur","features","syarat-ketentuan","kebijakan-privasi","security-report","laporan-keamanan","super-admin","seller","buyer","affiliate","login","google-login","auth","api","cars","transactions","profile","notifications","public","showrooms","af","a","s","daftar-showroom","saas-landing","carlynk-landing","contoh-katalog","produk","health","uploads","assets","tester","app"],vt=globalThis.__PROJECTB_RESERVED_ROUTE_PREFIXES__,$o=Array.isArray(vt)?vt:No,ve=Object.freeze([...new Set($o.map(e=>String(e??"").trim().toLowerCase()).filter(e=>/^[a-z0-9-]+$/.test(e)))]);var kt="projectB:public:last-viewed-context",We=/^[a-z0-9-]+$/,Lo=new RegExp(`^(?:${ve.join("|")})$`),Mo=new Set(["cars","transactions","login"]);function St(e){if(!(!e||typeof window>"u"||be()))try{window.localStorage?.setItem(kt,JSON.stringify({path:e}))}catch{}}function ze(e){let t=String(e??"").trim().toLowerCase();We.test(t)&&St(`/${t}`)}function je(e,t=""){let o=String(e??"").trim().toLowerCase();if(!We.test(o))return;let n=String(t??"").trim().toLowerCase();St(n&&We.test(n)?`/${n}/${o}`:`/af/${o}`)}function W(){if(typeof window>"u")return"";try{let e=window.localStorage?.getItem(kt);if(!e)return"";let t=JSON.parse(e);return String(t?.path??"")}catch{return""}}function xt(){let[,e=""]=qe(W()).split("/").filter(Boolean);return e.toLowerCase()}function qe(e){let t=String(e??""),o=t.match(/^\/(?:showrooms|s)\/([^/]+)/);if(o)return`/${o[1]}`;let n=t.match(/^\/(?:af|a)\/([^/]+)/);if(n)return`/af/${n[1]}`;let r=t.match(/^\/([^/]+)(?:\/([^/]+))?/);return r&&!Lo.test(r[1])?r[2]&&!Mo.has(r[2])?`/${r[1]}/${r[2]}`:`/${r[1]}`:""}function se(e){let t=typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase();return t?`/${t}`:qe(W())||Ct(e)}function N(e){let t=se(e),[o=""]=(t.startsWith("/af/")?Ct(e):t).replace(/^\/+/,"").split("/");return o.toLowerCase()}function Ct(e){let t=String(e?.home_showroom_slug??"").trim().toLowerCase();return t?`/${t}`:""}var To="projectB:buyer:showroom-url";function Do(e){let t=String(e??"").trim();return t?`/${encodeURIComponent(t)}`:""}function At(e){let t=e?.role==="buyer"?Do(e.home_showroom_slug):"";if(typeof window<"u")try{window.localStorage?.removeItem(To)}catch{}return t}function Jn(){let e=m.get("auth.user",null);return e?.role!=="buyer"?"":(typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim())?"/":se(e)||"/public"}var R={async validateSlug(e,t={}){return(await l.get(`/showrooms/slugs/${encodeURIComponent(e)}/validate`,t)).data?.showroom??null},async mine(e={}){return(await l.get("/showrooms/me",e)).data?.showroom??null},async updateMine(e={},t={}){return(await l.patch("/showrooms/me",e,t)).data?.showroom??null},async uploadBrandingIcon(e,t={}){let o=new FormData;return o.append("icon",e),(await l.post("/showrooms/me/branding-icon",o,t)).data?.asset??null},async uploadBrandingLogo(e,t={}){let o=new FormData;return o.append("icon",e),(await l.post("/showrooms/me/branding-logo",o,t)).data?.asset??null},async submitSubscriptionProof(e,t="",o={}){let n=new FormData;return n.append("proof",e),t&&n.append("note",t),(await l.post("/showrooms/me/subscription/proof",n,o)).data?.showroom??null},async deactivate(e,t,o={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/deactivate`,{reason:t},o)).data?.showroom??null},async activate(e,t={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/activate`,{},t)).data?.showroom??null},async confirmSubscriptionPayment(e,t={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/subscription/confirm`,{},t)).data?.showroom??null},async rejectSubscriptionPayment(e,t,o={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/subscription/reject`,{reason:t},o)).data?.showroom??null},async requestCustomDomain(e,t,o={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,{domain:t},o)).data?.showroom??null},async checkCustomDomainAvailability(e,t,o={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/availability`,{domain:t},o)).data?.availability??null},async checkCustomDomainDns(e,t={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain/check`,{},t)).data?.showroom??null},async removeCustomDomain(e,t={}){return(await l.delete(`/showrooms/${encodeURIComponent(e)}/mine/custom-domain`,t)).data?.showroom??null},async activateCustomDomain(e,t={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/custom-domain/activate`,{},t)).data?.showroom??null},async dueSubscriptions(e={}){return(await l.get("/showrooms/subscriptions/due",e)).data?.showrooms??[]},async planUsage(e={}){return(await l.get("/showrooms/plan-usage",e)).data?.plans??[]},async sendSubscriptionManualInstructions(e={}){return!!(await l.post("/showrooms/me/subscription/manual/instructions",{},e)).data?.queued},async sendSubscriptionManualInstructionsFor(e,t={}){return!!(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/manual/instructions`,{},t)).data?.queued},async createSubscriptionMidtransCharge(e,t={}){return(await l.post("/showrooms/me/subscription/midtrans/charge",{bank:e},t)).data?.showroom??null},async subscriptionHistory(e={}){return(await l.get("/showrooms/me/subscription/history",e)).data?.history??[]},async subscriptionHistoryFor(e,t={}){return(await l.get(`/showrooms/${encodeURIComponent(e)}/subscription/history`,t)).data?.history??[]},async mineList(e={}){return(await l.get("/showrooms/mine",e)).data?.showrooms??[]},async createBranch(e={},t={}){return(await l.post("/showrooms",e,t)).data?.showroom??null},async mineById(e,t={}){return(await l.get(`/showrooms/${encodeURIComponent(e)}/mine`,t)).data?.showroom??null},async updateBranch(e,t={},o={}){return(await l.patch(`/showrooms/${encodeURIComponent(e)}/mine`,t,o)).data?.showroom??null},async uploadBrandingIconFor(e,t,o={}){let n=new FormData;return n.append("icon",t),(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-icon`,n,o)).data?.asset??null},async uploadBrandingLogoFor(e,t,o={}){let n=new FormData;return n.append("icon",t),(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/branding-logo`,n,o)).data?.asset??null},async submitSubscriptionProofFor(e,t,o="",n={}){let r=new FormData;return r.append("proof",t),o&&r.append("note",o),(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/proof`,r,n)).data?.showroom??null},async createSubscriptionMidtransChargeFor(e,t,o={}){return(await l.post(`/showrooms/${encodeURIComponent(e)}/mine/subscription/midtrans/charge`,{bank:t},o)).data?.showroom??null},async subscriptionHistoryForOwned(e,t={}){return(await l.get(`/showrooms/${encodeURIComponent(e)}/mine/subscription/history`,t)).data?.history??[]},async addons(e={}){return(await l.get("/showrooms/me/addons",e)).data?.addons??null},async purchaseAddonWithProof(e,t,o="",n={}){let r=new FormData;return r.append("addon_option_id",e),r.append("proof",t),o&&r.append("note",o),(await l.post("/showrooms/me/addons/payments/proof",r,n)).data?.addons??null},async sendAddonManualInstructions(e,t={}){return!!(await l.post("/showrooms/me/addons/payments/manual/instructions",{addon_option_id:e},t)).data?.queued},async purchaseAddonWithMidtrans(e,t,o={}){return(await l.post("/showrooms/me/addons/payments/midtrans/charge",{addon_option_id:e,bank:t},o)).data?.addons??null},async setAddonRenewal(e,t={},o={}){return(await l.patch(`/showrooms/me/addons/${encodeURIComponent(e)}/renewal`,t,o)).data?.addons??null},async pendingAddonPayments(e={}){return(await l.get("/showrooms/addon-payments/pending",e)).data?.payments??[]},async confirmAddonPayment(e,t={}){return(await l.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/confirm`,{},t)).data?.payment??null},async rejectAddonPayment(e,t,o={}){return(await l.post(`/showrooms/addon-payments/${encodeURIComponent(e)}/reject`,{reason:t},o)).data?.payment??null}};var Ge="projectB:buyer:showroom-icon-url",Ke="projectB:buyer:showroom-icon-slug";async function z(e){let t=N(e);if(e?.role!=="buyer"||!t)return Bt(),"";try{if(window.localStorage?.getItem(Ke)===t)return Ve()}catch{}try{let o=await R.validateSlug(t),n=String(o?.showroom?.icon_url??"").trim();return n?(window.localStorage?.setItem(Ge,n),window.localStorage?.setItem(Ke,t),n):(Bt(),"")}catch{return Ve()}}function Bt(){try{window.localStorage?.removeItem(Ge),window.localStorage?.removeItem(Ke)}catch{}}function Ve(){if(typeof window>"u")return"";try{return String(window.localStorage?.getItem(Ge)??"").trim()}catch{return""}}function nr({size:e="h-11 w-11",wrapperClassName:t="",icon:o="car",iconSize:n="h-5 w-5"}={}){let r=document.createElement("span");r.className=["inline-flex shrink-0 items-center justify-center overflow-hidden leading-none",e,t].filter(Boolean).join(" ");let a=Ve();if(a){let i=document.createElement("img");return i.src=Oo(a),i.alt="Logo showroom",i.loading="lazy",i.className="block h-full w-full object-cover",i.addEventListener("error",()=>{r.replaceChildren(k(o,{className:`block ${n} leading-none`}))},{once:!0}),r.append(i),r}return r.append(k(o,{className:`block ${n} leading-none`})),r}function Oo(e){let t=String(e??"").trim();return!t||t.startsWith("http://")||t.startsWith("https://")||t.startsWith("data:")||t.startsWith("/")?t:`/${t.replace(/^\/+/,"")}`}var b={setContext(e={}){let{user:t=null,actor:o=null,impersonation:n=null}=e??{};m.patchState("auth",{user:t,actor:o,impersonation:n,isAuthenticated:!!t,role:t?.role??"public"},"auth:set-context"),m.patchState("app.activeRole",t?.role??"public","auth:set-role"),At(t),z(t)},setUser(e){this.setContext({user:e,actor:null,impersonation:null})},patchUser(e={}){let t=this.user();if(!e||typeof e!="object"||Array.isArray(e))return t;if(!t)return Object.keys(e).length?(this.setContext({user:e,actor:this.actor(),impersonation:this.impersonation()}),e):t;let o={...t,...e};return this.setContext({user:o,actor:this.actor(),impersonation:this.impersonation()}),o},user(){return m.get("auth.user",null)},actor(){return m.get("auth.actor",null)},impersonation(){return m.get("auth.impersonation",null)},role(){return m.get("auth.role","public")},isAuthenticated(){return m.get("auth.isAuthenticated",!1)}};function Uo(e){return e?typeof e.registration_complete=="boolean"?e.registration_complete:!!e.is_approved:!1}function Rt({isAuthenticated:e=!1,role:t="public",user:o=null}={}){return!!e&&t==="seller"&&!Uo(o)}var It={async list(e={},t={}){let o=await l.get(`/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async detail(e,t={}){return(await l.get(`/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerDetail(e,t={}){return(await l.get(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerList(e={},t={}){let o=await l.get(`/seller/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async sellerStats(e={}){return(await l.get("/seller/cars/stats",e)).data?.stats??null},async adminList(e={},t={}){let o=await l.get(`/admin/cars${H(e)}`,t);return{cars:o.data?.cars??[],meta:o.meta??{}}},async adminDetail(e,t={}){return(await l.get(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async sellerCreate(e={},t={}){return(await l.post("/seller/cars",e,t)).data?.car??null},async sellerUpdate(e,t={},o={}){return(await l.patch(`/seller/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async sellerArchive(e,t={}){return(await l.delete(`/seller/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminCreate(e={},t={}){return(await l.post("/admin/cars",e,t)).data?.car??null},async adminUpdate(e,t={},o={}){return(await l.patch(`/admin/cars/${encodeURIComponent(e)}`,t,o)).data?.car??null},async adminArchive(e,t={}){return(await l.delete(`/admin/cars/${encodeURIComponent(e)}`,t)).data?.car??null},async adminMarkSoldExternal(e,t,o={}){return(await l.post(`/admin/cars/${encodeURIComponent(e)}/mark-sold-external`,{note:t},o)).data?.car??null}};var ke={async validateReferralCode(e,{showroomSlug:t="",...o}={}){let n=t?`?showroom_slug=${encodeURIComponent(t)}`:"";return(await l.get(`/affiliate/referral-codes/${encodeURIComponent(e)}/validate${n}`,o)).data?.referral_code??null},async sellerList(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let n=o.toString()?`?${o.toString()}`:"",r=await l.get(`/seller/affiliates${n}`,t);return{affiliates:r.data?.affiliates??[],meta:r.meta??{}}},async sellerDetail(e,t={}){return(await l.get(`/seller/affiliates/${encodeURIComponent(e)}`,t)).data?.affiliate??null},async sellerCreate(e={},t={}){return(await l.post("/seller/affiliates",e,t)).data?.affiliate??null},async sellerUpdate(e,t={},o={}){return(await l.patch(`/seller/affiliates/${encodeURIComponent(e)}`,t,o)).data?.affiliate??null},async sellerCheckSlugAvailability(e,{ignoreAffiliateId:t=null,...o}={}){let n=t?`?ignore_affiliate_id=${encodeURIComponent(t)}`:"";return(await l.get(`/seller/affiliate-slugs/${encodeURIComponent(e)}/availability${n}`,o)).data?.availability??null},async sellerCommissionRules(e={},t={}){let o=new URLSearchParams;Object.entries(e??{}).forEach(([a,i])=>{i!==""&&i!==null&&i!==void 0&&o.set(a,String(i))});let n=o.toString()?`?${o.toString()}`:"",r=await l.get(`/seller/affiliate-commission-rules${n}`,t);return{global_rule:r.data?.global_rule??null,overrides:r.data?.overrides??[],meta:r.meta??{}}},async sellerUpsertGlobalCommissionRule(e={},t={}){return(await l.patch("/seller/affiliate-commission-rules/global",e,t)).data?.rule??null},async sellerCreateCommissionOverride(e={},t={}){return(await l.post("/seller/affiliate-commission-rules/overrides",e,t)).data?.rule??null},async sellerUpdateCommissionOverride(e,t={},o={}){return(await l.patch(`/seller/affiliate-commission-rules/overrides/${encodeURIComponent(e)}`,t,o)).data?.rule??null},async recordClick(e={},t={}){return(await l.post("/affiliate/clicks",e,t)).data?.click??null}};var x="modules.public.context",Pt={mode:"default",affiliate:null,showroom:null,invalidSlug:"",hydratedAt:0},w={get(){return m.get(x,{...Pt})},current(){return this.get()},activeAffiliate(){return m.get(`${x}.affiliate`,null)},activeShowroom(){return m.get(`${x}.showroom`,null)},isAffiliateActive(){return m.get(`${x}.mode`,"default")==="affiliate"&&!!this.activeAffiliate()},isShowroomActive(){return m.get(`${x}.mode`,"default")==="showroom"&&!!this.activeShowroom()},invalidSlug(){return m.get(`${x}.invalidSlug`,"")},setAffiliate(e){m.patchState(x,{mode:"affiliate",affiliate:e,showroom:null,invalidSlug:"",hydratedAt:Date.now()},"public-context:affiliate")},setShowroom(e){m.patchState(x,{mode:"showroom",affiliate:null,showroom:e,invalidSlug:"",hydratedAt:Date.now()},"public-context:showroom")},setDefault(){m.patchState(x,{...Pt,hydratedAt:Date.now()},"public-context:default")},setInvalidSlug(e){m.patchState(x,{mode:"default",affiliate:null,showroom:null,invalidSlug:String(e??""),hydratedAt:Date.now()},"public-context:invalid")}};function Et(e,t="",o=""){let r=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean);if(r.length<2||["af","a"].includes(r[0].toLowerCase()))return"";let[a,,...i]=r,c=String(o??"").trim()?encodeURIComponent(String(o).trim()):a,d=String(t??""),u=d&&!d.startsWith("?")?`?${d}`:d;return`/${[c,...i].join("/")}${u}`}var te=["icon","shortcut icon","apple-touch-icon"],Nt=String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__??""),Tt=new RegExp(`^(?:${ve.join("|")})$`),q=null,ee=null,K=null,Se="",j=null,xe=null,Ce="",$t="",le=null,Lt="",Ye=null;function Fo(e){let t=typeof window<"u"?window.location.pathname:"";return Mt(t,e)||Mt(W(),e)}function Mt(e,t){let[o="",n=""]=String(e??"").split(/[?#]/,1)[0].split("/").filter(Boolean).map(r=>{try{return decodeURIComponent(r).toLowerCase()}catch{return r.toLowerCase()}});return!o||n!==t||o==="af"||o==="a"||Tt.test(o)?"":o}function C(e){let t=String(e?.showroom?.icon_url??"").trim(),o=String(e?.showroom?.tab_title??"").trim()||String(e?.showroom?.name??e?.name??"").trim();!t&&!o||(q===null&&(q={title:document.title,icons:Object.fromEntries(te.map(n=>[n,document.head.querySelector(`link[rel="${n}"]`)?.getAttribute("href")??null]))}),ee=e?.id??null,o&&(document.title=o),t&&te.forEach(n=>Re(n,t)))}function Ae(){q!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(q.title):q.title,te.forEach(e=>{let t=q.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Re(e,t)}),q=null,ee=null)}function Re(e,t){let o=`link[rel="${e.replace(/"/g,'\\"')}"]`,n=document.head.querySelectorAll(o),r=n[0];r?n.forEach((a,i)=>i>0&&a.remove()):(r=document.createElement("link"),r.rel=e,document.head.append(r)),r.href=t}var $={restore(){return w.setDefault(),null},current(){return w.current()},activeAffiliate(){return w.activeAffiliate()},activeShowroom(){return w.activeShowroom()},isAffiliateActive(){return w.isAffiliateActive()},invalidSlug(){return w.invalidSlug()},customDomainShowroomSlug(){return typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase()},isCustomDomainShowroomPath(e=typeof window<"u"?window.location.pathname:"/"){if(!this.customDomainShowroomSlug())return!1;let t=String(e??"/").split("?",1)[0].replace(/\/+$/,"")||"/";return t==="/"||/^\/cars\/[^/]+$/.test(t)||t==="/transactions/new"},inactiveShowroomContext(){let e=this.activeAffiliate();if(e)return e.isActive===!1?{isInactive:!0,showroomName:e.showroom?.name??""}:{isInactive:!1};let t=this.activeShowroom();return t?t.isActive===!1?{isInactive:!0,showroomName:t.showroom?.name??""}:{isInactive:!1}:{isInactive:!1}},async activateAffiliateBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let n=String(t.showroomSlug??Fo(o)).trim().toLowerCase(),r=this.activeAffiliate(),a=String(r?.showroom?.slug??"").toLowerCase();if(r?.slug?.toLowerCase?.()===o&&r.sellerUserId&&(!n||!a||a===n))return r.showroom&&C({id:r.showroom.id,showroom:r.showroom}),je(r.slug,r.showroom?.slug??""),z(b.user()),r;let i=await ke.validateReferralCode(o,{...t,showroomSlug:n});if(t.isStale?.())return null;if(!i?.is_valid||!i?.affiliate_id||!i?.seller_user_id)return Ye=i?.affiliate_id?{slug:o,showroomSlug:String(i?.showroom?.slug??"").trim()}:null,this.clearInvalidSlug(o),null;Ye=null;let c={id:Number(i.affiliate_id),slug:i.referral_code??o,sellerUserId:Number(i.seller_user_id),contactWhatsapp:i.contact_whatsapp??i?.affiliate?.phone_number??i?.showroom?.phone_number??i?.seller?.phone_number??"",profile:i.affiliate??null,seller:i.seller??null,showroom:i.showroom??null,isActive:i.showroom?.is_active!==!1};return w.setAffiliate(c),c.showroom?C({id:c.showroom.id,showroom:c.showroom}):ee!==null&&Ae(),je(c.slug,c.showroom?.slug??""),z(b.user()),c},restoreLastViewedMarketing(){if(this.activeAffiliate()||this.activeShowroom())return Promise.resolve(this.activeAffiliate());if(le)return le;let e=xt(),t=W(),o=()=>b.role()==="buyer"&&Be(window.location.pathname);if(!e||t===Lt||!o())return Promise.resolve(null);let n=()=>!!(this.activeAffiliate()||this.activeShowroom())||W()!==t||!o();return le=this.activateAffiliateBySlug(e,{isStale:n}).then(r=>(!r&&!n()&&(Lt=t),r)).catch(()=>null).finally(()=>{le=null}),le},async activateShowroomBySlug(e,t={}){let o=String(e??"").trim().toLowerCase();if(!o)return this.clear(),null;let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===o&&n.sellerUserId)return C(n),ze(n.slug),z(b.user()),n;let r=await R.validateSlug(o,t);if(!r?.is_valid||!r?.seller_user_id)return this.clearInvalidSlug(o),null;let a={id:Number(r.showroom?.id??0),slug:r.slug??r.showroom?.slug??o,sellerUserId:Number(r.seller_user_id),contactWhatsapp:r.contact_whatsapp??r?.showroom?.phone_number??r?.seller?.phone_number??"",seller:r.seller??null,showroom:r.showroom??null,isActive:r.showroom?.is_active!==!1};return w.setShowroom(a),C(a),ze(a.slug),z(b.user()),a},clear(){ee!==null&&Ae(),w.setDefault()},syncBuyerShowroomBranding(e=typeof window<"u"?window.location.pathname:"/"){if(b.role()!=="buyer"||!Be(e))return Promise.resolve(null);let t=b.user(),o=N(t);if(!o)return Promise.resolve(null);let n=this.activeShowroom();if(n?.slug?.toLowerCase?.()===o)return Se=o,j=n,C(n),Promise.resolve(n);let r=this.activeAffiliate();if(r?.showroom?.slug?.toLowerCase?.()===o){let i={id:r.showroom.id,showroom:r.showroom};return Se=o,j=i,C(i),Promise.resolve(i)}if(Se===o&&j)return C(j),Promise.resolve(j);if(Ce===o&&xe)return xe;if($t===o)return Promise.resolve(null);Se=o,j=null,$t=o,Ce=o;let a=R.validateSlug(o).then(i=>{let c=b.user(),d=N(c);if(b.role()!=="buyer"||d!==o||!Be(window.location.pathname)||!i?.is_valid||!i?.seller_user_id||!i?.showroom)return null;let u={id:Number(i.showroom.id??0),slug:i.slug??i.showroom.slug??o,sellerUserId:Number(i.seller_user_id),showroom:i.showroom,isActive:i.showroom.is_active!==!1};return j=u,C(u),u}).catch(()=>null).finally(()=>{Ce===o&&(xe=null,Ce="")});return xe=a,a},syncBrandingFromPath(e=""){let t=String(e??""),o=t.split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";if(["carlynk.id","www.carlynk.id"].includes(String(window.location.hostname??"").toLowerCase())&&o==="/daftar-showroom"){ee!==null&&Ae(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault(),Ho();return}if(Wo(),Be(o)&&b.role()==="buyer"){let c=N(b.user()),d=this.activeShowroom(),u=this.activeAffiliate();d&&(!c||d.slug?.toLowerCase?.()===c)?C(d):u?.showroom&&(!c||u.showroom.slug?.toLowerCase?.()===c)?C({id:u.showroom.id,showroom:u.showroom}):this.syncBuyerShowroomBranding(o);return}if(this.isCustomDomainShowroomPath(t))return;let r=/^\/(?:showrooms|s|af|a)\//.test(t),a=t.match(/^\/([^/]+)/),i=!!a&&!Tt.test(a[1]);r||i||(ee!==null&&Ae(),(w.activeShowroom()||w.activeAffiliate())&&w.setDefault())},clearInvalidSlug(e){w.setInvalidSlug(e)},async redirectInactiveMarketingLink(e={}){let t=this.routeAffiliateSlug(e),o=Ye;if(!t||!e.params?.marketingSlug||o?.slug!==t||this.customDomainShowroomSlug())return!1;let n=Et(window.location.pathname,window.location.search,o.showroomSlug);return n?(window.location.replace(n),await new Promise(r=>setTimeout(r,4e3)),!0):!1},syncRouteContext(e={}){this.routeAffiliateSlug(e)||this.routeShowroomSlug(e)||this.clear()},routeAffiliateSlug(e={}){return String(e.name??e.route?.name??"").includes("affiliate")?String(e.params?.marketingSlug??e.params?.slug??"").trim().toLowerCase():""},routeShowroomSlug(e={}){let t=String(e.name??e.route?.name??"");if(t.includes("affiliate"))return"";let o=String(e.path??""),n=this.customDomainShowroomSlug();if(n&&this.isCustomDomainShowroomPath(o))return n;let r=String(e.params?.slug??"").trim().toLowerCase();if(!r)return"";let a=o.startsWith(`/showrooms/${r}`)||o.startsWith(`/s/${r}`)||o===`/${r}`||o.startsWith(`/${r}/`),i=t.includes("showroom");return a||i?r:""},applyCatalogFilters(e={}){let t=this.activeAffiliate();if(!t?.sellerUserId){let o=this.activeShowroom();return o?.id?{...e,showroom_id:o.id}:{...e}}return{...e,seller_user_id:t.sellerUserId}},resolveWhatsAppTarget(e=null){let t=this.activeAffiliate();if(t?.contactWhatsapp)return{phone:t.contactWhatsapp,label:t.profile?.name?`Affiliate ${t.profile.name}`:"Marketing",showroomSlug:t.showroom?.slug??"",referralCode:t.slug??""};let o=this.activeShowroom();if(o?.contactWhatsapp)return{phone:o.contactWhatsapp,label:o.showroom?.name?`Showroom ${o.showroom.name}`:"Showroom",showroomSlug:o.slug??o.showroom?.slug??""};let n=e?.whatsapp_number??e?.seller_whatsapp??e?.showroom_whatsapp??"";return n?{phone:n,label:"Listing"}:{phone:it.contact?.whatsapp??"",label:"Default"}},catalogPath(){if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return"/";let e=this.activeAffiliate();if(e?.slug)return e.showroom?.slug?`/${encodeURIComponent(e.showroom.slug)}/${encodeURIComponent(e.slug)}`:`/af/${encodeURIComponent(e.slug)}`;let t=this.activeShowroom();return t?.slug?`/${encodeURIComponent(t.slug)}`:"/public"},carDetailPath(e){let t=this.activeAffiliate();if(t?.slug)return t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`:`/af/${encodeURIComponent(t.slug)}/cars/${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/cars/${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/cars/${encodeURIComponent(e)}`:`/cars/${encodeURIComponent(e)}`},carDetailPathFor(e={}){let t=this.activeAffiliate(),o=this.activeShowroom();if(t?Number(t.sellerUserId)===Number(e.seller_user_id):!!o&&Number(o.id)===Number(e.showroom_id))return this.carDetailPath(e.id);let r=String(e.showroom_slug??"").trim();return r?`/${encodeURIComponent(r)}/cars/${encodeURIComponent(e.id)}`:`/cars/${encodeURIComponent(e.id)}`},transactionEntryPath(e){let t=this.activeAffiliate();if(t?.slug)return`${t.showroom?.slug?`/${encodeURIComponent(t.showroom.slug)}/${encodeURIComponent(t.slug)}`:`/af/${encodeURIComponent(t.slug)}`}/transactions/new?car_id=${encodeURIComponent(e)}`;if(this.customDomainShowroomSlug()&&this.isCustomDomainShowroomPath())return`/transactions/new?car_id=${encodeURIComponent(e)}`;let o=this.activeShowroom();return o?.slug?`/${encodeURIComponent(o.slug)}/transactions/new?car_id=${encodeURIComponent(e)}`:`/transactions/new?car_id=${encodeURIComponent(e)}`}};function Be(e=""){let t=String(e??"/").split(/[?#]/,1)[0].replace(/\/+$/,"")||"/";return/^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(t)}function Ho(){K===null&&(K={title:document.title,icons:Object.fromEntries(te.map(e=>[e,document.head.querySelector(`link[rel="${e}"]`)?.getAttribute("href")??null]))}),document.title="carlynk.id",Nt&&te.forEach(e=>Re(e,Nt))}function Wo(){K!==null&&(document.title=typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__=="function"?globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(K.title):K.title,te.forEach(e=>{let t=K.icons[e];t===null?document.head.querySelectorAll(`link[rel="${e.replace(/"/g,'\\"')}"]`).forEach(o=>o.remove()):Re(e,t)}),K=null)}var zo=[s("shell.app.root","Shell aplikasi","Kerangka utama halaman internal setelah login.","Shared layout",["shell","layout"],["shell.appHeaderBg","shell.sidebarStart","shell.sidebarEnd"]),s("shell.app.header","Header aplikasi","Header global untuk halaman buyer, showroom, admin, dan marketing.","Shared layout",["shell"],["shell.appHeaderBg","brand.appName","brand.logoIcon"]),s("shell.app.sidebar","Sidebar aplikasi","Sidebar navigasi internal yang mengikuti tone shell.","Shared layout",["shell"],["shell.sidebarStart","shell.sidebarEnd","shell.navActiveBg"]),s("shell.public.root","Shell publik","Kontainer utama pengalaman public/landing.","Shared layout",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("shell.public.header","Header publik","Header sticky untuk katalog dan detail mobil public.","Shared layout",["shell"],["shell.publicHeaderBg","brand.appName","brand.logoIcon"]),s("shared.section_header","Section header","Header judul halaman/module yang dipakai lintas level user.","Shared elements",["shell","layout"],["colors.text","colors.textMuted"]),s("shared.card.panel","Card / panel","Surface card atau panel yang dipakai di banyak area studio.","Shared elements",["surface","layout"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("shared.button.primary","Tombol utama","CTA utama yang memakai token button primary.","Shared elements",["surface"],["button.primaryFrom","button.primaryTo"]),s("shared.button.secondary","Tombol sekunder","Aksi sekunder netral yang sering dipakai di toolbar dan panel.","Shared elements",["surface"],["button.secondaryBg","button.secondaryText"]),s("shared.button.ghost","Tombol ghost","Aksi ringan tanpa fill utama.","Shared elements",["surface"],["button.ghostText"]),s("shared.input.control","Input umum","Kontrol input standar untuk form dan pencarian.","Shared elements",["form"],["form.inputBg","form.controlBorder","form.focus"]),s("shared.badge.status","Badge status","Badge status/label kecil lintas halaman.","Shared elements",["layout","colors"],["state.badgeNeutralBg","colors.success","colors.warning","colors.danger","colors.info"]),s("shared.state.empty","Empty state","Keadaan kosong saat data belum tersedia.","Shared states",["layout"],["state.emptyBg","colors.textMuted"]),s("shared.state.error","Error state","Panel error ringan untuk halaman dan operasi studio.","Shared states",["layout","colors"],["state.errorBg","state.errorBorder","colors.danger"]),s("catalog.page","Halaman katalog","Kontainer utama katalog public dan landing katalog.","Public catalog",["shell","layout"],["colors.publicCanvasStart","colors.publicCanvasMid","colors.publicCanvasEnd"]),s("catalog.hero.banner","Banner katalog","Hero/banner utama katalog public.","Public catalog",["shell","surface"],["colors.publicCanvasStart","button.primaryFrom","button.primaryTo"]),s("public.affiliate.banner","Banner marketing","Banner context marketing aktif di public flow.","Public catalog",["surface","colors"],["surface.panelBg","colors.accent"]),s("catalog.search.bar","Bar pencarian katalog","Panel pencarian dan filter utama katalog.","Public catalog",["form","surface"],["form.searchBg","surface.cardBg","surface.cardBorder"]),s("catalog.search.input","Input pencarian katalog","Kolom kata kunci di katalog.","Public catalog",["form"],["form.searchBg","form.focus","colors.textMuted"]),s("catalog.filter.toolbar","Toolbar filter katalog","Baris quick filter, sort, dan lokasi katalog.","Public catalog",["form"],["form.chipBg","form.chipActiveFrom","form.chipActiveTo"]),s("catalog.stats.panel","Ringkasan katalog","Panel ringkasan metrik singkat di katalog.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder"]),s("catalog.card.root","Card mobil katalog","Card mobil pada listing katalog public.","Public catalog",["surface"],["surface.cardBg","surface.cardBorder","layout.shadowDepth"]),s("catalog.card.price","Harga mobil katalog","Blok harga utama di card mobil katalog.","Public catalog",["surface","colors"],["button.primaryFrom","button.primaryTo"]),s("catalog.load_more.button","Tombol muat katalog","CTA untuk memuat data katalog tambahan.","Public catalog",["surface"],["button.secondaryBg","button.secondaryText"]),s("public.car_detail.page","Halaman detail mobil","Kontainer utama detail mobil public.","Public detail",["shell","layout"],["colors.pageBg"]),s("public.car_detail.gallery","Galeri mobil","Galeri gambar utama pada detail mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.title","Judul detail mobil","Blok judul dan identitas mobil.","Public detail",["surface"],["colors.text","colors.textMuted"]),s("public.car_detail.inspection","Ringkasan inspeksi","Panel ringkasan inspeksi mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.price_panel","Panel harga detail","Panel harga di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.primaryTo"]),s("public.car_detail.cta_panel","Panel CTA detail","Panel CTA desktop di kolom samping detail mobil.","Public detail",["surface"],["surface.cardBg","button.primaryFrom","button.secondaryBg"]),s("public.car_detail.seller_summary","Ringkasan showroom","Panel informasi showroom di detail mobil.","Public detail",["surface"],["surface.panelBg","surface.cardBorder"]),s("public.car_detail.description","Deskripsi mobil","Panel catatan atau deskripsi listing mobil.","Public detail",["surface"],["surface.cardBg","surface.cardBorder"]),s("public.car_detail.sticky_cta","Sticky CTA detail mobil","CTA sticky pada mobile untuk lanjutkan minat buyer.","Public detail",["surface"],["button.primaryFrom","button.primaryTo"]),s("buyer.transaction.hero","Hero transaksi buyer","Hero copy pada entry transaksi buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.summary","Ringkasan mobil buyer","Ringkasan mobil yang akan ditransaksikan buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.transaction.form","Form transaksi buyer","Form utama create transaction buyer.","Buyer",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("buyer.payment.header","Header status pembayaran","Header halaman payment status buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.summary","Ringkasan payment buyer","Panel status dan nominal pembayaran buyer.","Buyer",["surface","colors"],["surface.cardBg","colors.warning","colors.success","colors.info"]),s("buyer.payment.instructions","Instruksi payment buyer","Panel instruksi pembayaran buyer.","Buyer",["surface"],["surface.cardBg","surface.cardBorder"]),s("buyer.payment.actions","Aksi payment buyer","Panel aksi refresh/pelunasan buyer.","Buyer",["surface"],["surface.panelBg","button.primaryFrom","button.secondaryBg"]),s("buyer.payment.completion","Panel pelunasan buyer","Panel membuat sesi pelunasan buyer.","Buyer",["surface","form"],["surface.cardBg","form.inputBg","button.primaryFrom"]),s("seller.dashboard.showroom","Panel showroom","Ringkasan showroom pada dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.summary","Ringkasan dashboard showroom","Stat card dashboard showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.dashboard.tasks","Task launcher showroom","Shortcut tugas utama showroom.","Seller",["surface"],["surface.panelBg","button.secondaryBg"]),s("seller.affiliates.summary","Ringkasan marketing showroom","Card jumlah marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.list","Daftar marketing showroom","List marketing showroom beserta CTA landing.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.affiliates.form","Form marketing showroom","Form create/edit marketing showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.summary","Ringkasan komisi showroom","Summary komisi marketing showroom.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.priority","Panel prioritas komisi","Panel penjelasan prioritas rule komisi.","Seller",["surface"],["surface.panelBg","colors.info"]),s("seller.commissions.overrides","Daftar override komisi","Daftar override komisi per mobil.","Seller",["surface"],["surface.cardBg","surface.cardBorder"]),s("seller.commissions.global_form","Form rule global komisi","Form rule komisi global showroom.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("seller.commissions.override_form","Form override komisi","Form override komisi per mobil.","Seller",["form","surface"],["form.inputBg","form.controlBorder","button.primaryFrom"]),s("admin.dashboard.summary","Ringkasan dashboard admin","Summary cards untuk monitoring admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.quick_actions","Quick actions admin","Shortcut aksi utama dashboard admin.","Admin",["surface"],["surface.panelBg","button.secondaryBg"]),s("admin.dashboard.transactions","Panel transaksi admin","Panel transaksi terbaru pada dashboard admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.dashboard.queues","Panel queue admin","Panel queue pending dan approval admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.filters","Filter user admin","Filter bar user management admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.users.list","Daftar user admin","List user management admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.users.detail","Detail user admin","Detail panel user terpilih.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.transactions.filters","Filter transaksi admin","Filter monitoring transaksi admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.transactions.list","Daftar transaksi admin","List transaksi admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.transactions.detail","Detail transaksi admin","Detail panel transaksi admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.approvals.filters","Filter approval admin","Filter approval queue admin.","Admin",["form","surface"],["form.inputBg","form.controlBorder","surface.cardBg"]),s("admin.approvals.list","Daftar approval admin","Daftar approval queue admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.approvals.detail","Detail approval admin","Panel detail approval admin.","Admin",["surface"],["surface.panelBg","surface.cardBorder"]),s("admin.settlements.summary","Ringkasan settlement admin","Summary settlement marketing di admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("admin.settlements.filters","Filter settlement admin","Filter status settlement admin.","Admin",["surface"],["button.primaryFrom","button.secondaryBg"]),s("admin.settlements.list","Daftar settlement admin","Daftar batch settlement admin.","Admin",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.summary","Ringkasan dashboard marketing","Ringkasan utama dashboard marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.quick_actions","Quick actions marketing","Shortcut aksi marketing untuk landing dan laporan.","Marketing",["surface"],["surface.panelBg","button.secondaryBg"]),s("affiliate.dashboard.identity","Identitas marketing","Panel identitas dan landing marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.activity","Aktivitas marketing","Panel ringkas aktivitas marketing di dashboard.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.dashboard.owner","Owner panel marketing","Panel informasi owner/showroom marketing.","Marketing",["surface"],["surface.panelBg","surface.cardBorder"]),s("affiliate.activity.summary","Ringkasan activity marketing","Summary click/activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.activity.list","Daftar click marketing","Daftar click activity marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.summary","Ringkasan ledger marketing","Summary ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.ledger.list","Daftar ledger marketing","Daftar ledger komisi marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.summary","Ringkasan settlement marketing","Summary payout baseline marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.eligible","Ledger eligible marketing","Daftar ledger yang eligible untuk settlement.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"]),s("affiliate.settlements.history","Riwayat settlement marketing","Daftar riwayat settlement marketing.","Marketing",["surface"],["surface.cardBg","surface.cardBorder"])],jo=new Map(zo.map(e=>[e.id,e]));function qo(e){let t=jo.get(String(e||"").trim());return t?{...t,relatedSections:[...t.relatedSections],tokens:[...t.tokens]}:null}function Dt(e,t,o={}){if(!(e instanceof HTMLElement)||!t)return e;let n=qo(t);return e.dataset.ds=t,n?.label&&(e.dataset.dsLabel=o.label??n.label),n?.category&&(e.dataset.dsCategory=o.category??n.category),n?.description&&(e.dataset.dsDescription=o.description??n.description),e}function s(e,t,o,n,r=[],a=[]){return{id:e,label:t,description:o,category:n,relatedSections:r,tokens:a}}var Ko=45e3,pe=45e3,ce=null,Ie="",ue=null,de=m,Ot=pe,Je=!1,L={setSnapshot(e={}){return h.setSnapshot(e)},async loadSnapshot(e={},t={}){let{store:o=m,...n}=t;h.setLoading(!0);try{let r=await X.snapshot(e,n);return Ie=oe(o.get?.("auth",null)),h.setSnapshot(r)}catch(r){throw h.setError(r),r}},async ensureSnapshot({force:e=!1,ttlMs:t=Ko,store:o=m}={}){let n=o?.get?.("auth",null)??m.get("auth",null);if(!Ee(n))return h.snapshot();let r=oe(n),a=h.get(),i=Number(a.lastSyncedAt??0),c=!!a.isHydrated&&Ie===r&&i>0&&Date.now()-i<t;return!e&&c?h.snapshot():(ce&&Ie===r||(Ie=r,ce=this.loadSnapshot({},{store:o}).catch(d=>(h.setError(d),h.snapshot())).finally(()=>{ce=null})),ce)},hydrate(e={},t={}){return h.hydrate(e,t)},async loadList(e={},t={}){return h.loadList(e,t)},async markRead(e,t={}){return h.markRead(e,t)},async markAllRead(e={}){return h.markAllRead(e)},pushNotification(e){return h.pushNotification(e)},reset(){h.reset()},snapshot(){return h.snapshot()},working(){return h.working()},subscribe(e){return h.subscribe(e)},startPolling({intervalMs:e=pe,store:t=m,immediate:o=!1}={}){return de=t??m,Ot=Vo(e),Je=!0,!Pe(de)||me()?(this.stopPolling({keepEnabled:!0}),!1):(ue!==null||(ue=window.setInterval(()=>{this.pollSnapshot({store:de})},Ot),o&&this.pollSnapshot({store:de})),!0)},stopPolling({keepEnabled:e=!1}={}){ue!==null&&(window.clearInterval(ue),ue=null),e||(Je=!1)},restartPolling(e={}){return this.stopPolling(),this.startPolling(e)},pollSnapshot({store:e=de}={}){return!Pe(e)||me()?Promise.resolve(h.snapshot()):this.ensureSnapshot({force:!0,store:e})},bindVisibilityLifecycle({store:e=m,intervalMs:t=pe}={}){if(typeof document>"u")return()=>{};let o=()=>{if(me()){this.stopPolling({keepEnabled:!0});return}Je&&Pe(e)&&this.startPolling({store:e,intervalMs:t,immediate:!0})};return document.addEventListener("visibilitychange",o),()=>document.removeEventListener("visibilitychange",o)},bindAuthReset(e){let t=oe(e?.get("auth",null));return e?.subscribe?.(o=>{let n=oe(o.auth);t!==n&&(t=n,h.reset())})??(()=>{})},bindAuthLifecycle(e=m){let t=oe(e?.get("auth",null));return e?.subscribe?.(o=>{let n=oe(o.auth);t!==n&&(t=n,h.reset(),Ee(o.auth)&&this.ensureSnapshot({force:!0,store:e}))})??(()=>{})},bindRealtimeLifecycle(e=m,{intervalMs:t=pe}={}){let o=[];o.push(this.bindAuthLifecycle(e)),o.push(this.bindVisibilityLifecycle({store:e,intervalMs:t})),Pe(e)&&!me()&&this.startPolling({store:e,intervalMs:t,immediate:!0});let n=e?.subscribe?.(r=>{if(!Ee(r.auth)){this.stopPolling();return}me()||this.startPolling({store:e,intervalMs:t,immediate:!0})})??null;return n&&o.push(n),()=>{o.splice(0).forEach(r=>r?.()),this.stopPolling()}}};function oe(e=null){let t=e?.user?.id??e?.user?.user_id??"",o=e?.role??e?.user?.role??"public";return`${t}:${o}`}function Ee(e=null){let t=e?.role??e?.user?.role??"public",o=e?.user?.id??e?.user?.user_id??null;return Rt({isAuthenticated:e?.isAuthenticated,role:t,user:e?.user})?!1:!!(e?.isAuthenticated&&o&&t!=="public")}function Pe(e=m){return Ee(e?.get?.("auth",null)??m.get("auth",null))}function me(){return typeof document<"u"&&document.visibilityState==="hidden"}function Vo(e){let t=Number(e);return Number.isFinite(t)?Math.max(3e4,Math.min(t,6e4)):pe}var Go={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",transaction_returned:"shoppingBag",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},Yo={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",transaction_returned:"red",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Ut({item:e={}}={}){let t=String(e.iconKey??e.icon_key??e.type??"system").trim()||"system",o=Go[t]??"bell",n=Yo[t]??"blue",r=document.createElement("span");return r.className=`pb-notification-icon pb-notification-icon--${n}`,r.setAttribute("aria-hidden","true"),r.append(k(o,{className:"pb-notification-icon__svg"})),r}function ne(e,t){let o=String(e??"").trim();if(!o)return;let n=o.startsWith("#")?o.slice(1):o,r=n.startsWith("/")?n:`/${n}`;if(typeof t=="function"){t(r);return}ae(r)}function Ht({item:e={},onNavigate:t=null,onClose:o=null}={}){let n=document.createElement("article");n.className="pb-notification-item",n.id=`ntf_item_${Qo(e.id)}`;let r=document.createElement("button");r.type="button",r.className="pb-notification-item__button",r.addEventListener("click",async()=>{let d=!Ft(e);try{d&&e.id&&await L.markRead(e.id);let u=e.linkUrl??e.link_url??"";u&&(o?.(),ne(u,t))}catch(u){F(u.message||"Gagal menandai notifikasi.",{type:"error"})}});let a=document.createElement("span");a.className=Ft(e)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",a.setAttribute("aria-hidden","true");let i=document.createElement("section");i.className="pb-notification-item__content",i.append(Qe("h3",e.title||"Notifikasi"),Qe("p",e.body||"Aktivitas baru tersedia."));let c=Qe("span",Jo(e.createdAt??e.created_at));return c.className="pb-notification-item__time",r.append(a,Ut({item:e}),i,c),n.append(r),n}function Ft(e={}){return!!(e.isRead??e.is_read)}function Jo(e){if(!e)return"";let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let o=Math.max(0,Math.floor((Date.now()-t)/1e3));if(o<60)return"Baru saja";let n=Math.floor(o/60);if(n<60)return`${n}m lalu`;let r=Math.floor(n/60);if(r<24)return`${r}j lalu`;let a=Math.floor(r/24);return a<7?`${a}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(t))}function Qe(e,t){let o=document.createElement(e);return o.textContent=t??"",o}function Qo(e){return String(e??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function zt({id:e="ntf_popover",open:t=!1,snapshot:o={},onClose:n=null,onNavigate:r=null}={}){let a=document.createElement("section");a.id=e,a.className=t?"pb-notification-popover is-open":"pb-notification-popover",a.hidden=!t,a.setAttribute("aria-hidden",t?"false":"true");let i=document.createElement("span");i.className="pb-notification-popover__pointer",i.setAttribute("aria-hidden","true");let c=document.createElement("section");c.className="pb-notification-popover__header";let d=document.createElement("h2");d.className="pb-notification-popover__title",d.textContent="Notifikasi";let u=document.createElement("button");u.type="button",u.className="pb-notification-popover__mark",u.textContent=o.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",u.disabled=!!(o.isMarkingAllRead||!Number(o.unreadCount??0)),u.addEventListener("click",async()=>{try{await L.markAllRead(),F("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(A){F(A.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),c.append(d,u);let p=document.createElement("section");p.className="pb-notification-popover__list";let g=Array.isArray(o.items)?o.items.slice(0,5):[];o.error?p.append(Wt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):g.length?g.forEach(A=>{p.append(Ht({item:A,onNavigate:r,onClose:n}))}):p.append(Wt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let _=document.createElement("button");_.type="button",_.className="pb-notification-popover__footer",_.addEventListener("click",()=>{n?.(),ne("/notifications",r)});let v=document.createElement("span");return v.className="pb-notification-popover__footer-label",v.append(Xe("bell","pb-notification-popover__footer-icon"),Ze("span","Lihat semua notifikasi")),_.append(v,Xe("chevronRight","pb-notification-popover__chevron")),a.append(i,c,p,_),a}function Wt({title:e,body:t,icon:o}){let n=document.createElement("section");return n.className="pb-notification-popover__state",n.append(Xe(o,"pb-notification-popover__state-icon"),Ze("h3",e),Ze("p",t)),n}function Xe(e,t){let o=document.createElement("span");return o.className=t,o.append(k(e,{className:"block h-4 w-4 leading-none"})),o}function Ze(e,t){let o=document.createElement(e);return o.textContent=t??"",o}var jt="pb-notification-components-style",qt="notification_overlay_root";function ta({idPrefix:e="ntf",onNavigate:t=null,compact:o=!1,subscribe:n=!0,withBackdrop:r=!1}={}){Zo();let a=document.createElement("section");a.className="pb-notification-bell",a.id=`${e}_notification_host`;let i=!1,c=!1,d=null,u=null,p=null,g=null,_=null,v=()=>{i&&(i=!1,Y(),he(),M())},A=()=>v(),M=()=>{if(c)return;if(Y(),he(),!m.get("auth",{})?.isAuthenticated){a.hidden=!0,a.classList.remove("is-open"),a.replaceChildren(),i=!1;return}a.hidden=!1,a.classList.toggle("is-open",i);let P=L.snapshot(),T=L.working(),J={...P,isMarkingAllRead:T.isMarkingAllRead},f=Number(J.unreadCount??0),D=`${e}_ntf_popover`,mo=`${e}_ntf_backdrop`,y=document.createElement("button");if(y.id=`${e}_ntf_bell_button`,y.type="button",y.className=o?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",y.setAttribute("aria-label",i?"Tutup notifikasi":"Buka notifikasi"),y.setAttribute("aria-haspopup","dialog"),y.setAttribute("aria-expanded",i?"true":"false"),y.setAttribute("aria-controls",D),y.addEventListener("click",()=>{i=!i,M()}),y.append(k("bell",{className:"pb-notification-bell__icon"})),f>0){let E=document.createElement("span");E.id=`${e}_ntf_bell_badge`,E.className=f>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",E.textContent=f>99?"99+":f>9?String(f):"",E.dataset.count=f>99?"99+":String(f),E.setAttribute("aria-label",`${f} notifikasi belum dibaca`),y.append(E)}let O=i?zt({id:D,open:i,snapshot:J,onClose:v,onNavigate:E=>ne(E,t)}):null;r&&O?(O.classList.add("pb-notification-popover--portal"),a.replaceChildren(y),uo(mo,O,y),G({button:y,popover:O})):O?(a.replaceChildren(y,O),G({button:y,popover:O})):a.replaceChildren(y)};return n&&(d=L.subscribe(M)),M(),window.addEventListener("popstate",A),a.dispose=()=>{c=!0,Y(),he(),d?.(),window.removeEventListener("popstate",A)},a;function G({button:ge,popover:P}){if(!i)return;let T=J=>{let f=J.target;f instanceof Node&&(P.contains(f)||ge.contains(f)||v())};document.addEventListener("pointerdown",T,!0),u=()=>document.removeEventListener("pointerdown",T,!0)}function Y(){u?.(),u=null}function uo(ge,P,T){if(!i||!r||typeof document>"u"){he();return}let J=Xo(),f=document.createElement("button");f.id=ge,f.type="button",f.className="pb-notification-popover__backdrop is-open",f.hidden=!1,f.setAttribute("aria-hidden","true"),f.tabIndex=-1,f.addEventListener("click",v),J.append(f,P),g=f,_=P,Kt(T,P);let D=()=>Kt(T,P);window.addEventListener("resize",D,{passive:!0}),window.addEventListener("scroll",D,{passive:!0,capture:!0}),p=()=>{window.removeEventListener("resize",D),window.removeEventListener("scroll",D,{capture:!0})}}function he(){p?.(),p=null,g?.remove(),g=null,_?.remove(),_=null}}function Xo(){let e=document.getElementById(qt);return e||(e=document.createElement("div"),e.id=qt,e.className="pb-notification-overlay-root",document.body.append(e),e)}function Kt(e,t){if(!e?.isConnected||!t?.isConnected)return;let o=e.getBoundingClientRect(),n=window.innerWidth||document.documentElement.clientWidth||0,r=window.innerHeight||document.documentElement.clientHeight||0,a=12,i=Math.min(340,n-a*2),c=o.left+o.width/2,d=Math.max(a,o.bottom+10),u=Math.max(a,n-a-i),p=o.right+4-i,g=p<a?u:Vt(p,a,u),_=Vt(g+i-c-6,14,Math.max(14,i-26)),v=Math.max(220,r-d-a);t.style.setProperty("--pb-notification-popover-top",`${Math.round(d)}px`),t.style.setProperty("--pb-notification-popover-left",`${Math.round(g)}px`),t.style.setProperty("--pb-notification-popover-width",`${Math.round(i)}px`),t.style.setProperty("--pb-notification-popover-max-height",`${Math.round(v)}px`),t.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(_)}px`)}function Vt(e,t,o){return Math.min(Math.max(e,t),o)}function Zo(){if(document.getElementById(jt))return;let e=document.createElement("style");e.id=jt,e.textContent=`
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
  `,document.head.append(e)}var et="button, input, select, textarea",V=new Map;function tt(e,t=""){if(!e||!et.split(", ").includes(e.tagName?.toLowerCase()))return e;let o=String(e.id??"").trim(),n=o?document.getElementById(o):null,r=o?V.get(o):null;if(o&&(!r||r===e||!r.isConnected)&&(!n||n===e))return V.set(o,e),e;let a=on(t);if(a)return e.id=a,V.set(a,e),e;let i=en(e),c=i,d=2;for(;V.has(c)&&V.get(c)!==e&&V.get(c)?.isConnected||document.getElementById(c)&&document.getElementById(c)!==e;)c=`${i}-${d}`,d+=1;return e.id=c,V.set(c,e),e}function Gt(e=document){if(!e)return;let t=[];e.matches?.(et)&&t.push(e),t.push(...e.querySelectorAll?.(et)??[]),t.forEach(o=>tt(o))}function na(e=document.body){if(!e)return()=>{};Gt(e);let t=globalThis.MutationObserver;if(!t)return()=>{};let o=new t(n=>{n.forEach(r=>{r.addedNodes.forEach(a=>{a.nodeType===1&&Gt(a)})})});return o.observe(e,{childList:!0,subtree:!0}),()=>o.disconnect()}function en(e){let t=e.tagName.toLowerCase(),o=e.getAttribute("name")||e.getAttribute("aria-label")||e.getAttribute("title")||(t==="button"?e.textContent:"")||t;return`pb-${t}-${tn(o)||"control"}`}function tn(e){return String(e??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)}function on(e){return String(e??"").trim().replace(/[^A-Za-z0-9_:-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)}var nn=/\b(batal|batalkan|tutup|kembali|hapus|archive|arsip|retur|tolak|logout|keluar|cancel|close|reset|kosongkan|stop|hentikan|buang|nonaktifkan)\b/i,rn=/\b(detail|lihat|buka|tampilkan|preview|pratinjau|foto|galeri|inspeksi|salin|copy|unduh|download|cari|filter|urutkan|muat|selengkapnya|kelola|edit|review|riwayat|dashboard|beranda|katalog|sebelumnya|berikutnya|previous)\b/i,an=/\b(simpan|save|daftar|daftarkan|masuk|login|lanjut|lanjutkan|next|tambah|tambahkan|buat|kirim|submit|approve|setujui|selesai|selesaikan|booking|bayar|terapkan|pilih|unggah|upload|publish|tayangkan|aktifkan|konfirmasi|ya)\b/i,sn=new Set(["ya","tidak","netral","ghost"]);function ot({id:e="",label:t,variant:o="primary",disabled:n=!1,onClick:r=null,designHook:a=null}={}){let i=document.createElement("button");return i.type="button",i.className=st(U.button.base,U.button[ln(t,o)]??U.button.netral),i.disabled=n,i.textContent=t??"Aksi",tt(i,e),Dt(i,a),r&&i.addEventListener("click",r),i}function ln(e,t="primary"){if(sn.has(t))return t;let o=String(e??"");return nn.test(o)?"tidak":rn.test(o)?"netral":an.test(o)?"ya":t==="danger"?"tidak":t==="primary"?"ya":"netral"}var I=new Map;function Yt(e,t){cn(e,t),dn(e,t),mn(e,t)}function cn(e,t){let o=e.querySelector('[data-modal-part="header"]');if(!!!(t.title||t.description)){o?.remove();return}let r=o??document.createElement("div");r.dataset.modalPart="header",r.className="flex min-w-0 items-start justify-between gap-4 border-b border-[var(--pb-border)] px-5 py-4 sm:px-6",t.headerId?r.id=t.headerId:r.removeAttribute("id");let a=r.querySelector('[data-modal-part="header-copy"]')??document.createElement("div");a.dataset.modalPart="header-copy",a.className="grid min-w-0 gap-1";let i=a.querySelector("h2")??document.createElement("h2");if(i.className="break-words text-base font-black tracking-normal text-gray-950 sm:text-lg",i.textContent=t.title??"",a.replaceChildren(i),t.description){let p=document.createElement("p");p.className="break-words text-xs leading-6 text-[var(--pb-text-muted)]",p.textContent=t.description,a.append(p)}let c=I.get(t.key)?.headerActions,d=typeof c=="function"?c():c,u=d instanceof Node?d:t.hideClose?null:un(r,t);r.replaceChildren(...[a,u].filter(Boolean)),o||e.prepend(r)}function un(e,t){let o=e.querySelector('[data-modal-part="close"]')??ot({label:"",variant:"secondary",onClick:()=>Ne()});o.dataset.modalPart="close",o.className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] text-[var(--pb-btn-secondary-text)] leading-none shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",o.setAttribute("aria-label",t.closeLabel??"Tutup"),t.closeButtonId?o.id=t.closeButtonId:o.removeAttribute("id");let n=document.createElement("i");return n.className="fa-solid fa-xmark block h-4 w-4 leading-none",n.setAttribute("aria-hidden","true"),o.replaceChildren(n),o}function dn(e,t){let o=e.querySelector('[data-modal-part="body"]')??document.createElement("div");o.dataset.modalPart="body",o.className=t.bodyClassName||"modal-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6",t.bodyId?o.id=t.bodyId:o.removeAttribute("id");let r=I.get(t.key)?.content??"";if(r instanceof Node)(o.childNodes.length!==1||o.firstChild!==r)&&o.replaceChildren(r);else{let a=String(r??"");(o.textContent!==a||o.childNodes.length!==1||o.firstChild.nodeType!==Node.TEXT_NODE)&&o.replaceChildren(document.createTextNode(a))}o.parentNode||e.append(o)}function mn(e,t){let o=e.querySelector('[data-modal-part="footer"]');if(t.footer===null){o?.remove();return}let n=o??document.createElement("div");n.dataset.modalPart="footer",n.className="flex flex-wrap justify-end gap-2 border-t border-[var(--pb-border)] bg-white/70 px-5 py-4 sm:px-6";let a=I.get(t.key)?.footer??null;a instanceof Node?(n.childNodes.length!==1||n.firstChild!==a)&&n.replaceChildren(a):typeof a=="function"?n.replaceChildren(a()):n.replaceChildren(ot({label:t.closeLabel??"Tutup",variant:"secondary",onClick:Ne})),o||e.append(n)}function Qt(e,t){if(!t){e.hidden=!0,e.className="",e.removeAttribute("style"),delete e.dataset.modalKey,e.onclick=null,e.replaceChildren();return}e.hidden=!1,e.className=[U.modal.root,t.rootClassName??""].filter(Boolean).join(" "),e.onclick=null;let o=e.firstElementChild;if(e.dataset.modalKey===t.key&&o){o.className=Jt(t),Yt(o,t);return}e.dataset.modalKey=t.key;let n=document.createElement("div");n.className=Jt(t),t.panelId&&(n.id=t.panelId),n.addEventListener("click",r=>r.stopPropagation()),Yt(n,t),e.replaceChildren(n)}function Xt(e,t={}){let o=m.get("ui.modal",null);if(t.key&&o?.key===t.key){let r=I.get(o.key),a=t.contentSignature??"";if(t.preserveContentOnSameSignature&&r?.contentSignature===a){I.set(o.key,{...r,footer:t.footerNode??r?.footer??null,headerActions:t.headerActions??r?.headerActions??null,onClose:t.onClose??r?.onClose??null,contentSignature:a});return}I.set(o.key,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:a});let i=document.querySelector("#modal-root");i&&Qt(i,o);return}let n=t.key??`modal-${Date.now()}-${Math.random().toString(16).slice(2)}`;I.set(n,{content:e,footer:t.footerNode??null,headerActions:t.headerActions??null,onClose:t.onClose??null,contentSignature:t.contentSignature??""}),Le.openModal({key:n,title:t.title??"",description:t.description??"",size:t.size??"md",footer:t.footer===null?null:t.footer??"default",closeLabel:t.closeLabel??"Tutup",closeButtonId:t.closeButtonId??"",hideClose:!!t.hideClose,panelId:t.panelId??"",bodyId:t.bodyId??"",headerId:t.headerId??"",panelClassName:t.panelClassName??"",rootClassName:t.rootClassName??"",bodyClassName:t.bodyClassName??""})}function Jt(e){return[U.modal.panel,e.size==="lg"?"max-w-3xl":"",e.size==="xl"?"max-w-5xl":"",e.panelClassName??""].filter(Boolean).join(" ")}function Ne({notify:e=!0}={}){let t=m.get("ui.modal",null);if(!t)return;let o=I.get(t.key);e&&typeof o?.onClose=="function"&&o.onClose(),Le.closeModal(),I.delete(t.key)}function pa(e){let t=typeof e=="string"?document.querySelector(e):e;if(!t)return()=>{};let o=m.subscribe(n=>{let r=n?.ui?.modal??null;Qt(t,r)});return()=>{o()}}async function Zt(e){let[t,o]=e.replace(/^\/+/,"").split("/").map(decodeURIComponent),n=t==="af"?await ke.validateReferralCode(o):await R.validateSlug(t);return n?.is_valid?n.showroom??null:null}var eo="",fe=null;function pn(){return N(b.user())}function nt({signal:e}={}){let t=pn();return t?(eo===t&&fe||(eo=t,fe=R.validateSlug(t,{signal:e}).then(o=>!o?.is_valid||!o?.showroom?null:{slug:t,id:Number(o.showroom.id??0),name:String(o.showroom.name??"").trim(),logoUrl:String(o.showroom.header_logo_url??"").trim(),headerColor:String(o.showroom.header_color??"").trim(),whatsapp:String(o.contact_whatsapp??o.showroom.phone_number??o.seller?.phone_number??"").trim()}).catch(()=>(fe=null,null))),fe):Promise.resolve(null)}var to="",$e=null;async function xa(){let e=se(b.user());return e?((to!==e||!$e)&&(to=e,$e=Zt(e).then(t=>t&&{slug:String(t.slug??""),id:Number(t.id??0),name:String(t.name??"").trim(),logoUrl:String(t.header_logo_url??"").trim(),headerColor:String(t.header_color??"").trim()}).catch(()=>($e=null,null))),await $e??nt()):null}async function Ca({limit:e=4,signal:t}={}){let o=await nt({signal:t});return o?.id?{cars:(await It.list({limit:e,showroom_id:o.id,listing_status:"published"},{signal:t}))?.cars??[],showroom:o}:{cars:[],showroom:o}}async function Aa(e,t){if(!t?.id)return;let o=window.location.pathname;await $.restoreLastViewedMarketing(),window.location.pathname===o&&e?.navigate($.carDetailPathFor(t))}async function oo(){if(await $.restoreLastViewedMarketing(),$.activeAffiliate()||$.activeShowroom())return $.resolveWhatsAppTarget(null);let e=await nt();return e?.whatsapp?{phone:e.whatsapp,label:e.name?`Showroom ${e.name}`:"Showroom",showroomSlug:e.slug??""}:$.resolveWhatsAppTarget(null)}var no={record({customerName:e,customerPhone:t,showroomSlug:o,referralCode:n=""}={}){return l.post("/customer-contacts",{customer_name:e,customer_phone:t,showroom_slug:o,...n?{referral_code:n}:{}},{keepalive:!0})},async listForShowroom(e,t={}){let o=await l.get(`/showrooms/${encodeURIComponent(e)}/mine/customer-contacts`,t);return{contacts:o.data?.contacts??[],meta:o.meta??{}}}};var rt=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"catalog",label:"Katalog",icon:"carFront",path:"/"},{id:"favorites",label:"Favorit",icon:"heart",path:"/buyer/favorites"},{id:"history",label:"Riwayat",icon:"listCard",path:"/buyer/portfolio"},{id:"message",label:"Pesan",icon:"whatsapp",action:"whatsapp"}];var ro="pb-buyer-capsule-footer-style",Ua="byr_favorites_section";function Fa({activePath:e="/buyer",onNavigate:t=null,resolveCatalogTarget:o=()=>"/"}={}){return fn({items:rt,isActive:n=>co(n,e,o),resolveTarget:n=>io(n,o),onNavigate:t})}function fn({items:e=[],isActive:t=()=>!1,resolveTarget:o=u=>u.path,onNavigate:n=null,navId:r="byr_mobile_footer_nav",containerId:a="byr_mobile_footer_nav_container",idPrefix:i="byr_nav_mobile",ariaLabel:c="Navigasi buyer mobile",ds:d="buyer.mobile.footer"}={}){at();let u=document.createElement("nav");u.id=r,u.className="byr-capsule-nav",u.dataset.ds=d,u.setAttribute("aria-label",c);let p=document.createElement("section");return p.id=a,p.className="byr-capsule-nav__bar",e.forEach(g=>{p.append(so({item:g,active:t(g),getTarget:()=>o(g),onNavigate:n,idPrefix:i}))}),u.append(p),u}function io(e,t){return e.id==="catalog"?t():e.path}function so({item:e,active:t,getTarget:o,onNavigate:n,idPrefix:r="byr_nav_mobile"}){let a=e.action?document.createElement("button"):document.createElement("a");if(a.id=`${r}_${e.id}`,a.className=t?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",e.action)a.type="button";else{let d=o();d?a.href=e.id==="catalog"?d:`#${d}`:a.setAttribute("aria-disabled","true")}a.addEventListener("click",d=>{if(d.preventDefault(),e.action==="whatsapp"){Sn();return}let u=o();u&&n?.(u)}),t&&a.setAttribute("aria-current","page");let i=document.createElement("span");i.className="byr-capsule-nav__icon",i.append(k(e.icon));let c=document.createElement("span");return c.className="byr-capsule-nav__label",c.textContent=e.label,a.append(i,c),a.setAttribute("aria-label",e.label),a.title=e.label,a}function Ha({activePath:e="",onNavigate:t=null,resolveCatalogTarget:o=()=>"/",className:n=""}={}){at();let r=document.createElement("nav");return r.className=n,r.setAttribute("aria-label","Navigasi buyer"),rt.forEach(a=>{r.append(so({item:a,active:co(a,e,o),getTarget:()=>io(a,o),onNavigate:t,idPrefix:"byr_nav_header"}))}),r}var hn="byr-whatsapp-form-modal",lo="carlynk.whatsappContact";function gn(){try{let e=JSON.parse(window.localStorage.getItem(lo)||"null"),t=String(e?.name??"").trim(),o=String(e?.phone??"").trim(),n=o.replace(/[^\d]/g,"");return t&&n.length>=9&&n.length<=15?{name:t,phone:o}:null}catch{return null}}function bn(e){try{window.localStorage.setItem(lo,JSON.stringify({name:e.name,phone:e.phone}))}catch{}}function wn(e,t){let o=String(e?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!o)return null;let n=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${t.name}`,`Nmr WA: ${t.phone}`].join(`
`);return{phone:o,message:n,url:`https://wa.me/${o}?text=${encodeURIComponent(n)}`}}function yn(e,{mobile:t,popup:o}){t?kn(e.phone,e.message,e.url):o?(o.opener=null,o.location.href=e.url):window.location.href=e.url}function _n(e,t){let o=String(e?.showroomSlug??"").trim();o&&no.record({customerName:t.name,customerPhone:t.phone,showroomSlug:o,referralCode:String(e?.referralCode??"").trim()}).catch(()=>{})}function vn(){let e=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(e)||navigator.maxTouchPoints>1&&/Macintosh/i.test(e)}function kn(e,t,o){let n=!1,r=()=>{document.hidden&&(n=!0)};document.addEventListener("visibilitychange",r),window.addEventListener("pagehide",r),window.location.href=`whatsapp://send?phone=${e}&text=${encodeURIComponent(t)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",r),window.removeEventListener("pagehide",r),!n&&!document.hidden&&(window.location.href=o)},1600)}function Sn(){if(be()){we();return}at();let e=oo().catch(()=>null),t=b.isAuthenticated()?b.user():null,o=gn(),n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let r=ao({id:"byr_whatsapp_name_input",label:"Nama",value:o?o.name:String(t?.name??t?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),a=ao({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:o?o.phone:String(t?.phone_number??t?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),i=document.createElement("p");i.id="byr_whatsapp_form_error",i.className="byr-wa-form__error",i.hidden=!0;let c=document.createElement("p");c.id="byr_whatsapp_form_note",c.className="byr-wa-form__note",c.textContent="Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";let d=document.createElement("button");d.id="byr_whatsapp_submit_button",d.type="submit",d.className="byr-wa-form__submit",d.append(k("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(r.wrap,a.wrap,i,c,d),n.addEventListener("submit",async u=>{u.preventDefault();let p=r.input.value.trim(),g=a.input.value.replace(/[^\d]/g,""),_=p?g.length<9||g.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(i.textContent=_,i.hidden=!_,_){(p?a.input:r.input).focus();return}if(d.disabled)return;d.disabled=!0;let v=vn(),A=v?null:window.open("","_blank"),M=await e,G={name:p,phone:a.input.value.trim()},Y=wn(M,G);if(!Y){d.disabled=!1,A?.close(),F("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}bn(G),_n(M,G),Ne({notify:!1}),yn(Y,{mobile:v,popup:A})}),Xt(n,{key:hn,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>{r.input.value?a.input.value?d.focus():a.input.focus():r.input.focus()})}function ao({id:e,label:t,value:o="",placeholder:n="",autocomplete:r="",type:a="text",inputMode:i=""}){let c=document.createElement("label");c.className="byr-wa-form__field",c.htmlFor=e;let d=document.createElement("span");d.className="byr-wa-form__label",d.textContent=t;let u=document.createElement("input");return u.id=e,u.type=a,u.className="byr-wa-form__input",u.value=o,u.placeholder=n,r&&(u.autocomplete=r),i&&(u.inputMode=i),c.append(d,u),{wrap:c,input:u}}function co(e,t,o=null){let n=String(t??"");return e.id==="home"?n==="/buyer":e.id==="favorites"?n==="/buyer/favorites":e.id==="history"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):e.id==="catalog"?n==="/"||n==="/buyer/cars"||xn(n,o):!1}function xn(e,t){try{let o=typeof t=="function"?t():"";if(!o)return!1;let n=r=>String(r||"/").replace(/\/+$/,"")||"/";return n(new URL(o,window.location.origin).pathname)===n(e)}catch{return!1}}function at(){if(document.getElementById(ro))return;let e=document.createElement("style");e.id=ro,e.textContent=`
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    @media (min-width: 768px) and (max-width: 1023px) {
      nav[aria-label="Navigasi buyer desktop"] a > span:last-child {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    }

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

    @media (min-width: 768px) {
      .byr-capsule-nav {
        display: none;
      }
    }

    /* Popup tombol Pesan: form Nama + Nmr WA. */
    .byr-wa-form { display: grid; gap: 14px; }
    .byr-wa-form__field { display: grid; gap: 6px; }
    .byr-wa-form__label { font-size: 12px; font-weight: 700; color: #1f2937; }
    .byr-wa-form__input {
      width: 100%;
      min-height: 44px;
      padding: 0 16px;
      border: 1.5px solid #d1d5db;
      border-radius: 999px;
      background: #ffffff;
      color: #111111;
      font: inherit;
      font-size: 14px;
      outline: none;
    }
    .byr-wa-form__input:focus { border-color: #1f5b60; box-shadow: 0 0 0 3px rgba(31, 91, 96, 0.15); }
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
  `,document.head.append(e)}function za(e){let t=new Set;return{bootstrap:e.bootstrap??(()=>{}),mount:e.mount,hydrate:e.hydrate??(()=>{}),bindEvents(o){let n=e.bindEvents?.(o)??[];(Array.isArray(n)?n:[n]).filter(Boolean).forEach(a=>t.add(a))},unmount:e.unmount??(()=>{}),dispose(o){t.forEach(n=>n()),t.clear(),e.dispose?.(o)}}}export{re as a,Cn as b,An as c,po as d,Q as e,In as f,ae as g,$n as h,pt as i,ve as j,W as k,qe as l,se as m,N as n,Jn as o,R as p,nr as q,b as r,Uo as s,Rt as t,H as u,It as v,ke as w,$ as x,Dt as y,B as z,L as A,Ut as B,ne as C,ta as D,tt as E,na as F,ot as G,Zt as H,Xt as I,Ne as J,pa as K,nt as L,xa as M,Ca as N,Aa as O,no as P,rt as Q,Ua as R,Fa as S,fn as T,Ha as U,za as V};
