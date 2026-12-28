import { carsResource } from "../../../resources/carsResource.js";
import { imagesResource } from "../../../resources/imagesResource.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { publicContextService } from "./publicContextService.js";
import { inspectionMode } from "../../../utils/inspectionFiles.js";

const CATALOG_CACHE_TTL_MS = 30_000;
const catalogCache = new Map();
const catalogInFlight = new Map();

export const publicCatalogService = {
  async list({ page = 1, limit = 12, filters = {}, affiliateSlug = "", showroomSlug = "" } = {}, options = {}) {
    const normalizedAffiliateSlug = normalizeSlug(affiliateSlug);
    const normalizedShowroomSlug = normalizeSlug(showroomSlug);
    let affiliateSellerUserId = null;
    // Katalog affiliate/marketing SENGAJA tetap disaring per akun
    // (seller_user_id), bukan per cabang -- program afiliasi memang
    // dirancang berlaku lintas semua cabang milik satu akun (lihat
    // keputusan cakupan v1 di plan fitur Multi-Cabang), jadi kode ini tidak
    // ikut diubah ke showroom_id.
    let showroomId = null;

    if (normalizedAffiliateSlug) {
      const context = await publicContextService.activateAffiliateBySlug(normalizedAffiliateSlug, options);
      if (!context) {
        return { cars: [], meta: {} };
      }

      affiliateSellerUserId = context.sellerUserId;
    }

    if (normalizedShowroomSlug) {
      const context = await publicContextService.activateShowroomBySlug(normalizedShowroomSlug, options);
      if (!context) {
        return { cars: [], meta: {} };
      }

      // Sebelumnya context.sellerUserId (akun) -- begitu satu akun bisa
      // punya banyak cabang (fitur Multi-Cabang), dua slug cabang berbeda
      // milik akun yang sama akan menampilkan katalog yang identik kalau
      // masih disaring per akun. Katalog showroom langsung (bukan lewat
      // link marketing) harus per CABANG, jadi disaring pakai id showroom
      // itu sendiri.
      showroomId = context.id;
    }

    const scopedFilters = catalogRequestFilters({ page, limit, filters, sellerUserId: affiliateSellerUserId, showroomId });

    const requestFilters = (affiliateSellerUserId || showroomId)
      ? scopedFilters
      : publicContextService.applyCatalogFilters(scopedFilters);
    const cacheKey = catalogCacheKey({
      affiliateSlug: normalizedAffiliateSlug,
      showroomSlug: normalizedShowroomSlug,
      filters: requestFilters,
    });
    const cached = readCatalogCache(cacheKey);

    if (cached) {
      return cached;
    }

    const pending = catalogInFlight.get(cacheKey);
    if (pending) {
      return pending;
    }

    const request = carsResource.list(requestFilters, options)
      .then((data) => {
        catalogCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
        });
        return data;
      });

    // Route preload requests remain abortable. Calls without a route signal
    // can still share one in-flight request, such as repeated load-more taps.
    if (!options.signal) {
      catalogInFlight.set(cacheKey, request);
      request.then(
        () => catalogInFlight.delete(cacheKey),
        () => catalogInFlight.delete(cacheKey)
      );
    }

    return request;
  },

  async detail(carId, options = {}) {
    let scopedSellerUserId = null;
    let scopedShowroomId = null;

    if (options.affiliateSlug) {
      const context = await publicContextService.activateAffiliateBySlug(options.affiliateSlug, options);
      if (!context) {
        return null;
      }

      // Tetap per akun (lihat catatan yang sama di list()) -- program
      // afiliasi berlaku lintas semua cabang.
      scopedSellerUserId = context.sellerUserId;
    }

    if (options.showroomSlug) {
      const context = await publicContextService.activateShowroomBySlug(options.showroomSlug, options);
      if (!context) {
        return null;
      }

      // Per CABANG (id showroom itu sendiri), bukan per akun -- lihat
      // catatan yang sama di list().
      scopedShowroomId = context.id;
    }

    let car = null;

    try {
      car = await carsResource.detail(carId, options);
    } catch (error) {
      if (error.status === 404) {
        return null;
      }

      throw error;
    }

    if (!car) {
      return null;
    }

    if (scopedSellerUserId && Number(car.seller_user_id) !== Number(scopedSellerUserId)) {
      return null;
    }

    if (scopedShowroomId && Number(car.showroom_id) !== Number(scopedShowroomId)) {
      return null;
    }

    // Policy publik hanya membuka galeri dan laporan inspeksi untuk listing
    // yang sedang `published`. `view_sold` tetap boleh tampil di katalog dan
    // detail, tetapi jangan memicu request publik yang memang akan ditolak
    // 403; cover image dari payload katalog tetap dipakai oleh halaman detail.
    const extras = carDetailExtras(car);
    const [imagesResult, inspectionResult, filesResult] = await Promise.allSettled([
      extras.images ? imagesResource.listByCar(carId, options) : Promise.resolve([]),
      extras.inspection ? inspectionsResource.byCar(carId, options) : Promise.resolve(null),
      extras.inspectionFiles ? inspectionsResource.files(carId, options) : Promise.resolve(null),
    ]);

    const images = imagesResult.status === "fulfilled" ? imagesResult.value : [];
    const inspection = inspectionResult.status === "fulfilled" ? inspectionResult.value : null;
    const inspectionFiles = filesResult.status === "fulfilled" ? filesResult.value?.files ?? [] : [];

    return {
      car: {
        ...car,
        images: images.length ? images : car.images ?? [],
      },
      images,
      inspection,
      inspectionFiles,
    };
  },
};

/**
 * Filter permintaan daftar mobil katalog. Dipakai juga oleh permintaan awal
 * (publicInitialFetch.js), jadi keduanya meminta alamat yang persis sama.
 */
export function catalogRequestFilters({ page = 1, limit = 12, filters = {}, sellerUserId = null, showroomId = null } = {}) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([key, value]) => key !== "brand_names" && value !== "" && value !== null && value !== undefined)
  );
  // Filter Merek dijalankan di server: beberapa merek dikirim dipisah koma.
  const brandNames = Array.isArray(filters.brand_names)
    ? [...new Set(filters.brand_names.map((name) => String(name ?? "").trim()).filter(Boolean))]
    : [];
  if (brandNames.length) {
    cleanFilters.brand_names = brandNames.join(",");
  }

  const scopedFilters = {
    page: positiveInteger(page, 1),
    limit: positiveInteger(limit, 12),
    ...cleanFilters,
    listing_status: "published",
  };

  if (sellerUserId) {
    scopedFilters.seller_user_id = sellerUserId;
  } else if (showroomId) {
    scopedFilters.showroom_id = showroomId;
  }
  return scopedFilters;
}

/**
 * Policy publik hanya membuka galeri dan laporan inspeksi untuk listing yang
 * sedang `published`; laporan inspeksi hanya bila ringkasannya ada.
 */
export function carDetailExtras(car) {
  const isPublished = String(car?.listing_status ?? "").toLowerCase() === "published";
  const hasInspectionSummary = ["partial", "completed"].includes(
    String(car?.inspection_summary_status ?? "").toLowerCase(),
  );
  // Upload Inspeksi: yang diambil hanya versi yang dipilih showroom.
  const uploadMode = inspectionMode(car?.inspection_mode) === "upload";
  return {
    images: isPublished,
    inspection: isPublished && !uploadMode && hasInspectionSummary,
    inspectionFiles: isPublished && uploadMode && Number(car?.inspection_file_count ?? 0) > 0,
  };
}

function normalizeSlug(value) {
  return String(value ?? "").trim().toLowerCase();
}

function positiveInteger(value, fallback) {
  const normalized = Number(value);
  return Number.isFinite(normalized) && normalized > 0 ? Math.floor(normalized) : fallback;
}

function catalogCacheKey({ affiliateSlug = "", showroomSlug = "", filters = {} } = {}) {
  return JSON.stringify({
    affiliateSlug,
    showroomSlug,
    filters: stableValue(filters),
  });
}

function stableValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => stableValue(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stableValue(value[key])])
    );
  }

  return value;
}

function readCatalogCache(cacheKey) {
  const entry = catalogCache.get(cacheKey);

  if (!entry) {
    return null;
  }

  if (entry.expiresAt <= Date.now()) {
    catalogCache.delete(cacheKey);
    return null;
  }

  return entry.data;
}
