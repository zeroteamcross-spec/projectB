import { authStore } from "../../../state/authStore.js";
import { affiliateDashboardResource } from "../../../resources/affiliateDashboardResource.js";

/**
 * Showroom untuk header halaman akun marketing: logo, nama, dan warna header
 * rancangan showroom tempat marketing terdaftar, sama dengan header halaman
 * buyer. Datanya dari profil marketing (GET /affiliate/me). Tiap jawaban me()
 * disimpan di sini (lihat affiliateDashboardService.me), jadi berpindah
 * halaman tidak memuat ulang; permintaan yang berjalan bersamaan sudah
 * digabung apiClient.
 */
let cache = { userId: null, showroom: undefined, affiliate: undefined, promise: null };

function currentUserId() {
  return authStore.user()?.id ?? null;
}

export function headerShowroomFromAffiliate(affiliate) {
  const showroom = affiliate?.showroom;
  if (!showroom) {
    return null;
  }
  return {
    id: Number(showroom.id ?? 0),
    slug: String(showroom.slug ?? ""),
    name: String(showroom.name ?? "").trim(),
    logoUrl: String(showroom.header_logo_url ?? "").trim(),
    headerColor: String(showroom.header_color ?? "").trim(),
    // Ikon dan judul tab browser (lihat syncAffiliateTabBranding).
    iconUrl: String(showroom.icon_url ?? "").trim(),
    tabTitle: String(showroom.tab_title ?? "").trim(),
  };
}

export function rememberAffiliateHeaderShowroom(affiliate) {
  cache = { userId: currentUserId(), showroom: headerShowroomFromAffiliate(affiliate), affiliate: affiliate ?? null, promise: null };
}

function cached() {
  return cache.userId === currentUserId() ? cache.showroom : undefined;
}

function load() {
  const known = cached();
  if (known !== undefined) {
    return Promise.resolve(known);
  }
  const userId = currentUserId();
  if (cache.userId === userId && cache.promise) {
    return cache.promise;
  }
  const promise = affiliateDashboardResource.me()
    .then((affiliate) => {
      rememberAffiliateHeaderShowroom(affiliate);
      return cache.showroom;
    })
    .catch(() => {
      if (cache.promise === promise) {
        cache = { userId: null, showroom: undefined, affiliate: undefined, promise: null };
      }
      return null;
    });
  cache = { userId, showroom: undefined, affiliate: undefined, promise };
  return promise;
}

export const affiliateHeaderShowroomSource = { cached, load };

/**
 * Profil marketing (kode marketing, showroom, tanggal bergabung) dari jawaban
 * GET /affiliate/me yang sama dengan header: halaman Profil tidak memintanya
 * lagi. undefined = belum dimuat, null = gagal dimuat.
 */
export function cachedAffiliateProfile() {
  return cache.userId === currentUserId() ? cache.affiliate : undefined;
}

export function loadAffiliateProfile() {
  const known = cachedAffiliateProfile();
  if (known !== undefined) {
    return Promise.resolve(known);
  }
  return load().then(() => cachedAffiliateProfile() ?? null);
}
