import{j as xe,k as _e,l as ve,r as re}from"./chunk-UFZDLIU4.js";import{b as V,i as H,l as we,n as ke}from"./chunk-EZAPV6WW.js";import{a as te,b as Ee}from"./chunk-XUDCNVUB.js";import{a as U}from"./chunk-DREBZVJV.js";import{A as $,D as F,g as S,k as he,n as g,o as ye,p as q,r as ee}from"./chunk-KASIPI7S.js";import{c as w}from"./chunk-DJQM5VBU.js";var Ft={async adminList(e={},t={}){let r=await w.get(`/admin/sliders${ee(e)}`,t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}},async adminGet(e,t={}){return(await w.get(`/admin/sliders/${encodeURIComponent(e)}`,t)).data?.slider??null},async adminCreate(e={},t={}){return(await this.adminCreateResponse(e,t)).slider},async adminCreateResponse(e={},t={}){let r=await w.post("/admin/sliders",e,t);return{slider:r.data?.slider??null,message:r.message??"Slider berhasil dibuat.",meta:r.meta??{}}},async adminUpdate(e,t={},r={}){return(await this.adminUpdateResponse(e,t,r)).slider},async adminUpdateResponse(e,t={},r={}){let n=await w.put(`/admin/sliders/${encodeURIComponent(e)}`,t,r);return{slider:n.data?.slider??null,message:n.message??"Slider berhasil diperbarui.",meta:n.meta??{}}},async adminDelete(e,t={}){return(await w.delete(`/admin/sliders/${encodeURIComponent(e)}`,t)).data?.slider??null},async adminRestore(e,t={}){return(await w.post(`/admin/sliders/${encodeURIComponent(e)}/restore`,{},t)).data?.slider??null},async adminToggle(e,t={}){return(await w.post(`/admin/sliders/${encodeURIComponent(e)}/toggle`,{},t)).data?.slider??null},async adminReorder(e=[],t={}){let r=await w.post("/admin/sliders/reorder",{items:e},t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}},async uploadImage(e,t={}){let r=new FormData;r.append("image",e);let n=await w.post("/admin/sliders/upload-image",r,t);return n.data?.asset??{url:n.data?.url??""}},async publicList(e={},t={}){let r=await w.get(`/sliders${ee(e)}`,t);return{sliders:r.data?.sliders??[],meta:r.meta??{}}}};var O={async list(e={}){let t=await w.get("/favorites",e);return ae(t.data)},async add(e,t={}){let r=await w.post("/favorites",{car_id:e},t);return ae(r.data)},async remove(e,t={}){let r=await w.delete(`/favorites/${encodeURIComponent(e)}`,t);return ae(r.data)}};function ae(e){return{cars:Array.isArray(e?.cars)?e.cars:[],carIds:Array.isArray(e?.car_ids)?e.car_ids.map(t=>Number(t)):[],total:Number(e?.total??0)}}var P="runtime.favorites";function Ne(){return q.isAuthenticated()&&q.role()==="buyer"}var Wt={state(){return S.get(P,null)??ze()},cars(){return this.state().cars},carIds(){return this.state().carIds},isLoaded(){return!!this.state().loadedAt},isFavorited(e){return this.carIds().some(t=>String(t)===String(e))},reset(e="favorites:reset"){S.patchState(P,ze(),e)},write(e,t="favorites:write"){let r={cars:Array.isArray(e?.cars)?e.cars:[],carIds:Array.isArray(e?.carIds)?e.carIds.map(n=>Number(n)):[],total:Number(e?.total??0),loadedAt:Date.now(),error:null,pending:!1};return S.patchState(P,r,t),r},async load({force:e=!1,signal:t}={}){if(!Ne())return this.reset("favorites:load-skipped"),this.state();if(!e&&this.isLoaded())return this.state();try{return this.write(await O.list({signal:t}),"favorites:loaded")}catch(r){throw S.patchState(P,{...this.state(),error:r?.message||"Daftar favorit gagal dimuat.",pending:!1},"favorites:load-error"),r}},async toggle(e){if(!Ne())return this.state();let t=Number(e),r=this.state(),n=this.isFavorited(t);S.patchState(P,{...r,carIds:n?r.carIds.filter(a=>Number(a)!==t):[t,...r.carIds],pending:!0},"favorites:toggle-optimistic");try{let a=n?await O.remove(t):await O.add(t);return this.write(a,n?"favorites:removed":"favorites:added")}catch(a){throw S.patchState(P,{...r,pending:!1,error:a?.message||"Favorit gagal disimpan."},"favorites:toggle-rollback"),a}}};function ze(){return{cars:[],carIds:[],total:0,loadedAt:null,error:null,pending:!1}}var Ae={elegant_gradient:"Elegant Gradient Hero",glassmorphism:"Glassmorphism Banner",minimal_product:"Minimal Product Highlight",full_image:"Full Image Banner"},Se=!1;function Zt({sliders:e=[],fallback:t=null,idPrefix:r="sld",context:n="public",onNavigate:a=null,resolveCtaUrl:o=null}={}){let i=it(e);if(!i.length)return typeof t=="function"?t():t;st();let s=i[0],l=ne(s),d=["public","buyer"].includes(n)&&i.length>1,m=`${r}_slider_banner`,p=document.createElement("section");p.id=m,p.className=["pb-slider-banner",d?"pb-slider-side-peek":"",d?"pb-slider-layout-pending":"",`pb-slider-${l}`,`pb-slider-anim-${Ie(s)}`,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].join(" "),p.dataset.ds=`${n}.slider.banner`,p.dataset.template=l;let b=document.createElement("section");b.className="pb-slider-track";let f=(d?[i[i.length-1],...i,i[0]]:i).map((x,z)=>{let v=document.createElement("section");return v.className="pb-slider-item",v.dataset.sliderItemIndex=String(d?Le(z-1,i.length):z),v.append(Ve(x,{idPrefix:r,onNavigate:a,resolveCtaUrl:o,count:i.length})),v});b.append(...f);let k=tt(i.length,0),h=0,_=d?1:0,N=null,C=null,L=()=>{window.clearTimeout(C),C=window.setTimeout(()=>E(0,!1),80)},E=(x=0,z=!0)=>{let v=f[_];if(!v)return;let J=d?(p.clientWidth-v.offsetWidth)/2:0;b.style.transition=z?"":"none",b.style.transform=`translate3d(${x+J-v.offsetLeft}px,0,0)`},c=(x,z="initial",v=!0,J=null)=>{h=Le(x,i.length),_=J??(d?h+1:h);let ue=i[h],fe=ne(ue),Ke=z==="prev"?"pb-slider-direction-prev":z==="next"?"pb-slider-direction-next":z==="initial"?"pb-slider-initial-static":"";p.dataset.template=fe,p.className=["pb-slider-banner",d?"pb-slider-side-peek":"",d&&p.classList.contains("pb-slider-layout-pending")?"pb-slider-layout-pending":"",`pb-slider-${fe}`,`pb-slider-anim-${Ie(ue)}`,Ke,n==="buyer"?"pb-slider-context-buyer":"pb-slider-context-public"].filter(Boolean).join(" "),f.forEach((D,Q)=>{let ge=Q===_,Ge=d&&Q===_-1,Xe=d&&Q===_+1;D.classList.toggle("pb-slider-item-active",ge),D.classList.toggle("pb-slider-item-before-active",Ge),D.classList.toggle("pb-slider-item-after-active",Xe),D.setAttribute("aria-hidden",ge?"false":"true")}),E(0,v),nt(k,h)},y=()=>{if(d){if(_===0){c(i.length-1,"initial",!1,i.length);return}_===i.length+1&&c(0,"initial",!1,1)}},I=()=>{let x=d?_+1:h+1;c(h+1,"next",!0,x)},R=()=>{let x=d?_-1:h-1;c(h-1,"prev",!0,x)},We=()=>{I(),j()},Ye=()=>{R(),j()},j=()=>{Z(),!(i.length<=1)&&(N=window.setTimeout(()=>{I(),j()},5200))},Z=()=>{N&&(window.clearTimeout(N),N=null)};k.addEventListener("click",x=>{let z=x.target?.closest?.("[data-slider-index]");if(!z)return;let v=Number(z.dataset.sliderIndex);c(v,v<h?"prev":"next",!0,d?v+1:v),j()}),rt(p,b,{enabled:i.length>1,slideCount:i.length,getActiveIndex:()=>h,onDrag:x=>E(x,!1),onSnapBack:()=>E(0,!0),onNext:We,onPrevious:Ye});let be=d&&typeof ResizeObserver=="function"?new ResizeObserver(L):null;return be?.observe(p),p.dispose=()=>{Z(),window.clearTimeout(C),window.removeEventListener("resize",L),be?.disconnect()},p.addEventListener("pb-slider:pause",Z),p.addEventListener("pb-slider:resume",j),window.addEventListener("resize",L),b.addEventListener("transitionend",x=>{x.target!==b||x.propertyName!=="transform"||y()}),p.append(b,k),c(0,"initial",!1),d&&requestAnimationFrame(()=>{requestAnimationFrame(()=>{E(0,!1),p.classList.remove("pb-slider-layout-pending")})}),j(),p}function Jt(){return Object.entries(Ae).map(([e,t])=>({value:e,label:t}))}function Qt(){return[{value:"landing_hero",label:"Landing Hero"},{value:"buyer_home",label:"Buyer Home"},{value:"public_home",label:"Public Home"}]}function Vt(){return[{value:"fade",label:"Fade"},{value:"slide",label:"Slide"},{value:"zoom",label:"Zoom"},{value:"rise",label:"Rise"},{value:"none",label:"None"}]}function Ze(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-gradient-inner";let i=document.createElement("section");i.className="pb-slider-copy",i.append(oe("Promo utama","sparkles"),B("h1","pb-slider-title",e.title||"Promo pilihan"),B("p","pb-slider-description",e.description||e.body_text||"Konten promo terbaru tersedia untuk katalog pilihan."),ie(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}));let s=W(e,"pb-slider-image-panel");return o.append(i,s),o}function Je(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");o.className="pb-slider-inner pb-slider-glass-inner";let i=W(e,"pb-slider-image-panel pb-slider-floating-media"),s=document.createElement("section");return s.className="pb-slider-glass-card",s.append(oe("Buyer banner","crown"),B("h1","pb-slider-title",e.title||"Rekomendasi premium"),B("p","pb-slider-description",e.description||e.body_text||"Banner personal untuk highlight terbaru."),ie(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o.append(i,s),o}function Qe(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n,count:a}){let o=document.createElement("section");return o.className="pb-slider-inner pb-slider-minimal-inner",o.append(W(e,"pb-slider-image-panel pb-slider-product-media"),et(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),o}function Ve(e,t){let r=ne(e);return r==="full_image"?qe(e):r==="glassmorphism"?Je(e,t):r==="minimal_product"?Qe(e,t):Ze(e,t)}function qe(e){let t=document.createElement("section");return t.className="pb-slider-inner pb-slider-full-image-inner",t.append(W(e,"pb-slider-full-image-panel")),t}function et(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let a=document.createElement("section");return a.className="pb-slider-copy pb-slider-product-copy",a.append(oe("Featured collection","tag"),B("h1","pb-slider-title",e.title||"Pilihan unggulan"),B("p","pb-slider-description",e.description||e.body_text||"Highlight produk terbaru dengan tampilan bersih."),ie(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n})),a}function W(e,t){let r=document.createElement("section");r.className=t;let n=ot(e.image_url);if(n){let a=document.createElement("img");a.src=n,a.alt=e.image_alt||e.title||"Slider image",a.loading="eager",a.className="pb-slider-image",r.append(a)}else r.append(g("car",{className:"pb-slider-placeholder-icon"}));return r}function ie(e,{idPrefix:t,onNavigate:r,resolveCtaUrl:n}){let a=e.cta_text||"Lihat Detail",o=typeof n=="function"?String(n(e.cta_url||"",e)||"").trim():String(e.cta_url||"").trim(),i=F({label:a,variant:"primary",onClick:()=>{if(o){if(o.startsWith("#/")){let s=o.slice(1);r?r(s):V(s);return}if(o.startsWith("/")){r?r(o):V(o);return}window.location.href=o}},designHook:"shared.button.primary"});return i.id=`${t}_slider_cta_button`,i.classList.add("pb-slider-cta"),i.append(g("arrowRight",{className:"block h-4 w-4 leading-none"})),i}function oe(e,t){let r=document.createElement("span");return r.className="pb-slider-pill",r.append(g(t,{className:"block h-3.5 w-3.5 leading-none"}),document.createTextNode(e)),r}function tt(e,t=0){let r=document.createElement("section");return r.className="pb-slider-dots",Array.from({length:Math.max(1,Math.min(Number(e||1),5))}).forEach((n,a)=>{let o=document.createElement("button");o.type="button",o.className=a===t?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",o.dataset.sliderIndex=String(a),o.setAttribute("aria-label",`Tampilkan slider ${a+1}`),o.setAttribute("aria-current",a===t?"true":"false"),r.append(o)}),r}function rt(e,t,{enabled:r,slideCount:n,getActiveIndex:a,onDrag:o,onSnapBack:i,onNext:s,onPrevious:l}){if(!r)return;let d=0,m=0,p=0,b=!1,u=!1,f=null,k=48,h=64;e.classList.add("pb-slider-swipeable");let _=c=>c?.closest?.("button,a,input,select,textarea"),N=(c,y,I)=>{_(I)||(b=!0,u=!1,d=c,m=y,p=c,e.dispatchEvent(new CustomEvent("pb-slider:pause")))},C=(c,y)=>{if(!b)return!1;let I=c-d,R=y-m;return p=c,!u&&Math.abs(R)>h&&Math.abs(R)>Math.abs(I)?(b=!1,i(),e.dispatchEvent(new CustomEvent("pb-slider:resume")),!1):Math.abs(I)<8?!1:(u=!0,t.classList.add("pb-slider-track-dragging"),o(at(I,a(),n)),!0)},L=c=>{if(!b)return;b=!1,t.classList.remove("pb-slider-track-dragging");let y=p-d,I=c-m;if(Math.abs(y)<k||Math.abs(I)>h){i(),e.dispatchEvent(new CustomEvent("pb-slider:resume"));return}if(y<0){s();return}l()},E=()=>{b=!1,u=!1,t.classList.remove("pb-slider-track-dragging"),i(),e.dispatchEvent(new CustomEvent("pb-slider:resume"))};e.addEventListener("pointerdown",c=>{c.pointerType==="mouse"&&c.button!==0||(N(c.clientX,c.clientY,c.target),b&&e.setPointerCapture&&e.setPointerCapture(c.pointerId))}),e.addEventListener("pointermove",c=>{C(c.clientX,c.clientY)&&c.preventDefault()}),e.addEventListener("pointerup",c=>{L(c.clientY),e.hasPointerCapture?.(c.pointerId)&&e.releasePointerCapture(c.pointerId)}),e.addEventListener("pointercancel",c=>{E(),e.hasPointerCapture?.(c.pointerId)&&e.releasePointerCapture(c.pointerId)}),e.addEventListener("touchstart",c=>{if(f!==null||!c.changedTouches.length)return;let y=c.changedTouches[0];f=y.identifier,N(y.clientX,y.clientY,c.target)},{passive:!0}),e.addEventListener("touchmove",c=>{if(f===null)return;let y=Ce(c.changedTouches,f);y&&C(y.clientX,y.clientY)&&c.preventDefault()},{passive:!1}),e.addEventListener("touchend",c=>{if(f===null)return;let y=Ce(c.changedTouches,f);y&&(f=null,L(y.clientY))},{passive:!0}),e.addEventListener("touchcancel",()=>{f=null,E()},{passive:!0})}function Ce(e,t){return Array.from(e).find(r=>r.identifier===t)??null}function at(e,t,r){let n=t<=0,a=t>=r-1;return n&&e>0||a&&e<0?e*.32:e}function nt(e,t){e.querySelectorAll("[data-slider-index]").forEach(r=>{let n=Number(r.dataset.sliderIndex)===Number(t);r.className=n?"pb-slider-dot pb-slider-dot-active":"pb-slider-dot",r.setAttribute("aria-current",n?"true":"false")})}function it(e){return(Array.isArray(e)?e:[]).filter(Boolean).filter(t=>t.is_active!==!1).sort((t,r)=>Number(t.sort_order??0)-Number(r.sort_order??0)).slice(0,5)}function Le(e,t){return t<=0?0:(Number(e)%t+t)%t}function ne(e){return Object.prototype.hasOwnProperty.call(Ae,e?.template_key)?e.template_key:"elegant_gradient"}function Ie(e){let t=String(e?.animation_key||"fade");return["fade","slide","zoom","rise","none"].includes(t)?t:"fade"}function ot(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function B(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}function st(){if(Se||typeof document>"u")return;Se=!0;let e=document.createElement("style");e.id="pb-slider-banner-styles",e.textContent=`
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
  `,document.head.append(e)}function or({car:e,onOpenDetail:t=null,showFavorite:r=!1,isFavorite:n=!1,onToggleFavorite:a=null}={}){let o=re({car:e}),i=Ee([],{designHook:"catalog.card.root"});i.className="group relative overflow-hidden rounded-[22px] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-0 shadow-[var(--pb-shadow-card)] backdrop-blur";let s=document.createElement("button");s.type="button",s.className="block w-full min-w-0 text-left focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",s.addEventListener("click",()=>t?.(e));let l=document.createElement("div");l.className="relative aspect-[1.82/1] overflow-hidden bg-[var(--pb-surface-muted)]";let d=document.createElement("img");d.src=gt(e)||Te(),d.alt=Y(e),d.loading="lazy",d.className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]",d.addEventListener("error",()=>{d.src=Te()},{once:!0}),l.append(d,pt(),ct(e),mt(e));let m=document.createElement("div");m.className="grid gap-2 bg-[var(--pb-surface-card)] px-3 pb-3 pt-2.5";let p=document.createElement("div");p.className="grid gap-0.5";let b=document.createElement("h2");b.className="line-clamp-2 break-words text-xs font-semibold leading-5 tracking-normal text-[var(--pb-text)]",b.textContent=Y(e);let u=document.createElement("p");u.className="line-clamp-1 break-words text-[10px] leading-4 text-[var(--pb-text-muted)]",u.textContent=[e.sub_model_name,e.location_name].filter(Boolean).join(" | ")||"Unit showroom",p.append(b,u);let f=document.createElement("div");f.className="hidden grid grid-cols-1 gap-2 rounded-[18px] border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] p-3 sm:grid-cols-3",f.append(se("calendar","Tahun",e?.year??yt(e?.registration_date)??"-"),se("sort","Transmisi",xt(e.transmission??"-")),se("location","Lokasi",e.location_name??"-"));let k=document.createElement("div");k.className="grid gap-1.5 rounded-[16px] border border-[color-mix(in_srgb,var(--pb-brand-primary)_24%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_10%,white)] px-3 py-2",$(k,"catalog.card.price");let h=document.createElement("div");h.className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5";let _=document.createElement("strong");if(_.className="break-words text-sm font-black leading-none tracking-normal text-[var(--pb-brand-secondary)]",_.textContent=te(bt(e)),h.append(_),de(e)){let E=document.createElement("span");E.className="text-[10px] font-semibold leading-none text-[var(--pb-text-muted)] line-through",E.textContent=te(e.price_cash),h.append(E)}let N=document.createElement("span");N.className="line-clamp-1 break-words text-[10px] font-semibold leading-4 text-[var(--pb-text-muted)]",N.textContent=o.locked?"Detail, gallery, dan konsultasi":"Detail, gallery, inspeksi, dan transaksi",k.append(h,N);let C=document.createElement("div");C.className="flex flex-wrap gap-1.5",C.append(le("car",e.mileage_km?`${Number(e.mileage_km).toLocaleString("id-ID")} km`:"KM belum ada"),le("seat",e.seat_count?`${e.seat_count} kursi`:"Kursi belum ada"),le("sparkles",o.locked?o.label:"Tersedia"));let L=document.createElement("span");return L.className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-[var(--pb-radius-lg)] border border-transparent bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] px-3 py-1.5 text-[10px] font-semibold text-white shadow-[var(--pb-shadow-card)]",L.append(g("eye",{className:"block h-3.5 w-3.5 shrink-0 leading-none"}),document.createTextNode(o.locked?"Lihat Status":"Lihat Detail")),m.append(p,f,k,C,L),s.append(l,m),i.append(s),r&&i.append(lt({car:e,isFavorite:n,onToggleFavorite:a})),i}function lt({car:e,isFavorite:t,onToggleFavorite:r}){let n=document.createElement("button");return n.type="button",n.dataset.favoriteToggle=String(e?.id??""),n.setAttribute("aria-pressed",t?"true":"false"),n.setAttribute("aria-label",t?`Hapus ${Y(e)} dari favorit`:`Simpan ${Y(e)} ke favorit`),n.title=t?"Hapus dari favorit":"Simpan ke favorit",n.className=dt(t),n.append(g("heart",{className:"block h-4 w-4 shrink-0 leading-none"})),n.addEventListener("click",a=>{a.preventDefault(),a.stopPropagation(),!n.disabled&&(n.disabled=!0,Promise.resolve(r?.(e)).catch(()=>null).finally(()=>{n.disabled=!1}))}),n}function dt(e){let t="absolute right-2.5 top-2.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-[var(--pb-shadow-card)] transition disabled:opacity-60";return e?`${t} border-transparent bg-[var(--pb-brand-primary)] text-white`:`${t} border-[var(--pb-border)] bg-white/90 text-[var(--pb-text-muted)] hover:text-[var(--pb-brand-primary)]`}function pt(){let e=document.createElement("div");return e.className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/58 via-slate-950/16 to-transparent",e}function ct(e){let t=re({car:e}),r=document.createElement("div");return r.className="absolute left-2.5 top-2.5 z-10 grid max-w-[calc(100%-20px)] gap-1.5 text-[10px]",t.locked&&r.append(U({label:t.label,variant:t.variant})),de(e)&&r.append(U({label:`Promo ${ut(e)}%`,variant:"danger"})),ft(e)&&r.append(U({label:"Inspeksi tersedia",variant:"success"})),r}function mt(e){let t=document.createElement("div");t.className="absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1 px-3";let r=Math.max(3,Math.min(Array.isArray(e?.images)?e.images.length:0,4));return Array.from({length:r}).forEach((n,a)=>{let o=document.createElement("span");o.className=a===0?"h-1.5 w-4 rounded-full bg-[var(--pb-brand-primary)] shadow":"h-1.5 w-1.5 rounded-full bg-white/70",t.append(o)}),t}function se(e,t,r){let n=document.createElement("div");n.className="grid min-w-0 grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-[16px] bg-[var(--pb-surface-card)] px-3 py-2 text-left sm:grid-cols-1 sm:justify-items-center sm:bg-transparent sm:px-0 sm:py-0 sm:text-center";let a=document.createElement("span");a.className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pb-surface-card)] text-[var(--pb-brand-secondary)] shadow-sm leading-none",a.append(g(e,{className:"block h-4 w-4 leading-none"}));let o=document.createElement("div");o.className="grid min-w-0 gap-0.5";let i=document.createElement("p");i.className="text-[10px] font-medium text-[var(--pb-text-muted)]",i.textContent=t;let s=document.createElement("p");return s.className="break-words text-[10px] font-bold text-[var(--pb-text)]",s.textContent=r,o.append(i,s),n.append(a,o),n}function le(e,t){let r=document.createElement("span");return r.className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-[var(--pb-surface-muted)] px-2.5 py-1.5 text-[10px] font-semibold leading-none text-[var(--pb-text-muted)]",r.append(g(e,{className:"block h-3 w-3 shrink-0 leading-none"}),document.createTextNode(t)),r}function Y(e={}){return[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function bt(e){return de(e)?e.price_discount:e?.price_cash??e?.price_credit??0}function de(e){return Number(e?.price_discount??0)>0&&Number(e.price_discount)<Number(e?.price_cash??0)}function ut(e){let t=Number(e?.price_cash??0),r=Number(e?.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function ft(e){return["completed","published","passed"].includes(String(e?.inspection_summary_status??"").toLowerCase())}function gt(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(a=>a?.is_cover||a?.is_primary)??t[0]??null,n=e?.cover_image??e?.cover_image_url??e?.image_url??e?.primary_image_url??e?.thumbnail_url??e?.photo_url??(typeof e?.image=="string"?e.image:"")??(typeof r=="string"?r:"")??r?.url??r?.public_url??r?.file_url??r?.file_path??"";return ht(n)}function ht(e){let t=String(e??"").trim();return t?/^(https?:|data:image\/)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function Te(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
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
    </svg>`)}`}function yt(e){if(!e)return"";let t=new Date(e).getFullYear();return Number.isFinite(t)?String(t):""}function xt(e){return String(e).replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase())}function je({active:e="newest",onChange:t=null}={}){let r=document.createElement("div");return r.className="flex flex-wrap gap-2 xl:items-center",r}var _t=[{value:"newest",label:"Terbaru"},{value:"promo",label:"Promo"},{value:"price-low",label:"Termurah"},{value:"mileage-low",label:"KM rendah"}];function ur({filters:e={},quickFilter:t="newest",activeFilterCount:r=0,options:n={},onSearch:a=null,onQuickFilter:o=null,onOpenFilter:i=null}={}){let s=document.createElement("section");s.className="relative z-30 grid gap-1 rounded-[24px] border border-[var(--pb-card-border)] bg-white/95 p-2.5 text-[10px] shadow-card backdrop-blur sm:p-4 sm:text-xs xl:grid-cols-[minmax(0,1fr)_280px] sm:items-start",$(s,"catalog.search.bar");let l=document.createElement("form");l.className="grid gap-3 xl:col-span-2";let d=document.createElement("div");d.className="flex min-w-0 items-center gap-1 overflow-visible rounded-[var(--pb-radius-lg)] border border-[var(--pb-border)] bg-[var(--pb-form-search-bg)] p-1 shadow-[var(--pb-shadow-soft)]";let m=document.createElement("span"),p=document.createElement("input");p.name="keyword",p.type="search",p.value=e.keyword??"",p.placeholder="Cari mobil impian Anda...",p.className="min-w-0 flex-1 bg-transparent pr-1 text-xs text-[var(--pb-text-strong)] outline-none placeholder:text-xs placeholder:text-[var(--pb-text-muted)]",$(p,"catalog.search.input");let b=document.createElement("button");b.type="submit",b.className="grid h-7 w-7 shrink-0 place-items-center rounded-[var(--pb-radius-lg)] bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] text-white shadow-[var(--pb-shadow-soft)] transition hover:brightness-95 sm:h-8 sm:w-8",b.setAttribute("aria-label","Cari mobil"),b.append(g("search",{className:""})),d.append(m,p,b,vt({activeFilterCount:r,quickFilter:t,onQuickFilter:o,onOpenFilter:i})),l.append(d),l.addEventListener("submit",f=>{f.preventDefault(),a?.({keyword:new FormData(l).get("keyword")??""})}),s.append(l);let u=document.createElement("div");return u.className="grid min-w-0 gap-1",u.append(je({active:t,onChange:o})),s.append(u),s.append(wt({filters:e,options:n,onSearch:a})),s}function vt({activeFilterCount:e,quickFilter:t,onQuickFilter:r,onOpenFilter:n}){let a=document.createElement("div");a.className="relative z-40 flex shrink-0 items-center gap-1 overflow-visible text-[10px]",$(a,"catalog.filter.toolbar"),a.style.fontSize="12px";let o=F({label:"",variant:"secondary",onClick:()=>n?.(),designHook:"shared.button.secondary"});o.setAttribute("aria-label",e>0?`Filter, ${e} aktif`:"Filter"),o.classList.add("h-7","w-7","min-h-0","justify-center","rounded-[var(--pb-radius-lg)]","p-0","text-[10px]","sm:h-8","sm:w-8"),o.prepend(g("filter",{className:"h-4 w-4"}));let i=document.createElement("div");i.className="relative z-50 shrink-0 overflow-visible";let s=F({label:"",variant:"secondary",designHook:"shared.button.secondary"});s.setAttribute("aria-label","Urutkan"),s.classList.add("h-7","w-7","min-h-0","justify-center","rounded-[var(--pb-radius-lg)]","p-0","sm:h-8","sm:w-8"),s.prepend(g("sort",{className:"h-4 w-4"}));let l=document.createElement("div");return l.className="absolute right-0 top-[calc(100%+0.35rem)] z-[65] hidden w-[180px] rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-2 shadow-[var(--pb-shadow-elevated)]",_t.forEach(d=>{let m=document.createElement("button");m.type="button",m.className=d.value===t?"flex w-full items-center justify-between rounded-[var(--pb-radius-xl)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-left text-[10px] font-semibold text-[var(--pb-brand-secondary)]":"flex w-full items-center justify-between rounded-[var(--pb-radius-xl)] px-3 py-2 text-left text-[10px] font-medium text-[var(--pb-text-muted)] hover:bg-[var(--pb-surface-muted)]",m.textContent=d.label,m.addEventListener("click",()=>{l.classList.add("hidden"),r?.(d.value)}),d.value===t&&m.append(g("sparkles",{className:"h-4 w-4 shrink-0"})),l.append(m)}),s.addEventListener("click",()=>{l.classList.toggle("hidden")}),i.addEventListener("focusout",()=>{requestAnimationFrame(()=>{i.contains(document.activeElement)||l.classList.add("hidden")})}),i.append(s,l),a.append(o,i),a}function wt({filters:e,options:t,onSearch:r}){return""}var $e="pb-buyer-mobile-home-style",M=2;function _r({user:e=null,showroom:t=null,slider:r=null,favorites:n=[],favoritesTotal:a=0,favoritesExpanded:o=!1,latest:i=[],latestLoading:s=!1,search:l="",actions:d={}}={}){A();let m=document.createElement("section");m.id="byrm_page",m.className="byrm",m.dataset.ds="buyer.dashboard.mobile";let p=document.createElement("section");if(p.className="byrm-top",p.append(De({search:l,actions:d,withFilter:!1})),r){let u=document.createElement("section");u.className="byrm-slider",u.append(r),p.append(u)}let b=document.createElement("section");return b.className="byrm-body",b.append(zt({cars:n,total:a,expanded:o,searching:!!l,actions:d}),St({cars:i,loading:s,searching:!!l,actions:d})),m.append(Re({user:e,showroom:t,actions:d}),p,b),m}function vr(e){return A(),Re(e)}function wr(e){return A(),De(e)}function kr(e){return A(),pe(e)}function Er(e,t,r){return A(),ce(e,t,r)}function Nr(e=M){A();let t=document.createElement("section");t.className="byrm-grid";for(let r=0;r<e;r+=1){let n=document.createElement("span");n.className="byrm-card byrm-card--skeleton",n.setAttribute("aria-hidden","true"),t.append(n)}return t}function zr(e){return A(),G(e)}function Sr({id:e="",title:t="",subtitle:r=""}={}){A();let n=document.createElement("section");e&&(n.id=e),n.className="byrm-title";let a=document.createElement("h1");if(a.className="byrm-title__text",a.textContent=t,n.append(a),r){let o=document.createElement("p");o.className="byrm-title__note",o.textContent=r,n.append(o)}return n}function Cr({selects:e=[],extra:t=null,hiddenCount:r=0,onOpenFilter:n=null}={}){A();let a=document.createElement("section");a.id="byrm_filter_row",a.className="byrm-filters";let o=document.createElement("section");if(o.className="byrm-filters__scroll",e.forEach(i=>o.append(kt(i))),t&&o.append(t),a.append(o),n){let i=document.createElement("button");i.id="byrm_filter_button",i.type="button",i.className="byrm-filters__open",i.setAttribute("aria-label",r?`Filter lengkap (${r} aktif)`:"Filter lengkap");let s=document.createElement("span");if(s.className="byrm-filters__open-icon",s.append(g("filter")),r){let d=document.createElement("span");d.className="byrm-search__badge",d.textContent=String(r),s.append(d)}let l=document.createElement("span");l.textContent="Filter",i.append(s,l),i.addEventListener("click",()=>n()),a.append(i)}return a}function kt({id:e,label:t,value:r="",options:n=[],onChange:a}){let o=document.createElement("label");o.className=r?"byrm-select byrm-select--active":"byrm-select";let i=document.createElement("select");i.id=e,i.className="byrm-select__input",i.setAttribute("aria-label",t);let s=document.createElement("option");s.value="",s.textContent=t,i.append(s);let l=n.map(([p])=>String(p));(r&&!l.includes(String(r))?[[r,String(r)],...n]:n).forEach(([p,b])=>{let u=document.createElement("option");u.value=String(p),u.textContent=b,i.append(u)}),i.value=String(r??""),i.addEventListener("change",()=>a?.(i.value));let m=document.createElement("span");return m.className="byrm-select__caret",m.setAttribute("aria-hidden","true"),m.append(g("chevron-down")),o.append(i,m),o}function Lr({transaction:e={},status:t=null,onOpen:r=null}={}){A();let n={...e.car??{}},a=document.createElement("button");a.id=`byrm_history_${e.id??"unknown"}_card`,a.type="button",a.className="byrm-history",a.addEventListener("click",()=>r?.(e));let o=document.createElement("span");o.className="byrm-history__media";let i=document.createElement("img");i.src=He(n)||X(),i.alt=T(n),i.loading="lazy",i.addEventListener("error",()=>{i.src=X()},{once:!0}),o.append(i);let s=document.createElement("span");s.className="byrm-history__body";let l=document.createElement("span");l.className="byrm-history__code",l.textContent=e.transaction_code?`#${e.transaction_code}`:`#${e.id??"-"}`;let d=document.createElement("span");d.className="byrm-history__title",d.textContent=T(n);let m=document.createElement("span");m.className="byrm-card__meta";let p=/^\d{4}/.exec(String(n.registration_date??""))?.[0];p&&m.append(K("settings",p));let b=Number(n.mileage_km??0);b>0&&m.append(K("gauge",`${b.toLocaleString("id-ID")} KM`));let u=document.createElement("span");u.className="byrm-history__price",u.textContent=`Rp${Math.round(Number(e.car_price??0)).toLocaleString("id-ID")}`;let f=document.createElement("span");f.className="byrm-history__foot";let k=document.createElement("span");if(k.className="byrm-history__date",k.append(g("calendar"),document.createTextNode(Et(e.created_at))),f.append(k),t?.label){let h=document.createElement("span");h.className=`byrm-history__status byrm-history__status--${t.tone??"neutral"}`,h.textContent=t.label,f.append(h)}return s.append(l,d,m,u,f),a.append(o,s),a}function Et(e){let t=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e??""));if(!t)return"-";let r=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];return`${Number(t[3])} ${r[Number(t[2])-1]??""} ${t[1]}`}function Re({user:e,showroom:t,actions:r,nav:n=null}){let a=document.createElement("header");a.id="byr_profile_header",a.className="byrm-header",a.dataset.ds="buyer.dashboard.profile_header";let o=xe(t?.headerColor);o&&(a.style.setProperty("--byrm-header-bg",ve(o)),a.style.setProperty("--byrm-header-fg",_e(o)));let i=document.createElement("button");if(i.id="byrm_brand_button",i.type="button",i.className="byrm-brand",i.setAttribute("aria-label",t?.name?`Katalog ${t.name}`:"Katalog showroom"),i.addEventListener("click",()=>r.openCatalog?.()),t?.logoUrl){let l=document.createElement("img");l.className="byrm-brand__logo",l.src=me(t.logoUrl),l.alt=t.name||"Logo showroom",l.addEventListener("error",()=>{l.replaceWith(...Pe(t))},{once:!0}),i.append(l)}else i.append(...Pe(t));let s=document.createElement("section");if(s.className="byrm-header__actions",e)s.append(H({idPrefix:"byr_mobile",compact:!0,onNavigate:r.navigate,withBackdrop:!0}),Nt({user:e,actions:r}));else{let l=document.createElement("button");l.id="byrm_login_button",l.type="button",l.className="byrm-login",l.textContent="Masuk",l.addEventListener("click",()=>r.login?.()),s.append(l)}return a.append(...[i,n,s].filter(Boolean)),a}function Pe(e){let t=document.createElement("span");t.className="byrm-brand__icon",t.append(g("carFront"));let r=document.createElement("span");return r.className="byrm-brand__name",r.textContent=e?.name||"Showroom",[t,r]}function Nt({user:e,actions:t}){let r=document.createElement("button");r.id="byrm_profile_button",r.type="button",r.className="byrm-avatar",r.setAttribute("aria-label","Buka profil buyer"),r.title="Profil",r.addEventListener("click",()=>t.navigate?.("/profile"));let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let a=document.createElement("img");a.src=me(n),a.alt="Avatar buyer",a.addEventListener("error",()=>{r.textContent=Me(e)},{once:!0}),r.append(a)}else r.textContent=Me(e);return r}function De({search:e,actions:t,filterCount:r=0,placeholder:n="Cari mobil impianmu",withFilter:a=!0}){let o=document.createElement("form");o.id="byrm_search_form",o.className="byrm-search",o.setAttribute("role","search");let i=document.createElement("input");i.id="byrm_search_input",i.type="search",i.name="keyword",i.className="byrm-search__input",i.placeholder=n,i.autocomplete="off",i.enterKeyHint="search",i.value=e,i.setAttribute("aria-label",n);let s=document.createElement("button");if(s.id="byrm_search_button",s.type="submit",s.className="byrm-search__button",s.setAttribute("aria-label","Cari"),s.append(g("search")),o.addEventListener("submit",l=>{l.preventDefault(),i.blur(),t.search?.(i.value)}),i.addEventListener("search",()=>{i.value||t.search?.("")}),o.append(i),t.openFilter&&a){let l=document.createElement("button");if(l.id="byrm_filter_button",l.type="button",l.className="byrm-search__button byrm-search__button--filter",l.setAttribute("aria-label",r?`Filter (${r} aktif)`:"Filter"),l.append(g("filter")),r){let d=document.createElement("span");d.className="byrm-search__badge",d.textContent=String(r),l.append(d)}l.addEventListener("click",()=>t.openFilter()),o.append(l)}return o.append(s),o}function zt({cars:e,total:t,expanded:r,searching:n,actions:a}){let o=pe({id:we,title:"Mobil Favoritmu",linkLabel:t>M&&!n?a.openFavorites?"Lihat Semua":r?"Ringkas":"Lihat Semua":"",onLink:a.openFavorites??a.toggleFavorites});if(!t)return o.append(G("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini.")),o;if(!e.length)return o.append(G("Tidak ada mobil favorit yang cocok dengan pencarian.")),o;let i=r||n?e:e.slice(0,M);return o.append(ce("byrm_favorites_grid",i,a)),o}function St({cars:e,loading:t,searching:r,actions:n}){let a=pe({id:"byrm_latest_section",title:"Koleksi Terbaru",linkLabel:"Lihat Semua",onLink:n.openCatalog});if(t&&!e.length){let o=document.createElement("section");o.className="byrm-grid";for(let i=0;i<M;i+=1){let s=document.createElement("span");s.className="byrm-card byrm-card--skeleton",s.setAttribute("aria-hidden","true"),o.append(s)}return a.append(o),a}return e.length?(a.append(ce("byrm_latest_grid",e.slice(0,M),n)),a):(a.append(G(r?"Tidak ada koleksi terbaru yang cocok dengan pencarian.":"Belum ada mobil di katalog showroom.")),a)}function pe({id:e,title:t,linkLabel:r,onLink:n}){let a=document.createElement("section");a.id=e,a.className="byrm-section";let o=document.createElement("section");o.className="byrm-section__head";let i=document.createElement("h2");if(i.className="byrm-section__title",i.textContent=t,o.append(i),r){let s=document.createElement("button");s.id=`${e}_more_button`,s.type="button",s.className="byrm-section__link",s.textContent=`${r} >`,s.addEventListener("click",()=>n?.()),o.append(s)}return a.append(o),a}function ce(e,t,r){let n=document.createElement("section");return n.id=e,n.className="byrm-grid",t.forEach(a=>n.append(Ct(a,r))),n}function Ct(e,t){let r=document.createElement("button");r.id=`byrm_car_${e.id??"unknown"}_card`,r.type="button",r.className="byrm-card",r.setAttribute("aria-label",`${T(e)}, ${Fe(e)}`),r.addEventListener("click",()=>t.openCar?.(e));let n=document.createElement("span");n.className="byrm-card__media";let a=document.createElement("img");if(a.src=He(e)||X(),a.alt=T(e),a.loading="lazy",a.addEventListener("error",()=>{a.src=X()},{once:!0}),n.append(a),String(e.listing_status??"").toLowerCase()==="view_sold"){r.classList.add("byrm-card--sold");let f=document.createElement("span");f.className="byrm-card__sold",f.textContent="Terjual",n.append(f)}else if(t.showPromo&&Be(e)>0){let f=document.createElement("span");f.className="byrm-card__sold byrm-card__promo",f.textContent=`Promo ${Be(e)}%`,n.append(f)}let o=document.createElement("span");o.className="byrm-card__body";let i=document.createElement("span");i.className="byrm-card__title",i.textContent=T(e);let s=document.createElement("span");s.className="byrm-card__meta";let l=e.year??e.production_year??/^\d{4}/.exec(String(e.registration_date??""))?.[0];l&&s.append(K("settings",String(l)));let d=Number(e.mileage_km??0);d>0&&s.append(K("gauge",`${d.toLocaleString("id-ID")} KM`));let m=document.createElement("span");if(m.className="byrm-card__price",m.textContent=Fe(e),o.append(i,s,m),r.append(n,o),!t.toggleFavorite)return r;let p=document.createElement("section");p.className="byrm-card-wrap";let b=!!t.isFavorite?.(e),u=document.createElement("button");return u.id=`byrm_car_${e.id??"unknown"}_favorite`,u.type="button",u.className=b?"byrm-card__heart byrm-card__heart--active":"byrm-card__heart",u.setAttribute("aria-pressed",b?"true":"false"),u.setAttribute("aria-label",b?`Hapus ${T(e)} dari favorit`:`Simpan ${T(e)} ke favorit`),u.append(g("heart")),u.addEventListener("click",f=>{f.preventDefault(),f.stopPropagation(),t.toggleFavorite(e)}),p.append(r,u),p}function Be(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0);return!t||!r||r>=t?0:Math.round((t-r)/t*100)}function K(e,t){let r=document.createElement("span");return r.className="byrm-card__meta-item",r.append(g(e,{className:"byrm-card__meta-icon"}),document.createTextNode(t)),r}function G(e){let t=document.createElement("p");return t.className="byrm-empty",t.textContent=e,t}function T(e={}){let t=String(e.model_name??"").trim(),r=String(e.sub_model_name??"").trim();return t&&r?`${t} ${r}`:[e.brand_name,e.model_name].filter(Boolean).join(" ")||`Mobil #${e.id??"-"}`}function Fe(e={}){let t=Number(e.price_cash??0),r=Number(e.price_discount??0),n=r>0&&(!t||r<t)?r:t||Number(e.price_credit??0);return`Rp${Math.round(n).toLocaleString("id-ID")}`}function He(e){let t=Array.isArray(e?.images)?e.images:[],r=t.find(a=>a?.is_cover||a?.is_primary)??t[0]??null,n=e?.cover_image||e?.cover_image_url||e?.car_cover_image||e?.image_url||e?.primary_image_url||e?.thumbnail_url||e?.photo_url||(typeof r=="string"?r:r?.url||r?.public_url||r?.file_url||r?.file_path)||"";return me(n)}function me(e){let t=String(e??"").trim();return t?/^(https?:|data:|blob:)/.test(t)||t.startsWith("/")?t:`/${t}`:""}function X(){return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>")}`}function Me(e={}){let t=e?.name??e?.full_name??e?.username??e?.email?.split("@")[0]??"Buyer";return String(t).split(/\s+/).filter(Boolean).slice(0,2).map(r=>r[0]?.toUpperCase()).join("")||"B"}function A(){if(document.getElementById($e))return;let e=document.createElement("style");e.id=$e,e.textContent=`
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
    @media (min-width: 768px) {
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
    }

    /* Layar tablet/desktop: gaya yang sama, dilebarkan. Isi dibatasi 1200px
       di tengah lewat --byrm-gutter, kartu 3-4 per baris, dan menu kapsul
       bawah (tersembunyi mulai md) pindah ke header. */
    @media (min-width: 768px) {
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
    }

    @media (min-width: 768px) and (max-width: 1023px) {
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    }

    @media (min-width: 1100px) {
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `,document.head.append(e)}function Fr({activePath:e="/buyer",onNavigate:t=null,brandLabel:r="Buyer",brandIcon:n="car",user:a=null}={}){let o=document.createElement("nav");o.id="byrtx_desktop_top_nav",o.className="sticky top-0 z-40 hidden min-w-0 items-center justify-between gap-4 rounded-[1.75rem] border border-[var(--pb-border)] bg-[color-mix(in_srgb,var(--pb-surface-card)_92%,transparent)] p-3 shadow-[var(--pb-shadow-card)] backdrop-blur-xl md:flex",o.setAttribute("aria-label","Navigasi buyer desktop");let i=document.createElement("section");i.className="flex min-w-0 items-center gap-3 px-1",i.append(ye({size:"h-11 w-11",wrapperClassName:"rounded-full bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] text-white shadow-[var(--pb-shadow-soft)]",icon:n,iconSize:"h-5 w-5"}),Oe("strong","truncate text-sm font-black text-[var(--pb-text)]",r));let s=document.createElement("section");s.className="flex min-w-0 items-center justify-end gap-2",ke.forEach(m=>s.append(Lt(m,e,t)));let l=document.createElement("section");l.className="inline-flex shrink-0 items-center justify-end gap-2",l.append(H({idPrefix:"byr_desktop",onNavigate:t,withBackdrop:!0}),It({user:a??Tt(),onNavigate:t}));let d=document.createElement("section");return d.className="flex min-w-0 items-center justify-end gap-2",d.append(s,l),o.append(i,d),o}function Lt(e,t,r){let n=At(e,t),a=e.disabled?document.createElement("button"):document.createElement("a");a.id=`byrtx_nav_desktop_${e.id}`;let o=e.id==="catalog"?he():e.path;return e.disabled?(a.type="button",a.disabled=!0,a.setAttribute("aria-disabled","true")):(o?a.href=e.id==="catalog"?o:`#${o}`:a.setAttribute("aria-disabled","true"),a.addEventListener("click",i=>{i.preventDefault(),o&&r?.(o)})),a.className=n?"inline-flex min-w-0 items-center justify-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-4 py-2 text-xs font-black text-[var(--pb-brand-secondary)] no-underline shadow-[var(--pb-shadow-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]":"inline-flex min-w-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--pb-text-muted)] no-underline transition hover:bg-[var(--pb-surface-muted)] hover:text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-55",n&&a.setAttribute("aria-current","page"),a.append($t({size:"h-7 w-7",className:n?"text-[var(--pb-brand-secondary)]":"text-[var(--pb-text-muted)]",icon:e.icon,iconSize:"h-4 w-4"}),Oe("span","truncate",e.label)),a.setAttribute("aria-label",e.label),a.title=e.label,a}function It({user:e,onNavigate:t}={}){let r=document.createElement("button");r.type="button",r.className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]",r.setAttribute("aria-label","Profil Saya"),r.title="Profil Saya",r.addEventListener("click",()=>t?.("/profile"));let n=e?.avatar_url??e?.photo_url??e?.profile_photo_url??"";if(n){let a=document.createElement("img");return a.src=jt(n),a.alt="Foto profil",a.loading="lazy",a.className="block h-full w-full object-cover",a.addEventListener("error",()=>{r.textContent=Ue(e)},{once:!0}),r.append(a),r}return r.textContent=Ue(e),r}function At(e,t){let r=String(t??"");return e.path==="/buyer"?r==="/buyer":e.path==="/buyer/portfolio"?r==="/buyer/portfolio"||r==="/buyer/transactions"||r.startsWith("/buyer/transactions/"):e.path==="/"?r==="/"||r==="/buyer/cars":r===e.path||r.startsWith(`${e.path}/`)}function Tt(){return S.get("auth.user",null)??S.get("working.profilePage.profile.data",null)??S.get("working.buyerAccount.profile.data",null)??{}}function jt(e){let t=String(e??"").trim();return!t||t.startsWith("http://")||t.startsWith("https://")||t.startsWith("data:")||t.startsWith("/")?t:`/${t.replace(/^\/+/,"")}`}function Ue(e){let t=String(e?.name??e?.full_name??e?.username??e?.email??"U").trim(),r=t.split(/\s+/).filter(Boolean);return r.length>=2?`${r[0][0]??""}${r[1][0]??""}`.toUpperCase():t.slice(0,2).toUpperCase()||"U"}function $t({size:e="h-10 w-10",className:t="",icon:r="info",iconSize:n="h-4 w-4"}={}){let a=document.createElement("span");return a.className=["inline-flex shrink-0 items-center justify-center leading-none",e,t].filter(Boolean).join(" "),a.append(g(r,{className:`block ${n} leading-none`})),a}function Oe(e,t,r){let n=document.createElement(e);return n.className=t,n.textContent=r??"",n}export{Ft as a,Ne as b,Wt as c,Zt as d,Jt as e,Qt as f,Vt as g,or as h,ur as i,Fr as j,_r as k,vr as l,wr as m,kr as n,Er as o,Nr as p,zr as q,Sr as r,Cr as s,Lr as t};
