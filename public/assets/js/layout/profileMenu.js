import { authService } from "../core/auth.js";
import { logoutRedirectPath } from "../core/logoutRedirect.js";
import { navigateTo } from "../core/router.js";
import { createIcon } from "../theme/iconRegistry.js";
import { showToast } from "../ui/primitives/toast.js";

const STYLE_ID = "pb-profile-menu-style";
const ROOT_ID = "pb-profile-menu-root";
const PANEL_WIDTH = 264;

/**
 * Popup kecil di bawah avatar header: identitas akun, "Profil Saya", dan
 * "Logout". Bentuknya meniru popup notifikasi (kartu putih berpenunjuk,
 * latar redup tipis), tapi isinya menu, jadi memakai role menu.
 *
 * Dulu avatar langsung membuka /profile. Sekarang klik pertama membuka popup
 * ini, dan halaman Profil satu klik lagi.
 *
 * Logout di sini sama dengan tombol Logout di halaman Profil: authService
 * dan tujuan per peran dari logoutRedirectPath(). Popup ini sudah menjadi
 * langkah kedua, jadi tidak ada dialog konfirmasi lagi.
 *
 * @param {HTMLButtonElement} button Tombol avatar di header.
 * @param {{ getUser: () => object|null, getRole: () => string, idPrefix?: string }} options
 */
export function attachProfileMenu(button, { getUser, getRole, idPrefix = "global" }) {
  ensureStyles();

  const panelId = `${idPrefix}_profile_menu`;
  let overlay = null;
  let panel = null;
  let busy = false;
  let cleanups = [];

  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", panelId);

  const onButtonClick = () => {
    if (overlay) {
      close();
      return;
    }
    open();
  };
  button.addEventListener("click", onButtonClick);

  return {
    close,
    dispose() {
      close({ restoreFocus: false });
      button.removeEventListener("click", onButtonClick);
    },
  };

  function open() {
    const root = ensureRoot();
    overlay = document.createElement("div");
    overlay.className = "pb-profile-menu";

    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "pb-profile-menu__backdrop";
    backdrop.tabIndex = -1;
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.addEventListener("click", () => close());

    panel = buildPanel();
    overlay.append(backdrop, panel);
    root.append(overlay);
    position();
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", "Tutup menu profil");

    // Kelas is-open dipasang satu frame kemudian supaya transisinya jalan.
    requestAnimationFrame(() => overlay?.classList.add("is-open"));
    firstItem()?.focus({ preventScroll: true });

    const onKey = (event) => handleKey(event);
    const onReposition = () => position();
    const onRouteChange = () => close({ restoreFocus: false });
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onReposition, { passive: true });
    window.addEventListener("scroll", onReposition, { passive: true, capture: true });
    window.addEventListener("popstate", onRouteChange);
    cleanups = [
      () => document.removeEventListener("keydown", onKey, true),
      () => window.removeEventListener("resize", onReposition),
      () => window.removeEventListener("scroll", onReposition, { capture: true }),
      () => window.removeEventListener("popstate", onRouteChange),
    ];
  }

  function close({ restoreFocus = true } = {}) {
    if (!overlay) {
      return;
    }
    cleanups.forEach((fn) => fn());
    cleanups = [];
    overlay.remove();
    overlay = null;
    panel = null;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Buka menu profil");
    if (restoreFocus && button.isConnected) {
      button.focus({ preventScroll: true });
    }
  }

  function buildPanel() {
    const user = getUser?.() ?? null;
    const node = document.createElement("div");
    node.className = "pb-profile-menu__panel";

    const pointer = document.createElement("span");
    pointer.className = "pb-profile-menu__pointer";
    pointer.setAttribute("aria-hidden", "true");

    const who = document.createElement("div");
    who.className = "pb-profile-menu__who";
    const name = document.createElement("strong");
    name.className = "pb-profile-menu__name";
    name.id = `${panelId}_name`;
    name.textContent = String(user?.name ?? "").trim() || "Akun saya";
    const email = document.createElement("span");
    email.className = "pb-profile-menu__email";
    email.textContent = String(user?.email ?? "").trim();
    const text = document.createElement("div");
    text.className = "pb-profile-menu__who-text";
    text.append(name);
    if (email.textContent) {
      text.append(email);
    }
    who.append(avatar(user), text);

    const menu = document.createElement("div");
    menu.id = panelId;
    menu.className = "pb-profile-menu__items";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-labelledby", name.id);

    const profile = menuItem({
      id: `${idPrefix}_profile_menu_profile`,
      icon: "user",
      label: "Profil Saya",
      onClick: () => {
        close({ restoreFocus: false });
        navigateTo("/profile");
      },
    });

    const separator = document.createElement("div");
    separator.className = "pb-profile-menu__sep";
    separator.setAttribute("role", "separator");

    const logout = menuItem({
      id: `${idPrefix}_profile_menu_logout`,
      icon: "logout",
      label: busy ? "Memproses..." : "Logout",
      danger: true,
      onClick: () => logoutNow(logout),
    });
    logout.disabled = busy;

    menu.append(profile, separator, logout);
    node.append(pointer, who, menu);
    return node;
  }

  async function logoutNow(item) {
    if (busy) {
      return;
    }
    busy = true;
    item.disabled = true;
    item.querySelector(".pb-profile-menu__label").textContent = "Memproses...";
    // Dihitung sebelum logout: setelahnya peran dan showroom akun sudah kosong.
    const path = logoutRedirectPath(getRole?.());

    try {
      await authService.logout();
      busy = false;
      close({ restoreFocus: false });
      showToast("Logout berhasil.", { type: "success" });
      navigateTo(path);
    } catch (error) {
      busy = false;
      if (item.isConnected) {
        item.disabled = false;
        item.querySelector(".pb-profile-menu__label").textContent = "Logout";
      }
      showToast(error?.message || "Logout gagal.", { type: "error" });
    }
  }

  function handleKey(event) {
    if (!panel) {
      return;
    }
    const items = menuItems();
    const index = items.indexOf(document.activeElement);

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Tab") {
      // Menu kecil, bukan dialog: Tab menutupnya dan kembali ke avatar.
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length === 0) {
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = index < 0 ? 0 : (index + step + items.length) % items.length;
      items[next].focus();
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items[event.key === "Home" ? 0 : items.length - 1]?.focus();
    }
  }

  function menuItems() {
    return panel ? [...panel.querySelectorAll('[role="menuitem"]:not(:disabled)')] : [];
  }

  function firstItem() {
    return menuItems()[0] ?? null;
  }

  /** Sama dengan popup notifikasi: rata kanan dengan tombol, tetap di layar. */
  function position() {
    if (!panel || !button.isConnected) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    const margin = 12;
    const width = Math.min(PANEL_WIDTH, viewportWidth - (margin * 2));
    const maxLeft = Math.max(margin, viewportWidth - margin - width);
    const left = clamp(rect.right + 4 - width, margin, maxLeft);
    const top = Math.max(margin, rect.bottom + 10);
    const center = rect.left + (rect.width / 2);
    const pointerRight = clamp((left + width) - center - 6, 14, Math.max(14, width - 26));

    panel.style.setProperty("--pbpm-top", `${Math.round(top)}px`);
    panel.style.setProperty("--pbpm-left", `${Math.round(left)}px`);
    panel.style.setProperty("--pbpm-width", `${Math.round(width)}px`);
    panel.style.setProperty("--pbpm-pointer-right", `${Math.round(pointerRight)}px`);
  }
}

function menuItem({ id, icon, label, danger = false, onClick }) {
  const item = document.createElement("button");
  item.type = "button";
  item.id = id;
  item.className = `pb-profile-menu__item${danger ? " is-danger" : ""}`;
  item.setAttribute("role", "menuitem");

  const iconBox = document.createElement("span");
  iconBox.className = "pb-profile-menu__icon";
  iconBox.append(createIcon(icon, { className: "block leading-none" }));

  const text = document.createElement("span");
  text.className = "pb-profile-menu__label";
  text.textContent = label;

  item.append(iconBox, text);
  item.addEventListener("click", onClick);
  return item;
}

function avatar(user) {
  const box = document.createElement("span");
  box.className = "pb-profile-menu__avatar";
  box.setAttribute("aria-hidden", "true");
  const url = user?.avatar_url ?? user?.photo_url ?? user?.profile_photo_url ?? "";
  const fallback = () => { box.textContent = initials(user); };
  if (url) {
    const image = document.createElement("img");
    image.src = url;
    image.alt = "";
    image.addEventListener("error", fallback, { once: true });
    box.append(image);
  } else {
    fallback();
  }
  return box;
}

function initials(user) {
  const source = String(user?.name ?? user?.email ?? "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || "U";
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function ensureRoot() {
  let root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement("div");
    root.id = ROOT_ID;
    document.body.append(root);
  }
  return root;
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${ROOT_ID} { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
    #${ROOT_ID}:empty { display: none; }
    .pb-profile-menu__backdrop {
      position: fixed; inset: 0; display: block; width: 100vw; height: 100vh; border: 0; padding: 0;
      background: color-mix(in srgb, var(--pb-overlay, #0f172a) 34%, transparent);
      backdrop-filter: blur(1px); cursor: default; pointer-events: auto;
      opacity: 0; transition: opacity 160ms ease;
    }
    .pb-profile-menu__panel {
      position: fixed; top: var(--pbpm-top, 4.5rem); left: var(--pbpm-left, auto); width: var(--pbpm-width, ${PANEL_WIDTH}px);
      pointer-events: auto; border: 1px solid #e5e7eb; border-radius: 16px; background: #fff; color: #111827;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);
      opacity: 0; transform: translateY(-6px); transform-origin: top right;
      transition: opacity 160ms ease, transform 160ms ease;
    }
    .pb-profile-menu.is-open .pb-profile-menu__backdrop { opacity: 1; }
    .pb-profile-menu.is-open .pb-profile-menu__panel { opacity: 1; transform: none; }
    .pb-profile-menu__pointer {
      position: absolute; top: -6px; right: var(--pbpm-pointer-right, 22px); width: 12px; height: 12px;
      border-left: 1px solid #e5e7eb; border-top: 1px solid #e5e7eb; border-top-left-radius: 3px;
      background: #fff; transform: rotate(45deg);
    }
    .pb-profile-menu__who {
      position: relative; display: flex; align-items: center; gap: 0.75rem; min-width: 0;
      padding: 14px 16px 12px; border-bottom: 1px solid #f1f5f9;
    }
    .pb-profile-menu__avatar {
      display: inline-flex; flex-shrink: 0; width: 2.5rem; height: 2.5rem; align-items: center; justify-content: center;
      overflow: hidden; border-radius: 999px; background: var(--pb-surface-muted, #f1f5f9);
      color: var(--pb-brand-secondary, #17698f); font-size: 0.75rem; font-weight: 800;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
    }
    .pb-profile-menu__avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .pb-profile-menu__who-text { display: grid; gap: 2px; min-width: 0; }
    .pb-profile-menu__name {
      overflow: hidden; color: #111827; font-size: 0.875rem; font-weight: 700; line-height: 1.25;
      text-overflow: ellipsis; white-space: nowrap;
    }
    .pb-profile-menu__email {
      overflow: hidden; color: #64748b; font-size: 0.75rem; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap;
    }
    .pb-profile-menu__items { display: grid; gap: 2px; padding: 6px; }
    .pb-profile-menu__item {
      display: flex; width: 100%; min-height: 2.75rem; align-items: center; gap: 0.75rem; padding: 0 0.625rem;
      border: 0; border-radius: 10px; background: transparent; color: #1f2937; cursor: pointer;
      font: inherit; font-size: 0.875rem; font-weight: 600; text-align: left;
      transition: background 140ms ease, color 140ms ease;
    }
    .pb-profile-menu__item:hover { background: #f1f5f9; }
    .pb-profile-menu__item:focus { outline: none; }
    .pb-profile-menu__item:focus-visible { background: #f1f5f9; box-shadow: 0 0 0 2px var(--pb-form-focus, #93c5fd); }
    .pb-profile-menu__item:disabled { cursor: wait; opacity: 0.65; }
    .pb-profile-menu__icon {
      display: inline-flex; flex-shrink: 0; width: 2rem; height: 2rem; align-items: center; justify-content: center;
      border-radius: 9px; background: #f1f5f9; color: var(--pb-brand-secondary, #17698f); font-size: 0.875rem;
    }
    .pb-profile-menu__item:hover .pb-profile-menu__icon { background: #e2e8f0; }
    .pb-profile-menu__item.is-danger { color: #b91c1c; }
    .pb-profile-menu__item.is-danger .pb-profile-menu__icon { background: #fef2f2; color: #dc2626; }
    .pb-profile-menu__item.is-danger:hover, .pb-profile-menu__item.is-danger:focus-visible { background: #fef2f2; }
    .pb-profile-menu__item.is-danger:hover .pb-profile-menu__icon { background: #fee2e2; }
    .pb-profile-menu__sep { height: 1px; margin: 2px 6px; background: #f1f5f9; }
    @media (prefers-reduced-motion: reduce) {
      .pb-profile-menu__backdrop, .pb-profile-menu__panel { transition: none; }
    }
  `;
  document.head.append(style);
}
