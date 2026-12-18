/**
 * Pendaftaran showroom selesai = akun pemilik sudah disetujui dan sudah pernah
 * membayar paket. Nilainya dari server (`registration_complete`, lihat
 * app/Modules/Showrooms/Support/SellerRegistration.php). Sebelum selesai,
 * pemilik hanya bisa membuka Daftar Showroom untuk memilih paket dan membayar;
 * dasbor tertutup, dan server menolak data showroom lainnya.
 *
 * Data akun lama tanpa kolom itu memakai status persetujuan.
 */
export function sellerRegistrationComplete(user) {
  if (!user) {
    return false;
  }
  if (typeof user.registration_complete === "boolean") {
    return user.registration_complete;
  }
  return Boolean(user.is_approved);
}

export function isIncompleteSellerSession({ isAuthenticated = false, role = "public", user = null } = {}) {
  return Boolean(isAuthenticated) && role === "seller" && !sellerRegistrationComplete(user);
}

/**
 * Pendaftar perlu membayar (lagi) di langkah bayar: paketnya belum dibayar
 * atau bukti transfernya ditolak Admin. Selama bukti diperiksa Admin
 * ("pending_verification") atau paketnya sudah lunas, tidak ada yang dibayar.
 * Dipakai saat Daftar Showroom dibuka lagi dan saat "Periksa status" ditekan,
 * supaya keduanya selalu menunjukkan langkah yang sama.
 */
export function registrationPaymentOpen(showroom) {
  if (!showroom) {
    return false;
  }
  return !["pending_verification", "paid"].includes(showroom.subscription_payment_status);
}
