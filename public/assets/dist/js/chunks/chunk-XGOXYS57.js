import{ha as m,la as u}from"./chunk-DZ5MDUUT.js";import{c as b}from"./chunk-NO2PYAMW.js";var y="pb-buyer-flat-page-style";function E({id:t,ds:r="",title:n="",subtitle:i="",titleActions:a=[],actions:e={},body:o=[]}={}){l();let p=document.createElement("section");p.id=t,p.className="byrm byrm--app byrf",r&&(p.dataset.ds=r);let c=m({id:`${t}_title`,title:n,subtitle:i}),s=a.filter(Boolean);if(s.length){let d=document.createElement("section");d.className="byrf-title__actions",d.append(...s),c.append(d)}let f=document.createElement("section");return f.className="byrm-body byrf-body",f.append(...o.filter(Boolean)),p.append(u({actions:e}),c,f),p}function k({id:t="",title:r="",note:n="",className:i="",children:a=[]}={}){l();let e=document.createElement("section");if(t&&(e.id=t),e.className=["byrf-card",i].filter(Boolean).join(" "),r){let o=document.createElement("h2");o.className="byrf-card__title",o.textContent=r,e.append(o)}return n&&e.append(g(n)),e.append(...a.filter(Boolean)),e}function g(t,r=""){l();let n=document.createElement("p");return n.className=["byrf-card__note",r].filter(Boolean).join(" "),n.textContent=t??"",n}function N(t=[]){l();let r=document.createElement("dl");return r.className="byrf-rows",t.filter(Boolean).forEach(([n,i])=>{let a=document.createElement("div");a.className="byrf-row";let e=document.createElement("dt");e.textContent=n;let o=document.createElement("dd");o.textContent=i??"-",a.append(e,o),r.append(a)}),r}function v(t,r=""){l();let n=document.createElement("span");return n.className=`byrm-history__status byrm-history__status--${x(r)} byrf-pill`,n.textContent=t,n}function x(t){return t==="success"||t==="warning"||t==="danger"?t:"neutral"}function C({id:t="",label:r="",items:n=[],active:i="",onChange:a=null}={}){l();let e=document.createElement("nav");return t&&(e.id=t),e.className="byrf-chips",r&&e.setAttribute("aria-label",r),n.forEach(o=>{let p=o.id===i,c=document.createElement("button");if(c.type="button",t&&(c.id=`${t}_${o.id}`),c.className=p?"byrf-chip byrf-chip--active":"byrf-chip",c.setAttribute("aria-pressed",p?"true":"false"),c.append(document.createTextNode(o.label)),Number.isFinite(o.count)){let s=document.createElement("span");s.className="byrf-chip__count",s.textContent=String(o.count),c.append(s)}c.addEventListener("click",()=>a?.(o.id)),e.append(c)}),e}function B({id:t,value:r="",placeholder:n="",onInput:i=null}={}){l();let a=document.createElement("label");a.className="byrm-search byrf-search";let e=document.createElement("input");e.id=t,e.type="search",e.className="byrm-search__input",e.value=r,e.placeholder=n,e.autocomplete="off",e.setAttribute("aria-label",n),e.addEventListener("input",()=>i?.(e.value));let o=document.createElement("span");return o.className="byrm-search__button",o.setAttribute("aria-hidden","true"),o.append(b("search")),a.append(e,o),a}function F({id:t="",title:r="",text:n="",action:i=null}={}){l();let a=document.createElement("section");if(t&&(a.id=t),a.className="byrf-empty",r){let e=document.createElement("strong");e.textContent=r,a.append(e)}if(n){let e=document.createElement("p");e.textContent=n,a.append(e)}return i&&a.append(i),a}function l(){if(typeof document>"u"||document.getElementById(y))return;let t=document.createElement("style");t.id=y,t.textContent=`
    .byrf .byrm-title { gap: 4px; }
    .byrf .byrm-title__note { color: #6b6b6b; }
    .byrf-title__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .byrf-body { gap: 12px; }

    .byrf-card {
      display: grid;
      gap: 12px;
      min-width: 0;
      padding: 16px;
      border-radius: 10px;
      background: #ffffff;
      color: #111111;
    }
    .byrf-card__title { margin: 0; font-size: 14px; font-weight: 800; line-height: 1.25; }
    .byrf-card__note { margin: 0; font-size: 12px; line-height: 1.5; color: #6b6b6b; overflow-wrap: anywhere; }
    .byrf-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; min-width: 0; }

    .byrf-rows { display: grid; margin: 0; }
    .byrf-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 0;
      border-top: 1px solid #f0f0f0;
      font-size: 12px;
      line-height: 1.4;
    }
    .byrf-row:first-child { padding-top: 0; border-top: 0; }
    .byrf-row:last-child { padding-bottom: 0; }
    .byrf-row dt { color: #6b6b6b; }
    .byrf-row dd { margin: 0; font-weight: 700; text-align: right; overflow-wrap: anywhere; }

    .byrf-pill { flex: 0 0 auto; font-size: 10.5px; }

    .byrf-chips {
      display: flex;
      gap: 8px;
      margin: 0 calc(var(--byrm-gutter) * -1);
      padding: 0 var(--byrm-gutter) 2px;
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }
    .byrf-chips::-webkit-scrollbar { display: none; }
    .byrf-chip {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 6px;
      height: 34px;
      padding: 0 14px;
      border: 1px solid #e3e7ea;
      border-radius: 999px;
      background: #ffffff;
      color: #1f2937;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
    }
    .byrf-chip--active { border-color: var(--byrm-teal); background: var(--byrm-teal); color: #ffffff; }
    .byrf-chip__count {
      min-width: 18px;
      padding: 1px 6px;
      border-radius: 999px;
      background: #eceff1;
      color: #475569;
      font-size: 10.5px;
      font-weight: 700;
      text-align: center;
    }
    .byrf-chip--active .byrf-chip__count { background: rgba(255, 255, 255, 0.2); color: #ffffff; }

    .byrf .byrf-search { margin: 0; }

    .byrf-empty {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding: 28px 18px;
      border-radius: 10px;
      background: #ffffff;
      color: #6b6b6b;
      font-size: 12px;
      line-height: 1.5;
      text-align: center;
    }
    .byrf-empty strong { color: #111111; font-size: 14px; }
    .byrf-empty p { margin: 0; }

    /* Panel lama di dalam halaman rata (mis. instruksi pembayaran): kartu
       putih polos tanpa bingkai, bayangan, dan gradasi. */
    .byrf-stack { display: grid; gap: 12px; min-width: 0; }
    .byrf-stack > section,
    .byrf-stack > form,
    .byrf-stack > div {
      border-color: transparent;
      border-radius: 10px;
      background-color: #ffffff;
      background-image: none;
      box-shadow: none;
      backdrop-filter: none;
      padding: 16px;
    }
    .byrf-stack > .byrf-plain { padding: 0; border-radius: 0; background-color: transparent; }
  `,document.head.append(t)}export{E as a,k as b,g as c,N as d,v as e,x as f,C as g,B as h,F as i};
