import{d as C}from"./chunk-OZV3XIXV.js";import{d as B}from"./chunk-SBIDK4UX.js";import{c as z}from"./chunk-XX6NXZGY.js";var I="adu-style";function k(){if(typeof document>"u"||document.getElementById(I))return;let e=document.createElement("style");e.id=I,e.textContent=X,document.head.append(e)}function q({id:e="",ds:a="",className:t=""}={}){k();let r=document.createElement("section");return e&&(r.id=e),a&&(r.dataset.ds=a),r.className=["adu",t].filter(Boolean).join(" "),r}function G({id:e="",title:a="",subtitle:t="",actions:r=[]}={}){k();let i=document.createElement("header");e&&(i.id=e),i.className="adu-head";let d=document.createElement("div");d.className="adu-head-copy",d.append(f("h1","adu-title",a)),t&&d.append(f("p","adu-sub",t)),i.append(d);let l=r.filter(Boolean);if(l.length){let o=document.createElement("div");o.className="adu-head-actions",o.append(...l),i.append(o)}return i}function Q({id:e="",items:a=[],loading:t=!1}={}){k();let r=document.createElement("dl");return e&&(r.id=e),r.className="adu-stats",r.dataset.count=String(Math.min(a.length,5)),a.forEach(i=>{let d=document.createElement("div");i.id&&(d.id=i.id),d.className="adu-stat",d.dataset.tone=i.tone||"brand";let l=document.createElement("dt");if(l.className="adu-stat-label",i.icon){let n=document.createElement("span");n.className="adu-stat-icon",n.setAttribute("aria-hidden","true"),n.append(z(i.icon)),l.append(n)}l.append(f("span","",i.label));let o=typeof i.value=="number"?D(i.value):String(i.value??"\u2013"),s=f("dd","adu-stat-value",t?"\u2013":o);if(d.append(l,s),i.hint&&d.append(f("dd","adu-stat-hint",i.hint)),i.icon){let n=document.createElement("span");n.className="adu-stat-mark",n.setAttribute("aria-hidden","true"),n.append(z(i.icon)),d.append(n)}r.append(d)}),r}function U({id:e="",ds:a="",className:t="",tag:r="section"}={}){k();let i=document.createElement(r);return e&&(i.id=e),a&&(i.dataset.ds=a),i.className=["adu-card",t].filter(Boolean).join(" "),i}function F({title:e="",subtitle:a="",count:t="",icon:r="",tools:i=[]}={}){let d=document.createElement("div");d.className="adu-card-head";let l=document.createElement("div");l.className="adu-card-head-copy";let o=document.createElement("div");if(o.className="adu-card-title-row",r){let n=document.createElement("span");n.className="adu-card-icon",n.setAttribute("aria-hidden","true"),n.append(z(r)),o.append(n)}o.append(f("h2","adu-card-title",e)),t!==""&&t!==null&&t!==void 0&&o.append(H(String(t),"count")),l.append(o),a&&l.append(f("p","adu-card-sub",a)),d.append(l);let s=i.filter(Boolean);if(s.length){let n=document.createElement("div");n.className="adu-card-tools",n.append(...s),d.append(n)}return d}function Z({id:e="",ds:a="",search:t=null,selects:r=[],applyId:i="",resetId:d="",onApply:l=null,onReset:o=null,before:s=null}={}){k();let n=document.createElement("form");e&&(n.id=e),a&&(n.dataset.ds=a),n.className="adu-card adu-filter",n.dataset.selects=String(r.length),n.setAttribute("role","search"),n.noValidate=!0;let v=[];if(s){let c=document.createElement("div");c.className="adu-filter-lead",c.append(s),n.append(c)}if(t){let c=document.createElement("label");c.className="adu-search";let m=document.createElement("input");m.id=t.id,m.name=t.name||t.id,m.type="search",m.value=t.value??"",m.placeholder=t.placeholder??"Cari",m.setAttribute("aria-label",t.placeholder??"Cari"),m.className=`${B.form.control} adu-control`,c.append(z("search"),m),n.append(c),v.push(m)}if(r.length){let c=document.createElement("div");c.className="adu-selects",r.forEach(m=>{let g=document.createElement("select");g.id=m.id,g.name=m.name||m.id,g.className=`${B.form.control} adu-control`,g.setAttribute("aria-label",m.label),g.title=m.label,(m.options??[]).forEach(p=>{let x=document.createElement("option");x.value=p.value,x.textContent=p.label,x.selected=String(p.value)===String(m.value??""),g.append(x)}),c.append(g),v.push(g)}),n.append(c)}let N=()=>Object.fromEntries(v.map(c=>[c.name,c.tagName==="INPUT"?c.value.trim():c.value])),_=document.createElement("div");_.className="adu-filter-actions";let h=C({label:"Terapkan",variant:"ya"});i&&(h.id=i),h.type="submit",h.prepend(z("search",{className:"h-4 w-4"}));let w=C({label:"Reset",variant:"tidak"});return d&&(w.id=d),w.type="button",w.addEventListener("click",()=>{v.forEach(m=>{m.value=m.tagName==="SELECT"?m.options[0]?.value??"":""});let c=N();o?o(c):l?.(c)}),_.append(h,w),n.append(_),n.addEventListener("submit",c=>{c.preventDefault(),l?.(N())}),n}function ee({id:e="",ds:a="",title:t="",subtitle:r="",count:i="",icon:d="",tools:l=[],columns:o=[],template:s="",rows:n=[],rowId:v=null,rowClassName:N=null,loading:_=!1,emptyTitle:h="Belum ada data",emptyText:w="",emptyIcon:c="list",pager:m=null,before:g=null}={}){k();let p=U({id:e,ds:a,className:"adu-list"});t&&p.append(F({title:t,subtitle:r,count:i,icon:d,tools:l})),g&&p.append(g);let x=s||o.map(u=>u.actions?"auto":"minmax(0, 1fr)").join(" ");if(p.style.setProperty("--adu-cols",x),_){let u=document.createElement("div");u.className="adu-loading",u.setAttribute("aria-busy","true"),u.setAttribute("aria-label","Memuat data");for(let E=0;E<4;E+=1)u.append(f("div","adu-skeleton",""));return p.append(u),p}if(!n.length)return p.append(O({title:h,text:w,icon:c})),p;let b=document.createElement("div");b.className="adu-cols",b.setAttribute("aria-hidden","true"),o.forEach(u=>{let E=f("span",["adu-col",u.align?`is-${u.align}`:"",u.actions?"is-actions":""].filter(Boolean).join(" "),u.label);b.append(E)}),p.append(b);let y=document.createElement("ul");return y.className="adu-rows",n.forEach((u,E)=>{let S=document.createElement("li"),L=v?.(u,E);L&&(S.id=L),S.className=["adu-row",N?.(u)??""].filter(Boolean).join(" "),o.forEach((A,P)=>{let $=document.createElement("div");$.className=["adu-cell",P===0?"is-main":"",A.actions?"is-actions":"",A.align?`is-${A.align}`:"",A.className??""].filter(Boolean).join(" "),P>0&&!A.actions&&!A.hideLabel&&($.dataset.label=A.label);let j=A.render(u,E);j instanceof Node?$.append(j):j!=null&&j!==""?$.append(f("span","adu-cell-text",String(j))):$.classList.add("is-empty"),S.append($)}),y.append(S)}),p.append(y),m&&p.append(m),p}function O({title:e="Belum ada data",text:a="",icon:t="list"}={}){k();let r=document.createElement("div");r.className="adu-empty";let i=document.createElement("span");return i.className="adu-empty-icon",i.setAttribute("aria-hidden","true"),i.append(z(t)),r.append(i,f("p","adu-empty-title",e)),a&&r.append(f("p","adu-empty-text",a)),r}function R({id:e="",page:a=1,totalPages:t=null,totalItems:r=0,perPage:i=10,pageSizeOptions:d=[10,20,50,100],itemLabel:l="data",onChange:o=null,onPerPageChange:s=null,ids:n={}}={}){k();let v=Math.max(0,Number(r)||0),N=Math.max(1,Number(i)||10),_=Math.max(1,Number(t)||Math.ceil(v/N)||1),h=Math.min(Math.max(1,Number(a)||1),_),w=document.createElement("nav");e&&(w.id=e),w.className="adu-pager",w.setAttribute("aria-label","Halaman");let c=v?(h-1)*N+1:0,m=Math.min(v,h*N);w.append(f("p","adu-pager-info",v?`${c}\u2013${m} dari ${D(v)} ${l}`:`0 ${l}`));let g=document.createElement("div");g.className="adu-pager-tools";let p=document.createElement("select");n.perPage&&(p.id=n.perPage),p.className="adu-pager-size",p.setAttribute("aria-label","Jumlah baris per halaman"),d.forEach(b=>{let y=document.createElement("option");y.value=String(b),y.textContent=`${b} baris`,y.selected=Number(b)===N,p.append(y)}),p.addEventListener("change",()=>s?.(Number(p.value))),g.append(p);let x=document.createElement("div");return x.className="adu-pages",x.append(T({id:n.previous,label:"Halaman sebelumnya",previous:!0,disabled:h<=1,onClick:()=>o?.(h-1)})),W(h,_).forEach(b=>{if(b==="..."){x.append(f("span","adu-page-gap","\u2026"));return}let y=b===h,u=document.createElement("button");u.type="button",u.className=`adu-page${y?" is-current":""}`,u.textContent=String(b);let E=typeof n.page=="function"?n.page(b,y):"";E&&(u.id=E),y?(u.setAttribute("aria-current","page"),u.disabled=!0):(u.setAttribute("aria-label",`Halaman ${b}`),u.addEventListener("click",()=>o?.(b))),x.append(u)}),x.append(T({id:n.next,label:"Halaman berikutnya",previous:!1,disabled:h>=_,onClick:()=>o?.(h+1)})),g.append(x),w.append(g),w}function M({id:e="",label:a,icon:t="",variant:r="",onClick:i=null,disabled:d=!1,iconOnly:l=!1}={}){k();let o=C({label:a,variant:r||"primary",onClick:i,disabled:d});return e&&(o.id=e),o.classList.add("adu-btn"),t&&o.prepend(z(t)),l&&(o.classList.add("is-icon"),o.setAttribute("aria-label",a),o.title=a,o.lastChild?.nodeType===Node.TEXT_NODE&&o.lastChild.remove()),o}function ae({idPrefix:e,noun:a,id:t,active:r=!0,onEdit:i=null,onToggle:d=null,onDelete:l=null,toggleLabels:o=["Nonaktifkan","Aktifkan"]}={}){return J([i?M({id:`${e}_edit_${a}_button_desktop_${t}`,label:"Edit",icon:"edit",variant:"netral",onClick:i}):null,d?M({id:`${e}_toggle_${a}_button_desktop_${t}`,label:r?o[0]:o[1],icon:r?"eyeSlash":"eye",variant:r?"tidak":"ya",onClick:d}):null,l?M({id:`${e}_delete_${a}_button_desktop_${t}`,label:"Hapus",icon:"trash",variant:"tidak",onClick:l,iconOnly:!0}):null])}function te(e,a=["Aktif","Nonaktif"]){return H(e==="active"?a[0]:a[1],e==="active"?"success":"neutral")}function re(e,{page:a,perPage:t,totalItems:r,itemLabel:i,onPageChange:d,onPerPageChange:l,pageSizeOptions:o}={}){return R({id:`${e}_pagination_section`,page:a,perPage:t,totalItems:r,itemLabel:i,pageSizeOptions:o,onChange:d,onPerPageChange:l,ids:{previous:`${e}_pagination_previous_button`,next:`${e}_pagination_next_button`,page:(s,n)=>n?`${e}_pagination_page_current_${s}`:`${e}_pagination_page_button_${s}`,perPage:`${e}_rows_per_page_input`}})}function J(e=[]){let a=document.createElement("div");return a.className="adu-actions",a.append(...e.filter(Boolean)),a}function H(e,a="neutral"){return k(),f("span",`adu-pill is-${a}`,e)}function ie(e=[]){let a=document.createElement("div");return a.className="adu-pills",a.append(...e.filter(Boolean)),a}function ne({lead:e=null,title:a="",subtitle:t="",meta:r=[],extra:i=null}={}){let d=document.createElement("div");if(d.className="adu-main",e){let s=document.createElement("span");if(s.className="adu-lead",e.image){s.classList.add("is-image");let n=document.createElement("img");n.src=e.image,n.alt=e.alt??"",n.loading="lazy",n.decoding="async",s.append(n)}else e.initials?(s.classList.add("is-initials"),s.textContent=e.initials):e.icon&&s.append(z(e.icon));e.wide&&s.classList.add("is-wide"),d.append(s)}let l=document.createElement("div");l.className="adu-main-copy",l.append(f("p","adu-main-title",a)),t&&l.append(f("p","adu-main-sub",t));let o=r.filter(s=>s!=null&&s!=="");if(o.length){let s=document.createElement("p");s.className="adu-meta",o.forEach(n=>s.append(n instanceof Node?n:f("span","",String(n)))),l.append(s)}return i&&l.append(i),d.append(l),d}function de(e="",a="",{strong:t=!1}={}){let r=document.createElement("div");return r.className="adu-stack",r.append(f("span",t?"adu-stack-main is-strong":"adu-stack-main",e||"-")),a&&r.append(f("span","adu-stack-sub",a)),r}function oe({id:e="",text:a="",tone:t="danger"}={}){k();let r=f("p",`adu-msg is-${t}`,a);return e&&(r.id=e),r.setAttribute("role",t==="danger"?"alert":"status"),r}function le(e=""){let a=String(e||"").trim();if(!a)return"?";let t=a.replace(/@.*$/,"").split(/[\s._-]+/).filter(Boolean);return(t.length>1?t[0][0]+t[1][0]:(t[0]??"?").slice(0,2)).toUpperCase()}function D(e){return new Intl.NumberFormat("id-ID").format(Number(e)||0)}function T({id:e,label:a,previous:t,disabled:r,onClick:i}){let d=document.createElement("button");return d.type="button",d.className=`adu-page-arrow${t?" is-prev":""}`,e&&(d.id=e),d.disabled=r,d.setAttribute("aria-label",a),d.title=a,d.append(z("chevronRight")),r||d.addEventListener("click",i),d}function W(e,a){if(a<=7)return Array.from({length:a},(d,l)=>l+1);let t=[1],r=Math.max(2,e-1),i=Math.min(a-1,e+1);r>2&&t.push("...");for(let d=r;d<=i;d+=1)t.push(d);return i<a-1&&t.push("..."),t.push(a),t}function f(e,a,t){let r=document.createElement(e);return a&&(r.className=a),r.textContent=t??"",r}var X=`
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
  .adu-lead.is-image { background: #ffffff; box-shadow: inset 0 0 0 1px var(--adu-line); }
  .adu-lead.is-image img { width: 100%; height: 100%; object-fit: contain; padding: 0.25rem; }
  .adu-lead.is-wide { width: 5rem; height: 3.25rem; border-radius: 0.625rem; }
  .adu-lead.is-wide img { object-fit: cover; padding: 0; }
  .adu-main-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .adu-main-title { margin: 0; font-size: 0.875rem; line-height: 1.35; font-weight: 700; overflow-wrap: anywhere; }
  .adu-main-sub { margin: 0; font-size: 0.75rem; line-height: 1.4; color: var(--adu-muted); overflow-wrap: anywhere; }
  .adu-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.125rem 0.5rem; margin: 0.125rem 0 0; font-size: 0.75rem; color: var(--adu-muted); }
  .adu-meta > * + *::before { content: "\xB7"; margin-right: 0.5rem; color: #c4bcb2; }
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
    display: flex; align-items: center; gap: 0.5rem; margin: 0; padding: 0.625rem 0.75rem; border-radius: 0.75rem;
    background: var(--adu-soft); font-size: 0.75rem; font-weight: 600; color: #374151;
  }
  .awc-preview-line > i { color: #16a34a; }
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

  /* Tagihan Berulang */
  .admdue-warn { font-size: 0.75rem; font-weight: 600; color: #b91c1c; }
  .admdue-notes { grid-column: 1 / -1; display: grid; gap: 0.125rem; min-width: 0; padding: 0.5rem 0.75rem; border-radius: 0.625rem; background: #fdf2f2; }
  .admdue-notes p { margin: 0; }
  /* Di HP (satu kolom) alasan tampil sebelum tombol, bukan sesudahnya. */
  @container adulist (max-width: 759.98px) {
    .admdue-notes { order: 1; }
    .adu-row:has(> .admdue-notes) > .adu-cell.is-actions { order: 2; }
    .admdue-history-panel { order: 3; }
  }
  .admdue-history-panel { grid-column: 1 / -1; min-width: 0; }
  .admdue-history { display: grid; gap: 0.5rem; padding: 0.75rem; border-radius: 0.875rem; background: var(--adu-soft); }
  .admdue-history-empty { margin: 0; font-size: 0.75rem; color: var(--adu-muted); }
  .admdue-history-row { display: grid; gap: 0.25rem; padding: 0.625rem 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.75rem; background: #ffffff; font-size: 0.75rem; color: #4b5563; }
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
  .prf-identity-foot { display: grid; padding-top: 1rem; border-top: 1px solid var(--adu-line); }
  .prf-identity-foot > button:not([hidden]) { width: 100%; justify-content: center; min-height: 2.625rem; }
  .prf-details { display: grid; gap: 1rem; min-width: 0; }
  .prf-facts { margin: 0; display: grid; gap: 0; }
  .prf-fact { display: grid; grid-template-columns: minmax(7rem, 11rem) minmax(0, 1fr); gap: 0.75rem; padding: 0.625rem 0; border-top: 1px solid var(--adu-line); font-size: 0.8125rem; }
  .prf-fact:first-child { border-top: 0; padding-top: 0; }
  .prf-fact dt { color: var(--adu-muted); }
  .prf-fact dd { margin: 0; font-weight: 600; color: var(--adu-text); overflow-wrap: anywhere; }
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
  }
`;export{k as a,q as b,G as c,Q as d,U as e,F as f,Z as g,ee as h,O as i,M as j,ae as k,te as l,re as m,J as n,H as o,ie as p,ne as q,de as r,oe as s,le as t,D as u};
