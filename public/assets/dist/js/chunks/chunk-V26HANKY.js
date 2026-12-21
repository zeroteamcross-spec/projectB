import{b as f}from"./chunk-F4UEG4NC.js";import{a as u,c as s,e as h,f as c}from"./chunk-XXN7HEH4.js";import{d as g,f as d,v as p}from"./chunk-DK2WNUUH.js";var w="/google-login/buyer",b="buyer_login_header_style",n=new Map,l=new Map;function a(e){let r=String(e??"").split(/[?#]/,1)[0].replace(/\/+$/,"");return/^\/[^/]+\/login$/.test(r)?d(r):r!==w?"":m()}function m(){let e=new URLSearchParams(window.location.search).get("from");return d(e)||d(g())}async function O(e){let r=typeof window>"u"?"":String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__??"").trim().toLowerCase();if(r)return{showroom_slug:r};let o=a(e)||m();if(!o)return{};await new Promise(i=>{x(o,i)||i()});let t=n.get(o);return t?.valid&&t.slug?{showroom_slug:t.slug}:{}}function U(e){let r=a(e);return!!r&&(n.get(r)?.loading??!0)}function k(e){return n.get(a(e))?.logoUrl??""}function B(e){let r=a(e);if(!r)return null;let o=n.get(r);return!o||o.loading?{loading:!0}:o.valid?{name:o.name,logoUrl:o.logoUrl,headerColor:o.headerColor}:null}function E(e){return n.get(a(e))?.name??""}function P(e,r,o=null){let t=o??n.get(a(r));if(!t?.logoUrl&&!t?.name)return e.removeAttribute("data-buyer-login-header"),!1;L();let i=s(t.headerColor)||u;return e.style.setProperty("--blh-bg",c(i)),e.style.setProperty("--blh-fg",h(i)),e.setAttribute("data-buyer-login-header",""),!0}function L(){if(document.getElementById(b))return;let e=document.createElement("style");e.id=b,e.textContent=`
    header[data-buyer-login-header] {
      border-bottom: 0;
      background: var(--blh-bg);
      box-shadow: none;
      color: var(--blh-fg);
    }
    header[data-buyer-login-header] > div:first-child {
      flex-wrap: nowrap;
      max-width: none;
      height: 65px;
      padding: 0 23px;
    }
    header[data-buyer-login-header] img {
      max-width: 100%;
      height: 26px;
      object-position: left center;
    }
    header[data-buyer-login-header] strong {
      background: none;
      color: var(--blh-fg);
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      -webkit-text-fill-color: currentColor;
    }
    header[data-buyer-login-header] strong + span { display: none; }
    header[data-buyer-login-header] .pb-showroom-mark {
      display: inline-flex;
      flex-shrink: 0;
      color: var(--blh-fg);
      font-size: 27px;
      line-height: 1;
    }
    header[data-buyer-login-header] a[aria-label="Akun"] {
      height: 30px;
      padding: 0 16px;
      border: 1px solid color-mix(in srgb, var(--blh-fg) 70%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--blh-fg) 12%, transparent);
      box-shadow: none;
      color: var(--blh-fg);
      font-size: 12px;
      font-weight: 700;
    }
    ${p("(min-width: 768px)",`
      header[data-buyer-login-header] > div:first-child {
        height: 76px;
        padding: 0 max(32px, calc((100% - 1200px) / 2));
      }
      header[data-buyer-login-header] img { height: 36px; }
      header[data-buyer-login-header] a[aria-label="Akun"] {
        height: 36px;
        padding: 0 20px;
        font-size: 13px;
      }
    `)}
  `,document.head.append(e)}function A(e){let r=a(e);return n.get(r)?.valid?r:""}function R(e,r){let o=a(e);o&&x(o,r)}function x(e,r){let o=n.get(e);return o&&!o.loading?!1:(typeof r=="function"&&(l.has(e)||l.set(e,new Set),l.get(e).add(r)),o||(n.set(e,{loading:!0,valid:!1,logoUrl:""}),f(e).catch(()=>null).then(t=>{n.set(e,{loading:!1,valid:!!t,slug:String(t?.slug??"").trim(),name:String(t?.name??"").trim(),logoUrl:String(t?.header_logo_url??"").trim(),headerColor:String(t?.header_color??"").trim()});let i=[...l.get(e)??[]];l.delete(e),i.forEach(y=>y())})),!0)}export{a,O as b,U as c,k as d,B as e,E as f,P as g,A as h,R as i};
