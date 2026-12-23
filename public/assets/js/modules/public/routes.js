import { PublicCatalogPage } from "./pages/catalogPage.js";
import { PublicCarDetailPage } from "./pages/carDetailPage.js";
import { LandingPageSwitcher, loadSelectedLandingPage } from "./pages/landingPageSwitcher.js";
import { GoogleLoginPage, RoleSpecificLoginPage } from "../auth/pages/lazyAuthPages.js";
import { publicCatalogService } from "./services/publicCatalogService.js";
import { publicContextService } from "./services/publicContextService.js";
import { publicCarDetailPreloadService } from "./services/publicCarDetailPreloadService.js";
import { slidersResource } from "../../resources/slidersResource.js";
import { adminMasterService } from "../admin/services/adminMasterService.js";
import { affiliatesResource } from "../../resources/affiliatesResource.js";
import { publicReservedRoutePrefixes } from "../../core/publicReservedRouteWords.js";
import { isBuyerAccountReturnPath } from "../../core/roleGuard.js";
import { publicTasksBackupService, publicTasksService } from "./services/publicTasksService.js";
import { detailLoadFailed, listLoadFailed } from "../../utils/pageLoadFailure.js";
import {
  earlyCarDetail,
  earlyMarketing,
  earlyMarketingCatalog,
  earlyShowroom,
  earlyShowroomCatalog,
} from "./services/publicInitialFetch.js";
// Halaman yang kodenya diunduh terpisah saat dibuka (core/lazyPage.js).
import {
  AuthLandingPage,
  CarlynkLandingPage,
  CarlynkProdukPage,
  FeatureChecklistPage,
  LegalDocumentPage,
  SaasLandingPage,
  SecurityReportPage,
  ShowroomRegisterPage,
  TasksPage,
  TransactionEntryPage,
} from "./pages/lazyPublicPages.js";

/**
 * Halaman berikutnya di jalur pembeli (Booking dan login pembeli). Katalog
 * dan detail mobil mengunduh kodenya saat browser senggang, setelah halaman
 * tampil, supaya tombol "Booking" dan "Masuk" tetap langsung terbuka.
 */
const BUYER_NEXT_PAGES = [TransactionEntryPage, GoogleLoginPage];

/**
 * Halaman berikutnya bagi pemilik showroom yang membuka landing atau Produk:
 * Daftar Showroom dan login seller, diunduh dengan cara yang sama.
 */
const OWNER_NEXT_PAGES = [ShowroomRegisterPage, RoleSpecificLoginPage];

export { publicReservedRoutePrefixes };

/**
 * Pola regex untuk rute showroom di root: segmen pertama path yang BUKAN
 * salah satu kata di publicReservedRoutePrefixes. Named group-nya persis
 * seperti yang dihasilkan Router.compile() untuk ":nama" biasa, supaya
 * page/preload di bawah bisa membaca context.params tanpa tahu bedanya.
 */
const ROOT_SLUG_EXCLUSION = `(?!(?:${publicReservedRoutePrefixes.join("|")})(?:/|$))`;

function compileRootSlugPattern(tail = "") {
  return new RegExp(`^/${ROOT_SLUG_EXCLUSION}(?<slug>[^/]+)${tail}$`);
}

/**
 * Kata yang sudah dipakai showroom sendiri persis satu segmen sesudah
 * slug-nya ("/{slug}/cars/:id", "/{slug}/transactions/new", "/{slug}/login")
 * -- dipakai supaya rute marketing-di-root ("/{slug}/{marketingSlug}") tidak
 * pernah menangkap salah satu dari ini sebagai slug marketing. Urutan
 * pendaftaran rute di publicRoutes (showroom lebih dulu) sudah cukup untuk
 * ini, tapi pengecualian di pattern-nya sendiri jaring pengaman kedua --
 * sama seperti ROOT_SLUG_EXCLUSION di atas.
 */
const SHOWROOM_SUBPATH_RESERVED = ["cars", "transactions", "login"];
const SHOWROOM_SUBPATH_EXCLUSION = `(?!(?:${SHOWROOM_SUBPATH_RESERVED.join("|")})(?:/|$))`;

function compileMarketingPattern(tail = "") {
  return new RegExp(`^/${ROOT_SLUG_EXCLUSION}(?<slug>[^/]+)/${SHOWROOM_SUBPATH_EXCLUSION}(?<marketingSlug>[^/]+)${tail}$`);
}

/**
 * Dulu tiap redirect legacy ini adalah halaman sungguhan (PublicCatalogPage
 * dkk dirender langsung di /showrooms/:slug atau /s/:slug). Sekarang alamat
 * kanoniknya pindah ke root ("carlynk.id/{slug}") -- link lama yang sudah
 * terlanjur dibagikan (WhatsApp, bookmark) tetap harus jalan, jadi keduanya
 * dibiarkan hidup tapi cuma sebagai pengalih ke bentuk barunya. Reload penuh
 * (bukan navigasi SPA) sengaja dipakai di sini -- ini jalur lama yang jarang
 * dipakai, jadi kesederhanaan lebih penting daripada menghindari satu kali
 * reload tambahan.
 */
function redirectToPath(path) {
  window.location.replace(path);
  return document.createElement("div");
}

/**
 * Sama seperti redirectToPath(), tapi untuk /af/:slug dan /a/:slug lama --
 * URL itu sendiri tidak membawa nama showroom, jadi harus dicari dulu lewat
 * API sebelum tahu harus redirect ke mana. URL marketing sekarang unik per
 * showroom; tanpa nama showroom server memberi pemilik kode yang paling lama,
 * yaitu pemilik tautan lama ini (AffiliateRepository::findByReferralCode()). Gagal (kode tidak valid/dihapus) jatuh ke
 * halaman utama, bukan dibiarkan diam di URL lama yang sudah tidak berlaku.
 */
function redirectAffiliateLegacyPath(slug, tail = "") {
  affiliatesResource.validateReferralCode(slug)
    .then((result) => {
      const showroomSlug = result?.showroom?.slug;
      window.location.replace(
        showroomSlug
          ? `/${encodeURIComponent(showroomSlug)}/${encodeURIComponent(slug)}${tail}`
          : "/"
      );
    })
    .catch(() => {
      window.location.replace("/");
    });
  return document.createElement("div");
}

export const publicRoutes = [
  {
    name: "public.showroom.catalog",
    path: "/:slug",
    pattern: compileRootSlugPattern(),
    shell: "public",
    page: PublicCatalogPage,
    prefetch: BUYER_NEXT_PAGES,
    workingStateKey: "publicCatalog",
    // Dikirim bersamaan dengan cek login (ProjectBApp.prefetchInitialRoute).
    early: ({ params }) => {
      earlyShowroomCatalog(params.slug);
      earlyCatalogExtras();
    },
    preload: {
      working: [
        {
          key: "catalog",
          loader: ({ params, signal }) => publicCatalogService.list({ page: 1, limit: 12, showroomSlug: params.slug }, { signal }).catch(() => listLoadFailed({ cars: [], meta: {} })),
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
        {
          key: "sliders",
          loader: ({ signal }) => loadPublicLandingSliders(signal),
        },
      ],
    },
  },
  {
    name: "public.showroom.car-detail",
    path: "/:slug/cars/:id",
    pattern: compileRootSlugPattern("/cars/(?<id>[^/]+)"),
    shell: "public",
    page: PublicCarDetailPage,
    prefetch: BUYER_NEXT_PAGES,
    workingStateKey: "publicCarDetail",
    early: ({ params }) => {
      earlyShowroom(params.slug);
      earlyCarDetail(params.id);
    },
    preload: {
      // Ringkasan mobil tampil lebih dulu bila mobilnya ada di 10 mobil
      // terbaru (publicCatalogState.selectedCarSummary). Dimuat sejak awal,
      // bersamaan dengan cek login (ProjectBApp.prefetchInitialRoute).
      snapshot: ["catalog"],
      working: [
        {
          key: "detail",
          loader: ({ params, signal }) => publicCarDetailPreloadService.detailOrFetch(params.id, { signal, showroomSlug: params.slug }).catch(detailLoadFailed),
        },
      ],
    },
  },
  {
    name: "public.showroom.transaction-entry",
    path: "/:slug/transactions/new",
    pattern: compileRootSlugPattern("/transactions/new"),
    shell: "public",
    page: TransactionEntryPage,
    workingStateKey: "transactionEntry",
    early: ({ params, query }) => {
      earlyShowroom(params.slug);
      earlyCarDetail(query.car_id);
    },
    preload: {
      working: [
        {
          key: "detail",
          loader: ({ params, query, signal }) => query.car_id
            ? publicCarDetailPreloadService.detailOrFetch(query.car_id, { signal, showroomSlug: params.slug }).catch(detailLoadFailed)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    // Buyer-only Google login scoped to one showroom, e.g. the "Masuk" link
    // on a catalog page a buyer reached via carlynk.id/<slug>. Login always
    // returns here, to this same showroom, instead of the generic buyer home
    // — and records it as the showroom this buyer belongs to, so a later
    // logout (from any session) returns them here too.
    name: "public.showroom.buyer-login",
    path: "/:slug/login",
    pattern: compileRootSlugPattern("/login"),
    shell: "public",
    load: GoogleLoginPage.load,
    early: ({ params }) => earlyShowroom(params.slug),
    page: (context) => GoogleLoginPage({
      roleSlug: "buyer",
      // ?from= hanya dari core/roleGuard.js: tamu di halaman akun pembeli
      // kembali ke halaman itu setelah login.
      next: isBuyerAccountReturnPath(context.query?.from)
        ? context.query.from
        : `/${encodeURIComponent(context.params.slug)}`,
      showroomSlug: context.params.slug,
      footerLink: { label: "Kembali ke katalog", path: `/${encodeURIComponent(context.params.slug)}`, variant: "button" },
    }),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-showrooms.catalog",
    path: "/showrooms/:slug",
    shell: "public",
    page: (context) => redirectToPath(`/${encodeURIComponent(context.params.slug)}`),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-showrooms.car-detail",
    path: "/showrooms/:slug/cars/:id",
    shell: "public",
    page: (context) => redirectToPath(`/${encodeURIComponent(context.params.slug)}/cars/${encodeURIComponent(context.params.id)}`),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-showrooms.transaction-entry",
    path: "/showrooms/:slug/transactions/new",
    shell: "public",
    page: (context) => redirectToPath(
      context.query?.car_id
        ? `/${encodeURIComponent(context.params.slug)}/transactions/new?car_id=${encodeURIComponent(context.query.car_id)}`
        : `/${encodeURIComponent(context.params.slug)}/transactions/new`
    ),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-s.catalog",
    path: "/s/:slug",
    shell: "public",
    page: (context) => redirectToPath(`/${encodeURIComponent(context.params.slug)}`),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-s.car-detail",
    path: "/s/:slug/cars/:id",
    shell: "public",
    page: (context) => redirectToPath(`/${encodeURIComponent(context.params.slug)}/cars/${encodeURIComponent(context.params.id)}`),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-s.transaction-entry",
    path: "/s/:slug/transactions/new",
    shell: "public",
    page: (context) => redirectToPath(
      context.query?.car_id
        ? `/${encodeURIComponent(context.params.slug)}/transactions/new?car_id=${encodeURIComponent(context.query.car_id)}`
        : `/${encodeURIComponent(context.params.slug)}/transactions/new`
    ),
    workingStateKey: null,
  },
  {
    name: "public.showroom-legacy-s.buyer-login",
    path: "/s/:slug/login",
    shell: "public",
    page: (context) => redirectToPath(`/${encodeURIComponent(context.params.slug)}/login`),
    workingStateKey: null,
  },
  {
    name: "public.affiliate.catalog",
    path: "/:slug/:marketingSlug",
    pattern: compileMarketingPattern(),
    shell: "public",
    page: PublicCatalogPage,
    prefetch: BUYER_NEXT_PAGES,
    workingStateKey: "publicCatalog",
    early: ({ params }) => {
      earlyMarketingCatalog(params.slug, params.marketingSlug);
      earlyCatalogExtras();
    },
    preload: {
      working: [
        {
          key: "catalog",
          loader: ({ params, signal }) => publicCatalogService.list({ page: 1, limit: 12, affiliateSlug: params.marketingSlug }, { signal }).catch(() => listLoadFailed({ cars: [], meta: {} })),
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
        {
          key: "sliders",
          loader: ({ signal }) => loadPublicLandingSliders(signal),
        },
      ],
    },
  },
  {
    name: "public.affiliate.car-detail",
    path: "/:slug/:marketingSlug/cars/:id",
    pattern: compileMarketingPattern("/cars/(?<id>[^/]+)"),
    shell: "public",
    page: PublicCarDetailPage,
    prefetch: BUYER_NEXT_PAGES,
    workingStateKey: "publicCarDetail",
    early: ({ params }) => {
      earlyMarketing(params.slug, params.marketingSlug);
      earlyCarDetail(params.id);
    },
    preload: {
      // Ringkasan mobil tampil lebih dulu bila mobilnya ada di 10 mobil
      // terbaru (publicCatalogState.selectedCarSummary). Dimuat sejak awal,
      // bersamaan dengan cek login (ProjectBApp.prefetchInitialRoute).
      snapshot: ["catalog"],
      working: [
        {
          key: "detail",
          loader: ({ params, signal }) => publicCarDetailPreloadService.detailOrFetch(params.id, { signal, affiliateSlug: params.marketingSlug }).catch(detailLoadFailed),
        },
      ],
    },
  },
  {
    name: "public.affiliate.transaction-entry",
    path: "/:slug/:marketingSlug/transactions/new",
    pattern: compileMarketingPattern("/transactions/new"),
    shell: "public",
    page: TransactionEntryPage,
    workingStateKey: "transactionEntry",
    early: ({ params, query }) => {
      earlyMarketing(params.slug, params.marketingSlug);
      earlyCarDetail(query.car_id);
    },
    preload: {
      working: [
        {
          key: "detail",
          loader: ({ params, query, signal }) => query.car_id
            ? publicCarDetailPreloadService.detailOrFetch(query.car_id, { signal, affiliateSlug: params.marketingSlug }).catch(detailLoadFailed)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "public.affiliate-legacy-af.catalog",
    path: "/af/:slug",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(context.params.slug),
    workingStateKey: null,
  },
  {
    name: "public.affiliate-legacy-af.car-detail",
    path: "/af/:slug/cars/:id",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(context.params.slug, `/cars/${encodeURIComponent(context.params.id)}`),
    workingStateKey: null,
  },
  {
    name: "public.affiliate-legacy-af.transaction-entry",
    path: "/af/:slug/transactions/new",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(
      context.params.slug,
      context.query?.car_id ? `/transactions/new?car_id=${encodeURIComponent(context.query.car_id)}` : "/transactions/new"
    ),
    workingStateKey: null,
  },
  {
    name: "public.affiliate-legacy-a.catalog",
    path: "/a/:slug",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(context.params.slug),
    workingStateKey: null,
  },
  {
    name: "public.affiliate-legacy-a.car-detail",
    path: "/a/:slug/cars/:id",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(context.params.slug, `/cars/${encodeURIComponent(context.params.id)}`),
    workingStateKey: null,
  },
  {
    name: "public.affiliate-legacy-a.transaction-entry",
    path: "/a/:slug/transactions/new",
    shell: "public",
    page: (context) => redirectAffiliateLegacyPath(
      context.params.slug,
      context.query?.car_id ? `/transactions/new?car_id=${encodeURIComponent(context.query.car_id)}` : "/transactions/new"
    ),
    workingStateKey: null,
  },
  {
    name: "public.carlynk-landing",
    path: "/carlynk-landing",
    shell: "public",
    page: CarlynkLandingPage,
    prefetch: OWNER_NEXT_PAGES,
    workingStateKey: null,
  },
  {
    name: "public.saas-landing",
    path: "/saas-landing",
    shell: "public",
    page: SaasLandingPage,
    workingStateKey: null,
  },
  {
    name: "public.landing-home",
    path: "/",
    shell: "public",
    page: () => publicContextService.customDomainShowroomSlug()
      ? PublicCatalogPage()
      : LandingPageSwitcher(),
    // Kode landing yang dipilih admin diunduh terpisah; domain showroom
    // memakai katalog yang sudah ada di kode utama.
    load: () => publicContextService.customDomainShowroomSlug()
      ? Promise.resolve(null)
      : loadSelectedLandingPage(),
    prefetch: () => publicContextService.customDomainShowroomSlug() ? BUYER_NEXT_PAGES : OWNER_NEXT_PAGES,
    workingStateKey: "publicCatalog",
    preload: {
      working: [
        {
          key: "catalog",
          loader: ({ signal }) => {
            const showroomSlug = publicContextService.customDomainShowroomSlug();
            return showroomSlug
              ? publicCatalogService.list({ page: 1, limit: 12, showroomSlug }, { signal }).catch(() => listLoadFailed({ cars: [], meta: {} }))
              : Promise.resolve(null);
          },
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => publicContextService.customDomainShowroomSlug()
            ? adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null))
            : Promise.resolve(null),
        },
        {
          key: "sliders",
          loader: ({ signal }) => publicContextService.customDomainShowroomSlug()
            ? loadPublicLandingSliders(signal)
            : Promise.resolve([]),
        },
      ],
    },
  },
  {
    name: "public.tasks",
    path: "/tasks",
    shell: "public",
    role: "public",
    page: () => TasksPage({ service: publicTasksService }),
    load: TasksPage.load,
    workingStateKey: null,
  },
  {
    name: "public.tasks-backup",
    path: "/tasks/backup",
    shell: "public",
    role: "public",
    load: TasksPage.load,
    page: () => TasksPage({
      service: publicTasksBackupService,
      title: "Backup Daftar Tugas",
      description: "Task lama dipindahkan ke sini sebagai arsip read-only. Data tidak dapat diubah dari halaman backup.",
      readOnly: true,
      emptyTitle: "Backup masih kosong",
      emptyDescription: "Belum ada task yang dipindahkan ke backup.",
    }),
    workingStateKey: null,
  },
  {
    name: "public.feature-checklist",
    path: "/fitur",
    shell: "public",
    role: "public",
    page: FeatureChecklistPage,
    workingStateKey: null,
  },
  {
    name: "public.feature-checklist-alias",
    path: "/features",
    shell: "public",
    role: "public",
    page: FeatureChecklistPage,
    workingStateKey: null,
  },
  {
    name: "public.security-report",
    path: "/security-report",
    shell: "public",
    role: "public",
    page: SecurityReportPage,
    workingStateKey: null,
  },
  {
    name: "public.security-report-alias",
    path: "/laporan-keamanan",
    shell: "public",
    role: "public",
    page: SecurityReportPage,
    workingStateKey: null,
  },
  {
    // Halaman jualan: semua fitur showroom beserta contoh tampilannya.
    name: "public.product",
    path: "/produk",
    shell: "public",
    role: "public",
    page: CarlynkProdukPage,
    prefetch: OWNER_NEXT_PAGES,
    workingStateKey: null,
  },
  {
    name: "public.terms-and-conditions",
    path: "/syarat-ketentuan",
    shell: "public",
    role: "public",
    page: () => LegalDocumentPage("terms"),
    load: LegalDocumentPage.load,
    workingStateKey: null,
  },
  {
    name: "public.privacy-policy",
    path: "/kebijakan-privasi",
    shell: "public",
    role: "public",
    page: () => LegalDocumentPage("privacy"),
    load: LegalDocumentPage.load,
    workingStateKey: null,
  },
  {
    // /public dulu katalog semua mobil berdesain lama. Sekarang alamat ini
    // (termasuk tautan cadangan "/public" di halaman pembeli) dialihkan ke
    // halaman utama carlynk.id.
    name: "public.catalog-alias",
    path: "/public",
    shell: "public",
    page: () => redirectToPath("/"),
    workingStateKey: null,
  },
  {
    name: "public.example-catalog",
    path: "/contoh-katalog",
    shell: "public",
    page: PublicCatalogPage,
    workingStateKey: "publicCatalog",
    preload: {
      working: [
        {
          key: "catalog",
          loader: ({ signal }) => publicCatalogService.list({ page: 1, limit: 12 }, { signal }).catch(() => listLoadFailed({ cars: [], meta: {} })),
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
        {
          key: "sliders",
          loader: ({ signal }) => loadPublicLandingSliders(signal),
        },
      ],
    },
  },
  {
    name: "public.car-detail",
    path: "/cars/:id",
    shell: "public",
    page: PublicCarDetailPage,
    prefetch: BUYER_NEXT_PAGES,
    workingStateKey: "publicCarDetail",
    preload: {
      working: [
        {
          key: "detail",
          loader: ({ params, signal }) => publicCarDetailPreloadService.detailOrFetch(params.id, {
            signal,
            showroomSlug: publicContextService.customDomainShowroomSlug(),
          }).catch(detailLoadFailed),
        },
      ],
    },
  },
  {
    name: "public.transaction-entry",
    path: "/transactions/new",
    shell: "public",
    page: TransactionEntryPage,
    workingStateKey: "transactionEntry",
    preload: {
      working: [
        {
          key: "detail",
          loader: ({ query, signal }) => query.car_id
            ? publicCarDetailPreloadService.detailOrFetch(query.car_id, {
              signal,
              showroomSlug: publicContextService.customDomainShowroomSlug(),
            }).catch(detailLoadFailed)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "public.auth-landing",
    path: "/auth",
    shell: "public",
    page: AuthLandingPage,
    workingStateKey: null,
  },
  {
    name: "public.showroom-register",
    path: "/daftar-showroom",
    shell: "public",
    role: "public",
    page: ShowroomRegisterPage,
    workingStateKey: null,
  },
];

/** Daftar kota dan banner katalog, sama dengan loader masterLocation dan sliders. */
function earlyCatalogExtras() {
  adminMasterService.getLocationMaster().catch(() => null);
  loadPublicLandingSliders();
}

function loadPublicLandingSliders(signal) {
  return Promise.all([
    slidersResource.publicList({ position: "public_home", limit: 5 }, { signal }),
    slidersResource.publicList({ position: "landing_hero", limit: 5 }, { signal }),
  ]).then(([publicHome, landingHero]) => ({
    sliders: [...(publicHome?.sliders ?? []), ...(landingHero?.sliders ?? [])].slice(0, 5),
    meta: { positions: ["public_home", "landing_hero"] },
  })).catch(() => ({ sliders: [], meta: {} }));
}
