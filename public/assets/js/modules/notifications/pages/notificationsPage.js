import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { authStore } from "../../../state/authStore.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { notificationService } from "../services/notificationService.js";
import { NotificationFilterTabs } from "../components/notificationFilterTabs.js";
import { NotificationsPageList } from "../components/notificationsPageList.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../../buyer/components/buyerMobileFooterNav.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../../affiliate/components/affiliateAccountShell.js";
import {
  AffiliateNotificationsEmpty,
  AffiliateNotificationsError,
  AffiliateNotificationsList,
  AffiliateNotificationsMore,
  AffiliateNotificationsSkeleton,
  AffiliateNotificationsToolbar,
} from "../../affiliate/components/affiliateNotificationsView.js";
import { navigateToLink } from "../utils/navigateToLink.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { BuyerFlatPage, FlatChips, FlatEmpty } from "../../buyer/components/buyerFlatPage.js";
import { createPartnerAccountLayout } from "../../partner/components/partnerAccountLayout.js";
import { PARTNER_NOTIFICATIONS_PATH } from "../../partner/services/partnerService.js";
import { ensurePartnerNotificationsStyle, partnerNotificationsSummary } from "../../partner/components/partnerNotificationsParts.js";
import { ensureShowroomPageStyle } from "../../seller/components/sellerShowroomView.js";
import { notificationToneFor } from "../components/notificationIcon.js";

const PAGE_SIZE = 20;

export function NotificationsPage() {
  let root = null;
  let contextRef = null;
  let unsubscribe = null;
  let unsubscribeAuth = null;

  const state = {
    filter: "all",
    loadingMore: false,
  };

  const actions = {
    async load(filter = state.filter, { append = false, cursor = null } = {}) {
      try {
        await notificationService.loadList({
          status: filter,
          limit: PAGE_SIZE,
          ...(cursor ? { cursor } : {}),
        });
      } catch (error) {
        showToast(error.message || "Notifikasi belum bisa dimuat.", { type: "error" });
      } finally {
        state.loadingMore = false;
        render(root, contextRef, state, actions);
      }
    },
    async changeFilter(filter) {
      if (state.filter === filter && notificationService.working().workingItems.length) {
        return;
      }
      state.filter = filter;
      render(root, contextRef, state, actions);
      await actions.load(filter);
    },
    async markAllRead() {
      try {
        await notificationService.markAllRead();
        showToast("Semua notifikasi ditandai dibaca.", { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal menandai semua notifikasi.", { type: "error" });
      } finally {
        render(root, contextRef, state, actions);
      }
    },
    async loadMore() {
      const working = notificationService.working();
      if (!working.nextCursor || state.loadingMore) {
        return;
      }
      state.loadingMore = true;
      render(root, contextRef, state, actions);
      await actions.load(state.filter, { append: true, cursor: working.nextCursor });
    },
    retry() {
      actions.load(state.filter);
    },
    async open(item) {
      try {
        if (!item.isRead) {
          await notificationService.markRead(item.id);
          render(root, contextRef, state, actions);
        }
        if (item.linkUrl) {
          navigateToLink(item.linkUrl, actions.navigate);
        }
      } catch (error) {
        showToast(error.message || "Gagal menandai notifikasi.", { type: "error" });
      }
    },
    navigate(link) {
      const value = String(link ?? "").trim();
      if (!value) {
        return;
      }
      contextRef?.router?.navigate(value);
    },
    rerender() {
      render(root, contextRef, state, actions);
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      contextRef = context;
      state.filter = "all";
      state.loadingMore = false;
    },
    mount(context) {
      contextRef = context;
      root = document.createElement("section");
      root.id = "ntf_page";
      root.className = "mx-auto grid min-w-0 w-full max-w-[1180px] gap-5 text-[var(--pb-text)]";
      render(root, contextRef, state, actions);
      return root;
    },
    hydrate(context) {
      contextRef = context;
      const working = notificationService.working();
      if (!working.workingItems.length || working.activeFilter !== state.filter) {
        actions.load(state.filter);
      }
    },
    bindEvents(context) {
      contextRef = context;
      unsubscribe = notificationService.subscribe(() => render(root, contextRef, state, actions));
      unsubscribeAuth = subscribeNotificationsBuyerCatalogHrefSync(root);
      return () => {
        unsubscribe?.();
        unsubscribeAuth?.();
      };
    },
    dispose() {
      unsubscribe?.();
      unsubscribeAuth?.();
      unsubscribe = null;
      unsubscribeAuth = null;
      // Lonceng notifikasi di kepala halaman berhenti mendengarkan.
      disposeChildren(root);
      root = null;
    },
  });
}

export function notificationsBuyerCatalogTarget() {
  return getBuyerShowroomCatalogUrl();
}

export function syncNotificationsBuyerCatalogHrefs(root, target = notificationsBuyerCatalogTarget()) {
  const destination = String(target ?? "").trim();
  ["byr_notifications_nav_desktop_catalog", "byr_nav_mobile_catalog"].forEach((id) => {
    const link = root?.querySelector?.(`#${id}`);
    if (!link) {
      return;
    }

    if (destination) {
      link.setAttribute("href", destination);
      link.removeAttribute("aria-disabled");
      return;
    }

    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
  });
}

export function subscribeNotificationsBuyerCatalogHrefSync(root) {
  return appStore.subscribe((_, action) => {
    if (action === "state:init" || action === "auth:set-context") {
      syncNotificationsBuyerCatalogHrefs(root);
    }
  });
}

function render(root, context, state, actions) {
  if (!root) {
    return;
  }

  const working = notificationService.working();
  const items = working.workingItems ?? [];
  const isLoadingInitial = Boolean(working.isLoading && !items.length);
  const unreadCount = Number(working.unreadCount ?? 0);
  const isBuyer = authStore.role() === "buyer" || authStore.user()?.role === "buyer";
  const isAffiliate = authStore.role() === "affiliate_admin" || authStore.user()?.role === "affiliate_admin";
  const isPartner = authStore.role() === "partner" || authStore.user()?.role === "partner";
  const isSeller = ["seller", "seller_staff"].includes(authStore.role()) || ["seller", "seller_staff"].includes(authStore.user()?.role);

  if (isPartner) {
    updatePartnerNotifications(root, state, actions, {
      working,
      items,
      isLoadingInitial,
      unreadCount,
    });
    return;
  }

  if (isBuyer) {
    updateBuyerNotifications(root, context, state, actions, {
      working,
      items,
      isLoadingInitial,
      unreadCount,
    });
    return;
  }

  if (isAffiliate) {
    updateAffiliateNotifications(root, context, state, actions, {
      working,
      items,
      isLoadingInitial,
      unreadCount,
    });
    return;
  }

  if (isSeller) {
    updateSellerNotifications(root, context, state, actions, {
      working,
      items,
      isLoadingInitial,
      unreadCount,
    });
    return;
  }

  updateDefaultNotifications(root, state, actions, {
    working,
    items,
    isLoadingInitial,
    unreadCount,
  });
}

const SELLER_EMPTY_COPY = {
  all: ["Belum ada notifikasi", "Kabar transaksi, pembayaran, kunjungan, dan Marketing akan muncul di sini."],
  unread: ["Semua sudah dibaca", "Tidak ada notifikasi baru untuk showroom Anda."],
  read: ["Belum ada yang dibaca", "Notifikasi yang sudah Anda buka akan pindah ke sini."],
};

/*
 * Akun showroom (pemilik dan staf): daftar yang sama dengan Marketing (tab
 * berteks dengan jumlah belum dibaca, baris dengan ikon berwarna per jenis,
 * dikelompokkan per hari) di halaman bergaya showroom. Sebelumnya titik dan
 * ikon masing-masing memakan satu kolom, label "Belum dibaca" berulang di
 * tiap baris, dan filternya hanya ikon.
 */
function updateSellerNotifications(root, context, state, actions, viewState) {
  const { working, items, isLoadingInitial, unreadCount } = viewState;
  const shell = ensureNotificationsShell(root, "seller", () => {
    ensureShowroomPageStyle();
    ensureSellerNotificationsStyle();
    const page = document.createElement("div");
    page.id = "slrntf_page";
    page.className = "slrs slrntf";
    page.setAttribute("data-ds", "seller.notifications.page");

    const header = document.createElement("header");
    header.id = "slrntf_header";
    header.className = "slrs-head";
    const crumb = document.createElement("p");
    crumb.className = "slrs-crumb";
    const home = document.createElement("button");
    home.type = "button";
    home.id = "slrntf_home_button";
    home.className = "slrs-crumb-link";
    home.textContent = "Home";
    home.addEventListener("click", () => actions.navigate("/seller"));
    crumb.append(home, document.createTextNode(" / Notifikasi"));
    const title = document.createElement("h1");
    title.className = "slrs-title";
    title.textContent = "Notifikasi";
    header.append(crumb, title);

    const filterHost = hostSection("slrntf_filter_host");
    const listHost = hostSection("slrntf_list_region", "relative grid min-h-[240px] min-w-0 content-start gap-3");
    const moreHost = hostSection("slrntf_load_more_region", "grid min-w-0");
    const column = document.createElement("div");
    column.className = "slrntf-column";
    column.append(filterHost, listHost, moreHost);
    page.append(header, column);
    return { page, filterHost, listHost, moreHost, introPlayed: false };
  });

  replaceHost(shell.filterHost, AffiliateNotificationsToolbar({
    filter: state.filter,
    unreadCount,
    markingAll: working.isMarkingAllRead,
    onFilter: actions.changeFilter,
    onMarkAll: actions.markAllRead,
  }));
  updateListHost(shell.listHost, listContent({
    working,
    items,
    isLoadingInitial,
    emptyNode: AffiliateNotificationsEmpty({ filter: state.filter, copy: SELLER_EMPTY_COPY }),
    errorNode: AffiliateNotificationsError({ onRetry: actions.retry }),
    loadingNode: AffiliateNotificationsSkeleton(),
    listNode: () => {
      const list = AffiliateNotificationsList({ items, markingIds: working.markingIds, onOpen: actions.open, toneFor: notificationToneFor });
      if (!shell.introPlayed) {
        list.classList.add("afl-intro");
        shell.introPlayed = true;
      }
      return list;
    },
  }));
  replaceHost(shell.moreHost, working.nextCursor && items.length
    ? AffiliateNotificationsMore({ loading: Boolean(state.loadingMore || working.isLoading), onMore: actions.loadMore })
    : null);
}

const SELLER_NOTIFICATIONS_STYLE_ID = "slrntf_notifications_style";

function ensureSellerNotificationsStyle() {
  if (typeof document === "undefined" || document.getElementById(SELLER_NOTIFICATIONS_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = SELLER_NOTIFICATIONS_STYLE_ID;
  style.textContent = `
    /* Lebar baca nyaman di laptop; di HP memenuhi kolom. */
    .slrntf-column { display: grid; gap: 0.75rem; width: 100%; max-width: 46rem; min-width: 0; }
    .slrntf .afn-tab.is-active .afn-tab-count { background: #dc3c3d; }
    .slrntf .afn-mark-all, .slrntf .afn-open, .slrntf .afn-foot i { color: var(--slrs-ink); }
    .slrntf .afn-mark-all { background: var(--slrs-tint); }
    .slrntf .afn-mark-all:hover:not(:disabled) { background: color-mix(in srgb, var(--slrs-c) 16%, #ffffff); }
  `;
  document.head.append(style);
}

function updateDefaultNotifications(root, state, actions, viewState) {
  const { working, items, isLoadingInitial, unreadCount } = viewState;

  const shell = ensureNotificationsShell(root, "default", () => {
    const page = document.createElement("section");
    page.className = "grid min-w-0 gap-5";
    const headerHost = hostSection("ntf_header_host");
    const filterHost = hostSection("ntf_filter_host", "grid min-w-0 gap-3 rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-3 shadow-[var(--pb-shadow-card)] sm:flex sm:items-center sm:justify-between sm:p-4");
    const listHost = hostSection("ntf_list_region", "relative grid min-h-[360px] min-w-0 content-start gap-3");
    const moreHost = hostSection("ntf_load_more_region", "flex min-h-12 justify-center");
    page.append(headerHost, filterHost, listHost, moreHost);
    return { page, headerHost, filterHost, listHost, moreHost };
  });

  replaceHost(shell.headerHost, pageHeader(unreadCount, working, actions));
  replaceHost(shell.filterHost, NotificationFilterTabs({ active: state.filter, onChange: actions.changeFilter }));
  updateListHost(shell.listHost, listContent({
    working,
    items,
    isLoadingInitial,
    emptyNode: emptyStateForFilter(state.filter),
    errorNode: errorState(actions),
    listNode: () => NotificationsPageList({
      items,
      markingIds: working.markingIds,
      onNavigate: actions.navigate,
      onChange: actions.rerender,
    }),
  }));
  replaceHost(shell.moreHost, loadMoreButton({ working, items, state, actions }));
}

/*
 * Marketing: tampilan halaman Komisi/Settlement (affiliateNotificationsView).
 * Perilakunya sama: filter, tandai semua dibaca, buka notifikasi = tandai
 * dibaca lalu ke tautannya, muat lagi lewat cursor.
 */
function updateAffiliateNotifications(root, context, state, actions, viewState) {
  const { working, items, isLoadingInitial, unreadCount } = viewState;
  const shell = ensureNotificationsShell(root, "affiliate", () => {
    const filterHost = hostSection("af_notifications_filter_host");
    const listHost = hostSection("af_notifications_list_region", "relative grid min-h-[240px] min-w-0 content-start gap-3");
    const moreHost = hostSection("af_notifications_load_more_region", "grid min-w-0");

    const page = AffiliateAccountLayout({
      activePath: context?.path ?? "/notifications",
      title: "Notifikasi",
      subtitle: "Akun marketing",
      icon: "bell",
      actions: {
        ...affiliateAccountActions(context),
        navigate: actions.navigate,
      },
      children: [filterHost, listHost, moreHost],
    });
    return { page, filterHost, listHost, moreHost, introPlayed: false };
  });

  replaceHost(shell.filterHost, AffiliateNotificationsToolbar({
    filter: state.filter,
    unreadCount,
    markingAll: working.isMarkingAllRead,
    onFilter: actions.changeFilter,
    onMarkAll: actions.markAllRead,
  }));
  updateListHost(shell.listHost, listContent({
    working,
    items,
    isLoadingInitial,
    emptyNode: AffiliateNotificationsEmpty({ filter: state.filter }),
    errorNode: AffiliateNotificationsError({ onRetry: actions.retry }),
    loadingNode: AffiliateNotificationsSkeleton(),
    listNode: () => {
      const list = AffiliateNotificationsList({ items, markingIds: working.markingIds, onOpen: actions.open });
      // Animasi masuk sekali saja, tidak tiap kali satu notifikasi dibaca.
      if (!shell.introPlayed) {
        list.classList.add("afl-intro");
        shell.introPlayed = true;
      }
      return list;
    },
  }));
  replaceHost(shell.moreHost, working.nextCursor && items.length
    ? AffiliateNotificationsMore({ loading: Boolean(state.loadingMore || working.isLoading), onMore: actions.loadMore })
    : null);
}

/*
 * Mitra Carlynk (/mitra/notifikasi): daftar yang sama dengan Marketing, di
 * dalam kerangka akun Mitra (kolom HP, menu bawah Mitra), dengan kartu
 * ringkasan biru di atasnya dan gaya Mitra (partnerNotificationsParts.js).
 */
function updatePartnerNotifications(root, state, actions, viewState) {
  const { working, items, isLoadingInitial, unreadCount } = viewState;
  const shell = ensureNotificationsShell(root, "partner", () => {
    ensurePartnerNotificationsStyle();
    const summaryHost = hostSection("partner_notifications_summary_host", "grid min-w-0");
    const filterHost = hostSection("partner_notifications_filter_host");
    const listHost = hostSection("partner_notifications_list_region", "relative grid min-h-[240px] min-w-0 content-start gap-3");
    const moreHost = hostSection("partner_notifications_load_more_region", "grid min-w-0");
    const layout = createPartnerAccountLayout({ activePath: PARTNER_NOTIFICATIONS_PATH, title: "Notifikasi", pageId: "partner_notifications_page" });
    layout.setContent(summaryHost, filterHost, listHost, moreHost);
    layout.root.dispose = layout.dispose;
    return { page: layout.root, summaryHost, filterHost, listHost, moreHost };
  });

  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
  replaceHost(shell.summaryHost, partnerNotificationsSummary({ unreadCount, animate: !shell.summaryShown && !reduced }));
  shell.summaryShown = true;
  replaceHost(shell.filterHost, AffiliateNotificationsToolbar({
    filter: state.filter,
    unreadCount,
    markingAll: working.isMarkingAllRead,
    onFilter: actions.changeFilter,
    onMarkAll: actions.markAllRead,
  }));
  updateListHost(shell.listHost, listContent({
    working,
    items,
    isLoadingInitial,
    emptyNode: AffiliateNotificationsEmpty({ filter: state.filter }),
    errorNode: AffiliateNotificationsError({ onRetry: actions.retry }),
    loadingNode: AffiliateNotificationsSkeleton(),
    listNode: () => {
      const list = AffiliateNotificationsList({ items, markingIds: working.markingIds, onOpen: actions.open });
      if (!shell.introPlayed) {
        list.classList.add("afl-intro");
        shell.introPlayed = true;
      }
      return list;
    },
  }));
  replaceHost(shell.moreHost, working.nextCursor && items.length
    ? AffiliateNotificationsMore({ loading: Boolean(state.loadingMore || working.isLoading), onMore: actions.loadMore })
    : null);
}

function updateBuyerNotifications(root, context, state, actions, viewState) {
  const { working, items, isLoadingInitial, unreadCount } = viewState;
  const activePath = context?.path ?? appStore.get("app.currentRoute.path", "/notifications");

  // Gaya rata seperti Riwayat: judul + "Tandai semua dibaca", pil filter
  // berteks (jumlah belum dibaca di pilnya), lalu kartu putih.
  const shell = ensureNotificationsShell(root, "buyer", () => {
    const headerHost = document.createElement("span");
    headerHost.id = "byr_notifications_header_host";
    headerHost.style.display = "contents";
    const filterHost = hostSection("byr_notifications_filter", "grid min-w-0");
    filterHost.dataset.ds = "buyer.notifications.filter";
    const listHost = hostSection("byr_notifications_list_region", "relative grid min-h-[320px] min-w-0 content-start gap-3");
    const moreHost = hostSection("byr_notifications_load_more_region", "flex justify-center empty:hidden");
    const flat = BuyerFlatPage({
      id: "byr_notifications_page",
      ds: "buyer.notifications.page",
      title: "Notifikasi",
      subtitle: "Pantau update transaksi, pembayaran, dan aktivitas akun Anda.",
      titleActions: [headerHost],
      actions: { navigate: actions.navigate, openCatalog: () => actions.navigate(getBuyerShowroomCatalogUrl() || "/public") },
      body: [filterHost, listHost, moreHost],
    });
    const page = document.createElement("div");
    page.append(
      flat,
      BuyerMobileFooterNav({
        activePath,
        items: BUYER_MOBILE_FOOTER_ITEMS,
        resolveCatalogTarget: notificationsBuyerCatalogTarget,
        onNavigate: (path) => actions.navigate(path),
      }),
    );

    return { page, headerHost, filterHost, listHost, moreHost };
  });

  replaceHost(shell.headerHost, buyerMarkAllButton({ unreadCount, working, actions }));
  replaceHost(shell.filterHost, FlatChips({
    id: "byr_notifications_filter_chips",
    label: "Filter notifikasi",
    items: [
      { id: "all", label: "Semua" },
      { id: "unread", label: "Belum Dibaca", count: unreadCount > 0 ? unreadCount : undefined },
      { id: "read", label: "Sudah Dibaca" },
    ],
    active: state.filter,
    onChange: actions.changeFilter,
  }));
  updateListHost(shell.listHost, listContent({
    working,
    items,
    isLoadingInitial,
    emptyNode: buyerEmptyStateForFilter(state.filter, actions),
    errorNode: buyerErrorState(actions),
    listNode: () => NotificationsPageList({
      items,
      markingIds: working.markingIds,
      onNavigate: actions.navigate,
      onChange: actions.rerender,
      variant: "buyer",
    }),
  }));
  replaceHost(shell.moreHost, loadMoreButton({ working, items, state, actions, buyer: true }));
}

function disposeChildren(root) {
  root?.querySelectorAll?.("*").forEach((node) => node.dispose?.());
}

function ensureNotificationsShell(root, key, factory) {
  if (root.__notificationsShell?.key === key) {
    return root.__notificationsShell;
  }

  disposeChildren(root);
  const shell = factory();
  root.replaceChildren(shell.page);
  root.__notificationsShell = { key, ...shell };
  return root.__notificationsShell;
}

function hostSection(id, className = "grid min-w-0 gap-3") {
  const section = document.createElement("section");
  section.id = id;
  section.className = className;
  return section;
}

function replaceHost(host, node) {
  if (!host) {
    return;
  }
  host.querySelectorAll?.("*").forEach((child) => child.dispose?.());
  host.replaceChildren(...(node ? [node] : []));
}

function updateListHost(host, nodes = []) {
  if (!host) {
    return;
  }
  host.querySelectorAll?.("*").forEach((child) => child.dispose?.());
  host.replaceChildren(...nodes.filter(Boolean));
}

function listContent({ working, items, isLoadingInitial, emptyNode, errorNode, listNode, loadingNode = null }) {
  if (working.error && !items.length) {
    return [errorNode];
  }

  if (isLoadingInitial) {
    return [loadingNode ?? loadingState()];
  }

  if (!items.length) {
    return [emptyNode, working.isLoading ? inlineLoadingState() : null];
  }

  return [
    listNode(),
    working.isLoading ? inlineLoadingState() : null,
  ];
}

function loadMoreButton({ working, items, state, actions, buyer = false }) {
  if (!working.nextCursor || !items.length) {
    return null;
  }

  const more = Button({
    label: state.loadingMore || working.isLoading ? "Memuat..." : "Muat lagi",
    variant: "secondary",
    disabled: Boolean(state.loadingMore || working.isLoading),
    onClick: actions.loadMore,
    designHook: "shared.button.secondary",
  });
  if (buyer) {
    more.id = "byr_notifications_load_more_button";
    more.classList.add("w-full", "sm:w-auto");
  }
  return more;
}

function buyerMarkAllButton({ unreadCount, working, actions }) {
  const markAll = Button({
    label: working.isMarkingAllRead ? "Memproses..." : "Tandai semua dibaca",
    variant: "secondary",
    disabled: Boolean(working.isMarkingAllRead || unreadCount === 0),
    onClick: actions.markAllRead,
    designHook: "shared.button.secondary",
  });
  markAll.id = "byr_notifications_mark_all_button";
  markAll.prepend(createIcon("circleCheck", { className: "block h-4 w-4 leading-none" }));
  return markAll;
}

function buyerEmptyStateForFilter(filter, actions) {
  const map = {
    unread: {
      title: "Tidak ada notifikasi belum dibaca",
      description: "Semua notifikasi Anda sudah dibaca.",
    },
    read: {
      title: "Belum ada notifikasi yang sudah dibaca",
      description: "Notifikasi yang sudah dibaca akan muncul di sini.",
    },
    all: {
      title: "Belum ada notifikasi",
      description: "Aktivitas penting dari akun Anda akan muncul di sini.",
    },
  };
  const copy = map[filter] ?? map.all;
  let home = null;
  if (filter === "all") {
    home = Button({
      label: "Kembali ke Beranda",
      variant: "netral",
      onClick: () => actions.navigate("/buyer"),
      designHook: "shared.button.secondary",
    });
    home.id = "byr_notifications_empty_home_button";
    home.prepend(createIcon("home", { className: "block h-4 w-4 leading-none" }));
  }
  return FlatEmpty({ id: "byr_notifications_empty", title: copy.title, text: copy.description, action: home });
}

function buyerErrorState(actions) {
  const retry = Button({
    label: "Coba Lagi",
    variant: "secondary",
    onClick: actions.retry,
    designHook: "shared.button.secondary",
  });
  retry.id = "byr_notifications_retry_button";
  retry.prepend(createIcon("history", { className: "block h-4 w-4 leading-none" }));
  return FlatEmpty({ id: "byr_notifications_error", title: "Notifikasi belum bisa dimuat", text: "Coba lagi nanti.", action: retry });
}

function pageHeader(unreadCount, working, actions) {
  const header = document.createElement("section");
  header.className = "grid min-w-0 gap-4 rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-5 shadow-[var(--pb-shadow-card)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center";

  const copy = document.createElement("section");
  copy.className = "grid min-w-0 gap-2";
  const eyebrow = document.createElement("p");
  eyebrow.className = "text-[10px] font-black uppercase tracking-normal text-[var(--pb-brand-secondary)]";
  eyebrow.textContent = `${unreadCount} belum dibaca`;
  const title = document.createElement("h1");
  title.className = "break-words text-xl font-black leading-tight tracking-normal text-[var(--pb-text)] sm:text-2xl";
  title.textContent = "Notifikasi";
  const subtitle = document.createElement("p");
  subtitle.className = "break-words text-xs font-semibold leading-6 text-[var(--pb-text-muted)]";
  subtitle.textContent = "Pantau aktivitas penting dari akun Anda.";
  copy.append(eyebrow, title, subtitle);

  const action = Button({
    label: working.isMarkingAllRead ? "Memproses..." : "Tandai semua dibaca",
    variant: "secondary",
    disabled: Boolean(working.isMarkingAllRead || unreadCount === 0),
    onClick: actions.markAllRead,
    designHook: "shared.button.secondary",
  });
  action.prepend(createIcon("circleCheck", { className: "block h-4 w-4 leading-none" }));

  header.append(copy, action);
  return header;
}

function loadingState() {
  const wrap = document.createElement("section");
  wrap.className = "grid min-h-[320px] content-start gap-3 rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-4 shadow-[var(--pb-shadow-card)]";
  for (let index = 0; index < 4; index += 1) {
    const row = document.createElement("section");
    row.className = "grid grid-cols-[54px_minmax(0,1fr)] gap-4 rounded-[var(--pb-radius-xl)] bg-[var(--pb-surface-muted)] p-4";
    row.append(skeleton("h-12 w-12 rounded-2xl"), skeleton("h-12 w-full rounded-xl"));
    wrap.append(row);
  }
  return wrap;
}

function inlineLoadingState() {
  const wrap = document.createElement("section");
  wrap.className = "pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center";
  const pill = document.createElement("span");
  pill.className = "inline-flex min-h-9 items-center justify-center rounded-full border border-[var(--pb-border)] bg-[color-mix(in_srgb,var(--pb-surface-card)_94%,transparent)] px-4 text-[10px] font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-soft)] backdrop-blur-md";
  pill.textContent = "Memuat filter...";
  wrap.append(pill);
  return wrap;
}

function skeleton(className) {
  const node = document.createElement("span");
  node.className = `block animate-pulse bg-[var(--pb-border)] ${className}`;
  return node;
}

function emptyStateForFilter(filter) {
  const map = {
    unread: {
      title: "Tidak ada notifikasi belum dibaca",
      description: "Semua notifikasi Anda sudah dibaca.",
    },
    read: {
      title: "Belum ada notifikasi yang sudah dibaca",
      description: "Notifikasi yang sudah dibaca akan muncul di sini.",
    },
    all: {
      title: "Belum ada notifikasi",
      description: "Aktivitas penting dari akun Anda akan muncul di sini.",
    },
  };
  const copy = map[filter] ?? map.all;
  const node = EmptyState({
    title: copy.title,
    description: copy.description,
    icon: createIcon("bell", { className: "mx-auto mb-3 block h-6 w-6 text-[var(--pb-brand-secondary)]" }),
  });
  node.classList.add("min-h-[320px]");
  return node;
}

function errorState(actions) {
  const wrap = document.createElement("section");
  wrap.className = "grid min-h-[320px] min-w-0 place-items-center gap-3 rounded-[var(--pb-radius-2xl)] border border-[var(--pb-error-border)] bg-[var(--pb-error-bg)] p-6 text-center shadow-[var(--pb-shadow-card)]";
  const icon = document.createElement("span");
  icon.className = "inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[var(--pb-danger)] shadow-[var(--pb-shadow-soft)]";
  icon.append(createIcon("triangleWarning", { className: "block h-5 w-5 leading-none" }));
  const title = document.createElement("h2");
  title.className = "text-base font-black text-[var(--pb-danger)]";
  title.textContent = "Notifikasi belum bisa dimuat";
  const text = document.createElement("p");
  text.className = "text-xs font-semibold text-[var(--pb-text-muted)]";
  text.textContent = "Coba lagi nanti.";
  wrap.append(icon, title, text, Button({
    label: "Coba Lagi",
    variant: "secondary",
    onClick: actions.retry,
    designHook: "shared.button.secondary",
  }));
  return wrap;
}
