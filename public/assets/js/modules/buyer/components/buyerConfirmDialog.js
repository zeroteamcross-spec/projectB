import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { createIcon } from "../../../theme/iconRegistry.js";

/**
 * Popup Ya/Tidak pembeli (pola yang sama dengan buyerCancelDialog): kotak
 * kuning berisi akibatnya, lalu "Tidak" (merah) dan "Ya" (hijau). Hasilnya
 * Promise true, atau false bila pembeli memilih Tidak atau menutup popup.
 */
export function buyerConfirmDialog({
  key = "buyer-confirm-dialog",
  title = "Lanjutkan?",
  message = "",
  confirmLabel = "Ya",
} = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value) => {
      if (settled) {
        return;
      }
      settled = true;
      closeModal({ notify: false });
      resolve(value);
    };

    const body = document.createElement("section");
    body.id = "byr_confirm_body";
    body.className = "grid gap-4";

    if (message) {
      const warning = document.createElement("p");
      warning.id = "byr_confirm_message";
      warning.className = "flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900";
      warning.append(createIcon("triangleWarning", { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), document.createTextNode(message));
      body.append(warning);
    }

    const actions = document.createElement("section");
    actions.id = "byr_confirm_actions";
    actions.className = "grid grid-cols-2 gap-3";
    const no = Button({ label: "Tidak", variant: "tidak", onClick: () => settle(false) });
    no.id = "byr_confirm_no_button";
    no.classList.add("w-full", "min-h-11", "rounded-full");
    const yes = Button({ label: confirmLabel, variant: "ya", onClick: () => settle(true) });
    yes.id = "byr_confirm_yes_button";
    yes.classList.add("w-full", "min-h-11", "rounded-full");
    actions.append(no, yes);
    body.append(actions);

    openModal(body, {
      key,
      title,
      size: "md",
      footer: null,
      panelId: "byr_confirm_modal",
      headerId: "byr_confirm_modal_header",
      bodyId: "byr_confirm_modal_body",
      closeButtonId: "byr_confirm_modal_close_button",
      panelClassName: "max-w-md",
      onClose: () => settle(false),
    });
  });
}
