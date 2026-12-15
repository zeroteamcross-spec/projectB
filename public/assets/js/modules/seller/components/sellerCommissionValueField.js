import { Input } from "../../../ui/primitives/input.js";

const ERROR_CLASS = "hidden text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";

/**
 * Kolom "Nilai komisi" untuk form aturan komisi umum dan aturan khusus.
 *
 * Angka ditulis gaya Indonesia (50.000 atau 2,5) dan dirapikan saat kolom
 * ditinggalkan. Kolom kosong atau bukan angka ditolak sebelum dikirim, dengan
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
  input?.addEventListener("input", () => setError(""));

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
