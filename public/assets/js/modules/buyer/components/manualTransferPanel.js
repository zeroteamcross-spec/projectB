import { Button } from "../../../ui/primitives/button.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { proofFileError } from "../../../utils/proofFile.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { bankDisplayName } from "../../../utils/bankDisplayName.js";

export function ManualTransferPanel({
  transaction,
  isSubmitting = false,
  error = "",
  onSubmit = null,
  existingForm = null,
  banks = [],
} = {}) {
  const manualTransfer = transaction?.manual_transfer ?? {};
  const bank = manualTransfer.bank ?? {};
  const section = document.createElement("section");
  section.id = "byrpay_manual_transfer_panel";
  section.className = `grid gap-4 ${tw.surface.raisedCard} p-5 sm:p-6`;

  const header = document.createElement("div");
  header.className = "grid gap-2";
  const eyebrow = document.createElement("p");
  eyebrow.className = tw.text.eyebrow;
  eyebrow.textContent = "Transfer Manual";
  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Transfer Booking Fee ke Rekening Showroom";
  header.append(eyebrow, title);
  section.append(header, bankDetailBlock(bank, transaction, Boolean(manualTransfer.proof_path), banks));

  if (manualTransfer.rejected_reason) {
    section.append(rejectionNotice(manualTransfer.rejected_reason));
  }

  if (manualTransfer.proof_path && !manualTransfer.rejected_reason) {
    section.append(waitingConfirmationNotice(manualTransfer));
  } else {
    const form = existingForm?.dataset.transactionId === String(transaction?.id)
      ? existingForm
      : uploadForm({ transactionId: transaction?.id, onSubmit });
    updateUploadForm(form, { isSubmitting, error });
    section.append(form);
  }

  return section;
}

function bankDetailBlock(bank, transaction, hasProof, banks = []) {
  const box = document.createElement("div");
  box.id = "byrpay_manual_transfer_bank_block";
  box.className = "grid gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--pb-brand-primary)_24%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)] px-4 py-3 text-xs";

  const nominal = document.createElement("p");
  nominal.className = "text-[10px] font-bold uppercase tracking-wide text-[var(--pb-brand-secondary)]";
  nominal.textContent = "Nominal transfer";
  const nominalValue = document.createElement("strong");
  nominalValue.className = "block text-xl font-black leading-tight text-[var(--pb-text)]";
  nominalValue.textContent = formatCurrency(Number(transaction?.dp_amount ?? 0));

  const rows = [
    ["Bank", bankDisplayName(bank.bank_type, banks) || "-"],
    ["Nomor rekening", bank.bank_account_number || "-"],
    ["Atas nama", bank.bank_account_name || bank.showroom_name || "-"],
  ];

  box.append(nominal, nominalValue);
  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "flex items-baseline justify-between gap-3 border-t border-[color-mix(in_srgb,var(--pb-brand-primary)_18%,white)] pt-2";
    const labelNode = document.createElement("span");
    labelNode.className = "text-gray-600";
    labelNode.textContent = label;
    const valueNode = document.createElement("span");
    valueNode.className = "break-all text-right font-bold text-gray-950";
    valueNode.textContent = value;
    row.append(labelNode, valueNode);
    box.append(row);
  });

  const hint = document.createElement("p");
  hint.className = "text-[10px] leading-5 text-gray-600";
  hint.textContent = hasProof
    ? "Bukti transfer sudah dikirim. Tunggu showroom memeriksa rekening tujuan."
    : "Transfer sesuai nominal persis, lalu unggah bukti transfernya di bawah ini.";
  box.append(hint);

  return box;
}

function rejectionNotice(reason) {
  const box = document.createElement("div");
  box.id = "byrpay_manual_transfer_rejected_notice";
  box.className = tw.alert.error;
  box.textContent = `Bukti transfer sebelumnya ditolak: ${reason}. Silakan unggah ulang bukti yang benar.`;
  return box;
}

function waitingConfirmationNotice(manualTransfer) {
  const box = document.createElement("div");
  box.id = "byrpay_manual_transfer_waiting_notice";
  box.className = `${tw.surface.inset} grid gap-2 text-xs leading-6 text-gray-600`;

  const title = document.createElement("p");
  title.className = "font-bold text-gray-950";
  title.textContent = "Bukti transfer sudah dikirim, menunggu konfirmasi showroom.";
  box.append(title);

  if (manualTransfer.note) {
    const note = document.createElement("p");
    note.textContent = `Catatan Anda: ${manualTransfer.note}`;
    box.append(note);
  }

  const info = document.createElement("p");
  info.textContent = "Status akan berubah otomatis begitu showroom mengonfirmasi pembayaran.";
  box.append(info);

  return box;
}

function uploadForm({ transactionId, onSubmit }) {
  const form = document.createElement("form");
  form.id = "byrpay_manual_transfer_upload_form";
  form.dataset.transactionId = String(transactionId ?? "");
  form.className = "grid gap-3";

  // Form ini tidak digambar ulang saat berkas dipilih, jadi berkasnya dibaca
  // langsung dari input saat dikirim; berkas yang tidak sesuai ditolak oleh
  // komponen ini dan pesannya tampil di form.
  // Pesan berkas yang ditolak tetap tampil bila pembeli lalu menekan kirim.
  let pickError = "";
  const fileLabel = ProofFilePicker({
    id: "byrpay_manual_transfer_proof_input",
    onFile: (_file, error) => {
      pickError = error;
      updateUploadForm(form, { isSubmitting: false, error });
    },
  });
  const fileInput = fileLabel.querySelector("input[type=file]");

  const noteLabel = document.createElement("label");
  noteLabel.className = "grid gap-1 text-xs font-bold text-gray-800";
  noteLabel.textContent = "Catatan (opsional)";
  const noteInput = document.createElement("textarea");
  noteInput.id = "byrpay_manual_transfer_note_input";
  noteInput.name = "note";
  noteInput.rows = 2;
  noteInput.placeholder = "Contoh: transfer dari BCA a.n. Budi";
  noteInput.className = "rounded-xl border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2 text-xs";
  noteLabel.append(noteInput);

  form.append(fileLabel, noteLabel);

  const submit = Button({
    label: "Unggah Bukti Transfer",
    variant: "primary",
  });
  submit.id = "byrpay_manual_transfer_submit_button";
  submit.type = "submit";
  submit.classList.add("w-full");
  form.append(submit);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const file = fileInput.files?.[0] ?? null;
    const fileError = proofFileError(file);
    if (fileError) {
      updateUploadForm(form, { isSubmitting: false, error: (!file && pickError) || fileError });
      return;
    }
    onSubmit?.(file, noteInput.value.trim());
  });

  return form;
}

function updateUploadForm(form, { isSubmitting, error }) {
  const submit = form.querySelector("#byrpay_manual_transfer_submit_button");
  submit.disabled = isSubmitting;
  submit.textContent = isSubmitting ? "Mengunggah..." : "Unggah Bukti Transfer";
  let message = form.querySelector("#byrpay_manual_transfer_upload_error");
  if (!error) {
    message?.remove();
    return;
  }
  if (!message) {
    message = document.createElement("p");
    message.id = "byrpay_manual_transfer_upload_error";
    message.className = tw.alert.error;
    form.insertBefore(message, submit);
  }
  message.textContent = error;
}
