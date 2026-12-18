/**
 * Langkah bayar Daftar Showroom: alamat halaman hanya dikunci untuk pendaftar
 * selama pembayarannya berjalan. Begitu pembayaran Virtual Account/QRIS
 * kedaluwarsa, alamat itu boleh dipakai pendaftar lain
 * (app/Modules/Showrooms/Support/RegistrationSlugHold.php), jadi pendaftar
 * diminta mengecek alamatnya lagi sebelum membayar ulang. Hanya membaca.
 */

/**
 * show: tampilkan isian cek alamat; released: alamat lamanya sudah dipakai
 * pendaftar lain; slug: alamat yang diisikan di awal (alamat yang dulu
 * dipilih, walau sudah dipakai orang lain); savedSlug: alamat yang tersimpan
 * sekarang (alamat sementara bila sudah dilepas).
 */
export function registrationSlugRecheck(showroom, vaState) {
  const savedSlug = String(showroom?.slug ?? "");
  const released = Boolean(showroom?.slug_released);
  return {
    show: Boolean(showroom) && (released || vaState === "expired"),
    released,
    slug: released ? String(showroom?.released_slug ?? "") : savedSlug,
    savedSlug,
  };
}

/**
 * Cara bayar dikunci selama alamatnya belum beres: alamat lama sudah dipakai
 * orang lain, alamat yang diketik belum disimpan, atau pemeriksaan terakhir
 * menyatakan alamatnya sudah dipakai.
 */
export function registrationSlugLocked({ released, savedSlug, value, outcome }) {
  return Boolean(released) || value !== savedSlug || outcome?.ok === false;
}
