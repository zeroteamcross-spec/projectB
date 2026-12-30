import { authStore } from "../../../state/authStore.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { carsResource } from "../../../resources/carsResource.js";
import { publicContextService } from "../../public/services/publicContextService.js";
import { buyerDesignContextPath, buyerDesignShowroomSlug } from "../../../utils/buyerDesignShowroom.js";
import { fetchShowroomByContextPath } from "../../../utils/publicContextShowroom.js";

// Data showroom untuk Home mobile (logo header, Koleksi Terbaru, tombol
// Pesan): showroom yang terakhir dilihat, lihat buyerDesignShowroom.js. Sengaja hanya MEMBACA lewat validateSlug, tanpa
// activateShowroomBySlug(): mengaktifkan showroom mengosongkan konteks
// affiliate yang sedang aktif, dan itu mengubah atribusi marketing buyer.
let cachedSlug = "";
let cachedPromise = null;

export function buyerHomeShowroomSlug() {
  return buyerDesignShowroomSlug(authStore.user());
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
        ...showroomInfo(result.showroom),
        whatsapp: String(result.contact_whatsapp ?? result.showroom.phone_number ?? result.seller?.phone_number ?? "").trim(),
      };
    })
    .catch(() => {
      cachedPromise = null;
      return null;
    });
  return cachedPromise;
}

/** Isi kartu Info Showroom di Beranda (ShowroomInfoCard): ikon, telepon, alamat, kota, sosial media. */
function showroomInfo(showroom) {
  return {
    iconUrl: String(showroom?.icon_url ?? "").trim(),
    phone: String(showroom?.phone_number ?? "").trim(),
    address: String(showroom?.address ?? "").trim(),
    cityName: String(showroom?.city_name ?? "").trim(),
    socials: {
      instagram_url: String(showroom?.instagram_url ?? "").trim(),
      facebook_url: String(showroom?.facebook_url ?? "").trim(),
      youtube_url: String(showroom?.youtube_url ?? "").trim(),
      tiktok_url: String(showroom?.tiktok_url ?? "").trim(),
    },
  };
}

let headerPath = "";
let headerPromise = null;

/**
 * Showroom untuk tampilan header buyer (logo, nama, warna): mengikuti
 * showroom yang dibuka, siapa pun yang login (buyerDesignContextPath).
 * Showroom milik akun hanya cadangan.
 */
export async function loadBuyerHeaderShowroom() {
  const path = buyerDesignContextPath(authStore.user());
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
        ...showroomInfo(showroom),
      })
      .catch(() => {
        headerPromise = null;
        return null;
      });
  }
  return (await headerPromise) ?? loadBuyerHomeShowroom();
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

/** Buka detail mobil dari Home/Favorit lewat showroom (dan marketing) yang benar. */
export async function openBuyerCarDetail(router, car) {
  if (!car?.id) {
    return;
  }
  const openedFrom = window.location.pathname;
  await publicContextService.restoreLastViewedMarketing();
  // Buyer sudah pindah halaman selagi kode marketing diperiksa: jangan ditarik balik.
  if (window.location.pathname === openedFrom) {
    router?.navigate(publicContextService.carDetailPathFor(car));
  }
}

export async function resolveBuyerWhatsAppTarget() {
  await publicContextService.restoreLastViewedMarketing();
  // Konteks yang sudah aktif (marketing/showroom yang dibuka buyer) tetap
  // didahulukan, sama seperti tombol WhatsApp di detail mobil.
  if (publicContextService.activeAffiliate() || publicContextService.activeShowroom()) {
    return publicContextService.resolveWhatsAppTarget(null);
  }
  const showroom = await loadBuyerHomeShowroom();
  if (showroom?.whatsapp) {
    return { phone: showroom.whatsapp, label: showroom.name ? `Showroom ${showroom.name}` : "Showroom", showroomSlug: showroom.slug ?? "" };
  }
  return publicContextService.resolveWhatsAppTarget(null);
}
