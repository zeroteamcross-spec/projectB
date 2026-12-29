import { favoritesStore } from "../../state/favoritesStore.js";
import { profileResource } from "../../resources/profileResource.js";
import { transactionsResource } from "../../resources/transactionsResource.js";
import { dealerVisitsResource } from "../../resources/dealerVisitsResource.js";
import { adminMasterService } from "../admin/services/adminMasterService.js";
import { buyerTransactionDetailPreloadService } from "./services/buyerTransactionDetailPreloadService.js";
import { loadBuyerLatestCars } from "./services/buyerHomeShowroomService.js";
import { loadBuyerHomeSliders } from "./services/buyerHomeSliderService.js";
import { BuyerDashboardPage } from "./pages/dashboardPage.js";
import { BuyerFavoritesPage } from "./pages/favoritesPage.js";
import { BuyerPortfolioPage } from "./pages/portfolioPage.js";
import { BuyerTransactionsPage } from "./pages/transactionsPage.js";
import { PaymentStatusPage } from "./pages/paymentStatusPage.js";
import { detailLoadFailed, listLoadFailed } from "../../utils/pageLoadFailure.js";
import { getBuyerShowroomCatalogUrl } from "../../utils/buyerShowroomUrl.js";

/**
 * Alamat lama yang isinya sudah ada di halaman lain (Profil, katalog
 * showroom): tetap bisa dibuka dari bookmark, tapi langsung diganti ke
 * halaman barunya tanpa menambah riwayat, jadi tombol kembali tidak memantul
 * ke sini.
 */
function replaceWith(resolveTarget) {
  return () => {
    const target = resolveTarget() || "/buyer";
    window.setTimeout(() => {
      window.history.replaceState(null, "", target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, 0);
    return document.createElement("div");
  };
}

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
          // Rekap Transaksi Beranda menghitung dari daftar ini: ambil sebanyak
          // halaman Riwayat (100), bukan 10 terbaru saja.
          key: "transactions",
          loader: ({ signal }) => transactionsResource.list({ limit: 100 }, { signal }).catch(() => listLoadFailed({ transactions: [] })),
        },
        {
          // Jadwal Visit (QR check-in) di atas Mobil Favoritmu.
          key: "dealerVisits",
          loader: ({ signal }) => dealerVisitsResource.buyerScheduled({ signal })
            .then((visits) => ({ visits }))
            .catch(() => listLoadFailed({ visits: [] })),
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
          // Slider showroom yang terakhir dilihat (Slider Showroom) bila ada,
          // selain itu slider Carlynk. Lihat buyerHomeSliderService.js.
          key: "sliders",
          loader: ({ signal }) => loadBuyerHomeSliders({ signal }).catch(() => ({ sliders: [], meta: {} })),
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
    // Isinya sama dengan Profil.
    page: replaceWith(() => "/profile"),
  },
  {
    name: "buyer.cars",
    path: "/buyer/cars",
    shell: "app",
    role: "buyer",
    // Dulu daftar mobil semua showroom; pembeli sekarang memakai katalog
    // showroom yang sedang ia lihat.
    page: replaceWith(getBuyerShowroomCatalogUrl),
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
