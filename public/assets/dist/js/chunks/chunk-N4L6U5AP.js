import{G as bt,H as ht,M as gt,a as Q,e as X,g as m,l as mt,o as y,q as tt,s as et,z as C}from"./chunk-TPFZWABA.js";import{c as T}from"./chunk-DJQM5VBU.js";function Gt(t,e){return t[e]||t.default||null}function yt(t){return new Set(Object.values(t))}function Le({locationRef:t=window.location,windowRef:e=window}={}){let n=_t({locationRef:t}),o=()=>_t({locationRef:t});return e.addEventListener("popstate",o),{redirected:n,dispose:()=>e.removeEventListener("popstate",o)}}function _t({locationRef:t=window.location}={}){let e=Q();if(!e.default)return!1;let n=X(t.hostname||t.host);if(!yt(e).has(n))return!1;let o=ie(t);if(o==="/admin/tasks")return t.replace(`${t.protocol}//${e.default}/tasks`),!0;let i=ee(e,n);if(o==="/"&&i!==null)return nt(t,n,i),!0;let r=wt(e,n);if(r&&Xt({locationRef:t,path:o,host:n,role:r}))return!0;let a=ot(o,{locationRef:t,peta:e,currentHost:n});return a?(t.replace(a),!0):!1}function ot(t,{locationRef:e=window.location,peta:n=Q(),currentHost:o=X(e.hostname||e.host)}={}){if(!n.default||!yt(n).has(o))return null;let i=t.startsWith("/")?t:`/${t}`;if(i==="/admin/tasks")return`${e.protocol}//${n.default}/tasks`;let r=wt(n,o);if(r)return Zt(r,i)||Qt(r,i)||te(i)?null:`${e.protocol}//${n.default}${i}`;let a=ne(i),l=a?Gt(n,a):null;return!l||l===o?null:`${e.protocol}//${l}${i}`}function nt(t,e,n){t.replace(`${t.protocol}//${e}${n}`)}function wt(t,e){return Object.keys(t).find(n=>n!=="default"&&t[n]===e)??null}var Jt={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function Zt(t,e){return(Jt[t]??[]).some(n=>e===n||e.startsWith(`${n}/`))}function Qt(t,e){return e===`/login/${t}`||e===`/google-login/${t}`}function Xt({locationRef:t,path:e,host:n,role:o}){if(e.startsWith("/google-login/")){let i=`/google-login/${o}`;return e!==i?(nt(t,n,i),!0):!1}return e.startsWith("/login/")&&e!==`/login/${o}`?(nt(t,n,`/login/${o}`),!0):!1}function te(t){return t==="/profile"||t.startsWith("/profile/")||t==="/notifications"||t.startsWith("/notifications/")}function ee(t,e){return t.admin&&e===t.admin?"/admin":t.seller&&e===t.seller?"/seller":t.affiliate&&e===t.affiliate?"/login/affiliate":t.buyer&&e===t.buyer?"/buyer":null}function ne(t){return t==="/admin"||t.startsWith("/admin/")||t==="/super-admin"||t.startsWith("/super-admin/")?"admin":t==="/seller"||t.startsWith("/seller/")?"seller":t==="/affiliate"||t.startsWith("/affiliate/")||t==="/login/affiliate"?"affiliate":t==="/buyer"||t.startsWith("/buyer/")?"buyer":t.startsWith("/google-login/")||t.startsWith("/login/")?oe(t):null}function oe(t){let e=t.split("/")[2]||"";return e==="admin"?"admin":e==="seller"?"seller":e==="affiliate"?"affiliate":e==="buyer"?"buyer":null}function ie(t){let n=`/${String(t.pathname||"/").replace(/^\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}function D(t){let e=re(t),n=ot(e);if(n){window.location.replace(n);return}let o=window.location.pathname+window.location.search;e!==o&&(window.history.pushState(null,"",e),window.dispatchEvent(new PopStateEvent("popstate")))}function re(t){let e=String(t??"").replace(/^#/,"");return e.startsWith("/")?e:`/${e}`}function Re(t=document){let e=n=>{if(n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey)return;let o=n.target.closest?.("a[href]");if(!o||o.target&&o.target!=="_self"||o.hasAttribute("download"))return;let i=o.getAttribute("href")||"";if(i.startsWith("#/")){n.preventDefault(),D(i);return}if(i===""||i==="#"){n.preventDefault();return}let r;try{r=new URL(o.href,window.location.href)}catch{return}r.origin!==window.location.origin||r.pathname===window.location.pathname&&r.search===window.location.search&&r.hash||(n.preventDefault(),D(r.pathname+r.search))};return t.addEventListener("click",e),()=>t.removeEventListener("click",e)}var vt=class{constructor({outlet:e,store:n,preloadManager:o,bus:i,notFound:r=null,guard:a=null,resolveMissing:l=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=l,this.resolveArea=c,this.outletResolver=e,this.store=n,this.preloadManager=o,this.bus=i,this.notFound=r,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(e){return this.routes.push({...e,pattern:e.pattern??this.compile(e.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(e){D(e)}async handleChange(){let e=this.location(),n=this.match(e.path);if(!n&&typeof this.resolveMissing=="function")try{await this.resolveMissing(e.path)&&(n=this.match(e.path))}catch(p){console.error("Gagal memuat modul rute secara malas.",p)}let o=n?.route??null,i=n?.params??{},r=this.guard?.({route:o,params:i,location:e,router:this,store:this.store,bus:this.bus})??{type:"allow",route:o},a=r.route??o,l=r.params??i;if(r.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...r.meta,toPath:r.path}),this.navigate(r.path);return}let c=a?null:this.resolveArea?.(e.path)??null,s={name:a?.name??null,path:e.path,params:l,query:e.query,route:a,requestedRoute:o,area:c,access:r,store:this.store,router:this,bus:this.bus};await this.ensureRoleSnapshot(a),await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:s.name,path:s.path,params:s.params,query:s.query,route:a?{name:a.name,path:a.path,shell:a.shell??"public",role:a.role??"public",workingStateKey:a.workingStateKey??null}:c?{name:null,path:e.path,shell:c.shell??"app",role:c.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",s);let u=this.jalurTampil!==e.path;if(this.jalurTampil=e.path,this.gulirDitahan=!1,!a){await this.mountPage(this.notFound(s),s),this.pulangkanGulir(u),this.bus?.emit("route:mounted",s);return}a.workingStateKey&&this.store.destroyWorkingState(a.workingStateKey),await this.mountPage(a.page(s),s),this.pulangkanGulir(u),this.bus?.emit("route:mounted",s),this.preloadManager?.hydrateRoute(a,s).then(()=>this.activePage?.__routeName===a.name?this.call(this.activePage,"hydrate",s):null).catch(p=>this.bus?.emit("route:hydrate-error",{error:p,route:a,context:s}))}pulangkanGulir(e){let n=this.gulirDitahan;this.gulirDitahan=!1,!(!e||n)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(e,n){let o=this.outlet(),i=ae(e);i.__workingStateKey=n.route?.workingStateKey??null,i.__routeName=n.route?.name??null,this.activePage=i,await this.call(i,"bootstrap",n);let r=await i.mount(n);o.replaceChildren(r),await this.call(i,"bindEvents",n)}async ensureRoleSnapshot(e){let n=e?.role??"public";return!this.preloadManager||n==="public"?null:this.preloadManager.boot(n)}async call(e,n,o={}){typeof e?.[n]=="function"&&await e[n](o)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let e=window.location.pathname||"/",n=window.location.search.replace(/^\?/,"");return{path:this.normalize(e),query:Object.fromEntries(new URLSearchParams(n))}}match(e){for(let n of this.routes){let o=e.match(n.pattern);if(o)return{route:n,params:o.groups??{}}}return null}compile(e){let n=this.normalize(e),o=[],i=n.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(r,a)=>(o.push(a),`__PARAM_${o.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(r,a)=>`(?<${o[Number(a)]}>[^/]+)`);return new RegExp(`^${i}$`)}normalize(e){let n=`/${String(e||"/").replace(/^#?\/?/,"")}`;return n==="/"?"/":n.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function ae(t){return t instanceof Node?{mount:()=>t,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:t}var M={async snapshot(t={},e={}){let n=await T.get(`/notifications/snapshot${et(t)}`,e);return{unread_count:n.data?.unread_count??0,items:n.data?.items??[]}},async list(t={},e={}){let n=await T.get(`/notifications${et(t)}`,e);return{items:n.data?.items??[],next_cursor:n.data?.next_cursor??null,unread_count:n.data?.unread_count??0}},async markRead(t,e={}){let n=await T.post(`/notifications/${encodeURIComponent(t)}/read`,{},e);return{id:n.data?.id??t,is_read:!!n.data?.is_read,read_at:n.data?.read_at??null,unread_count:n.data?.unread_count??0}},async markAllRead(t={}){let e=await T.post("/notifications/read-all",{},t);return{updated_count:e.data?.updated_count??0,unread_count:e.data?.unread_count??0}}};var st="modules.notifications",xt=5,v=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),f={get(){return se(),m.get(st,R())},snapshot(){let t=this.get();return{unreadCount:t.unreadCount??0,items:t.items??[],isHydrated:!!t.isHydrated,isLoading:!!t.isLoading,error:t.error??null}},working(){let t=this.get();return{unreadCount:t.unreadCount??0,workingItems:t.workingItems??[],nextCursor:t.nextCursor??null,activeFilter:t.activeFilter??"all",isLoading:!!t.isLoading,isMarkingAllRead:!!t.isMarkingAllRead,markingIds:t.markingIds??{},error:t.error??null}},setSnapshot(t={}){let e=this.get(),n=St(e),o=Nt(Y(t.items).slice(0,xt),e,n);return _({...e,unreadCount:Et(t,e,n),items:o,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(t={},{append:e=!1,filter:n=null}={}){let o=this.get(),i=St(o),r=Y(t.items),a=e?it(o.workingItems??[],r):r,l=Nt(a,o,i);return _({...o,unreadCount:Et(t,o,i),workingItems:l,nextCursor:t.next_cursor??t.nextCursor??null,activeFilter:n??o.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(t={},e={}){let n=lt(t.status??this.get().activeFilter??"all"),o=t.cursor??null;this.setLoading(!0);try{let i=await M.list({...t,status:n},e);return this.hydrate(i,{append:!!o,filter:n})}catch(i){throw this.setError(i),i}},setLoading(t){_({...this.get(),isLoading:!!t},"notifications:loading")},setError(t){_({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:de(t)},"notifications:error")},applyMarkRead(t,e=F()){let n=this.get(),o=String(t),i=At(n.items,o)||At(n.workingItems,o);_({...n,unreadCount:i?Math.max(0,Number(n.unreadCount??0)-1):Number(n.unreadCount??0),items:q(n.items,o,e),workingItems:q(n.workingItems,o,e),markingIds:{...n.markingIds??{},[o]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(t,e={}){let n=this.get(),o=String(t),i={...n.markingIds??{}};delete i[o];let r=e.read_at??e.readAt??F();return _({...n,unreadCount:at(e.unread_count,e.unreadCount,n.unreadCount,0),items:q(n.items,o,r),workingItems:q(n.workingItems,o,r),markingIds:i,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(t,e={}){let n=String(t??"");if(!n)return this.get();let o=this.get();if(ue(o,n)?.isRead)return o;this.applyMarkRead(n);try{let r=await M.markRead(n,e);return this.completeMarkRead(n,r)}catch(r){throw this.restore(o,"notifications:mark-read-rollback"),this.setError(r),r}},applyMarkAllRead(t=F()){let e=this.get();_({...e,unreadCount:0,items:rt(e.items,t),workingItems:rt(e.workingItems,t),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(t={}){let e=this.get();return _({...e,unreadCount:at(t.unread_count,t.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(t={}){let e=this.get();this.applyMarkAllRead();try{let n=await M.markAllRead(t);return this.completeMarkAllRead(n)}catch(n){throw this.restore(e,"notifications:mark-all-rollback"),this.setError(n),n}},restore(t,e="notifications:rollback"){_(t??R(),e)},pushNotification(t){let e=It(t);if(!e.id)return this.get();let n=this.get(),o=kt(n.items,e.id),i=kt(n.workingItems,e.id),r=!o&&!i&&!e.isRead?1:0,a=it([e],n.items??[]).slice(0,xt),l=ce(e,n.activeFilter)?it([e],n.workingItems??[]):n.workingItems??[];return _({...n,unreadCount:Math.max(0,Number(n.unreadCount??0)+r),items:a,workingItems:l,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){_(R(),"notifications:reset")},subscribe(t){return m.subscribe((e,n)=>{t(e.modules?.notifications??R(),n)})}};function se(){m.get(st,void 0)===void 0&&_(R(),"notifications:init")}function _(t,e){m.patchState(st,le(t),e)}function R(){return{unreadCount:v.unreadCount,items:[],workingItems:[],nextCursor:v.nextCursor,activeFilter:v.activeFilter,isHydrated:v.isHydrated,isLoading:v.isLoading,isMarkingAllRead:v.isMarkingAllRead,markingIds:{},error:v.error,lastSyncedAt:v.lastSyncedAt,lastMutationAt:v.lastMutationAt}}function le(t={}){return{...R(),...t,unreadCount:Math.max(0,Number(t.unreadCount??0)),items:Y(t.items),workingItems:Y(t.workingItems),activeFilter:lt(t.activeFilter??"all"),markingIds:{...t.markingIds??{}}}}function Y(t=[]){return(Array.isArray(t)?t:[]).map(It).filter(e=>e.id!=="")}function It(t={}){let e=t.id??t.notification_id??"",n=t.data??t.data_json??{};return{id:String(e),type:String(t.type??"system_message"),title:String(t.title??""),body:String(t.body??""),data:pe(n)?n:{},linkUrl:t.linkUrl??t.link_url??null,iconKey:t.iconKey??t.icon_key??null,priority:t.priority??"normal",sourceType:t.sourceType??t.source_type??null,sourceId:t.sourceId??t.source_id??null,actorUserId:t.actorUserId??t.actor_user_id??null,isRead:!!(t.isRead??t.is_read??!1),readAt:t.readAt??t.read_at??null,createdAt:t.createdAt??t.created_at??null,expiresAt:t.expiresAt??t.expires_at??null}}function lt(t){return["all","unread","read"].includes(t)?t:"all"}function ce(t,e="all"){let n=lt(e);return n==="unread"?!t.isRead:n==="read"?t.isRead:!0}function it(t=[],e=[]){let n=new Set;return[...t,...e].filter(o=>{let i=String(o.id??"");return!i||n.has(i)?!1:(n.add(i),!0)})}function kt(t=[],e){let n=String(e);return(t??[]).some(o=>String(o.id)===n)}function At(t=[],e){let n=String(e);return(t??[]).some(o=>String(o.id)===n&&!o.isRead)}function ue(t,e){let n=String(e);return[...t.items??[],...t.workingItems??[]].find(o=>String(o.id)===n)??null}function q(t=[],e,n){let o=String(e);return(t??[]).map(i=>String(i.id)===o?{...i,isRead:!0,readAt:i.readAt??n}:i)}function rt(t=[],e){return(t??[]).map(n=>({...n,isRead:!0,readAt:n.readAt??e}))}function St(t={}){return!!(t.isMarkingAllRead||Object.keys(t.markingIds??{}).length)}function Et(t={},e={},n=!1){let o=at(t.unread_count,t.unreadCount,e.unreadCount,0);return n?Math.min(o,Number(e.unreadCount??0)):o}function Nt(t=[],e={},n=!1){if(!n)return t;if(e.isMarkingAllRead)return rt(t,F());let o=new Map;return[...e.items??[],...e.workingItems??[]].filter(i=>i?.isRead).forEach(i=>o.set(String(i.id),i.readAt??F())),t.map(i=>{let r=o.get(String(i.id));return r?{...i,isRead:!0,readAt:r}:i})}function at(...t){for(let e of t){let n=Number(e);if(Number.isFinite(n))return Math.max(0,n)}return 0}function pe(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)}function de(t){return t?.message??String(t||"Notifikasi gagal diproses.")}function F(){return new Date().toISOString()}var fe=45e3,H=45e3,W=null,V="",B=null,O=m,Ct=H,ct=!1,A={setSnapshot(t={}){return f.setSnapshot(t)},async loadSnapshot(t={},e={}){let{store:n=m,...o}=e;f.setLoading(!0);try{let i=await M.snapshot(t,o);return V=$(n.get?.("auth",null)),f.setSnapshot(i)}catch(i){throw f.setError(i),i}},async ensureSnapshot({force:t=!1,ttlMs:e=fe,store:n=m}={}){let o=n?.get?.("auth",null)??m.get("auth",null);if(!J(o))return f.snapshot();let i=$(o),r=f.get(),a=Number(r.lastSyncedAt??0),l=!!r.isHydrated&&V===i&&a>0&&Date.now()-a<e;return!t&&l?f.snapshot():(W&&V===i||(V=i,W=this.loadSnapshot({},{store:n}).catch(c=>(f.setError(c),f.snapshot())).finally(()=>{W=null})),W)},hydrate(t={},e={}){return f.hydrate(t,e)},async loadList(t={},e={}){return f.loadList(t,e)},async markRead(t,e={}){return f.markRead(t,e)},async markAllRead(t={}){return f.markAllRead(t)},pushNotification(t){return f.pushNotification(t)},reset(){f.reset()},snapshot(){return f.snapshot()},working(){return f.working()},subscribe(t){return f.subscribe(t)},startPolling({intervalMs:t=H,store:e=m,immediate:n=!1}={}){return O=e??m,Ct=me(t),ct=!0,!G(O)||j()?(this.stopPolling({keepEnabled:!0}),!1):(B!==null||(B=window.setInterval(()=>{this.pollSnapshot({store:O})},Ct),n&&this.pollSnapshot({store:O})),!0)},stopPolling({keepEnabled:t=!1}={}){B!==null&&(window.clearInterval(B),B=null),t||(ct=!1)},restartPolling(t={}){return this.stopPolling(),this.startPolling(t)},pollSnapshot({store:t=O}={}){return!G(t)||j()?Promise.resolve(f.snapshot()):this.ensureSnapshot({force:!0,store:t})},bindVisibilityLifecycle({store:t=m,intervalMs:e=H}={}){if(typeof document>"u")return()=>{};let n=()=>{if(j()){this.stopPolling({keepEnabled:!0});return}ct&&G(t)&&this.startPolling({store:t,intervalMs:e,immediate:!0})};return document.addEventListener("visibilitychange",n),()=>document.removeEventListener("visibilitychange",n)},bindAuthReset(t){let e=$(t?.get("auth",null));return t?.subscribe?.(n=>{let o=$(n.auth);e!==o&&(e=o,f.reset())})??(()=>{})},bindAuthLifecycle(t=m){let e=$(t?.get("auth",null));return t?.subscribe?.(n=>{let o=$(n.auth);e!==o&&(e=o,f.reset(),J(n.auth)&&this.ensureSnapshot({force:!0,store:t}))})??(()=>{})},bindRealtimeLifecycle(t=m,{intervalMs:e=H}={}){let n=[];n.push(this.bindAuthLifecycle(t)),n.push(this.bindVisibilityLifecycle({store:t,intervalMs:e})),G(t)&&!j()&&this.startPolling({store:t,intervalMs:e,immediate:!0});let o=t?.subscribe?.(i=>{if(!J(i.auth)){this.stopPolling();return}j()||this.startPolling({store:t,intervalMs:e,immediate:!0})})??null;return o&&n.push(o),()=>{n.splice(0).forEach(i=>i?.()),this.stopPolling()}}};function $(t=null){let e=t?.user?.id??t?.user?.user_id??"",n=t?.role??t?.user?.role??"public";return`${e}:${n}`}function J(t=null){let e=t?.role??t?.user?.role??"public",n=t?.user?.id??t?.user?.user_id??null;return!!(t?.isAuthenticated&&n&&e!=="public")}function G(t=m){return J(t?.get?.("auth",null)??m.get("auth",null))}function j(){return typeof document<"u"&&document.visibilityState==="hidden"}function me(t){let e=Number(t);return Number.isFinite(e)?Math.max(3e4,Math.min(e,6e4)):H}var be={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},he={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Lt({item:t={}}={}){let e=String(t.iconKey??t.icon_key??t.type??"system").trim()||"system",n=be[e]??"bell",o=he[e]??"blue",i=document.createElement("span");return i.className=`pb-notification-icon pb-notification-icon--${o}`,i.setAttribute("aria-hidden","true"),i.append(y(n,{className:"pb-notification-icon__svg"})),i}function z(t,e){let n=String(t??"").trim();if(!n)return;let o=n.startsWith("#")?n.slice(1):n,i=o.startsWith("/")?o:`/${o}`;if(typeof e=="function"){e(i);return}D(i)}function Mt({item:t={},onNavigate:e=null,onClose:n=null}={}){let o=document.createElement("article");o.className="pb-notification-item",o.id=`ntf_item_${_e(t.id)}`;let i=document.createElement("button");i.type="button",i.className="pb-notification-item__button",i.addEventListener("click",async()=>{let c=!Pt(t);try{c&&t.id&&await A.markRead(t.id);let s=t.linkUrl??t.link_url??"";s&&(n?.(),z(s,e))}catch(s){C(s.message||"Gagal menandai notifikasi.",{type:"error"})}});let r=document.createElement("span");r.className=Pt(t)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",r.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content",a.append(ut("h3",t.title||"Notifikasi"),ut("p",t.body||"Aktivitas baru tersedia."));let l=ut("span",ge(t.createdAt??t.created_at));return l.className="pb-notification-item__time",i.append(r,Lt({item:t}),a,l),o.append(i),o}function Pt(t={}){return!!(t.isRead??t.is_read)}function ge(t){if(!t)return"";let e=new Date(t).getTime();if(!Number.isFinite(e))return"";let n=Math.max(0,Math.floor((Date.now()-e)/1e3));if(n<60)return"Baru saja";let o=Math.floor(n/60);if(o<60)return`${o}m lalu`;let i=Math.floor(o/60);if(i<24)return`${i}j lalu`;let r=Math.floor(i/24);return r<7?`${r}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(e))}function ut(t,e){let n=document.createElement(t);return n.textContent=e??"",n}function _e(t){return String(t??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function $t({id:t="ntf_popover",open:e=!1,snapshot:n={},onClose:o=null,onNavigate:i=null}={}){let r=document.createElement("section");r.id=t,r.className=e?"pb-notification-popover is-open":"pb-notification-popover",r.hidden=!e,r.setAttribute("aria-hidden",e?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let l=document.createElement("section");l.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let s=document.createElement("button");s.type="button",s.className="pb-notification-popover__mark",s.textContent=n.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",s.disabled=!!(n.isMarkingAllRead||!Number(n.unreadCount??0)),s.addEventListener("click",async()=>{try{await A.markAllRead(),C("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(w){C(w.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),l.append(c,s);let u=document.createElement("section");u.className="pb-notification-popover__list";let p=Array.isArray(n.items)?n.items.slice(0,5):[];n.error?u.append(Rt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):p.length?p.forEach(w=>{u.append(Mt({item:w,onNavigate:i,onClose:o}))}):u.append(Rt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let b=document.createElement("button");b.type="button",b.className="pb-notification-popover__footer",b.addEventListener("click",()=>{o?.(),z("/notifications",i)});let g=document.createElement("span");return g.className="pb-notification-popover__footer-label",g.append(pt("bell","pb-notification-popover__footer-icon"),dt("span","Lihat semua notifikasi")),b.append(g,pt("chevronRight","pb-notification-popover__chevron")),r.append(a,l,u,b),r}function Rt({title:t,body:e,icon:n}){let o=document.createElement("section");return o.className="pb-notification-popover__state",o.append(pt(n,"pb-notification-popover__state-icon"),dt("h3",t),dt("p",e)),o}function pt(t,e){let n=document.createElement("span");return n.className=e,n.append(y(t,{className:"block h-4 w-4 leading-none"})),n}function dt(t,e){let n=document.createElement(t);return n.textContent=e??"",n}var zt="pb-notification-components-style",Tt="notification_overlay_root";function dn({idPrefix:t="ntf",onNavigate:e=null,compact:n=!1,subscribe:o=!0,withBackdrop:i=!1}={}){we();let r=document.createElement("section");r.className="pb-notification-bell",r.id=`${t}_notification_host`;let a=!1,l=!1,c=null,s=null,u=null,p=null,b=null,g=()=>{a&&(a=!1,Z(),U(),S())},w=()=>g(),S=()=>{if(l)return;if(Z(),U(),!m.get("auth",{})?.isAuthenticated){r.hidden=!0,r.classList.remove("is-open"),r.replaceChildren(),a=!1;return}r.hidden=!1,r.classList.toggle("is-open",a);let x=A.snapshot(),E=A.working(),P={...x,isMarkingAllRead:E.isMarkingAllRead},d=Number(P.unreadCount??0),N=`${t}_ntf_popover`,Vt=`${t}_ntf_backdrop`,h=document.createElement("button");if(h.id=`${t}_ntf_bell_button`,h.type="button",h.className=n?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",h.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),h.setAttribute("aria-haspopup","dialog"),h.setAttribute("aria-expanded",a?"true":"false"),h.setAttribute("aria-controls",N),h.addEventListener("click",()=>{a=!a,S()}),h.append(y("bell",{className:"pb-notification-bell__icon"})),d>0){let k=document.createElement("span");k.id=`${t}_ntf_bell_badge`,k.className=d>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",k.textContent=d>99?"99+":d>9?String(d):"",k.dataset.count=d>99?"99+":String(d),k.setAttribute("aria-label",`${d} notifikasi belum dibaca`),h.append(k)}let I=a?$t({id:N,open:a,snapshot:P,onClose:g,onNavigate:k=>z(k,e)}):null;i&&I?(I.classList.add("pb-notification-popover--portal"),r.replaceChildren(h),Yt(Vt,I,h),L({button:h,popover:I})):I?(r.replaceChildren(h,I),L({button:h,popover:I})):r.replaceChildren(h)};return o&&(c=A.subscribe(S)),S(),window.addEventListener("popstate",w),r.dispose=()=>{l=!0,Z(),U(),c?.(),window.removeEventListener("popstate",w)},r;function L({button:K,popover:x}){if(!a)return;let E=P=>{let d=P.target;d instanceof Node&&(x.contains(d)||K.contains(d)||g())};document.addEventListener("pointerdown",E,!0),s=()=>document.removeEventListener("pointerdown",E,!0)}function Z(){s?.(),s=null}function Yt(K,x,E){if(!a||!i||typeof document>"u"){U();return}let P=ye(),d=document.createElement("button");d.id=K,d.type="button",d.className="pb-notification-popover__backdrop is-open",d.hidden=!1,d.setAttribute("aria-hidden","true"),d.tabIndex=-1,d.addEventListener("click",g),P.append(d,x),p=d,b=x,Dt(E,x);let N=()=>Dt(E,x);window.addEventListener("resize",N,{passive:!0}),window.addEventListener("scroll",N,{passive:!0,capture:!0}),u=()=>{window.removeEventListener("resize",N),window.removeEventListener("scroll",N,{capture:!0})}}function U(){u?.(),u=null,p?.remove(),p=null,b?.remove(),b=null}}function ye(){let t=document.getElementById(Tt);return t||(t=document.createElement("div"),t.id=Tt,t.className="pb-notification-overlay-root",document.body.append(t),t)}function Dt(t,e){if(!t?.isConnected||!e?.isConnected)return;let n=t.getBoundingClientRect(),o=window.innerWidth||document.documentElement.clientWidth||0,i=window.innerHeight||document.documentElement.clientHeight||0,r=12,a=Math.min(340,o-r*2),l=n.left+n.width/2,c=Math.max(r,n.bottom+10),s=Math.max(r,o-r-a),u=n.right+4-a,p=u<r?s:Ft(u,r,s),b=Ft(p+a-l-6,14,Math.max(14,a-26)),g=Math.max(220,i-c-r);e.style.setProperty("--pb-notification-popover-top",`${Math.round(c)}px`),e.style.setProperty("--pb-notification-popover-left",`${Math.round(p)}px`),e.style.setProperty("--pb-notification-popover-width",`${Math.round(a)}px`),e.style.setProperty("--pb-notification-popover-max-height",`${Math.round(g)}px`),e.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(b)}px`)}function Ft(t,e,n){return Math.min(Math.max(t,e),n)}function we(){if(document.getElementById(zt))return;let t=document.createElement("style");t.id=zt,t.textContent=`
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
  `,document.head.append(t)}var Wt="pb-buyer-capsule-footer-style",Ot=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"catalog",label:"Katalog",icon:"carFront",path:"/"},{id:"favorites",label:"Favorit",icon:"heart",path:"/buyer/favorites"},{id:"history",label:"Riwayat",icon:"listCard",path:"/buyer/portfolio"},{id:"message",label:"Pesan",icon:"whatsapp",action:"whatsapp"}],yn="byr_favorites_section";function jt({activePath:t="/buyer",onNavigate:e=null,resolveCatalogTarget:n=()=>"/"}={}){ft();let o=document.createElement("nav");o.id="byr_mobile_footer_nav",o.className="byr-capsule-nav",o.dataset.ds="buyer.mobile.footer",o.setAttribute("aria-label","Navigasi buyer mobile");let i=document.createElement("section");return i.id="byr_mobile_footer_nav_container",i.className="byr-capsule-nav__bar",Ot.forEach(r=>{i.append(Ht({item:r,activePath:t,onNavigate:e,resolveCatalogTarget:n}))}),o.append(i),o}function Ht({item:t,activePath:e,onNavigate:n,resolveCatalogTarget:o,idPrefix:i="byr_nav_mobile"}){let r=Se(t,e,o),a=()=>t.id==="catalog"?o():t.path,l=t.action?document.createElement("button"):document.createElement("a");if(l.id=`${i}_${t.id}`,l.className=r?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",t.action)l.type="button";else{let u=a();u?l.href=t.id==="catalog"?u:`#${u}`:l.setAttribute("aria-disabled","true")}l.addEventListener("click",u=>{if(u.preventDefault(),t.action==="whatsapp"){Ae();return}let p=a();p&&n?.(p)}),r&&l.setAttribute("aria-current","page");let c=document.createElement("span");c.className="byr-capsule-nav__icon",c.append(y(t.icon));let s=document.createElement("span");return s.className="byr-capsule-nav__label",s.textContent=t.label,l.append(c,s),l.setAttribute("aria-label",t.label),l.title=t.label,l}function wn({activePath:t="",onNavigate:e=null,resolveCatalogTarget:n=()=>"/",className:o=""}={}){ft();let i=document.createElement("nav");return i.className=o,i.setAttribute("aria-label","Navigasi buyer"),Ot.forEach(r=>{i.append(Ht({item:r,activePath:t,onNavigate:e,resolveCatalogTarget:n,idPrefix:"byr_nav_header"}))}),i}var ve="byr-whatsapp-form-modal";function xe(){let t=navigator.userAgent||"";return/Android|iPhone|iPad|iPod|Mobile/i.test(t)||navigator.maxTouchPoints>1&&/Macintosh/i.test(t)}function ke(t,e,n){let o=!1,i=()=>{document.hidden&&(o=!0)};document.addEventListener("visibilitychange",i),window.addEventListener("pagehide",i),window.location.href=`whatsapp://send?phone=${t}&text=${encodeURIComponent(e)}`,window.setTimeout(()=>{document.removeEventListener("visibilitychange",i),window.removeEventListener("pagehide",i),!o&&!document.hidden&&(window.location.href=n)},1600)}function Ae(){ft();let t=gt().catch(()=>null),e=tt.isAuthenticated()?tt.user():null,n=document.createElement("form");n.id="byr_whatsapp_form",n.className="byr-wa-form",n.noValidate=!0;let o=Bt({id:"byr_whatsapp_name_input",label:"Nama",value:String(e?.name??e?.full_name??"").trim(),placeholder:"Nama Anda",autocomplete:"name"}),i=Bt({id:"byr_whatsapp_phone_input",label:"Nmr WA",value:String(e?.phone_number??e?.phone??"").trim(),placeholder:"Contoh: 0812 3456 7890",autocomplete:"tel",type:"tel",inputMode:"tel"}),r=document.createElement("p");r.id="byr_whatsapp_form_error",r.className="byr-wa-form__error",r.hidden=!0;let a=document.createElement("button");a.id="byr_whatsapp_submit_button",a.type="submit",a.className="byr-wa-form__submit",a.append(y("whatsapp"),document.createTextNode("Lanjut ke WhatsApp")),n.append(o.wrap,i.wrap,r,a),n.addEventListener("submit",async l=>{l.preventDefault();let c=o.input.value.trim(),s=i.input.value.replace(/[^\d]/g,""),u=c?s.length<9||s.length>15?"Nmr WA belum benar (9-15 angka).":"":"Nama wajib diisi.";if(r.textContent=u,r.hidden=!u,u){(c?i.input:o.input).focus();return}let p=xe(),b=p?null:window.open("","_blank"),g=await t,w=String(g?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!w){b?.close(),C("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}let S=["Halo, saya ingin bertanya tentang mobil di showroom Anda.","",`Nama: ${c}`,`Nmr WA: ${i.input.value.trim()}`].join(`
`),L=`https://wa.me/${w}?text=${encodeURIComponent(S)}`;ht({notify:!1}),p?ke(w,S,L):b?(b.opener=null,b.location.href=L):window.location.href=L}),bt(n,{key:ve,title:"Chat dengan Showroom",description:"Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",size:"sm",footer:null,panelId:"byr_whatsapp_modal_panel"}),requestAnimationFrame(()=>(o.input.value?i.input:o.input).focus())}function Bt({id:t,label:e,value:n="",placeholder:o="",autocomplete:i="",type:r="text",inputMode:a=""}){let l=document.createElement("label");l.className="byr-wa-form__field",l.htmlFor=t;let c=document.createElement("span");c.className="byr-wa-form__label",c.textContent=e;let s=document.createElement("input");return s.id=t,s.type=r,s.className="byr-wa-form__input",s.value=n,s.placeholder=o,i&&(s.autocomplete=i),a&&(s.inputMode=a),l.append(c,s),{wrap:l,input:s}}function Se(t,e,n=null){let o=String(e??"");return t.id==="home"?o==="/buyer":t.id==="favorites"?o==="/buyer/favorites":t.id==="history"?o==="/buyer/portfolio"||o.startsWith("/buyer/transactions"):t.id==="catalog"?o==="/"||o==="/buyer/cars"||Ee(o,n):!1}function Ee(t,e){try{let n=typeof e=="function"?e():"";if(!n)return!1;let o=i=>String(i||"/").replace(/\/+$/,"")||"/";return o(new URL(n,window.location.origin).pathname)===o(t)}catch{return!1}}function ft(){if(document.getElementById(Wt))return;let t=document.createElement("style");t.id=Wt,t.textContent=`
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
  `,document.head.append(t)}var Ut="pb-account-mobile-footer-nav-style",Kt=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"portfolio",label:"Portofolio",icon:"dashboard",path:"/buyer/portfolio"},{id:"catalog",label:"Katalog",icon:"carb",path:"/",featured:!0},{id:"notifications",label:"Notif",icon:"bell",path:"/notifications"},{id:"profile",label:"Profil",icon:"user",path:"/profile"}];function Sn({items:t=Kt,activePath:e="/buyer",onNavigate:n=null,resolveCatalogTarget:o=mt}={}){if(t===Kt)return jt({activePath:e,onNavigate:n,resolveCatalogTarget:o});Ie();let i=document.createElement("nav");i.id="byr_mobile_footer_nav",i.className="account-mobile-footer account-mobile-footer--buyer",i.dataset.ds="buyer.mobile.footer",i.setAttribute("aria-label","Navigasi buyer mobile");let r=document.createElement("section");r.className="account-mobile-footer__shell";let a=document.createElement("section");a.className="account-mobile-footer__bar";let l=document.createElement("section");l.id="byr_mobile_footer_nav_container",l.className="account-mobile-footer__items";let c=document.createElement("section");return c.className="account-mobile-footer__center",t.forEach(s=>{if(s.featured){c.append(qt({item:s,activePath:e,onNavigate:n,resolveCatalogTarget:o}));let u=document.createElement("span");u.className="account-mobile-footer__spacer",u.setAttribute("aria-hidden","true"),l.append(u);return}l.append(qt({item:s,activePath:e,onNavigate:n,resolveCatalogTarget:o}))}),r.append(a,l,c),i.append(r),i}function qt({item:t,activePath:e,onNavigate:n,resolveCatalogTarget:o}){let i=Ne(t,e),r=t.disabled?document.createElement("button"):document.createElement("a");r.id=`byr_nav_mobile_${t.id}`;let a=()=>t.id==="catalog"?o():t.path,l=a();r.className=t.featured?"account-mobile-footer__action":i?"account-mobile-footer__item account-mobile-footer__item--active":"account-mobile-footer__item",t.disabled?(r.type="button",r.disabled=!0,r.setAttribute("aria-disabled","true"),r.classList.add("account-mobile-footer__item--disabled")):(l?r.href=t.id==="catalog"?l:`#${l}`:r.setAttribute("aria-disabled","true"),r.addEventListener("click",u=>{u.preventDefault();let p=a();p&&n?.(p)})),i&&r.setAttribute("aria-current","page");let c=document.createElement("span");c.className=t.featured?"account-mobile-footer__action-icon":"account-mobile-footer__icon",c.append(y(t.icon,{className:"account-mobile-footer__svg"})),r.append(c);let s=document.createElement("span");return s.className=t.featured?"account-mobile-footer__action-label text-[#ff6600] mt-3":"account-mobile-footer__label",s.textContent=t.label,r.append(s),r.setAttribute("aria-label",t.label),r.title=t.label,r}function Ne(t,e){let n=String(e??"");return t.path==="/buyer"?n==="/buyer":t.path==="/buyer/portfolio"?n==="/buyer/portfolio"||n.startsWith("/buyer/transactions"):t.path==="/"?n==="/"||t.id==="catalog"&&n==="/buyer/cars":n.startsWith(t.path)}function Ie(){if(document.getElementById(Ut))return;let t=document.createElement("style");t.id=Ut,t.textContent=`
    .account-mobile-footer {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      z-index: 58;
      display: block;
      padding: 0 0 env(safe-area-inset-bottom, 0px);
      pointer-events: none;
    }

    .account-mobile-footer__shell {
      position: relative;
      width: 100%;
      height: 6.7rem;
      margin: 0;
      pointer-events: auto;
    }

    .account-mobile-footer__bar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 5.55rem;
      border: 1px solid color-mix(in srgb, var(--pb-border) 72%, transparent);
      border-right: 0;
      border-left: 0;
      border-bottom: 0;
      border-radius: 1.65rem 1.65rem 0 0;
      background:
        radial-gradient(circle at 50% -24px, transparent 0 3.25rem, rgba(255, 255, 255, 0.94) 3.28rem),
        linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(248, 250, 252, 0.94));
      box-shadow: 0 -18px 42px rgba(15, 23, 42, 0.16);
      backdrop-filter: blur(18px) saturate(1.15);
      -webkit-backdrop-filter: blur(18px) saturate(1.15);
    }

    .account-mobile-footer__items {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 2;
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
      height: 5.55rem;
      padding: 0 max(0.7rem, env(safe-area-inset-left, 0px)) 0 max(0.7rem, env(safe-area-inset-right, 0px));
    }

    .account-mobile-footer__item {
      display: grid;
      min-width: 0;
      min-height: 4.35rem;
      place-items: center;
      align-content: center;
      gap: 0.28rem;
      border: 0;
      border-radius: 1.1rem;
      background: transparent;
      color: #334155;
      text-decoration: none;
      cursor: pointer;
      transition: color 160ms ease, background 160ms ease;
    }

    .account-mobile-footer__item .account-mobile-footer__icon,
    .account-mobile-footer__item .account-mobile-footer__label,
    .account-mobile-footer__item .account-mobile-footer__svg,
    .account-mobile-footer__action .account-mobile-footer__action-label {
      opacity: 1;
      visibility: visible;
    }

    .account-mobile-footer__item:hover,
    .account-mobile-footer__item--active {
      color: var(--pb-brand-primary);
    }

    .account-mobile-footer__item--disabled {
      cursor: not-allowed;
      color: #64748b;
      opacity: 1;
    }

    .account-mobile-footer__icon,
    .account-mobile-footer__action-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      line-height: 1;
    }

    .account-mobile-footer__icon {
      width: 2rem;
      height: 2rem;
      font-size: 1.28rem;
    }

    .account-mobile-footer__label,
    .account-mobile-footer__action-label {
      display: block;
      width: 100%;
      overflow: hidden;
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 0.68rem;
      font-weight: 800;
      line-height: 1.05;
      letter-spacing: 0;
      color: inherit;
      opacity: 1;
      visibility: visible;
    }

    .account-mobile-footer__spacer {
      display: block;
      min-width: 0;
    }

    .account-mobile-footer__center {
      position: absolute;
      left: 50%;
      top: 0;
      z-index: 3;
      transform: translate(-50%, -0.05rem);
    }

    .account-mobile-footer__action {
      display: grid;
      width: 4.1rem;
      min-height: 5.15rem;
      align-items: center;
      justify-content: center;
      justify-items: center;
      // align-content: start;
      gap: 0.24rem;
      border: 0;
      border-radius: 1.3rem;
      background: transparent;
      color: #fff;
      text-decoration: none;
      transition: filter 160ms ease, transform 160ms ease;
    }

    .account-mobile-footer__action:hover {
      filter: brightness(0.96);
      transform: translateY(-1px);
    }

    .account-mobile-footer__action-icon {
      width: 3.35rem;
      height: 3.35rem;
      border-radius: 999px;
      background: linear-gradient(135deg, var(--pb-btn-primary-from), var(--pb-btn-primary-to));
      color: #fff;
      font-size: 1.75rem;
      box-shadow: 0 18px 34px rgba(30,129,176, 0.34);
      outline: 8px solid rgba(255, 255, 255, 0.95);
    }

    .account-mobile-footer__action-label {
      width: 4.1rem;
      color: #334155;
    }

    .account-mobile-footer__svg {
      display: block;
      color: currentColor;
      line-height: 1;
    }

    .account-mobile-footer--buyer .account-mobile-footer__shell {
      height: 5.65rem;
    }

    .account-mobile-footer--buyer .account-mobile-footer__bar {
      height: 4.65rem;
      border-radius: 1.35rem 1.35rem 0 0;
      background:
        radial-gradient(circle at 50% -18px, transparent 0 2.7rem, rgba(255, 255, 255, 0.94) 2.73rem),
        linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(248, 250, 252, 0.94));
      box-shadow: 0 -14px 32px rgba(15, 23, 42, 0.14);
      backdrop-filter: blur(14px) saturate(1.1);
      -webkit-backdrop-filter: blur(14px) saturate(1.1);
    }

    .account-mobile-footer--buyer .account-mobile-footer__items {
      height: 4.65rem;
      padding: 0 max(0.55rem, env(safe-area-inset-left, 0px)) 0 max(0.55rem, env(safe-area-inset-right, 0px));
    }

    .account-mobile-footer--buyer .account-mobile-footer__item {
      min-height: 3.55rem;
      gap: 0.2rem;
      border-radius: 0.9rem;
    }

    .account-mobile-footer--buyer .account-mobile-footer__icon {
      width: 1.55rem;
      height: 1.55rem;
      font-size: 1rem;
    }

    .account-mobile-footer--buyer .account-mobile-footer__label,
    .account-mobile-footer--buyer .account-mobile-footer__action-label {
      font-size: 0.58rem;
      font-weight: 760;
      line-height: 1;
    }

    .account-mobile-footer--buyer .account-mobile-footer__center {
      transform: translate(-50%, -0.03rem);
    }

    .account-mobile-footer--buyer .account-mobile-footer__action {
      width: 3.45rem;
      min-height: 4.35rem;
      gap: 0.18rem;
      border-radius: 1rem;
    }

    .account-mobile-footer--buyer .account-mobile-footer__action-icon {
      width: 2.75rem;
      height: 2.75rem;
      font-size: 1.42rem;
      box-shadow: 0 14px 26px rgba(30,129,176, 0.3);
      outline: 6px solid rgba(255, 255, 255, 0.95);
    }

    .account-mobile-footer--buyer .account-mobile-footer__action-label {
      width: 3.45rem;
    }

    @media (min-width: 768px) {
      .account-mobile-footer {
        display: none;
      }
    }
  `,document.head.append(t)}export{Le as a,D as b,Re as c,vt as d,v as e,A as f,Lt as g,z as h,dn as i,yn as j,wn as k,Kt as l,Sn as m};
