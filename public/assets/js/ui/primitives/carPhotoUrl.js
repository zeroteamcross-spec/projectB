// Alamat foto mobil dalam ukuran yang dibutuhkan tampilan (A6 audit kecepatan
// 2026-12-18). Foto disimpan dalam ukuran unggahan (sering 1920 piksel atau
// lebih); server membuat versi lebar 640 atau 1280 piksel saat diminta lewat
// ?w=, menyimpannya, dan mengirim WebP bila browser mendukung. Alamat lain
// (ilustrasi pengganti, data:, blob:, situs lain) dikembalikan apa adanya.

/** Kartu katalog, gambar kecil, daftar transaksi. */
export const CAR_PHOTO_CARD = 640;

/** Foto utama di detail mobil dan beranda pembeli. */
export const CAR_PHOTO_LARGE = 1280;

const CAR_PHOTO_PATH = /^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

export function carPhotoUrl(url, width = CAR_PHOTO_CARD) {
  const value = String(url ?? "").trim();
  if (width !== CAR_PHOTO_CARD && width !== CAR_PHOTO_LARGE) {
    return value;
  }

  return CAR_PHOTO_PATH.test(value) ? `${value}?w=${width}` : value;
}
