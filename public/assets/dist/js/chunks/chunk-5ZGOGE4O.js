import{a as g}from"./chunk-DXB7VPM6.js";import{a as k,b as h}from"./chunk-ZXGABZYQ.js";import{d as _}from"./chunk-BXDRULDS.js";function x(e){return e.replace(/\D/g,"").length}function C(e,t){let a=String(t??"").trim();if(!a)return"";if(!/^\+?[\d\s().-]+$/.test(a))return`${e} hanya boleh berisi angka.`;let n=x(a);return n<9||n>15?`${e} harus 9-15 angka.`:""}function E(e,t){let a=String(t??"").trim();if(!a)return"";if(!/^[\d\s-]+$/.test(a))return`${e} hanya boleh berisi angka.`;let n=x(a);return n<5||n>20?`${e} harus 5-20 angka.`:""}var I="pbpay_ok_style",v="subscription-payment-success";function A({title:e="Pembayaran berhasil",message:t="",details:a=[],confirmLabel:n="Selesai"}={}){return w(),new Promise(r=>{let d=!1,m=()=>{d||(d=!0,h({notify:!1}),r())},s=document.createElement("section");s.id="pbpay_ok_dialog",s.className="pbpay-ok";let c=document.createElement("div");c.className="pbpay-ok-mark",c.innerHTML='<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle cx="28" cy="28" r="26"></circle><path d="M16 29 l8 8 l16 -17"></path></svg>';let i=document.createElement("h2");if(i.id="pbpay_ok_title",i.className="pbpay-ok-title",i.textContent=e,s.append(c,i),t){let o=document.createElement("p");o.className="pbpay-ok-text",o.textContent=t,s.append(o)}let u=a.filter(([o,l])=>o&&l);if(u.length){let o=document.createElement("dl");o.className="pbpay-ok-details",u.forEach(([l,N])=>{let f=document.createElement("div"),b=document.createElement("dt");b.textContent=l;let y=document.createElement("dd");y.textContent=N,f.append(b,y),o.append(f)}),s.append(o)}let p=_({label:n,variant:"primary",onClick:m});p.id="pbpay_ok_done_button",p.classList.add("w-full"),s.append(p),k(s,{key:v,title:"",description:"",size:"md",footer:null,panelId:"pbpay_ok_panel",bodyId:"pbpay_ok_body",panelClassName:"max-w-sm",onClose:()=>m()}),window.requestAnimationFrame(()=>p.focus?.())})}function w(){if(document.getElementById(I))return;let e=document.createElement("style");e.id=I,e.textContent=`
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
  `,document.head.append(e)}async function G(e,{clipboard:t=globalThis.navigator?.clipboard,documentRef:a=globalThis.document}={}){let n=String(e??"");if(t?.writeText)try{return await t.writeText(n),!0}catch{}if(!a?.body||typeof a.execCommand!="function")return!1;let r=a.createElement("textarea");r.value=n,r.setAttribute("readonly",""),r.style.position="fixed",r.style.opacity="0",a.body.append(r);try{return r.select(),!!a.execCommand("copy")}catch{return!1}finally{r.remove()}}var T=new Set;function H(e,t){return!e||T.has(e)?!1:(T.add(e),Promise.resolve().then(t).catch(()=>{}),!0)}function j(e){if(!e?.selected_plan_name||!g(e))return"";let t=e.subscription_bill?.total_amount??e.selected_plan_price??"";return["paket",e.id??"",e.selected_plan_name,e.selected_plan_selected_at??"",e.subscription_next_due_at??"",e.subscription_rejected_at??"",t].join("|")}function z(e,t){return!t?.id||!(Number(t.pay_amount)>0)?"":["addon",e??"",t.id,t.pay_amount,t.pay_months??""].join("|")}export{C as a,E as b,A as c,G as d,H as e,j as f,z as g};
