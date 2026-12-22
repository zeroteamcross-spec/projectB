import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { openModal, closeModal } from "../../../ui/primitives/modal.js";
import { adminTransactionMonitoringService } from "../services/adminTransactionMonitoringService.js";
import { adminShowroomFilterService } from "../services/adminShowroomFilterService.js";
import { AdminTransactionsFilterBar } from "../components/adminTransactionsFilterBar.js";
import { AdminTransactionsList } from "../components/adminTransactionsList.js";
import { AdminTransactionDetailPanel } from "../components/adminTransactionDetailPanel.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { AdminPage, AdminPageHeader, AdminStats, adminAction, adminMessage } from "../components/adminUi.js";

export function AdminTransactionsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = {
    error: "",
    loading: false,
    loadedShowroomId: null,
    loadingShowroomId: null,
    loadSequence: 0,
    query: createTransactionsQuery(),
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    applyFilters(nextFilters) {
      const previousShowroomId = String(state.query.showroomId ?? "");
      state.error = "";
      state.query = {
        ...state.query,
        ...nextFilters,
        page: 1,
      };
      syncTransactionsUrl(state.query);
      rerender();
      if (previousShowroomId !== String(state.query.showroomId ?? "")) {
        loadTransactions(state.query.showroomId);
      }
    },
    changePage(nextPage) {
      state.error = "";
      state.query = {
        ...state.query,
        page: nextPage,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    changePerPage(nextPerPage) {
      state.error = "";
      state.query = {
        ...state.query,
        page: 1,
        pageSize: nextPerPage,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    selectTransaction(transaction) {
      state.error = "";
      state.query = {
        ...state.query,
        transactionId: transaction.id,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    closeTransactionDetail() {
      state.error = "";
      state.query = {
        ...state.query,
        transactionId: "",
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
  };

  function ensureShowroomData(showroomId) {
    const requestedId = String(showroomId ?? "");
    if (!requestedId || state.loadedShowroomId === requestedId) {
      return;
    }
    if (state.loading && state.loadingShowroomId === requestedId) {
      return;
    }
    loadTransactions(requestedId);
  }

  async function loadTransactions(showroomId = "") {
    const requestedId = String(showroomId ?? "");
    const sequence = ++state.loadSequence;
    state.loading = true;
    state.loadingShowroomId = requestedId;
    state.error = "";
    appStore.patchState("working.adminTransactions.transactions", {
      data: { transactions: [], meta: { total: 0 } },
      hydratedAt: Date.now(),
    }, "admin-transactions:showroom-filter-loading");
    rerender();

    try {
      const payload = requestedId
        ? await adminTransactionMonitoringService.listAll({ showroom_id: requestedId })
        : await adminTransactionMonitoringService.list({ limit: 50 });
      if (sequence !== state.loadSequence) {
        return;
      }
      appStore.patchState("working.adminTransactions.transactions", {
        data: payload,
        hydratedAt: Date.now(),
      }, "admin-transactions:showroom-filter");
      state.loadedShowroomId = requestedId;
    } catch (error) {
      if (sequence === state.loadSequence) {
        state.error = error?.message || "Gagal memuat transaksi untuk showroom ini.";
      }
    } finally {
      if (sequence === state.loadSequence) {
        state.loading = false;
        state.loadingShowroomId = null;
        rerender();
      }
    }
  }

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.error = "";
      state.loadSequence += 1;
      state.loadedShowroomId = null;
      state.loadingShowroomId = null;
      state.loading = false;
      state.query = createTransactionsQuery(context?.query);
    },
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      rerender();
      ensureShowroomData(state.query.showroomId);
      adminShowroomFilterService.ensure().then(rerender).catch(() => {});
      return root;
    },
    hydrate(context) {
      currentContext = context;
      state.query = createTransactionsQuery(context?.query);
      rerender();
      ensureShowroomData(state.query.showroomId);
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => rerender());
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      closeModal({ notify: false });
    },
  });
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const filters = { ...state.query };

  const workingTransactionsPayload = appStore.get("working.adminTransactions.transactions.data", null);
  const snapshotTransactionsPayload = appStore.get("snapshot.admin.transactions.data", null);
  const transactionsPayload = workingTransactionsPayload
    ?? snapshotTransactionsPayload
    ?? { transactions: [], meta: {} };
  const detail = appStore.get("working.adminTransactions.detail.data", null);
  const listHydratedAt = appStore.get("working.adminTransactions.transactions.hydratedAt", 0) ?? 0;
  const detailHydratedAt = appStore.get("working.adminTransactions.detail.hydratedAt", 0) ?? 0;
  const hasTransactionsSource = Boolean(workingTransactionsPayload || snapshotTransactionsPayload);

  const transactions = transactionsPayload.transactions ?? [];
  const filteredTransactions = adminTransactionMonitoringService.filterTransactions(transactions, filters);
  const currentPage = Math.max(1, Number(filters.page || 1));
  const currentPageSize = Math.max(1, Number(filters.pageSize || 10));
  const totalItems = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentPageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * currentPageSize;
  const pagedTransactions = filteredTransactions.slice(pageStart, pageStart + currentPageSize);
  const selectedTransaction = adminTransactionMonitoringService.resolveSelectedTransaction({
    detail,
    transactions,
    transactionId: filters.transactionId,
  });
  const canRenderDetailModal = Boolean(filters.transactionId);
  const counts = adminTransactionMonitoringService.summarize(transactions);

  const layout = AdminPage({ id: "adtr_page_section", ds: "admin.transactions" });
  const main = layout;

  const dashboardButton = adminAction({
    id: "adtr_dashboard_button",
    label: "Dashboard admin",
    icon: "dashboard",
    variant: "netral",
    onClick: () => context.router?.navigate("/admin"),
  });

  main.append(
    transactionsHero({ action: dashboardButton, counts, loading: state.loading || (!listHydratedAt && !hasTransactionsSource) }),
    applyDesignHook(AdminTransactionsFilterBar({
      filters,
      showrooms: adminShowroomFilterService.options([
        ...transactions,
        ...(filters.showroomId ? [{ showroom_id: filters.showroomId }] : []),
      ]),
      onSubmit: (nextFilters) => actions.applyFilters(nextFilters),
    }), "admin.transactions.filters"),
  );

  if (state.error) {
    main.append(adminMessage({ id: "adtr_error_section", text: state.error }));
  }

  main.append(applyDesignHook(AdminTransactionsList({
    loading: state.loading || (!listHydratedAt && !hasTransactionsSource),
    transactions: pagedTransactions,
    page: safePage,
    perPage: currentPageSize,
    totalItems,
    selectedTransactionId: filters.transactionId,
    onSelect: (transaction) => actions.selectTransaction(transaction),
    onPageChange: (nextPage) => actions.changePage(nextPage),
    onPerPageChange: (nextPerPage) => actions.changePerPage(nextPerPage),
  }), "admin.transactions.list"));

  root.replaceChildren(layout);

  if (canRenderDetailModal) {
    openModal(applyDesignHook(AdminTransactionDetailPanel({
      transaction: selectedTransaction,
      isHydrating: Boolean(filters.transactionId && !detailHydratedAt && !selectedTransaction),
    }), "admin.transactions.detail"), {
      key: `adtr-detail-${filters.transactionId}`,
      title: "Review transaksi",
      description: "Periksa buyer, showroom, unit, payment summary, timeline, dan log pembayaran dari satu popup.",
      size: "lg",
      footer: null,
      panelId: "adtr_detail_modal_section",
      headerId: "adtr_detail_modal_header_section",
      bodyId: "adtr_detail_modal_body_section",
      closeButtonId: "adtr_detail_modal_close_button",
      onClose: () => actions.closeTransactionDetail(),
    });
  } else {
    closeModal({ notify: false });
  }
}

function transactionsHero({ action, counts = {}, loading = false }) {
  const fragment = document.createDocumentFragment();
  fragment.append(
    AdminPageHeader({
      id: "adtr_hero_section",
      title: "Transaksi",
      subtitle: "Pantau booking buyer, pembayaran DP, dan status transaksi di semua showroom.",
      actions: [action],
    }),
    AdminStats({
      id: "adtr_hero_stats_section",
      loading,
      items: [
        { id: "adtr_hero_stat_total_section", label: "Total", value: counts.total ?? 0, icon: "transaction", tone: "brand" },
        { id: "adtr_hero_stat_pending_section", label: "Menunggu pembayaran", value: counts.pending ?? 0, icon: "clock", tone: "amber" },
        { id: "adtr_hero_stat_paid_section", label: "Lunas", value: counts.paid ?? 0, icon: "circleCheck", tone: "green" },
        { id: "adtr_hero_stat_attention_section", label: "Kadaluarsa / batal", value: counts.attention ?? 0, icon: "triangleWarning", tone: "rose" },
      ],
    }),
  );
  return fragment;
}

function buildTransactionsPath({ keyword = "", status = "", paymentType = "", showroomId = "", transactionId = "", page = "", pageSize = "" } = {}) {
  const params = new URLSearchParams();

  if (keyword) {
    params.set("keyword", keyword);
  }

  if (status) {
    params.set("status", status);
  }

  if (paymentType) {
    params.set("payment_type", paymentType);
  }

  if (showroomId) {
    params.set("showroom_id", String(showroomId));
  }

  if (transactionId) {
    params.set("transaction_id", String(transactionId));
  }

  if (page && Number(page) > 1) {
    params.set("page", String(page));
  }

  if (pageSize && Number(pageSize) > 0) {
    params.set("page_size", String(pageSize));
  }

  const query = params.toString();
  return query ? `/admin/transactions?${query}` : "/admin/transactions";
}

function createTransactionsQuery(query = {}) {
  return {
    keyword: query.keyword ?? "",
    status: query.status ?? "",
    paymentType: query.payment_type ?? query.paymentType ?? "",
    showroomId: query.showroom_id ?? query.showroomId ?? "",
    transactionId: query.transaction_id ?? query.transactionId ?? "",
    page: Math.max(1, Number(query.page || 1)),
    pageSize: Math.max(1, Number(query.page_size || query.pageSize || 10)),
  };
}

function syncTransactionsUrl(query) {
  const target = new URL(buildTransactionsPath(query), window.location.origin);
  window.history.replaceState(window.history.state, "", target);
}
