/**
 * Pesan untuk pengguna setelah permintaan API gagal.
 *
 * Respons validasi (422) membawa `errors` berupa { kolom: pesan }, misalnya
 * { email: "Email sudah terdaftar." }. Pesan kolom itu lebih jelas daripada
 * pesan umum "Data belum lengkap atau belum sesuai...", jadi pesan kolom
 * pertama yang dipakai bila ada. Selain itu pesan dari API, lalu `fallback`.
 */
export function apiErrorMessage(error, fallback = "") {
  const fields = error?.response?.errors ?? error?.errors;
  if (fields && typeof fields === "object" && !Array.isArray(fields)) {
    const first = Object.values(fields).map(firstText).find(Boolean);
    if (first) {
      return first;
    }
  }

  return String(error?.message ?? "").trim() || fallback;
}

function firstText(value) {
  const text = Array.isArray(value) ? value[0] : value;
  return typeof text === "string" ? text.trim() : "";
}
