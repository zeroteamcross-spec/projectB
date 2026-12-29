import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { formatCount } from "./adminUi.js";

const FIELD_CLASS = "w-full rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";

/**
 * Popup "Tandai dibayar" batch settlement komisi Marketing: ringkasan batch +
 * rekening tujuan, bukti transfer wajib, referensi dan catatan boleh kosong.
 * Sebelumnya tombolnya langsung mencatat komisi dibayar tanpa konfirmasi dan
 * tanpa bukti (temuan simulasi 29 Desember 2026).
 *
 * `settlement` adalah hasil adminSettlementService.normalizedSettlements().
 * `save({ proof, paymentReference, paymentNote })` mengirim ke server dan
 * mengembalikan settlement terbaru.
 */
export function openSettleSettlementModal(settlement, { save, onSaved } = {}) {
  let proof = null;
  let submitting = false;

  const form = document.createElement("form");
  form.id = "adst_settle_form";
  form.className = "grid gap-4";
  form.noValidate = true;

  const summary = factGrid("adst_settle_summary", [
    ["Batch", `#${settlement.id} · ${formatCount(settlement.ledger_count ?? 0)} komisi`],
    ["Nominal transfer", settlement.requestedAmountLabel],
    ["Marketing", [settlement.affiliateLabel, settlement.affiliate?.referral_code].filter(Boolean).join(" · ")],
    ["Rekening tujuan", settlement.bankLabel || "Rekening belum diisi", !settlement.bankLabel],
  ]);
  form.append(summary);

  if (!settlement.bankLabel) {
    form.append(note(
      "adst_settle_bank_warning",
      "is-warning",
      "Marketing ini belum mengisi rekening. Pastikan Anda sudah tahu rekening tujuannya sebelum menandai dibayar.",
    ));
  }

  const error = note("adst_settle_error", "is-danger", "");
  error.hidden = true;
  const showError = (message) => {
    error.textContent = message;
    error.hidden = !message;
  };

  const picker = ProofFilePicker({
    id: "adst_settle_proof_input",
    label: "Bukti transfer (wajib)",
    onFile: (file, message) => {
      proof = file;
      showError(message || "");
    },
  });

  const reference = document.createElement("input");
  reference.id = "adst_settle_reference_input";
  reference.name = "payment_reference";
  reference.type = "text";
  reference.maxLength = 160;
  reference.value = settlement.payment_reference || "";
  reference.placeholder = "Mis. nomor referensi dari bank";
  reference.className = FIELD_CLASS;

  const noteInput = document.createElement("textarea");
  noteInput.id = "adst_settle_note_input";
  noteInput.name = "payment_note";
  noteInput.rows = 2;
  noteInput.maxLength = 1000;
  noteInput.placeholder = "Boleh kosong";
  noteInput.className = `${FIELD_CLASS} min-h-16`;

  const hint = document.createElement("p");
  hint.id = "adst_settle_hint";
  hint.className = "text-xs leading-relaxed text-gray-500";
  hint.textContent = "Setelah disimpan, komisi tercatat sudah dibayar. Marketing mendapat notifikasi dan bisa melihat bukti ini di halaman Settlement-nya.";

  const cancel = Button({ id: "adst_settle_cancel_button", label: "Tidak", variant: "tidak", onClick: () => closeModal() });
  cancel.type = "button";
  const submit = Button({ id: "adst_settle_submit_button", label: "Ya, tandai dibayar", variant: "ya" });
  submit.type = "submit";
  const buttons = document.createElement("div");
  buttons.className = "flex flex-wrap justify-end gap-2";
  buttons.append(cancel, submit);

  form.append(
    picker,
    field("Referensi pembayaran (boleh kosong)", reference),
    field("Catatan (boleh kosong)", noteInput),
    error,
    hint,
    buttons,
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!proof) {
      showError("Unggah bukti transfer dulu.");
      return;
    }
    submitting = true;
    submit.disabled = true;
    cancel.disabled = true;
    submit.textContent = "Menyimpan...";
    showError("");
    try {
      const updated = await save?.({ proof, paymentReference: reference.value.trim(), paymentNote: noteInput.value.trim() });
      closeModal();
      onSaved?.(updated);
    } catch (failure) {
      submitting = false;
      submit.disabled = false;
      cancel.disabled = false;
      submit.textContent = "Ya, tandai dibayar";
      showError(apiErrorMessage(failure, "Batch belum tercatat dibayar. Coba lagi."));
    }
  });

  openModal(form, {
    key: `admin-settlement-settle-${settlement.id}`,
    title: `Tandai batch #${settlement.id} dibayar`,
    description: "Pastikan uangnya sudah masuk ke rekening Marketing sebelum menyimpan.",
    footer: null,
    panelId: "adst_settle_modal",
  });
}

/**
 * Popup konfirmasi "Batalkan batch": komisinya kembali ke daftar siap
 * dicairkan. `cancelBatch()` mengirim ke server.
 */
export function openCancelSettlementModal(settlement, { cancelBatch, onCancelled } = {}) {
  let submitting = false;
  const body = document.createElement("div");
  body.id = "adst_cancel_body";
  body.className = "grid gap-4";

  body.append(
    factGrid("adst_cancel_summary", [
      ["Batch", `#${settlement.id} · ${formatCount(settlement.ledger_count ?? 0)} komisi`],
      ["Nominal", settlement.requestedAmountLabel],
      ["Marketing", [settlement.affiliateLabel, settlement.affiliate?.referral_code].filter(Boolean).join(" · ")],
    ]),
    note("adst_cancel_info", "is-warning", "Komisi di batch ini tidak jadi dicairkan dan kembali ke daftar siap dicairkan. Anda bisa membuat batch baru nanti."),
  );

  const error = note("adst_cancel_error", "is-danger", "");
  error.hidden = true;

  const no = Button({ id: "adst_cancel_no_button", label: "Tidak", variant: "tidak", onClick: () => closeModal() });
  const yes = Button({ id: "adst_cancel_yes_button", label: "Ya, batalkan batch", variant: "ya" });
  const buttons = document.createElement("div");
  buttons.className = "flex flex-wrap justify-end gap-2";
  buttons.append(no, yes);
  body.append(error, buttons);

  yes.addEventListener("click", async () => {
    if (submitting) return;
    submitting = true;
    yes.disabled = true;
    no.disabled = true;
    yes.textContent = "Membatalkan...";
    error.hidden = true;
    try {
      const updated = await cancelBatch?.();
      closeModal();
      onCancelled?.(updated);
    } catch (failure) {
      submitting = false;
      yes.disabled = false;
      no.disabled = false;
      yes.textContent = "Ya, batalkan batch";
      error.textContent = apiErrorMessage(failure, "Batch belum dibatalkan. Coba lagi.");
      error.hidden = false;
    }
  });

  openModal(body, {
    key: `admin-settlement-cancel-${settlement.id}`,
    title: `Batalkan batch #${settlement.id}?`,
    description: "",
    footer: null,
    panelId: "adst_cancel_modal",
  });
}

function factGrid(id, rows) {
  const grid = document.createElement("dl");
  grid.id = id;
  grid.className = "grid gap-2 sm:grid-cols-2";
  rows.forEach(([label, value, danger = false], index) => {
    const item = document.createElement("div");
    item.id = `${id}_${index}`;
    item.className = "grid min-w-0 gap-0.5 rounded-2xl border border-[var(--pb-card-border)] bg-white px-3 py-2.5";
    const term = document.createElement("dt");
    term.className = "text-xs text-gray-500";
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.className = "text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]";
    detail.textContent = value || "-";
    if (danger) {
      detail.style.color = "var(--pb-danger, #b91c1c)";
    }
    item.append(term, detail);
    grid.append(item);
  });
  return grid;
}

function field(labelText, control) {
  const label = document.createElement("label");
  label.className = "grid gap-1 text-xs font-semibold text-gray-700";
  label.htmlFor = control.id;
  label.append(document.createTextNode(labelText), control);
  return label;
}

function note(id, tone, text) {
  const box = document.createElement("p");
  box.id = id;
  box.className = `adu-msg ${tone}`;
  box.textContent = text;
  return box;
}
