import { currentThemeConfig } from "../../theme/themeRuntime.js";
import { appStore } from "../../state/store.js";
import { PublicCatalogPage } from "./pages/catalogPage.js";
// Landing Carlynk, Landing SaaS, dan Login/Register diunduh terpisah, hanya
// yang dipilih admin (A3 audit kecepatan 2026-12-18). Lihat loadLandingPage.
import { AuthLandingPage, CarlynkLandingPage, SaasLandingPage } from "./pages/lazyPublicPages.js";

export const DEFAULT_LANDING_PAGE = "public.carlynk-landing";

export const LANDING_PAGE_OPTIONS = Object.freeze([
  {
    name: "public.carlynk-landing",
    label: "Landing Carlynk",
    path: "/carlynk-landing",
    description: "Halaman marketing Carlynk mengikuti berkas desain, menyasar pemilik showroom.",
    page: CarlynkLandingPage,
  },
  {
    name: "public.saas-landing",
    label: "Landing SaaS Jual Beli Mobil",
    path: "/saas-landing",
    description: "Halaman marketing SaaS untuk showroom, marketing, dan buyer.",
    page: SaasLandingPage,
  },
  {
    name: "public.catalog-alias",
    label: "Katalog Mobil Publik",
    path: "/public",
    description: "Halaman katalog mobil lama yang tetap tersedia di #/public.",
    page: PublicCatalogPage,
  },
  {
    name: "public.auth-landing",
    label: "Login / Register",
    path: "/auth",
    description: "Halaman autentikasi publik untuk buyer, showroom, admin, dan marketing.",
    page: AuthLandingPage,
  },
]);

export function landingPageOptions() {
  return LANDING_PAGE_OPTIONS.map(({ name, label, path, description }) => ({
    name,
    label,
    path,
    description,
  }));
}

export function resolveLandingPageOption(name = "") {
  return LANDING_PAGE_OPTIONS.find((option) => option.name === name)
    ?? LANDING_PAGE_OPTIONS.find((option) => option.name === DEFAULT_LANDING_PAGE);
}

/**
 * Mengunduh kode landing ini bila belum. Katalog sudah ada di kode utama.
 */
export function loadLandingPage(name = "") {
  const page = resolveLandingPageOption(name)?.page;
  return typeof page?.load === "function" ? page.load() : Promise.resolve(page ?? null);
}

export function currentLandingPageName() {
  const workingConfig = appStore.get("working.adminWebConfig.config.data", null);
  const snapshotConfig = appStore.get("snapshot.admin.webConfig.data", null);
  const theme = currentThemeConfig();
  const configured = workingConfig?.landing_page_route_name
    ?? snapshotConfig?.landing_page_route_name
    ?? theme?.landingPage?.routeName
    ?? theme?.landing_page_route_name
    ?? "";

  return resolveLandingPageOption(configured)?.name ?? DEFAULT_LANDING_PAGE;
}
