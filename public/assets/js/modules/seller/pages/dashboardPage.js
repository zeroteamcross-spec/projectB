import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerDashboardService } from "../services/sellerDashboardService.js";
import { sellerState } from "../state/sellerState.js";
import { SellerShowroomPanel } from "../components/sellerShowroomPanel.js";
import { SellerTaskLauncher } from "../components/sellerTaskLauncher.js";
import { SellerDashboardAnalytics } from "../components/sellerDashboardAnalytics.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { transactionsResource } from "../../../resources/transactionsResource.js";
import { carsResource } from "../../../resources/carsResource.js";

export function SellerDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;
  let controller = null;
  const analytics = { state: "loading", transactionStats: null, carStats: null };

  // Statistik grafik dimuat di halaman (bukan preload rute) supaya tidak
  // dibuang saat hidrasi berikutnya dimulai.
  const loadStats = (router) => {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    analytics.state = "loading";
    render(root, router, notFound, analytics);
    Promise.all([
      transactionsResource.stats({ signal }).catch(() => null),
      carsResource.sellerStats({ signal }).catch(() => null),
    ]).then(([transactionStats, carStats]) => {
      if (signal.aborted) {
        return;
      }
      analytics.transactionStats = transactionStats;
      analytics.carStats = carStats;
      analytics.state = transactionStats ? "ready" : "error";
      analytics.onRetry = () => loadStats(router);
      render(root, router, notFound, analytics);
    });
  };

  return createPageLifecycle({
    mount({ router }) {
      root = document.createElement("div");
      render(root, router, notFound, analytics);
      return root;
    },
    hydrate({ router }) {
      render(root, router, notFound, analytics);
    },
    bindEvents({ router }) {
      unsubscribe = appStore.subscribe(() => render(root, router, notFound, analytics));
      loadStats(router);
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

function render(root, router, notFound, analytics = {}) {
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
  const summary = withServerCounts(sellerDashboardService.summarize({ showroom, cars, transactions }), analytics);

  const layout = document.createElement("section");
  layout.id = "slr_page_section";
  layout.className = "grid min-w-0 gap-6";

  layout.append(
    sellerHero({ router, summary, notFound }),
    applyDesignHook(SellerDashboardAnalytics({
      transactionStats: analytics.transactionStats,
      carStats: analytics.carStats,
      state: analytics.state,
      onRetry: analytics.onRetry,
    }), "seller.dashboard.analytics"),
    applyDesignHook(SellerShowroomPanel({ summary }), "seller.dashboard.showroom"),
    applyDesignHook(SellerTaskLauncher({ router }), "seller.dashboard.tasks")
  );

  root.replaceChildren(layout);
}

/**
 * Angka di hero memakai hitungan server bila sudah ada; daftar lokal hanya
 * berisi 12 mobil / 10 transaksi terbaru.
 */
function withServerCounts(summary, analytics = {}) {
  const carStatuses = analytics.carStats?.statuses;
  const transactionStatuses = analytics.transactionStats?.statuses;
  return {
    ...summary,
    ...(carStatuses ? {
      totalCars: Number(carStatuses.published ?? 0) + Number(carStatuses.reserved ?? 0) + Number(carStatuses.draft ?? 0),
      publishedCars: Number(carStatuses.published ?? 0),
      draftCars: Number(carStatuses.draft ?? 0),
    } : {}),
    ...(transactionStatuses ? {
      totalTransactions: Number(analytics.transactionStats?.total ?? 0),
    } : {}),
  };
}

function sellerHero({ router, summary = {}, notFound = false }) {
  const section = document.createElement("section");
  section.id = "slr_hero_section";
  section.className = "relative overflow-hidden rounded-[2rem] border border-[var(--pb-border)] bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(250,244,237,0.86),rgba(234,244,249,0.74))] p-5 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl transition-shadow duration-150 sm:p-6 lg:p-7";

  const layout = document.createElement("div");
  layout.className = "relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end";

  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-3";

  const icon = document.createElement("div");
  icon.className = "grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,#1e81b0,#1e81b0)] text-white shadow-[0_16px_40px_rgba(30,129,176,0.22)]";
  icon.append(createIcon("showroom", { className: "h-5 w-5" }));

  copy.append(
    icon,
    textNode("p", "text-[10px] font-black uppercase tracking-[0.18em] text-[var(--pb-brand-secondary)]", ""),
    textNode("h1", "max-w-2xl text-2xl font-black leading-tight tracking-normal text-gray-950 sm:text-3xl", notFound ? "Halaman showroom tidak ditemukan" : "Dashboard Showroom"),
    textNode("p", "max-w-2xl text-xs leading-6 text-gray-600", ""),
  );

  const stats = document.createElement("section");
  stats.id = "slr_hero_stats_section";
  stats.className = "grid gap-2 sm:grid-cols-3 lg:min-w-[360px]";
  [
    ["Unit", summary.totalCars ?? 0],
    ["Published", summary.publishedCars ?? 0],
    ["Follow up", summary.pendingTransactions ?? 0],
  ].forEach(([label, value]) => {
    const stat = document.createElement("section");
    stat.id = `slr_hero_stat_${String(label).toLowerCase().replace(/\s+/g, "_")}_section`;
    stat.className = "rounded-[1.25rem] border border-[var(--pb-card-border)] bg-white/78 p-3 shadow-sm";
    stat.append(
      textNode("p", "text-[10px] font-black uppercase tracking-[0.14em] text-gray-500", label),
      textNode("p", "text-xl font-black text-gray-950", String(value)),
    );
    stats.append(stat);
  });

  const carsButton = Button({
    label: "Kelola mobil",
    onClick: () => router?.navigate("/seller/cars"),
    designHook: "shared.button.primary",
  });
  carsButton.id = "slr_manage_cars_button";
  carsButton.prepend(createIcon("car", { className: "h-4 w-4" }));

  const showroomButton = Button({
    label: "Showroom",
    variant: "secondary",
    onClick: () => router?.navigate("/seller/showroom"),
    designHook: "shared.button.secondary",
  });
  showroomButton.id = "slr_manage_showroom_button";
  showroomButton.prepend(createIcon("showroom", { className: "h-4 w-4" }));

  const side = document.createElement("section");
  side.id = "slr_hero_actions_section";
  side.className = "grid gap-3";
  const actions = document.createElement("div");
  actions.className = "grid gap-2 sm:grid-cols-2";
  actions.append(carsButton, showroomButton);
  side.append(stats, actions);

  layout.append(copy, side);
  section.append(layout);
  return section;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
