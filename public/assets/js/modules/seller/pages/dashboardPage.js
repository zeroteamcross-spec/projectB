import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { detectLogoTone, knownLogoTone } from "../../../theme/logoTone.js";
import { sellerDashboardService } from "../services/sellerDashboardService.js";
import { sellerState } from "../state/sellerState.js";
import { isMenuHidden, menuTitleNode } from "../state/sellerMenuLabels.js";
import { SellerTaskLauncher } from "../components/sellerTaskLauncher.js";
import { SellerDashboardAnalytics, SellerMarketingKpis } from "../components/sellerDashboardAnalytics.js";
import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { transactionsResource } from "../../../resources/transactionsResource.js";
import { carsResource } from "../../../resources/carsResource.js";

export function SellerDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;
  let controller = null;
  const analytics = { state: "loading", transactionStats: null, carStats: null, animate: false, version: 0 };
  // Pemilik showroom: 6 kartu Ringkasan Marketing + 6 slide grafiknya
  // (tugas 086/087), periode bawaan 1 bulan (Bulan ini). Ganti periode hanya
  // memuat ulang ringkasan; stok mobil dimuat sekali.
  const marketing = { state: "loading", summary: null, carStats: null, period: "this_month", slide: "", busy: false, animate: false, animated: false, version: 0 };
  let marketingController = null;

  const loadMarketing = (router, period = marketing.period) => {
    marketingController?.abort();
    marketingController = new AbortController();
    const { signal } = marketingController;
    marketing.period = period;
    marketing.busy = marketing.state === "ready";
    if (!marketing.busy) {
      marketing.state = "loading";
    }
    marketing.version += 1;
    render(root, router, notFound, analytics, marketing);
    Promise.all([
      affiliatesResource.sellerMarketingSummary({ period }, { signal }).catch(() => null),
      marketing.carStats ? Promise.resolve(marketing.carStats) : carsResource.sellerStats({ signal }).catch(() => null),
    ]).then(([summary, carStats]) => {
      if (signal.aborted) {
        return;
      }
      marketing.summary = summary;
      marketing.carStats = carStats ?? marketing.carStats;
      marketing.state = summary ? "ready" : "error";
      marketing.busy = false;
      marketing.animate = Boolean(summary) && !marketing.animated;
      marketing.animated = marketing.animated || Boolean(summary);
      marketing.version += 1;
      render(root, router, notFound, analytics, marketing);
      marketing.animate = false;
    });
  };

  // Statistik grafik dimuat di halaman (bukan preload rute) supaya tidak
  // dibuang saat hidrasi berikutnya dimulai. Staf memakai grafik lama.
  const loadStats = (router) => {
    if (isOwner()) {
      loadMarketing(router);
      return;
    }
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    analytics.state = "loading";
    render(root, router, notFound, analytics, marketing);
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
      render(root, router, notFound, analytics, marketing);
      analytics.animate = false;
    });
  };
  marketing.onPeriod = (router, period) => loadMarketing(router, period);

  return createPageLifecycle({
    mount({ router }) {
      root = document.createElement("div");
      render(root, router, notFound, analytics, marketing);
      return root;
    },
    hydrate({ router }) {
      render(root, router, notFound, analytics, marketing);
    },
    bindEvents({ router }) {
      // Dimuat dulu, baru berlangganan store (subscribe langsung memanggil
      // callback sekali), supaya ringkasan tidak diminta dua kali.
      loadStats(router);
      unsubscribe = appStore.subscribe(() => {
        // Peran baru diketahui setelah halaman terbuka: pemilik tetap mendapat ringkasannya.
        if (isOwner() && !marketingController) {
          loadMarketing(router);
        }
        render(root, router, notFound, analytics, marketing);
      });
      return () => {
        controller?.abort();
        marketingController?.abort();
        unsubscribe?.();
      };
    },
    dispose() {
      controller?.abort();
      marketingController?.abort();
      controller = null;
      marketingController = null;
      unsubscribe = null;
    },
  });
}

function isOwner() {
  return (appStore.get("auth.user.role", "") || appStore.get("auth.role", "")) === "seller";
}

/** Kartu Ringkasan Marketing membuka halaman rinciannya, memakai periode yang sama. */
function marketingLinks(router, period) {
  const report = !isMenuHidden(appStore, "seller.affiliate_commissions");
  const open = (path) => () => router?.navigate(path);
  const query = `period=${encodeURIComponent(period)}`;
  return {
    listing: isMenuHidden(appStore, "seller.cars") ? null : open("/seller/cars"),
    leads: report ? open(`/seller/affiliate-commissions?tab=klik&${query}`) : null,
    // Total Visit = kunjungan dealer: daftarnya di Data Pelanggan, tab Visit Dealer.
    visits: isMenuHidden(appStore, "seller.customers") ? null : open("/seller/customers?tab=visit"),
    bookings: report ? open(`/seller/affiliate-commissions?${query}`) : null,
    paidOff: report ? open(`/seller/affiliate-commissions?${query}`) : null,
    commission: report ? open(`/seller/affiliate-commissions?${query}`) : null,
  };
}

function render(root, router, notFound, analytics = {}, marketing = null) {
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
  // Kartu hijau membuka Report Penjualan Marketing (Komisi Marketing): hanya
  // pemilik showroom, dan selama menu Komisi Marketing tidak disembunyikan.
  const canOpenSalesReport = role === "seller" && !isMenuHidden(appStore, "seller.affiliate_commissions");
  const owner = role === "seller" && Boolean(marketing);
  const marketingWord = () => menuTitleNode(appStore, "span", "", "seller.affiliates", "Marketing");
  const parts = [
    {
      slot: "hero",
      key: JSON.stringify([notFound, summary.showroomName, summary.showroomReady, showroom?.header_logo_url ?? ""]),
      build: () => sellerHero({ router, summary, showroom, notFound }),
    },
    owner ? {
      slot: "marketing",
      key: JSON.stringify([marketing.state, marketing.version, canOpenSalesReport, isMenuHidden(appStore, "seller.cars")]),
      build: () => applyDesignHook(SellerMarketingKpis({
        summary: marketing.summary,
        carStats: marketing.carStats,
        state: marketing.state,
        period: marketing.period,
        busy: marketing.busy,
        animate: marketing.animate,
        marketingWord,
        onPeriod: (period) => marketing.onPeriod(router, period),
        onRetry: () => marketing.onPeriod(router, marketing.period),
        links: marketingLinks(router, marketing.period),
        slide: marketing.slide,
        onSlide: (key) => {
          marketing.slide = key;
        },
      }), "seller.dashboard.marketing"),
    } : {
      slot: "analytics",
      key: JSON.stringify([analytics.state, analytics.version ?? 0, canOpenSalesReport]),
      build: () => applyDesignHook(SellerDashboardAnalytics({
        transactionStats: analytics.transactionStats,
        carStats: analytics.carStats,
        state: analytics.state,
        animate: analytics.animate,
        onRetry: analytics.onRetry,
        marketingWord,
        onOpenSalesReport: canOpenSalesReport ? () => router?.navigate("/seller/affiliate-commissions") : null,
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
  while (layout.children.length > parts.length) {
    layout.lastElementChild.remove();
  }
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

  const logo = showroomLogoBox(String(showroom?.header_logo_url ?? "").trim());

  const now = new Date();
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    dashboardEyebrow(notFound ? "" : `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`),
    textNode("h1", "truncate text-lg font-bold tracking-tight text-gray-950 sm:text-2xl", notFound ? "Halaman showroom tidak ditemukan" : (summary.showroomName ?? "Showroom")),
  );
  identity.append(logo, copy);

  const carsButton = Button({
    // Sama dengan nama menunya, supaya pemilik tahu tombol dan menu ini
    // membuka halaman yang sama.
    label: "Katalog",
    onClick: () => router?.navigate("/seller/cars"),
    designHook: "shared.button.primary",
  });
  carsButton.id = "slr_manage_cars_button";
  carsButton.prepend(createIcon("car", { className: "h-4 w-4" }));

  const showroomButton = Button({
    label: "Showroom Saya",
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

/**
 * Kotak logo di kartu kepala. Tanpa logo: kotak berwarna showroom berisi
 * icon. Dengan logo: kotak mengikuti bentuk logonya (logo header biasanya
 * memanjang, jadi kotak persegi membuatnya sangat kecil), di atas latar yang
 * sama dengan header showroom itu -- warna showroom bila ada, putih bila
 * tidak. Logo putih tanpa warna showroom mendapat warna utama aplikasi
 * supaya tidak hilang di atas putih.
 */
function showroomLogoBox(logoUrl) {
  ensureHeroLogoStyle();
  const box = document.createElement("span");
  box.id = "slr_hero_logo";
  const iconOnly = () => {
    box.className = "slr-dash-hero-mark";
    box.replaceChildren(createIcon("showroom", { className: "h-6 w-6" }));
  };
  if (!logoUrl) {
    iconOnly();
    return box;
  }

  box.className = "slr-dash-hero-logo";
  const img = document.createElement("img");
  img.src = logoUrl;
  // Nama showroom sudah tertulis tepat di sebelahnya.
  img.alt = "";
  img.className = "slr-dash-hero-logo-img";
  img.addEventListener("error", iconOnly, { once: true });
  box.append(img);

  const applyTone = (tone) => box.classList.toggle("is-light-logo", tone === "light");
  const known = knownLogoTone(logoUrl);
  if (known) {
    applyTone(known);
  } else {
    detectLogoTone(logoUrl).then(applyTone);
  }
  return box;
}

const HERO_LOGO_STYLE_ID = "slr_dash_hero_logo_style";

function ensureHeroLogoStyle() {
  if (document.getElementById(HERO_LOGO_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = HERO_LOGO_STYLE_ID;
  style.textContent = `
    .slr-dash-hero-mark,
    .slr-dash-hero-logo {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      height: 3rem;
      min-width: 3rem;
      overflow: hidden;
      border-radius: 0.75rem;
    }
    .slr-dash-hero-mark {
      width: 3rem;
      color: #ffffff;
      background: linear-gradient(135deg, var(--slr-header-start, #1e81b0), var(--slr-header-end, #0a5f9e));
    }
    .slr-dash-hero-logo {
      max-width: 7.5rem;
      padding: 0.375rem 0.5rem;
      border: 1px solid #e5e7eb;
      background: #ffffff;
    }
    /* Latar yang sama dengan header showroom ini. */
    html[data-slr-header] .slr-dash-hero-logo {
      border-color: transparent;
      background: var(--slr-header-start);
    }
    html:not([data-slr-header="dark"]) .slr-dash-hero-logo.is-light-logo {
      border-color: transparent;
      background: var(--pb-brand-primary, #1e81b0);
    }
    .slr-dash-hero-logo-img {
      display: block;
      width: auto;
      height: 100%;
      max-width: 100%;
      object-fit: contain;
    }
    @media (min-width: 640px) {
      .slr-dash-hero-mark { width: 3.5rem; }
      .slr-dash-hero-mark,
      .slr-dash-hero-logo { height: 3.5rem; min-width: 3.5rem; }
      .slr-dash-hero-logo { max-width: 11rem; }
    }
  `;
  document.head.append(style);
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

// "Dashboard · Desember 2026": kata "Dashboard" mengikuti nama menu
// Dashboard pilihan showroom (Master Menu).
function dashboardEyebrow(period) {
  const eyebrow = document.createElement("p");
  eyebrow.className = "text-xs font-semibold text-gray-500";
  eyebrow.append(menuTitleNode(appStore, "span", "", "seller.dashboard", "Dashboard"));
  if (period) {
    eyebrow.append(document.createTextNode(` · ${period}`));
  }
  return eyebrow;
}
