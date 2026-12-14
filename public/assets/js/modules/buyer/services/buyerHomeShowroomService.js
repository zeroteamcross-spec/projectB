import { authStore } from "../../../state/authStore.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { carsResource } from "../../../resources/carsResource.js";
import { publicContextService } from "../../public/services/publicContextService.js";
import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "../../../utils/lastViewedPublicContext.js";
import { fetchShowroomByContextPath } from "../../../utils/publicContextShowroom.js";

// Data showroom "rumah" buyer untuk Home mobile (logo header, Koleksi
// Terbaru, tombol Pesan). Sengaja hanya MEMBACA lewat validateSlug, tanpa
// activateShowroomBySlug(): mengaktifkan showroom mengosongkan konteks
// affiliate yang sedang aktif, dan itu mengubah atribusi marketing buyer.
let cachedSlug = "";
let cachedPromise = null;

export function buyerHomeShowroomSlug() {
  return String(authStore.user()?.home_showroom_slug || publicContextService.customDomainShowroomSlug() || "")
    .trim()
    .toLowerCase();
}

export function loadBuyerHomeShowroom({ signal } = {}) {
  const slug = buyerHomeShowroomSlug();
  if (!slug) {
    return Promise.resolve(null);
  }
  if (cachedSlug === slug && cachedPromise) {
    return cachedPromise;
  }

  cachedSlug = slug;
  cachedPromise = showroomsResource.validateSlug(slug, { signal })
    .then((result) => {
      if (!result?.is_valid || !result?.showroom) {
        return null;
      }
      return {
        slug,
        id: Number(result.showroom.id ?? 0),
        name: String(result.showroom.name ?? "").trim(),
        logoUrl: String(result.showroom.header_logo_url ?? "").trim(),
        headerColor: String(result.showroom.header_color ?? "").trim(),
        whatsapp: String(result.contact_whatsapp ?? result.showroom.phone_number ?? result.seller?.phone_number ?? "").trim(),
      };
    })
    .catch(() => {
      cachedPromise = null;
      return null;
    });
  return cachedPromise;
}

let headerPath = "";
let headerPromise = null;

/**
 * Showroom untuk tampilan header buyer (logo, nama, warna). Buyer yang akunnya
 * belum punya showroom memakai showroom yang terakhir dibuka di perangkat ini,
 * sama dengan tujuan menu Katalog (getBuyerShowroomCatalogUrl). Sengaja
 * terpisah dari loadBuyerHomeShowroom(): Koleksi Terbaru dan tujuan WhatsApp
 * tetap hanya mengikuti showroom milik akun.
 */
export async function loadBuyerHeaderShowroom() {
  if (buyerHomeShowroomSlug()) {
    return loadBuyerHomeShowroom();
  }

  const path = publicContextPathFromRedirect(getLastViewedPublicContextPath());
  if (!path) {
    return null;
  }
  if (headerPath !== path || !headerPromise) {
    headerPath = path;
    headerPromise = fetchShowroomByContextPath(path)
      .then((showroom) => showroom && {
        slug: String(showroom.slug ?? ""),
        id: Number(showroom.id ?? 0),
        name: String(showroom.name ?? "").trim(),
        logoUrl: String(showroom.header_logo_url ?? "").trim(),
        headerColor: String(showroom.header_color ?? "").trim(),
      })
      .catch(() => {
        headerPromise = null;
        return null;
      });
  }
  return headerPromise;
}

export async function loadBuyerLatestCars({ limit = 4, signal } = {}) {
  const showroom = await loadBuyerHomeShowroom({ signal });
  if (!showroom?.id) {
    return { cars: [], showroom };
  }
  // Urutan default API adalah id terbaru lebih dulu.
  const result = await carsResource.list({ limit, showroom_id: showroom.id, listing_status: "published" }, { signal });
  return { cars: result?.cars ?? [], showroom };
}

export async function resolveBuyerWhatsAppTarget() {
  // Konteks yang sudah aktif (marketing/showroom yang dibuka buyer) tetap
  // didahulukan, sama seperti tombol WhatsApp di detail mobil.
  if (publicContextService.activeAffiliate() || publicContextService.activeShowroom()) {
    return publicContextService.resolveWhatsAppTarget(null);
  }
  const showroom = await loadBuyerHomeShowroom();
  if (showroom?.whatsapp) {
    return { phone: showroom.whatsapp, label: showroom.name ? `Showroom ${showroom.name}` : "Showroom" };
  }
  return publicContextService.resolveWhatsAppTarget(null);
}
