import { adminMasterService } from "../../../admin/services/adminMasterService.js";
import { activeSubscriptionPlans } from "../../services/subscriptionPricing.js";
import { landingPricingCardsMarkup } from "./markup.js";

/**
 * Mengisi kisi harga (#ck_harga_grid) dengan paket aktif dari Master Harga.
 * Dipakai landing dan halaman Produk, jadi harga di kedua halaman selalu sama.
 *
 * @param {HTMLElement} akar Akar halaman yang memuat #ck_harga_grid.
 * @param {object} rute Tujuan tautan (bangunRute).
 * @param {() => boolean} masihTampil false kalau halamannya sudah ditinggal
 *   selagi harga dimuat; hasilnya lalu dibuang.
 */
export async function muatHargaPaket(akar, rute, masihTampil = () => true) {
  let plans = [];
  let error = false;
  try {
    const master = await adminMasterService.getPricingMaster();
    plans = activeSubscriptionPlans(master?.data?.plans);
  } catch {
    error = true;
  }

  if (!masihTampil()) {
    return;
  }
  const grid = akar?.querySelector("#ck_harga_grid");
  if (!grid) {
    return;
  }
  grid.innerHTML = landingPricingCardsMarkup(plans, rute, error ? { error: true } : {});
  grid.setAttribute("aria-busy", "false");
}
