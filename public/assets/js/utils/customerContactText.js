import { formatDate } from "./formatDate.js";

/*
 * Teks Data Pelanggan (isian popup "Chat dengan Showroom"), dipakai halaman
 * Data Pelanggan showroom dan halaman Pelanggan akun Marketing.
 */

/** 6281234567890 -> 0812-3456-7890; nomor luar negeri ditulis +kode negara. */
export function displayCustomerPhone(phone) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) {
    return "-";
  }
  if (!digits.startsWith("62")) {
    return `+${digits}`;
  }
  const local = `0${digits.slice(2)}`;
  return [local.slice(0, 4), local.slice(4, 8), local.slice(8)].filter(Boolean).join("-");
}

export function customerWhatsappUrl(phone) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

/** Cari nama atau nomor; 0812... juga cocok dengan nomor tersimpan 62812... */
export function filterCustomerContacts(contacts = [], keyword = "") {
  const text = String(keyword ?? "").trim().toLowerCase();
  if (!text) {
    return contacts;
  }
  const digits = text.replace(/\D/g, "").replace(/^0/, "");
  return contacts.filter((contact) => String(contact?.customer_name ?? "").toLowerCase().includes(text)
    || (digits.length >= 3 && String(contact?.customer_phone ?? "").includes(digits)));
}

/** Waktu server (YYYY-MM-DD HH:MM:SS) dibaca sebagai waktu lokal di semua browser. */
export function formatContactTime(value) {
  const text = String(value ?? "").trim();
  return text ? formatDate(text.replace(" ", "T")) : "-";
}

/** Inisial untuk avatar: "Budi Santoso" -> "BS". */
export function customerInitials(name) {
  return String(name ?? "").split(/\s+/).filter(Boolean).slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}
