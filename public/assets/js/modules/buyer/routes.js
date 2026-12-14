import { carsResource } from "../../resources/carsResource.js";
import { favoritesStore } from "../../state/favoritesStore.js";
import { profileResource } from "../../resources/profileResource.js";
import { transactionsResource } from "../../resources/transactionsResource.js";
import { slidersResource } from "../../resources/slidersResource.js";
import { adminMasterService } from "../admin/services/adminMasterService.js";
import { buyerTransactionDetailPreloadService } from "./services/buyerTransactionDetailPreloadService.js";
import { loadBuyerLatestCars } from "./services/buyerHomeShowroomService.js";
import { BuyerAccountPage } from "./pages/accountPage.js";
import { BuyerCarsPage } from "./pages/carsPage.js";
import { BuyerDashboardPage } from "./pages/dashboardPage.js";
import { BuyerFavoritesPage } from "./pages/favoritesPage.js";
import { BuyerPortfolioPage } from "./pages/portfolioPage.js";
import { BuyerTransactionsPage } from "./pages/transactionsPage.js";
import { PaymentStatusPage } from "./pages/paymentStatusPage.js";
import { detailLoadFailed, listLoadFailed } from "../../utils/pageLoadFailure.js";

export const buyerRoutes = [
  {
    name: "buyer.dashboard",
    path: "/buyer",
    shell: "app",
    role: "buyer",
    page: BuyerDashboardPage,
    workingStateKey: "buyerDashboard",
    preload: {
      working: [
        {
          // Home shows the buyer's own favorites, not a cross-showroom catalog.
          key: "favorites",
          loader: ({ signal }) => favoritesStore.load({ force: true, signal }).catch(() => null),
        },
        {
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 10 }, { signal }).catch(() => listLoadFailed({ transactions: [] })),
        },
        {
          // Koleksi Terbaru di Home mobile: mobil terbaru showroom buyer.
          key: "latestCars",
          loader: ({ signal }) => loadBuyerLatestCars({ limit: 4, signal }).catch(() => listLoadFailed({ cars: [] })),
        },
        {
          key: "masterLocation",
          loader: ({ signal }) => adminMasterService.getLocationMaster({ signal }).catch(() => adminMasterService.normalizeLocationMaster(null)),
        },
        {
          key: "sliders",
          loader: ({ signal }) => Promise.all([
            slidersResource.publicList({ position: "public_home", limit: 5 }, { signal }),
            slidersResource.publicList({ position: "landing_hero", limit: 5 }, { signal }),
          ]).then(([publicHome, landingHero]) => ({
            sliders: [...(publicHome?.sliders ?? []), ...(landingHero?.sliders ?? [])].slice(0, 5),
            meta: { positions: ["public_home", "landing_hero"] },
          })).catch(() => ({ sliders: [], meta: {} })),
        },
      ],
    },
  },
  {
    // Halaman Favorit (desain "UI Buyer Carlynk"), dibuka dari menu bawah
    // dan dari "Lihat Semua" Mobil Favoritmu di Home.
    name: "buyer.favorites",
    path: "/buyer/favorites",
    shell: "app",
    role: "buyer",
    page: BuyerFavoritesPage,
    workingStateKey: "buyerFavorites",
    preload: {
      working: [
        {
          key: "favorites",
          loader: ({ signal }) => favoritesStore.load({ force: true, signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "buyer.portfolio",
    path: "/buyer/portfolio",
    shell: "app",
    role: "buyer",
    page: BuyerPortfolioPage,
    workingStateKey: "buyerPortfolio",
    preload: {
      working: [
        {
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 100 }, { signal }).catch(() => listLoadFailed({ transactions: [] })),
        },
        {
          key: "profile",
          loader: ({ signal }) => profileResource.me({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "buyer.account",
    path: "/buyer/account",
    shell: "app",
    role: "buyer",
    page: BuyerAccountPage,
    workingStateKey: "buyerAccount",
    preload: {
      working: [
        {
          key: "profile",
          loader: ({ signal }) => profileResource.me({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "buyer.cars",
    path: "/buyer/cars",
    shell: "app",
    role: "buyer",
    page: BuyerCarsPage,
    workingStateKey: "buyerCars",
    preload: {
      working: [
        {
          key: "catalog",
          loader: ({ query, signal }) => carsResource.list({ limit: 100, ...query, listing_status: "published" }, { signal }),
        },
      ],
    },
  },
  {
    name: "buyer.transactions",
    path: "/buyer/transactions",
    shell: "app",
    role: "buyer",
    page: BuyerTransactionsPage,
    workingStateKey: "buyerTransactions",
    preload: {
      working: [
        {
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 100 }, { signal }).catch(() => listLoadFailed({ transactions: [] })),
        },
      ],
    },
  },
  {
    name: "buyer.payment-status",
    path: "/buyer/transactions/:id",
    shell: "app",
    role: "buyer",
    page: PaymentStatusPage,
    workingStateKey: "buyerPaymentStatus",
    preload: {
      working: [
        {
          key: "transaction",
          loader: ({ params, signal }) => buyerTransactionDetailPreloadService.detailOrFetch(params.id, { signal }).catch(detailLoadFailed),
        },
      ],
    },
  },
];
