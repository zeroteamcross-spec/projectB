/**
 * Pilihan bank aktif dari Master Bank untuk kolom Bank (SearchableSelect).
 * Bank tersimpan yang sudah dinonaktifkan tetap tampil supaya pemiliknya
 * tidak dipaksa menggantinya (server juga menerimanya). icon = logo bank di
 * Master Bank, kosong bila belum diunggah. Dipakai rekening Mitra dan
 * rekening komisi Marketing.
 */
export function bankSelectOptions(banks = [], selected = "") {
  const options = [{ value: "", label: "Ketik nama bank" }];
  const list = Array.isArray(banks) ? banks : [];
  const current = String(selected ?? "").trim().toLowerCase();
  list
    .filter((bank) => String(bank?.slug ?? "").trim() && (bank?.status !== "inactive" || String(bank.slug).trim().toLowerCase() === current))
    .forEach((bank) => {
      const code = String(bank.bank_code ?? "").trim();
      options.push({
        value: String(bank.slug).trim(),
        label: code ? `${bank.bank_name} (${code})` : String(bank.bank_name ?? bank.slug),
        icon: String(bank.icon_path ?? "").trim(),
      });
    });
  if (current && !options.some((option) => option.value.toLowerCase() === current)) {
    options.push({ value: current, label: current.toUpperCase(), icon: "" });
  }
  return options;
}

/** Batas panjang Atas nama rekening, sama dengan kolom bank_account_name. */
export const BANK_ACCOUNT_NAME_MAX = 225;
