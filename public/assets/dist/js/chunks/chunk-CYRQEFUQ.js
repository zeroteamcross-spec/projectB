var m="pb-background-video-style",E="assets/images/bg-vid.mp4",i=/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??"";function A(){return{src:`${i}images/bg-mobil-siluet.mp4`,poster:`${i}images/bg-mobil-siluet.jpg`}}function B(){let a=`${i}images/bg-login-carlynk-1600.webp`,s=`${i}images/bg-login-carlynk-2400.webp`;return{src:a,srcset:`${a} 1600w, ${s} 2400w`}}var r=!1,x="bg-white";function S({src:a=E,id:s="",className:v="",fallbackClassName:f="bg-[var(--pb-page-bg)]",overlayClassName:y="",preload:k="metadata"}={}){L();let t=document.createElement("section");s&&(t.id=s),t.className=["pb-background-video",v].filter(Boolean).join(" "),t.setAttribute("aria-hidden","true");let b=document.createElement("span"),_=r?f:x;b.className=["pb-background-video__fallback",_].filter(Boolean).join(" "),t.append(b);let e=document.createElement("video");e.className="pb-background-video__media",e.autoplay=!0,e.muted=!0,e.defaultMuted=!0,e.loop=!0,e.playsInline=!0,e.preload=k,e.tabIndex=-1,e.setAttribute("muted",""),e.setAttribute("playsinline",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span"),w=r?y:"";l.className=["pb-background-video__overlay",w].filter(Boolean).join(" ");let u=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??!1,n=!1,c=null,d=null,p=()=>{n||(t.classList.add("is-ready"),e.play?.().catch(()=>{}))},h=()=>{n||(t.classList.add("is-error"),console.warn?.("Background video failed to load; fallback background remains active."))},g=()=>{if(!(n||u||!r)){if(!e.querySelector("source")){let o=document.createElement("source");o.src=a,o.type="video/mp4",e.append(o)}e.load()}};return e.addEventListener("loadeddata",p),e.addEventListener("canplay",p),e.addEventListener("error",h),t.append(e,l),r?u?t.classList.add("is-reduced-motion"):typeof window.requestIdleCallback=="function"?c=window.requestIdleCallback(g,{timeout:1200}):d=window.setTimeout(g,0):t.classList.add("is-reduced-motion"),t.dispose=()=>{n=!0,c&&typeof window.cancelIdleCallback=="function"&&window.cancelIdleCallback(c),d&&window.clearTimeout(d),e.pause?.(),e.removeAttribute("src"),e.replaceChildren(),e.load?.()},t.setEnabled=o=>{if(!n){if(!o){e.pause?.();return}t.classList.contains("is-ready")&&e.play?.().catch(()=>{})}},t}function L(){if(document.getElementById(m))return;let a=document.createElement("style");a.id=m,a.textContent=`
    .pb-background-video {
      position: fixed;
      inset: 0;
      z-index: 0;
      overflow: hidden;
      pointer-events: none;
      user-select: none;
    }

    .pb-background-video__fallback,
    .pb-background-video__media,
    .pb-background-video__overlay {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .pb-background-video__fallback {
      z-index: 0;
    }

    .pb-background-video__media {
      z-index: 1;
      object-fit: cover;
      opacity: 0;
      transition: opacity 420ms ease;
    }

    .pb-background-video__overlay {
      z-index: 2;
    }

    .pb-background-video.is-ready .pb-background-video__media {
      opacity: 1;
    }

    .pb-background-video.is-error .pb-background-video__media,
    .pb-background-video.is-reduced-motion .pb-background-video__media {
      opacity: 0;
    }

${r?`
    /* Hanya berlaku saat video menyala: teks dipaksa putih supaya terbaca di
       atas rekaman yang gelap. Dengan latar putih aturan ini justru membuat
       teks hilang, jadi tidak ikut ditulis saat videonya dimatikan. */
    .pb-bgv-buyer-content {
      --pb-text: #ffffff;
      --pb-text-strong: #ffffff;
      --pb-text-muted: rgba(255, 255, 255, 0.78);
      --pb-page-bg: transparent;
    }`:""}

    .pb-bgv-buyer-content [class*="bg-[var(--pb-surface-card)]"],
    .pb-bgv-buyer-content [class*="bg-[var(--pb-surface-muted)]"],
    .pb-bgv-buyer-content [class*="bg-[var(--pb-surface-inset)]"],
    .pb-bgv-buyer-content [class*="bg-[var(--pb-form-search-bg)]"],
    .pb-bgv-buyer-content [class*="var(--pb-surface-card)"],
    .pb-bgv-buyer-content [class*="var(--pb-surface-muted)"],
    .pb-bgv-buyer-content [class*="var(--pb-surface-inset)"],
    .pb-bgv-buyer-content [class*="var(--pb-form-search-bg)"],
    .pb-bgv-buyer-content [class*="bg-[color-mix(in_srgb,var(--pb-surface-card)"],
    .pb-bgv-buyer-content [class*="bg-white"],
    .pb-bgv-buyer-content [class*="bg-gray-"],
    .pb-bgv-buyer-content [class*="bg-orange-"],
    .pb-bgv-buyer-content [class*="bg-green-"],
    .pb-bgv-buyer-content [class*="bg-amber-"],
    .pb-bgv-buyer-content [class*="bg-red-"] {
      --pb-text: #111827;
      --pb-text-strong: #374151;
      --pb-text-muted: #6b7280;
    }
  `,document.head.append(a)}export{A as a,B as b,S as c};
