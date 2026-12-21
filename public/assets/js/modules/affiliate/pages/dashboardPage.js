import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { affiliateDashboardService } from "../services/affiliateDashboardService.js";
import { AffiliateDashboardAnalytics } from "../components/affiliateDashboardAnalytics.js";
import {
  AffiliateDashboardHero,
  AffiliateDashboardRecent,
  AffiliateDashboardShortcuts,
  AffiliateDashboardShowroom,
} from "../components/affiliateDashboardSections.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../components/affiliateAccountShell.js";

/*
 * Dashboard marketing: kepala dengan link marketing, grafik (klik, komisi,
 * status komisi, link terpopuler, corong konversi), aksi cepat, komisi
 * terbaru, dan showroom. Grafik dari GET /affiliate/me/stats, dimuat di
 * halaman (seperti Dashboard showroom); profil dari preload rute.
 *
 * Tiap bagian digambar ulang hanya kalau isinya berubah, supaya perubahan
 * store (mis. notifikasi) tidak memotong slider dan animasi grafik.
 */

const INTRO_MS = 1400;

export function AffiliateDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  let controller = null;
  let introTimer = null;
  const view = {
    copying: false,
    analytics: { state: "loading", stats: null, animate: false, version: 0, onRetry: null },
  };

  const rerender = () => render(root, currentContext, notFound, view, actions);

  const loadStats = () => {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    view.analytics.state = "loading";
    view.analytics.version += 1;
    rerender();
    affiliateDashboardService.stats({ signal }).catch(() => null).then((stats) => {
      if (signal.aborted) {
        return;
      }
      view.analytics.stats = stats;
      view.analytics.state = stats ? "ready" : "error";
      view.analytics.animate = true;
      view.analytics.version += 1;
      view.analytics.onRetry = () => loadStats();
      rerender();
      view.analytics.animate = false;
    });
  };

  const actions = {
    navigate(path) {
      currentContext?.router?.navigate(path);
    },
    openLanding() {
      const url = affiliateDashboardService.landingUrl(currentAffiliate());
      if (!url) {
        showToast("Link landing marketing belum tersedia.", { type: "info" });
        return;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    },
    async copyLanding() {
      const url = affiliateDashboardService.landingUrl(currentAffiliate());
      if (!url) {
        showToast("Link landing marketing belum tersedia.", { type: "info" });
        return;
      }
      view.copying = true;
      rerender();
      try {
        await navigator.clipboard.writeText(url);
        showToast("Link marketing berhasil disalin.", { type: "success" });
      } catch (error) {
        showToast("Clipboard tidak tersedia di browser ini.", { type: "error" });
      } finally {
        view.copying = false;
        rerender();
      }
    },
    async shareLanding() {
      const affiliate = currentAffiliate();
      const url = affiliateDashboardService.landingUrl(affiliate);
      if (!url) {
        showToast("Link landing marketing belum tersedia.", { type: "info" });
        return;
      }
      if (typeof navigator.share !== "function") {
        await actions.copyLanding();
        return;
      }
      const showroomName = affiliate?.showroom?.name || "showroom kami";
      try {
        await navigator.share({ title: showroomName, text: `Lihat pilihan mobil di ${showroomName}`, url });
      } catch (error) {
        if (error?.name !== "AbortError") {
          await actions.copyLanding();
        }
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
    },
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => rerender());
      loadStats();
      // Animasi masuk bagian-bagian hanya saat halaman pertama dibuka.
      introTimer = setTimeout(() => root?.querySelector("[data-afd-frame]")?.classList.remove("afd-intro"), INTRO_MS);
      return () => {
        controller?.abort();
        clearTimeout(introTimer);
        unsubscribe?.();
      };
    },
    dispose() {
      controller?.abort();
      controller = null;
      clearTimeout(introTimer);
      unsubscribe = null;
    },
  });
}

function render(root, context, notFound, view, actions) {
  if (!root || !context) {
    return;
  }

  const snapshotAffiliate = appStore.get("snapshot.affiliate_admin.affiliateProfile.data", null);
  const workingAffiliate = appStore.get("working.affiliateDashboard.profile.data", null);
  const hydratedAt = appStore.get("working.affiliateDashboard.profile.hydratedAt", 0) ?? 0;
  const affiliate = workingAffiliate ?? snapshotAffiliate ?? null;

  let frame = root.querySelector("[data-afd-frame]");
  if (!frame) {
    frame = document.createElement("div");
    frame.dataset.afdFrame = "true";
    frame.className = "afd-intro grid min-w-0 w-full gap-4";
    root.replaceChildren(AffiliateAccountLayout({
      activePath: context.path,
      title: "Dashboard Marketing",
      subtitle: "Akun marketing",
      icon: "affiliate",
      actions: affiliateAccountActions(context),
      children: [frame],
    }));
  }

  const parts = [];
  if (notFound) {
    parts.push({
      slot: "not-found",
      key: "1",
      build: () => EmptyState({
        title: "Halaman marketing tidak ditemukan",
        description: "Halaman yang Anda buka tidak tersedia. Berikut dashboard marketing Anda.",
      }),
    });
  }

  if (!affiliate) {
    parts.push(hydratedAt
      ? {
        slot: "state",
        key: "not-ready",
        build: () => EmptyState({
          title: "Marketing belum siap",
          description: "Akun ini belum terhubung ke profil marketing aktif. Showroom perlu membuat marketing terlebih dahulu atau data marketing belum lengkap.",
        }),
      }
      : {
        slot: "state",
        key: "loading",
        build: () => EmptyState({
          title: "Memuat dashboard marketing",
          description: "Profil marketing dan ringkasan aktivitas sedang dimuat.",
        }),
      });
  } else {
    const landingUrl = affiliateDashboardService.landingUrl(affiliate);
    const statusMeta = affiliateDashboardService.statusMeta(affiliate.status);
    const recent = Array.isArray(affiliate.recent_ledgers) ? affiliate.recent_ledgers : [];
    const recentTotal = Number(affiliate.ledger_meta?.total ?? recent.length);
    parts.push(
      {
        slot: "hero",
        key: JSON.stringify([affiliate.id, affiliate.user?.name, affiliate.showroom?.name, affiliate.status, affiliate.referral_code, landingUrl, view.copying]),
        build: () => applyDesignHook(AffiliateDashboardHero({
          affiliate,
          landingUrl,
          statusMeta,
          copying: view.copying,
          onCopy: () => actions.copyLanding(),
          onShare: () => actions.shareLanding(),
          onOpen: () => actions.openLanding(),
        }), "affiliate.dashboard.identity"),
      },
      {
        slot: "analytics",
        key: JSON.stringify([view.analytics.state, view.analytics.version]),
        build: () => applyDesignHook(AffiliateDashboardAnalytics({
          stats: view.analytics.stats,
          state: view.analytics.state,
          animate: view.analytics.animate,
          onRetry: view.analytics.onRetry,
          landingPath: affiliateDashboardService.landingPath(affiliate),
        }), "affiliate.dashboard.summary"),
      },
      {
        slot: "shortcuts",
        key: "1",
        build: () => applyDesignHook(AffiliateDashboardShortcuts({ onNavigate: (path) => actions.navigate(path) }), "affiliate.dashboard.quick_actions"),
      },
      {
        slot: "recent",
        key: JSON.stringify([recentTotal, recent.map((ledger) => [ledger.id, ledger.ledger_status, ledger.amount])]),
        build: () => applyDesignHook(AffiliateDashboardRecent({
          ledgers: recent,
          total: recentTotal,
          onOpenLedger: () => actions.navigate("/affiliate/ledger"),
        }), "affiliate.dashboard.activity"),
      },
      {
        slot: "showroom",
        key: JSON.stringify([affiliate.showroom ?? null, affiliate.seller?.name ?? "", affiliate.seller?.phone_number ?? ""]),
        build: () => applyDesignHook(AffiliateDashboardShowroom({ affiliate }), "affiliate.dashboard.owner"),
      },
    );
  }

  parts.forEach((part, index) => {
    const current = frame.children[index];
    if (current && current.dataset.afdSlot === part.slot && current.dataset.afdKey === part.key) {
      return;
    }
    const node = part.build();
    node.dataset.afdSlot = part.slot;
    node.dataset.afdKey = part.key;
    node.style.setProperty("--afd-intro-delay", `${index * 90}ms`);
    if (current) {
      current.replaceWith(node);
    } else {
      frame.append(node);
    }
  });
  while (frame.children.length > parts.length) {
    frame.lastElementChild.remove();
  }
}

function currentAffiliate() {
  return appStore.get("working.affiliateDashboard.profile.data", null)
    ?? appStore.get("snapshot.affiliate_admin.affiliateProfile.data", null)
    ?? null;
}
