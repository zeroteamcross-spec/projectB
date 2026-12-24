import{D as k}from"./chunk-TW4Y7QLQ.js";var U="pcpv-style",V=4,Z=2.5,ee=56,g=null;function M(i,a,c,u){if(!i||!a||!c||!u)return{width:c||0,height:u||0};let o=Math.min(c/i,u/a);return{width:i*o,height:a*o}}function L(i,a,c,u){let o=Math.max(0,(c.width*a-u.width)/2),f=Math.max(0,(c.height*a-u.height)/2);return{x:y(i.x,-o,o)+0,y:y(i.y,-f,f)+0}}function X(i,a,c,u){let o=c/a;return{x:u.x-(u.x-i.x)*o,y:u.y-(u.y-i.y)*o}}function P(i,a,c){return c<1?0:(i+a+c)%c}function te(){g?.close()}function ie({urls:i=[],index:a=0,alt:c="Foto mobil",onClose:u=null}={}){let o=i.filter(Boolean);if(!o.length||typeof document>"u")return null;te(),ne();let f=document.activeElement,e={index:y(a,0,o.length-1),scale:1,pan:{x:0,y:0},swipe:0,photo:{width:0,height:0},pointers:new Map,gesture:null,lastTap:0,full:new Set},d=document.createElement("div");d.id="pcpv_viewer",d.className="pcpv pb-frame-fixed",d.tabIndex=-1,d.setAttribute("role","dialog"),d.setAttribute("aria-modal","true"),d.setAttribute("aria-label","Foto mobil layar penuh");let r=document.createElement("div");r.id="pcpv_stage",r.className="pcpv-stage";let s=document.createElement("img");s.id="pcpv_image",s.className="pcpv-image",s.alt=c,s.draggable=!1,r.append(s);let z=document.createElement("div");z.className="pcpv-top";let m=document.createElement("p");m.id="pcpv_counter",m.className="pcpv-counter",m.setAttribute("aria-live","polite");let C=D("pcpv_close_button","pcpv-close","Tutup foto","fa-xmark");C.addEventListener("click",()=>_()),z.append(m,C);let I=document.createElement("p");if(I.className="pcpv-hint",I.textContent=o.length>1?"Geser untuk foto lain \xB7 ketuk dua kali untuk perbesar":"Ketuk dua kali atau cubit untuk perbesar",d.append(r,z,I),o.length>1){let t=D("pcpv_previous_button","pcpv-nav is-prev","Foto sebelumnya","fa-chevron-right"),n=D("pcpv_next_button","pcpv-nav is-next","Foto berikutnya","fa-chevron-right");t.addEventListener("click",()=>v(-1)),n.addEventListener("click",()=>v(1)),d.append(t,n)}document.body.append(d),d.focus({preventScroll:!0}),s.addEventListener("load",()=>{e.photo=M(s.naturalWidth,s.naturalHeight,r.clientWidth,r.clientHeight),s.classList.remove("is-loading"),h()});let N=typeof ResizeObserver=="function"?new ResizeObserver(()=>K()):null;return N?.observe(r),r.addEventListener("pointerdown",j),r.addEventListener("pointermove",J),r.addEventListener("pointerup",W),r.addEventListener("pointercancel",W),r.addEventListener("wheel",q,{passive:!1}),d.addEventListener("keydown",Q),d.addEventListener("touchmove",t=>t.preventDefault(),{passive:!1}),S(),g={close:_},g;function S(){e.scale=1,e.pan={x:0,y:0},e.swipe=0,m.textContent=o.length>1?`${e.index+1} / ${o.length}`:"";let t=o[e.index];s.classList.add("is-loading"),s.src=e.full.has(t)?t:k(t,1280),s.complete&&s.naturalWidth&&(e.photo=M(s.naturalWidth,s.naturalHeight,r.clientWidth,r.clientHeight),s.classList.remove("is-loading")),h(),T(P(e.index,1,o.length)),T(P(e.index,-1,o.length))}function K(){s.naturalWidth&&(e.photo=M(s.naturalWidth,s.naturalHeight,r.clientWidth,r.clientHeight),e.pan=L(e.pan,e.scale,e.photo,b()),h())}function h(t=!1){s.style.width=`${e.photo.width}px`,s.style.height=`${e.photo.height}px`,s.style.transition=t?"transform 180ms ease-out":"none",s.style.transform=`translate(-50%, -50%) translate(${e.pan.x+e.swipe}px, ${e.pan.y}px) scale(${e.scale})`,d.classList.toggle("is-zoomed",e.scale>1.01)}function b(){return{width:r.clientWidth,height:r.clientHeight}}function v(t){o.length<2||(e.index=P(e.index,t,o.length),S())}function T(t){let n=o[t];if(n&&t!==e.index){let p=new Image;p.src=k(n,1280)}}function $(){let t=o[e.index],n=k(t,1280);if(e.full.has(t)||n===t)return;e.full.add(t);let p=new Image;p.onload=()=>{o[e.index]===t&&(s.src=t)},p.src=t}function R(t,n,p=!1){let l=y(t,1,V);e.pan=l<=1?{x:0,y:0}:L(X(e.pan,e.scale,l,n),l,e.photo,b()),e.scale=l,l>1&&$(),h(p)}function w(t){let n=r.getBoundingClientRect();return{x:t.clientX-n.left-n.width/2,y:t.clientY-n.top-n.height/2}}function j(t){if(!(t.button>0)){if(r.setPointerCapture?.(t.pointerId),e.pointers.set(t.pointerId,w(t)),e.pointers.size===2){let[n,p]=[...e.pointers.values()];e.gesture={type:"pinch",distance:Y(n,p),scale:e.scale,pan:{...e.pan},mid:G(n,p)},e.swipe=0}else if(e.pointers.size===1){let n=w(t);e.gesture={type:e.scale>1.01?"pan":"swipe",start:n,pan:{...e.pan},time:Date.now(),moved:!1}}}}function J(t){if(!e.pointers.has(t.pointerId)||!e.gesture)return;t.preventDefault(),e.pointers.set(t.pointerId,w(t));let n=e.gesture;if(n.type==="pinch"&&e.pointers.size>=2){let[B,O]=[...e.pointers.values()],x=y(n.scale*(Y(B,O)/Math.max(n.distance,1)),1,V),F=G(B,O),H=X(n.pan,n.scale,x,n.mid);e.scale=x,e.pan=x<=1?{x:0,y:0}:L({x:H.x+F.x-n.mid.x,y:H.y+F.y-n.mid.y},x,e.photo,b()),x>1&&$(),h();return}let p=e.pointers.get(t.pointerId),l=p.x-n.start.x,E=p.y-n.start.y;(Math.abs(l)>6||Math.abs(E)>6)&&(n.moved=!0),n.type==="pan"?(e.pan=L({x:n.pan.x+l,y:n.pan.y+E},e.scale,e.photo,b()),h()):n.type==="swipe"&&o.length>1&&(e.swipe=l,h())}function W(t){if(!e.pointers.has(t.pointerId))return;let n=e.pointers.get(t.pointerId);e.pointers.delete(t.pointerId),r.releasePointerCapture?.(t.pointerId);let p=e.gesture;if(p?.type==="pinch"){let l=[...e.pointers.values()][0];e.gesture=l?{type:"pan",start:l,pan:{...e.pan},time:Date.now(),moved:!0}:null;return}if(e.gesture=null,!!p){if(p.type==="swipe"){let l=n.x-p.start.x,E=n.y-p.start.y;if(e.swipe=0,o.length>1&&Math.abs(l)>=ee&&Math.abs(l)>Math.abs(E)){v(l<0?1:-1);return}h(!0)}if(!p.moved&&Date.now()-p.time<300){let l=Date.now();l-e.lastTap<320?(e.lastTap=0,R(e.scale>1.01?1:Z,n,!0)):e.lastTap=l}}}function q(t){t.preventDefault();let n=Math.exp(-t.deltaY*.0022);R(e.scale*n,w(t))}function Q(t){t.key==="ArrowLeft"?(t.preventDefault(),v(-1)):t.key==="ArrowRight"&&(t.preventDefault(),v(1))}function _(){g?.close===_&&(g=null,N?.disconnect(),d.remove(),f&&typeof f.focus=="function"&&f.isConnected&&f.focus({preventScroll:!0}),u?.(e.index))}}function D(i,a,c,u){let o=document.createElement("button");o.type="button",o.id=i,o.className=a,o.setAttribute("aria-label",c),o.title=c;let f=document.createElement("i");return f.className=`fa-solid ${u}`,f.setAttribute("aria-hidden","true"),o.append(f),o}function Y(i,a){return Math.hypot(i.x-a.x,i.y-a.y)}function G(i,a){return{x:(i.x+a.x)/2,y:(i.y+a.y)/2}}function y(i,a,c){return Math.min(Math.max(Number(i)||0,a),c)}function ne(){if(document.getElementById(U))return;let i=document.createElement("style");i.id=U,i.textContent=`
    .pcpv {
      position: fixed; inset: 0; z-index: 9000; background: #000; color: #fff;
      overscroll-behavior: contain; outline: none; animation: pcpv-in 160ms ease-out;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
    }
    @keyframes pcpv-in { from { opacity: 0; } to { opacity: 1; } }
    .pcpv-stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: zoom-in; }
    .pcpv.is-zoomed .pcpv-stage { cursor: grab; }
    .pcpv-image {
      position: absolute; left: 50%; top: 50%; max-width: none;
      user-select: none; -webkit-user-select: none; -webkit-user-drag: none;
      will-change: transform; transition: opacity 160ms;
    }
    .pcpv-image.is-loading { opacity: 0.35; }
    .pcpv-top {
      position: absolute; left: 0; right: 0; top: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 18px 16px;
      background: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0));
      pointer-events: none;
    }
    .pcpv-counter { margin: 0; font-size: 14px; font-weight: 600; letter-spacing: 0.02em; }
    .pcpv-close, .pcpv-nav {
      display: grid; place-items: center; border: 0; color: #fff; pointer-events: auto;
      background: rgba(255, 255, 255, 0.14); transition: background-color 150ms, opacity 150ms;
      -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
    }
    .pcpv-close { width: 40px; height: 40px; border-radius: 999px; font-size: 18px; }
    .pcpv-close:hover, .pcpv-nav:hover { background: rgba(255, 255, 255, 0.24); }
    .pcpv-close:focus-visible, .pcpv-nav:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .pcpv-nav {
      position: absolute; top: 50%; width: 40px; height: 40px; margin-top: -20px;
      border-radius: 999px; font-size: 15px;
    }
    .pcpv-nav.is-prev { left: 10px; }
    .pcpv-nav.is-prev i { transform: scaleX(-1); }
    .pcpv-nav.is-next { right: 10px; }
    .pcpv.is-zoomed .pcpv-nav, .pcpv.is-zoomed .pcpv-hint { opacity: 0; pointer-events: none; }
    .pcpv-hint {
      position: absolute; left: 0; right: 0; bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      margin: 0; padding: 0 16px; text-align: center; font-size: 12px; color: rgba(255, 255, 255, 0.62);
      pointer-events: none; transition: opacity 150ms;
    }
  `,document.head.append(i)}export{te as a,ie as b};
