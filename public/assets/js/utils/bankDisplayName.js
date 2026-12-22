/**
 * Rekening showroom menyimpan bank sebagai kode pendek dari Master Bank
 * (mis. "bca"). Yang tampil ke orang harus nama banknya ("BCA").
 */

/** Bank dari daftar Master Bank yang cocok dengan kode, id, kode bank, atau nama. */
export function findBankRecord(banks = [], value = "") {
  const normalizedValue = String(value ?? "").trim().toLowerCase();
  if (!normalizedValue) {
    return null;
  }

  return (Array.isArray(banks) ? banks : []).find((bank) => [
    bank?.slug,
    bank?.id,
    bank?.bank_code,
    bank?.bank_name,
  ].filter(Boolean).some((candidate) => String(candidate).trim().toLowerCase() === normalizedValue)) ?? null;
}

/** Nama bank untuk ditampilkan; isian aslinya kalau bank itu tidak ada di Master Bank. */
export function bankDisplayName(value, banks = []) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return "";
  }

  return findBankRecord(banks, raw)?.bank_name || raw;
}
