var m="pb-background-video-style",E="assets/images/bg-vid.mp4",i=/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1]??"";function A(){return{src:`${i}images/bg-mobil-siluet.mp4`,poster:`${i}images/bg-mobil-siluet.jpg`}}function S(){let t=`${i}images/bg-login-carlynk-1600.webp`,s=`${i}images/bg-login-carlynk-2400.webp`;return{src:t,srcset:`${t} 1600w, ${s} 2400w`}}var r=!1,x="bg-white";function B({src:t=E,id:s="",className:f="",fallbackClassName:v="bg-[var(--pb-page-bg)]",overlayClassName:k="",preload:y="metadata"}={}){L();let a=document.createElement("section");s&&(a.id=s),a.className=["pb-background-video",f].filter(Boolean).join(" "),a.setAttribute("aria-hidden","true");let b=document.createElement("span"),_=r?v:x;b.className=["pb-background-video__fallback",_].filter(Boolean).join(" "),a.append(b);let e=document.createElement("video");e.className="pb-background-video__media",e.autoplay=!0,e.muted=!0,e.defaultMuted=!0,e.loop=!0,e.playsInline=!0,e.preload=y,e.tabIndex=-1,e.setAttribute("muted",""),e.setAttribute("playsinline",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span"),h=r?k:"";l.className=["pb-background-video__overlay",h].filter(Boolean).join(" ");let u=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??!1,n=!1,c=null,d=null,p=()=>{n||(a.classList.add("is-ready"),e.play?.().catch(()=>{}))},w=()=>{n||(a.classList.add("is-error"),console.warn?.("Background video failed to load; fallback background remains active."))},g=()=>{if(!(n||u||!r)){if(!e.querySelector("source")){let o=document.createElement("source");o.src=t,o.type="video/mp4",e.append(o)}e.load()}};return e.addEventListener("loadeddata",p),e.addEventListener("canplay",p),e.addEventListener("error",w),a.append(e,l),r?u?a.classList.add("is-reduced-motion"):typeof window.requestIdleCallback=="function"?c=window.requestIdleCallback(g,{timeout:1200}):d=window.setTimeout(g,0):a.classList.add("is-reduced-motion"),a.dispose=()=>{n=!0,c&&typeof window.cancelIdleCallback=="function"&&window.cancelIdleCallback(c),d&&window.clearTimeout(d),e.pause?.(),e.removeAttribute("src"),e.replaceChildren(),e.load?.()},a.setEnabled=o=>{if(!n){if(!o){e.pause?.();return}a.classList.contains("is-ready")&&e.play?.().catch(()=>{})}},a}function L(){if(document.getElementById(m))return;let t=document.createElement("style");t.id=m,t.textContent=`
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

    /* Nada "lembut": abu-abu sangat muda menggantikan putih polos, supaya
       kartu putih di atasnya tampak terangkat. Dipakai halaman akun marketing
       (lihat layout/appShell.js). */
    .pb-background-video.is-soft .pb-background-video__fallback {
      background-color: #f1f3f6;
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
  `,document.head.append(t)}export{A as a,S as b,B as c};
