/**
 * Batas Slider Showroom (keputusan pemilik produk 2026-12-23): setiap
 * showroom boleh punya 1 slider, apa pun paketnya. Slider tambahan dibeli
 * lewat Add-on Slider, yang boleh dibeli semua paket. Sama dengan
 * App\Modules\Showrooms\Support\ShowroomSliderLimit.
 *
 * Yang dihitung: slider yang belum diarsipkan (tayang, nonaktif, atau
 * terjadwal).
 */
import { activeAddonQuantity } from "./planAddons.js";

/** Slider gratis untuk setiap showroom. */
export const FREE_SLIDER_LIMIT = 1;

/** Baris kartu paket (Langganan, Daftar Showroom): sama untuk semua paket. */
export function sliderPlanLine() {
  return `Bisa pasang ${FREE_SLIDER_LIMIT} slider sendiri`;
}

/** Batas slider showroom ini: slider gratis + Add-on Slider yang aktif. */
export function showroomSliderLimit(showroom) {
  return FREE_SLIDER_LIMIT + activeAddonQuantity(showroom, "slider");
}

/** Ringkasan paket aktif: "Maks 1 slider" / "Maks 3 slider (1 gratis + 2 add-on)". */
export function showroomSliderLimitText(showroom) {
  const addon = activeAddonQuantity(showroom, "slider");
  return addon > 0
    ? `Maks ${FREE_SLIDER_LIMIT + addon} slider (${FREE_SLIDER_LIMIT} gratis + ${addon} add-on)`
    : `Maks ${FREE_SLIDER_LIMIT} slider`;
}
