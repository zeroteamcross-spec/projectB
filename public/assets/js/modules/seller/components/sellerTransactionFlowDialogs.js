import { Button } from "../../../ui/primitives/button.js";
import { apiErrorMessage } from "../../../core/apiClient.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { enableThousandsSeparator, formatThousands, rawNumericValue } from "../../../ui/primitives/numericInput.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { tw } from "../../../ui/theme/tailwindClasses.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { SELLER_TRANSACTION_DIALOG_KEY } from "./sellerTransactionDialogs.js";
import { hasActiveCompletionVa, hasPendingCompletionTransfer } from "../../transactions/completionPaymentView.js";

/**
 * Popup alur pelunasan di /seller/transactions dan /seller/transactions/{id}:
 * "Catat Pelunasan" (dp_paid -> paid) dan "Unit Sudah Diserahkan"
 * (paid -> completed). Popup tetap terbuka saat server menolak isian, supaya
 * showroom bisa membetulkannya; hasil: transaksi terbaru, atau null.
 */

// Sama dengan server: catatan maksimal 500 karakter, foto maksimal 10 MB.
const NOTE_MAX = 500;
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Tanggal lokal hari ini, YYYY-MM-DD. */
export function todayDateValue(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Isian Catat Pelunasan: { value } atau { error, field }. Nominal angka
 * bulat > 0, tanggal tidak setelah hari ini dan tidak sebelum minDate.
 */
export function readCompletionInput({ method, amount, paidAt, note }, { today = todayDateValue(), minDate = "" } = {}) {
  if (!["cash", "credit"].includes(method)) {
    return { field: "method", error: "Pilih cara pelunasan." };
  }
  const raw = rawNumericValue(amount);
  if (!raw || Number(raw) <= 0) {
    return { field: "amount", error: "Nominal pelunasan wajib diisi." };
  }
  const dateError = dateInputError(paidAt, { today, minDate, label: "pelunasan", previousLabel: "Booking Fee dibayar" });
  if (dateError) {
    return { field: "paid_at", error: dateError };
  }
  return {
    value: {
      completion_method: method,
      completion_amount: Number(raw),
      completion_paid_at: paidAt,
      completion_note: String(note ?? "").trim().slice(0, NOTE_MAX),
    },
  };
}

/** Isian Unit Sudah Diserahkan: { value } atau { error, field }. */
export function readDeliveryInput({ deliveredAt, note, photo }, { today = todayDateValue(), minDate = "" } = {}) {
  const dateError = dateInputError(deliveredAt, { today, minDate, label: "serah terima", previousLabel: "pelunasan" });
  if (dateError) {
    return { field: "delivered_at", error: dateError };
  }
  if (photo) {
    if (!PHOTO_TYPES.includes(photo.type)) {
      return { field: "photo", error: "Foto serah terima harus berupa gambar JPG, PNG, atau WebP." };
    }
    if (photo.size > PHOTO_MAX_BYTES) {
      return { field: "photo", error: "Foto serah terima maksimal 10 MB." };
    }
  }
  return {
    value: {
      delivered_at: deliveredAt,
      delivery_note: String(note ?? "").trim().slice(0, NOTE_MAX),
      photo: photo ?? null,
    },
  };
}

function dateInputError(value, { today, minDate, label, previousLabel }) {
  const text = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return `Tanggal ${label} wajib diisi.`;
  }
  if (text > today) {
    return `Tanggal ${label} tidak boleh setelah hari ini.`;
  }
  if (minDate && text < minDate) {
    return `Tanggal ${label} tidak boleh sebelum tanggal ${previousLabel}.`;
  }
  return "";
}

/** Catat Pelunasan. submit(payload) mengirim ke server dan mengembalikan transaksi. */
export function sellerCompletionDialog(transaction, { submit }) {
  const carPrice = Number(transaction?.car_price ?? 0);
  const bookingFee = Number(transaction?.dp_amount ?? 0);
  const remaining = Math.max(0, carPrice - bookingFee);
  const minDate = String(transaction?.paid_at ?? "").slice(0, 10);

  const form = baseForm("slrtx_completion_form");
  // Pembeli sedang melunasi di aplikasi: showroom tetap boleh mencatat.
  const inAppWarning = hasPendingCompletionTransfer(transaction)
    ? "Pembeli sudah mengirim bukti transfer pelunasan. Periksa buktinya dulu, lalu pilih Konfirmasi bila sesuai."
    : hasActiveCompletionVa(transaction)
    ? "Pembeli sedang membayar lewat Virtual Account. Tagihannya dibatalkan otomatis saat pelunasan ini disimpan."
    : "";
  if (inAppWarning) {
    const box = document.createElement("p");
    box.id = "slrtx_completion_in_app_warning";
    box.className = "flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900";
    box.append(createIcon("triangleWarning", { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), document.createTextNode(inAppWarning));
    form.append(box);
  }
  form.append(summaryRows([
    ["Harga mobil", formatCurrency(carPrice)],
    ["Booking Fee", formatCurrency(bookingFee)],
    ["Sisa pelunasan", formatCurrency(remaining)],
  ]));

  const methodGroup = document.createElement("fieldset");
  methodGroup.className = "grid gap-2";
  const legend = document.createElement("legend");
  legend.className = "mb-2 text-xs font-bold text-[var(--pb-text)]";
  legend.textContent = "Cara pelunasan";
  const options = document.createElement("div");
  options.className = "grid grid-cols-2 gap-2";
  const method = { value: "cash" };
  const radios = [
    ["cash", "Cash", "Tunai / transfer penuh"],
    ["credit", "Kredit", "DP pembeli + leasing"],
  ].map(([value, title, hint]) => {
    const label = document.createElement("label");
    label.className = "flex cursor-pointer flex-col gap-0.5 rounded-xl border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2.5 has-[:checked]:border-[var(--pb-brand-secondary)] has-[:checked]:bg-[color-mix(in_srgb,var(--pb-brand-secondary)_10%,white)]";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "completion_method";
    radio.value = value;
    radio.id = `slrtx_completion_method_${value}`;
    radio.className = "sr-only";
    radio.checked = value === method.value;
    const name = document.createElement("span");
    name.className = "text-sm font-black text-[var(--pb-text)]";
    name.textContent = title;
    const small = document.createElement("span");
    small.className = "text-[11px] font-semibold text-[var(--pb-text-muted)]";
    small.textContent = hint;
    label.append(radio, name, small);
    options.append(label);
    return radio;
  });
  methodGroup.append(legend, options);
  form.append(methodGroup);

  const amount = textControl("slrtx_completion_amount_input", formatThousands(remaining));
  enableThousandsSeparator(amount);
  form.append(field("Nominal pelunasan", amount, "Uang pelunasan yang diterima showroom."));

  const paidAt = textControl("slrtx_completion_date_input", todayDateValue());
  paidAt.type = "date";
  paidAt.max = todayDateValue();
  if (minDate) {
    paidAt.min = minDate;
  }
  form.append(field("Tanggal pelunasan", paidAt));

  const note = noteControl("slrtx_completion_note_input", "Contoh: transfer BCA");
  form.append(field("Catatan (opsional)", note));
  radios.forEach((radio) => radio.addEventListener("change", () => {
    if (radio.checked) {
      method.value = radio.value;
      note.placeholder = radio.value === "credit" ? "Contoh: nama leasing, tenor" : "Contoh: transfer BCA";
    }
  }));

  form.append(infoNote("Setelah disimpan, mobil menjadi Terjual dan komisi Marketing tercatat."));

  return runDialog({
    form,
    title: "Catat Pelunasan",
    panelId: "slrtx_completion_modal",
    read: () => readCompletionInput({
      method: method.value,
      amount: amount.value,
      paidAt: paidAt.value,
      note: note.value,
    }, { minDate }),
    focus: { amount, paid_at: paidAt },
    submit,
  });
}

/** Unit Sudah Diserahkan. submit(payload) mengirim ke server dan mengembalikan transaksi. */
export function sellerDeliveryDialog(transaction, { submit }) {
  const minDate = String(transaction?.completion?.paid_at ?? "").slice(0, 10);

  const form = baseForm("slrtx_delivery_form");

  const deliveredAt = textControl("slrtx_delivery_date_input", todayDateValue());
  deliveredAt.type = "date";
  deliveredAt.max = todayDateValue();
  if (minDate) {
    deliveredAt.min = minDate;
  }
  form.append(field("Tanggal serah terima", deliveredAt));

  const photo = document.createElement("input");
  photo.type = "file";
  photo.id = "slrtx_delivery_photo_input";
  photo.accept = PHOTO_TYPES.join(",");
  photo.className = "sr-only";
  const picker = document.createElement("label");
  picker.htmlFor = photo.id;
  picker.id = "slrtx_delivery_photo_picker";
  picker.className = "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2.5 text-xs font-bold text-[var(--pb-text)]";
  const pickerText = document.createElement("span");
  pickerText.className = "min-w-0 truncate";
  pickerText.textContent = "Pilih foto";
  picker.append(createIcon("camera", { className: "h-4 w-4 shrink-0 text-[var(--pb-brand-secondary)]" }), pickerText);
  photo.addEventListener("change", () => {
    pickerText.textContent = photo.files?.[0]?.name ?? "Pilih foto";
  });
  const photoWrap = document.createElement("div");
  photoWrap.className = tw.form.label;
  const photoLabel = document.createElement("span");
  photoLabel.textContent = "Foto serah terima (opsional)";
  photoWrap.append(photoLabel, picker, photo);
  form.append(photoWrap);

  const note = noteControl("slrtx_delivery_note_input", "Contoh: diambil pembeli di showroom");
  form.append(field("Catatan (opsional)", note));

  form.append(infoNote("Setelah disimpan, transaksi selesai dan tidak bisa diretur lagi."));

  return runDialog({
    form,
    title: "Unit Sudah Diserahkan",
    panelId: "slrtx_delivery_modal",
    read: () => readDeliveryInput({
      deliveredAt: deliveredAt.value,
      note: note.value,
      photo: photo.files?.[0] ?? null,
    }, { minDate }),
    focus: { delivered_at: deliveredAt, photo: picker },
    submit,
  });
}

function runDialog({ form, title, panelId, read, focus = {}, submit }) {
  return new Promise((resolve) => {
    let settled = false;
    let saving = false;
    let closedWhileSaving = false;
    const settle = (value) => {
      if (settled) {
        return;
      }
      settled = true;
      // Popup yang sudah ditutup lewat X tidak ditutup lagi (bisa jadi
      // modal lain sudah terbuka).
      if (!closedWhileSaving) {
        closeModal({ notify: false });
      }
      resolve(value);
    };

    const error = document.createElement("p");
    error.id = `${form.id}_error`;
    error.className = "hidden rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold leading-5 text-[var(--pb-danger)]";
    error.setAttribute("role", "alert");
    const showError = (message) => {
      error.textContent = message;
      error.classList.toggle("hidden", !message);
    };
    form.append(error);
    form.addEventListener("input", () => showError(""));

    const actions = document.createElement("section");
    actions.id = `${form.id}_buttons`;
    actions.className = "grid grid-cols-2 gap-3";
    const no = Button({ label: "Tidak", variant: "tidak", onClick: () => settle(null) });
    no.id = `${form.id}_no_button`;
    no.classList.add("w-full", "min-h-11", "rounded-full");
    const yes = Button({ label: "Ya, simpan", variant: "ya" });
    yes.id = `${form.id}_yes_button`;
    yes.type = "submit";
    yes.classList.add("w-full", "min-h-11", "rounded-full");
    actions.append(no, yes);
    form.append(actions);

    const setSaving = (value) => {
      saving = value;
      yes.disabled = value;
      no.disabled = value;
      yes.textContent = value ? "Menyimpan..." : "Ya, simpan";
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (saving) {
        return;
      }
      const result = read();
      if (result.error) {
        showError(result.error);
        focus[result.field]?.focus?.();
        return;
      }
      setSaving(true);
      try {
        const transaction = await submit(result.value);
        settle(transaction ?? null);
      } catch (submitError) {
        if (closedWhileSaving) {
          settle(null);
          return;
        }
        showError(apiErrorMessage(submitError, "Gagal menyimpan. Coba lagi."));
        setSaving(false);
      }
    });

    openModal(form, {
      key: SELLER_TRANSACTION_DIALOG_KEY,
      title,
      description: "",
      size: "md",
      footer: null,
      panelId,
      headerId: `${panelId}_header`,
      bodyId: `${panelId}_body`,
      closeButtonId: `${panelId}_close_button`,
      panelClassName: "max-w-md",
      onClose: () => {
        // Ditutup saat menyimpan: hasil server tetap diteruskan ke halaman.
        if (saving) {
          closedWhileSaving = true;
          return;
        }
        settle(null);
      },
    });
  });
}

function baseForm(id) {
  const form = document.createElement("form");
  form.id = id;
  form.className = "grid gap-4";
  form.noValidate = true;
  return form;
}

function field(labelText, control, helperText = "") {
  const wrap = document.createElement("label");
  wrap.className = tw.form.label;
  const label = document.createElement("span");
  label.textContent = labelText;
  wrap.append(label, control);
  if (helperText) {
    const helper = document.createElement("span");
    helper.className = "text-[11px] font-semibold text-[var(--pb-text-muted)]";
    helper.textContent = helperText;
    wrap.append(helper);
  }
  return wrap;
}

function textControl(id, value = "") {
  const input = document.createElement("input");
  input.type = "text";
  input.id = id;
  input.value = value;
  input.className = tw.form.control;
  return input;
}

function noteControl(id, placeholder) {
  const note = document.createElement("textarea");
  note.id = id;
  note.rows = 2;
  note.maxLength = NOTE_MAX;
  note.placeholder = placeholder;
  note.className = `${tw.form.control} !max-h-none min-h-16 resize-y`;
  return note;
}

function summaryRows(rows) {
  const list = document.createElement("dl");
  list.className = "grid gap-1.5 rounded-xl border border-[var(--pb-card-border)] bg-[var(--pb-surface-muted)] px-3 py-2.5";
  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-3 text-xs";
    const term = document.createElement("dt");
    term.className = "font-semibold text-[var(--pb-text-muted)]";
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.className = "font-black text-[var(--pb-text)]";
    detail.textContent = value;
    row.append(term, detail);
    list.append(row);
  });
  return list;
}

function infoNote(text) {
  const box = document.createElement("p");
  box.className = "flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] font-semibold leading-5 text-sky-900";
  box.append(createIcon("info", { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), document.createTextNode(text));
  return box;
}
