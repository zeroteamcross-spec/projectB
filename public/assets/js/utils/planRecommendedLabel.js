/**
 * Teks label paket rekomendasi, diisi Admin di Master Harga
 * (`recommended_label`, tampil saat "Tandai sebagai Rekomendasi" dicentang).
 * Kosong berarti label bawaan tempat itu: "Rekomendasi" di Master Harga dan
 * Langganan, "Paling diminati" di halaman depan dan Daftar Showroom.
 */
export const MAX_RECOMMENDED_LABEL_LENGTH = 30;

/** Spasi dirapikan dan dipotong ke 30 karakter (dihitung per huruf, bukan per byte). */
export function normalizeRecommendedLabel(value) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return Array.from(text).slice(0, MAX_RECOMMENDED_LABEL_LENGTH).join("").trim();
}

/** Label yang ditampilkan untuk paket rekomendasi: isian Admin, atau `fallback`. */
export function recommendedLabel(plan, fallback) {
  return normalizeRecommendedLabel(plan?.recommended_label) || fallback;
}
