import { tw } from "../theme/tailwindClasses.js";
import { applyDesignHook } from "../../theme/designStudioHooks.js";
import { ensureControlId } from "../../utils/controlIds.js";

export function NumericInput({
  id = "",
  name,
  label = "",
  value = "",
  placeholder = "",
  helper = "",
  required = false,
  designHook = null,
} = {}) {
  const wrap = document.createElement("label");
  wrap.className = tw.form.label;
  if (label) {
    const labelNode = document.createElement("span");
    labelNode.textContent = label;
    wrap.append(labelNode);
  }

  const visible = document.createElement("input");
  visible.type = "text";
  visible.inputMode = "numeric";
  visible.autocomplete = "off";
  visible.required = Boolean(required);
  visible.className = tw.form.control;
  visible.placeholder = formatThousands(placeholder);
  visible.value = formatThousands(value);
  visible.dataset.numericFormatted = "thousands";
  ensureControlId(visible, id);
  applyDesignHook(visible, designHook);

  const hidden = document.createElement("input");
  hidden.type = "hidden";
  hidden.name = name ?? "";
  hidden.value = rawNumericValue(value);
  hidden.id = `${visible.id}_raw`;
  hidden.dataset.numericVisibleId = visible.id;
  ensureControlId(hidden, hidden.id);

  visible.addEventListener("input", () => {
    hidden.value = reformatKeepingCaret(visible);
  });

  visible.addEventListener("blur", () => {
    hidden.value = rawNumericValue(visible.value);
    visible.value = formatThousands(hidden.value);
  });

  wrap.append(visible, hidden);

  if (helper) {
    const helperNode = document.createElement("span");
    helperNode.className = "text-[10px] font-semibold text-gray-500";
    helperNode.textContent = helper;
    wrap.append(helperNode);
  }

  return wrap;
}

/**
 * Kolom angka pecahan berkoma ("50,8"), mis. kapasitas baterai. Koma adalah
 * desimal seperti penulisan angka Indonesia; titik yang diketik dianggap koma.
 * Bagian bulat paling banyak `maxDigits` angka, desimal paling banyak
 * `decimals`. Input tersembunyi `name` berisi angka bertitik ("50.8") untuk
 * FormData, atau kosong.
 */
export function DecimalInput({
  id = "",
  name,
  label = "",
  value = "",
  placeholder = "",
  helper = "",
  decimals = 1,
  maxDigits = 4,
} = {}) {
  const wrap = document.createElement("label");
  wrap.className = tw.form.label;
  if (label) {
    const labelNode = document.createElement("span");
    labelNode.textContent = label;
    wrap.append(labelNode);
  }

  const text = (raw) => decimalText(raw, decimals, maxDigits);
  const visible = document.createElement("input");
  visible.type = "text";
  visible.inputMode = "decimal";
  visible.autocomplete = "off";
  visible.className = tw.form.control;
  visible.maxLength = maxDigits + (decimals > 0 ? decimals + 1 : 0);
  visible.placeholder = placeholder;
  visible.value = text(value === null || value === undefined ? "" : String(value));
  visible.dataset.numericFormatted = "decimal";
  ensureControlId(visible, id);

  const hidden = document.createElement("input");
  hidden.type = "hidden";
  hidden.name = name ?? "";
  hidden.value = decimalRawValue(visible.value);
  hidden.id = `${visible.id}_raw`;
  hidden.dataset.numericVisibleId = visible.id;
  ensureControlId(hidden, hidden.id);

  visible.addEventListener("input", () => {
    const caret = visible.selectionStart ?? visible.value.length;
    const before = text(visible.value.slice(0, caret));
    visible.value = text(visible.value);
    if (document.activeElement === visible) {
      const nextCaret = Math.min(before.length, visible.value.length);
      visible.setSelectionRange(nextCaret, nextCaret);
    }
    hidden.value = decimalRawValue(visible.value);
  });

  visible.addEventListener("blur", () => {
    hidden.value = decimalRawValue(visible.value);
    visible.value = text(hidden.value);
  });

  wrap.append(visible, hidden);

  if (helper) {
    const helperNode = document.createElement("span");
    helperNode.className = "text-[10px] font-semibold text-gray-500";
    helperNode.textContent = helper;
    wrap.append(helperNode);
  }

  return wrap;
}

/**
 * Teks berkoma untuk DecimalInput: hanya angka dan satu koma ("050.80" -> "50,8"
 * bila decimals = 1). Nilai dari server (50.8) juga diterima.
 */
export function decimalText(value, decimals = 1, maxDigits = 4) {
  const [whole, ...rest] = String(value ?? "").replace(/\./g, ",").replace(/[^\d,]/g, "").split(",");
  const digits = whole.replace(/^0+(?=\d)/, "").slice(0, maxDigits);
  if (rest.length === 0 || decimals <= 0) {
    return digits;
  }
  return `${digits || "0"},${rest.join("").slice(0, decimals)}`;
}

/** Angka bertitik dari teks DecimalInput ("50,8" -> "50.8", "50," -> "50", "" -> ""). */
export function decimalRawValue(value) {
  const [whole = "", fraction = ""] = String(value ?? "").replace(/\./g, ",").replace(/[^\d,]/g, "").split(",");
  if (whole === "" && fraction === "") {
    return "";
  }
  const number = Number(`${whole || "0"}.${fraction || "0"}`);
  return Number.isFinite(number) ? String(number) : "";
}

/**
 * Pasang pemisah ribuan titik ("1.500.000") pada kolom <input> yang sudah ada,
 * untuk form yang membangun kolomnya sendiri. Titik muncul saat mengetik.
 *
 * Setelah dipasang, input.value berisi titik: baca angkanya dengan
 * numericInputValue(input) (atau rawNumericValue untuk nilai FormData), jangan
 * Number(input.value). Hanya untuk nominal dan jumlah bulat -- bukan tahun,
 * kode verifikasi, nomor rekening, nomor HP, atau nomor halaman.
 *
 * `max` (opsional): angka di atasnya ditahan validasi form dengan pesan
 * "Isi angka 0 sampai 9.999." -- jangan dipakai bersama setCustomValidity lain
 * pada kolom yang sama.
 */
export function enableThousandsSeparator(input, { max = null } = {}) {
  if (!input || input.dataset.numericFormatted === "thousands") {
    return input;
  }

  input.type = "text";
  input.inputMode = "numeric";
  input.autocomplete = "off";
  // min/max/step tidak berlaku untuk type="text"; batasnya dijaga oleh
  // pembaca nilai di form masing-masing.
  ["min", "max", "step"].forEach((attribute) => input.removeAttribute(attribute));
  input.dataset.numericFormatted = "thousands";
  input.value = formatThousands(input.value);
  const check = () => {
    if (max === null) {
      return;
    }
    const raw = rawNumericValue(input.value);
    input.setCustomValidity(raw !== "" && Number(raw) > max ? `Isi angka 0 sampai ${formatThousands(max)}.` : "");
  };
  check();
  input.addEventListener("input", () => {
    reformatKeepingCaret(input);
    check();
  });
  input.addEventListener("blur", () => {
    input.value = formatThousands(input.value);
    check();
  });
  return input;
}

/**
 * Kolom persen ("12,5"), untuk form yang membangun kolomnya sendiri. Desimalnya
 * koma seperti penulisan angka Indonesia, karena titik dipakai pemisah ribuan;
 * titik yang diketik dianggap koma. Nilai di atas `max` ditahan validasi form.
 * Baca angkanya dengan percentInputValue(input), jangan Number(input.value).
 */
export function enablePercentInput(input, { max = 100, decimals = 2 } = {}) {
  if (!input || input.dataset.numericFormatted === "percent") {
    return input;
  }

  input.type = "text";
  input.inputMode = "decimal";
  input.autocomplete = "off";
  ["min", "max", "step"].forEach((attribute) => input.removeAttribute(attribute));
  input.maxLength = String(Math.trunc(max)).length + (decimals > 0 ? decimals + 1 : 0);
  input.dataset.numericFormatted = "percent";
  const check = () => {
    input.setCustomValidity(percentInputValue(input) > max ? `Isi angka 0 sampai ${max}.` : "");
  };
  input.value = percentText(input.value, decimals);
  check();
  input.addEventListener("input", () => {
    const caret = input.selectionStart ?? input.value.length;
    const before = percentText(input.value.slice(0, caret), decimals);
    input.value = percentText(input.value, decimals);
    if (document.activeElement === input) {
      const nextCaret = Math.min(before.length, input.value.length);
      input.setSelectionRange(nextCaret, nextCaret);
    }
    check();
  });
  input.addEventListener("blur", () => {
    const text = input.value.replace(/,$/, "");
    input.value = text === "" ? "" : percentText(String(percentInputValue(input)), decimals);
    check();
  });
  return input;
}

/** Angka dari kolom enablePercentInput ("12,5" -> 12.5; kosong -> 0). */
export function percentInputValue(input) {
  const text = String(input?.value ?? "").replace(",", ".");
  const n = Number(text === "" || text === "." ? 0 : text);
  return Number.isFinite(n) ? n : 0;
}

/** Teks persen berkoma: hanya angka dan satu koma, desimal paling banyak `decimals`. */
function percentText(value, decimals) {
  const [whole, ...rest] = String(value ?? "").replace(/\./g, ",").replace(/[^\d,]/g, "").split(",");
  const digits = whole.replace(/^0+(?=\d)/, "");
  if (rest.length === 0 || decimals <= 0) {
    return digits;
  }
  return `${digits || "0"},${rest.join("").slice(0, decimals)}`;
}

/** Angka mentah dari kolom yang memakai enableThousandsSeparator ("1.500.000" -> "1500000"). */
export function numericInputValue(input) {
  return rawNumericValue(input?.value ?? "");
}

function reformatKeepingCaret(input) {
  const caret = input.selectionStart ?? input.value.length;
  const digitsBeforeCaret = rawNumericValue(input.value.slice(0, caret)).length;
  const raw = rawNumericValue(input.value);
  input.value = formatThousands(raw);
  if (document.activeElement === input) {
    const nextCaret = caretFromDigits(input.value, digitsBeforeCaret);
    input.setSelectionRange(nextCaret, nextCaret);
  }
  return raw;
}

export function rawNumericValue(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function formatThousands(value) {
  const raw = rawNumericValue(value);
  if (!raw) {
    return "";
  }
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function caretFromDigits(formattedValue, digitsBeforeCaret) {
  if (digitsBeforeCaret <= 0) {
    return 0;
  }

  let digitCount = 0;
  for (let index = 0; index < formattedValue.length; index += 1) {
    if (/\d/.test(formattedValue[index])) {
      digitCount += 1;
    }
    if (digitCount >= digitsBeforeCaret) {
      return index + 1;
    }
  }

  return formattedValue.length;
}
