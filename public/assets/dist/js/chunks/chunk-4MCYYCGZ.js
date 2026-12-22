import{a as k}from"./chunk-DXB7VPM6.js";import{a as b,b as y}from"./chunk-TYVARTFW.js";import{d as f}from"./chunk-OZV3XIXV.js";var h="pbpay_ok_style",E="subscription-payment-success";function j({title:e="Pembayaran berhasil",message:t="",details:g=[],confirmLabel:x="Selesai"}={}){return C(),new Promise(v=>{let p=!1,d=()=>{p||(p=!0,y({notify:!1}),v())},n=document.createElement("section");n.id="pbpay_ok_dialog",n.className="pbpay-ok";let s=document.createElement("div");s.className="pbpay-ok-mark",s.innerHTML='<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle cx="28" cy="28" r="26"></circle><path d="M16 29 l8 8 l16 -17"></path></svg>';let r=document.createElement("h2");if(r.id="pbpay_ok_title",r.className="pbpay-ok-title",r.textContent=e,n.append(s,r),t){let a=document.createElement("p");a.className="pbpay-ok-text",a.textContent=t,n.append(a)}let c=g.filter(([a,i])=>a&&i);if(c.length){let a=document.createElement("dl");a.className="pbpay-ok-details",c.forEach(([i,w])=>{let l=document.createElement("div"),m=document.createElement("dt");m.textContent=i;let u=document.createElement("dd");u.textContent=w,l.append(m,u),a.append(l)}),n.append(a)}let o=f({label:x,variant:"primary",onClick:d});o.id="pbpay_ok_done_button",o.classList.add("w-full"),n.append(o),b(n,{key:E,title:"",description:"",size:"md",footer:null,panelId:"pbpay_ok_panel",bodyId:"pbpay_ok_body",panelClassName:"max-w-sm",onClose:()=>d()}),window.requestAnimationFrame(()=>o.focus?.())})}function C(){if(document.getElementById(h))return;let e=document.createElement("style");e.id=h,e.textContent=`
    .pbpay-ok { display: grid; justify-items: center; gap: 0.75rem; padding: 0.75rem 0.25rem 0.25rem; text-align: center; }
    .pbpay-ok-mark { width: 5.5rem; height: 5.5rem; }
    .pbpay-ok-mark svg { display: block; width: 100%; height: 100%; overflow: visible; animation: pbpay-pop 0.35s ease-out 0.9s both; }
    .pbpay-ok-mark circle {
      fill: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff);
      stroke: var(--pb-success, #15803d); stroke-width: 3;
      stroke-dasharray: 166; stroke-dashoffset: 166;
      animation: pbpay-draw 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }
    .pbpay-ok-mark path {
      fill: none; stroke: var(--pb-success, #15803d); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round;
      stroke-dasharray: 48; stroke-dashoffset: 48;
      animation: pbpay-draw 0.4s cubic-bezier(0.65, 0, 0.45, 1) 0.55s forwards;
    }
    @keyframes pbpay-draw { to { stroke-dashoffset: 0; } }
    @keyframes pbpay-pop { 0% { transform: scale(1); } 50% { transform: scale(1.08); } 100% { transform: scale(1); } }
    .pbpay-ok-title { font-size: 1.25rem; line-height: 1.3; font-weight: 900; color: var(--pb-text-strong, #1c1917); }
    .pbpay-ok-text { max-width: 22rem; font-size: 0.8125rem; line-height: 1.6; color: var(--pb-text-muted, #57534e); }
    .pbpay-ok-details {
      display: grid; gap: 0.375rem; width: 100%; margin: 0.25rem 0 0; padding: 0.75rem 0.875rem;
      border-radius: 1rem; background: var(--pb-surface-muted, #faf4ed); text-align: left;
    }
    .pbpay-ok-details div { display: flex; justify-content: space-between; gap: 0.75rem; font-size: 0.75rem; line-height: 1.5; }
    .pbpay-ok-details dt { color: var(--pb-text-muted, #6f665e); font-weight: 600; }
    .pbpay-ok-details dd { margin: 0; color: var(--pb-text-strong, #1c1917); font-weight: 800; text-align: right; overflow-wrap: anywhere; }
    @media (prefers-reduced-motion: reduce) {
      .pbpay-ok-mark svg, .pbpay-ok-mark circle, .pbpay-ok-mark path { animation: none; stroke-dashoffset: 0; }
    }
  `,document.head.append(e)}var _=new Set;function S(e,t){return!e||_.has(e)?!1:(_.add(e),Promise.resolve().then(t).catch(()=>{}),!0)}function T(e){if(!e?.selected_plan_name||!k(e))return"";let t=e.subscription_bill?.total_amount??e.selected_plan_price??"";return["paket",e.id??"",e.selected_plan_name,e.selected_plan_selected_at??"",e.subscription_next_due_at??"",e.subscription_rejected_at??"",t].join("|")}function I(e,t){return!t?.id||!(Number(t.pay_amount)>0)?"":["addon",e??"",t.id,t.pay_amount,t.pay_months??""].join("|")}export{j as a,S as b,T as c,I as d};
