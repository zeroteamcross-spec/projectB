import{d as S}from"./chunk-JUAJ3KFT.js";import{a as L}from"./chunk-FGYPVJAJ.js";import{c as k}from"./chunk-6CLVK232.js";var I="adu-style";function z(){if(typeof document>"u"||document.getElementById(I))return;let e=document.createElement("style");e.id=I,e.textContent=J,document.head.append(e)}function V({id:e="",ds:a="",className:r=""}={}){z();let i=document.createElement("section");return e&&(i.id=e),a&&(i.dataset.ds=a),i.className=["adu",r].filter(Boolean).join(" "),i}function G({id:e="",title:a="",subtitle:r="",actions:i=[]}={}){z();let d=document.createElement("header");e&&(d.id=e),d.className="adu-head";let n=document.createElement("div");n.className="adu-head-copy",n.append(f("h1","adu-title",a)),r&&n.append(f("p","adu-sub",r)),d.append(n);let s=i.filter(Boolean);if(s.length){let l=document.createElement("div");l.className="adu-head-actions",l.append(...s),d.append(l)}return d}function Q({id:e="",items:a=[],loading:r=!1}={}){z();let i=document.createElement("dl");return e&&(i.id=e),i.className="adu-stats",i.dataset.count=String(Math.min(a.length,5)),a.forEach(d=>{let n=document.createElement("div");d.id&&(n.id=d.id),n.className="adu-stat",n.dataset.tone=d.tone||"brand";let s=document.createElement("dt");if(s.className="adu-stat-label",d.icon){let t=document.createElement("span");t.className="adu-stat-icon",t.setAttribute("aria-hidden","true"),t.append(k(d.icon)),s.append(t)}s.append(f("span","",d.label));let l=typeof d.value=="number"?D(d.value):String(d.value??"\u2013"),o=f("dd","adu-stat-value",r?"\u2013":l);if(!r&&l.length>9&&o.classList.add("is-long"),d.onClick&&(n.classList.add("is-link"),n.tabIndex=0,n.setAttribute("role","link"),n.addEventListener("click",d.onClick),n.addEventListener("keydown",t=>{(t.key==="Enter"||t.key===" ")&&(t.preventDefault(),d.onClick(t))})),n.append(s,o),d.hint&&n.append(f("dd","adu-stat-hint",d.hint)),d.icon){let t=document.createElement("span");t.className="adu-stat-mark",t.setAttribute("aria-hidden","true"),t.append(k(d.icon)),n.append(t)}i.append(n)}),i}function U({id:e="",ds:a="",className:r="",tag:i="section"}={}){z();let d=document.createElement(i);return e&&(d.id=e),a&&(d.dataset.ds=a),d.className=["adu-card",r].filter(Boolean).join(" "),d}function F({title:e="",subtitle:a="",count:r="",icon:i="",tools:d=[]}={}){let n=document.createElement("div");n.className="adu-card-head";let s=document.createElement("div");s.className="adu-card-head-copy";let l=document.createElement("div");if(l.className="adu-card-title-row",i){let t=document.createElement("span");t.className="adu-card-icon",t.setAttribute("aria-hidden","true"),t.append(k(i)),l.append(t)}l.append(f("h2","adu-card-title",e)),r!==""&&r!==null&&r!==void 0&&l.append(H(String(r),"count")),s.append(l),a&&s.append(f("p","adu-card-sub",a)),n.append(s);let o=d.filter(Boolean);if(o.length){let t=document.createElement("div");t.className="adu-card-tools",t.append(...o),n.append(t)}return n}function Z({id:e="",ds:a="",search:r=null,selects:i=[],applyId:d="",resetId:n="",onApply:s=null,onReset:l=null,before:o=null}={}){z();let t=document.createElement("form");e&&(t.id=e),a&&(t.dataset.ds=a),t.className="adu-card adu-filter",t.dataset.selects=String(i.length),t.setAttribute("role","search"),t.noValidate=!0;let g=[];if(o){let u=document.createElement("div");u.className="adu-filter-lead",u.append(o),t.append(u)}if(r){let u=document.createElement("label");u.className="adu-search";let m=document.createElement("input");m.id=r.id,m.name=r.name||r.id,m.type="search",m.value=r.value??"",m.placeholder=r.placeholder??"Cari",m.setAttribute("aria-label",r.placeholder??"Cari"),m.className=`${L.form.control} adu-control`,u.append(k("search"),m),t.append(u),g.push(m)}if(i.length){let u=document.createElement("div");u.className="adu-selects",i.forEach(m=>{let h=document.createElement("select");h.id=m.id,h.name=m.name||m.id,h.className=`${L.form.control} adu-control`,h.setAttribute("aria-label",m.label),h.title=m.label,(m.options??[]).forEach(p=>{let v=document.createElement("option");v.value=p.value,v.textContent=p.label,v.selected=String(p.value)===String(m.value??""),h.append(v)}),u.append(h),g.push(h)}),t.append(u)}let N=()=>Object.fromEntries(g.map(u=>[u.name,u.tagName==="INPUT"?u.value.trim():u.value])),_=document.createElement("div");_.className="adu-filter-actions";let b=S({label:"Terapkan",variant:"ya"});d&&(b.id=d),b.type="submit",b.prepend(k("search",{className:"h-4 w-4"}));let x=S({label:"Reset",variant:"tidak"});return n&&(x.id=n),x.type="button",x.addEventListener("click",()=>{g.forEach(m=>{m.value=m.tagName==="SELECT"?m.options[0]?.value??"":""});let u=N();l?l(u):s?.(u)}),_.append(b,x),t.append(_),t.addEventListener("submit",u=>{u.preventDefault(),s?.(N())}),t}function ee({id:e="",ds:a="",title:r="",subtitle:i="",count:d="",icon:n="",tools:s=[],columns:l=[],template:o="",rows:t=[],rowId:g=null,rowClassName:N=null,loading:_=!1,emptyTitle:b="Belum ada data",emptyText:x="",emptyIcon:u="list",pager:m=null,before:h=null}={}){z();let p=U({id:e,ds:a,className:"adu-list"});r&&p.append(F({title:r,subtitle:i,count:d,icon:n,tools:s})),h&&p.append(h);let v=o||l.map(c=>c.actions?"auto":"minmax(0, 1fr)").join(" ");if(p.style.setProperty("--adu-cols",v),_){let c=document.createElement("div");c.className="adu-loading",c.setAttribute("aria-busy","true"),c.setAttribute("aria-label","Memuat data");for(let E=0;E<4;E+=1)c.append(f("div","adu-skeleton",""));return p.append(c),p}if(!t.length)return p.append(O({title:b,text:x,icon:u})),p;let w=document.createElement("div");w.className="adu-cols",w.setAttribute("aria-hidden","true"),l.forEach(c=>{let E=f("span",["adu-col",c.align?`is-${c.align}`:"",c.actions?"is-actions":""].filter(Boolean).join(" "),c.label);w.append(E)}),p.append(w);let y=document.createElement("ul");return y.className="adu-rows",t.forEach((c,E)=>{let C=document.createElement("li"),B=g?.(c,E);B&&(C.id=B),C.className=["adu-row",N?.(c)??""].filter(Boolean).join(" "),l.forEach((j,P)=>{let A=document.createElement("div");A.className=["adu-cell",P===0?"is-main":"",j.actions?"is-actions":"",j.align?`is-${j.align}`:"",j.className??""].filter(Boolean).join(" "),P>0&&!j.actions&&!j.hideLabel&&(A.dataset.label=j.label);let $=j.render(c,E);$ instanceof Node?A.append($):$!=null&&$!==""?A.append(f("span","adu-cell-text",String($))):A.classList.add("is-empty"),C.append(A)}),y.append(C)}),p.append(y),m&&p.append(m),p}function O({title:e="Belum ada data",text:a="",icon:r="list"}={}){z();let i=document.createElement("div");i.className="adu-empty";let d=document.createElement("span");return d.className="adu-empty-icon",d.setAttribute("aria-hidden","true"),d.append(k(r)),i.append(d,f("p","adu-empty-title",e)),a&&i.append(f("p","adu-empty-text",a)),i}function R({id:e="",page:a=1,totalPages:r=null,totalItems:i=0,perPage:d=10,pageSizeOptions:n=[10,20,50,100],itemLabel:s="data",onChange:l=null,onPerPageChange:o=null,ids:t={}}={}){z();let g=Math.max(0,Number(i)||0),N=Math.max(1,Number(d)||10),_=Math.max(1,Number(r)||Math.ceil(g/N)||1),b=Math.min(Math.max(1,Number(a)||1),_),x=document.createElement("nav");e&&(x.id=e),x.className="adu-pager",x.setAttribute("aria-label","Halaman");let u=g?(b-1)*N+1:0,m=Math.min(g,b*N);x.append(f("p","adu-pager-info",g?`${u}\u2013${m} dari ${D(g)} ${s}`:`0 ${s}`));let h=document.createElement("div");h.className="adu-pager-tools";let p=document.createElement("select");t.perPage&&(p.id=t.perPage),p.className="adu-pager-size",p.setAttribute("aria-label","Jumlah baris per halaman"),n.forEach(w=>{let y=document.createElement("option");y.value=String(w),y.textContent=`${w} baris`,y.selected=Number(w)===N,p.append(y)}),p.addEventListener("change",()=>o?.(Number(p.value))),h.append(p);let v=document.createElement("div");return v.className="adu-pages",v.append(T({id:t.previous,label:"Halaman sebelumnya",previous:!0,disabled:b<=1,onClick:()=>l?.(b-1)})),q(b,_).forEach(w=>{if(w==="..."){v.append(f("span","adu-page-gap","\u2026"));return}let y=w===b,c=document.createElement("button");c.type="button",c.className=`adu-page${y?" is-current":""}`,c.textContent=String(w);let E=typeof t.page=="function"?t.page(w,y):"";E&&(c.id=E),y?(c.setAttribute("aria-current","page"),c.disabled=!0):(c.setAttribute("aria-label",`Halaman ${w}`),c.addEventListener("click",()=>l?.(w))),v.append(c)}),v.append(T({id:t.next,label:"Halaman berikutnya",previous:!1,disabled:b>=_,onClick:()=>l?.(b+1)})),h.append(v),x.append(h),x}function M({id:e="",label:a,icon:r="",variant:i="",onClick:d=null,disabled:n=!1,iconOnly:s=!1}={}){z();let l=S({label:a,variant:i||"primary",onClick:d,disabled:n});return e&&(l.id=e),l.classList.add("adu-btn"),r&&l.prepend(k(r)),s&&(l.classList.add("is-icon"),l.setAttribute("aria-label",a),l.title=a,l.lastChild?.nodeType===Node.TEXT_NODE&&l.lastChild.remove()),l}function ae({idPrefix:e,noun:a,id:r,active:i=!0,onEdit:d=null,onToggle:n=null,onDelete:s=null,toggleLabels:l=["Nonaktifkan","Aktifkan"]}={}){return Y([d?M({id:`${e}_edit_${a}_button_desktop_${r}`,label:"Edit",icon:"edit",variant:"netral",onClick:d}):null,n?M({id:`${e}_toggle_${a}_button_desktop_${r}`,label:i?l[0]:l[1],icon:i?"eyeSlash":"eye",variant:i?"tidak":"ya",onClick:n}):null,s?M({id:`${e}_delete_${a}_button_desktop_${r}`,label:"Hapus",icon:"trash",variant:"tidak",onClick:s,iconOnly:!0}):null])}function re(e,a=["Aktif","Nonaktif"]){return H(e==="active"?a[0]:a[1],e==="active"?"success":"neutral")}function te(e,{page:a,perPage:r,totalItems:i,itemLabel:d,onPageChange:n,onPerPageChange:s,pageSizeOptions:l}={}){return R({id:`${e}_pagination_section`,page:a,perPage:r,totalItems:i,itemLabel:d,pageSizeOptions:l,onChange:n,onPerPageChange:s,ids:{previous:`${e}_pagination_previous_button`,next:`${e}_pagination_next_button`,page:(o,t)=>t?`${e}_pagination_page_current_${o}`:`${e}_pagination_page_button_${o}`,perPage:`${e}_rows_per_page_input`}})}function Y(e=[]){let a=document.createElement("div");return a.className="adu-actions",a.append(...e.filter(Boolean)),a}function H(e,a="neutral"){return z(),f("span",`adu-pill is-${a}`,e)}function ie(e=[]){let a=document.createElement("div");return a.className="adu-pills",a.append(...e.filter(Boolean)),a}function de({lead:e=null,title:a="",subtitle:r="",meta:i=[],extra:d=null}={}){let n=document.createElement("div");if(n.className="adu-main",e){let o=document.createElement("span");if(o.className="adu-lead",e.image){o.classList.add("is-image");let t=document.createElement("img");t.src=e.image,t.alt=e.alt??"",t.loading="lazy",t.decoding="async",t.addEventListener("error",()=>{o.classList.remove("is-image"),o.classList.add("is-missing"),o.replaceChildren(k(e.fallbackIcon||"image"))},{once:!0}),o.append(t)}else e.initials?(o.classList.add("is-initials"),o.textContent=e.initials):e.icon&&(o.append(k(e.icon)),e.placeholder&&(o.classList.add("is-missing"),o.append(f("span","adu-lead-text",e.placeholder))));e.wide&&o.classList.add("is-wide"),n.append(o)}let s=document.createElement("div");if(s.className="adu-main-copy",s.append(f("p","adu-main-title",a)),r){let o=f("p","adu-main-sub",r);o.title=r,s.append(o)}let l=i.filter(o=>o!=null&&o!==""&&!(typeof o=="object"&&!(o instanceof Node)&&!o.text));if(l.length){let o=document.createElement("p");o.className="adu-meta",l.forEach(t=>{if(t instanceof Node)o.append(t);else if(typeof t=="object"){o.classList.add("has-icons");let g=document.createElement("span");g.className="adu-meta-item",t.icon&&g.append(k(t.icon)),g.append(f("span","",String(t.text))),o.append(g)}else o.append(f("span","",String(t)))}),s.append(o)}return d&&s.append(d),n.append(s),n}function ne(e="",a="",{strong:r=!1}={}){let i=document.createElement("div");return i.className="adu-stack",i.append(f("span",r?"adu-stack-main is-strong":"adu-stack-main",e||"-")),a&&i.append(f("span","adu-stack-sub",a)),i}function oe({id:e="",text:a="",tone:r="danger"}={}){z();let i=f("p",`adu-msg is-${r}`,a);return e&&(i.id=e),i.setAttribute("role",r==="danger"?"alert":"status"),i}function le(e=""){let a=String(e||"").trim();if(!a)return"?";let r=a.replace(/@.*$/,"").split(/[\s._-]+/).filter(Boolean);return(r.length>1?r[0][0]+r[1][0]:(r[0]??"?").slice(0,2)).toUpperCase()}function D(e){return new Intl.NumberFormat("id-ID").format(Number(e)||0)}function T({id:e,label:a,previous:r,disabled:i,onClick:d}){let n=document.createElement("button");return n.type="button",n.className=`adu-page-arrow${r?" is-prev":""}`,e&&(n.id=e),n.disabled=i,n.setAttribute("aria-label",a),n.title=a,n.append(k("chevronRight")),i||n.addEventListener("click",d),n}function q(e,a){if(a<=7)return Array.from({length:a},(n,s)=>s+1);let r=[1],i=Math.max(2,e-1),d=Math.min(a-1,e+1);i>2&&r.push("...");for(let n=i;n<=d;n+=1)r.push(n);return d<a-1&&r.push("..."),r.push(a),r}function f(e,a,r){let i=document.createElement(e);return a&&(i.className=a),i.textContent=r??"",i}var J=`
  .adu {
    --adu-c: var(--pb-brand-primary, #1e81b0);
    --adu-text: #111827; --adu-muted: #6b7280; --adu-line: #eee8e1; --adu-soft: #f6f3ef;
    display: grid; gap: 1rem; min-width: 0; container: adu / inline-size; color: var(--adu-text);
  }

  /* Judul halaman */
  .adu-head { display: grid; gap: 0.875rem; padding: 0.25rem 0.125rem 0; }
  .adu-head-copy { min-width: 0; }
  .adu-title { margin: 0; font-size: 1.5rem; line-height: 1.2; font-weight: 800; letter-spacing: -0.01em; }
  .adu-sub { margin: 0.375rem 0 0; max-width: 46rem; font-size: 0.8125rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-head-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .adu-head-actions > button, .adu-head-actions > a { flex: 1 1 auto; min-height: 2.625rem; }

  .adu-card {
    min-width: 0; background: #ffffff; border: 1px solid var(--adu-line); border-radius: 1.25rem;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 18px 40px -28px rgba(15, 23, 42, 0.28);
  }
  .adu-card-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem 0.75rem; padding: 1rem 1rem 0.875rem; }
  .adu-card-head-copy { display: grid; gap: 0.25rem; min-width: 0; }
  .adu-card-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
  .adu-card-icon {
    display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem; flex: none; font-size: 0.8125rem;
    color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 11%, #ffffff);
  }
  .adu-card-title { margin: 0; font-size: 0.9375rem; line-height: 1.35; font-weight: 700; }
  .adu-card-sub { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-card-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .adu-card-body { display: grid; gap: 0.875rem; padding: 0 1rem 1rem; }

  /* Ringkasan: petak berwarna, dua kolom di area sempit. */
  .adu-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; margin: 0; }
  .adu-stat {
    position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 0.375rem; align-content: start;
    min-width: 0; margin: 0; padding: 0.875rem 0.875rem 1rem; border-radius: 1rem; color: #ffffff;
    background: linear-gradient(135deg, var(--adu-from) 0%, var(--adu-to) 100%);
    box-shadow: 0 14px 26px -18px var(--adu-from);
  }
  .adu-stat[data-tone="brand"] { --adu-from: color-mix(in srgb, var(--adu-c) 78%, #000000); --adu-to: var(--adu-c); }
  .adu-stat[data-tone="orange"] { --adu-from: #c2410c; --adu-to: #e11d48; }
  .adu-stat[data-tone="violet"] { --adu-from: #4338ca; --adu-to: #7c3aed; }
  .adu-stat[data-tone="green"] { --adu-from: #047857; --adu-to: #0f766e; }
  .adu-stat[data-tone="amber"] { --adu-from: #92400e; --adu-to: #b45309; }
  .adu-stat[data-tone="sky"] { --adu-from: #075985; --adu-to: #0369a1; }
  .adu-stat[data-tone="rose"] { --adu-from: #9f1239; --adu-to: #be123c; }
  .adu-stat[data-tone="slate"] { --adu-from: #1f2937; --adu-to: #475569; }
  .adu-stat::before {
    content: ""; position: absolute; z-index: -1; top: -4.5rem; right: -3rem; width: 10rem; height: 10rem; border-radius: 999px;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 70%); pointer-events: none;
  }
  .adu-stat-label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; font-size: 0.75rem; line-height: 1.3; font-weight: 600; }
  .adu-stat-icon {
    flex: none; display: grid; place-items: center; width: 1.625rem; height: 1.625rem; border-radius: 0.5rem;
    background: rgba(255, 255, 255, 0.2); font-size: 0.75rem; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
  }
  .adu-stat-value { margin: 0; font-size: 1.5rem; line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  /* Lebar petak = wadah: nominal panjang mengecil mengikuti lebar petak. */
  .adu-stat { container-type: inline-size; }
  .adu-stat-value.is-long { font-size: clamp(0.9375rem, 10cqi, 1.375rem); line-height: 1.4; white-space: nowrap; overflow-wrap: normal; }
  .adu-stat.is-link { cursor: pointer; transition: transform 150ms, box-shadow 150ms; }
  .adu-stat.is-link:hover { transform: translateY(-1px); box-shadow: 0 18px 30px -18px var(--adu-from); }
  .adu-stat.is-link:focus-visible { outline: 3px solid color-mix(in srgb, var(--adu-from) 45%, #ffffff); outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { .adu-stat.is-link:hover { transform: none; } }
  .adu-stat-hint { margin: 0; font-size: 0.6875rem; line-height: 1.4; opacity: 0.88; }
  .adu-stat-mark {
    position: absolute; z-index: -1; right: -0.5rem; bottom: -1rem; font-size: 4.25rem; line-height: 1;
    color: rgba(255, 255, 255, 0.13); transform: rotate(-12deg); pointer-events: none;
  }

  /* Saring */
  .adu-filter { display: grid; gap: 0.625rem; padding: 0.875rem; }
  .adu-filter-lead { min-width: 0; }
  .adu-search { position: relative; min-width: 0; }
  .adu-search > i { position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%); color: var(--adu-muted); font-size: 0.8125rem; pointer-events: none; }
  .adu-search > input { padding-left: 2.375rem; }
  .adu .adu-control { min-height: 2.75rem; max-height: none; font-size: 0.8125rem; }
  .adu-selects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
  .adu-filter[data-selects="1"] .adu-selects { grid-template-columns: minmax(0, 1fr); }
  .adu-filter-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.625rem; min-width: 0; }
  .adu-filter-actions > button { min-height: 2.75rem; }

  /* Pilihan berbentuk tab (mis. level user, status paket). */
  .adu-tabs { display: flex; flex-wrap: wrap; gap: 0.375rem; min-width: 0; }
  .adu-tab {
    display: inline-flex; align-items: center; gap: 0.4rem; min-height: 2.25rem; padding: 0 0.875rem; border-radius: 999px;
    border: 1px solid var(--adu-line); background: #ffffff; color: #374151; font-size: 0.75rem; font-weight: 600; cursor: pointer;
    transition: background-color 150ms, color 150ms, border-color 150ms;
  }
  .adu-tab:hover { background: var(--adu-soft); }
  .adu-tab.is-active { border-color: transparent; color: #ffffff; background: var(--adu-c); }
  .adu-tab-count {
    display: inline-grid; place-items: center; min-width: 1.25rem; height: 1.25rem; padding: 0 0.3rem; border-radius: 999px;
    font-size: 0.625rem; font-weight: 700; background: var(--adu-soft); color: #44403c;
  }
  .adu-tab.is-active .adu-tab-count { background: rgba(255, 255, 255, 0.22); color: #ffffff; }

  /* Label status */
  .adu-pills { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.375rem; min-width: 0; }
  .adu-pills.is-column { flex-direction: column; flex-wrap: nowrap; }
  .adu-pill {
    display: inline-flex; align-items: center; gap: 0.3rem; min-height: 1.5rem; padding: 0 0.5625rem; border-radius: 999px;
    font-size: 0.6875rem; line-height: 1.2; font-weight: 600; white-space: nowrap; background: var(--adu-soft); color: #44403c;
  }
  .adu-pill.is-success { background: #e7f6ee; color: #166534; }
  .adu-pill.is-warning { background: #fff1e6; color: #9a3412; }
  .adu-pill.is-danger { background: #fdecec; color: #991b1b; }
  .adu-pill.is-info { background: #e8f3fa; color: #075985; }
  .adu-pill.is-violet { background: #eef0ff; color: #3730a3; }
  .adu-pill.is-count { background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); color: color-mix(in srgb, var(--adu-c) 80%, #000000); }

  /* Daftar */
  .adu-list { container: adulist / inline-size; overflow: hidden; }
  .adu-cols { display: none; }
  .adu-rows { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--adu-line); }
  .adu-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.625rem; padding: 0.875rem 1rem; border-bottom: 1px solid var(--adu-line); transition: background-color 150ms; }
  .adu-row:last-child { border-bottom: 0; }
  .adu-row:hover { background: #fcfbf9; }
  .adu-row.is-muted .adu-main-title { color: #6b7280; }
  .adu-row.is-selected { background: color-mix(in srgb, var(--adu-c) 7%, #ffffff); box-shadow: inset 3px 0 0 var(--adu-c); }
  .adu-cell { min-width: 0; font-size: 0.8125rem; line-height: 1.45; overflow-wrap: anywhere; }
  .adu-cell[data-label] { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
  .adu-cell[data-label]::before { content: attr(data-label); font-size: 0.75rem; color: var(--adu-muted); }
  .adu-cell.is-empty[data-label] { display: none; }
  .adu-cell.is-actions { padding-top: 0.125rem; }
  .adu-cell-text { display: block; }
  .adu-cell > .adu-pill { justify-self: start; width: fit-content; }
  .adu-main { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.75rem; align-items: center; min-width: 0; }
  .adu-main:not(:has(.adu-lead)) { grid-template-columns: minmax(0, 1fr); }
  .adu-lead {
    display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem; flex: none; overflow: hidden;
    font-size: 0.875rem; color: color-mix(in srgb, var(--adu-c) 82%, #000000); background: color-mix(in srgb, var(--adu-c) 11%, #ffffff);
  }
  .adu-lead.is-initials { border-radius: 999px; font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.02em; }
  .adu-lead.is-image { background: var(--adu-soft); box-shadow: inset 0 0 0 1px var(--adu-line); }
  .adu-lead.is-image img { width: 100%; height: 100%; object-fit: contain; padding: 0.25rem; }
  .adu-lead.is-wide { width: 5rem; height: 3.25rem; border-radius: 0.625rem; }
  .adu-lead.is-wide img { object-fit: cover; padding: 0; }
  .adu-lead.is-missing { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.1875rem; color: #a8a29e; background: var(--adu-soft); box-shadow: inset 0 0 0 1px var(--adu-line); }
  .adu-lead-text { font-size: 0.5625rem; line-height: 1.1; font-weight: 600; text-align: center; color: #8a817a; }
  .adu-main-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .adu-main-title {
    margin: 0; font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .adu-main-sub { margin: 0; font-size: 0.75rem; line-height: 1.4; color: var(--adu-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .adu-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.125rem 0.5rem; margin: 0.125rem 0 0; font-size: 0.75rem; color: var(--adu-muted); }
  .adu-meta > * + *::before { content: "\xB7"; margin-right: 0.5rem; color: #c4bcb2; }
  .adu-meta.has-icons { gap: 0.1875rem 0.875rem; }
  .adu-meta.has-icons > * + *::before { content: none; }
  .adu-meta-item { display: inline-flex; align-items: center; gap: 0.3125rem; min-width: 0; }
  .adu-meta-item > i { flex: none; font-size: 0.625rem; color: #a8a29e; }
  .adu-stack { display: grid; gap: 0.125rem; min-width: 0; }
  .adu-stack-main { font-size: 0.8125rem; color: var(--adu-text); }
  .adu-stack-main.is-strong { font-weight: 700; }
  .adu-stack-sub { font-size: 0.75rem; color: var(--adu-muted); }
  .adu-actions { display: flex; flex-wrap: wrap; gap: 0.375rem; min-width: 0; }
  .adu-empty { display: grid; justify-items: center; gap: 0.375rem; padding: 2.5rem 1.25rem; text-align: center; border-top: 1px solid var(--adu-line); }
  .adu-empty-icon {
    display: grid; place-items: center; width: 3rem; height: 3rem; margin-bottom: 0.25rem; border-radius: 999px;
    color: color-mix(in srgb, var(--adu-c) 80%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); font-size: 1.125rem;
  }
  .adu-empty-title { margin: 0; font-size: 0.9375rem; font-weight: 700; }
  .adu-empty-text { margin: 0; max-width: 28rem; font-size: 0.8125rem; line-height: 1.5; color: var(--adu-muted); }
  .adu-loading { border-top: 1px solid var(--adu-line); padding: 0.375rem 0; }
  .adu-skeleton { height: 3.75rem; margin: 0.625rem 1rem; border-radius: 0.875rem; background: var(--adu-soft); animation: adu-pulse 1.4s ease-in-out infinite; }
  @keyframes adu-pulse { 50% { opacity: 0.55; } }
  @media (prefers-reduced-motion: reduce) { .adu-skeleton { animation: none; } }

  /* Tombol aksi ringkas (di atas kelas tombol bawaan). */
  .adu .adu-btn, .adu-btn.adu-btn { min-height: 2rem; padding: 0 0.75rem; gap: 0.375rem; border-radius: 0.625rem; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
  .adu .adu-btn > i, .adu-btn.adu-btn > i { font-size: 0.6875rem; }
  .adu .adu-btn.is-icon, .adu-btn.adu-btn.is-icon { width: 2rem; padding: 0; }

  /* Pagination */
  .adu-pager {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem 0.75rem;
    padding: 0.75rem 1rem; border-top: 1px solid var(--adu-line); font-size: 0.75rem; color: var(--adu-muted);
  }
  .adu-pager-info { margin: 0; font-variant-numeric: tabular-nums; }
  .adu-pager-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .adu-pager-size {
    min-height: 2.125rem; padding: 0 1.75rem 0 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.75rem;
    background-color: #ffffff; font-size: 0.75rem; color: var(--adu-text);
  }
  .adu-pages { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
  .adu-page, .adu-page-arrow {
    display: grid; place-items: center; min-width: 2.125rem; height: 2.125rem; padding: 0 0.5rem; border-radius: 999px; border: 0;
    font-size: 0.75rem; font-weight: 600; font-variant-numeric: tabular-nums; color: #374151; background: transparent; cursor: pointer;
    transition: background-color 150ms, color 150ms, opacity 150ms;
  }
  .adu-page:hover:not(:disabled) { background: var(--adu-soft); }
  .adu-page.is-current { color: #ffffff; background: var(--adu-c); cursor: default; }
  .adu-page-arrow { color: #ffffff; background: var(--adu-c); padding: 0; width: 2.125rem; }
  .adu-page-arrow:disabled { opacity: 0.35; cursor: not-allowed; }
  .adu-page-arrow.is-prev i { transform: scaleX(-1); }
  .adu-page-gap { padding: 0 0.125rem; color: #9ca3af; }
  .adu-page:focus-visible, .adu-page-arrow:focus-visible, .adu-tab:focus-visible, .adu-pager-size:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 2px; }

  .adu-msg { margin: 0; padding: 0.75rem 1rem; border-radius: 0.875rem; font-size: 0.75rem; font-weight: 500; line-height: 1.5; }
  .adu-msg.is-danger { background: #fdecec; color: #991b1b; }
  .adu-msg.is-warning { background: #fff7ed; color: #9a3412; }
  .adu-msg.is-info { background: #e8f3fa; color: #075985; }
  .adu-msg.is-success { background: #e7f6ee; color: #166534; }

  /* Formulir di dalam kartu */
  .adu-form-grid { display: grid; gap: 0.875rem; min-width: 0; }
  .adu-field { display: grid; gap: 0.375rem; min-width: 0; font-size: 0.75rem; font-weight: 600; color: #374151; }
  .adu-field-hint { margin: 0; font-size: 0.6875rem; font-weight: 400; line-height: 1.45; color: var(--adu-muted); }
  .adu-form-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; padding-top: 0.875rem; border-top: 1px solid var(--adu-line); }
  .adu-form-actions > button { min-height: 2.625rem; }

  /* Isi sel yang lebih tenang (keterangan panjang). */
  .adu-cell.is-soft { font-size: 0.75rem; color: var(--adu-muted); }
  .adu-stack-section { display: grid; gap: 1rem; min-width: 0; }

  /* Urutan menu (Master Sidebar): kartu yang bisa digeser. */
  .adu-reorder { display: grid; gap: 0.5rem; padding: 0 1rem 1rem; }
  .adu-reorder[hidden] { display: none; }
  .adu-reorder-item {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.75rem;
    padding: 0.625rem 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff;
    text-align: left; cursor: grab; transition: box-shadow 150ms, opacity 150ms;
  }
  .adu-reorder-item:hover { box-shadow: 0 6px 16px -10px rgba(15, 23, 42, 0.35); }
  .adu-reorder-item:active { cursor: grabbing; }
  .adu-reorder-item.is-dragging { opacity: 0.5; }
  .adu-reorder-item.is-over { box-shadow: 0 0 0 2px color-mix(in srgb, var(--adu-c) 40%, #ffffff); }
  .adu-reorder-handle {
    display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.625rem; font-size: 0.75rem;
    color: color-mix(in srgb, var(--adu-c) 82%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff);
  }
  .adu-reorder-copy { display: grid; gap: 0.0625rem; min-width: 0; }
  .adu-reorder-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8125rem; font-weight: 700; }
  .adu-reorder-route { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.6875rem; color: var(--adu-muted); }
  .adu-reorder-empty { margin: 0; padding: 1.25rem 1rem; border: 1px dashed var(--adu-line); border-radius: 0.875rem; font-size: 0.75rem; color: var(--adu-muted); }

  /* Slider: tombol naik/turun di kolom Urutan. Font ikon tidak punya panah
     atas/bawah, jadi panah kiri/kanan diputar. */
  .adsl-order { display: inline-flex; align-items: center; gap: 0.375rem; }
  .adsl-order-value { min-width: 1.5rem; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
  .adsl-move.is-up i, .adsl-move.is-down i { transform: rotate(90deg); }
  /* Konfigurasi WEB */
  .awc-grid { display: grid; gap: 1rem; align-items: start; min-width: 0; }
  .awc-icon {
    display: grid; place-items: center; width: 6rem; height: 6rem; flex-shrink: 0; overflow: hidden;
    border: 1px solid var(--adu-line); border-radius: 1.25rem; background: #ffffff; font-size: 1.75rem; color: #9ca3af;
  }
  .awc-icon img { width: 100%; height: 100%; object-fit: contain; padding: 0.5rem; }
  .awc-icon.is-small { width: 3.5rem; height: 3.5rem; border-radius: 1rem; font-size: 1.25rem; }
  /* Logo dan favicon berdampingan di layar lebar */
  .awc-uploads { display: grid; gap: 0.75rem; min-width: 0; }
  .awc-icon.is-favicon { width: 4.5rem; height: 4.5rem; border-radius: 1rem; }
  .awc-icon.is-favicon img { padding: 0.375rem; }
  @container adu (min-width: 760px) {
    .awc-uploads { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .awc-uploads .awc-drop { flex-direction: column; align-items: flex-start; }
    .awc-uploads .awc-drop-copy { flex: none; width: 100%; }
  }
  .awc-drop {
    display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; padding: 1rem;
    border: 1.5px dashed color-mix(in srgb, var(--adu-c) 30%, #ffffff); border-radius: 1.125rem;
    background: color-mix(in srgb, var(--adu-c) 4%, #ffffff); transition: background 150ms, border-color 150ms;
  }
  .awc-drop.is-drag { border-color: var(--adu-c); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); }
  .awc-drop-copy { display: grid; gap: 0.375rem; flex: 1 1 16rem; min-width: 0; }
  .awc-drop-title { margin: 0; font-size: 0.875rem; font-weight: 700; color: var(--adu-text); }
  .awc-drop-text { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .awc-drop-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; padding-top: 0.25rem; }
  .awc-preview-body { gap: 0.75rem; }
  .awc-preview-brand { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
  .awc-preview-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .awc-preview-name { margin: 0; font-size: 1rem; font-weight: 800; color: var(--adu-text); overflow-wrap: anywhere; }
  .awc-preview-tagline { margin: 0; font-size: 0.75rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .awc-preview-line {
    display: inline-flex; align-items: center; gap: 0.5rem; width: fit-content; margin: 0; padding: 0.5rem 0.875rem; border-radius: 999px;
    background: #16a34a; font-size: 0.75rem; font-weight: 700; color: #ffffff;
  }
  .awc-preview-line > i { font-size: 0.875rem; }
  .awc-preview-block { display: grid; gap: 0.375rem; min-width: 0; padding-bottom: 0.75rem; border-bottom: 1px dashed var(--adu-line); }
  .awc-preview-block:last-child { padding-bottom: 0; border-bottom: 0; }
  .awc-preview-label { margin: 0; font-size: 0.6875rem; font-weight: 600; color: var(--adu-muted); }
  .awc-tabbar { display: flex; padding: 0.375rem 0.5rem 0; border-radius: 0.625rem 0.625rem 0 0; background: #e7e2dc; }
  .awc-tab {
    display: flex; align-items: center; gap: 0.5rem; min-width: 0; max-width: 15rem; padding: 0.4375rem 0.625rem;
    border-radius: 0.5rem 0.5rem 0 0; background: #ffffff; font-size: 0.75rem; color: #374151;
  }
  .awc-tab > i { flex: none; font-size: 0.625rem; color: #a8a29e; }
  .awc-tab-icon { flex: none; display: grid; place-items: center; width: 1rem; height: 1rem; overflow: hidden; font-size: 0.75rem; color: var(--adu-c); }
  .awc-tab-icon img { width: 100%; height: 100%; object-fit: contain; }
  .awc-tab-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .awc-preview .adu-card-head .adu-pill[hidden] { display: none; }
  /* Meta halaman utama: gambar 1200 x 630, judul, deskripsi */
  .awc-meta { display: grid; gap: 0.875rem; min-width: 0; padding-top: 1rem; border-top: 1px solid var(--adu-line); }
  .awc-meta-head { display: grid; gap: 0.25rem; min-width: 0; }
  .awc-meta-title { margin: 0; font-size: 0.9375rem; font-weight: 800; color: var(--adu-text); }
  .awc-meta-note { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--adu-muted); }
  .awc-share-thumb {
    display: grid; place-items: center; flex-shrink: 0; width: min(100%, 15rem); aspect-ratio: 1200 / 630; overflow: hidden;
    border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff; font-size: 1.75rem; color: #9ca3af;
  }
  .awc-share-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .awc-textarea { min-height: 5rem; resize: vertical; line-height: 1.5; }
  .awc-counter { justify-self: end; font-variant-numeric: tabular-nums; }
  .awc-wa { display: grid; gap: 0.375rem; max-width: 20rem; padding: 0.25rem 0.25rem 0.5rem; border-radius: 0.75rem; background: #d9fdd3; }
  .awc-wa-card { display: grid; overflow: hidden; border-radius: 0.5rem; background: #cfe9c7; }
  .awc-wa-image { aspect-ratio: 1200 / 630; overflow: hidden; background: #e5e7eb; }
  .awc-wa-image[hidden] { display: none; }
  .awc-wa-image img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .awc-wa-copy { display: grid; gap: 0.125rem; min-width: 0; padding: 0.5rem 0.625rem; }
  .awc-wa-title { margin: 0; font-size: 0.8125rem; font-weight: 700; color: #111b21; overflow-wrap: anywhere; }
  .awc-wa-desc {
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    margin: 0; font-size: 0.75rem; line-height: 1.4; color: #3b4a54; overflow-wrap: anywhere;
  }
  .awc-wa-domain { margin: 0; font-size: 0.6875rem; color: #667781; }
  .awc-wa-link { margin: 0; padding: 0 0.375rem; font-size: 0.75rem; color: #027eb5; overflow-wrap: anywhere; }
  @container adu (min-width: 900px) {
    .awc-grid { grid-template-columns: minmax(0, 1.7fr) minmax(16rem, 1fr); }
  }

  /* Tautan yang tampil seperti tombol kecil (bukti transfer). */
  .adu-linkbtn {
    display: inline-flex; align-items: center; gap: 0.375rem; width: fit-content; max-width: 100%; margin-top: 0.25rem;
    padding: 0.3125rem 0.625rem; border-radius: 0.625rem; font-size: 0.75rem; font-weight: 600; text-decoration: none;
    color: color-mix(in srgb, var(--adu-c) 86%, #000000); background: color-mix(in srgb, var(--adu-c) 9%, #ffffff);
  }
  .adu-linkbtn:hover { background: color-mix(in srgb, var(--adu-c) 15%, #ffffff); }
  .adu-linkbtn:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 2px; }
  .adu-main-copy > .adu-pills { margin-top: 0.375rem; }

  /* User Management: kolom kontak + modal Detail (di luar .adu, jadi variabelnya diulang) */
  .adusr-showroom { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adud {
    --adu-c: var(--pb-brand-primary, #1e81b0);
    --adu-text: #111827; --adu-muted: #6b7280; --adu-line: #eee8e1; --adu-soft: #f6f3ef;
    display: grid; gap: 0.875rem; min-width: 0; color: var(--adu-text);
  }
  .adud-head { display: flex; align-items: flex-start; gap: 0.875rem; min-width: 0; }
  .adud-avatar {
    flex: none; display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 999px;
    font-size: 0.9375rem; font-weight: 700; color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 12%, #ffffff);
  }
  .adud-head-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .adud-head-copy > .adu-pills { margin-top: 0.375rem; }
  .adud-name { margin: 0; font-size: 1.0625rem; line-height: 1.3; font-weight: 700; overflow-wrap: anywhere; }
  .adud-email { margin: 0; font-size: 0.8125rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .adud-block { display: grid; gap: 0.5rem; padding: 0.875rem 1rem; border: 1px solid var(--adu-line); border-radius: 1rem; background: #ffffff; }
  .adud-block-title { margin: 0; font-size: 0.75rem; font-weight: 700; color: #57534e; }
  .adud-facts { display: grid; gap: 0.625rem 1.25rem; margin: 0; }
  .adud-fact { display: grid; gap: 0.0625rem; min-width: 0; }
  .adud-fact dt { font-size: 0.75rem; color: var(--adu-muted); }
  .adud-fact dd { margin: 0; font-size: 0.8125rem; font-weight: 600; overflow-wrap: anywhere; }
  .adud-actions { display: grid; gap: 0.625rem; }
  .adud-buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .adud-buttons > .adu-btn { min-height: 2.5rem; padding: 0 1rem; font-size: 0.8125rem; }
  .adud-note { margin: 0; padding: 0.5rem 0.75rem; border-radius: 0.625rem; background: #fff7e6; font-size: 0.75rem; line-height: 1.5; color: #92400e; }
  @media (min-width: 560px) {
    .adud-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .adud-fact.is-wide { grid-column: 1 / -1; }
  }

  /* Settlements */
  .adst-clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adst-clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }

  /* Tagihan Berulang */
  .admdue-warn { font-size: 0.75rem; font-weight: 600; color: #b91c1c; }
  .admdue-row.is-inactive { background: #fcfbfa; }
  .admdue-row.is-inactive .adu-lead { color: #9ca3af; background: #f1efec; }
  .admdue-total { margin-top: 0.125rem; font-size: 0.8125rem; font-weight: 700; color: var(--adu-text); }
  .admdue-quote { font-size: 0.75rem; font-style: italic; color: #57534e; overflow-wrap: anywhere; }
  .admdue-late { width: fit-content; margin-top: 0.125rem; font-size: 0.75rem; font-weight: 600; color: #b45309; }
  .admdue-late.is-bad { color: #b91c1c; }
  .admdue-notes {
    grid-column: 1 / -1; display: grid; gap: 0.25rem; min-width: 0; padding: 0.5rem 0.75rem; border-radius: 0.625rem;
    background: #fdf2f2; box-shadow: inset 3px 0 0 #dc2626; font-size: 0.75rem; line-height: 1.5; color: #7f1d1d;
  }
  .admdue-notes p { margin: 0; overflow-wrap: anywhere; }
  .admdue-notes strong { font-weight: 700; }
  /* Di HP (satu kolom) alasan tampil sebelum tombol, bukan sesudahnya. */
  @container adulist (max-width: 759.98px) {
    .admdue-notes { order: 1; }
    .adu-row:has(> .admdue-notes) > .adu-cell.is-actions { order: 2; }
    .admdue-history-panel { order: 3; }
  }
  .admdue-history-panel { grid-column: 1 / -1; min-width: 0; }
  .admdue-history { display: grid; gap: 0.5rem; padding: 0.75rem; border-radius: 0.875rem; background: var(--adu-soft); }
  .admdue-history-empty { margin: 0; font-size: 0.75rem; color: var(--adu-muted); }
  .admdue-history-row {
    display: grid; gap: 0.25rem; padding: 0.625rem 0.75rem 0.625rem 0.9375rem; border: 1px solid var(--adu-line); border-radius: 0.75rem;
    background: #ffffff; font-size: 0.75rem; color: #4b5563; box-shadow: inset 3px 0 0 var(--admdue-tone, #d6d3d1);
  }
  .admdue-history-row[data-tone="ok"] { --admdue-tone: #16a34a; }
  .admdue-history-row[data-tone="bad"] { --admdue-tone: #dc2626; }
  .admdue-history-row p { margin: 0; }
  .admdue-history-row .is-strong { font-weight: 700; color: var(--adu-text); }
  .admdue-history-row .is-soft { color: var(--adu-muted); }
  .admdue-history-top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; }
  .admdue-history-title { font-size: 0.8125rem; font-weight: 700; color: var(--adu-text); }
  @container adu (min-width: 900px) {
    .admdue-history { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .adcars-note { margin: 0.25rem 0 0; font-size: 0.75rem; font-weight: 600; color: color-mix(in srgb, var(--adu-c) 80%, #000000); }

  /* Profil Saya (admin) */
  .prf-grid { display: grid; gap: 1rem; align-items: start; min-width: 0; }
  .prf-identity { display: grid; gap: 1rem; padding: 1.25rem; }
  .prf-identity-top { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; min-width: 0; }
  .prf-identity-copy { display: grid; gap: 0.25rem; flex: 1 1 10rem; min-width: 0; }
  .prf-identity-copy > .adu-pills { margin-top: 0.375rem; }
  .prf-identity-name { margin: 0; font-size: 1.125rem; font-weight: 800; line-height: 1.3; color: var(--adu-text); overflow-wrap: anywhere; }
  .prf-identity-email { margin: 0; font-size: 0.8125rem; color: var(--adu-muted); overflow-wrap: anywhere; }
  .prf-dates { display: grid; gap: 0.5rem; margin: 0; padding: 0.75rem 0.875rem; border-radius: 0.875rem; background: var(--adu-soft); }
  .prf-date { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 0.75rem; font-size: 0.75rem; }
  .prf-date dt { display: inline-flex; align-items: center; gap: 0.4375rem; color: var(--adu-muted); }
  .prf-date dt > i { font-size: 0.6875rem; color: #a8a29e; }
  .prf-date dd { margin: 0; font-weight: 600; color: #374151; font-variant-numeric: tabular-nums; }
  .prf-identity-foot { display: flex; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--adu-line); }
  .prf-identity-foot > button:not([hidden]) { min-height: 2.375rem; padding-inline: 1rem; }
  .prf-details { display: grid; gap: 1rem; min-width: 0; }
  .prf-facts { margin: 0; display: grid; gap: 0.75rem; }
  .prf-fact {
    display: flex; align-items: center; gap: 0.75rem; min-width: 0; padding: 0.75rem 0.875rem;
    border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff;
  }
  .prf-fact-icon {
    flex: none; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; font-size: 0.8125rem;
    color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff);
  }
  .prf-fact-copy { display: grid; gap: 0.0625rem; min-width: 0; }
  .prf-fact dt { font-size: 0.75rem; color: var(--adu-muted); }
  .prf-fact dd { margin: 0; font-size: 0.875rem; font-weight: 600; color: var(--adu-text); overflow-wrap: anywhere; }
  @container adu (min-width: 640px) {
    .prf-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container adu (min-width: 900px) {
    .prf-grid { grid-template-columns: minmax(16rem, 21rem) minmax(0, 1fr); }
    .prf-identity-top { flex-direction: column; align-items: flex-start; }
    .prf-identity-copy { flex: none; width: 100%; }
  }

  /* Master Harga */
  .adpr-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0 1rem 1rem; }
  .adpr-search-form { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 0.5rem; flex: 1 1 22rem; max-width: 34rem; min-width: 0; }
  .adpr-search-form > button { min-height: 2.75rem; }
  .adpr-notice { margin: 0 1rem 1rem; }
  .adpr-grid { display: grid; gap: 1rem; padding: 0 1rem 1rem; }
  .adpr-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; width: 100%; }
  .adpr-card-actions-side { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-left: auto; }
  .adpr-addon-grid { display: grid; gap: 1rem; }
  .adpr-destination-actions { justify-content: space-between; align-items: center; }
  .adpr-destination-preview {
    display: flex; flex-wrap: wrap; gap: 0.25rem 0.5rem; flex: 1 1 18rem; margin: 0; padding: 0.5rem 0.75rem;
    border-radius: 0.75rem; background: var(--adu-soft); font-size: 0.75rem; color: #57534e;
  }
  .adpr-destination-preview-label { font-weight: 600; color: var(--adu-muted); }
  .adpr-destination-preview-value { font-weight: 600; color: var(--adu-text); }
  .adpr-destination-preview-empty { font-style: italic; color: #9ca3af; }
  .adpm-form { display: grid; gap: 0.75rem; align-items: end; }
  .adpm-form > button { min-height: 2.75rem; }
  @container adu (min-width: 640px) {
    .adu-reorder { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 0 1.25rem 1.25rem; }
    .adpr-controls, .adpr-grid { padding-inline: 1.25rem; }
    .adpr-notice { margin-inline: 1.25rem; }
    .adpr-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-bottom: 1.25rem; }
    .adpr-destination-fields { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .adpm-form { grid-template-columns: minmax(0, 28rem) auto; justify-content: start; }
  }
  @container adu (min-width: 900px) {
    .adu-reorder { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .adpr-addon-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container adu (min-width: 1200px) {
    .adpr-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    /* Tiga jenis add-on (listing, marketing, slider) sebaris. */
    .adpr-addon-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @container adu (min-width: 640px) {
    .adu-head { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }
    .adu-head-actions > button, .adu-head-actions > a { flex: 0 0 auto; }
    .adu-title { font-size: 1.75rem; }
    .adu-stats { grid-template-columns: repeat(var(--adu-stat-cols, 4), minmax(0, 1fr)); }
    .adu-stats[data-count="2"] { --adu-stat-cols: 2; }
    .adu-stats[data-count="3"] { --adu-stat-cols: 3; }
    .adu-stats[data-count="5"] { --adu-stat-cols: 5; }
    .adu-stat-value { font-size: 1.75rem; }
    .adu-filter { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: 1rem; }
    .adu-filter-lead, .adu-search { grid-column: 1 / -1; }
    .adu-card-head { padding: 1.125rem 1.25rem 0.875rem; }
    .adu-card-body { padding: 0 1.25rem 1.25rem; }
    .adu-pager { padding: 0.75rem 1.25rem; }
    .adu-form-grid.is-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .adu-form-grid.is-2 > .is-full { grid-column: 1 / -1; }
  }
  @container adu (min-width: 900px) {
    .adu-filter { grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; }
    .adu-filter:not(:has(.adu-search)) { grid-template-columns: minmax(0, 1fr) auto; }
    .adu-filter-lead { grid-column: 1 / -1; }
    .adu-search { grid-column: auto; }
    .adu-selects { display: flex; }
    .adu-selects > select { width: auto; min-width: 11rem; max-width: 15rem; }
    .adu-filter-actions { grid-template-columns: repeat(2, auto); }
    .adu-filter-actions > button { padding-inline: 1.25rem; }
    /* Tiga pilihan atau lebih: kotak cari tetap lega, pilihan ikut menyempit. */
    .adu-filter[data-selects="3"], .adu-filter[data-selects="4"] { grid-template-columns: minmax(14rem, 1fr) minmax(0, 1.6fr) auto; }
    .adu-filter[data-selects="3"] .adu-selects > select, .adu-filter[data-selects="4"] .adu-selects > select { flex: 1 1 0; min-width: 0; max-width: none; }
  }
  @container adu (max-width: 899.98px) {
    .adu-filter[data-selects="0"] .adu-filter-actions { grid-column: 1 / -1; }
  }
  @container adulist (min-width: 760px) {
    .adu-cols, .adu-row { grid-template-columns: var(--adu-cols); column-gap: 1rem; align-items: center; }
    .adu-cols {
      display: grid; padding: 0.625rem 1.25rem; border-top: 1px solid var(--adu-line); background: #faf8f5;
      font-size: 0.6875rem; font-weight: 600; color: var(--adu-muted);
    }
    .adu-rows { border-top: 1px solid var(--adu-line); }
    .adu-row { padding: 0.75rem 1.25rem; }
    .adu-cell[data-label] { display: block; }
    .adu-cell[data-label]::before { content: none; }
    .adu-cell.is-empty[data-label] { display: block; }
    .adu-cell.is-empty::after { content: "\u2013"; color: #c4bcb2; }
    .adu-cell.is-end, .adu-col.is-end { text-align: right; justify-self: end; }
    .adu-cell.is-center, .adu-col.is-center { text-align: center; justify-self: center; }
    .adu-cell.is-actions { padding-top: 0; justify-self: end; }
    .adu-col.is-actions { text-align: right; }
    .adu-cell.is-actions .adu-actions { justify-content: flex-end; }
    /* Katalog Mobil: ikon aksi rata kiri, jadi Edit/Foto/Inspeksi/Pratinjau selalu di posisi yang sama */
    #slrc_cars_table_section .adu-cell.is-actions { justify-self: stretch; }
    #slrc_cars_table_section .adu-col.is-actions { text-align: left; }
    #slrc_cars_table_section .adu-cell.is-actions .adu-actions { justify-content: flex-start; }
  }
`;export{z as a,V as b,G as c,Q as d,U as e,F as f,Z as g,ee as h,O as i,M as j,ae as k,re as l,te as m,Y as n,H as o,ie as p,de as q,ne as r,oe as s,le as t,D as u};
