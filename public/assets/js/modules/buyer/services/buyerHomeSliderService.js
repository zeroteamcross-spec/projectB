import { CacheManager } from "../../../preload/cacheManager.js";
import { slidersResource } from "../../../resources/slidersResource.js";
import { buyerHomeShowroomSlug } from "./buyerHomeShowroomService.js";

// Slider Beranda pembeli. Showroom yang terakhir dilihat pembeli
// (buyerHomeShowroomSlug) boleh punya slider sendiri (Slider Showroom, paket
// "Termasuk Slider Showroom"): kalau ada yang tayang, hanya slider itu yang
// tampil; kalau tidak, Beranda memakai slider Carlynk seperti biasa.
//
// Slider showroom disimpan di browser per showroom, supaya kunjungan
// berikutnya langsung menampilkannya (tanpa sempat menampilkan slider Carlynk
// lalu berganti). Server tetap ditanya setiap kali Beranda dibuka.
const CACHE = new CacheManager({ namespace: "projectB:spa:v1" });
const CACHE_PREFIX = "buyer:showroomSliders:";
const CACHE_TTL_SECONDS = 24 * 60 * 60;
const LIMIT = 5;

export function loadBuyerHomeSliders({ signal } = {}) {
  const slug = buyerHomeShowroomSlug();
  const showroomRequest = slug
    ? slidersResource.publicList({ position: "buyer_home", showroom: slug, limit: LIMIT }, { signal }).catch(() => null)
    : Promise.resolve(null);

  return Promise.all([
    showroomRequest,
    slidersResource.publicList({ position: "public_home", limit: LIMIT }, { signal }).catch(() => null),
    slidersResource.publicList({ position: "landing_hero", limit: LIMIT }, { signal }).catch(() => null),
  ]).then(([showroom, publicHome, landingHero]) => {
    const showroomSliders = (showroom?.sliders ?? []).filter(Boolean).slice(0, LIMIT);
    if (slug && showroom) {
      rememberShowroomSliders(slug, showroomSliders);
    }
    if (showroomSliders.length) {
      return { sliders: showroomSliders, meta: { source: "showroom", showroom: slug } };
    }
    return {
      sliders: [...(publicHome?.sliders ?? []), ...(landingHero?.sliders ?? [])].slice(0, LIMIT),
      meta: { source: "carlynk", showroom: slug, positions: ["public_home", "landing_hero"] },
    };
  });
}

/**
 * Slider showroom dari kunjungan sebelumnya untuk showroom ini; [] bila
 * showroom itu tidak punya slider tayang atau belum pernah dimuat.
 */
export function rememberedShowroomSliders(slug = buyerHomeShowroomSlug()) {
  if (!slug) {
    return [];
  }
  const cached = CACHE.read(`${CACHE_PREFIX}${slug}`);
  return Array.isArray(cached?.data) ? cached.data.filter(Boolean).slice(0, LIMIT) : [];
}

function rememberShowroomSliders(slug, sliders) {
  try {
    if (sliders.length) {
      CACHE.write(`${CACHE_PREFIX}${slug}`, sliders, { ttl: CACHE_TTL_SECONDS });
    } else {
      CACHE.forget(`${CACHE_PREFIX}${slug}`);
    }
  } catch {
    // Penyimpanan browser penuh atau dimatikan: Beranda tetap jalan.
  }
}
