/**
 * Add-on paket showroom (docs/TUGAS_ADDON_MASTER_HARGA.md): Add-on Listing
 * menambah batas listing mobil, Add-on Marketing menambah batas marketing
 * aktif. Pilihannya diatur Admin di Master Harga (master "pricing.addons");
 * aturan normalisasinya sama dengan App\Modules\Showrooms\Support\AddonCatalog.
 */

export const ADDON_TYPES = ["listing", "marketing"];
export const MAX_ADDON_QUANTITY = 20;

/** "Add-on Listing" / "Add-on Marketing". */
export function addonTypeLabel(type) {
  return type === "marketing" ? "Add-on Marketing" : "Add-on Listing";
}

/** "+20 listing" / "+2 marketing". */
export function addonLabel(type, quantity) {
  return `+${Number(quantity) || 0} ${type === "marketing" ? "marketing" : "listing"}`;
}

/**
 * Pilihan add-on yang sah, urut per jenis lalu jumlah. Pilihan dengan jumlah
 * di luar 1-20, harga negatif, jenis tak dikenal, atau id kembar dibuang.
 */
export function normalizeAddonOptions(options = []) {
  if (!Array.isArray(options)) {
    return [];
  }
  const seen = new Set();
  return options.map((option, index) => {
    const id = String(option?.id ?? "").trim() || `addon_${Date.now()}_${index}`;
    const type = String(option?.type ?? "").trim().toLowerCase();
    const quantity = Math.trunc(Number(option?.quantity));
    const price = Math.round(Number(option?.monthly_price));
    if (seen.has(id) || !ADDON_TYPES.includes(type)
      || !Number.isFinite(quantity) || quantity < 1 || quantity > MAX_ADDON_QUANTITY
      || !Number.isFinite(price) || price < 0) {
      return null;
    }
    seen.add(id);
    return {
      id,
      type,
      quantity,
      monthly_price: price,
      status: option?.status === "inactive" ? "inactive" : "active",
      updated_at: option?.updated_at ?? null,
    };
  }).filter(Boolean).sort((a, b) => (a.type === b.type ? a.quantity - b.quantity : a.type < b.type ? -1 : 1));
}

/** true kalau paket ini boleh membeli add-on jenis ini (centang di form paket). */
export function planAllowsAddon(plan, type) {
  return Boolean(plan?.[`allows_${type}_addon`]);
}

/** Jumlah tambahan dari add-on aktif showroom (subscription_addons), 0 kalau tidak ada. */
export function activeAddonQuantity(showroom, type) {
  const addon = (showroom?.subscription_addons ?? []).find((item) => item?.addon_type === type);
  return addon ? Number(addon.quantity) || 0 : 0;
}

/**
 * Batas paket dari Master Harga, sama dengan ShowroomService::resolveSelectedPlan():
 * null = tanpa batas. Batas marketing 0 = paket tanpa marketing aktif.
 */
export function planLimitFor(plan, type) {
  const raw = type === "marketing" ? plan?.marketing_limit : plan?.listing_limit;
  if (raw === null || raw === undefined || raw === "") {
    return null;
  }
  const value = Math.trunc(Number(raw));
  if (!Number.isFinite(value)) {
    return type === "marketing" ? null : 0;
  }
  return type === "marketing" ? Math.max(0, value) : value;
}

/**
 * Batas setelah ganti ke `plan` dan tagihannya lunas: batas paket baru +
 * add-on yang ikut (yang diperpanjang, kalau paket baru membolehkannya).
 * `addonType` adalah satu jenis dari GET /showrooms/me/addons.
 */
export function limitAfterPlanSwitch(plan, type, addonType) {
  const base = planLimitFor(plan, type);
  if (base === null) {
    return null;
  }
  const renewing = addonType?.current?.renewal_quantity;
  const extra = planAllowsAddon(plan, type) && renewing !== null && renewing !== undefined ? Number(renewing) || 0 : 0;
  return base + extra;
}

/** Jumlah yang dinonaktifkan saat batas turun ke `limit`; 0 kalau tidak ada. */
export function limitExcess(inUse, limit) {
  if (limit === null || limit === undefined || inUse === null || inUse === undefined) {
    return 0;
  }
  return Math.max(0, (Number(inUse) || 0) - (Number(limit) || 0));
}

/**
 * Kalimat peringatan batas turun, tanpa awalan dan titik, atau null kalau
 * tidak ada yang dinonaktifkan. Urutannya sama dengan ShowroomLimitEnforcer.
 */
export function limitDropSentence(type, limit, inUse) {
  const excess = limitExcess(inUse, limit);
  if (excess <= 0) {
    return null;
  }
  if (type === "marketing") {
    return limit > 0
      ? `batas marketing jadi ${limit} aktif, sedangkan sekarang ${inUse} aktif: ${excess} marketing yang paling baru ditambahkan dinonaktifkan otomatis`
      : `paket tidak lagi termasuk marketing aktif: ${excess} marketing dinonaktifkan otomatis`;
  }
  return `batas listing jadi ${limit} mobil, sedangkan sekarang ada ${inUse}: ${excess} mobil diarsipkan otomatis (draf dulu, lalu yang terjual, lalu yang tayang paling baru; mobil yang sedang dipesan pembeli tidak ikut)`;
}
