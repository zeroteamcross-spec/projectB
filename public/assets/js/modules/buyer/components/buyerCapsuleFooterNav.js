import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { resolveBuyerWhatsAppTarget } from "../services/buyerHomeShowroomService.js";

const STYLE_ID = "pb-buyer-capsule-footer-style";

// Menu bawah buyer versi mobile (desain "Home Buyer Carlynk"). Favorit dan
// Pesan tidak punya halaman sendiri: Favorit menggulir ke bagian Mobil
// Favoritmu di Home, Pesan membuka WhatsApp showroom buyer.
export const BUYER_MOBILE_CAPSULE_ITEMS = [
  { id: "home", label: "Home", icon: "home", path: "/buyer" },
  { id: "catalog", label: "Katalog", icon: "carFront", path: "/" },
  { id: "favorites", label: "Favorit", icon: "heart", action: "favorites" },
  { id: "history", label: "Riwayat", icon: "listCard", path: "/buyer/portfolio" },
  { id: "message", label: "Pesan", icon: "whatsapp", action: "whatsapp" },
];

export const BUYER_FAVORITES_SECTION_ID = "byr_favorites_section";
export const BUYER_FAVORITES_FOCUS_QUERY = "fokus=favorit";

export function BuyerCapsuleFooterNav({ activePath = "/buyer", onNavigate = null, resolveCatalogTarget = () => "/" } = {}) {
  ensureCapsuleStyles();

  const nav = document.createElement("nav");
  nav.id = "byr_mobile_footer_nav";
  nav.className = "byr-capsule-nav";
  nav.dataset.ds = "buyer.mobile.footer";
  nav.setAttribute("aria-label", "Navigasi buyer mobile");

  const bar = document.createElement("section");
  bar.id = "byr_mobile_footer_nav_container";
  bar.className = "byr-capsule-nav__bar";

  BUYER_MOBILE_CAPSULE_ITEMS.forEach((item) => {
    bar.append(capsuleLink({ item, activePath, onNavigate, resolveCatalogTarget }));
  });

  nav.append(bar);
  return nav;
}

function capsuleLink({ item, activePath, onNavigate, resolveCatalogTarget, idPrefix = "byr_nav_mobile" }) {
  const active = isActiveCapsuleItem(item, activePath);
  const getTarget = () => (item.id === "catalog" ? resolveCatalogTarget() : item.path);
  const link = item.action ? document.createElement("button") : document.createElement("a");
  link.id = `${idPrefix}_${item.id}`;
  link.className = active ? "byr-capsule-nav__item byr-capsule-nav__item--active" : "byr-capsule-nav__item";

  if (item.action) {
    link.type = "button";
  } else {
    const target = getTarget();
    if (target) {
      link.href = item.id === "catalog" ? target : `#${target}`;
    } else {
      link.setAttribute("aria-disabled", "true");
    }
  }

  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (item.action === "favorites") {
      focusFavorites(onNavigate);
      return;
    }
    if (item.action === "whatsapp") {
      openShowroomWhatsApp();
      return;
    }
    const destination = getTarget();
    if (destination) {
      onNavigate?.(destination);
    }
  });

  if (active) {
    link.setAttribute("aria-current", "page");
  }

  const icon = document.createElement("span");
  icon.className = "byr-capsule-nav__icon";
  icon.append(createIcon(item.icon));

  const label = document.createElement("span");
  label.className = "byr-capsule-nav__label";
  label.textContent = item.label;

  link.append(icon, label);
  link.setAttribute("aria-label", item.label);
  link.title = item.label;
  return link;
}

/**
 * Menu yang sama dalam bentuk deretan link biasa, untuk header layar lebar
 * (menu kapsul bawah disembunyikan mulai breakpoint md).
 */
export function BuyerCapsuleNavLinks({ activePath = "", onNavigate = null, resolveCatalogTarget = () => "/", className = "" } = {}) {
  ensureCapsuleStyles();
  const nav = document.createElement("nav");
  nav.className = className;
  nav.setAttribute("aria-label", "Navigasi buyer");
  BUYER_MOBILE_CAPSULE_ITEMS.forEach((item) => {
    nav.append(capsuleLink({ item, activePath, onNavigate, resolveCatalogTarget, idPrefix: "byr_nav_header" }));
  });
  return nav;
}

function focusFavorites(onNavigate) {
  const section = typeof document === "undefined" ? null : document.getElementById(BUYER_FAVORITES_SECTION_ID);
  if (section && window.location.pathname === "/buyer") {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  onNavigate?.(`/buyer?${BUYER_FAVORITES_FOCUS_QUERY}`);
}

async function openShowroomWhatsApp() {
  // Jendela dibuka langsung di dalam klik supaya tidak diblokir browser,
  // lalu diarahkan setelah nomor showroom diketahui.
  const popup = window.open("", "_blank");
  try {
    const target = await resolveBuyerWhatsAppTarget();
    const phone = String(target?.phone ?? "").replace(/[^\d]/g, "").replace(/^0/, "62");
    if (!phone) {
      popup?.close();
      showToast("Nomor WhatsApp showroom belum tersedia.", { type: "info", key: "buyer-whatsapp-missing" });
      return;
    }
    const message = encodeURIComponent("Halo, saya ingin bertanya tentang mobil di showroom Anda.");
    const url = `https://wa.me/${phone}?text=${message}`;
    if (popup) {
      popup.opener = null;
      popup.location.href = url;
    } else {
      window.location.href = url;
    }
  } catch (error) {
    popup?.close();
    showToast("WhatsApp showroom gagal dibuka.", { type: "error", key: "buyer-whatsapp-error" });
  }
}

function isActiveCapsuleItem(item, activePath) {
  const path = String(activePath ?? "");
  if (item.id === "home") {
    return path === "/buyer";
  }
  if (item.id === "history") {
    return path === "/buyer/portfolio" || path.startsWith("/buyer/transactions");
  }
  if (item.id === "catalog") {
    return path === "/" || path === "/buyer/cars";
  }
  return false;
}

function ensureCapsuleStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byr-capsule-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 58;
      display: block;
      /* Jarak bawah ikut dihitung di tinggi elemen: publicShell mengukur
         tinggi footer untuk menaruh tombol sticky di atasnya. */
      padding: 0 23px calc(18px + env(safe-area-inset-bottom, 0px));
      pointer-events: none;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
    }

    .byr-capsule-nav__bar {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
      max-width: 430px;
      height: 62px;
      margin: 0 auto;
      padding: 0 12px;
      border-radius: 999px;
      background: #ffffff;
      box-shadow: 0 8px 28px rgba(15, 23, 42, 0.08);
      pointer-events: auto;
    }

    .byr-capsule-nav__item {
      display: grid;
      min-width: 0;
      height: 100%;
      place-items: center;
      align-content: center;
      gap: 4px;
      border: 0;
      background: transparent;
      color: #111111;
      text-decoration: none;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .byr-capsule-nav__item:focus-visible {
      outline: 2px solid #1f5b60;
      outline-offset: -6px;
      border-radius: 999px;
    }

    .byr-capsule-nav__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 24px;
      font-size: 23px;
      line-height: 1;
      color: #a7a7a7;
    }

    .byr-capsule-nav__item--active .byr-capsule-nav__icon {
      color: #1f5b60;
    }

    .byr-capsule-nav__label {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 10px;
      font-weight: 500;
      line-height: 1.1;
      color: #111111;
    }

    @media (min-width: 768px) {
      .byr-capsule-nav {
        display: none;
      }
    }
  `;
  document.head.append(style);
}
