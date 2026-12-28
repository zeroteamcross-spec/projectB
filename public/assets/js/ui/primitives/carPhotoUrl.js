// Alamat foto mobil dalam ukuran yang dibutuhkan tampilan (A6 audit kecepatan
// 2026-12-18). Foto disimpan dalam ukuran unggahan (sering 1920 piksel atau
// lebih); server membuat versi lebar 320, 640 atau 1280 piksel saat diminta
// lewat ?w=, menyimpannya, dan mengirim WebP bila browser mendukung. Alamat
// lain (ilustrasi pengganti, data:, blob:, situs lain) dikembalikan apa adanya.
// Banner slider punya versi 960 piksel (sliderImageUrl).

/**
 * Kartu katalog di kolom HP (sekitar 170 piksel) dan gambar kecil (audit
 * buyer 2026-12-23, D).
 */
export const CAR_PHOTO_SMALL = 320;

/** Kartu lebar, daftar transaksi, halaman seller. */
export const CAR_PHOTO_CARD = 640;

/** Foto utama di detail mobil dan beranda pembeli. */
export const CAR_PHOTO_LARGE = 1280;

const CAR_PHOTO_PATH = /^\/storage\/uploads\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

const CAR_PHOTO_WIDTHS = new Set([CAR_PHOTO_SMALL, CAR_PHOTO_CARD, CAR_PHOTO_LARGE]);

export function carPhotoUrl(url, width = CAR_PHOTO_CARD) {
  const value = String(url ?? "").trim();
  if (!CAR_PHOTO_WIDTHS.has(width)) {
    return value;
  }

  return CAR_PHOTO_PATH.test(value) ? `${value}?w=${width}` : value;
}

const INSPECTION_PHOTO_PATH = /^\/storage\/uploads\/inspections\/cars\/\d+\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

/** Gambar Upload Inspeksi punya versi kecil yang sama dengan foto mobil (CarPhotoVariantService). */
export function inspectionPhotoUrl(url, width = CAR_PHOTO_SMALL) {
  const value = String(url ?? "").trim();
  if (!CAR_PHOTO_WIDTHS.has(width)) {
    return value;
  }

  return INSPECTION_PHOTO_PATH.test(value) ? `${value}?w=${width}` : value;
}

/** Banner slider di kolom HP pembeli (474 piksel di kolom 520px). Diunggah 1600 piksel. */
export const SLIDER_IMAGE_PHONE = 960;

const SLIDER_IMAGE_PATH = /^\/storage\/uploads\/sliders\/(?:showrooms\/\d+\/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

export function sliderImageUrl(url, width = SLIDER_IMAGE_PHONE) {
  const value = String(url ?? "").trim();
  if (width !== SLIDER_IMAGE_PHONE) {
    return value;
  }

  return SLIDER_IMAGE_PATH.test(value) ? `${value}?w=${width}` : value;
}
