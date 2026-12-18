import { headerColorText, headerColorTone, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { loadBuyerHeaderShowroom, loadBuyerHomeShowroom } from "../../buyer/services/buyerHomeShowroomService.js";
import { publicContextService } from "./publicContextService.js";

/**
 * Detail mobil dan Checkout versi HP memakai warna header pilihan showroom
 * untuk tombol dan aksennya. Warna kosong = hijau bawaan (nilai cadangan di
 * CSS masing-masing halaman).
 *
 * Sumbernya showroom yang sedang dibuka. Di alamat tanpa konteks showroom
 * (mis. "/cars/:id" dari Home buyer), dipakai showroom header buyer atau
 * showroom akunnya, hanya bila mobil ini memang miliknya.
 */
export function syncShowroomActionColor(page, car) {
  const active = publicContextService.activeAffiliate() || publicContextService.activeShowroom();
  if (active) {
    applyActionColor(page, active.showroom?.header_color);
    return;
  }

  Promise.all([loadBuyerHeaderShowroom(), loadBuyerHomeShowroom()]).then((showrooms) => {
    const owner = showrooms.find((showroom) => showroom?.id && showroom.id === Number(car?.showroom_id ?? 0));
    applyActionColor(page, owner?.headerColor);
  }).catch(() => {});
}

/**
 * Warna tombol dari warna header showroom tertentu, tanpa mencari showroom
 * dari konteks pembeli -- dipakai pratinjau seller, yang showroom-nya sudah
 * diketahui.
 */
export function applyShowroomActionColor(page, headerColor) {
  applyActionColor(page, headerColor);
}

/** Di warna terang, tulisannya dibuat gelap supaya tetap terbaca. */
function applyActionColor(page, value) {
  const color = normalizeHeaderColor(value);
  if (!page || !color) {
    return;
  }
  page.style.setProperty("--pb-action", color);
  page.style.setProperty("--pb-action-on", headerColorText(color));
  page.style.setProperty("--pb-action-text", headerColorTone(color) === "light" ? "#1f1f1f" : color);
  page.style.setProperty("--pb-action-soft", `color-mix(in srgb, ${color} 7%, #ffffff)`);
}
