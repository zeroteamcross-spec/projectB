import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { carsResource } from "../../../resources/carsResource.js";
import { imagesResource } from "../../../resources/imagesResource.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { getLastViewedPublicContextPath } from "../../../utils/lastViewedPublicContext.js";
import { carDetailExtras, catalogRequestFilters } from "./publicCatalogService.js";

/**
 * Permintaan awal halaman pertama (audit buyer 2026-12-23, A). Dulu data
 * showroom, daftar mobil, dan detail mobil baru diminta sesudah cek login
 * selesai, berurutan. Di sini permintaan yang PASTI diminta halaman itu
 * dikirim bersamaan dengan cek login. Hanya membaca (GET): tidak mengubah
 * konteks showroom/marketing, tidak menyimpan apa pun. Halaman tetap memanggil
 * semuanya seperti biasa dan mendapat jawaban yang sudah tiba (apiClient
 * beginBoot()). Gagal di sini tidak apa-apa: halaman meminta ulang sendiri.
 */

const quiet = (promise) => promise.catch(() => null);

function slugOf(value) {
  return String(value ?? "").trim().toLowerCase();
}

/** Data showroom /{showroom}. */
export function earlyShowroom(slug) {
  const value = slugOf(slug);
  return value ? quiet(showroomsResource.validateSlug(value)) : Promise.resolve(null);
}

/** Data marketing /{showroom}/{marketing}. */
export function earlyMarketing(showroomSlug, marketingSlug) {
  const code = slugOf(marketingSlug);
  return code
    ? quiet(affiliatesResource.validateReferralCode(code, { showroomSlug: slugOf(showroomSlug) }))
    : Promise.resolve(null);
}

/** Halaman 1 katalog showroom: data showroom, lalu 12 mobil terbarunya. */
export function earlyShowroomCatalog(slug) {
  return earlyShowroom(slug).then((result) => {
    const showroomId = Number(result?.showroom?.id ?? 0);
    if (!result?.is_valid || !result?.seller_user_id || !showroomId) {
      return null;
    }
    return quiet(carsResource.list(catalogRequestFilters({ page: 1, limit: 12, showroomId })));
  });
}

/** Halaman 1 katalog marketing: data marketing, lalu mobil showroom-nya. */
export function earlyMarketingCatalog(showroomSlug, marketingSlug) {
  return earlyMarketing(showroomSlug, marketingSlug).then((result) => {
    const sellerUserId = Number(result?.seller_user_id ?? 0);
    if (!result?.is_valid || !result?.affiliate_id || !sellerUserId) {
      return null;
    }
    return quiet(carsResource.list(catalogRequestFilters({ page: 1, limit: 12, sellerUserId })));
  });
}

/** Detail mobil: datanya, lalu foto dan laporan inspeksinya bila dibuka untuk publik. */
export function earlyCarDetail(carId) {
  const id = String(carId ?? "").trim();
  if (!/^\d+$/.test(id)) {
    return Promise.resolve(null);
  }
  return quiet(carsResource.detail(id)).then((car) => {
    if (!car) {
      return null;
    }
    const extras = carDetailExtras(car);
    return Promise.all([
      extras.images ? quiet(imagesResource.listByCar(id)) : null,
      extras.inspection ? quiet(inspectionsResource.byCar(id)) : null,
    ]);
  });
}

/**
 * Halaman akun pembeli memakai showroom yang terakhir dilihat
 * (buyerDesignShowroom.js). Showroom akun sebagai cadangan baru diketahui
 * sesudah login, jadi tidak diminta di sini.
 */
export function earlyBuyerShowroom() {
  const [first = ""] = String(getLastViewedPublicContextPath() ?? "").split(/[?#]/, 1)[0].split("/").filter(Boolean);
  if (!first || first === "af" || first === "a") {
    return Promise.resolve(null);
  }
  let slug = first;
  try {
    slug = decodeURIComponent(first);
  } catch (error) {
    // Biarkan apa adanya.
  }
  return earlyShowroom(slug);
}
