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
