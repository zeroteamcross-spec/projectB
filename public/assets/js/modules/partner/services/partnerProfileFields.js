import { accountNumberError, phoneNumberError } from "../../../utils/contactNumber.js";

/**
 * Isian data diri dan rekening Mitra Carlynk, dipakai formulir daftar
 * (/mitra/daftar) dan halaman Profil (/mitra/profil). Pemeriksaannya sama
 * dengan PartnerService::checkProfile() di server.
 */
export const PARTNER_PROFILE_FIELDS = [
  "full_name",
  "phone_number",
  "city_name",
  "bank_type",
  "bank_account_number",
  "bank_account_name",
];

/** Pesan salah per isian; objek kosong bila semuanya benar. */
export function partnerProfileErrors(values = {}) {
  const errors = {};
  if (!values.full_name) errors.full_name = "Nama lengkap wajib diisi.";
  const phone = values.phone_number ? phoneNumberError("Nomor WhatsApp", values.phone_number) : "Nomor WhatsApp wajib diisi.";
  if (phone) errors.phone_number = phone;
  if (!values.city_name) errors.city_name = "Kota wajib dipilih.";
  if (!values.bank_type) errors.bank_type = "Bank wajib dipilih.";
  const account = values.bank_account_number ? accountNumberError("Nomor rekening", values.bank_account_number) : "Nomor rekening wajib diisi.";
  if (account) errors.bank_account_number = account;
  if (!values.bank_account_name) errors.bank_account_name = "Nama pemilik rekening wajib diisi.";
  return errors;
}

/** Pilihan kota aktif dari Master Lokasi; kota tersimpan yang tidak ada lagi tetap tampil. */
export function partnerCityOptions(cities = [], selected = "") {
  const options = [{ value: "", label: "Ketik nama kota" }];
  (Array.isArray(cities) ? cities : [])
    .filter((city) => (city?.status ?? "active") === "active" && String(city?.name ?? "").trim())
    .forEach((city) => {
      const name = String(city.name).trim();
      const province = String(city.province_name ?? "").trim();
      options.push({ value: name, label: province ? `${name}, ${province}` : name });
    });
  const current = String(selected ?? "").trim();
  if (current && !options.some((option) => option.value === current)) {
    options.push({ value: current, label: current });
  }
  return options;
}

/**
 * Pilihan bank aktif dari Master Bank. Bank tersimpan yang sudah
 * dinonaktifkan tetap tampil supaya Mitra tidak dipaksa menggantinya
 * (server juga menerimanya). icon = logo bank di Master Bank, kosong bila
 * belum diunggah.
 */
export function partnerBankOptions(banks = [], selected = "") {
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
