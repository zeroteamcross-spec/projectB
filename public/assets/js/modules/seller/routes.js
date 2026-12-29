import { carsResource } from "../../resources/carsResource.js";
import { imagesResource } from "../../resources/imagesResource.js";
import { inspectionsResource } from "../../resources/inspectionsResource.js";
import { activeShowroom } from "./state/activeShowroom.js";
import { showroomsResource } from "../../resources/showroomsResource.js";
import { transactionsResource } from "../../resources/transactionsResource.js";
import { affiliatesResource } from "../../resources/affiliatesResource.js";
import { adminMasterService } from "../admin/services/adminMasterService.js";
import { SellerDashboardPage } from "./pages/dashboardPage.js";
import { SellerAffiliateCommissionsPage } from "./pages/affiliateCommissionsPage.js";
import { SellerAffiliatesModalPage } from "./pages/affiliatesModalPage.js";
import { SellerCarsPage, loadAllSellerCars } from "./pages/carsPage.js";
import { PublicCarDetailPage } from "../public/pages/carDetailPage.js";
import { SellerCarLivePreviewPage } from "./pages/carLivePreviewPage.js";
import { LIVE_PREVIEW_PATH } from "../public/services/carPreviewFrame.js";
import { SellerCarImagesPage } from "./pages/carImagesPage.js";
import { SellerCarInspectionPage } from "./pages/carInspectionPage.js";
import { SellerInspectionPage } from "./pages/inspectionPage.js";
import { SellerMasterInspectionPage } from "./pages/masterInspectionPage.js";
import { SellerMasterMenuPage } from "./pages/masterMenuPage.js";
import { SellerWaGatewayPage } from "./pages/waGatewayPage.js";
import { SellerSlidersPage } from "./pages/slidersPage.js";
import { SellerSliderLivePreviewPage } from "./pages/sliderLivePreviewPage.js";
import { SLIDER_LIVE_PREVIEW_PATH } from "./services/sliderLivePreviewFrame.js";
import { slidersResource } from "../../resources/slidersResource.js";
import { SellerShowroomPage } from "./pages/showroomPage.js";
import { SellerBillingPage } from "./pages/billingPage.js";
import { SellerCustomersPage } from "./pages/customersPage.js";
import { SellerVisitScanPage } from "./pages/visitScanPage.js";
import { sellerCustomerService } from "./services/sellerCustomerService.js";
import { SellerTransactionDetailPage } from "./pages/transactionDetailPage.js";
import { SellerTransactionsPage, loadAllSellerTransactions } from "./pages/transactionsPage.js";
import { loadSellerCar, loadSellerCarPreview } from "../public/services/carPreviewService.js";

/**
 * preload.snapshot: data awal seller yang dibaca halaman rute itu (lewat
 * sellerState.snapshot atau "snapshot.seller.<kunci>"). Router menunggu
 * hanya data ini sebelum halaman dipasang; data awal lain yang tidak dipakai
 * halaman itu tidak dimuat (A1 audit kecepatan 2026-12-18). Master Sidebar
 * dimuat untuk semua rute seller tanpa ditunggu (lihat preloadPlans).
 * tests/sellerRouteSnapshotKeys.test.mjs memeriksa daftar ini terhadap
 * kode halamannya.
 */
export const sellerRoutes = [
  {
    name: "seller.dashboard",
    path: "/seller",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerDashboardPage,
    workingStateKey: "sellerDashboard",
    preload: {
      snapshot: ["showroom", "cars", "transactions"],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
        {
          key: "cars",
          loader: ({ signal }) => carsResource.sellerList({ limit: 12 }, { signal }).catch(() => ({ cars: [] })),
        },
        {
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 10 }, { signal }).catch(() => ({ transactions: [] })),
        },
      ],
    },
  },
  {
    name: "seller.showroom",
    path: "/seller/showroom",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerShowroomPage,
    workingStateKey: "sellerShowroom",
    preload: {
      snapshot: ["showroom", "masterBank", "masterLocation"],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
        {
          key: "masterBank",
          loader: ({ signal }) => adminMasterService.getBankMaster({ signal }).catch(() => adminMasterService.normalizeBankMaster(null)),
        },
        {
          // Daftar kota untuk kolom Kota di Edit showroom. Tanpa ini kolomnya
          // hanya mengenal kota yang sedang tersimpan, jadi kota showroom
          // tidak bisa diganti.
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
      ],
    },
  },
  // Fitur staf disembunyikan sampai fiturnya siap dipakai: rute /seller/staff
  // (SellerStaffPage) sengaja tidak didaftarkan. Backend dan halamannya tetap
  // ada; daftarkan lagi entri rute ini saat fitur staf diaktifkan.
  {
    name: "seller.billing",
    path: "/seller/billing",
    shell: "app",
    role: "seller",
    page: SellerBillingPage,
    workingStateKey: "sellerBilling",
    preload: {
      snapshot: ["showroom"],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
        {
          key: "destination",
          loader: ({ signal }) => adminMasterService.getSubscriptionDestinationMaster({ signal }).catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null)),
        },
      ],
    },
  },
  {
    // Scan Visit: menu staf (pemilik memakai tombol Scan barcode di tab Visit Dealer).
    name: "seller.visit_scan",
    path: "/seller/visit-scan",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerVisitScanPage,
    preload: {
      snapshot: [],
    },
  },
  {
    // Data Pelanggan: hanya pemilik showroom (role "seller", bukan staf).
    name: "seller.customers",
    path: "/seller/customers",
    shell: "app",
    role: "seller",
    page: SellerCustomersPage,
    workingStateKey: "sellerCustomers",
    preload: {
      snapshot: [],
      working: [
        {
          key: "contacts",
          loader: ({ signal }) => sellerCustomerService.load({ signal }),
        },
      ],
    },
  },
  {
    name: "seller.cars",
    path: "/seller/cars",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerCarsPage,
    workingStateKey: "sellerCars",
    preload: {
      snapshot: ["showroom", "cars", "masterBrand", "masterLocation"],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => showroomsResource.mine({ signal }).catch(() => null),
        },
        {
          key: "cars",
          loader: ({ signal }) => loadAllSellerCars({ signal }).catch(() => ({ cars: [] })),
        },
        {
          key: "masterBrand",
          loader: ({ signal }) => adminMasterService.getBrandMaster({ signal }).catch(() => adminMasterService.normalizeMaster(null)),
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
      ],
    },
  },
  {
    // Isi bingkai HP di formulir Tambah/Edit mobil (lihat
    // components/sellerCarLivePreview.js). Didaftarkan sebelum
    // "/seller/cars/:id/preview" supaya tidak dibaca sebagai id mobil.
    name: "seller.car-live-preview",
    path: LIVE_PREVIEW_PATH,
    shell: "public",
    role: ["seller", "seller_staff"],
    page: SellerCarLivePreviewPage,
    workingStateKey: null,
    preload: { snapshot: [] },
  },
  {
    name: "seller.car-preview",
    path: "/seller/cars/:id/preview",
    shell: "public",
    role: ["seller", "seller_staff"],
    // Sama persis dengan halaman mobil di HP pembeli (di layar lebar: di
    // dalam bingkai HP).
    page: () => PublicCarDetailPage({ preview: true, mobileBuyerLayout: true }),
    workingStateKey: "sellerCarPreview",
    preload: {
      snapshot: [],
      working: [
        {
          key: "detail",
          loader: ({ params, query, signal }) => loadSellerCarPreview(params.id, {
            signal,
            archived: query?.status === "archived",
          }),
        },
      ],
    },
  },
  {
    name: "seller.affiliates",
    path: "/seller/affiliates",
    shell: "app",
    role: "seller",
    page: SellerAffiliatesModalPage,
    workingStateKey: "sellerAffiliates",
    preload: {
      // masterBank: kolom Bank rekening komisi di form Marketing (tugas 085).
      snapshot: ["showroom", "affiliates", "masterBank"],
      working: [
        {
          key: "affiliates",
          loader: ({ signal }) => affiliatesResource.sellerList({ limit: 50 }, { signal }).catch(() => ({ affiliates: [], meta: {} })),
        },
        {
          key: "detail",
          loader: () => Promise.resolve(null),
        },
      ],
    },
  },
  {
    name: "seller.affiliate-commissions",
    path: "/seller/affiliate-commissions",
    shell: "app",
    role: "seller",
    page: SellerAffiliateCommissionsPage,
    workingStateKey: "sellerAffiliateCommissions",
    preload: {
      snapshot: ["affiliateCommissionRules", "cars", "showroom"],
      working: [
        {
          key: "rules",
          loader: ({ signal }) => affiliatesResource.sellerCommissionRules({ limit: 50 }, { signal }).catch(() => ({ global_rule: null, overrides: [], meta: {} })),
        },
        {
          key: "cars",
          loader: ({ signal }) => carsResource.sellerList({ limit: 100 }, { signal }).catch(() => ({ cars: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "seller.transactions",
    path: "/seller/transactions",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerTransactionsPage,
    workingStateKey: "sellerTransactions",
    preload: {
      snapshot: ["transactions"],
      working: [
        {
          key: "transactions",
          loader: ({ signal }) => loadAllSellerTransactions({ signal }).catch(() => ({ transactions: [] })),
        },
      ],
    },
  },
  {
    name: "seller.inspection",
    path: "/seller/inspection",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerInspectionPage,
    workingStateKey: "sellerInspection",
    preload: {
      snapshot: ["inspectionOverview"],
      working: [
        {
          key: "overview",
          loader: ({ signal }) => inspectionsResource.sellerOverview({ limit: 100 }, { signal }).catch(() => ({
            cars: [],
            reports_by_car_id: {},
            templates: [],
            templates_by_showroom_id: {},
            summary: {},
          })),
        },
      ],
    },
  },
  {
    // Isi bingkai HP di form Tambah/Ubah slider: Beranda pembeli dengan
    // slider yang sedang diisi (components/sellerSliderLivePreview.js).
    name: "seller.slider-live-preview",
    path: SLIDER_LIVE_PREVIEW_PATH,
    shell: "public",
    role: "seller",
    ownerOnly: true,
    page: SellerSliderLivePreviewPage,
    workingStateKey: null,
    preload: { snapshot: [] },
  },
  {
    // Slider Showroom: slider Beranda pembeli showroom ini. Hanya pemilik
    // (bukan staf); 1 slider gratis, tambahannya lewat Add-on Slider.
    name: "seller.sliders",
    path: "/seller/sliders",
    shell: "app",
    role: "seller",
    ownerOnly: true,
    page: SellerSlidersPage,
    workingStateKey: "sellerSliders",
    preload: {
      snapshot: [],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
        {
          key: "sliders",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal })
            .then((showroom) => showroom?.id
              ? slidersResource.mineList(showroom.id, { signal })
              : { sliders: [], limit: null })
            .catch(() => ({ sliders: [], limit: null, loadFailed: true })),
        },
      ],
    },
  },
  {
    // Master Menu (khusus pemilik showroom): nama sendiri untuk menu dan
    // grup menu samping showroom ini. Daftar menunya dari Master Sidebar
    // yang dimuat di latar; halaman menunggu sendiri bila belum datang.
    name: "seller.master-menu",
    path: "/seller/master-menu",
    shell: "app",
    role: "seller",
    ownerOnly: true,
    page: SellerMasterMenuPage,
    workingStateKey: "sellerMasterMenu",
    preload: {
      snapshot: [],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    // WA Gateway (khusus pemilik showroom): sambungkan nomor WhatsApp
    // showroom lewat QR WAHA untuk notifikasi alur transaksi. Paket tanpa
    // WA Gateway melihat halaman terkunci. Statusnya dimuat halaman sendiri.
    name: "seller.wa-gateway",
    path: "/seller/wa-gateway",
    shell: "app",
    role: "seller",
    ownerOnly: true,
    page: SellerWaGatewayPage,
    workingStateKey: "sellerWaGateway",
    preload: {
      snapshot: [],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "seller.master-inspection",
    path: "/seller/master-inspection",
    shell: "app",
    role: "seller",
    ownerOnly: true,
    page: SellerMasterInspectionPage,
    workingStateKey: "sellerMasterInspection",
    preload: {
      snapshot: [],
      working: [
        {
          key: "showroom",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal }).catch(() => null),
        },
        {
          key: "branches",
          loader: ({ signal }) => showroomsResource.mineList({ signal }).catch(() => []),
        },
        {
          key: "templates",
          loader: ({ signal }) => activeShowroom.resolveMine({ signal })
            .then((showroom) => showroom?.id
              ? inspectionsResource.showroomTemplates(showroom.id, { signal })
              : [])
            .catch(() => []),
        },
      ],
    },
  },
  {
    name: "seller.transaction-detail",
    path: "/seller/transactions/:id",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerTransactionDetailPage,
    workingStateKey: "sellerTransactionDetail",
    preload: {
      snapshot: ["transactions"],
      working: [
        {
          key: "transaction",
          loader: ({ params, signal }) => transactionsResource.detail(params.id, { signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "seller.car-images",
    path: "/seller/cars/:id/images",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerCarImagesPage,
    workingStateKey: "sellerCarImages",
    preload: {
      snapshot: [],
      working: [
        {
          key: "car",
          loader: ({ params, signal }) => loadSellerCar(params.id, { signal }).catch(() => null),
        },
        {
          key: "images",
          loader: ({ params, signal }) => imagesResource.listByCar(params.id, { signal }).catch(() => []),
        },
      ],
    },
  },
  {
    name: "seller.car-inspection",
    path: "/seller/cars/:id/inspection",
    shell: "app",
    role: ["seller", "seller_staff"],
    page: SellerCarInspectionPage,
    workingStateKey: "sellerCarInspection",
    preload: {
      snapshot: [],
      working: [
        {
          key: "car",
          loader: ({ params, signal }) => loadSellerCar(params.id, { signal }).catch(() => null),
        },
        {
          key: "templates",
          loader: ({ params, signal }) => inspectionsResource.templatesForCar(params.id, { signal }).catch(() => []),
        },
        {
          key: "report",
          loader: ({ params, signal }) => inspectionsResource.sellerByCar(params.id, { signal }).catch(() => null),
        },
      ],
    },
  },
];
