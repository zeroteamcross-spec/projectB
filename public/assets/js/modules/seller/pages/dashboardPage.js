import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerDashboardService } from "../services/sellerDashboardService.js";
import { sellerState } from "../state/sellerState.js";
import { SellerTaskLauncher } from "../components/sellerTaskLauncher.js";
import { SellerDashboardAnalytics } from "../components/sellerDashboardAnalytics.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { transactionsResource } from "../../../resources/transactionsResource.js";
import { carsResource } from "../../../resources/carsResource.js";

export function SellerDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;
  let controller = null;
  const analytics = { state: "loading", transactionStats: null, carStats: null, animate: false, version: 0 };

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
      analytics.animate = true;
      analytics.version = (analytics.version ?? 0) + 1;
      analytics.onRetry = () => loadStats(router);
      render(root, router, notFound, analytics);
      analytics.animate = false;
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
  const summary = sellerDashboardService.summarize({ showroom, cars, transactions });

  // Layout dan tiap bagian dipertahankan selama isinya sama, supaya render
  // ulang dari store tidak memotong animasi masuk yang sedang berjalan.
  let layout = root.querySelector(":scope > #slr_page_section");
  if (!layout) {
    layout = document.createElement("section");
    layout.id = "slr_page_section";
    // Animasi masuk kepala & aksi cepat hanya saat halaman pertama dibuka.
    layout.className = "slr-anim-intro grid min-w-0 gap-5";
    root.replaceChildren(layout);
  }

  const role = appStore.get("auth.user.role", "") || appStore.get("auth.role", "");
  const parts = [
    {
      slot: "hero",
      key: JSON.stringify([notFound, summary.showroomName, summary.showroomReady, showroom?.header_logo_url ?? ""]),
      build: () => sellerHero({ router, summary, showroom, notFound }),
    },
    {
      slot: "analytics",
      key: JSON.stringify([analytics.state, analytics.version ?? 0]),
      build: () => applyDesignHook(SellerDashboardAnalytics({
        transactionStats: analytics.transactionStats,
        carStats: analytics.carStats,
        state: analytics.state,
        animate: analytics.animate,
        onRetry: analytics.onRetry,
      }), "seller.dashboard.analytics"),
    },
    {
      slot: "tasks",
      key: JSON.stringify([role]),
      build: () => withDelay(applyDesignHook(SellerTaskLauncher({ router }), "seller.dashboard.tasks"), 240),
    },
  ];

  parts.forEach((part, index) => {
    const current = layout.children[index];
    if (current && current.dataset.slrSlot === part.slot && current.dataset.slrKey === part.key) {
      return;
    }
    const node = part.build();
    node.dataset.slrSlot = part.slot;
    node.dataset.slrKey = part.key;
    if (current) {
      current.replaceWith(node);
    } else {
      layout.append(node);
    }
  });
}

function withDelay(node, ms) {
  node?.style?.setProperty("--slr-delay", `${ms}ms`);
  return node;
}

const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/**
 * Kepala dashboard: identitas showroom + aksi utama. Angka ringkas sudah ada
 * di kartu KPI, jadi tidak diulang di sini.
 */
function sellerHero({ router, summary = {}, showroom = null, notFound = false }) {
  const section = document.createElement("section");
  section.id = "slr_hero_section";
  section.className = "slr-dash-card slr-dash-hero relative min-w-0 overflow-hidden p-4 sm:p-5";

  const accent = document.createElement("span");
  accent.className = "pointer-events-none absolute inset-x-0 top-0 h-1";
  accent.style.background = "linear-gradient(90deg, var(--slr-header-start, #1e81b0), var(--slr-header-end, #0a5f9e))";
  accent.setAttribute("aria-hidden", "true");

  const identity = document.createElement("div");
  identity.className = "flex min-w-0 items-center gap-3 sm:gap-4";

  const logo = document.createElement("span");
  logo.className = "grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl text-white sm:h-14 sm:w-14";
  logo.style.background = "linear-gradient(135deg, var(--slr-header-start, #1e81b0), var(--slr-header-end, #0a5f9e))";
  const logoUrl = String(showroom?.header_logo_url ?? "").trim();
  if (logoUrl) {
    const img = document.createElement("img");
    img.src = logoUrl;
    img.alt = "";
    img.className = "h-full w-full border border-gray-200 bg-white object-contain p-1";
    img.addEventListener("error", () => img.replaceWith(createIcon("showroom", { className: "h-6 w-6" })));
    logo.append(img);
  } else {
    logo.append(createIcon("showroom", { className: "h-6 w-6" }));
  }

  const now = new Date();
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("p", "text-xs font-semibold text-gray-500", notFound ? "Dashboard" : `Dashboard · ${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`),
    textNode("h1", "truncate text-lg font-bold tracking-tight text-gray-950 sm:text-2xl", notFound ? "Halaman showroom tidak ditemukan" : (summary.showroomName ?? "Showroom")),
    textNode("p", "text-xs text-gray-500", "Ringkasan penjualan, transaksi, dan stok mobil showroom Anda."),
  );
  identity.append(logo, copy);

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

  const actions = document.createElement("div");
  actions.id = "slr_hero_actions_section";
  actions.className = "slr-dash-hero-actions grid grid-cols-2 gap-2";
  actions.append(carsButton, showroomButton);

  section.append(accent, identity, actions);

  if (!summary.showroomReady && !notFound) {
    const note = document.createElement("p");
    note.id = "slr_hero_showroom_note";
    note.className = "flex items-center gap-2 slr-dash-hero-note rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800";
    note.append(
      createIcon("triangleWarning", { className: "h-4 w-4 shrink-0" }),
      document.createTextNode("Profil showroom belum lengkap. Lengkapi nama dan nomor telepon showroom agar mudah dihubungi pembeli."),
    );
    section.append(note);
  }

  return section;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
