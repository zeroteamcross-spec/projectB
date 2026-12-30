import{b as z}from"./chunk-YKTSA3RZ.js";import{y as h}from"./chunk-KMVJBOWC.js";import{Q as N,R as E}from"./chunk-DZ5MDUUT.js";import{a as _}from"./chunk-33HRKHRI.js";import{b as y,c as k}from"./chunk-XXN7HEH4.js";import{a as S}from"./chunk-Q7E4PG63.js";import{d as u}from"./chunk-JUAJ3KFT.js";import{b as x}from"./chunk-GOIFOI7T.js";import{b}from"./chunk-FNRMQDU6.js";import{c as m}from"./chunk-NO2PYAMW.js";var C="slrs_showroom_style";function X({showroom:e=null,onEdit:r=null,extraCards:s=[],bankOptions:a=[]}={}){if(v(),!e)return B(r);let t=document.createElement("section");t.id="slrsr_view_section",t.className="slrs-view",t.dataset.ds="seller.showroom.view",e.is_active===!1&&t.append(T(e));let o=document.createElement("section");return o.id="slrsr_detail_grid",o.className="slrs-grid",o.append(j(e),O(e),W(e,a),I(e),...s.filter(Boolean)),t.append(A(e,r),o),t}function Z({onHome:e=null}={}){v();let r=document.createElement("header");r.id="slrsr_page_header",r.className="slrs-head";let s=document.createElement("p");s.className="slrs-crumb";let a=document.createElement("button");return a.type="button",a.id="slrsr_dashboard_button",a.className="slrs-crumb-link",a.textContent="Home",a.addEventListener("click",()=>e?.()),s.append(a,document.createTextNode(" / "),h(b,"span","","seller.showroom","Showroom Saya")),r.append(s,h(b,"h1","slrs-title","seller.showroom","Showroom Saya")),r}function f({id:e,icon:r,title:s,note:a="",aside:t=null}={}){v();let o=document.createElement("section");o.id=e,o.className="slrs-card slrs-sec";let i=document.createElement("header");i.className="slrs-sec-head";let n=document.createElement("span");n.className="slrs-sec-icon",n.append(m(r));let d=document.createElement("div");d.className="slrs-sec-copy",d.append(l("h2","slrs-sec-title",s)),a&&d.append(l("p","slrs-sec-note",a)),i.append(n,d),t&&(t.classList.add("slrs-sec-aside"),i.append(t));let p=document.createElement("div");return p.className="slrs-sec-body",o.append(i,p),{card:o,body:p}}function w(e,r="info"){let s=document.createElement("span");return s.className=`slrs-pill is-${r}`,r!=="info"&&s.append(l("span","slrs-dot","")),s.append(document.createTextNode(e)),s}function B(e){let r=document.createElement("section");r.id="slrsr_empty_section",r.className="slrs-card slrs-empty",r.dataset.ds="seller.showroom.view";let s=document.createElement("section");s.id="slrsr_empty_actions_section",s.className="slrs-empty-actions";let a=u({label:"Buat showroom",onClick:e});return a.id="slrsr_create_showroom_button",a.prepend(m("plus",{className:"h-4 w-4"})),s.append(a),r.append(_({title:"Showroom belum tersedia",description:"Lengkapi profil showroom agar showroom bisa mengelola listing dan transaksi dengan jelas."}),s),r}function T(e){let r=document.createElement("section");r.id="slrsr_deactivated_notice_section",r.className="slrs-alert";let s=document.createElement("span");s.className="slrs-alert-icon",s.append(m("triangleWarning"));let a=document.createElement("div");return a.className="slrs-alert-copy",a.append(l("p","slrs-alert-title","Showroom Anda dinonaktifkan admin")),e.deactivated_reason&&a.append(l("p","",`Alasan: ${e.deactivated_reason}`)),a.append(l("p","","Halaman showroom publik dan katalog mobil Anda untuk sementara menampilkan halaman maintenance ke buyer. Hubungi admin untuk mengaktifkannya kembali.")),r.append(s,a),r}function A(e,r){let s=document.createElement("section");s.id="slrsr_hero_section",s.className="slrs-card",s.dataset.ds="seller.showroom.hero";let a=document.createElement("div");a.className="slrs-cover";let t=document.createElement("div");t.className="slrs-hero";let o=document.createElement("div");o.className="slrs-id",o.append(l("h2","slrs-name",e.name||"Showroom"));let i=D(e);if(i){let c=document.createElement("a");c.id="slrsr_public_url_link",c.className="slrs-url",c.href=i,c.target="_blank",c.rel="noopener",c.append(m("link"),l("span","",i.replace(/^https?:\/\//,""))),o.append(c,H(e,i))}let n=document.createElement("div");n.className="slrs-badges",n.append(e.is_active===!1?w("Dinonaktifkan","bad"):w("Aktif","ok")),e.phone_number||n.append(w("Kontak belum lengkap","warn")),o.append(n);let d=document.createElement("div");d.id="slrsr_view_actions_section",d.className="slrs-actions";let p=u({label:"Edit Showroom",onClick:r,designHook:"shared.button.primary"});if(p.id="slrsr_edit_showroom_button",p.prepend(m("edit",{className:"block h-4 w-4 leading-none"})),d.append(p),i){let c=u({label:"Lihat Halaman Showroom",variant:"ghost",onClick:()=>window.open(i,"_blank","noopener"),designHook:"shared.button.secondary"});c.id="slrsr_open_public_page_button",c.classList.add("slrs-btn-quiet"),c.prepend(m("eye",{className:"block h-4 w-4 leading-none"})),d.append(c)}return t.append(R(e),o,d),s.append(a,t),s}function H(e,r){let s=document.createElement("div");s.id="slrsr_share_section",s.className="slrs-share";let a=document.createElement("button");a.type="button",a.id="slrsr_copy_public_url_button",a.className="slrs-share-btn";let t=l("span","","Salin link");a.append(m("link"),t);let o=0;a.addEventListener("click",async()=>{let d=await S(r);t.textContent=d?"Link tersalin":"Gagal menyalin",window.clearTimeout(o),o=window.setTimeout(()=>{t.textContent="Salin link"},2e3)});let i=`Lihat katalog mobil ${e.name||"showroom kami"}: ${r}`,n=document.createElement("a");return n.id="slrsr_share_whatsapp_link",n.className="slrs-share-btn",n.href=`https://wa.me/?text=${encodeURIComponent(i)}`,n.target="_blank",n.rel="noopener",n.setAttribute("aria-label","Bagikan ke WhatsApp"),n.title="Bagikan ke WhatsApp",n.append(m("whatsapp"),l("span","","Bagikan ke WA")),t.setAttribute("aria-live","polite"),s.append(a,n),s}function R(e){let r=document.createElement("div");r.className="slrs-logo";let s=L(e.icon_url||e.header_logo_url);if(s){let a=document.createElement("img");a.src=s,a.alt=`Logo ${e.name||"showroom"}`,a.addEventListener("error",()=>{a.remove(),r.append(m("showroom"))},{once:!0}),r.append(a)}else r.append(m("showroom"));return r}function j(e){let{card:r,body:s}=f({id:"slrsr_contact_card",icon:"location",title:"Kontak & Lokasi"});return s.append(g([["Kota",e.city_name,"city_name"],["Nomor telepon",M(e.phone_number),"phone_number","slrs-num"],["Alamat",e.address,"address"]])),r}function O(e){let{card:r,body:s}=f({id:"slrsr_social_card",icon:"shareNodes",title:"Sosial Media",note:"Tampil sebagai tombol di kartu Info Showroom halaman pembeli."}),a=new Map(E(e).map(t=>[t.key,t]));return s.append(g(N.map(t=>{let o=a.get(t.key),i="";if(o){let n=document.createElement("a");n.className="slrs-social-link",n.href=o.url,n.target="_blank",n.rel="noopener noreferrer",n.append(m(t.icon,{className:"h-3.5 w-3.5 shrink-0"}),l("span","",o.display)),i=n}return[t.label,i,t.field]}))),r}function W(e,r=[]){let{card:s,body:a}=f({id:"slrsr_bank_card",icon:"bank",title:"Rekening Bank"});return a.append(g([["Bank",z(e.bank_type,r),"bank_type"],["Nomor rekening",e.bank_account_number,"bank_account_number","slrs-num"],["Atas nama rekening",e.bank_account_name,"bank_account_name"]])),s}function I(e){let{card:r,body:s}=f({id:"slrsr_branding_card",icon:"image",title:"Branding Showroom",note:"Logo, warna, dan judul tab di halaman showroom Anda."}),a=document.createElement("div");a.className="slrs-brand-images",a.append($("Logo header",e.header_logo_url,"is-wide","slrsr_fact_header_logo_section"),$("Favicon",e.icon_url,"is-square","slrsr_fact_icon_section"));let t=k(e.header_color),o=document.createElement("span");o.className="slrs-swatch-row";let i=document.createElement("span");i.className="slrs-swatch",t&&(i.style.background=t);let n=y.find(p=>p.value===t);o.append(i,document.createTextNode(t?n?`${n.label} (${t})`:t:"Bawaan Carlynk"));let d=g([["Warna header",o,"header_color"],["Judul tab browser",e.tab_title,"tab_title"]]);return s.append(a,d),r}function $(e,r,s,a){let t=document.createElement("figure");t.id=a,t.className="slrs-brand-item";let o=document.createElement("span");o.className=`slrs-brand-frame ${s}`;let i=L(r);if(i){let n=document.createElement("img");n.src=i,n.alt=e,n.addEventListener("error",()=>{n.remove(),o.classList.add("is-empty"),o.append(l("span","slrs-brand-empty","Gagal dimuat"))},{once:!0}),o.append(n)}else o.classList.add("is-empty"),o.append(l("span","slrs-brand-empty","Belum diunggah"));return t.append(o,l("figcaption","slrs-label",e)),t}function g(e){let r=document.createElement("dl");return r.className="slrs-rows",e.forEach(([s,a,t,o=""])=>{let i=document.createElement("div");i.id=`slrsr_fact_${t}_section`,i.className="slrs-row";let n=document.createElement("dd");a instanceof Node?(n.className="slrs-value",n.append(a)):a?(n.className=o?`slrs-value ${o}`:"slrs-value",n.textContent=a):(n.className="slrs-value is-empty",n.textContent="Belum diisi"),i.append(l("dt","slrs-label",s),n),r.append(i)}),r}function M(e){let r=String(e??"").trim(),s=r.replace(/[\s.()-]/g,"");return/^08\d{8,11}$/.test(s)?s.length===10?`${s.slice(0,4)}-${s.slice(4,7)}-${s.slice(7)}`:`${s.slice(0,4)}-${s.slice(4,8)}-${s.slice(8)}`:r}function D(e={}){let r=String(e?.slug??"").trim();if(!r)return"";let s=x("default")||window.location.host;return`${`${window.location.protocol}//${s}`}/${encodeURIComponent(r)}`}function L(e){let r=String(e??"").trim();return r?/^(https?:|data:|blob:)/.test(r)||r.startsWith("/")?r:`/${r}`:""}function l(e,r,s){let a=document.createElement(e);return r&&(a.className=r),a.textContent=s??"",a}function v(){if(document.getElementById(C))return;let e=document.createElement("style");e.id=C,e.textContent=`
    .slrs {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-c2: var(--slr-header-end, #0a5f9e);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
      --slrs-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      display: grid; gap: 1rem; width: 100%; min-width: 0; max-width: 1080px; margin: 0 auto;
      padding-bottom: 5.5rem; color: var(--pb-text, #1c1917);
      container: slrs / inline-size;
    }
    .slrs i { line-height: 1; }
    .slrs-view { display: grid; gap: 1rem; min-width: 0; }
    .slrs-head { display: grid; gap: 0.25rem; }
    /* Teks "Home / ..." di atas judul disembunyikan di semua halaman showroom. */
    .slrs-crumb { display: none; }
    .slrs-crumb-link {
      padding: 0; border: 0; background: none; cursor: pointer; font: inherit; color: var(--slrs-ink);
    }
    .slrs-crumb-link:hover { text-decoration: underline; text-underline-offset: 2px; }
    .slrs-crumb-link:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrs-title { font-size: 1.5rem; line-height: 1.2; font-weight: 600; }
    .slrs-sub { font-size: 0.8125rem; font-weight: 400; color: var(--slrs-muted); }
    .slrs-card {
      min-width: 0; overflow: hidden; border: 1px solid var(--slrs-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 28px -22px rgba(15, 23, 42, 0.28);
    }
    /* Nomor (telepon, rekening) memakai angka sama lebar. */
    .slrs-num { font-variant-numeric: tabular-nums; }

    .slrs-cover {
      height: 6.5rem;
      background: linear-gradient(120deg, var(--slrs-c) 0%, color-mix(in srgb, var(--slrs-c) 80%, #000000) 60%, var(--slrs-c2) 100%);
    }
    .slrs-hero { display: grid; gap: 0.75rem; padding: 0 1.25rem 1.25rem; }
    .slrs-logo {
      display: grid; place-items: center; width: 6rem; height: 6rem; margin-top: -3rem; overflow: hidden;
      border-radius: 1.5rem; border: 4px solid var(--pb-surface-card, #ffffff); background: #ffffff;
      color: var(--slrs-ink); font-size: 2rem; box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.45);
    }
    .slrs-logo img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .slrs-id { display: grid; gap: 0.25rem; min-width: 0; justify-items: start; }
    .slrs-name { font-size: 1.25rem; line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; }
    /* Alamat dan slug ditulis mono di seluruh halaman ini. */
    .slrs-url {
      display: inline-flex; align-items: center; gap: 0.5rem; max-width: 100%;
      font-family: var(--slrs-mono); font-size: 0.75rem; font-weight: 500; color: var(--slrs-ink); text-decoration: none;
    }
    .slrs-url span { overflow-wrap: anywhere; }
    .slrs-url i { flex: none; font-size: 0.75rem; }
    .slrs-url:hover span { text-decoration: underline; text-underline-offset: 2px; }
    .slrs-share { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin-top: 0.25rem; }
    .slrs-share-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 2.5rem; min-width: 0;
      padding: 0.4rem 0.75rem; border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      font-size: 0.75rem; font-weight: 700; color: var(--slrs-ink); text-decoration: none; cursor: pointer;
    }
    .slrs-share-btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .slrs-share-btn:hover { background: var(--slrs-soft); }
    .slrs-share-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrs-share-btn .fa-whatsapp { color: #128c4b; }
    .slrs-url:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrs-badges { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
    .slrs-pill {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.25rem 0.625rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.6875rem; line-height: 1rem; font-weight: 600; white-space: nowrap;
    }
    .slrs-pill.is-ok { background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 85%, #000000); }
    .slrs-pill.is-warn { background: color-mix(in srgb, var(--pb-warning, #b45309) 14%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 80%, #000000); }
    .slrs-pill.is-bad { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 12%, #ffffff); color: var(--pb-danger, #b91c1c); }
    .slrs-dot { flex: none; width: 0.375rem; height: 0.375rem; border-radius: 999px; background: currentColor; }
    .slrs-actions { display: grid; gap: 0.5rem; }
    .slrs-actions > * { width: 100%; }
    /* Tombol kedua di satu kartu: garis tipis tanpa isi warna, supaya hanya
       ada satu tombol utama per kartu. */
    .slrs .slrs-btn-quiet { border-color: var(--slrs-line); background-color: var(--pb-surface-card, #ffffff); box-shadow: none; }
    .slrs .slrs-btn-quiet:hover { background-color: var(--slrs-soft); }

    .slrs-alert {
      display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem 1rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 7%, #ffffff);
      color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000); font-size: 0.75rem; font-weight: 500; line-height: 1.5;
    }
    .slrs-alert-icon { flex: none; margin-top: 0.125rem; font-size: 1rem; }
    .slrs-alert-copy { display: grid; gap: 0.25rem; min-width: 0; }
    .slrs-alert-title { font-size: 0.8125rem; font-weight: 600; }

    .slrs-grid { display: grid; gap: 1rem; min-width: 0; align-items: start; }
    .slrs-sec { display: grid; align-content: start; gap: 0.25rem; padding: 1.25rem 1.25rem 0.5rem; container: slrs-sec / inline-size; }
    .slrs-sec-head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.5rem; padding-bottom: 0.5rem; }
    .slrs-sec-icon {
      flex: none; display: grid; place-items: center; width: 1.25rem; height: 1.25rem;
      color: var(--slrs-muted); font-size: 1rem;
    }
    .slrs-sec-copy { display: grid; gap: 0.25rem; min-width: 0; flex: 1 1 11rem; }
    .slrs-sec-title { font-size: 1rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrs-sec-note { font-size: 0.75rem; font-weight: 400; line-height: 1.4; color: var(--slrs-muted); }
    .slrs-sec-aside { flex: 0 1 auto; max-width: 100%; margin-left: auto; white-space: normal; }
    .slrs-count { font-size: 0.75rem; line-height: 1.25rem; font-weight: 500; color: var(--slrs-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .slrs-sec-body { display: grid; gap: 0.75rem; min-width: 0; padding-bottom: 0.75rem; }
    .slrs-sec-body > .slrs-rows:last-child { margin-bottom: -0.75rem; }

    .slrs-rows { display: grid; margin: 0; }
    .slrs-row { display: grid; gap: 0.25rem; min-width: 0; padding: 0.75rem 0; border-top: 1px solid var(--slrs-line); }
    .slrs-label { font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }
    .slrs-value { margin: 0; font-size: 0.875rem; line-height: 1.4; font-weight: 500; overflow-wrap: anywhere; }
    .slrs-value.is-empty { font-weight: 400; color: var(--slrs-muted); }
    .slrs-social-link { display: inline-flex; max-width: 100%; align-items: center; gap: 0.45rem; color: var(--slrs-c); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
    .slrs-social-link:hover { text-decoration: underline; }
    .slrs-social-link:focus-visible { outline: 2px solid var(--slrs-c); outline-offset: 2px; border-radius: 0.25rem; }

    .slrs-brand-images { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrs-brand-item { display: grid; gap: 0.5rem; margin: 0; min-width: 0; }
    .slrs-brand-frame {
      display: grid; place-items: center; height: 4.5rem; overflow: hidden; padding: 0.5rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--slrs-soft);
    }
    /* Garis putus-putus hanya untuk tempat yang belum berisi gambar. */
    .slrs-brand-frame.is-empty { border-style: dashed; }
    .slrs-brand-frame.is-square { width: 4.5rem; }
    .slrs-brand-frame img { display: block; width: 100%; height: 3.5rem; object-fit: contain; }
    .slrs-brand-empty { font-size: 0.6875rem; font-weight: 400; color: var(--slrs-muted); text-align: center; }
    .slrs-swatch-row { display: inline-flex; align-items: center; gap: 0.5rem; }
    .slrs-swatch {
      flex: none; width: 1rem; height: 1rem; border-radius: 0.25rem; border: 1px solid rgba(15, 23, 42, 0.12);
      background: linear-gradient(120deg, var(--slrs-c), var(--slrs-c2));
    }

    .slrs-empty { display: grid; gap: 1rem; padding: 1.5rem 1.25rem; }
    .slrs-empty-actions { display: flex; justify-content: center; }

    /* Cabang Showroom (sellerBranchSwitcher.js) */
    .slrs-branches { display: grid; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrs-branch {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.25rem 0.75rem;
      width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--slrs-line); border-radius: 1rem;
      background: var(--pb-surface-card, #ffffff); color: inherit; text-align: left; cursor: pointer;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .slrs-branch:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrs-branch:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrs-branch.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); cursor: default; }
    .slrs-branch-name { font-size: 0.875rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrs-branch-slug { grid-column: 1; font-family: var(--slrs-mono); font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrs-branch > .slrs-pill, .slrs-branch > .slrs-branch-go { grid-column: 2; grid-row: 1 / span 2; }
    .slrs-branch-go { color: var(--slrs-muted); font-size: 0.75rem; }
    .slrs-branch-add { display: grid; gap: 0.5rem; }
    .slrs-branch-add > button { width: 100%; }
    .slrs-hint { font-size: 0.75rem; font-weight: 400; line-height: 1.4; color: var(--slrs-muted); }

    /* Domain Custom (showroomPage.js) */
    .slrs-domain-form { display: grid; gap: 0.75rem; }
    .slrs-domain-form > button { width: 100%; }
    .slrs-domain-name {
      display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 1rem;
      background: var(--slrs-soft); font-family: var(--slrs-mono); font-size: 0.8125rem; font-weight: 500; overflow-wrap: anywhere;
    }
    .slrs-domain-name i { flex: none; color: var(--slrs-muted); }
    .slrs-domain-actions { display: grid; gap: 0.5rem; }
    .slrs-domain-actions > * { width: 100%; }
    .slrs-error {
      padding: 0.75rem 1rem; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500;
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 10%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }
    .slrs-availability {
      display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500;
    }

    /* Tata letak mengikuti lebar area konten (sidebar bisa tampil atau
       disembunyikan), bukan lebar layar. */
    @container slrs (min-width: 560px) {
      .slrs-actions { display: flex; flex-wrap: wrap; }
      .slrs-actions > * { width: auto; }
      .slrs-branches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrs-branch-add { grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: 0.75rem; }
      .slrs-branch-add > button { width: auto; }
    }
    @container slrs-sec (min-width: 400px) {
      .slrs-domain-actions { display: flex; flex-wrap: wrap; }
      .slrs-domain-actions > * { width: auto; }
      .slrs-domain-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrs-domain-form > :first-child { grid-column: 1 / -1; }
    }
    @container slrs-sec (min-width: 640px) {
      .slrs-domain-form { grid-template-columns: minmax(0, 1fr) auto auto; align-items: end; }
      .slrs-domain-form > :first-child { grid-column: auto; }
      .slrs-domain-form > button { width: auto; }
    }
    @media (min-width: 768px) {
      .slrs { gap: 1.25rem; padding-bottom: 1.5rem; }
    }
    @container slrs (min-width: 640px) {
      .slrs-cover { height: 8rem; }
      .slrs-hero { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; column-gap: 1.25rem; padding: 0 1.5rem 1.5rem; }
      .slrs-logo { width: 7.5rem; height: 7.5rem; margin-top: -3.75rem; }
      .slrs-id, .slrs-actions { padding-top: 1rem; }
      .slrs-actions { justify-content: flex-end; }
    }
    @container slrs (min-width: 860px) {
      .slrs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
      .slrs-grid > .slrs-wide { grid-column: 1 / -1; }
    }
  `,document.head.append(e)}export{X as a,Z as b,f as c,w as d,v as e};
