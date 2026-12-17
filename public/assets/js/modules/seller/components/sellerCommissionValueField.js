import { Input } from "../../../ui/primitives/input.js";

const ERROR_CLASS = "hidden text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";

/**
 * Kolom "Nilai komisi" untuk form aturan komisi umum dan aturan khusus.
 *
 * Angka ditulis gaya Indonesia (50.000 atau 2,5): titik ribuan muncul saat
 * mengetik, dan kolom dirapikan lagi saat ditinggalkan. Yang dikirim ke server
 * tetap angka utuh dari read(). Kolom kosong atau bukan angka ditolak sebelum dikirim, dengan
 * pesan di bawah kolom -- sebelumnya diam-diam terkirim sebagai 0.
 */
export function SellerCommissionValueField({ id = "", errorId = "", value = 0, placeholder = "" } = {}) {
  const field = Input({
    id,
    name: "commission_value",
    label: "Nilai komisi",
    type: "text",
    value: formatCommissionInput(value),
    placeholder,
  });
  const input = field.querySelector("input");
  input?.setAttribute("inputmode", "decimal");

  const error = document.createElement("p");
  if (errorId) {
    error.id = errorId;
  }
  error.className = ERROR_CLASS;
  field.append(error);

  const setError = (message) => {
    error.textContent = message;
    error.classList.toggle("hidden", !message);
  };

  input?.addEventListener("blur", () => {
    const number = parseCommissionInput(input.value);
    if (number !== null) {
      input.value = formatCommissionInput(number);
    }
  });
  input?.addEventListener("input", (event) => {
    setError("");
    formatCommissionWhileTyping(input, event);
  });

  return {
    field,
    /** Nilai angka kolom; null (dan pesan tampil) bila kosong atau bukan angka. */
    read() {
      const number = parseCommissionInput(input?.value ?? "");
      if (number === null) {
        setError("Nilai komisi wajib diisi dengan angka.");
        input?.focus();
      }
      return number;
    },
  };
}

/**
 * Titik ribuan saat mengetik: "50000" -> "50.000", "1234,5" -> "1.234,5".
 * Koma satu-satunya pemisah desimal (maks. 2 angka). Teks bukan angka dibuang.
 */
export function formatCommissionTyping(value) {
  const text = String(value ?? "");
  const negative = text.trim().startsWith("-");
  const commaIndex = text.indexOf(",");
  const wholeDigits = (commaIndex >= 0 ? text.slice(0, commaIndex) : text).replace(/\D/g, "");
  const whole = wholeDigits.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (commaIndex < 0) {
    return whole ? `${negative ? "-" : ""}${whole}` : (negative ? "-" : "");
  }
  const fraction = text.slice(commaIndex + 1).replace(/\D/g, "").slice(0, 2);
  return `${negative ? "-" : ""}${whole || "0"},${fraction}`;
}

function formatCommissionWhileTyping(input, event) {
  let text = input.value;
  let caret = input.selectionStart ?? text.length;
  if (event?.inputType === "insertFromPaste") {
    // Tempelan seperti "2.5" atau "50.000" dibaca dulu apa adanya.
    const number = parseCommissionInput(text);
    text = number === null ? text : formatCommissionInput(number);
    caret = text.length;
  } else if (event?.data === "." && caret > 0 && text[caret - 1] === "." && !text.includes(",")) {
    // Titik yang diketik sendiri berarti desimal: titik ribuan dipasang otomatis.
    text = `${text.slice(0, caret - 1)},${text.slice(caret)}`;
  }
  const tokensBeforeCaret = text.slice(0, caret).replace(/[^\d,-]/g, "").length;
  const formatted = formatCommissionTyping(text);
  input.value = formatted;
  if (document.activeElement !== input) {
    return;
  }
  let seen = 0;
  let next = formatted.length;
  for (let index = 0; index < formatted.length; index += 1) {
    if (seen >= tokensBeforeCaret) {
      next = index;
      break;
    }
    if (/[\d,-]/.test(formatted[index])) {
      seen += 1;
    }
  }
  if (seen >= tokensBeforeCaret && next === formatted.length) {
    next = formatted.length;
  }
  input.setSelectionRange(next, next);
}

export function formatCommissionInput(value) {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number)) {
    return "";
  }

  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(number);
}

/** "50.000" -> 50000, "2,5" -> 2.5, "-5.000" -> -5000; null bila kosong/bukan angka. */
export function parseCommissionInput(value) {
  const raw = String(value ?? "").trim().replace(/[^\d,.-]/g, "");
  if (!/\d/.test(raw)) {
    return null;
  }

  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : /^-?\d{1,3}(\.\d{3})+$/.test(raw)
      ? raw.replace(/\./g, "")
      : raw;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}
