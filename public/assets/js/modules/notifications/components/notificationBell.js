import { appStore } from "../../../state/store.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { notificationService } from "../services/notificationService.js";
import { NotificationPopover } from "./notificationPopover.js";
import { navigateToLink } from "../utils/navigateToLink.js";

const STYLE_ID = "pb-notification-components-style";
const OVERLAY_ROOT_ID = "notification_overlay_root";

export function NotificationBell({
  idPrefix = "ntf",
  onNavigate = null,
  compact = false,
  subscribe = true,
  withBackdrop = false,
} = {}) {
  ensureNotificationStyles();

  const host = document.createElement("section");
  host.className = "pb-notification-bell";
  host.id = `${idPrefix}_notification_host`;

  let open = false;
  let disposed = false;
  let unsubscribeState = null;
  let removeOutsideClick = null;
  let removeViewportSync = null;
  let backdropNode = null;
  let portalPopoverNode = null;

  const close = () => {
    if (!open) {
      return;
    }
    open = false;
    detachOutsideClick();
    removeOverlayNodes();
    render();
  };

  const handleRouteChange = () => close();

  const render = () => {
    if (disposed) {
      return;
    }
    detachOutsideClick();
    removeOverlayNodes();

    const auth = appStore.get("auth", {});
    if (!auth?.isAuthenticated) {
      host.hidden = true;
      host.classList.remove("is-open");
      host.replaceChildren();
      open = false;
      return;
    }

    host.hidden = false;
    host.classList.toggle("is-open", open);
    const snapshotState = notificationService.snapshot();
    const workingState = notificationService.working();
    const snapshot = {
      ...snapshotState,
      isMarkingAllRead: workingState.isMarkingAllRead,
    };
    const unreadCount = Number(snapshot.unreadCount ?? 0);
    const popoverId = `${idPrefix}_ntf_popover`;
    const backdropId = `${idPrefix}_ntf_backdrop`;

    const button = document.createElement("button");
    button.id = `${idPrefix}_ntf_bell_button`;
    button.type = "button";
    button.className = compact
      ? "pb-notification-bell__button pb-notification-bell__button--compact"
      : "pb-notification-bell__button";
    button.setAttribute("aria-label", open ? "Tutup notifikasi" : "Buka notifikasi");
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-controls", popoverId);
    button.addEventListener("click", () => {
      open = !open;
      render();
    });
    button.append(createIcon("bell", { className: "pb-notification-bell__icon" }));

    if (unreadCount > 0) {
      const badge = document.createElement("span");
      badge.id = `${idPrefix}_ntf_bell_badge`;
      badge.className = unreadCount > 9
        ? "pb-notification-bell__badge pb-notification-bell__badge--count"
        : "pb-notification-bell__badge";
      badge.textContent = unreadCount > 99 ? "99+" : unreadCount > 9 ? String(unreadCount) : "";
      // Angka lengkap untuk tampilan yang menampilkan hitungan di badge kecil
      // juga (header Home buyer mobile).
      badge.dataset.count = unreadCount > 99 ? "99+" : String(unreadCount);
      badge.setAttribute("aria-label", `${unreadCount} notifikasi belum dibaca`);
      button.append(badge);
    }

    const popover = open
      ? NotificationPopover({
        id: popoverId,
        open,
        snapshot,
        onClose: close,
        onNavigate: (link) => navigateToLink(link, onNavigate),
      })
      : null;

    if (withBackdrop && popover) {
      popover.classList.add("pb-notification-popover--portal");
      host.replaceChildren(button);
      syncOverlay(backdropId, popover, button);
      attachOutsideClick({ button, popover });
    } else if (popover) {
      host.replaceChildren(button, popover);
      attachOutsideClick({ button, popover });
    } else {
      host.replaceChildren(button);
    }
  };

  if (subscribe) {
    unsubscribeState = notificationService.subscribe(render);
  }
  render();

  window.addEventListener("popstate", handleRouteChange);
  host.dispose = () => {
    disposed = true;
    detachOutsideClick();
    removeOverlayNodes();
    unsubscribeState?.();
    window.removeEventListener("popstate", handleRouteChange);
  };

  return host;

  function attachOutsideClick({ button, popover }) {
    if (!open) {
      return;
    }

    const onPointerDown = (event) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (popover.contains(target) || button.contains(target)) {
        return;
      }
      close();
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    removeOutsideClick = () => document.removeEventListener("pointerdown", onPointerDown, true);
  }

  function detachOutsideClick() {
    removeOutsideClick?.();
    removeOutsideClick = null;
  }

  function syncOverlay(backdropId, popover, button) {
    if (!open || !withBackdrop || typeof document === "undefined") {
      removeOverlayNodes();
      return;
    }

    const root = ensureNotificationOverlayRoot();
    const backdrop = document.createElement("button");
    backdrop.id = backdropId;
    backdrop.type = "button";
    backdrop.className = "pb-notification-popover__backdrop is-open";
    backdrop.hidden = false;
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.tabIndex = -1;
    backdrop.addEventListener("click", close);
    root.append(backdrop, popover);
    backdropNode = backdrop;
    portalPopoverNode = popover;
    syncPortalPopoverPosition(button, popover);
    const syncPosition = () => syncPortalPopoverPosition(button, popover);
    window.addEventListener("resize", syncPosition, { passive: true });
    window.addEventListener("scroll", syncPosition, { passive: true, capture: true });
    removeViewportSync = () => {
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, { capture: true });
    };
  }

  function removeOverlayNodes() {
    removeViewportSync?.();
    removeViewportSync = null;
    backdropNode?.remove();
    backdropNode = null;
    portalPopoverNode?.remove();
    portalPopoverNode = null;
  }
}

function ensureNotificationOverlayRoot() {
  let root = document.getElementById(OVERLAY_ROOT_ID);
  if (root) {
    return root;
  }

  root = document.createElement("div");
  root.id = OVERLAY_ROOT_ID;
  root.className = "pb-notification-overlay-root";
  document.body.append(root);
  return root;
}

function syncPortalPopoverPosition(button, popover) {
  if (!button?.isConnected || !popover?.isConnected) {
    return;
  }

  const rect = button.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  // Kartu ringkas yang menempel ke lonceng, tidak membentang selebar layar.
  const margin = 12;
  const width = Math.min(340, viewportWidth - (margin * 2));
  const buttonCenter = rect.left + (rect.width / 2);
  const top = Math.max(margin, rect.bottom + 10);
  const maxLeft = Math.max(margin, viewportWidth - margin - width);
  const preferredLeft = rect.right + 4 - width;
  // Kalau tidak muat sejajar lonceng (layar HP), rapatkan ke sisi kanan
  // supaya kartu tetap di bawah lonceng dengan jarak tepi yang sama.
  const left = preferredLeft < margin ? maxLeft : clamp(preferredLeft, margin, maxLeft);
  const pointerRight = clamp((left + width) - buttonCenter - 6, 14, Math.max(14, width - 26));
  const maxHeight = Math.max(220, viewportHeight - top - margin);

  popover.style.setProperty("--pb-notification-popover-top", `${Math.round(top)}px`);
  popover.style.setProperty("--pb-notification-popover-left", `${Math.round(left)}px`);
  popover.style.setProperty("--pb-notification-popover-width", `${Math.round(width)}px`);
  popover.style.setProperty("--pb-notification-popover-max-height", `${Math.round(maxHeight)}px`);
  popover.style.setProperty("--pb-notification-popover-pointer-right", `${Math.round(pointerRight)}px`);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function ensureNotificationStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pb-notification-overlay-root {
      position: fixed;
      inset: 0;
      z-index: 79;
      pointer-events: none;
    }

    .pb-notification-bell {
      position: relative;
      z-index: 65;
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
    }

    .pb-notification-bell.is-open {
      z-index: 78;
    }

    .pb-notification-bell__button {
      position: relative;
      z-index: 79;
      display: inline-flex;
      width: 46px;
      height: 46px;
      min-width: 46px;
      min-height: 46px;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--pb-border);
      border-radius: 999px;
      background: var(--pb-surface-card);
      color: var(--pb-brand-secondary);
      box-shadow: var(--pb-shadow-soft);
      cursor: pointer;
      transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
    }

    .pb-notification-bell__button:hover {
      border-color: color-mix(in srgb, var(--pb-brand-primary) 34%, var(--pb-border));
      background: var(--pb-surface-muted);
      color: var(--pb-brand-secondary);
    }

    .pb-notification-bell__button:focus {
      outline: none;
      box-shadow: 0 0 0 3px var(--pb-form-focus), var(--pb-shadow-soft);
    }

    .pb-notification-bell__button--compact {
      width: 48px;
      height: 48px;
      min-width: 48px;
      min-height: 48px;
    }

    .pb-notification-bell__icon {
      display: inline-flex;
      width: 1.1rem;
      height: 1.1rem;
      align-items: center;
      justify-content: center;
      color: currentColor;
      font-size: 1.08rem;
      line-height: 1;
    }

    .pb-notification-bell__badge {
      position: absolute;
      top: 8px;
      right: 8px;
      display: inline-flex;
      width: 11px;
      height: 11px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: var(--pb-danger);
      color: white;
      box-shadow: 0 0 0 2px var(--pb-surface-card);
      font-size: 10px;
      font-weight: 900;
      line-height: 1;
    }

    .pb-notification-bell__badge--count {
      top: 5px;
      right: 3px;
      width: auto;
      min-width: 20px;
      height: 18px;
      padding: 0 5px;
    }

    .pb-notification-popover__backdrop {
      position: fixed;
      inset: 0;
      z-index: 0;
      display: block;
      width: 100vw;
      height: 100vh;
      border: 0;
      background: color-mix(in srgb, var(--pb-overlay) 34%, transparent);
      backdrop-filter: blur(1px);
      cursor: default;
      opacity: 0;
      pointer-events: none;
      transition: opacity 160ms ease;
    }

    .pb-notification-popover__backdrop[hidden] {
      display: none;
    }

    .pb-notification-popover__backdrop.is-open {
      opacity: 1;
      pointer-events: auto;
    }

    .pb-notification-popover {
      position: absolute;
      top: calc(100% + 0.75rem);
      right: 0;
      z-index: 1;
      width: min(calc(100vw - 1.5rem), 340px);
      max-height: min(520px, calc(100vh - 6rem));
      display: flex;
      flex-direction: column;
      overflow: visible;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);
      color: #111827;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-6px);
      transform-origin: top right;
      transition: opacity 160ms ease, transform 160ms ease;
    }

    .pb-notification-popover--portal {
      position: fixed;
      top: var(--pb-notification-popover-top, 5rem);
      right: auto;
      left: var(--pb-notification-popover-left, 1rem);
      z-index: 1;
      width: var(--pb-notification-popover-width, min(calc(100vw - 1.5rem), 340px));
      max-height: var(--pb-notification-popover-max-height, min(520px, calc(100vh - 6rem)));
      pointer-events: auto;
    }

    .pb-notification-popover.is-open {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0);
    }

    .pb-notification-popover[hidden] {
      display: none;
    }

    .pb-notification-popover__pointer {
      position: absolute;
      top: -6px;
      right: 22px;
      width: 12px;
      height: 12px;
      border-left: 1px solid #e5e7eb;
      border-top: 1px solid #e5e7eb;
      border-top-left-radius: 3px;
      background: #ffffff;
      transform: rotate(45deg);
    }

    .pb-notification-popover--portal .pb-notification-popover__pointer {
      right: var(--pb-notification-popover-pointer-right, 22px);
    }

    .pb-notification-popover__header {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 12px 14px 10px 16px;
      border-bottom: 1px solid #f1f5f9;
      border-radius: 16px 16px 0 0;
      background: #ffffff;
    }

    .pb-notification-popover__title {
      margin: 0;
      color: #111827;
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.2;
    }

    .pb-notification-popover__mark {
      min-height: 1.75rem;
      padding: 0 0.5rem;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--pb-brand-primary, #1f5b60);
      cursor: pointer;
      font: inherit;
      font-size: 0.7rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .pb-notification-popover__mark:hover {
      background: color-mix(in srgb, var(--pb-brand-primary, #1f5b60) 10%, transparent);
    }

    .pb-notification-popover__mark:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .pb-notification-popover__list {
      display: grid;
      min-width: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4px 0;
    }

    .pb-notification-item {
      min-width: 0;
      background: #ffffff;
    }

    .pb-notification-item + .pb-notification-item {
      border-top: 1px solid #f3f4f6;
    }

    .pb-notification-item__button {
      display: grid;
      width: 100%;
      grid-template-columns: 6px 34px minmax(0, 1fr) auto;
      align-items: start;
      gap: 10px;
      border: 0;
      background: transparent;
      cursor: pointer;
      padding: 10px 14px 10px 10px;
      text-align: left;
    }

    .pb-notification-item__button:hover {
      background: #f8fafc;
    }

    .pb-notification-item__button:focus {
      outline: none;
      box-shadow: inset 0 0 0 2px var(--pb-form-focus);
    }

    .pb-notification-item__dot {
      align-self: center;
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--pb-danger);
    }

    .pb-notification-item__dot--hidden {
      opacity: 0;
    }

    .pb-notification-icon {
      display: inline-flex;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      overflow: hidden;
    }

    .pb-notification-icon--red {
      background: #fbeaea;
      color: #c53030;
    }

    .pb-notification-icon--blue {
      background: #e6f1f7;
      color: #1e81b0;
    }

    .pb-notification-icon--green {
      background: #e6f2ea;
      color: #15803d;
    }

    /* Palet baru tidak punya ungu. Nada keempat ini dipetakan ke peach, warna
       kedua, supaya masih terbaca beda dari merah/biru/hijau di sebelahnya. */
    .pb-notification-icon--purple {
      background: #f8eddf;
      color: #b45309;
    }

    .pb-notification-icon__svg {
      display: block;
      width: 0.95rem;
      height: 0.95rem;
      font-size: 0.95rem;
      line-height: 1;
    }

    .pb-notification-item__content {
      display: grid;
      min-width: 0;
      gap: 2px;
    }

    .pb-notification-item__content h3 {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      color: #111827;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.3;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    .pb-notification-item__content p {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      overflow-wrap: anywhere;
      color: #6b7280;
      font-size: 0.72rem;
      font-weight: 400;
      line-height: 1.4;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    .pb-notification-item__time {
      padding-top: 1px;
      color: #9ca3af;
      font-size: 0.66rem;
      font-weight: 500;
      line-height: 1.3;
      white-space: nowrap;
    }

    .pb-notification-popover__state {
      display: grid;
      min-height: 132px;
      place-items: center;
      align-content: center;
      gap: 6px;
      padding: 22px 20px;
      text-align: center;
    }

    .pb-notification-popover__state-icon {
      display: inline-flex;
      width: 38px;
      height: 38px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: #eef2f6;
      color: #64748b;
    }

    .pb-notification-popover__state h3,
    .pb-notification-popover__state p {
      margin: 0;
    }

    .pb-notification-popover__state h3 {
      color: #111827;
      font-size: 0.85rem;
      font-weight: 700;
    }

    .pb-notification-popover__state p {
      color: #6b7280;
      font-size: 0.74rem;
      font-weight: 400;
    }

    .pb-notification-popover__footer {
      display: flex;
      min-height: 40px;
      width: 100%;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      border: 0;
      border-top: 1px solid #f1f5f9;
      border-radius: 0 0 16px 16px;
      background: #ffffff;
      color: var(--pb-brand-primary, #1f5b60);
      cursor: pointer;
      padding: 10px 16px;
      text-align: center;
    }

    .pb-notification-popover__footer:hover {
      background: #f8fafc;
    }

    .pb-notification-popover__footer-label {
      display: inline-flex;
      min-width: 0;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 600;
      line-height: 1.2;
    }

    .pb-notification-popover__footer-icon {
      display: none;
    }

    .pb-notification-popover__chevron {
      display: inline-flex;
      width: 0.8rem;
      height: 0.8rem;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      color: currentColor;
      font-size: 0.7rem;
      line-height: 1;
    }

    @media (max-width: 520px) {
      .pb-notification-popover {
        position: fixed;
        top: max(4.4rem, calc(env(safe-area-inset-top) + 4rem));
        left: auto;
        right: 12px;
        width: min(calc(100vw - 24px), 340px);
        max-height: calc(100vh - 6.5rem - env(safe-area-inset-bottom));
      }

      .pb-notification-popover--portal {
        top: var(--pb-notification-popover-top, max(4.4rem, calc(env(safe-area-inset-top) + 4rem)));
        left: var(--pb-notification-popover-left, 12px);
        right: auto;
        width: var(--pb-notification-popover-width, min(calc(100vw - 24px), 340px));
        max-height: var(--pb-notification-popover-max-height, calc(100vh - 6.5rem - env(safe-area-inset-bottom)));
      }
    }
  `;
  document.head.append(style);
}
