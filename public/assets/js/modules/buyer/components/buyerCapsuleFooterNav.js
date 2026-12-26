import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { authStore } from "../../../state/authStore.js";
import { resolveBuyerWhatsAppTarget } from "../services/buyerHomeShowroomService.js";
import { customerContactsResource } from "../../../resources/customerContactsResource.js";
import { isBuyerPreviewFrame, showBuyerPreviewNotice } from "../../../core/buyerPreviewFrame.js";
import { BUYER_MOBILE_CAPSULE_ITEMS } from "./buyerCapsuleNavItems.js";
import { desktopRules } from "../../../layout/mobileFrame.js";
import { headerColorTone, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";

export { BUYER_MOBILE_CAPSULE_ITEMS };

const STYLE_ID = "pb-buyer-capsule-footer-style";

export const BUYER_FAVORITES_SECTION_ID = "byr_favorites_section";

/**
 * Ikon menu aktif di menu bawah memakai warna header pilihan showroom yang
 * sedang tampil (header() di buyerMobileHome.js: pembeli, katalog showroom,
 * akun marketing). Kosong = hijau tua bawaan. Warna terang diganti gelap
 * supaya ikonnya tetap terlihat di kapsul putih, seperti tombol detail mobil
 * (publicShowroomColorService.js). Ikon Favorit yang aktif tetap merah.
 */
export function setCapsuleNavAccent(value) {
  const root = globalThis.document?.documentElement;
  if (!root) {
    return;
  }
  const color = normalizeHeaderColor(value);
  if (!color) {
    root.style.removeProperty("--byr-nav-accent");
    return;
  }
  root.style.setProperty("--byr-nav-accent", headerColorTone(color) === "light" ? "#1f1f1f" : color);
}

/**
 * `catalogActive`: halaman ini katalog showroom. Pengunjung yang belum login
 * tidak punya showroom tersimpan, jadi Katalog ditandai aktif dari halamannya,
 * sama seperti yang dilihat buyer yang login.
 */
export function BuyerCapsuleFooterNav({ activePath = "/buyer", onNavigate = null, resolveCatalogTarget = () => "/", catalogActive = false } = {}) {
  return CapsuleFooterNav({
    items: BUYER_MOBILE_CAPSULE_ITEMS,
    isActive: (item) => (catalogActive && item.id === "catalog") || isActiveCapsuleItem(item, activePath, resolveCatalogTarget),
    resolveTarget: (item) => buyerItemTarget(item, resolveCatalogTarget),
    onNavigate,
  });
}

/**
 * Menu kapsul dengan daftar menu sendiri. Akun marketing memakai desain yang
 * sama dengan buyer; hanya menu, id, dan menu aktifnya yang berbeda.
 */
export function CapsuleFooterNav({
  items = [],
  isActive = () => false,
  resolveTarget = (item) => item.path,
  onNavigate = null,
  navId = "byr_mobile_footer_nav",
  containerId = "byr_mobile_footer_nav_container",
  idPrefix = "byr_nav_mobile",
  ariaLabel = "Navigasi buyer mobile",
  ds = "buyer.mobile.footer",
} = {}) {
  ensureCapsuleStyles();

  const nav = document.createElement("nav");
  nav.id = navId;
  nav.className = "byr-capsule-nav";
  nav.dataset.ds = ds;
  nav.setAttribute("aria-label", ariaLabel);

  const bar = document.createElement("section");
  bar.id = containerId;
  bar.className = "byr-capsule-nav__bar";

  items.forEach((item) => {
    bar.append(capsuleLink({ item, active: isActive(item), getTarget: () => resolveTarget(item), onNavigate, idPrefix }));
  });

  nav.append(bar);
  return nav;
}

function buyerItemTarget(item, resolveCatalogTarget) {
  return item.id === "catalog" ? resolveCatalogTarget() : item.path;
}

function capsuleLink({ item, active, getTarget, onNavigate, idPrefix = "byr_nav_mobile" }) {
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
    if (item.action === "whatsapp") {
      openWhatsAppForm();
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
    nav.append(capsuleLink({
      item,
      active: isActiveCapsuleItem(item, activePath, resolveCatalogTarget),
      getTarget: () => buyerItemTarget(item, resolveCatalogTarget),
      onNavigate,
      idPrefix: "byr_nav_header",
    }));
  });
  return nav;
}

const WHATSAPP_MODAL_KEY = "byr-whatsapp-form-modal";
const WHATSAPP_CONTACT_STORAGE_KEY = "carlynk.whatsappContact";

/**
 * Tombol Pesan: popup kecil berisi Nama dan Nmr WA pengunjung, lalu
 * WhatsApp showroom dibuka dengan pesan yang membawa data itu. Isiannya
 * dicatat sebagai Data Pelanggan showroom tujuan (dasbor pemilik showroom).
 * Popup selalu muncul, sudah terisi nama dan nomor terakhir yang diisi di
 * browser ini (tetap bisa diubah). Yang belum pernah mengisi: buyer yang
 * login terisi dari profilnya.
 */

function savedWhatsAppContact() {
  try {
    const value = JSON.parse(window.localStorage.getItem(WHATSAPP_CONTACT_STORAGE_KEY) || "null");
    const name = String(value?.name ?? "").trim();
    const phone = String(value?.phone ?? "").trim();
    const digits = phone.replace(/[^\d]/g, "");
    return name && digits.length >= 9 && digits.length <= 15 ? { name, phone } : null;
  } catch {
    return null;
  }
}

function rememberWhatsAppContact(contact) {
  try {
    window.localStorage.setItem(WHATSAPP_CONTACT_STORAGE_KEY, JSON.stringify({ name: contact.name, phone: contact.phone }));
  } catch {
    // Penyimpanan browser diblokir: popup muncul lagi di ketukan berikutnya.
  }
}

/** Nomor tujuan + isi pesan; null bila nomor WhatsApp tujuan belum ada. */
function whatsAppChat(target, contact) {
  const phone = String(target?.phone ?? "").replace(/[^\d]/g, "").replace(/^0/, "62");
  if (!phone) {
    return null;
  }
  const message = [
    "Halo, saya ingin bertanya tentang mobil di showroom Anda.",
    "",
    `Nama: ${contact.name}`,
    `Nmr WA: ${contact.phone}`,
  ].join("\n");
  return { phone, message, url: `https://wa.me/${phone}?text=${encodeURIComponent(message)}` };
}

function openWhatsAppChat(chat, { mobile, popup }) {
  if (mobile) {
    openWhatsAppApp(chat.phone, chat.message, chat.url);
  } else if (popup) {
    popup.opener = null;
    popup.location.href = chat.url;
  } else {
    window.location.href = chat.url;
  }
}

/**
 * Dicatat untuk Data Pelanggan showroom tujuan. Nomor bawaan Carlynk (tanpa
 * showroom) tidak dicatat. Gagal mencatat tidak boleh menghalangi chat.
 */
function recordCustomerContact(target, contact) {
  const showroomSlug = String(target?.showroomSlug ?? "").trim();
  if (!showroomSlug) {
    return;
  }
  customerContactsResource.record({
    customerName: contact.name,
    customerPhone: contact.phone,
    showroomSlug,
    referralCode: String(target?.referralCode ?? "").trim(),
  }).catch(() => {});
}

function isMobileDevice() {
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
    || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
}

/**
 * Buka aplikasi WhatsApp lewat skema whatsapp://. Bila aplikasi tidak
 * terpasang (halaman tetap terlihat setelah jeda), arahkan ke wa.me.
 */
function openWhatsAppApp(phone, message, fallbackUrl) {
  let left = false;
  const markLeft = () => {
    if (document.hidden) left = true;
  };
  document.addEventListener("visibilitychange", markLeft);
  window.addEventListener("pagehide", markLeft);
  window.location.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
  window.setTimeout(() => {
    document.removeEventListener("visibilitychange", markLeft);
    window.removeEventListener("pagehide", markLeft);
    if (!left && !document.hidden) {
      window.location.href = fallbackUrl;
    }
  }, 1600);
}

function openWhatsAppForm() {
  // Tampilan pembeli di Katalog seller: Pesan tidak membuka formulir kontak.
  if (isBuyerPreviewFrame()) {
    showBuyerPreviewNotice();
    return;
  }
  ensureCapsuleStyles();
  // Nomor showroom dicari sejak popup dibuka, supaya saat tombol ditekan
  // jendela WhatsApp bisa langsung dibuka tanpa diblokir browser.
  const targetPromise = resolveBuyerWhatsAppTarget().catch(() => null);
  const user = authStore.isAuthenticated() ? authStore.user() : null;
  const saved = savedWhatsAppContact();

  const form = document.createElement("form");
  form.id = "byr_whatsapp_form";
  form.className = "byr-wa-form";
  form.noValidate = true;

  const name = waField({
    id: "byr_whatsapp_name_input",
    label: "Nama",
    value: saved ? saved.name : String(user?.name ?? user?.full_name ?? "").trim(),
    placeholder: "Nama Anda",
    autocomplete: "name",
  });
  const phone = waField({
    id: "byr_whatsapp_phone_input",
    label: "Nmr WA",
    value: saved ? saved.phone : String(user?.phone_number ?? user?.phone ?? "").trim(),
    placeholder: "Contoh: 0812 3456 7890",
    autocomplete: "tel",
    type: "tel",
    inputMode: "tel",
  });

  const error = document.createElement("p");
  error.id = "byr_whatsapp_form_error";
  error.className = "byr-wa-form__error";
  error.hidden = true;

  const note = document.createElement("p");
  note.id = "byr_whatsapp_form_note";
  note.className = "byr-wa-form__note";
  note.textContent = "Nama dan nomor Anda akan disimpan dan diteruskan ke showroom.";

  const submit = document.createElement("button");
  submit.id = "byr_whatsapp_submit_button";
  submit.type = "submit";
  submit.className = "byr-wa-form__submit";
  submit.append(createIcon("whatsapp"), document.createTextNode("Lanjut ke WhatsApp"));

  form.append(name.wrap, phone.wrap, error, note, submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nameValue = name.input.value.trim();
    const phoneDigits = phone.input.value.replace(/[^\d]/g, "");
    const problem = !nameValue
      ? "Nama wajib diisi."
      : (phoneDigits.length < 9 || phoneDigits.length > 15 ? "Nmr WA belum benar (9-15 angka)." : "");
    error.textContent = problem;
    error.hidden = !problem;
    if (problem) {
      (nameValue ? phone.input : name.input).focus();
      return;
    }
    // Tekan dua kali tidak membuka WhatsApp (dan mencatat chat) dua kali.
    if (submit.disabled) {
      return;
    }
    submit.disabled = true;

    // HP: langsung buka aplikasi WhatsApp di tab ini (tanpa tab kosong).
    // Desktop: tab baru dibuka di dalam klik supaya tidak diblokir.
    const mobile = isMobileDevice();
    const popup = mobile ? null : window.open("", "_blank");
    const target = await targetPromise;
    const contact = { name: nameValue, phone: phone.input.value.trim() };
    const chat = whatsAppChat(target, contact);
    if (!chat) {
      submit.disabled = false;
      popup?.close();
      showToast("Nomor WhatsApp showroom belum tersedia.", { type: "info", key: "buyer-whatsapp-missing" });
      return;
    }
    rememberWhatsAppContact(contact);
    recordCustomerContact(target, contact);
    closeModal({ notify: false });
    openWhatsAppChat(chat, { mobile, popup });
  });

  openModal(form, {
    key: WHATSAPP_MODAL_KEY,
    title: "Chat dengan Showroom",
    description: "Isi nama dan nomor WhatsApp Anda, lalu lanjutkan ke WhatsApp.",
    size: "sm",
    footer: null,
    panelId: "byr_whatsapp_modal_panel",
  });
  // Sudah terisi lengkap: fokus ke tombol, supaya keyboard HP tidak muncul
  // menutupi tombol Lanjut. Belum lengkap: fokus ke kolom yang masih kosong.
  requestAnimationFrame(() => {
    if (!name.input.value) {
      name.input.focus();
    } else if (!phone.input.value) {
      phone.input.focus();
    } else {
      submit.focus();
    }
  });
}

function waField({ id, label, value = "", placeholder = "", autocomplete = "", type = "text", inputMode = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "byr-wa-form__field";
  wrap.htmlFor = id;
  const caption = document.createElement("span");
  caption.className = "byr-wa-form__label";
  caption.textContent = label;
  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  input.className = "byr-wa-form__input";
  input.value = value;
  input.placeholder = placeholder;
  if (autocomplete) input.autocomplete = autocomplete;
  if (inputMode) input.inputMode = inputMode;
  wrap.append(caption, input);
  return { wrap, input };
}

function isActiveCapsuleItem(item, activePath, resolveCatalogTarget = null) {
  const path = String(activePath ?? "");
  if (item.id === "home") {
    return path === "/buyer";
  }
  if (item.id === "favorites") {
    return path === "/buyer/favorites";
  }
  if (item.id === "history") {
    return path === "/buyer/portfolio" || path.startsWith("/buyer/transactions");
  }
  if (item.id === "catalog") {
    return path === "/" || path === "/buyer/cars" || isCatalogTargetPath(path, resolveCatalogTarget);
  }
  return false;
}

// Katalog showroom (mis. /hakim-mobilindo) juga dihitung sebagai Katalog.
function isCatalogTargetPath(path, resolveCatalogTarget) {
  try {
    const target = typeof resolveCatalogTarget === "function" ? resolveCatalogTarget() : "";
    if (!target) {
      return false;
    }
    const normalize = (value) => String(value || "/").replace(/\/+$/, "") || "/";
    return normalize(new URL(target, window.location.origin).pathname) === normalize(path);
  } catch {
    return false;
  }
}

function ensureCapsuleStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Tablet: menu atas buyer cukup ikon, tulisannya tidak muat. */
    ${desktopRules("(min-width: 768px) and (max-width: 1023px)", `
      nav[aria-label="Navigasi buyer desktop"] a > span:last-child {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    `)}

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
      outline: 2px solid var(--byr-nav-accent, #1f5b60);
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
      color: var(--byr-nav-accent, #1f5b60);
    }

    /* Favorit yang sedang dibuka: hanya ikon hati yang merah. */
    #byr_nav_mobile_favorites.byr-capsule-nav__item--active .byr-capsule-nav__icon {
      color: #e53935;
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

    ${desktopRules("(min-width: 768px)", `
      .byr-capsule-nav {
        display: none;
      }
    `)}

    /* Popup tombol Pesan: form Nama + Nmr WA. */
    .byr-wa-form { display: grid; gap: 14px; }
    .byr-wa-form__field { display: grid; gap: 6px; }
    .byr-wa-form__label { font-size: 12px; font-weight: 700; color: #1f2937; }
    .byr-wa-form__input {
      width: 100%;
      min-height: 44px;
      padding: 0 16px;
      /* Pola modal halaman pembeli (tailwind.src.css, #modal-root): kolom
         abu muda bergaris tepi di atas panel putih, putih saat diisi. */
      border: 1.5px solid #d3dae3;
      border-radius: 999px;
      background: #f3f5f8;
      color: #111111;
      font: inherit;
      font-size: 14px;
      outline: none;
    }
    .byr-wa-form__input:focus { border-color: #1f5b60; background: #ffffff; box-shadow: 0 0 0 3px rgba(31, 91, 96, 0.15); }
    .byr-wa-form__error { margin: -4px 0 0; font-size: 12px; font-weight: 600; color: #b91c1c; }
    .byr-wa-form__note { margin: -4px 0 0; font-size: 11px; line-height: 1.5; color: #6b7280; }
    .byr-wa-form__submit {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 46px;
      margin-top: 4px;
      border: 0;
      border-radius: 999px;
      background: #1f9d55;
      color: #ffffff;
      font: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .byr-wa-form__submit:hover { background: #188a49; }
  `;
  document.head.append(style);
}
