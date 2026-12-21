import { lazyPage } from "../../../core/lazyPage.js";

/**
 * Halaman publik yang jarang menjadi halaman pertama pembeli, sehingga
 * kodenya diunduh terpisah, baru saat dibuka (A3 audit kecepatan
 * 2026-12-18). Katalog showroom dan detail mobil tetap di kode utama karena
 * itulah halaman pertama pembeli; Booking diunduh lebih awal dari keduanya
 * saat browser senggang (route.prefetch di routes.js).
 *
 * Dipakai bersama oleh routes.js dan landingPageRegistry.js, supaya kode
 * yang sudah diunduh lewat salah satunya tidak diunduh lagi.
 */
export const ShowroomRegisterPage = lazyPage(() => import("./showroomRegisterPage.js"), "ShowroomRegisterPage");
export const CarlynkLandingPage = lazyPage(() => import("./carlynkLandingPage.js"), "CarlynkLandingPage");
export const SaasLandingPage = lazyPage(() => import("./saasLandingPage.js"), "SaasLandingPage");
export const AuthLandingPage = lazyPage(() => import("./authLandingPage.js"), "AuthLandingPage");
export const CarlynkProdukPage = lazyPage(() => import("./carlynkProdukPage.js"), "CarlynkProdukPage");
export const FeatureChecklistPage = lazyPage(() => import("./featureChecklistPage.js"), "FeatureChecklistPage");
export const SecurityReportPage = lazyPage(() => import("./securityReportPage.js"), "SecurityReportPage");
export const LegalDocumentPage = lazyPage(() => import("./legalDocumentPage.js"), "LegalDocumentPage");
export const TransactionEntryPage = lazyPage(() => import("./transactionEntryPage.js"), "TransactionEntryPage");
export const TasksPage = lazyPage(() => import("../../admin/pages/tasksPage.js"), "TasksPage");
