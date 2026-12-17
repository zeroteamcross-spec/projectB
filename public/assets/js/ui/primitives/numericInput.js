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
 * Pasang pemisah ribuan titik ("1.500.000") pada kolom <input> yang sudah ada,
 * untuk form yang membangun kolomnya sendiri. Titik muncul saat mengetik.
 *
 * Setelah dipasang, input.value berisi titik: baca angkanya dengan
 * numericInputValue(input) (atau rawNumericValue untuk nilai FormData), jangan
 * Number(input.value). Hanya untuk nominal dan jumlah bulat -- bukan tahun,
 * kode verifikasi, nomor rekening, nomor HP, atau nomor halaman.
 */
export function enableThousandsSeparator(input) {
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
  input.addEventListener("input", () => reformatKeepingCaret(input));
  input.addEventListener("blur", () => {
    input.value = formatThousands(input.value);
  });
  return input;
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
