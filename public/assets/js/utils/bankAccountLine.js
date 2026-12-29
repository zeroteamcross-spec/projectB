import { bankDisplayName } from "./bankDisplayName.js";

/**
 * Rekening dalam satu baris untuk dibaca orang, mis. "BCA · 1234567890 ·
 * a.n. Budi Santoso". account membawa bank_type (slug Master Bank),
 * bank_account_number, bank_account_name. "" bila rekening belum lengkap.
 */
export function bankAccountLine(account, banks = []) {
  const bank = String(account?.bank_type ?? "").trim();
  const number = String(account?.bank_account_number ?? "").trim();
  const holder = String(account?.bank_account_name ?? "").trim();
  if (!bank || !number || !holder) {
    return "";
  }
  return [bankDisplayName(bank, banks), number, `a.n. ${holder}`].join(" · ");
}
