import{a as X,e as tt,g as m,k as ft,l as ht,n as _,p as bt,r as et,s as gt,v as R,y as k}from"./chunk-RCOSND6F.js";import{c as z}from"./chunk-DJQM5VBU.js";function Gt(t,n){return t[n]||t.default||null}function yt(t){return new Set(Object.values(t))}function Pe({locationRef:t=window.location,windowRef:n=window}={}){let e=_t({locationRef:t}),o=()=>_t({locationRef:t});return n.addEventListener("popstate",o),{redirected:e,dispose:()=>n.removeEventListener("popstate",o)}}function _t({locationRef:t=window.location}={}){let n=X();if(!n.default)return!1;let e=tt(t.hostname||t.host);if(!yt(n).has(e))return!1;let o=ie(t);if(o==="/admin/tasks")return t.replace(`${t.protocol}//${n.default}/tasks`),!0;let i=ee(n,e);if(o==="/"&&i!==null)return nt(t,e,i),!0;let r=vt(n,e);if(r&&Xt({locationRef:t,path:o,host:e,role:r}))return!0;let a=ot(o,{locationRef:t,peta:n,currentHost:e});return a?(t.replace(a),!0):!1}function ot(t,{locationRef:n=window.location,peta:e=X(),currentHost:o=tt(n.hostname||n.host)}={}){if(!e.default||!yt(e).has(o))return null;let i=t.startsWith("/")?t:`/${t}`;if(i==="/admin/tasks")return`${n.protocol}//${e.default}/tasks`;let r=vt(e,o);if(r)return Qt(r,i)||Zt(r,i)||te(i)?null:`${n.protocol}//${e.default}${i}`;let a=ne(i),l=a?Gt(e,a):null;return!l||l===o?null:`${n.protocol}//${l}${i}`}function nt(t,n,e){t.replace(`${t.protocol}//${n}${e}`)}function vt(t,n){return Object.keys(t).find(e=>e!=="default"&&t[e]===n)??null}var Jt={admin:["/admin","/super-admin"],seller:["/seller"],buyer:["/buyer"],affiliate:["/affiliate"]};function Qt(t,n){return(Jt[t]??[]).some(e=>n===e||n.startsWith(`${e}/`))}function Zt(t,n){return n===`/login/${t}`||n===`/google-login/${t}`}function Xt({locationRef:t,path:n,host:e,role:o}){if(n.startsWith("/google-login/")){let i=`/google-login/${o}`;return n!==i?(nt(t,e,i),!0):!1}return n.startsWith("/login/")&&n!==`/login/${o}`?(nt(t,e,`/login/${o}`),!0):!1}function te(t){return t==="/profile"||t.startsWith("/profile/")||t==="/notifications"||t.startsWith("/notifications/")}function ee(t,n){return t.admin&&n===t.admin?"/admin":t.seller&&n===t.seller?"/seller":t.affiliate&&n===t.affiliate?"/login/affiliate":t.buyer&&n===t.buyer?"/buyer":null}function ne(t){return t==="/admin"||t.startsWith("/admin/")||t==="/super-admin"||t.startsWith("/super-admin/")?"admin":t==="/seller"||t.startsWith("/seller/")?"seller":t==="/affiliate"||t.startsWith("/affiliate/")||t==="/login/affiliate"?"affiliate":t==="/buyer"||t.startsWith("/buyer/")?"buyer":t.startsWith("/google-login/")||t.startsWith("/login/")?oe(t):null}function oe(t){let n=t.split("/")[2]||"";return n==="admin"?"admin":n==="seller"?"seller":n==="affiliate"?"affiliate":n==="buyer"?"buyer":null}function ie(t){let e=`/${String(t.pathname||"/").replace(/^\/?/,"")}`;return e==="/"?"/":e.replace(/\/$/,"")}function T(t){let n=re(t),e=ot(n);if(e){window.location.replace(e);return}let o=window.location.pathname+window.location.search;n!==o&&(window.history.pushState(null,"",n),window.dispatchEvent(new PopStateEvent("popstate")))}function re(t){let n=String(t??"").replace(/^#/,"");return n.startsWith("/")?n:`/${n}`}function Te(t=document){let n=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let o=e.target.closest?.("a[href]");if(!o||o.target&&o.target!=="_self"||o.hasAttribute("download"))return;let i=o.getAttribute("href")||"";if(i.startsWith("#/")){e.preventDefault(),T(i);return}if(i===""||i==="#"){e.preventDefault();return}let r;try{r=new URL(o.href,window.location.href)}catch{return}r.origin!==window.location.origin||r.pathname===window.location.pathname&&r.search===window.location.search&&r.hash||(e.preventDefault(),T(r.pathname+r.search))};return t.addEventListener("click",n),()=>t.removeEventListener("click",n)}var wt=class{constructor({outlet:n,store:e,preloadManager:o,bus:i,notFound:r=null,guard:a=null,resolveMissing:l=null,resolveArea:c=null}={}){this.routes=[],this.resolveMissing=l,this.resolveArea=c,this.outletResolver=n,this.store=e,this.preloadManager=o,this.bus=i,this.notFound=r,this.guard=a,this.activePage=null,this.jalurTampil=null,this.gulirDitahan=!1,this.handleChange=this.handleChange.bind(this)}add(n){return this.routes.push({...n,pattern:n.pattern??this.compile(n.path)}),this}start(){return"scrollRestoration"in window.history&&(window.history.scrollRestoration="manual"),window.addEventListener("popstate",this.handleChange),this.handleChange(),()=>this.dispose()}navigate(n){T(n)}async handleChange(){let n=this.location(),e=this.match(n.path);if(!e&&typeof this.resolveMissing=="function")try{await this.resolveMissing(n.path)&&(e=this.match(n.path))}catch(f){console.error("Gagal memuat modul rute secara malas.",f)}let o=e?.route??null,i=e?.params??{},r=this.guard?.({route:o,params:i,location:n,router:this,store:this.store,bus:this.bus})??{type:"allow",route:o},a=r.route??o,l=r.params??i;if(r.type==="redirect"){await this.leaveActivePage(),this.bus?.emit("route:guard-redirect",{...r.meta,toPath:r.path}),this.navigate(r.path);return}let c=a?null:this.resolveArea?.(n.path)??null,s={name:a?.name??null,path:n.path,params:l,query:n.query,route:a,requestedRoute:o,area:c,access:r,store:this.store,router:this,bus:this.bus};await this.ensureRoleSnapshot(a),await this.leaveActivePage(),this.store.patchState("app.currentRoute",{name:s.name,path:s.path,params:s.params,query:s.query,route:a?{name:a.name,path:a.path,shell:a.shell??"public",role:a.role??"public",workingStateKey:a.workingStateKey??null}:c?{name:null,path:n.path,shell:c.shell??"app",role:c.role??"public",workingStateKey:null}:null},"route:change"),this.bus?.emit("route:change",s);let u=this.jalurTampil!==n.path;if(this.jalurTampil=n.path,this.gulirDitahan=!1,!a){await this.mountPage(this.notFound(s),s),this.pulangkanGulir(u),this.bus?.emit("route:mounted",s);return}a.workingStateKey&&this.store.destroyWorkingState(a.workingStateKey),await this.mountPage(a.page(s),s),this.pulangkanGulir(u),this.bus?.emit("route:mounted",s),this.preloadManager?.hydrateRoute(a,s).then(()=>this.activePage?.__routeName===a.name?this.call(this.activePage,"hydrate",s):null).catch(f=>this.bus?.emit("route:hydrate-error",{error:f,route:a,context:s}))}pulangkanGulir(n){let e=this.gulirDitahan;this.gulirDitahan=!1,!(!n||e)&&window.scrollTo({top:0,left:0,behavior:"instant"})}tahanGulirSekali(){this.gulirDitahan=!0}async leaveActivePage(){this.activePage&&(await this.call(this.activePage,"unmount"),await this.call(this.activePage,"dispose"),this.activePage.__workingStateKey&&this.store.destroyWorkingState(this.activePage.__workingStateKey),this.activePage=null)}async mountPage(n,e){let o=this.outlet(),i=ae(n);i.__workingStateKey=e.route?.workingStateKey??null,i.__routeName=e.route?.name??null,this.activePage=i,await this.call(i,"bootstrap",e);let r=await i.mount(e);o.replaceChildren(r),await this.call(i,"bindEvents",e)}async ensureRoleSnapshot(n){let e=n?.role??"public";return!this.preloadManager||e==="public"?null:this.preloadManager.boot(e)}async call(n,e,o={}){typeof n?.[e]=="function"&&await n[e](o)}outlet(){return typeof this.outletResolver=="function"?this.outletResolver():this.outletResolver}location(){let n=window.location.pathname||"/",e=window.location.search.replace(/^\?/,"");return{path:this.normalize(n),query:Object.fromEntries(new URLSearchParams(e))}}match(n){for(let e of this.routes){let o=n.match(e.pattern);if(o)return{route:e,params:o.groups??{}}}return null}compile(n){let e=this.normalize(n),o=[],i=e.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,(r,a)=>(o.push(a),`__PARAM_${o.length-1}__`)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/__PARAM_(\d+)__/g,(r,a)=>`(?<${o[Number(a)]}>[^/]+)`);return new RegExp(`^${i}$`)}normalize(n){let e=`/${String(n||"/").replace(/^#?\/?/,"")}`;return e==="/"?"/":e.replace(/\/$/,"")}dispose(){window.removeEventListener("popstate",this.handleChange),this.leaveActivePage()}};function ae(t){return t instanceof Node?{mount:()=>t,hydrate:()=>{},bindEvents:()=>{},unmount:()=>{},dispose:()=>{}}:t}var L={async snapshot(t={},n={}){let e=await z.get(`/notifications/snapshot${et(t)}`,n);return{unread_count:e.data?.unread_count??0,items:e.data?.items??[]}},async list(t={},n={}){let e=await z.get(`/notifications${et(t)}`,n);return{items:e.data?.items??[],next_cursor:e.data?.next_cursor??null,unread_count:e.data?.unread_count??0}},async markRead(t,n={}){let e=await z.post(`/notifications/${encodeURIComponent(t)}/read`,{},n);return{id:e.data?.id??t,is_read:!!e.data?.is_read,read_at:e.data?.read_at??null,unread_count:e.data?.unread_count??0}},async markAllRead(t={}){let n=await z.post("/notifications/read-all",{},t);return{updated_count:n.data?.updated_count??0,unread_count:n.data?.unread_count??0}}};var st="modules.notifications",xt=5,y=Object.freeze({unreadCount:0,items:[],workingItems:[],nextCursor:null,activeFilter:"all",isHydrated:!1,isLoading:!1,isMarkingAllRead:!1,markingIds:{},error:null,lastSyncedAt:null,lastMutationAt:null}),d={get(){return se(),m.get(st,M())},snapshot(){let t=this.get();return{unreadCount:t.unreadCount??0,items:t.items??[],isHydrated:!!t.isHydrated,isLoading:!!t.isLoading,error:t.error??null}},working(){let t=this.get();return{unreadCount:t.unreadCount??0,workingItems:t.workingItems??[],nextCursor:t.nextCursor??null,activeFilter:t.activeFilter??"all",isLoading:!!t.isLoading,isMarkingAllRead:!!t.isMarkingAllRead,markingIds:t.markingIds??{},error:t.error??null}},setSnapshot(t={}){let n=this.get(),e=At(n),o=It(V(t.items).slice(0,xt),n,e);return b({...n,unreadCount:Et(t,n,e),items:o,isHydrated:!0,isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:snapshot-set"),this.snapshot()},hydrate(t={},{append:n=!1,filter:e=null}={}){let o=this.get(),i=At(o),r=V(t.items),a=n?it(o.workingItems??[],r):r,l=It(a,o,i);return b({...o,unreadCount:Et(t,o,i),workingItems:l,nextCursor:t.next_cursor??t.nextCursor??null,activeFilter:e??o.activeFilter??"all",isLoading:!1,error:null,lastSyncedAt:Date.now()},"notifications:hydrate"),this.working()},async loadList(t={},n={}){let e=lt(t.status??this.get().activeFilter??"all"),o=t.cursor??null;this.setLoading(!0);try{let i=await L.list({...t,status:e},n);return this.hydrate(i,{append:!!o,filter:e})}catch(i){throw this.setError(i),i}},setLoading(t){b({...this.get(),isLoading:!!t},"notifications:loading")},setError(t){b({...this.get(),isLoading:!1,isMarkingAllRead:!1,error:de(t)},"notifications:error")},applyMarkRead(t,n=D()){let e=this.get(),o=String(t),i=St(e.items,o)||St(e.workingItems,o);b({...e,unreadCount:i?Math.max(0,Number(e.unreadCount??0)-1):Number(e.unreadCount??0),items:q(e.items,o,n),workingItems:q(e.workingItems,o,n),markingIds:{...e.markingIds??{},[o]:!0},error:null,lastMutationAt:Date.now()},"notifications:mark-read-optimistic")},completeMarkRead(t,n={}){let e=this.get(),o=String(t),i={...e.markingIds??{}};delete i[o];let r=n.read_at??n.readAt??D();return b({...e,unreadCount:at(n.unread_count,n.unreadCount,e.unreadCount,0),items:q(e.items,o,r),workingItems:q(e.workingItems,o,r),markingIds:i,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-read-complete"),this.get()},async markRead(t,n={}){let e=String(t??"");if(!e)return this.get();let o=this.get();if(ue(o,e)?.isRead)return o;this.applyMarkRead(e);try{let r=await L.markRead(e,n);return this.completeMarkRead(e,r)}catch(r){throw this.restore(o,"notifications:mark-read-rollback"),this.setError(r),r}},applyMarkAllRead(t=D()){let n=this.get();b({...n,unreadCount:0,items:rt(n.items,t),workingItems:rt(n.workingItems,t),isMarkingAllRead:!0,markingIds:{},error:null,lastMutationAt:Date.now()},"notifications:mark-all-optimistic")},completeMarkAllRead(t={}){let n=this.get();return b({...n,unreadCount:at(t.unread_count,t.unreadCount,0),isMarkingAllRead:!1,error:null,lastSyncedAt:Date.now(),lastMutationAt:Date.now()},"notifications:mark-all-complete"),this.get()},async markAllRead(t={}){let n=this.get();this.applyMarkAllRead();try{let e=await L.markAllRead(t);return this.completeMarkAllRead(e)}catch(e){throw this.restore(n,"notifications:mark-all-rollback"),this.setError(e),e}},restore(t,n="notifications:rollback"){b(t??M(),n)},pushNotification(t){let n=Nt(t);if(!n.id)return this.get();let e=this.get(),o=kt(e.items,n.id),i=kt(e.workingItems,n.id),r=!o&&!i&&!n.isRead?1:0,a=it([n],e.items??[]).slice(0,xt),l=ce(n,e.activeFilter)?it([n],e.workingItems??[]):e.workingItems??[];return b({...e,unreadCount:Math.max(0,Number(e.unreadCount??0)+r),items:a,workingItems:l,error:null,lastSyncedAt:Date.now()},"notifications:push"),this.get()},reset(){b(M(),"notifications:reset")},subscribe(t){return m.subscribe((n,e)=>{t(n.modules?.notifications??M(),e)})}};function se(){m.get(st,void 0)===void 0&&b(M(),"notifications:init")}function b(t,n){m.patchState(st,le(t),n)}function M(){return{unreadCount:y.unreadCount,items:[],workingItems:[],nextCursor:y.nextCursor,activeFilter:y.activeFilter,isHydrated:y.isHydrated,isLoading:y.isLoading,isMarkingAllRead:y.isMarkingAllRead,markingIds:{},error:y.error,lastSyncedAt:y.lastSyncedAt,lastMutationAt:y.lastMutationAt}}function le(t={}){return{...M(),...t,unreadCount:Math.max(0,Number(t.unreadCount??0)),items:V(t.items),workingItems:V(t.workingItems),activeFilter:lt(t.activeFilter??"all"),markingIds:{...t.markingIds??{}}}}function V(t=[]){return(Array.isArray(t)?t:[]).map(Nt).filter(n=>n.id!=="")}function Nt(t={}){let n=t.id??t.notification_id??"",e=t.data??t.data_json??{};return{id:String(n),type:String(t.type??"system_message"),title:String(t.title??""),body:String(t.body??""),data:pe(e)?e:{},linkUrl:t.linkUrl??t.link_url??null,iconKey:t.iconKey??t.icon_key??null,priority:t.priority??"normal",sourceType:t.sourceType??t.source_type??null,sourceId:t.sourceId??t.source_id??null,actorUserId:t.actorUserId??t.actor_user_id??null,isRead:!!(t.isRead??t.is_read??!1),readAt:t.readAt??t.read_at??null,createdAt:t.createdAt??t.created_at??null,expiresAt:t.expiresAt??t.expires_at??null}}function lt(t){return["all","unread","read"].includes(t)?t:"all"}function ce(t,n="all"){let e=lt(n);return e==="unread"?!t.isRead:e==="read"?t.isRead:!0}function it(t=[],n=[]){let e=new Set;return[...t,...n].filter(o=>{let i=String(o.id??"");return!i||e.has(i)?!1:(e.add(i),!0)})}function kt(t=[],n){let e=String(n);return(t??[]).some(o=>String(o.id)===e)}function St(t=[],n){let e=String(n);return(t??[]).some(o=>String(o.id)===e&&!o.isRead)}function ue(t,n){let e=String(n);return[...t.items??[],...t.workingItems??[]].find(o=>String(o.id)===e)??null}function q(t=[],n,e){let o=String(n);return(t??[]).map(i=>String(i.id)===o?{...i,isRead:!0,readAt:i.readAt??e}:i)}function rt(t=[],n){return(t??[]).map(e=>({...e,isRead:!0,readAt:e.readAt??n}))}function At(t={}){return!!(t.isMarkingAllRead||Object.keys(t.markingIds??{}).length)}function Et(t={},n={},e=!1){let o=at(t.unread_count,t.unreadCount,n.unreadCount,0);return e?Math.min(o,Number(n.unreadCount??0)):o}function It(t=[],n={},e=!1){if(!e)return t;if(n.isMarkingAllRead)return rt(t,D());let o=new Map;return[...n.items??[],...n.workingItems??[]].filter(i=>i?.isRead).forEach(i=>o.set(String(i.id),i.readAt??D())),t.map(i=>{let r=o.get(String(i.id));return r?{...i,isRead:!0,readAt:r}:i})}function at(...t){for(let n of t){let e=Number(n);if(Number.isFinite(e))return Math.max(0,e)}return 0}function pe(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)}function de(t){return t?.message??String(t||"Notifikasi gagal diproses.")}function D(){return new Date().toISOString()}var me=45e3,H=45e3,F=null,G="",B=null,W=m,Ct=H,ct=!1,S={setSnapshot(t={}){return d.setSnapshot(t)},async loadSnapshot(t={},n={}){let{store:e=m,...o}=n;d.setLoading(!0);try{let i=await L.snapshot(t,o);return G=P(e.get?.("auth",null)),d.setSnapshot(i)}catch(i){throw d.setError(i),i}},async ensureSnapshot({force:t=!1,ttlMs:n=me,store:e=m}={}){let o=e?.get?.("auth",null)??m.get("auth",null);if(!Q(o))return d.snapshot();let i=P(o),r=d.get(),a=Number(r.lastSyncedAt??0),l=!!r.isHydrated&&G===i&&a>0&&Date.now()-a<n;return!t&&l?d.snapshot():(F&&G===i||(G=i,F=this.loadSnapshot({},{store:e}).catch(c=>(d.setError(c),d.snapshot())).finally(()=>{F=null})),F)},hydrate(t={},n={}){return d.hydrate(t,n)},async loadList(t={},n={}){return d.loadList(t,n)},async markRead(t,n={}){return d.markRead(t,n)},async markAllRead(t={}){return d.markAllRead(t)},pushNotification(t){return d.pushNotification(t)},reset(){d.reset()},snapshot(){return d.snapshot()},working(){return d.working()},subscribe(t){return d.subscribe(t)},startPolling({intervalMs:t=H,store:n=m,immediate:e=!1}={}){return W=n??m,Ct=fe(t),ct=!0,!J(W)||O()?(this.stopPolling({keepEnabled:!0}),!1):(B!==null||(B=window.setInterval(()=>{this.pollSnapshot({store:W})},Ct),e&&this.pollSnapshot({store:W})),!0)},stopPolling({keepEnabled:t=!1}={}){B!==null&&(window.clearInterval(B),B=null),t||(ct=!1)},restartPolling(t={}){return this.stopPolling(),this.startPolling(t)},pollSnapshot({store:t=W}={}){return!J(t)||O()?Promise.resolve(d.snapshot()):this.ensureSnapshot({force:!0,store:t})},bindVisibilityLifecycle({store:t=m,intervalMs:n=H}={}){if(typeof document>"u")return()=>{};let e=()=>{if(O()){this.stopPolling({keepEnabled:!0});return}ct&&J(t)&&this.startPolling({store:t,intervalMs:n,immediate:!0})};return document.addEventListener("visibilitychange",e),()=>document.removeEventListener("visibilitychange",e)},bindAuthReset(t){let n=P(t?.get("auth",null));return t?.subscribe?.(e=>{let o=P(e.auth);n!==o&&(n=o,d.reset())})??(()=>{})},bindAuthLifecycle(t=m){let n=P(t?.get("auth",null));return t?.subscribe?.(e=>{let o=P(e.auth);n!==o&&(n=o,d.reset(),Q(e.auth)&&this.ensureSnapshot({force:!0,store:t}))})??(()=>{})},bindRealtimeLifecycle(t=m,{intervalMs:n=H}={}){let e=[];e.push(this.bindAuthLifecycle(t)),e.push(this.bindVisibilityLifecycle({store:t,intervalMs:n})),J(t)&&!O()&&this.startPolling({store:t,intervalMs:n,immediate:!0});let o=t?.subscribe?.(i=>{if(!Q(i.auth)){this.stopPolling();return}O()||this.startPolling({store:t,intervalMs:n,immediate:!0})})??null;return o&&e.push(o),()=>{e.splice(0).forEach(i=>i?.()),this.stopPolling()}}};function P(t=null){let n=t?.user?.id??t?.user?.user_id??"",e=t?.role??t?.user?.role??"public";return`${n}:${e}`}function Q(t=null){let n=t?.role??t?.user?.role??"public",e=t?.user?.id??t?.user?.user_id??null;return!!(t?.isAuthenticated&&e&&n!=="public")}function J(t=m){return Q(t?.get?.("auth",null)??m.get("auth",null))}function O(){return typeof document<"u"&&document.visibilityState==="hidden"}function fe(t){let n=Number(t);return Number.isFinite(n)?Math.max(3e4,Math.min(n,6e4)):H}var he={payment:"creditCard",transaction:"shoppingBag",message:"message",offer:"tag",security:"shield",commission:"commission",settlement:"wallet",inspection:"clipboard",listing:"car",system:"bell",transaction_paid:"creditCard",transaction_new:"shoppingBag",transaction_processing:"shoppingBag",transaction_completed:"circleCheck",message_new:"message",security_alert:"shield",commission_accrued:"commission",settlement_paid:"wallet",inspection_needed:"clipboard",listing_approved:"car",listing_rejected:"triangleWarning",system_message:"bell"},be={payment:"blue",transaction:"red",message:"blue",offer:"green",security:"purple",commission:"green",settlement:"green",inspection:"blue",listing:"blue",system:"blue",transaction_paid:"blue",transaction_new:"red",transaction_processing:"red",transaction_completed:"green",message_new:"blue",security_alert:"purple",commission_accrued:"green",settlement_paid:"green",inspection_needed:"blue",listing_approved:"green",listing_rejected:"red",system_message:"blue"};function Rt({item:t={}}={}){let n=String(t.iconKey??t.icon_key??t.type??"system").trim()||"system",e=he[n]??"bell",o=be[n]??"blue",i=document.createElement("span");return i.className=`pb-notification-icon pb-notification-icon--${o}`,i.setAttribute("aria-hidden","true"),i.append(_(e,{className:"pb-notification-icon__svg"})),i}function $(t,n){let e=String(t??"").trim();if(!e)return;let o=e.startsWith("#")?e.slice(1):e,i=o.startsWith("/")?o:`/${o}`;if(typeof n=="function"){n(i);return}T(i)}function Mt({item:t={},onNavigate:n=null,onClose:e=null}={}){let o=document.createElement("article");o.className="pb-notification-item",o.id=`ntf_item_${_e(t.id)}`;let i=document.createElement("button");i.type="button",i.className="pb-notification-item__button",i.addEventListener("click",async()=>{let c=!Lt(t);try{c&&t.id&&await S.markRead(t.id);let s=t.linkUrl??t.link_url??"";s&&(e?.(),$(s,n))}catch(s){k(s.message||"Gagal menandai notifikasi.",{type:"error"})}});let r=document.createElement("span");r.className=Lt(t)?"pb-notification-item__dot pb-notification-item__dot--hidden":"pb-notification-item__dot",r.setAttribute("aria-hidden","true");let a=document.createElement("section");a.className="pb-notification-item__content",a.append(ut("h3",t.title||"Notifikasi"),ut("p",t.body||"Aktivitas baru tersedia."));let l=ut("span",ge(t.createdAt??t.created_at));return l.className="pb-notification-item__time",i.append(r,Rt({item:t}),a,l),o.append(i),o}function Lt(t={}){return!!(t.isRead??t.is_read)}function ge(t){if(!t)return"";let n=new Date(t).getTime();if(!Number.isFinite(n))return"";let e=Math.max(0,Math.floor((Date.now()-n)/1e3));if(e<60)return"Baru saja";let o=Math.floor(e/60);if(o<60)return`${o}m lalu`;let i=Math.floor(o/60);if(i<24)return`${i}j lalu`;let r=Math.floor(i/24);return r<7?`${r}h lalu`:new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short"}).format(new Date(n))}function ut(t,n){let e=document.createElement(t);return e.textContent=n??"",e}function _e(t){return String(t??"unknown").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"unknown"}function $t({id:t="ntf_popover",open:n=!1,snapshot:e={},onClose:o=null,onNavigate:i=null}={}){let r=document.createElement("section");r.id=t,r.className=n?"pb-notification-popover is-open":"pb-notification-popover",r.hidden=!n,r.setAttribute("aria-hidden",n?"false":"true");let a=document.createElement("span");a.className="pb-notification-popover__pointer",a.setAttribute("aria-hidden","true");let l=document.createElement("section");l.className="pb-notification-popover__header";let c=document.createElement("h2");c.className="pb-notification-popover__title",c.textContent="Notifikasi";let s=document.createElement("button");s.type="button",s.className="pb-notification-popover__mark",s.textContent=e.isMarkingAllRead?"Memproses...":"Tandai semua dibaca",s.disabled=!!(e.isMarkingAllRead||!Number(e.unreadCount??0)),s.addEventListener("click",async()=>{try{await S.markAllRead(),k("Semua notifikasi ditandai dibaca.",{type:"success"})}catch(N){k(N.message||"Gagal menandai semua notifikasi.",{type:"error"})}}),l.append(c,s);let u=document.createElement("section");u.className="pb-notification-popover__list";let f=Array.isArray(e.items)?e.items.slice(0,5):[];e.error?u.append(Pt({title:"Notifikasi belum bisa dimuat",body:"Coba lagi nanti.",icon:"triangleWarning"})):f.length?f.forEach(N=>{u.append(Mt({item:N,onNavigate:i,onClose:o}))}):u.append(Pt({title:"Belum ada notifikasi",body:"Aktivitas penting akan muncul di sini.",icon:"bell"}));let g=document.createElement("button");g.type="button",g.className="pb-notification-popover__footer",g.addEventListener("click",()=>{o?.(),$("/notifications",i)});let v=document.createElement("span");return v.className="pb-notification-popover__footer-label",v.append(pt("bell","pb-notification-popover__footer-icon"),dt("span","Lihat semua notifikasi")),g.append(v,pt("chevronRight","pb-notification-popover__chevron")),r.append(a,l,u,g),r}function Pt({title:t,body:n,icon:e}){let o=document.createElement("section");return o.className="pb-notification-popover__state",o.append(pt(e,"pb-notification-popover__state-icon"),dt("h3",t),dt("p",n)),o}function pt(t,n){let e=document.createElement("span");return e.className=n,e.append(_(t,{className:"block h-4 w-4 leading-none"})),e}function dt(t,n){let e=document.createElement(t);return e.textContent=n??"",e}var zt="pb-notification-components-style",Tt="notification_overlay_root";function hn({idPrefix:t="ntf",onNavigate:n=null,compact:e=!1,subscribe:o=!0,withBackdrop:i=!1}={}){ve();let r=document.createElement("section");r.className="pb-notification-bell",r.id=`${t}_notification_host`;let a=!1,l=!1,c=null,s=null,u=null,f=null,g=null,v=()=>{a&&(a=!1,Z(),K(),U())},N=()=>v(),U=()=>{if(l)return;if(Z(),K(),!m.get("auth",{})?.isAuthenticated){r.hidden=!0,r.classList.remove("is-open"),r.replaceChildren(),a=!1;return}r.hidden=!1,r.classList.toggle("is-open",a);let w=S.snapshot(),A=S.working(),C={...w,isMarkingAllRead:A.isMarkingAllRead},p=Number(C.unreadCount??0),E=`${t}_ntf_popover`,Vt=`${t}_ntf_backdrop`,h=document.createElement("button");if(h.id=`${t}_ntf_bell_button`,h.type="button",h.className=e?"pb-notification-bell__button pb-notification-bell__button--compact":"pb-notification-bell__button",h.setAttribute("aria-label",a?"Tutup notifikasi":"Buka notifikasi"),h.setAttribute("aria-haspopup","dialog"),h.setAttribute("aria-expanded",a?"true":"false"),h.setAttribute("aria-controls",E),h.addEventListener("click",()=>{a=!a,U()}),h.append(_("bell",{className:"pb-notification-bell__icon"})),p>0){let x=document.createElement("span");x.id=`${t}_ntf_bell_badge`,x.className=p>9?"pb-notification-bell__badge pb-notification-bell__badge--count":"pb-notification-bell__badge",x.textContent=p>99?"99+":p>9?String(p):"",x.dataset.count=p>99?"99+":String(p),x.setAttribute("aria-label",`${p} notifikasi belum dibaca`),h.append(x)}let I=a?$t({id:E,open:a,snapshot:C,onClose:v,onNavigate:x=>$(x,n)}):null;i&&I?(I.classList.add("pb-notification-popover--portal"),r.replaceChildren(h),qt(Vt,I,h),mt({button:h,popover:I})):I?(r.replaceChildren(h,I),mt({button:h,popover:I})):r.replaceChildren(h)};return o&&(c=S.subscribe(U)),U(),window.addEventListener("popstate",N),r.dispose=()=>{l=!0,Z(),K(),c?.(),window.removeEventListener("popstate",N)},r;function mt({button:Y,popover:w}){if(!a)return;let A=C=>{let p=C.target;p instanceof Node&&(w.contains(p)||Y.contains(p)||v())};document.addEventListener("pointerdown",A,!0),s=()=>document.removeEventListener("pointerdown",A,!0)}function Z(){s?.(),s=null}function qt(Y,w,A){if(!a||!i||typeof document>"u"){K();return}let C=ye(),p=document.createElement("button");p.id=Y,p.type="button",p.className="pb-notification-popover__backdrop is-open",p.hidden=!1,p.setAttribute("aria-hidden","true"),p.tabIndex=-1,p.addEventListener("click",v),C.append(p,w),f=p,g=w,Dt(A,w);let E=()=>Dt(A,w);window.addEventListener("resize",E,{passive:!0}),window.addEventListener("scroll",E,{passive:!0,capture:!0}),u=()=>{window.removeEventListener("resize",E),window.removeEventListener("scroll",E,{capture:!0})}}function K(){u?.(),u=null,f?.remove(),f=null,g?.remove(),g=null}}function ye(){let t=document.getElementById(Tt);return t||(t=document.createElement("div"),t.id=Tt,t.className="pb-notification-overlay-root",document.body.append(t),t)}function Dt(t,n){if(!t?.isConnected||!n?.isConnected)return;let e=t.getBoundingClientRect(),o=window.innerWidth||document.documentElement.clientWidth||0,i=window.innerHeight||document.documentElement.clientHeight||0,r=o<=520,a=o<=374?8:16,l=Math.max(280,Math.min(410,o-a*2)),c=e.left+e.width/2,s=r?Math.max(72,e.bottom+12):Math.max(a,e.bottom+16),u=r?a:Ft(e.right-l,a,Math.max(a,o-a-l)),f=Ft(u+l-c-14,24,Math.max(24,l-52)),g=Math.max(220,i-s-a);n.style.setProperty("--pb-notification-popover-top",`${Math.round(s)}px`),n.style.setProperty("--pb-notification-popover-left",`${Math.round(u)}px`),n.style.setProperty("--pb-notification-popover-width",`${Math.round(l)}px`),n.style.setProperty("--pb-notification-popover-max-height",`${Math.round(g)}px`),n.style.setProperty("--pb-notification-popover-pointer-right",`${Math.round(f)}px`)}function Ft(t,n,e){return Math.min(Math.max(t,n),e)}function ve(){if(document.getElementById(zt))return;let t=document.createElement("style");t.id=zt,t.textContent=`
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
      top: calc(100% + 1rem);
      right: 0;
      z-index: 1;
      width: min(calc(100vw - 2rem), 380px);
      max-height: min(620px, calc(100vh - 6.5rem));
      display: flex;
      flex-direction: column;
      overflow: visible;
      border: 1.5px solid #1e81b0;
      border-right-width: 6px;
      border-radius: 22px;
      background: #ffffff;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
      color: #111827;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-8px) scale(0.98);
      transform-origin: top right;
      transition: opacity 180ms ease, transform 180ms ease;
    }

    .pb-notification-popover--portal {
      position: fixed;
      top: var(--pb-notification-popover-top, 5rem);
      right: auto;
      left: var(--pb-notification-popover-left, 1rem);
      z-index: 1;
      width: var(--pb-notification-popover-width, min(calc(100vw - 2rem), 410px));
      max-height: var(--pb-notification-popover-max-height, min(680px, calc(100vh - 6.5rem)));
      pointer-events: auto;
    }

    .pb-notification-popover.is-open {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0) scale(1);
    }

    .pb-notification-popover[hidden] {
      display: none;
    }

    .pb-notification-popover__pointer {
      position: absolute;
      top: -14px;
      right: 36px;
      width: 28px;
      height: 28px;
      border-left: 1.5px solid #1e81b0;
      border-top: 1.5px solid #1e81b0;
      background: #ffffff;
      transform: rotate(45deg);
    }

    .pb-notification-popover--portal .pb-notification-popover__pointer {
      right: var(--pb-notification-popover-pointer-right, 36px);
    }

    .pb-notification-popover__header {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 20px 18px 12px;
      border-radius: 22px 22px 0 0;
      background: #ffffff;
    }

    .pb-notification-popover__title {
      margin: 0;
      color: #111827;
      font-size: 1.2rem;
      font-weight: 800;
      letter-spacing: 0;
      line-height: 1.1;
    }

    .pb-notification-popover__mark {
      min-height: 2.25rem;
      border: 0;
      border-radius: var(--pb-radius-lg);
      background: transparent;
      color: var(--pb-danger);
      cursor: pointer;
      font: inherit;
      font-size: 0.72rem;
      font-weight: 800;
      white-space: nowrap;
    }

    .pb-notification-popover__mark:hover {
      background: color-mix(in srgb, var(--pb-danger) 10%, transparent);
    }

    .pb-notification-popover__mark:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    .pb-notification-popover__list {
      display: grid;
      min-width: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .pb-notification-item {
      min-width: 0;
      border-bottom: 1px solid #e5e7eb;
      background: #ffffff;
    }

    .pb-notification-item__button {
      display: grid;
      min-height: 72px;
      width: 100%;
      grid-template-columns: 10px 44px minmax(0, 1fr) auto;
      align-items: center;
      gap: 10px;
      border: 0;
      background: transparent;
      cursor: pointer;
      padding: 12px 18px;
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
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: var(--pb-danger);
    }

    .pb-notification-item__dot--hidden {
      opacity: 0;
    }

    .pb-notification-icon {
      display: inline-flex;
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      overflow: hidden;
    }

    .pb-notification-icon--red {
      background: #f7e3e3;
      color: #c53030;
    }

    .pb-notification-icon--blue {
      background: #e0eff7;
      color: #1e81b0;
    }

    .pb-notification-icon--green {
      background: #e3f0e7;
      color: #15803d;
    }

    /* Palet baru tidak punya ungu. Nada keempat ini dipetakan ke peach, warna
       kedua, supaya masih terbaca beda dari merah/biru/hijau di sebelahnya. */
    .pb-notification-icon--purple {
      background: #f7ead9;
      color: #b45309;
    }

    .pb-notification-icon__svg {
      display: block;
      width: 1.2rem;
      height: 1.2rem;
      line-height: 1;
    }

    .pb-notification-item__content {
      display: grid;
      min-width: 0;
      gap: 2px;
    }

    .pb-notification-item__content h3 {
      margin: 0;
      overflow-wrap: anywhere;
      color: #111827;
      font-size: 0.88rem;
      font-weight: 800;
      letter-spacing: 0;
      line-height: 1.25;
    }

    .pb-notification-item__content p {
      margin: 0;
      overflow-wrap: anywhere;
      color: #6b7280;
      font-size: 0.76rem;
      font-weight: 500;
      line-height: 1.32;
    }

    .pb-notification-item__time {
      align-self: start;
      padding-top: 2px;
      color: #6b7280;
      font-size: 0.72rem;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
    }

    .pb-notification-popover__state {
      display: grid;
      min-height: 160px;
      place-items: center;
      gap: 6px;
      padding: 28px 24px;
      text-align: center;
    }

    .pb-notification-popover__state-icon {
      display: inline-flex;
      width: 44px;
      height: 44px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: #e0eff7;
      color: #1e81b0;
    }

    .pb-notification-popover__state h3,
    .pb-notification-popover__state p {
      margin: 0;
    }

    .pb-notification-popover__state h3 {
      color: #111827;
      font-size: 1rem;
      font-weight: 800;
    }

    .pb-notification-popover__state p {
      color: #6b7280;
      font-size: 0.88rem;
      font-weight: 600;
    }

    .pb-notification-popover__footer {
      display: flex;
      min-height: 50px;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      border: 0;
      border-top: 1px solid #e5e7eb;
      border-radius: 0 0 20px 20px;
      background: #ffffff;
      color: #111827;
      cursor: pointer;
      padding: 12px 18px;
      text-align: left;
    }

    .pb-notification-popover__footer:hover {
      background: #f8fafc;
    }

    .pb-notification-popover__footer-label {
      display: inline-flex;
      min-width: 0;
      align-items: center;
      gap: 8px;
      font-size: 0.82rem;
      font-weight: 800;
      line-height: 1.2;
    }

    .pb-notification-popover__footer-icon,
    .pb-notification-popover__chevron {
      display: inline-flex;
      width: 1rem;
      height: 1rem;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      color: #1e81b0;
      line-height: 1;
    }

    .pb-notification-popover__chevron {
      color: #6b7280;
    }

    @media (max-width: 520px) {
      .pb-notification-popover {
        position: fixed;
        top: max(4.6rem, calc(env(safe-area-inset-top) + 4.2rem));
        left: 16px;
        right: 16px;
        width: auto;
        max-height: calc(100vh - 7rem - env(safe-area-inset-bottom));
      }

      .pb-notification-popover__pointer {
        right: 34px;
      }

      .pb-notification-popover--portal {
        top: var(--pb-notification-popover-top, max(4.6rem, calc(env(safe-area-inset-top) + 4.2rem)));
        left: var(--pb-notification-popover-left, 16px);
        right: auto;
        width: var(--pb-notification-popover-width, calc(100vw - 2rem));
        max-height: var(--pb-notification-popover-max-height, calc(100vh - 7rem - env(safe-area-inset-bottom)));
      }
    }

    @media (max-width: 374px) {
      .pb-notification-popover {
        left: 8px;
        right: 8px;
      }

      .pb-notification-popover__header,
      .pb-notification-item__button,
      .pb-notification-popover__footer {
        padding-left: 18px;
        padding-right: 18px;
      }

      .pb-notification-item__button {
        grid-template-columns: 10px 50px minmax(0, 1fr) auto;
        gap: 12px;
      }

      .pb-notification-icon {
        width: 50px;
        height: 50px;
      }
    }
  `,document.head.append(t)}var Bt="",j=null;function we(){return String(bt.user()?.home_showroom_slug||R.customDomainShowroomSlug()||"").trim().toLowerCase()}function Wt({signal:t}={}){let n=we();return n?(Bt===n&&j||(Bt=n,j=ht.validateSlug(n,{signal:t}).then(e=>!e?.is_valid||!e?.showroom?null:{slug:n,id:Number(e.showroom.id??0),name:String(e.showroom.name??"").trim(),logoUrl:String(e.showroom.header_logo_url??"").trim(),whatsapp:String(e.contact_whatsapp??e.showroom.phone_number??e.seller?.phone_number??"").trim()}).catch(()=>(j=null,null))),j):Promise.resolve(null)}async function wn({limit:t=4,signal:n}={}){let e=await Wt({signal:n});return e?.id?{cars:(await gt.list({limit:t,showroom_id:e.id,listing_status:"published"},{signal:n}))?.cars??[],showroom:e}:{cars:[],showroom:e}}async function Ot(){if(R.activeAffiliate()||R.activeShowroom())return R.resolveWhatsAppTarget(null);let t=await Wt();return t?.whatsapp?{phone:t.whatsapp,label:t.name?`Showroom ${t.name}`:"Showroom"}:R.resolveWhatsAppTarget(null)}var Ht="pb-buyer-capsule-footer-style",xe=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"catalog",label:"Katalog",icon:"carFront",path:"/"},{id:"favorites",label:"Favorit",icon:"heart",action:"favorites"},{id:"history",label:"Riwayat",icon:"listCard",path:"/buyer/portfolio"},{id:"message",label:"Pesan",icon:"whatsapp",action:"whatsapp"}],ke="byr_favorites_section",Se="fokus=favorit";function jt({activePath:t="/buyer",onNavigate:n=null,resolveCatalogTarget:e=()=>"/"}={}){Ce();let o=document.createElement("nav");o.id="byr_mobile_footer_nav",o.className="byr-capsule-nav",o.dataset.ds="buyer.mobile.footer",o.setAttribute("aria-label","Navigasi buyer mobile");let i=document.createElement("section");return i.id="byr_mobile_footer_nav_container",i.className="byr-capsule-nav__bar",xe.forEach(r=>{i.append(Ae({item:r,activePath:t,onNavigate:n,resolveCatalogTarget:e}))}),o.append(i),o}function Ae({item:t,activePath:n,onNavigate:e,resolveCatalogTarget:o}){let i=Ne(t,n),r=()=>t.id==="catalog"?o():t.path,a=t.action?document.createElement("button"):document.createElement("a");if(a.id=`byr_nav_mobile_${t.id}`,a.className=i?"byr-capsule-nav__item byr-capsule-nav__item--active":"byr-capsule-nav__item",t.action)a.type="button";else{let s=r();s?a.href=t.id==="catalog"?s:`#${s}`:a.setAttribute("aria-disabled","true")}a.addEventListener("click",s=>{if(s.preventDefault(),t.action==="favorites"){Ee(e);return}if(t.action==="whatsapp"){Ie();return}let u=r();u&&e?.(u)}),i&&a.setAttribute("aria-current","page");let l=document.createElement("span");l.className="byr-capsule-nav__icon",l.append(_(t.icon));let c=document.createElement("span");return c.className="byr-capsule-nav__label",c.textContent=t.label,a.append(l,c),a.setAttribute("aria-label",t.label),a.title=t.label,a}function Ee(t){let n=typeof document>"u"?null:document.getElementById(ke);if(n&&window.location.pathname==="/buyer"){n.scrollIntoView({behavior:"smooth",block:"start"});return}t?.(`/buyer?${Se}`)}async function Ie(){let t=window.open("","_blank");try{let n=await Ot(),e=String(n?.phone??"").replace(/[^\d]/g,"").replace(/^0/,"62");if(!e){t?.close(),k("Nomor WhatsApp showroom belum tersedia.",{type:"info",key:"buyer-whatsapp-missing"});return}let o=encodeURIComponent("Halo, saya ingin bertanya tentang mobil di showroom Anda."),i=`https://wa.me/${e}?text=${o}`;t?(t.opener=null,t.location.href=i):window.location.href=i}catch{t?.close(),k("WhatsApp showroom gagal dibuka.",{type:"error",key:"buyer-whatsapp-error"})}}function Ne(t,n){let e=String(n??"");return t.id==="home"?e==="/buyer":t.id==="history"?e==="/buyer/portfolio"||e.startsWith("/buyer/transactions"):t.id==="catalog"?e==="/"||e==="/buyer/cars":!1}function Ce(){if(document.getElementById(Ht))return;let t=document.createElement("style");t.id=Ht,t.textContent=`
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
  `,document.head.append(t)}var Ut="pb-account-mobile-footer-nav-style",Kt=[{id:"home",label:"Home",icon:"home",path:"/buyer"},{id:"portfolio",label:"Portofolio",icon:"dashboard",path:"/buyer/portfolio"},{id:"catalog",label:"Katalog",icon:"carb",path:"/",featured:!0},{id:"notifications",label:"Notif",icon:"bell",path:"/notifications"},{id:"profile",label:"Profil",icon:"user",path:"/profile"}];function Rn({items:t=Kt,activePath:n="/buyer",onNavigate:e=null,resolveCatalogTarget:o=ft}={}){if(t===Kt)return jt({activePath:n,onNavigate:e,resolveCatalogTarget:o});Le();let i=document.createElement("nav");i.id="byr_mobile_footer_nav",i.className="account-mobile-footer account-mobile-footer--buyer",i.dataset.ds="buyer.mobile.footer",i.setAttribute("aria-label","Navigasi buyer mobile");let r=document.createElement("section");r.className="account-mobile-footer__shell";let a=document.createElement("section");a.className="account-mobile-footer__bar";let l=document.createElement("section");l.id="byr_mobile_footer_nav_container",l.className="account-mobile-footer__items";let c=document.createElement("section");return c.className="account-mobile-footer__center",t.forEach(s=>{if(s.featured){c.append(Yt({item:s,activePath:n,onNavigate:e,resolveCatalogTarget:o}));let u=document.createElement("span");u.className="account-mobile-footer__spacer",u.setAttribute("aria-hidden","true"),l.append(u);return}l.append(Yt({item:s,activePath:n,onNavigate:e,resolveCatalogTarget:o}))}),r.append(a,l,c),i.append(r),i}function Yt({item:t,activePath:n,onNavigate:e,resolveCatalogTarget:o}){let i=Re(t,n),r=t.disabled?document.createElement("button"):document.createElement("a");r.id=`byr_nav_mobile_${t.id}`;let a=()=>t.id==="catalog"?o():t.path,l=a();r.className=t.featured?"account-mobile-footer__action":i?"account-mobile-footer__item account-mobile-footer__item--active":"account-mobile-footer__item",t.disabled?(r.type="button",r.disabled=!0,r.setAttribute("aria-disabled","true"),r.classList.add("account-mobile-footer__item--disabled")):(l?r.href=t.id==="catalog"?l:`#${l}`:r.setAttribute("aria-disabled","true"),r.addEventListener("click",u=>{u.preventDefault();let f=a();f&&e?.(f)})),i&&r.setAttribute("aria-current","page");let c=document.createElement("span");c.className=t.featured?"account-mobile-footer__action-icon":"account-mobile-footer__icon",c.append(_(t.icon,{className:"account-mobile-footer__svg"})),r.append(c);let s=document.createElement("span");return s.className=t.featured?"account-mobile-footer__action-label text-[#ff6600] mt-3":"account-mobile-footer__label",s.textContent=t.label,r.append(s),r.setAttribute("aria-label",t.label),r.title=t.label,r}function Re(t,n){let e=String(n??"");return t.path==="/buyer"?e==="/buyer":t.path==="/buyer/portfolio"?e==="/buyer/portfolio"||e.startsWith("/buyer/transactions"):t.path==="/"?e==="/"||t.id==="catalog"&&e==="/buyer/cars":e.startsWith(t.path)}function Le(){if(document.getElementById(Ut))return;let t=document.createElement("style");t.id=Ut,t.textContent=`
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
  `,document.head.append(t)}export{Pe as a,T as b,Te as c,wt as d,y as e,S as f,Rt as g,$ as h,hn as i,Wt as j,wn as k,ke as l,Kt as m,Rn as n};
