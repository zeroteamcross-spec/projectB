import { AdminDashboardPage } from "./pages/dashboardPage.js";
import { AdminApprovalsPage } from "./pages/approvalsPage.js";
import { AdminCarsPage } from "./pages/carsPage.js";
import { SellerCarImagesPage } from "../seller/pages/carImagesPage.js";
import { SellerCarInspectionPage } from "../seller/pages/carInspectionPage.js";
import { AdminDesignStudioV2Page } from "./pages/designStudioV2Page.js";
import { AdminWebConfigPage } from "./pages/webConfigPage.js";
import { AdminUsersPage } from "./pages/usersPage.js";
import { AdminSettlementsPage } from "./pages/settlementsPage.js";
import { AdminAffiliateCommissionsPage } from "./pages/affiliateCommissionsPage.js";
import { AdminTransactionsPage } from "./pages/transactionsPage.js";
import { AdminSlidersPage } from "./pages/slidersPage.js";
import { AdminMasterBankPage, AdminMasterBrandPage, AdminMasterLocationPage, AdminMasterSidebarPage, AdminMasterPricingPage, AdminMasterPaymentPage } from "./pages/masterPage.js";
import { AdminMasterInspectionPage } from "./pages/masterInspectionPage.js";
import { AdminDueSubscriptionsPage } from "./pages/dueSubscriptionsPage.js";
import { AdminPartnerCommissionsPage, AdminPartnerPayoutsPage, AdminPartnersPage } from "./pages/partnersPage.js";
import { showroomsResource } from "../../resources/showroomsResource.js";
import { AdminMigrationManagerPage } from "./pages/migrationManagerPage.js";
import { AdminLandingPageConfigPage } from "./pages/landingPageConfigPage.js";
import { AdminReleaseVersionManagerPage } from "./pages/releaseVersionManagerPage.js";
import { SuperAdminAccountsPage } from "./pages/superAdminAccountsPage.js";
import { SuperAdminDashboardPage } from "./pages/superAdminDashboardPage.js";
import { PublicCarDetailPage } from "../public/pages/carDetailPage.js";
import { loadAdminCarPreview } from "../public/services/carPreviewService.js";
import { loadShowroomColorBySlug } from "../public/services/carPreviewFrame.js";
import { AdminCarPreviewPanel } from "./components/adminCarPreviewPanel.js";
import { adminSessionService } from "./services/adminSessionService.js";
import { transactionsResource } from "../../resources/transactionsResource.js";
import { carsResource } from "../../resources/carsResource.js";
import { imagesResource } from "../../resources/imagesResource.js";
import { adminMasterService } from "./services/adminMasterService.js";
import { adminPartnerCommissionService } from "./services/adminPartnerCommissionService.js";
import { inspectionsResource } from "../../resources/inspectionsResource.js";
import { slidersResource } from "../../resources/slidersResource.js";
import { webConfigResource } from "../../resources/webConfigResource.js";

export const adminRoutes = [
  {
    name: "super-admin.dashboard",
    path: "/super-admin",
    shell: "app",
    role: "admin",
    page: SuperAdminDashboardPage,
    workingStateKey: "superAdminDashboard",
  },
  {
    name: "super-admin.accounts",
    path: "/super-admin/accounts",
    shell: "app",
    // Rutenya terbuka untuk role admin seperti rute admin lain; yang menolak
    // admin biasa adalah halamannya dan, yang menentukan, servernya.
    role: "admin",
    page: SuperAdminAccountsPage,
    workingStateKey: null,
  },
  {
    name: "admin.dashboard",
    path: "/admin",
    shell: "app",
    role: "admin",
    page: AdminDashboardPage,
    workingStateKey: "adminDashboard",
    // Dimuat sesudah halaman tampil (hydrateRoute), jadi tidak menahan
    // Dashboard. Angka diambil dari jumlah total server (meta.total) atau
    // daftar utuh, bukan dari 8 baris pertama.
    preload: {
      working: [
        {
          key: "pendingUsers",
          loader: ({ signal }) => adminSessionService.pendingUsers({ limit: 100 }, { signal }).catch(() => ({ users: [] })),
        },
        {
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 6 }, { signal }).catch(() => ({ transactions: [], meta: {} })),
        },
        {
          key: "cars",
          loader: ({ signal }) => carsResource.adminList({ limit: 8 }, { signal }).catch(() => ({ cars: [], meta: {} })),
        },
        {
          key: "publishedCars",
          loader: ({ signal }) => carsResource.adminList({ listing_status: "published", limit: 1 }, { signal }).catch(() => ({ cars: [], meta: {} })),
        },
        {
          key: "dueSubscriptions",
          loader: ({ signal }) => showroomsResource.dueSubscriptions({ signal }).catch(() => []),
        },
        {
          key: "addonPayments",
          loader: ({ signal }) => showroomsResource.pendingAddonPayments({ signal }).catch(() => []),
        },
        {
          key: "settlements",
          loader: ({ signal }) => adminSessionService.listSettlements({ limit: 100 }, { signal }).catch(() => ({ settlements: [], meta: {} })),
        },
        {
          key: "readyLedgers",
          // Disaring di halaman seperti di Settlements: hanya komisi dari transaksi yang sudah dibayar.
          loader: ({ signal }) => adminSessionService.listAffiliateLedgers({ ledger_status: "accrued", limit: 100 }, { signal }).catch(() => ({ ledgers: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "admin.tasks",
    path: "/admin/tasks",
    shell: "app",
    role: "admin",
    page: (context) => {
      context.router.navigate("/tasks");
      return document.createElement("div");
    },
    workingStateKey: null,
  },
  {
    name: "admin.approvals",
    path: "/admin/approvals",
    shell: "app",
    role: "admin",
    page: AdminApprovalsPage,
    workingStateKey: "adminApprovals",
    preload: {
      working: [
        {
          key: "pendingUsers",
          loader: ({ signal }) => adminSessionService.pendingUsers({ limit: 100 }, { signal }).catch(() => ({ users: [], meta: {} })),
        },
        {
          key: "detail",
          loader: ({ query, signal }) => query.user_id
            ? adminSessionService.userDetail(query.user_id, { signal }).catch(() => null)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "admin.pending-users",
    path: "/admin/pending-users",
    shell: "app",
    role: "admin",
    page: AdminApprovalsPage,
    workingStateKey: "adminApprovals",
    preload: {
      working: [
        {
          key: "pendingUsers",
          loader: ({ signal }) => adminSessionService.pendingUsers({ limit: 100 }, { signal }).catch(() => ({ users: [], meta: {} })),
        },
        {
          key: "detail",
          loader: ({ query, signal }) => query.user_id
            ? adminSessionService.userDetail(query.user_id, { signal }).catch(() => null)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "admin.cars",
    path: "/admin/cars",
    shell: "app",
    role: "admin",
    page: AdminCarsPage,
    workingStateKey: "adminCars",
    preload: {
      working: [
        {
          key: "cars",
          loader: ({ query, signal }) => carsResource.adminList({
            listing_status: query.listing_status ?? query.status ?? "",
            limit: 10,
          }, { signal }).catch(() => ({ cars: [], meta: {} })),
        },
        {
          key: "masterBrand",
          loader: ({ signal }) => adminMasterService.getBrandMaster({ signal }).catch(() => adminMasterService.normalizeMaster(null)),
        },
        {
          key: "users",
          loader: ({ signal }) => adminSessionService.listUsers({ limit: 100 }, { signal }).catch(() => ({ users: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "admin.car-images",
    path: "/admin/cars/:id/images",
    shell: "app",
    role: "admin",
    page: SellerCarImagesPage,
    workingStateKey: "sellerCarImages",
    preload: {
      working: [
        {
          key: "car",
          loader: ({ params, signal }) => carsResource.adminDetail(params.id, { signal }).catch(() => null),
        },
        {
          key: "images",
          loader: ({ params, signal }) => imagesResource.listByCar(params.id, { signal }).catch(() => []),
        },
      ],
    },
  },
  {
    name: "admin.car-preview",
    path: "/admin/cars/:id/preview",
    shell: "public",
    role: "admin",
    // Sama dengan pratinjau seller: halaman mobil di HP pembeli (di layar
    // lebar di dalam bingkai HP), dengan panel info khusus admin di sampingnya.
    page: () => PublicCarDetailPage({
      preview: true,
      previewStateKey: "adminCarPreview",
      previewBasePath: "/admin/cars",
      mobileBuyerLayout: true,
      previewPanel: AdminCarPreviewPanel,
      previewColor: (car) => loadShowroomColorBySlug(car?.showroom_slug),
    }),
    workingStateKey: "adminCarPreview",
    preload: {
      working: [
        {
          key: "detail",
          loader: ({ params, signal }) => loadAdminCarPreview(params.id, { signal }),
        },
      ],
    },
  },
  {
    name: "admin.car-inspection",
    path: "/admin/cars/:id/inspection",
    shell: "app",
    role: "admin",
    page: SellerCarInspectionPage,
    workingStateKey: "sellerCarInspection",
    preload: {
      working: [
        {
          key: "car",
          loader: ({ params, signal }) => carsResource.adminDetail(params.id, { signal }).catch(() => null),
        },
        {
          key: "templates",
          loader: ({ params, signal }) => inspectionsResource.templatesForCar(params.id, { signal }).catch(() => []),
        },
        {
          key: "report",
          // byCar() (bukan adminByCar()) memanggil endpoint publik tanpa
          // middleware auth -- request.user() selalu null di sana, jadi
          // policy-nya menolak (403) laporan yang belum published, dan admin
          // yang membuka mobil dengan inspeksi draft selalu melihat form
          // kosong seolah belum pernah diisi. Risikonya bukan cuma tampilan:
          // halaman ini menentukan create vs update laporan dari ada/tidaknya
          // report.id, jadi laporan draft yang "hilang" ini bisa berujung
          // laporan duplikat kalau admin lanjut mengisi checklist.
          loader: ({ params, signal }) => inspectionsResource.adminByCar(params.id, { signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "admin.users",
    path: "/admin/users",
    shell: "app",
    role: "admin",
    page: AdminUsersPage,
    workingStateKey: "adminUsers",
    preload: {
      working: [
        {
          key: "users",
          loader: ({ signal }) => adminSessionService.listUsers({
            limit: 100,
          }, { signal }).catch(() => ({ users: [], meta: {} })),
        },
        {
          key: "pendingUsers",
          loader: ({ signal }) => adminSessionService.pendingUsers({ limit: 50 }, { signal }).catch(() => ({ users: [], meta: {} })),
        },
        {
          key: "detail",
          loader: ({ query, signal }) => query.user_id
            ? adminSessionService.userDetail(query.user_id, { signal }).catch(() => null)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "admin.affiliate-commissions",
    path: "/admin/affiliate-commissions",
    shell: "app",
    role: "admin",
    page: AdminAffiliateCommissionsPage,
    workingStateKey: "adminAffiliateCommissions",
    preload: {
      working: [
        {
          key: "ledgers",
          loader: ({ query, signal }) => adminSessionService.listAffiliateLedgers({
            status: query.status ?? "",
            limit: 100,
          }, { signal }).catch(() => ({ ledgers: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "admin.settlements",
    path: "/admin/settlements",
    shell: "app",
    role: "admin",
    page: AdminSettlementsPage,
    workingStateKey: "adminSettlements",
    preload: {
      working: [
        {
          key: "settlements",
          loader: ({ query, signal }) => adminSessionService.listSettlements({
            status: query.status ?? "",
            showroom_id: query.showroom_id ?? "",
            limit: 50,
          }, { signal }).catch(() => ({ settlements: [], meta: {} })),
        },
        {
          key: "ledgers",
          loader: ({ query, signal }) => adminSessionService.listAffiliateLedgers({
            ledger_status: "accrued",
            showroom_id: query.showroom_id ?? "",
            limit: 100,
          }, { signal }).catch(() => ({ ledgers: [], meta: {} })),
        },
        {
          key: "detail",
          loader: ({ query, signal }) => query.settlement_id
            ? adminSessionService.settlementDetail(query.settlement_id, { signal }).catch(() => null)
            : Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "admin.sliders",
    path: "/admin/sliders",
    shell: "app",
    role: "admin",
    page: AdminSlidersPage,
    workingStateKey: "adminSliders",
    preload: {
      working: [
        {
          key: "sliders",
          loader: ({ signal }) => slidersResource.adminList({ limit: 100 }, { signal }).catch(() => ({ sliders: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "admin.master-brand",
    path: "/admin/master-brand",
    shell: "app",
    role: "admin",
    page: AdminMasterBrandPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "brand",
          loader: ({ signal }) => adminMasterService.getBrandMaster({ signal }).catch(() => adminMasterService.normalizeMaster(null)),
        },
      ],
    },
  },
  {
    name: "admin.master-sidebar",
    path: "/admin/master-sidebar",
    shell: "app",
    role: "admin",
    page: AdminMasterSidebarPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "sidebar",
          loader: ({ signal }) => adminMasterService.getSidebarMaster({ signal }).catch(() => adminMasterService.normalizeSidebarMaster(null)),
        },
      ],
    },
  },
  {
    name: "admin.master-bank",
    path: "/admin/master-bank",
    shell: "app",
    role: "admin",
    page: AdminMasterBankPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "bank",
          loader: ({ signal }) => adminMasterService.getBankMaster({ signal }).catch(() => adminMasterService.normalizeBankMaster(null)),
        },
      ],
    },
  },
  {
    name: "admin.master-location",
    path: "/admin/master-location",
    shell: "app",
    role: "admin",
    page: AdminMasterLocationPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "location",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
      ],
    },
  },
  {
    name: "admin.master-pricing",
    path: "/admin/master-pricing",
    shell: "app",
    role: "admin",
    page: AdminMasterPricingPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "pricing",
          loader: ({ signal }) => adminMasterService.getPricingMaster({ signal }).catch(() => adminMasterService.normalizePricingMaster(null)),
        },
        {
          // "Dipakai N showroom" per paket dan durasi. Gagal dimuat tidak
          // menahan halaman: server tetap menolak menghapus paket yang dipakai.
          key: "pricingUsage",
          loader: ({ signal }) => showroomsResource.planUsage({ signal })
            .then((plans) => ({ plans }))
            .catch(() => ({ plans: [], load_failed: true })),
        },
        {
          // Belum pernah disimpan (404) = belum ada pilihan. Gagal lain
          // ditandai, supaya halaman tidak menimpa pilihan yang sudah ada.
          key: "pricingAddons",
          loader: ({ signal }) => adminMasterService.getPricingAddonsMaster({ signal }).catch((error) => (error?.status === 404
            ? adminMasterService.normalizePricingAddonsMaster(null)
            : { ...adminMasterService.normalizePricingAddonsMaster(null), load_failed: true })),
        },
        {
          key: "subscriptionDestination",
          loader: ({ signal }) => adminMasterService.getSubscriptionDestinationMaster({ signal }).catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null)),
        },
        {
          // Komisi Mitra Carlynk per pilihan harga. Gagal dimuat ditandai,
          // supaya formulir paket tidak menimpa komisi yang sudah ada.
          key: "partnerCommissionRules",
          loader: ({ signal }) => adminPartnerCommissionService.rules({ signal })
            .then((rules) => ({ rules }))
            .catch(() => ({ rules: [], load_failed: true })),
        },
      ],
    },
  },
  {
    name: "admin.master-payment",
    path: "/admin/master-payment",
    shell: "app",
    role: "admin",
    page: AdminMasterPaymentPage,
    workingStateKey: "adminMaster",
    preload: {
      working: [
        {
          key: "subscriptionDestination",
          loader: ({ signal }) => adminMasterService.getSubscriptionDestinationMaster({ signal }).catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null)),
        },
      ],
    },
  },
  {
    name: "admin.subscriptions-due",
    path: "/admin/subscriptions-due",
    shell: "app",
    role: "admin",
    page: AdminDueSubscriptionsPage,
    workingStateKey: "adminDueSubscriptions",
    preload: {
      working: [
        {
          key: "list",
          loader: ({ signal }) => showroomsResource.dueSubscriptions({ signal }).catch(() => []),
        },
      ],
    },
  },
  // Mitra Carlynk: tiga tab dalam satu menu. Datanya dimuat halamannya sendiri.
  {
    name: "admin.partners",
    path: "/admin/mitra",
    shell: "app",
    role: "admin",
    page: AdminPartnersPage,
    workingStateKey: "adminPartners",
  },
  {
    name: "admin.partner-commissions",
    path: "/admin/mitra/komisi",
    shell: "app",
    role: "admin",
    page: AdminPartnerCommissionsPage,
    workingStateKey: "adminPartnerCommissions",
  },
  {
    name: "admin.partner-payouts",
    path: "/admin/mitra/pencairan",
    shell: "app",
    role: "admin",
    page: AdminPartnerPayoutsPage,
    workingStateKey: "adminPartnerPayouts",
  },
  {
    name: "admin.master-inspection",
    path: "/admin/master-inspection",
    shell: "app",
    role: "admin",
    page: AdminMasterInspectionPage,
    workingStateKey: "adminMasterInspection",
    preload: {
      working: [
        {
          key: "templates",
          loader: ({ signal }) => inspectionsResource.adminTemplates({ signal }).catch(() => []),
        },
      ],
    },
  },
  {
    name: "admin.web-config",
    path: "/admin/web-config",
    shell: "app",
    role: "admin",
    page: AdminWebConfigPage,
    workingStateKey: "adminWebConfig",
    preload: {
      working: [
        {
          key: "config",
          loader: ({ signal }) => webConfigResource.get({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "admin.landing-page-config",
    path: "/admin/landing-page",
    shell: "app",
    role: "admin",
    page: AdminLandingPageConfigPage,
    workingStateKey: "adminWebConfig",
    preload: {
      working: [
        {
          key: "config",
          loader: ({ signal }) => webConfigResource.get({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "admin.design-studio-v2",
    path: "/admin/design-studio-v2",
    shell: "app",
    role: "admin",
    page: AdminDesignStudioV2Page,
  },
  {
    name: "admin.migrations",
    path: "/admin/migrations",
    shell: "app",
    role: "admin",
    page: AdminMigrationManagerPage,
    workingStateKey: "adminMigrations",
    preload: {
      working: [
        {
          key: "migrations",
          loader: ({ signal }) => import("./services/adminMigrationService.js")
            .then(({ adminMigrationService }) => adminMigrationService.status({ signal }))
            .then((migrations) => ({ migrations }))
            .catch(() => ({ migrations: [] })),
        },
      ],
    },
  },
  {
    name: "admin.release-versions",
    path: "/admin/release-versions",
    shell: "app",
    role: "admin",
    page: AdminReleaseVersionManagerPage,
    workingStateKey: "adminReleaseVersions",
    preload: {
      working: [
        {
          key: "versions",
          loader: ({ signal }) => import("./services/adminReleaseVersionService.js")
            .then(({ adminReleaseVersionService }) => adminReleaseVersionService.versions(["app", "cars", "transactions", "notifications", "sliders", "master_data", "design_studio"], { signal }))
            .then((versions) => ({ versions }))
            .catch(() => ({ versions: [] })),
        },
      ],
    },
  },
  {
    name: "admin.transactions",
    path: "/admin/transactions",
    shell: "app",
    role: "admin",
    page: AdminTransactionsPage,
    workingStateKey: "adminTransactions",
    preload: {
      working: [
        {
          key: "transactions",
          loader: ({ query, signal }) => transactionsResource.list({ showroom_id: query.showroom_id ?? "", limit: 50 }, { signal }).catch(() => ({ transactions: [], meta: {} })),
        },
        {
          key: "detail",
          loader: ({ query, signal }) => query.transaction_id
            ? transactionsResource.detail(query.transaction_id, { signal }).catch(() => null)
            : Promise.resolve(null),
        },
      ],
    },
  },
];
