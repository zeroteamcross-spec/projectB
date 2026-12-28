import { activeShowroom } from "../modules/seller/state/activeShowroom.js";
import { SELLER_MENU_LABELS_PATH, menuLabelScope, publishMenuLabels, readCachedMenuSettings } from "../modules/seller/state/sellerMenuLabels.js";
import { applySellerHeaderColor } from "../theme/showroomHeaderColor.js";

const SELLER_ROLES = new Set(["seller", "seller_staff"]);
// Logo header showroom yang sedang dikelola; dibaca header + sidebar dasbor
// lewat sellerShowroomLogoUrl(). Kosong = logo Carlynk seperti biasa.
const BRAND_LOGO_PATH = "runtime.sellerShowroomBrand.logoUrl";
// Ikon persegi showroom (favicon, showrooms.icon_url); dipakai sidebar saat
// diciutkan, karena logo memanjang tidak terbaca di kotak sekecil itu.
const BRAND_ICON_PATH = "runtime.sellerShowroomBrand.iconUrl";

/**
 * Logo yang diunggah showroom di "Showroom Saya", untuk header dan sidebar
 * dasbor showroom. Kosong bila akun ini bukan akun showroom atau showroomnya
 * belum mengunggah logo.
 */
export function sellerShowroomLogoUrl(store) {
  const role = store?.get?.("auth.role", "") || "";
  if (!SELLER_ROLES.has(role)) {
    return "";
  }

  return String(store?.get?.(BRAND_LOGO_PATH, "") ?? "");
}

/**
 * Ikon persegi yang diunggah showroom di "Showroom Saya" (favicon). Kosong
 * bila akun ini bukan akun showroom atau showroomnya belum mengunggah ikon.
 */
export function sellerShowroomIconUrl(store) {
  const role = store?.get?.("auth.role", "") || "";
  if (!SELLER_ROLES.has(role)) {
    return "";
  }

  return String(store?.get?.(BRAND_ICON_PATH, "") ?? "");
}

/**
 * Mewarnai header atas dasbor showroom sesuai warna header
 * showroom yang sedang dikelola, dan memakai logo yang diunggah showroom itu.
 * Showroom dimuat sekali per cabang aktif; setelah seller menyimpan
 * "Showroom Saya", warna dan logo baru langsung dipakai dari data yang baru
 * disimpan (working.sellerShowroom.showroom).
 *
 * Nama menu pilihan showroom dan menu yang disembunyikan (Master Menu,
 * menu_labels + hidden_menus) ikut dipasang dari data showroom yang sama;
 * lihat modules/seller/state/sellerMenuLabels.js.
 */
export function createSellerHeaderColorSync(store) {
  let loadedKey = "";
  let showroomId = null;
  let color = "";
  let logoUrl = "";
  let iconUrl = "";
  let publishQueued = false;

  // Dipanggil dari dalam subscriber store, jadi perubahannya ditunda sampai
  // pemberitahuan store yang sedang berjalan selesai.
  const publishLogo = () => {
    if (publishQueued) {
      return;
    }
    publishQueued = true;
    queueMicrotask(() => {
      publishQueued = false;
      if ((store?.get?.(BRAND_LOGO_PATH, "") ?? "") !== logoUrl) {
        store?.patchState?.(BRAND_LOGO_PATH, logoUrl, "seller:showroom-brand-logo");
      }
      if ((store?.get?.(BRAND_ICON_PATH, "") ?? "") !== iconUrl) {
        store?.patchState?.(BRAND_ICON_PATH, iconUrl, "seller:showroom-brand-icon");
      }
    });
  };

  const sync = () => {
    const role = store?.get?.("auth.role", "") || "";
    const isAuthenticated = Boolean(store?.get?.("auth.isAuthenticated", false));

    if (!isAuthenticated || !SELLER_ROLES.has(role)) {
      loadedKey = "";
      showroomId = null;
      color = "";
      logoUrl = "";
      iconUrl = "";
      applySellerHeaderColor("");
      publishLogo();
      if (store?.get?.(`${SELLER_MENU_LABELS_PATH}.scope`, "")) {
        queueMicrotask(() => publishMenuLabels(store, "", {}));
      }
      return;
    }

    const saved = store?.get?.("working.sellerShowroom.showroom.data", null);
    if (saved && showroomId !== null && Number(saved.id) === showroomId) {
      color = String(saved.header_color ?? "");
      logoUrl = normalizeLogoUrl(saved.header_logo_url);
      iconUrl = normalizeLogoUrl(saved.icon_url);
    }

    const key = menuLabelScope(store);
    if (key !== loadedKey) {
      loadedKey = key;
      // Nama menu dan menu tersembunyi terakhir dari perangkat ini dipakai
      // dulu, lalu diganti data dari server begitu data showroom datang.
      const cached = readCachedMenuSettings(key) ?? { labels: {}, hidden: [] };
      queueMicrotask(() => {
        if (loadedKey === key && store?.get?.(`${SELLER_MENU_LABELS_PATH}.scope`, "") !== key) {
          publishMenuLabels(store, key, cached.labels, cached.hidden);
        }
      });
      activeShowroom.resolveMine()
        .then((showroom) => {
          if (loadedKey !== key) {
            return;
          }
          showroomId = showroom?.id ? Number(showroom.id) : null;
          color = String(showroom?.header_color ?? "");
          logoUrl = normalizeLogoUrl(showroom?.header_logo_url);
          iconUrl = normalizeLogoUrl(showroom?.icon_url);
          applySellerHeaderColor(color);
          publishLogo();
          publishMenuLabels(store, key, showroom?.menu_labels ?? {}, showroom?.hidden_menus ?? []);
        })
        .catch(() => {
          // Gagal memuat (mis. jaringan): coba lagi pada perubahan state berikutnya.
          if (loadedKey === key) {
            loadedKey = "";
          }
        });
    }

    applySellerHeaderColor(color);
    publishLogo();
  };

  const unsubscribe = store?.subscribe?.(sync) ?? null;
  sync();

  return () => {
    unsubscribe?.();
    applySellerHeaderColor("");
    logoUrl = "";
    iconUrl = "";
    publishLogo();
  };
}

function normalizeLogoUrl(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return "";
  }
  if (/^(https?:|data:|blob:)/.test(text) || text.startsWith("/")) {
    return text;
  }

  return `/${text}`;
}
