import { formatCurrency } from "../../utils/formatCurrency.js";
import { planPriceView } from "../../utils/planPrice.js";

/**
 * Baris harga asli yang dicoret (+ "Hemat 40%") di kartu paket Master Harga.
 * Mengembalikan null kalau paket tidak punya diskon, jadi aman dipakai
 * langsung di append(...[node].filter(Boolean)).
 */
export function PlanOriginalPrice(plan, { id = "" } = {}) {
  const view = planPriceView(plan);
  if (!view.hasDiscount) {
    return null;
  }

  const line = document.createElement("p");
  if (id) {
    line.id = id;
  }
  line.className = "flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500";

  const label = document.createElement("span");
  label.className = "sr-only";
  label.textContent = "Harga asli";
  const struck = document.createElement("s");
  struck.textContent = formatCurrency(view.originalPrice);
  line.append(label, struck);

  if (view.discountPercent >= 1) {
    const saving = document.createElement("span");
    saving.className = "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700";
    saving.textContent = `Hemat ${view.discountPercent}%`;
    line.append(saving);
  }

  return line;
}
