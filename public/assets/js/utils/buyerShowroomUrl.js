import { appStore } from "../state/store.js";
import { buyerDesignContextPath } from "./buyerDesignShowroom.js";

export const BUYER_SHOWROOM_URL_STORAGE_KEY = "projectB:buyer:showroom-url";

export function buyerShowroomCatalogUrlFromSlug(slug) {
  const value = String(slug ?? "").trim();
  return value ? `/${encodeURIComponent(value)}` : "";
}

export function persistBuyerShowroomUrl(user) {
  const url = user?.role === "buyer"
    ? buyerShowroomCatalogUrlFromSlug(user.home_showroom_slug)
    : "";

  // Hapus nilai lama dari versi yang pernah menyimpannya di sini; alamat
  // Katalog sekarang dihitung langsung di getBuyerShowroomCatalogUrl().
  if (typeof window !== "undefined") {
    try {
      window.localStorage?.removeItem(BUYER_SHOWROOM_URL_STORAGE_KEY);
    } catch (error) {
      // Storage can be unavailable in private browsing or restricted contexts.
    }
  }

  return url;
}

export function getBuyerShowroomCatalogUrl() {
  const user = appStore.get("auth.user", null);
  if (user?.role !== "buyer") {
    return "";
  }

  const customDomainSlug = typeof window === "undefined"
    ? ""
    : String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__ ?? "").trim();
  if (customDomainSlug) {
    return "/";
  }

  // Showroom (atau tautan marketing) yang terakhir dilihat; showroom milik
  // akun hanya cadangan. Lihat buyerDesignShowroom.js.
  return buyerDesignContextPath(user) || "/public";
}
