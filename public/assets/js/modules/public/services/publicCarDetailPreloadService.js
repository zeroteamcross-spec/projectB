import { appStore } from "../../../state/store.js";
import { publicCatalogService } from "./publicCatalogService.js";
import { afterVisibleImages } from "../../../utils/afterVisibleImages.js";

const PRELOAD_INTERVAL_MS = 500;
// Hanya mobil teratas yang paling mungkin dibuka. Dulu semua mobil di katalog
// dimuat satu per satu, jadi jaringan sibuk 15-24 detik (audit buyer
// 2026-12-23, B).
export const CAR_DETAIL_PRELOAD_LIMIT = 4;

let queue = [];
let queuedIds = new Set();
let loadedIds = new Set();
let detailsById = new Map();
let inFlightById = new Map();
let timer = null;
let isLoading = false;

export const publicCarDetailPreloadService = {
  /**
   * `root`: halaman katalog. Pemuatan baru mulai sesudah foto yang terlihat
   * di halaman itu tampil.
   */
  enqueueCars(cars = [], options = {}) {
    const affiliateSlug = String(options.affiliateSlug ?? "").trim();
    const showroomSlug = String(options.showroomSlug ?? "").trim();
    const items = (Array.isArray(cars) ? cars : []).slice(0, CAR_DETAIL_PRELOAD_LIMIT);

    items.forEach((car) => {
      const id = normalizeId(car?.id);

      if (!id || queuedIds.has(id) || loadedIds.has(id) || cachedDetail(id)) {
        return;
      }

      queuedIds.add(id);
      queue.push({ id, affiliateSlug, showroomSlug });
    });

    afterVisibleImages(options.root).then(scheduleNext);
  },

  async detailOrFetch(carId, options = {}) {
    const id = normalizeId(carId);
    const cached = cachedDetail(id);

    if (cached) {
      patchWorkingIfActive(id, cached);
      return cached;
    }

    const detail = await fetchDetailOnce(id, carId, options);
    loadedIds.add(id);
    rememberDetail(id, detail);
    patchWorkingIfActive(id, detail);
    return detail;
  },
};

function scheduleNext() {
  if (timer || isLoading || queue.length === 0) {
    return;
  }

  timer = window.setTimeout(() => {
    timer = null;
    void loadNext();
  }, PRELOAD_INTERVAL_MS);
}

async function loadNext() {
  if (isLoading || queue.length === 0) {
    scheduleNext();
    return;
  }

  const item = queue.shift();
  queuedIds.delete(item.id);

  if (loadedIds.has(item.id) || cachedDetail(item.id)) {
    scheduleNext();
    return;
  }

  isLoading = true;

  try {
    if (item.affiliateSlug && !isCurrentAffiliateRoute(item.affiliateSlug)) {
      return;
    }

    if (item.showroomSlug && !isCurrentShowroomRoute(item.showroomSlug)) {
      return;
    }

    const detail = await fetchDetailOnce(item.id, item.id, {
      affiliateSlug: item.affiliateSlug,
      showroomSlug: item.showroomSlug,
    });
    loadedIds.add(item.id);
    rememberDetail(item.id, detail);
    patchWorkingIfActive(item.id, detail);
  } catch (error) {
    // Background preload must not interrupt catalog interaction.
  } finally {
    isLoading = false;
    scheduleNext();
  }
}

function fetchDetailOnce(id, carId, options = {}) {
  if (inFlightById.has(id)) {
    return inFlightById.get(id);
  }

  const request = publicCatalogService.detail(carId, options)
    .finally(() => {
      inFlightById.delete(id);
    });

  inFlightById.set(id, request);
  return request;
}

function rememberDetail(id, detail) {
  if (!id || !detail) {
    return;
  }

  loadedIds.add(id);
  detailsById.set(id, detail);
}

function cachedDetail(id) {
  if (!id) {
    return null;
  }

  return detailsById.get(id) ?? null;
}

function patchWorkingIfActive(id, detail) {
  if (!id || !detail) {
    return;
  }

  const route = appStore.get("app.currentRoute", null);
  const activeId = normalizeId(route?.params?.id);
  const routeName = String(route?.name ?? "");

  if (activeId !== id || !routeName.includes("car-detail")) {
    return;
  }

  appStore.patchState("working.publicCarDetail.detail", {
    data: detail,
    hydratedAt: Date.now(),
  }, "public:car-detail-preload-hit");
}

function normalizeId(value) {
  const id = String(value ?? "").trim();
  return id || "";
}

// Dibaca dari params rute yang sudah dicocokkan (app.currentRoute.params),
// bukan diterka ulang dari string path -- lebih tahan terhadap bentuk URL
// yang berubah (dulu /af/:slug, sekarang /{showroom}/{marketingSlug}) karena
// params selalu diisi Router dari named group yang benar-benar cocok,
// terlepas dari pola URL-nya.
function isCurrentAffiliateRoute(slug) {
  const route = appStore.get("app.currentRoute", null);
  const normalizedSlug = String(slug ?? "").trim().toLowerCase();

  if (!normalizedSlug) {
    return true;
  }

  const name = String(route?.name ?? "");
  if (!name.includes("affiliate")) {
    return false;
  }

  const currentSlug = String(route?.params?.marketingSlug ?? route?.params?.slug ?? "").trim().toLowerCase();
  return currentSlug === normalizedSlug;
}

function isCurrentShowroomRoute(slug) {
  const route = appStore.get("app.currentRoute", null);
  const normalizedSlug = String(slug ?? "").trim().toLowerCase();

  if (!normalizedSlug) {
    return true;
  }

  const name = String(route?.name ?? "");
  if (name.includes("affiliate")) {
    return false;
  }

  const currentSlug = String(route?.params?.slug ?? "").trim().toLowerCase();
  return currentSlug === normalizedSlug;
}
