/**
 * Batas marketing aktif per paket ("Batasi jumlah marketing" di Master
 * Harga). null = tanpa batas, 0 = paket tanpa marketing aktif, n = maksimal n
 * marketing aktif. Disalin ke showroom saat memilih paket
 * (selected_plan_marketing_limit) dan ditegakkan di server
 * (AffiliateService::ensureMarketingQuotaAvailable()). Marketing nonaktif
 * tidak dihitung.
 */
export const MAX_MARKETING_LIMIT = 999;

export function normalizeMarketingLimit(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_MARKETING_LIMIT) : null;
}

/** Teks singkat untuk tabel dan ringkasan paket: "Maks 3 aktif". */
export function marketingLimitText(value) {
  const limit = normalizeMarketingLimit(value);
  if (limit === null) {
    return "Tanpa batas";
  }
  return limit === 0 ? "Tidak termasuk" : `Maks ${limit} aktif`;
}

/** Baris kartu paket, atau "" untuk paket tanpa batas: "Maks 3 marketing aktif". */
export function marketingLimitLine(value) {
  const limit = normalizeMarketingLimit(value);
  if (limit === null) {
    return "";
  }
  return limit === 0 ? "Tidak termasuk marketing" : `Maks ${limit} marketing aktif`;
}
