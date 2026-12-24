import { NotificationsPage } from "../notifications/pages/notificationsPage.js";
import { PartnerCommissionsPage } from "./pages/partnerCommissionsPage.js";
import { PartnerHomePage } from "./pages/partnerHomePage.js";
import { PartnerLoginPage } from "./pages/partnerLoginPage.js";
import { PartnerProfilePage } from "./pages/partnerProfilePage.js";
import { PartnerShowroomsPage } from "./pages/partnerShowroomsPage.js";
import { PartnerSignupPage } from "./pages/partnerSignupPage.js";
import { PartnerToolsPage } from "./pages/partnerToolsPage.js";
import { PARTNER_ROLE } from "./services/partnerService.js";

/**
 * Mitra Carlynk (role partner), di host Mitra (mitra.carlynk.id).
 *
 * Nama rute diawali "partner." supaya semuanya tampil di kolom HP
 * (layout/mobileFrame.js). Login dan formulir daftar terbuka untuk tamu:
 * formulir daftar dibuka sebelum akunnya ada (cookie pendaftaran Google).
 *
 * Path ditulis apa adanya (bukan konstanta): server membaca path di berkas
 * ini untuk mencadangkan kata "mitra" dari slug showroom
 * (SystemRouteSlugRegistry::frontendRoutePaths()).
 */
export const partnerRoutes = [
  {
    name: "partner.login",
    path: "/login/mitra",
    shell: "public",
    role: "public",
    page: PartnerLoginPage,
    workingStateKey: null,
  },
  {
    name: "partner.signup",
    path: "/mitra/daftar",
    shell: "public",
    role: "public",
    page: PartnerSignupPage,
    workingStateKey: null,
  },
  {
    name: "partner.home",
    path: "/mitra",
    shell: "public",
    role: PARTNER_ROLE,
    page: PartnerHomePage,
    workingStateKey: null,
  },
  {
    name: "partner.showrooms",
    path: "/mitra/showroom",
    shell: "public",
    role: PARTNER_ROLE,
    page: PartnerShowroomsPage,
    workingStateKey: null,
  },
  {
    name: "partner.commissions",
    path: "/mitra/komisi",
    shell: "public",
    role: PARTNER_ROLE,
    page: PartnerCommissionsPage,
    workingStateKey: null,
  },
  {
    // Tools Mitra: pesan WA, gambar promosi, QR, halaman promosi, komisi per paket.
    name: "partner.tools",
    path: "/mitra/tools",
    shell: "public",
    role: PARTNER_ROLE,
    page: PartnerToolsPage,
    workingStateKey: null,
  },
  {
    name: "partner.notifications",
    path: "/mitra/notifikasi",
    shell: "public",
    role: PARTNER_ROLE,
    // Halaman notifikasi bersama; tampilan Mitra dipilih dari peran akun.
    page: NotificationsPage,
    workingStateKey: "notifications",
  },
  {
    name: "partner.profile",
    path: "/mitra/profil",
    shell: "public",
    role: PARTNER_ROLE,
    page: PartnerProfilePage,
    workingStateKey: null,
  },
];
