import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { tw } from "../../../ui/theme/tailwindClasses.js";

/**
 * Popup aksi transaksi seller (Batalkan, Retur, Konfirmasi dan Tolak
 * transfer manual), pengganti window.confirm/window.prompt di
 * /seller/transactions dan /seller/transactions/{id}.
 *
 * Semua popup memakai satu key. Di halaman daftar, tombol aksinya ada di
 * dalam modal "Detail transaksi"; selama popup ini terbuka halaman itu tidak
 * membuka ulang modal detail (lihat isSellerTransactionDialogOpen), lalu
 * membukanya lagi setelah popup ditutup.
 */

export const SELLER_TRANSACTION_DIALOG_KEY = "seller-transaction-action";

// Sama dengan server: CancelTransactionRequest (alasan opsional),
// ReturnTransactionRequest dan RejectManualTransferRequest (wajib, 5-500).
const REASON_MAX = 500;

export function isSellerTransactionDialogOpen() {
  return appStore.get("ui.modal", null)?.key === SELLER_TRANSACTION_DIALOG_KEY;
}

/** Isi kolom alasan: { value } atau { error }. Spasi di tepi dibuang. */
export function sellerActionReason(value, { minLength = 0, label = "Alasan" } = {}) {
  const text = String(value ?? "").trim();
  if (minLength > 0 && text.length < minLength) {
    return { error: text ? `${label} minimal ${minLength} karakter.` : `${label} wajib diisi.` };
  }
  return { value: text.slice(0, REASON_MAX) };
}

/** Batalkan: alasan boleh kosong. Hasil: alasan (string) atau null. */
export function sellerCancelDialog() {
  return actionDialog({
    title: "Batalkan transaksi ini?",
    warning: "Listing mobil akan kembali published.",
    reason: { label: "Alasan pembatalan", optional: true, placeholder: "Contoh: buyer tidak jadi membeli" },
    confirmLabel: "Ya, batalkan",
  });
}

/** Retur: alasan wajib, minimal 5 karakter. Hasil: alasan atau null. */
export function sellerReturnDialog() {
  return actionDialog({
    title: "Retur transaksi ini?",
    warning: "Mobil kembali dijual dan komisi marketing dibatalkan.",
    reason: { label: "Alasan retur", minLength: 5, placeholder: "Minimal 5 karakter" },
    confirmLabel: "Ya, retur",
  });
}

/** Tolak bukti transfer manual: alasan wajib, minimal 5 karakter. */
export function sellerRejectTransferDialog({ title = "Tolak bukti transfer?" } = {}) {
  return actionDialog({
    title,
    reason: { label: "Alasan penolakan", minLength: 5, placeholder: "Minimal 5 karakter" },
    confirmLabel: "Ya, tolak",
  });
}

/** Konfirmasi transfer manual. Hasil: true atau null. */
export function sellerConfirmTransferDialog({
  title = "Konfirmasi transfer manual?",
  note = "Pastikan transfer ini sudah dicek di mutasi rekening showroom.",
} = {}) {
  return actionDialog({
    title,
    note,
    confirmLabel: "Ya, konfirmasi",
  });
}

function actionDialog({ title, warning = "", note = "", reason = null, confirmLabel }) {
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

    const form = document.createElement("form");
    form.id = "slrtx_action_form";
    form.className = "grid gap-4";
    form.noValidate = true;

    if (warning) {
      const box = document.createElement("p");
      box.id = "slrtx_action_warning";
      box.className = "flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900";
      box.append(createIcon("triangleWarning", { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), document.createTextNode(warning));
      form.append(box);
    }
    if (note) {
      const text = document.createElement("p");
      text.id = "slrtx_action_note";
      text.className = "text-xs font-semibold leading-5 text-[var(--pb-text)]";
      text.textContent = note;
      form.append(text);
    }

    let input = null;
    let error = null;
    if (reason) {
      const wrap = document.createElement("label");
      wrap.className = tw.form.label;
      wrap.append(document.createTextNode(reason.optional ? `${reason.label} (opsional)` : reason.label));
      input = document.createElement("textarea");
      input.id = "slrtx_action_reason_input";
      input.name = "reason";
      input.rows = 3;
      input.maxLength = REASON_MAX;
      input.placeholder = reason.placeholder ?? "";
      input.className = `${tw.form.control} !max-h-none min-h-20 resize-y`;
      error = document.createElement("span");
      error.id = "slrtx_action_reason_error";
      error.className = "hidden text-[11px] font-semibold text-[var(--pb-danger)]";
      error.setAttribute("role", "alert");
      input.setAttribute("aria-describedby", error.id);
      input.addEventListener("input", () => showError(""));
      wrap.append(input, error);
      form.append(wrap);
    }
    const showError = (message) => {
      if (!error) {
        return;
      }
      error.textContent = message;
      error.classList.toggle("hidden", !message);
      input.setAttribute("aria-invalid", message ? "true" : "false");
    };

    const actions = document.createElement("section");
    actions.id = "slrtx_action_buttons";
    actions.className = "grid grid-cols-2 gap-3";
    // Warna eksplisit: label seperti "Ya, batalkan" / "Ya, tolak" memuat kata
    // yang tanpa ini dibaca Button sebagai tombol merah.
    const no = Button({ label: "Tidak", variant: "tidak", onClick: () => settle(null) });
    no.id = "slrtx_action_no_button";
    no.classList.add("w-full", "min-h-11", "rounded-full");
    const yes = Button({ label: confirmLabel, variant: "ya" });
    yes.id = "slrtx_action_yes_button";
    yes.type = "submit";
    yes.classList.add("w-full", "min-h-11", "rounded-full");
    actions.append(no, yes);
    form.append(actions);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!reason) {
        settle(true);
        return;
      }
      const result = sellerActionReason(input.value, { minLength: reason.minLength ?? 0, label: reason.label });
      showError(result.error ?? "");
      if (result.error) {
        input.focus();
        return;
      }
      settle(result.value);
    });

    openModal(form, {
      key: SELLER_TRANSACTION_DIALOG_KEY,
      title,
      description: "",
      size: "md",
      footer: null,
      panelId: "slrtx_action_modal",
      headerId: "slrtx_action_modal_header",
      bodyId: "slrtx_action_modal_body",
      closeButtonId: "slrtx_action_modal_close_button",
      panelClassName: "max-w-md",
      onClose: () => settle(null),
    });
  });
}
