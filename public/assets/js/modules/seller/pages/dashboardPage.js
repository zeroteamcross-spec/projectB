import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { sellerDashboardService } from "../services/sellerDashboardService.js";
import { transactionsResource } from "../../../resources/transactionsResource.js";
import { carsResource } from "../../../resources/carsResource.js";
import { sellerState } from "../state/sellerState.js";
import { SellerDashboardOverview } from "../components/sellerDashboardOverview.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";

export function SellerDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;
  let serverStats = null;
  let controller = null;

  return createPageLifecycle({
    mount({ router }) {
      root = document.createElement("div");
      render(root, router, notFound, serverStats);
      return root;
    },
    hydrate({ router }) {
      render(root, router, notFound, serverStats);
    },
    bindEvents({ router }) {
      unsubscribe = appStore.subscribe(() => render(root, router, notFound, serverStats));
      controller = new AbortController();
      loadServerStats(controller.signal).then((stats) => {
        if (!controller?.signal.aborted) {
          serverStats = stats;
          render(root, router, notFound, serverStats);
        }
      });
      return () => {
        controller?.abort();
        unsubscribe?.();
      };
    },
    dispose() {
      controller?.abort();
      controller = null;
      unsubscribe = null;
    },
  });
}

/**
 * Angka kotak Dashboard dihitung dari semua data di server, bukan dari 12
 * mobil / 10 transaksi yang dimuat untuk tabel.
 */
async function loadServerStats(signal) {
  const [transactionSummary, publishedCars, draftCars] = await Promise.all([
    transactionsResource.summary({ signal }).catch(() => null),
    carsResource.sellerList({ listing_status: "published", limit: 1 }, { signal }).catch(() => null),
    carsResource.sellerList({ listing_status: "draft", limit: 1 }, { signal }).catch(() => null),
  ]);
  return {
    publishedCars: publishedCars?.meta?.total ?? null,
    draftCars: draftCars?.meta?.total ?? null,
    needsFollowUp: transactionSummary?.needs_follow_up ?? null,
    dealThisMonth: transactionSummary?.deal_this_month ?? null,
  };
}

function render(root, router, notFound, serverStats = null) {
  if (!root) {
    return;
  }

  const snapshotShowroom = sellerState.snapshot("showroom", null);
  const snapshotCars = sellerState.snapshot("cars", { cars: [] });
  const snapshotTransactions = sellerState.snapshot("transactions", { transactions: [] });
  const showroom = sellerState.working("sellerDashboard", "showroom", snapshotShowroom);
  const workingCars = sellerState.working("sellerDashboard", "cars", snapshotCars);
  const workingTransactions = sellerState.working("sellerDashboard", "transactions", snapshotTransactions);
  const cars = workingCars?.cars ?? snapshotCars?.cars ?? [];
  const transactions = workingTransactions?.transactions ?? snapshotTransactions?.transactions ?? [];

  // Selama ringkasan server belum datang, angka sementara diambil dari data
  // yang sudah dimuat supaya kotak tidak kosong.
  const local = sellerDashboardService.summarize({ showroom, cars, transactions });
  const pick = (value, fallback) => (value === null || value === undefined ? fallback : value);
  const stats = {
    publishedCars: pick(serverStats?.publishedCars, local.publishedCars),
    draftCars: pick(serverStats?.draftCars, cars.filter((car) => car.listing_status === "draft").length),
    needsFollowUp: pick(serverStats?.needsFollowUp, transactions.filter((item) => (item.transaction_status ?? item.status) === "dp_paid").length),
    dealThisMonth: pick(serverStats?.dealThisMonth, null),
  };

  const overview = applyDesignHook(SellerDashboardOverview({
    stats,
    transactions,
    notFound,
    onOpenTransactions: () => router?.navigate("/seller/transactions"),
  }), "seller.dashboard.overview");

  root.replaceChildren(overview);
}
