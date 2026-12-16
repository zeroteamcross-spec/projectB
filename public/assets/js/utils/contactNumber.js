// Same rules as the server (app/Core/Validation/ContactNumber.php), so forms
// can stop a bad number before sending it.
//
// Telepon/WA: hanya angka, boleh diawali + dan dipisah spasi, tanda minus,
// titik, atau kurung; 9-15 angka (nomor kantor tetap boleh).
// Rekening: hanya angka, boleh dipisah spasi atau tanda minus; 5-20 angka.

const PHONE_MIN_DIGITS = 9;
const PHONE_MAX_DIGITS = 15;
const ACCOUNT_MIN_DIGITS = 5;
const ACCOUNT_MAX_DIGITS = 20;

function digitCount(text) {
  return text.replace(/\D/g, "").length;
}

/** Pesan galat, atau "" bila kosong atau sesuai. */
export function phoneNumberError(label, value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (!/^\+?[\d\s().-]+$/.test(text)) return `${label} hanya boleh berisi angka.`;
  const digits = digitCount(text);
  if (digits < PHONE_MIN_DIGITS || digits > PHONE_MAX_DIGITS) return `${label} harus ${PHONE_MIN_DIGITS}-${PHONE_MAX_DIGITS} angka.`;
  return "";
}

/** Pesan galat, atau "" bila kosong atau sesuai. */
export function accountNumberError(label, value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (!/^[\d\s-]+$/.test(text)) return `${label} hanya boleh berisi angka.`;
  const digits = digitCount(text);
  if (digits < ACCOUNT_MIN_DIGITS || digits > ACCOUNT_MAX_DIGITS) return `${label} harus ${ACCOUNT_MIN_DIGITS}-${ACCOUNT_MAX_DIGITS} angka.`;
  return "";
}
