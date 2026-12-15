import { Button } from "../primitives/button.js";
import { closeModal, openModal } from "../primitives/modal.js";

const STYLE_ID = "pbpay_ok_style";
const MODAL_KEY = "subscription-payment-success";

/**
 * Popup "Pembayaran berhasil" dengan animasi centang. Ditampilkan sekali
 * saat pemeriksaan otomatis menemukan Virtual Account yang ditunggu sudah
 * lunas (lihat SubscriptionMidtransPanel onPaymentSuccess).
 *
 * @param {{ title?: string, message?: string, details?: Array<[string, string]>, confirmLabel?: string }} options
 */
export function showPaymentSuccessDialog({
  title = "Pembayaran berhasil",
  message = "",
  details = [],
  confirmLabel = "Selesai",
} = {}) {
  ensureStyle();

  return new Promise((resolve) => {
    let settled = false;
    const settle = () => {
      if (settled) {
        return;
      }
      settled = true;
      closeModal({ notify: false });
      resolve();
    };

    const content = document.createElement("section");
    content.id = "pbpay_ok_dialog";
    content.className = "pbpay-ok";

    const mark = document.createElement("div");
    mark.className = "pbpay-ok-mark";
    mark.innerHTML = '<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">'
      + '<circle cx="28" cy="28" r="26"></circle><path d="M16 29 l8 8 l16 -17"></path></svg>';

    const heading = document.createElement("h2");
    heading.id = "pbpay_ok_title";
    heading.className = "pbpay-ok-title";
    heading.textContent = title;
    content.append(mark, heading);

    if (message) {
      const text = document.createElement("p");
      text.className = "pbpay-ok-text";
      text.textContent = message;
      content.append(text);
    }

    const rows = details.filter(([label, value]) => label && value);
    if (rows.length) {
      const list = document.createElement("dl");
      list.className = "pbpay-ok-details";
      rows.forEach(([label, value]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = value;
        row.append(term, description);
        list.append(row);
      });
      content.append(list);
    }

    const done = Button({ label: confirmLabel, variant: "primary", onClick: settle });
    done.id = "pbpay_ok_done_button";
    done.classList.add("w-full");
    content.append(done);

    openModal(content, {
      key: MODAL_KEY,
      title: "",
      description: "",
      size: "md",
      footer: null,
      panelId: "pbpay_ok_panel",
      bodyId: "pbpay_ok_body",
      panelClassName: "max-w-sm",
      onClose: () => settle(),
    });

    window.requestAnimationFrame(() => done.focus?.());
  });
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbpay-ok { display: grid; justify-items: center; gap: 0.75rem; padding: 0.75rem 0.25rem 0.25rem; text-align: center; }
    .pbpay-ok-mark { width: 5.5rem; height: 5.5rem; }
    .pbpay-ok-mark svg { display: block; width: 100%; height: 100%; overflow: visible; animation: pbpay-pop 0.35s ease-out 0.9s both; }
    .pbpay-ok-mark circle {
      fill: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff);
      stroke: var(--pb-success, #15803d); stroke-width: 3;
      stroke-dasharray: 166; stroke-dashoffset: 166;
      animation: pbpay-draw 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }
    .pbpay-ok-mark path {
      fill: none; stroke: var(--pb-success, #15803d); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round;
      stroke-dasharray: 48; stroke-dashoffset: 48;
      animation: pbpay-draw 0.4s cubic-bezier(0.65, 0, 0.45, 1) 0.55s forwards;
    }
    @keyframes pbpay-draw { to { stroke-dashoffset: 0; } }
    @keyframes pbpay-pop { 0% { transform: scale(1); } 50% { transform: scale(1.08); } 100% { transform: scale(1); } }
    .pbpay-ok-title { font-size: 1.25rem; line-height: 1.3; font-weight: 900; color: var(--pb-text-strong, #1c1917); }
    .pbpay-ok-text { max-width: 22rem; font-size: 0.8125rem; line-height: 1.6; color: var(--pb-text-muted, #57534e); }
    .pbpay-ok-details {
      display: grid; gap: 0.375rem; width: 100%; margin: 0.25rem 0 0; padding: 0.75rem 0.875rem;
      border-radius: 1rem; background: var(--pb-surface-muted, #faf4ed); text-align: left;
    }
    .pbpay-ok-details div { display: flex; justify-content: space-between; gap: 0.75rem; font-size: 0.75rem; line-height: 1.5; }
    .pbpay-ok-details dt { color: var(--pb-text-muted, #6f665e); font-weight: 600; }
    .pbpay-ok-details dd { margin: 0; color: var(--pb-text-strong, #1c1917); font-weight: 800; text-align: right; overflow-wrap: anywhere; }
    @media (prefers-reduced-motion: reduce) {
      .pbpay-ok-mark svg, .pbpay-ok-mark circle, .pbpay-ok-mark path { animation: none; stroke-dashoffset: 0; }
    }
  `;
  document.head.append(style);
}
