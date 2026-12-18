import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { tw } from "../../../ui/theme/tailwindClasses.js";

/**
 * Popup "Batalkan transaksi" untuk buyer (Riwayat dan detail transaksi),
 * pengganti window.confirm/window.prompt. Satu popup berisi konfirmasi,
 * alasan pembatalan (boleh kosong), dan -- kalau DP sudah dibayar --
 * rekening untuk refund DP, yang wajib diisi seperti di server
 * (TransactionService::ensureCanCancelStatus(), CancelTransactionRequest).
 *
 * Hasilnya Promise: payload untuk buyerTransactionService.cancel(), atau
 * null kalau buyer memilih Tidak atau menutup popup.
 */

const MODAL_KEY = "buyer-cancel-transaction";

const REFUND_FIELDS = [
  { name: "refund_bank_name", label: "Nama bank", placeholder: "Contoh: BCA", max: 100, required: "Nama bank refund wajib diisi." },
  { name: "refund_account_number", label: "Nomor rekening", placeholder: "Contoh: 1234567890", max: 100, numeric: true, required: "Nomor rekening refund wajib diisi." },
  { name: "refund_account_name", label: "Nama pemilik rekening", placeholder: "Sesuai buku tabungan", max: 225, required: "Nama pemilik rekening refund wajib diisi." },
];

export function isDpPaidTransaction(transaction) {
  return String(transaction?.transaction_status ?? "").toLowerCase() === "dp_paid";
}

/**
 * Isi popup menjadi payload pembatalan, atau { errors } per kolom. Spasi di
 * tepi dibuang; alasan boleh kosong.
 */
export function buyerCancelPayload(values = {}, { isDpPaid = false } = {}) {
  const text = (name) => String(values?.[name] ?? "").trim();
  const payload = { cancel_reason: text("cancel_reason").slice(0, 500) };
  if (!isDpPaid) {
    return { payload };
  }
  const errors = {};
  for (const field of REFUND_FIELDS) {
    const value = text(field.name);
    if (!value) {
      errors[field.name] = field.required;
    }
    payload[field.name] = value.slice(0, field.max);
  }
  return Object.keys(errors).length ? { errors } : { payload };
}

export function buyerCancelDialog(transaction) {
  const isDpPaid = isDpPaidTransaction(transaction);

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
    form.id = "byr_cancel_form";
    form.className = "grid gap-4";
    form.noValidate = true;

    const warning = document.createElement("p");
    warning.id = "byr_cancel_warning";
    warning.className = "flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900";
    warning.append(
      createIcon("triangleWarning", { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }),
      document.createTextNode(isDpPaid
        ? "Refund DP akan dipotong 10%. Isi rekening untuk pengembalian DP di bawah."
        : "Pembatalan tidak bisa diurungkan."),
    );
    form.append(warning);

    const inputs = {};
    const errorNodes = {};
    const field = ({ name, label, placeholder, max, numeric = false, multiline = false }) => {
      const wrap = document.createElement("label");
      wrap.className = tw.form.label;
      wrap.append(document.createTextNode(label));
      const input = document.createElement(multiline ? "textarea" : "input");
      input.id = `byr_cancel_${name}_input`;
      input.name = name;
      input.maxLength = max;
      input.placeholder = placeholder;
      if (multiline) {
        input.rows = 3;
        input.className = `${tw.form.control} !max-h-none min-h-20 resize-y`;
      } else {
        input.type = "text";
        input.className = tw.form.control;
        if (numeric) {
          // Nomor rekening: angka saja, tanpa pemisah ribuan.
          input.inputMode = "numeric";
          input.addEventListener("input", () => {
            const digits = input.value.replace(/\D+/g, "");
            if (digits !== input.value) {
              input.value = digits;
            }
          });
        }
      }
      const error = document.createElement("span");
      error.id = `byr_cancel_${name}_error`;
      error.className = "hidden text-[11px] font-semibold text-[var(--pb-danger)]";
      error.setAttribute("role", "alert");
      input.setAttribute("aria-describedby", error.id);
      input.addEventListener("input", () => showError(name, ""));
      wrap.append(input, error);
      inputs[name] = input;
      errorNodes[name] = error;
      return wrap;
    };
    const showError = (name, message) => {
      const node = errorNodes[name];
      if (!node) {
        return;
      }
      node.textContent = message;
      node.classList.toggle("hidden", !message);
      inputs[name].setAttribute("aria-invalid", message ? "true" : "false");
    };

    form.append(field({ name: "cancel_reason", label: "Alasan pembatalan (opsional)", placeholder: "Contoh: berubah pikiran", max: 500, multiline: true }));

    if (isDpPaid) {
      const refund = document.createElement("fieldset");
      refund.id = "byr_cancel_refund_fieldset";
      refund.className = "grid gap-3";
      const legend = document.createElement("legend");
      legend.className = "mb-2 text-xs font-black text-[var(--pb-text)]";
      legend.textContent = "Rekening refund DP";
      refund.append(legend, ...REFUND_FIELDS.map((item) => field(item)));
      form.append(refund);
    }

    const actions = document.createElement("section");
    actions.id = "byr_cancel_actions";
    actions.className = "grid grid-cols-2 gap-3";
    // Warna eksplisit: label "Ya, batalkan" memuat kata "batalkan", yang
    // tanpa ini dibaca Button sebagai tombol merah.
    const no = Button({ label: "Tidak", variant: "tidak", onClick: () => settle(null) });
    no.id = "byr_cancel_no_button";
    no.classList.add("w-full", "min-h-11", "rounded-full");
    const yes = Button({ label: "Ya, batalkan", variant: "ya" });
    yes.id = "byr_cancel_yes_button";
    yes.type = "submit";
    yes.classList.add("w-full", "min-h-11", "rounded-full");
    actions.append(no, yes);
    form.append(actions);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = Object.fromEntries(Object.entries(inputs).map(([name, input]) => [name, input.value]));
      const result = buyerCancelPayload(values, { isDpPaid });
      Object.keys(inputs).forEach((name) => showError(name, result.errors?.[name] ?? ""));
      if (result.errors) {
        inputs[Object.keys(result.errors)[0]]?.focus();
        return;
      }
      settle(result.payload);
    });

    openModal(form, {
      key: MODAL_KEY,
      title: "Batalkan transaksi ini?",
      description: isDpPaid ? "DP sudah dibayar." : "",
      size: "md",
      footer: null,
      panelId: "byr_cancel_modal",
      headerId: "byr_cancel_modal_header",
      bodyId: "byr_cancel_modal_body",
      closeButtonId: "byr_cancel_modal_close_button",
      panelClassName: "max-w-md",
      onClose: () => settle(null),
    });
  });
}
