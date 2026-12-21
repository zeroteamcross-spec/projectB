import { lazyPage } from "../../../core/lazyPage.js";

/**
 * Halaman login yang kodenya diunduh terpisah, baru saat dibuka (A3 audit
 * kecepatan 2026-12-18). Katalog showroom dan detail mobil mengunduh login
 * pembeli lebih awal saat browser senggang (route.prefetch di
 * modules/public/routes.js), jadi tombol "Masuk" tetap langsung terbuka.
 *
 * Dipakai bersama oleh modules/auth/routes.js dan modules/public/routes.js.
 */
export const GoogleLoginPage = lazyPage(() => import("./googleLoginPage.js"), "GoogleLoginPage");
export const GoogleLoginChooserPage = lazyPage(() => import("./googleLoginChooserPage.js"), "GoogleLoginChooserPage");
export const GoogleLoginCompletePage = lazyPage(() => import("./googleLoginCompletePage.js"), "GoogleLoginCompletePage");
export const RoleSpecificLoginPage = lazyPage(() => import("./roleSpecificLoginPage.js"), "RoleSpecificLoginPage");
