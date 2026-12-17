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
