/**
 * Harga paket Master Harga. `price` selalu harga yang DIBAYAR showroom --
 * server menyalinnya ke selected_plan_price (ShowroomService::
 * resolveSelectedPlan) dan memakainya untuk tagihan pertama maupun
 * perpanjangan. `original_price` opsional: harga asli sebelum diskon, hanya
 * untuk ditampilkan dicoret di kartu harga, tidak pernah ditagihkan.
 */

/** Harga asli hanya berlaku kalau lebih besar dari harga yang dibayar. */
export function normalizeOriginalPrice(value, price) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const n = Math.trunc(Number(value));
  const paid = Math.max(0, Number(price) || 0);
  return Number.isFinite(n) && n > paid ? n : null;
}

export function planPriceView(plan = {}) {
  const price = Math.max(0, Number(plan?.price) || 0);
  const originalPrice = normalizeOriginalPrice(plan?.original_price, price);
  return {
    price,
    originalPrice,
    hasDiscount: originalPrice !== null,
    // Dibulatkan ke bawah supaya "hemat" tidak pernah dilebih-lebihkan.
    discountPercent: originalPrice ? Math.floor(((originalPrice - price) / originalPrice) * 100) : 0,
  };
}
