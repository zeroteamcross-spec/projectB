import{h as ee}from"./chunk-6EK4P7ID.js";import{b as Q,i as U,l as ge,m as he}from"./chunk-OVQAZORH.js";import{a as J,b as xe}from"./chunk-JHB4QSTB.js";import{a as H}from"./chunk-K4XCV5TD.js";import{A as $,D as P,g as S,k as ue,n as g,o as fe,p as V,r as q}from"./chunk-RCOSND6F.js";import{c as _}from"./chunk-DJQM5VBU.js";var At={async adminList(e={},t={}){let r=await _.get(`/admin/sliders${q(e)}`,t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}},async adminGet(e,t={}){return(await _.get(`/admin/sliders/${encodeURIComponent(e)}`,t)).data?.slider??null},async adminCreate(e={},t={}){return(await this.adminCreateResponse(e,t)).slider},async adminCreateResponse(e={},t={}){let r=await _.post("/admin/sliders",e,t);return{slider:r.data?.slider??null,message:r.message??"Slider berhasil dibuat.",meta:r.meta??{}}},async adminUpdate(e,t={},r={}){return(await this.adminUpdateResponse(e,t,r)).slider},async adminUpdateResponse(e,t={},r={}){let n=await _.put(`/admin/sliders/${encodeURIComponent(e)}`,t,r);return{slider:n.data?.slider??null,message:n.message??"Slider berhasil diperbarui.",meta:n.meta??{}}},async adminDelete(e,t={}){return(await _.delete(`/admin/sliders/${encodeURIComponent(e)}`,t)).data?.slider??null},async adminRestore(e,t={}){return(await _.post(`/admin/sliders/${encodeURIComponent(e)}/restore`,{},t)).data?.slider??null},async adminToggle(e,t={}){return(await _.post(`/admin/sliders/${encodeURIComponent(e)}/toggle`,{},t)).data?.slider??null},async adminReorder(e=[],t={}){let r=await _.post("/admin/sliders/reorder",{items:e},t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}},async uploadImage(e,t={}){let r=new FormData;r.append("image",e);let n=await _.post("/admin/sliders/upload-image",r,t);return n.data?.asset??{url:n.data?.url??""}},async publicList(e={},t={}){let r=await _.get(`/sliders${q(e)}`,t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}}};var W={async list(e={}){let t=await _.get("/favorites",e);return te(t.data)},async add(e,t={}){let r=await _.post("/favorites",{car_id:e},t);return te(r.data)},async remove(e,t={}){let r=await _.delete(`/favorites/${encodeURIComponent(e)}`,t);return te(r.data)}};function te(e){return{cars:Array.isArray(e?.cars)?e.cars:[],carIds:Array.isArray(e?.car_ids)?e.car_ids.map(t=>Number(t)):[],total:Number(e?.total??0)}}var B="runtime.favorites";function ye(){return V.isAuthenticated()&&V.role()==="buyer"}var Dt={state(){return S.get(B,null)??ve()},cars(){return this.state().cars},carIds(){return this.state().carIds},isLoaded(){return!!this.state().loadedAt},isFavorited(e){return this.carIds().some(t=>String(t)===String(e))},reset(e="favorites:reset"){S.patchState(B,ve(),e)},write(e,t="favorites:write"){let r={cars:Array.isArray(e?.cars)?e.cars:[],carIds:Array.isArray(e?.carIds)?e.carIds.map(n=>Number(n)):[],total:Number(e?.total??0),loadedAt:Date.now(),error:null,pending:!1};return S.patchState(B,r,t),r},async load({force:e=!1,signal:t}={}){if(!ye())return this.reset("favorites:load-skipped"),this.state();if(!e&&this.isLoaded())return this.state();try{return this.write(await W.list({signal:t}),"favorites:loaded")}catch(r){throw S.patchState(B,{...this.state(),error:r?.message||"Daftar favorit gagal dimuat.",pending:!1},"favorites:load-error"),r}},async toggle(e){if(!ye())return this.state();let t=Number(e),r=this.state(),n=this.isFavorited(t);S.patchState(B,{...r,carIds:n?r.carIds.filter(a=>Number(a)!==t):[t,...r.carIds],pending:!0},"favorites:toggle-optimistic");try{let a=n?await W.remove(t):await W.add(t);return this.write(a,n?"favorites:removed":"favorites:added")}catch(a){throw S.patchState(B,{...r,pending:!1,error:a?.message||"Favorit gagal disimpan."},"favorites:toggle-rollback"),a}}};function ve(){return{cars:[],carIds:[],total:0,loadedAt:null,error:null,pending:!1}}var Ne={elegant_gradient:"Elegant Gradient Hero",glassmorphism:"Glassmorphism Banner",minimal_product:"Minimal Product Highlight",full_image:"Full Image Banner"},we=!1;function Wt({sliders:e=[],fallback:t=null,idPrefix:r="sld",context:n="public",onNavigate:a=null,resolveCtaUrl:o=null}={}){let i=et(e);if(!i.length)return typeof t=="function"?t():t;rt();let s=i[0],m=re(s),l=["public","buyer"].includes(n)&&i.length>1,b=`${r}_slider_banner`,p=document.createElement("section");p.id=b,p.className=["pb-slider-banner",l?"pb-slider-side-peek":"",l?"pb-slider-layout-pending":"",`pb-slider-${m}`,`pb-slider-anim-${Ee(s)}`,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].join(" "),p.dataset.ds=`${n}.slider.banner`,p.dataset.template=m;let c=document.createElement("section");c.className="pb-slider-track";let u=(l?[i[i.length-1],...i,i[0]]:i).map((y,N)=>{let w=document.createElement("section");return w.className="pb-slider-item",w.dataset.sliderItemIndex=String(l?ke(N-1,i.length):N),w.append(Ge(y,{idPrefix:r,onNavigate:a,resolveCtaUrl:o,count:i.length})),w});c.append(...u);let C=Qe(i.length,0),h=0,v=l?1:0,E=null,L=null,z=()=>{window.clearTimeout(L),L=window.setTimeout(()=>k(0,!1),80)},k=(y=0,N=!0)=>{let w=u[v];if(!w)return;let X=l?(p.clientWidth-w.offsetWidth)/2:0;c.style.transition=N?"":"none",c.style.transform=`translate3d(${y+X-w.offsetLeft}px,0,0)`},d=(y,N="initial",w=!0,X=null)=>{h=ke(y,i.length),v=X??(l?h+1:h);let ce=i[h],me=re(ce),Ue=N==="prev"?"pb-slider-direction-prev":N==="next"?"pb-slider-direction-next":N==="initial"?"pb-slider-initial-static":"";p.dataset.template=me,p.className=["pb-slider-banner",l?"pb-slider-side-peek":"",l&&p.classList.contains("pb-slider-layout-pending")?"pb-slider-layout-pending":"",`pb-slider-${me}`,`pb-slider-anim-${Ee(ce)}`,Ue,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].filter(Boolean).join(" "),u.forEach((M,Z)=>{let be=Z===v,He=l&&Z===v-1,We=l&&Z===v+1;M.classList.toggle("pb-slider-item-active",be),M.classList.toggle("pb-slider-item-before-active",He),M.classList.toggle("pb-slider-item-after-active",We),M.setAttribute("aria-hidden",be?"false":"true")}),k(0,w),Je(C,h)},x=()=>{if(l){if(v===0){d(i.length-1,"initial",!1,i.length);return}v===i.length+1&&d(0,"initial",!1,1)}},I=()=>{let y=l?v+1:h+1;d(h+1,"next",!0,y)},R=()=>{let y=l?v-1:h-1;d(h-1,"prev",!0,y)},Re=()=>{I(),T()},Me=()=>{R(),T()},T=()=>{G(),!(i.length<=1)&&(E=window.setTimeout(()=>{I(),T()},5200))},G=()=>{E&&(window.clearTimeout(E),E=null)};return C.addEventListener("click",y=>{let N=y.target?.closest?.("[data-slider-index]");if(!N)return;let w=Number(N.dataset.sliderIndex);d(w,w<h?"prev":"next",!0,l?w+1:w),T()}),Ve(p,c,{enabled:i.length>1,slideCount:i.length,getActiveIndex:()=>h,onDrag:y=>k(y,!1),onSnapBack:()=>k(0,!0),onNext:Re,onPrevious:Me}),p.dispose=()=>{G(),window.clearTimeout(L),window.removeEventListener("resize",z)},p.addEventListener("pb-slider:pause",G),p.addEventListener("pb-slider:resume",T),window.addEventListener("resize",z),c.addEventListener("transitionend",y=>{y.target!==c||y.propertyName!=="transform"||x()}),p.append(c,C),d(0,"initial",!1),l&&requestAnimationFrame(()=>{requestAnimationFrame(()=>{k(0,!1),p.classList.remove("pb-slider-layout-pending")})}),T(),p}function Ot(){return Object.entries(Ne).map(([e,t])=>({value:e,label:t}))}function Yt(){return[{value:"landing_hero",label:"Landing Hero"},{value:"buyer_home",label:"Buyer Home"},{value:"public_home",label:"Public Home"}]}function Kt(){return[{value:"fade",label:"Fade"},{value:"slide",label:"Slide"},{value:"zoom",label:"Zoom"},{value:"rise",label:"Rise"},{value:"none",label:"None"}]}function Oe(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-gradient-inner";let i=document.createElement("section");i.className="pb-slider-copy",i.append(ne("Promo utama","sparkles"),j("h1","pb-slider-title",e.title||"Promo pilihan"),j("p","pb-slider-description",e.description||e.body_text||"Konten promo terbaru tersedia untuk katalog pilihan."),ae(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}));let s=O(e,"pb-slider-image-panel");return o.append(i,s),o}function Ye(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-glass-inner";let i=O(e,"pb-slider-image-panel pb-slider-floating-media"),s=document.createElement("section");return s.className="pb-slider-glass-card",s.append(ne("Buyer banner","crown"),j("h1","pb-slider-title",e.title||"Rekomendasi premium"),j("p","pb-slider-description",e.description||e.body_text||"Banner personal untuk highlight terbaru."),ae(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o.append(i,s),o}function Ke(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");return o.className="pb-slider-inner pb-slider-minimal-inner",o.append(O(e,"pb-slider-image-panel pb-slider-product-media"),Ze(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o}function Ge(e,t){let r=re(e);return r==="full_image"?Xe(e):r==="glassmorphism"?Ye(e,t):r==="minimal_product"?Ke(e,t):Oe(e,t)}function Xe(e){let t=document.createElement("section");return t.className="pb-slider-inner pb-slider-full-image-inner",t.append(O(e,"pb-slider-full-image-panel")),t}function Ze(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let a=document.createElement("section");return a.className="pb-slider-copy pb-slider-product-copy",a.append(ne("Featured collection","tag"),j("h1","pb-slider-title",e.title||"Pilihan unggulan"),j("p","pb-slider-description",e.description||e.body_text||"Highlight produk terbaru dengan tampilan bersih."),ae(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),a}function O(e,t){let r=document.createElement("section");r.className=t;let n=tt(e.image_url);if(n){let a=document.createElement("img");a.src=n,a.alt=e.image_alt||e.title||"Slider image",a.loading="eager",a.className="pb-slider-image",r.append(a)}else r.append(g("car",{className:"pb-slider-placeholder-icon"}));return r}function ae(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let a=e.cta_text||"Lihat Detail",o=typeof n=="function"?String(n(e.cta_url||"",e)||"").trim():String(e.cta_url||"").trim(),i=P({label:a,variant:"primary",onClick:()=>{if(o){if(o.startsWith("#/")){let s=o.slice(1);r?r(s):Q(s);return}if(o.startsWith("/")){r?r(o):Q(o);return}window.location.href=o}},designHook:"shared.button.primary"});return i.id=`${t}_slider_cta_button`,i.classList.add("pb-slider-cta"),i.append(g("arrowRight",{className:"block h-4 w-4 leading-none"})),i}function ne(e,t){let r=document.createElement("span");return r.className="pb-slider-pill",r.append(g(t,{className:"block h-3.5 w-3.5 leading-none"}),document.createTextNode(e)),r}function Qe(e,t=0){let r=document.createElement("section");return r.className="pb-slider-dots",Array.from({length:Math.max(1,Math.min(Number(e||1),5))}).forEach((n,a)=>{let o=document.createElement("button");o.type="button",o.className=a===t?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",o.dataset.sliderIndex=String(a),o.setAttribute("aria-label",`Tampilkan slider ${a+1}`),o.setAttribute("aria-current",a===t?"true":"false"),r.append(o)}),r}function Ve(e,t,{enabled:r,slideCount:n,getActiveIndex:a,onDrag:o,onSnapBack:i,onNext:s,onPrevious:m}){if(!r)return;let l=0,b=0,p=0,c=!1,f=!1,u=null,C=48,h=64;e.classList.add("pb-slider-swipeable");let v=d=>d?.closest?.("button,a,input,select,textarea"),E=(d,x,I)=>{v(I)||(c=!0,f=!1,l=d,b=x,p=d,e.dispatchEvent(new CustomEvent("pb-slider:pause")))},L=(d,x)=>{if(!c)return!1;let I=d-l,R=x-b;return p=d,!f&&Math.abs(R)>h&&Math.abs(R)>Math.abs(I)?(c=!1,i(),e.dispatchEvent(new CustomEvent("pb-slider:resume")),!1):Math.abs(I)<8?!1:(f=!0,t.classList.add("pb-slider-track-dragging"),o(qe(I,a(),n)),!0)},z=d=>{if(!c)return;c=!1,t.classList.remove("pb-slider-track-dragging");let x=p-l,I=d-b;if(Math.abs(x)<C||Math.abs(I)>h){i(),e.dispatchEvent(new CustomEvent("pb-slider:resume"));return}if(x<0){s();return}m()},k=()=>{c=!1,f=!1,t.classList.remove("pb-slider-track-dragging"),i(),e.dispatchEvent(new CustomEvent("pb-slider:resume"))};e.addEventListener("pointerdown",d=>{d.pointerType==="mouse"&&d.button!==0||(E(d.clientX,d.clientY,d.target),c&&e.setPointerCapture&&e.setPointerCapture(d.pointerId))}),e.addEventListener("pointermove",d=>{L(d.clientX,d.clientY)&&d.preventDefault()}),e.addEventListener("pointerup",d=>{z(d.clientY),e.hasPointerCapture?.(d.pointerId)&&e.releasePointerCapture(d.pointerId)}),e.addEventListener("pointercancel",d=>{k(),e.hasPointerCapture?.(d.pointerId)&&e.releasePointerCapture(d.pointerId)}),e.addEventListener("touchstart",d=>{if(u!==null||!d.changedTouches.length)return;let x=d.changedTouches[0];u=x.identifier,E(x.clientX,x.clientY,d.target)},{passive:!0}),e.addEventListener("touchmove",d=>{if(u===null)return;let x=_e(d.changedTouches,u);x&&L(x.clientX,x.clientY)&&d.preventDefault()},{passive:!1}),e.addEventListener("touchend",d=>{if(u===null)return;let x=_e(d.changedTouches,u);x&&(u=null,z(x.clientY))},{passive:!0}),e.addEventListener("touchcancel",()=>{u=null,k()},{passive:!0})}function _e(e,t){return Array.from(e).find(r=>r.identifier===t)??null}function qe(e,t,r){let n=t<=0,a=t>=r-1;return n&&e>0||a&&e<0?e*.32:e}function Je(e,t){e.querySelectorAll("[data-slider-index]").forEach(r=>{let n=Number(r.dataset.sliderIndex)===Number(t);r.className=n?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",r.setAttribute("aria-current",n?"true":"false")})}function et(e){return(Array.isArray(e)?e:[]).filter(Boolean).filter(t=>t.is_active!==!1).sort((t,r)=>Number(t.sort_order??0)-Number(r.sort_order??0)).slice(0,5)}function ke(e,t){return t<=0?0:(Number(e)%t+t)%t}function re(e){return Object.prototype.hasOwnProperty.call(Ne,e?.template_key)?e.template_key:"elegant_gradient"}function Ee(e){let t=String(e?.animation_key||"fade");return["fade","slide","zoom","rise","none"].includes(t)?t:"fade"}function tt(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function j(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}function rt(){if(we||typeof document>"u")return;we=!0;let e=document.createElement("style");e.id="pb-slider-banner-styles",e.textContent=`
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
    @media (max-width:640px){.pb-slider-banner{aspect-ratio:16/6.4;border-radius:16px}.pb-slider-side-peek{border-radius:0}.pb-slider-item{flex-basis:78%;border-radius:12px}.pb-slider-item-before-active{border-radius:0 12px 12px 0}.pb-slider-item-after-active{border-radius:12px 0 0 12px}.pb-slider-item-active{border-radius:12px}.pb-slider-track{gap:10px}.pb-slider-context-buyer:not(.pb-slider-side-peek){aspect-ratio:auto;min-height:250px}.pb-slider-inner{grid-template-columns:minmax(0,58%) minmax(86px,42%);gap:9px;padding:12px}#pubcat_slider_banner .pb-slider-inner,#byr_slider_banner .pb-slider-inner{padding-top:9px;padding-bottom:9px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr);align-content:start;gap:7px;padding:11px 12px 28px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-inner,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-minimal-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr)}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-image-panel,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-media{order:1;min-height:0;aspect-ratio:16/7;width:100%;height:auto}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-copy,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-card,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-copy{order:2}.pb-slider-full-image-inner{padding:0}.pb-slider-glass-inner{grid-template-columns:minmax(86px,42%) minmax(0,58%)}.pb-slider-copy,.pb-slider-glass-card{gap:6px}.pb-slider-context-buyer .pb-slider-copy,.pb-slider-context-buyer .pb-slider-glass-card{gap:4px;max-width:100%}.pb-slider-title{font-size:13.3px;line-height:1.08}.pb-slider-context-buyer .pb-slider-title{font-size:11.6px;line-height:1.08;-webkit-line-clamp:2}.pb-slider-description{font-size:8.3px;line-height:1.32}.pb-slider-context-buyer .pb-slider-description{font-size:8px;line-height:1.25;-webkit-line-clamp:1}.pb-slider-pill{padding:4px 7px;font-size:8px}.pb-slider-context-buyer .pb-slider-pill{padding:3px 6px;font-size:8px}.pb-slider-glass-card{border-radius:14px;padding:10px}.pb-slider-context-buyer .pb-slider-glass-card{padding:8px}.pb-slider-image-panel{border-radius:14px}.pb-slider-full-image-panel{border-radius:inherit}.pb-slider-cta{min-height:30px!important;padding:5px 9px!important;font-size:8.3px!important}.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 8px!important;font-size:8px!important}.pb-slider-dots{bottom:8px}.pb-slider-dot{width:6px;height:6px}.pb-slider-dot-active{width:16px}}
    @media (min-width:641px) and (max-width:1023px){.pb-slider-banner{aspect-ratio:16/7.2}.pb-slider-item{flex-basis:78%;border-radius:14px}.pb-slider-item-before-active{border-radius:0 14px 14px 0}.pb-slider-item-after-active{border-radius:14px 0 0 14px}.pb-slider-item-active{border-radius:14px}.pb-slider-track{gap:14px}.pb-slider-inner{padding:20px;gap:14px}#pubcat_slider_banner .pb-slider-inner{padding-top:15px;padding-bottom:15px}.pb-slider-title{font-size:19.9px}.pb-slider-description{font-size:10.8px}.pb-slider-glass-card{padding:15px}}
    @media (prefers-reduced-motion:reduce){.pb-slider-banner *{animation:none!important;transition:none!important}}
  `,document.head.append(e)}function er({car:e,onOpenDetail:t=null,showFavorite:r=!1,isFavorite:n=!1,onToggleFavorite:a=null}={}){let o=ee({car:e}),i=xe([],{designHook:"catalog.card.root"});i.className="group relative overflow-hidden rounded-[22px] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-0 shadow-[var(--pb-shadow-card)] backdrop-blur";let s=document.createElement("button");s.type="button",s.className="block w-full min-w-0 text-left focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",s.addEventListener("click",()=>t?.(e));let m=document.createElement("div");m.className="relative aspect-[1.82/1] overflow-hidden bg-[var(--pb-surface-muted)]";let l=document.createElement("img");l.src=ct(e)||Se(),l.alt=Y(e),l.loading="lazy",l.className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]",l.addEventListener("error",()=>{l.src=Se()},{once:!0}),m.append(l,it(),ot(e),st(e));let b=document.createElement("div");b.className="grid gap-2 bg-[var(--pb-surface-card)] px-3 pb-3 pt-2.5";let p=document.createElement("div");p.className="grid gap-0.5";let c=document.createElement("h2");c.className="line-clamp-2 break-words text-xs font-semibold leading-5 tracking-normal text-[var(--pb-text)]",c.textContent=Y(e);let f=document.createElement("p");f.className="line-clamp-1 break-words text-[10px] leading-4 text-[var(--pb-text-muted)]",f.textContent=[e.sub_model_name,e.location_name].filter(Boolean).join(" | ")||"Unit showroom",p.append(c,f);let u=document.createElement("div");u.className="hidden grid grid-cols-1 gap-2 rounded-[18px] border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] p-3 sm:grid-cols-3",u.append(ie("calendar","Tahun",e?.year??bt(e?.registration_date)??"-"),ie("sort","Transmisi",ut(e.transmission??"-")),ie("location","Lokasi",e.location_name??"-"));let C=document.createElement("div");C.className="grid gap-1.5 rounded-[16px] border border-[color-mix(in_srgb,var(--pb-brand-primary)_24%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_10%,white)] px-3 py-2",$(C,"catalog.card.price");let h=document.createElement("div");h.className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5";let v=document.createElement("strong");if(v.className="break-words text-sm font-black leading-none tracking-normal text-[var(--pb-brand-secondary)]",v.textContent=J(lt(e)),h.append(v),se(e)){let k=document.createElement("span");k.className="text-[10px] font-semibold leading-none text-[var(--pb-text-muted)] line-through",k.textContent=J(e.price_cash),h.append(k)}let E=document.createElement("span");E.className="line-clamp-1 break-words text-[10px] font-semibold leading-4 text-[var(--pb-text-muted)]",E.textContent=o.locked?"Detail, gallery, dan konsultasi":"Detail, gallery, inspeksi, dan transaksi",C.append(h,E);let L=document.createElement("div");L.className="flex flex-wrap gap-1.5",L.append(oe("car",e.mileage_km?`${Number(e.mileage_km).toLocaleString("id-ID")} km`:"KM belum ada"),oe("seat",e.seat_count?`${e.seat_count} kursi`:"Kursi belum ada"),oe("sparkles",o.locked?o.label:"Tersedia"));let z=document.createElement("span");return z.className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-[var(--pb-radius-lg)] border border-transparent bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] px-3 py-1.5 text-[10px] font-semibold text-white shadow-[var(--pb-shadow-card)]",z.append(g("eye",{className:"block h-3.5 w-3.5 shrink-0 leading-none"}),document.createTextNode(o.locked?"Lihat Status":"Lihat Detail")),b.append(p,u,C,L,z),s.append(m,b),i.append(s),r&&i.append(at({car:e,isFavorite:n,onToggleFavorite:a})),i}function at({car:e,isFavorite:t,onToggleFavorite:r}){let n=document.createElement("button");return n.type="button",n.dataset.favoriteToggle=String(e?.id??""),n.setAttribute("aria-pressed",t?"true":"false"),n.setAttribute("aria-label",t?`Hapus ${Y(e)} dari favorit`:`Simpan ${Y(e)} ke favorit`),n.title=t?"Hapus dari favorit":"Simpan ke favorit",n.className=nt(t),n.append(g("heart",{className:"block h-4 w-4 shrink-0 leading-none"})),n.addEventListener("click",a=>{a.preventDefault(),a.stopPropagation(),!n.disabled&&(n.disabled=!0,Promise.resolve(r?.(e)).catch(()=>null).finally(()=>{n.disabled=!1}))}),n}function nt(e){let t="absolute right-2.5 top-2.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-[var(--pb-shadow-card)] transition disabled:opacity-60";return e?`${t} border-transparent bg-[var(--pb-brand-primary)] text-white`:`${t} border-[var(--pb-border)] bg-white/90 text-[var(--pb-text-muted)] hover:text-[var(--pb-brand-primary)]`}function it(){let e=document.createElement("div");return e.className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/58 via-slate-950/16 to-transparent",e}function ot(e){let t=ee({car:e}),r=document.createElement("div");return r.className="absolute left-2.5 top-2.5 z-10 grid max-w-[calc(100%-20px)] gap-1.5 text-[10px]",t.locked&&r.append(H({label:t.label,variant:t.variant})),se(e)&&r.append(H({label:`Promo ${dt(e)}%`,variant:"danger"})),pt(e)&&r.append(H({label:"Inspeksi tersedia",variant:"success"})),r}function st(e){let t=document.createElement("div");t.className="absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1 px-3";let r=Math.max(3,Math.min(Array.isArray(e?.images)?e.images.length:0,4));return Array.from({length:r}).forEach((n,a)=>{let o=document.createElement("span");o.className=a===0?"h-1.5 w-4 rounded-full bg-[var(--pb-brand-primary)] shadow":"h-1.5 w-1.5 rounded-full bg-white/70",t.append(o)}),t}function ie(e,t,r){let n=document.createElement("div");n.className="grid min-w-0 grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-[16px] bg-[var(--pb-surface-card)] px-3 py-2 text-left sm:grid-cols-1 sm:justify-items-center sm:bg-transparent sm:px-0 sm:py-0 sm:text-center";let a=document.createElement("span");a.className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pb-surface-card)] text-[var(--pb-brand-secondary)] shadow-sm leading-none",a.append(g(e,{className:"block h-4 w-4 leading-none"}));let o=document.createElement("div");o.className="grid min-w-0 gap-0.5";let i=document.createElement("p");i.className="text-[10px] font-medium text-[var(--pb-text-muted)]",i.textContent=t;let s=document.createElement("p");return s.className="break-words text-[10px] font-bold text-[var(--pb-text)]",s.textContent=r,o.append(i,s),n.append(a,o),n}function oe(e,t){let r=document.createElement("span");return r.className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-[var(--pb-surface-muted)] px-2.5 py-1.5 text-[10px] font-semibold leading-none text-[var(--pb-text-muted)]",r.append(g(e,{className:"block h-3 w-3 shrink-0 leading-none"}),document.createTextNode(t)),r}function Y(e={}){return[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function lt(e){return se(e)?e.price_discount:e?.price_cash??e?.price_credit??0}function se(e){return Number(e?.price_discount??0)>0&&Number(e.price_discount)<Number(e?.price_cash??0)}function dt(e){let t=Number(e?.price_cash??0),r=Number(e?.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function pt(e){return["completed","published","passed"].includes(String(e?.inspection_summary_status??"").toLowerCase())}function ct(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(a=>a?.is_cover||a?.is_primary)??t[0]??null,n=e?.cover_image??e?.cover_image_url??e?.image_url??e?.primary_image_url??e?.thumbnail_url??e?.photo_url??(typeof e?.image=="string"?e.image:"")??(typeof r=="string"?r:"")??r?.url??r?.public_url??r?.file_url??r?.file_path??"";return mt(n)}function mt(e){let t=String(e??"").trim();return t?/^(https?:|data:image\/)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function Se(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#faf4ed"/>
          <stop offset="1" stop-color="#e5e7eb"/>
        </linearGradient>
      </defs>
      <rect width="960" height="620" rx="48" fill="url(#bg)"/>
      <path d="M230 370h500c34 0 62 28 62 62v18H168v-18c0-34 28-62 62-62Z" fill="#eab676"/>
      <path d="M302 282h258c40 0 78 19 102 51l28 37H250l52-88Z" fill="#eab676"/>
      <path d="M335 302h205c29 0 57 14 75 38l11 15H292l43-53Z" fill="#faf4ed"/>
      <circle cx="302" cy="454" r="48" fill="#111827"/>
      <circle cx="302" cy="454" r="22" fill="#f9fafb"/>
      <circle cx="658" cy="454" r="48" fill="#111827"/>
      <circle cx="658" cy="454" r="22" fill="#f9fafb"/>
      <path d="M216 410h540" stroke="#9a3412" stroke-width="12" stroke-linecap="round"/>
    </svg>`)}`}function bt(e){if(!e)return"";let t=new Date(e).getFullYear();return Number.isFinite(t)?String(t):""}function ut(e){return String(e).replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase())}function Ce({active:e="newest",onChange:t=null}={}){let r=document.createElement("div");return r.className="flex flex-wrap gap-2 xl:items-center",r}var ft=[{value:"newest",label:"Terbaru"},{value:"promo",label:"Promo"},{value:"price-low",label:"Termurah"},{value:"mileage-low",label:"KM rendah"}];function lr({filters:e={},quickFilter:t="newest",activeFilterCount:r=0,options:n={},onSearch:a=null,onQuickFilter:o=null,onOpenFilter:i=null}={}){let s=document.createElement("section");s.className="relative z-30 grid gap-1 rounded-[24px] border border-[var(--pb-card-border)] bg-white/95 p-2.5 text-[10px] shadow-card backdrop-blur sm:p-4 sm:text-xs xl:grid-cols-[minmax(0,1fr)_280px] sm:items-start",$(s,"catalog.search.bar");let m=document.createElement("form");m.className="grid gap-3 xl:col-span-2";let l=document.createElement("div");l.className="flex min-w-0 items-center gap-1 overflow-visible rounded-[var(--pb-radius-lg)] border border-[var(--pb-border)] bg-[var(--pb-form-search-bg)] p-1 shadow-[var(--pb-shadow-soft)]";let b=document.createElement("span"),p=document.createElement("input");p.name="keyword",p.type="search",p.value=e.keyword??"",p.placeholder="Cari mobil impian Anda...",p.className="min-w-0 flex-1 bg-transparent pr-1 text-xs text-[var(--pb-text-strong)] outline-none placeholder:text-xs placeholder:text-[var(--pb-text-muted)]",$(p,"catalog.search.input");let c=document.createElement("button");c.type="submit",c.className="grid h-7 w-7 shrink-0 place-items-center rounded-[var(--pb-radius-lg)] bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] text-white shadow-[var(--pb-shadow-soft)] transition hover:brightness-95 sm:h-8 sm:w-8",c.setAttribute("aria-label","Cari mobil"),c.append(g("search",{className:""})),l.append(b,p,c,gt({activeFilterCount:r,quickFilter:t,onQuickFilter:o,onOpenFilter:i})),m.append(l),m.addEventListener("submit",u=>{u.preventDefault(),a?.({keyword:new FormData(m).get("keyword")??""})}),s.append(m);let f=document.createElement("div");return f.className="grid min-w-0 gap-1",f.append(Ce({active:t,onChange:o})),s.append(f),s.append(ht({filters:e,options:n,onSearch:a})),s}function gt({activeFilterCount:e,quickFilter:t,onQuickFilter:r,onOpenFilter:n}){let a=document.createElement("div");a.className="relative z-40 flex shrink-0 items-center gap-1 overflow-visible text-[10px]",$(a,"catalog.filter.toolbar"),a.style.fontSize="12px";let o=P({label:"",variant:"secondary",onClick:()=>n?.(),designHook:"shared.button.secondary"});o.setAttribute("aria-label",e>0?`Filter, ${e} aktif`:"Filter"),o.classList.add("h-7","w-7","min-h-0","justify-center","rounded-[var(--pb-radius-lg)]","p-0","text-[10px]","sm:h-8","sm:w-8"),o.prepend(g("filter",{className:"h-4 w-4"}));let i=document.createElement("div");i.className="relative z-50 shrink-0 overflow-visible";let s=P({label:"",variant:"secondary",designHook:"shared.button.secondary"});s.setAttribute("aria-label","Urutkan"),s.classList.add("h-7","w-7","min-h-0","justify-center","rounded-[var(--pb-radius-lg)]","p-0","sm:h-8","sm:w-8"),s.prepend(g("sort",{className:"h-4 w-4"}));let m=document.createElement("div");return m.className="absolute right-0 top-[calc(100%+0.35rem)] z-[65] hidden w-[180px] rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-2 shadow-[var(--pb-shadow-elevated)]",ft.forEach(l=>{let b=document.createElement("button");b.type="button",b.className=l.value===t?"flex w-full items-center justify-between rounded-[var(--pb-radius-xl)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-left text-[10px] font-semibold text-[var(--pb-brand-secondary)]":"flex w-full items-center justify-between rounded-[var(--pb-radius-xl)] px-3 py-2 text-left text-[10px] font-medium text-[var(--pb-text-muted)] hover:bg-[var(--pb-surface-muted)]",b.textContent=l.label,b.addEventListener("click",()=>{m.classList.add("hidden"),r?.(l.value)}),l.value===t&&b.append(g("sparkles",{className:"h-4 w-4 shrink-0"})),m.append(b)}),s.addEventListener("click",()=>{m.classList.toggle("hidden")}),i.addEventListener("focusout",()=>{requestAnimationFrame(()=>{i.contains(document.activeElement)||m.classList.add("hidden")})}),i.append(s,m),a.append(o,i),a}function ht({filters:e,options:t,onSearch:r}){return""}var Le="pb-buyer-mobile-home-style",D=2;function br({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:a=0,favoritesExpanded:o=!1,latest:i=[],latestLoading:s=!1,search:m="",actions:l={}}={}){A();let b=document.createElement("section");b.id="byrm_page",b.className="byrm",b.dataset.ds="buyer.dashboard.mobile";let p=document.createElement("section");if(p.className="byrm-top",p.append(Pe({search:m,actions:l})),r){let f=document.createElement("section");f.className="byrm-slider",f.append(r),p.append(f)}let c=document.createElement("section");return c.className="byrm-body",c.append(yt({cars:n,total:a,expanded:o,searching:!!m,actions:l}),vt({cars:i,loading:s,searching:!!m,actions:l})),b.append(je({user:e,showroom:t,actions:l}),p,c),b}function ur(e){return A(),je(e)}function fr(e){return A(),Pe(e)}function gr(e){return A(),le(e)}function hr(e,t,r){return A(),de(e,t,r)}function xr(e=D){A();let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function yr(e){return A(),K(e)}function je({user:e,showroom:t,actions:r}){let n=document.createElement("header");n.id="byr_profile_header",n.className="byrm-header",n.dataset.ds="buyer.dashboard.profile_header";let a=document.createElement("button");if(a.id="byrm_brand_button",a.type="button",a.className="byrm-brand",a.setAttribute("aria-label",t?.name?`Katalog ${t.name}`:"Katalog showroom"),a.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let i=document.createElement("img");i.className="byrm-brand__logo",i.src=pe(t.logoUrl),i.alt=t.name||"Logo showroom",i.addEventListener("error",()=>{i.replaceWith(...Ie(t))},{once:!0}),a.append(i)}else a.append(...Ie(t));let o=document.createElement("section");if(o.className="byrm-header__actions",e)o.append(U({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),xt({user:e,actions:r}));else{let i=document.createElement("button");i.id="byrm_login_button",i.type="button",i.className="byrm-login",i.textContent="Masuk",i.addEventListener("click",()=>r.login?.()),o.append(i)}return n.append(a,o),n}function Ie(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(g("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function xt({user:e,actions:t}){let r=document.createElement("button");r.id="byrm_profile_button",r.type="button",r.className="byrm-avatar",r.setAttribute("aria-label","Buka profil buyer"),r.title="Profil",r.addEventListener("click",()=>t.navigate?.("/profile"));let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let a=document.createElement("img");a.src=pe(n),a.alt="Avatar buyer",a.addEventListener("error",()=>{r.textContent=Be(e)},{once:!0}),r.append(a)}else r.textContent=Be(e);return r}function Pe({search:e,actions:t,filterCount:r=0}){let n=document.createElement("form");n.id="byrm_search_form",n.className="byrm-search",n.setAttribute("role","search");let a=document.createElement("input");a.id="byrm_search_input",a.type="search",a.name="keyword",a.className="byrm-search__input",a.placeholder="Cari mobil impianmu",a.autocomplete="off",a.enterKeyHint="search",a.value=e,a.setAttribute("aria-label","Cari mobil impianmu");let o=document.createElement("button");if(o.id="byrm_search_button",o.type="submit",o.className="byrm-search__button",o.setAttribute("aria-label","Cari"),o.append(g("search")),n.addEventListener("submit",i=>{i.preventDefault(),a.blur(),t.search?.(a.value)}),a.addEventListener("search",()=>{a.value||t.search?.("")}),n.append(a),t.openFilter){let i=document.createElement("button");if(i.id="byrm_filter_button",i.type="button",i.className="byrm-search__button byrm-search__button--filter",i.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),i.append(g("filter")),r){let s=document.createElement("span");s.className="byrm-search__badge",s.textContent=String(r),i.append(s)}i.addEventListener("click",()=>t.openFilter()),n.append(i)}return n.append(o),n}function yt({cars:e,total:t,expanded:r,searching:n,actions:a}){let o=le({id:ge,title:"Mobil Favoritmu",linkLabel:t>D&&!n?r?"Ringkas":"Lihat Semua":"",onLink:a.toggleFavorites});if(!t)return o.append(K("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),o;if(!e.length)return o.append(K("Tidak ada mobil favorit yang cocok dengan pencarian.")),o;let i=r||n?e:e.slice(0,D);return o.append(de("byrm_favorites_grid",i,a)),o}function vt({cars:e,loading:t,searching:r,actions:n}){let a=le({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:n.openCatalog});if(t&&!e.length){let o=document.createElement("section");o.className="byrm-grid";for(let i=0;i<D;i+=1){let s=document.createElement("span");s.className="byrm-card byrm-card--skeleton",s.setAttribute("aria-hidden","true"),o.append(s)}return a.append(o),a}return e.length?(a.append(de("byrm_latest_grid",e.slice(0,D),n)),a):(a.append(K(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),a)}function le({id:e,title:t,linkLabel:r,onLink:n}){let a=document.createElement("section");a.id=e,a.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let i=document.createElement("h2");if(i.className="byrm-section__title",i.textContent=t,o.append(i),r){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${r} >`,s.addEventListener("click",()=>n?.()),o.append(s)}return a.append(o),a}function de(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(a=>n.append(wt(a,r))),n}function wt(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${F(e)}, ${Te(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let a=document.createElement("img");if(a.src=_t(e)||$e(),a.alt=F(e),a.loading="lazy",a.addEventListener("error",()=>{a.src=$e()},{once:!0}),n.append(a),String(e.listing_status??"").toLowerCase()==="view_sold"){let u=document.createElement("span");u.className="byrm-card__sold",u.textContent="Terjual",n.append(u)}else if(t.showPromo&&ze(e)>0){let u=document.createElement("span");u.className="byrm-card__sold byrm-card__promo",u.textContent=`Promo ${ze(e)}%`,n.append(u)}let o=document.createElement("span");o.className="byrm-card__body";let i=document.createElement("span");i.className="byrm-card__title",i.textContent=F(e);let s=document.createElement("span");s.className="byrm-card__meta";let m=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];m&&s.append(Ae("settings",String(m)));let l=Number(e.mileage_km??0);l>0&&s.append(Ae("gauge",`${l.toLocaleString("id-ID")} KM`));let b=document.createElement("span");if(b.className="byrm-card__price",b.textContent=Te(e),o.append(i,s,b),r.append(n,o),!t.toggleFavorite)return r;let p=document.createElement("section");p.className="byrm-card-wrap";let c=!!t.isFavorite?.(e),f=document.createElement("button");return f.id=`byrm_car_${e.id??"unknown"}_favorite`,f.type="button",f.className=c?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",f.setAttribute("aria-pressed",c?"true":"false"),f.setAttribute("aria-label",c?`Hapus ${F(e)} dari favorit`:`Simpan ${F(e)} ke favorit`),f.append(g("heart")),f.addEventListener("click",u=>{u.preventDefault(),u.stopPropagation(),t.toggleFavorite(e)}),p.append(r,f),p}function ze(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function Ae(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(g(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function K(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function F(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function Te(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function _t(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(a=>a?.is_cover||a?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return pe(n)}function pe(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function $e(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function Be(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function A(){if(document.getElementById(Le))return;let e=document.createElement("style");e.id=Le,e.textContent=`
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

    @media (min-width: 640px) {
      .byrm { margin-left: -1.25rem; margin-right: -1.25rem; }
    }

    /* Wadah alert shell yang kosong masih memberi padding atas 12px; di Home
       mobile header harus menempel ke tepi atas layar seperti desain. */
    main > div:empty:has(+ #page-outlet #byrm_page) {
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
      background: linear-gradient(90deg, #2d6d70 0%, #235a5f 55%, #183f45 100%);
      color: #ffffff;
    }

    .byrm-brand {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      max-width: 62%;
      padding: 0;
      border: 0;
      background: transparent;
      color: #ffffff;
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
      color: #ffffff;
    }

    .byrm-header .pb-notification-bell__icon {
      font-size: 18px;
      width: auto;
      height: auto;
      color: #ffffff;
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
      top: 6px;
      right: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.92);
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.18);
      color: #c4c4c4;
      font-size: 12px;
      cursor: pointer;
    }

    .byrm-card__heart--active { color: #e11d48; }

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

    @media (max-width: 767px) {
      body:has(.byrm--public) header[data-ds="shell.public.header"],
      body:has(.byrm--public) [data-ds="shell.public.root"] > div:empty {
        display: none !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}function Cr({activePath:e="/buyer",onNavigate:t=null,brandLabel:r="Buyer",brandIcon:n="car",user:a=null}={}){let o=document.createElement("nav");o.id="byrtx_desktop_top_nav",o.className="sticky top-0 z-40 hidden min-w-0 items-center justify-between gap-4 rounded-[1.75rem] border border-[var(--pb-border)] bg-[color-mix(in_srgb,var(--pb-surface-card)_92%,transparent)] p-3 shadow-[var(--pb-shadow-card)] backdrop-blur-xl md:flex",o.setAttribute("aria-label","Navigasi buyer desktop");let i=document.createElement("section");i.className="flex min-w-0 items-center gap-3 px-1",i.append(fe({size:"h-11 w-11",wrapperClassName:"rounded-full bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] text-white shadow-[var(--pb-shadow-soft)]",icon:n,iconSize:"h-5 w-5"}),De("strong","truncate text-sm font-black text-[var(--pb-text)]",r));let s=document.createElement("section");s.className="flex min-w-0 items-center justify-end gap-2",he.forEach(b=>s.append(kt(b,e,t)));let m=document.createElement("section");m.className="inline-flex shrink-0 items-center justify-end gap-2",m.append(U({idPrefix:"byr_desktop",onNavigate:t,withBackdrop:!0}),Et({user:a??St(),onNavigate:t}));let l=document.createElement("section");return l.className="flex min-w-0 items-center justify-end gap-2",l.append(s,m),o.append(i,l),o}function kt(e,t,r){let n=Nt(e,t),a=e.disabled?document.createElement("button"):document.createElement("a");a.id=`byrtx_nav_desktop_${e.id}`;let o=e.id==="catalog"?ue():e.path;return e.disabled?(a.type="button",a.disabled=!0,a.setAttribute("aria-disabled","true")):(o?a.href=e.id==="catalog"?o:`#${o}`:a.setAttribute("aria-disabled","true"),a.addEventListener("click",i=>{i.preventDefault(),o&&r?.(o)})),a.className=n?"inline-flex min-w-0 items-center justify-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-4 py-2 text-xs font-black text-[var(--pb-brand-secondary)] no-underline shadow-[var(--pb-shadow-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]":"inline-flex min-w-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--pb-text-muted)] no-underline transition hover:bg-[var(--pb-surface-muted)] hover:text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-55",n&&a.setAttribute("aria-current","page"),a.append(Lt({size:"h-7 w-7",className:n?"text-[var(--pb-brand-secondary)]":"text-[var(--pb-text-muted)]",icon:e.icon,iconSize:"h-4 w-4"}),De("span","truncate",e.label)),a.setAttribute("aria-label",e.label),a.title=e.label,a}function Et({user:e,onNavigate:t}={}){let r=document.createElement("button");r.type="button",r.className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",r.setAttribute("aria-label","Profil Saya"),r.title="Profil Saya",r.addEventListener("click",()=>t?.("/profile"));let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let a=document.createElement("img");return a.src=Ct(n),a.alt="Foto profil",a.loading="lazy",a.className="block h-full w-full object-cover",a.addEventListener("error",()=>{r.textContent=Fe(e)},{once:!0}),r.append(a),r}return r.textContent=Fe(e),r}function Nt(e,t){let r=String(t??"");return e.path==="/buyer"?r==="/buyer":e.path==="/buyer/portfolio"?r==="/buyer/portfolio"||r==="/buyer/transactions"||r.startsWith("/buyer/transactions/"):e.path==="/"?r==="/"||r==="/buyer/cars":r===e.path||r.startsWith(`${e.path}/`)}function St(){return S.get("auth.user",null)??S.get("working.profilePage.profile.data",null)??S.get("working.buyerAccount.profile.data",null)??{}}function Ct(e){let t=String(e??"").trim();return!t||t.startsWith("http://")||t.startsWith("https://")||t.startsWith("data:")||t.startsWith("/")?t:`/${t.replace(/^\/+/,"")}`}function Fe(e){let t=String(e?.name??e?.full_name??e?.username??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function Lt({size:e="h-10 w-10",className:t="",icon:r="info",iconSize:n="h-4 w-4"}={}){let a=document.createElement("span");return a.className=["inline-flex shrink-0 items-center justify-center leading-none",e,t].filter(Boolean).join(" "),a.append(g(r,{className:`block ${n} leading-none`})),a}function De(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}export{At as a,ye as b,Dt as c,Wt as d,Ot as e,Yt as f,Kt as g,er as h,lr as i,Cr as j,br as k,ur as l,fr as m,gr as n,hr as o,xr as p,yr as q};
