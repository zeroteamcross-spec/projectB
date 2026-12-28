import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { CANON_TRANSACTION_STATUSES } from "../../../utils/transactionStatus.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { sellerState } from "../state/sellerState.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";
import { SellerTransactionSummaryCards } from "../components/sellerTransactionSummaryCards.js";
import { SellerTransactionsList, transactionStatusLabel, transactionStatusTone } from "../components/sellerTransactionsList.js";
import { SellerTransactionDetailPanel } from "../components/sellerTransactionDetailPanel.js";
import { localPaidAtValue } from "../components/sellerOfflinePaymentFields.js";
import { isSellerTransactionDialogOpen, sellerCancelDialog, sellerConfirmTransferDialog, sellerRejectTransferDialog, sellerReturnDialog } from "../components/sellerTransactionDialogs.js";
import { sellerCompletionDialog, sellerDeliveryDialog } from "../components/sellerTransactionFlowDialogs.js";
import { ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerTransactionsStyle } from "../components/sellerTransactionsStyle.js";

const DEFAULT_QUERY = {
  keyword: "",
  status: "",
  paymentType: "",
  period: "this_month",
  customMonth: "",
  transactionId: "",
  page: 1,
  pageSize: 10,
};

const TRANSACTIONS_POLL_INTERVAL_MS = 45_000;
const TRANSACTIONS_PAGE_LIMIT = 100;
const TRANSACTIONS_MAX_PAGES = 20;

export function SellerTransactionsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  let pollingTimer = null;
  let pollingRequest = null;
  let pollingEnabled = false;
  const state = {
    query: { ...DEFAULT_QUERY },
    checklistDraft: {},
    checklistSavingId: null,
    // Sama seperti flags di transactionDetailPage.js -- modal transaksi di
    // halaman ini memakai SellerTransactionDetailPanel yang sama, jadi butuh
    // flag proses yang sama juga supaya tombol Konfirmasi/Tolak/Batalkan/Retur
    // bisa menampilkan status "memproses" dan tidak diklik dobel.
    isCancelling: false,
    isReturning: false,
    isConfirmingManualTransfer: false,
    isRecordingCompletion: false,
    isMarkingDelivered: false,
    offlinePaymentOpen: false,
    offlinePaymentDraft: {},
    offlinePaymentError: "",
    isRecordingOfflinePayment: false,
    // Hanya tampilan: ketikan di kolom cari yang belum diterapkan (Enter atau
    // keluar dari kolom), supaya tidak hilang kalau halaman dirender ulang
    // oleh pembaruan data berkala.
    keywordDraft: null,
    // Hanya tampilan: tombol baris yang difokuskan lagi setelah modal detail
    // ditutup.
    focusAfterRender: "",
  };

  const rerender = () => render(root, currentContext, state, actions);

  const stopPolling = ({ keepEnabled = false } = {}) => {
    if (pollingTimer !== null) {
      window.clearInterval(pollingTimer);
      pollingTimer = null;
    }

    pollingRequest?.abort();
    pollingRequest = null;

    if (!keepEnabled) {
      pollingEnabled = false;
    }
  };

  const pullTransactions = async () => {
    if (!pollingEnabled || isDocumentHidden() || pollingRequest) {
      return;
    }

    const controller = new AbortController();
    pollingRequest = controller;

    try {
      const payload = await loadAllSellerTransactions({ signal: controller.signal });

      if (!pollingEnabled || controller.signal.aborted || isDocumentHidden()) {
        return;
      }

      appStore.patchState("working.sellerTransactions.transactions", {
        data: {
          transactions: Array.isArray(payload?.transactions) ? payload.transactions : [],
          meta: payload?.meta && typeof payload.meta === "object" ? payload.meta : {},
        },
        hydratedAt: Date.now(),
      }, "seller-transactions:poll");
    } catch (error) {
      if (!controller.signal.aborted && !isAbortError(error)) {
        console.warn("Polling transaksi seller gagal.", error);
      }
    } finally {
      if (pollingRequest === controller) {
        pollingRequest = null;
      }
    }
  };

  const startPolling = () => {
    pollingEnabled = true;

    if (isDocumentHidden() || pollingTimer !== null) {
      return;
    }

    pollingTimer = window.setInterval(() => {
      void pullTransactions();
    }, TRANSACTIONS_POLL_INTERVAL_MS);
  };

  const handleVisibilityChange = () => {
    if (isDocumentHidden()) {
      stopPolling({ keepEnabled: true });
      return;
    }

    if (pollingEnabled) {
      startPolling();
      void pullTransactions();
    }
  };

  const runCompletionTransferAction = async (request, { source, success, failure }) => {
    state.isConfirmingManualTransfer = true;
    rerender();
    try {
      const updated = await request();
      if (updated) {
        syncBusinessTransaction(updated, { primaryRole: "seller", source });
      }
      showToast(success, { type: "success" });
    } catch (error) {
      showToast(error.message || failure, { type: "error" });
    } finally {
      state.isConfirmingManualTransfer = false;
      rerender();
    }
  };

  const actions = {
    refresh() {
      rerender();
    },
    applyFilters(nextFilters) {
      if (Object.prototype.hasOwnProperty.call(nextFilters ?? {}, "keyword")) {
        state.keywordDraft = null;
      }
      state.query = {
        ...state.query,
        ...nextFilters,
        page: 1,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    changePage(nextPage) {
      state.query = {
        ...state.query,
        page: nextPage,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    changePerPage(nextPageSize) {
      state.query = {
        ...state.query,
        page: 1,
        pageSize: nextPageSize,
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    openDetail(transaction) {
      if (String(state.query.transactionId ?? "") !== String(transaction?.id ?? "")) {
        resetOfflinePaymentForm(state);
      }
      state.query = {
        ...state.query,
        transactionId: transaction?.id ?? "",
      };
      state.checklistDraft = checklistToDraft(transaction?.fulfillment_checklist ?? []);
      syncTransactionsUrl(state.query);
      rerender();
    },
    closeDetail() {
      resetOfflinePaymentForm(state);
      state.focusAfterRender = state.query.transactionId ? `slrtx_detail_button_${state.query.transactionId}` : "";
      state.query = {
        ...state.query,
        transactionId: "",
      };
      syncTransactionsUrl(state.query);
      rerender();
    },
    patchChecklist(key, patch, shouldRender = true) {
      state.checklistDraft = {
        ...state.checklistDraft,
        [key]: {
          ...(state.checklistDraft[key] ?? { key }),
          ...patch,
        },
      };
      if (shouldRender) {
        rerender();
      }
    },
    saveChecklist(transaction) {
      saveFulfillmentChecklist(transaction, state, actions);
    },
    getChecklistDraft() {
      return state.checklistDraft;
    },
    isChecklistSaving(transaction) {
      return Number(state.checklistSavingId) === Number(transaction?.id);
    },
    goDashboard() {
      currentContext?.router?.navigate("/seller");
    },
    getFlags() {
      return state;
    },
    setKeywordDraft(value) {
      state.keywordDraft = value;
    },
    async cancelTransaction(transaction) {
      if (!transaction?.id || state.isCancelling || !canSellerCancel(transaction)) {
        return;
      }

      const cancelReason = await sellerCancelDialog();
      if (cancelReason === null) {
        // Popup memakai slot modal yang sama: buka lagi modal detailnya.
        rerender();
        return;
      }

      state.isCancelling = true;
      rerender();

      try {
        const updated = await sellerTransactionService.cancel(transaction.id, { cancel_reason: cancelReason });
        if (updated) {
          syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:cancel" });
        }
        showToast("Transaksi berhasil dibatalkan.", { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal membatalkan transaksi.", { type: "error" });
      } finally {
        state.isCancelling = false;
        rerender();
      }
    },
    async recordCompletion(transaction) {
      if (!transaction?.id || state.isRecordingCompletion || !sellerTransactionService.canRecordCompletion(transaction)) {
        return;
      }

      state.isRecordingCompletion = true;
      const updated = await sellerCompletionDialog(transaction, {
        submit: (payload) => sellerTransactionService.recordCompletion(transaction.id, payload),
      });
      state.isRecordingCompletion = false;
      if (updated) {
        syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:completion" });
        showToast("Pelunasan berhasil dicatat.", { type: "success" });
      }
      // Popup memakai slot modal yang sama: buka lagi modal detailnya.
      rerender();
    },
    async markDelivered(transaction) {
      if (!transaction?.id || state.isMarkingDelivered || !sellerTransactionService.canMarkDelivered(transaction)) {
        return;
      }

      state.isMarkingDelivered = true;
      const updated = await sellerDeliveryDialog(transaction, {
        submit: (payload) => sellerTransactionService.markDelivered(transaction.id, payload),
      });
      state.isMarkingDelivered = false;
      if (updated) {
        syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:delivery" });
        showToast("Unit ditandai sudah diserahkan.", { type: "success" });
      }
      rerender();
    },
    async returnTransaction(transaction) {
      if (!transaction?.id || state.isReturning || !canSellerReturn(transaction)) {
        return;
      }

      const reason = await sellerReturnDialog();
      if (reason === null) {
        rerender();
        return;
      }

      state.isReturning = true;
      rerender();

      try {
        const updated = await sellerTransactionService.returnTransaction(transaction.id, { return_reason: reason });
        if (updated) {
          syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:return" });
        }
        showToast("Transaksi berhasil diretur.", { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal meretur transaksi.", { type: "error" });
      } finally {
        state.isReturning = false;
        rerender();
      }
    },
    async confirmManualTransfer(transaction) {
      if (!transaction?.id || state.isConfirmingManualTransfer) {
        return;
      }

      if (!(await sellerConfirmTransferDialog())) {
        rerender();
        return;
      }

      state.isConfirmingManualTransfer = true;
      rerender();

      try {
        const updated = await sellerTransactionService.confirmManualTransfer(transaction.id);
        if (updated) {
          syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:manual-transfer-confirm" });
        }
        showToast("Transfer manual berhasil dikonfirmasi.", { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal mengonfirmasi transfer manual.", { type: "error" });
      } finally {
        state.isConfirmingManualTransfer = false;
        rerender();
      }
    },
    async rejectManualTransfer(transaction) {
      if (!transaction?.id || state.isConfirmingManualTransfer) {
        return;
      }

      const reason = await sellerRejectTransferDialog();
      if (reason === null) {
        rerender();
        return;
      }

      state.isConfirmingManualTransfer = true;
      rerender();

      try {
        const updated = await sellerTransactionService.rejectManualTransfer(transaction.id, reason);
        if (updated) {
          syncBusinessTransaction(updated, { primaryRole: "seller", source: "seller-transactions:manual-transfer-reject" });
        }
        showToast("Bukti transfer ditolak.", { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal menolak bukti transfer.", { type: "error" });
      } finally {
        state.isConfirmingManualTransfer = false;
        rerender();
      }
    },
    /** Bukti transfer pelunasan pembeli; flag yang sama dengan bukti Booking Fee. */
    async confirmCompletionTransfer(transaction) {
      if (!transaction?.id || state.isConfirmingManualTransfer) {
        return;
      }
      const confirmed = await sellerConfirmTransferDialog({
        title: "Konfirmasi transfer pelunasan?",
        note: "Pastikan transfer ini sudah masuk di mutasi rekening showroom. Setelah dikonfirmasi, mobil menjadi Terjual dan komisi Marketing tercatat.",
      });
      if (!confirmed) {
        rerender();
        return;
      }
      await runCompletionTransferAction(() => sellerTransactionService.confirmCompletionTransfer(transaction.id), {
        source: "seller-transactions:completion-transfer-confirm",
        success: "Pelunasan dikonfirmasi.",
        failure: "Gagal mengonfirmasi transfer pelunasan.",
      });
    },
    async rejectCompletionTransfer(transaction) {
      if (!transaction?.id || state.isConfirmingManualTransfer) {
        return;
      }
      const reason = await sellerRejectTransferDialog({ title: "Tolak bukti transfer pelunasan?" });
      if (reason === null) {
        rerender();
        return;
      }
      await runCompletionTransferAction(() => sellerTransactionService.rejectCompletionTransfer(transaction.id, reason), {
        source: "seller-transactions:completion-transfer-reject",
        success: "Bukti transfer pelunasan ditolak.",
        failure: "Gagal menolak bukti transfer.",
      });
    },
    openOfflinePayment(transaction) {
      if (!sellerTransactionService.canRecordOfflinePayment(transaction)) {
        return;
      }
      state.offlinePaymentOpen = true;
      state.offlinePaymentDraft = {
        payment_amount: transaction.dp_amount,
        paid_at: localPaidAtValue(),
        note: "",
      };
      state.offlinePaymentError = "";
      rerender();
    },
    closeOfflinePayment() {
      if (state.isRecordingOfflinePayment) {
        return;
      }
      resetOfflinePaymentForm(state);
      rerender();
    },
    patchOfflinePayment(patch = {}) {
      state.offlinePaymentDraft = {
        ...state.offlinePaymentDraft,
        ...patch,
      };
    },
    async recordOfflinePayment(transaction, payload) {
      if (state.isRecordingOfflinePayment || !sellerTransactionService.canRecordOfflinePayment(transaction)) {
        return;
      }

      state.isRecordingOfflinePayment = true;
      state.offlinePaymentError = "";
      rerender();

      try {
        const updated = await sellerTransactionService.recordOfflinePayment(transaction.id, payload);
        if (!updated?.id) {
          throw new Error("Respons pembayaran offline tidak memuat transaksi.");
        }

        const fresh = await sellerTransactionService.detail(transaction.id).catch(() => updated);
        const current = fresh ?? updated;
        syncBusinessTransaction(current, {
          primaryRole: "seller",
          source: "seller-transactions:offline-payment",
        });
        resetOfflinePaymentForm(state);
        showToast("Pembayaran offline berhasil dicatat.", { type: "success" });
      } catch (error) {
        state.offlinePaymentError = error?.message || "Gagal mencatat pembayaran offline.";
        showToast(state.offlinePaymentError, { type: "error" });
      } finally {
        state.isRecordingOfflinePayment = false;
        rerender();
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.query = createTransactionsQuery(context?.query);
    },
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      const nextQuery = createTransactionsQuery(context?.query);
      if (String(nextQuery.transactionId ?? "") !== String(state.query.transactionId ?? "")) {
        resetOfflinePaymentForm(state);
      }
      state.query = nextQuery;
      state.keywordDraft = null;
      rerender();
      startPolling();
    },
    bindEvents(context) {
      currentContext = context;
      document.addEventListener("visibilitychange", handleVisibilityChange);
      unsubscribe = appStore.subscribe((state, action) => {
        if (String(action ?? "").startsWith("ui:")) {
          return;
        }
        rerender();
      });
      return () => {
        unsubscribe?.();
        unsubscribe = null;
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        stopPolling();
      };
    },
    dispose() {
      closeTransactionModal();
      stopPolling();
      unsubscribe = null;
    },
  });
}

/**
 * Semua transaksi seller. Server membatasi satu permintaan paling banyak 100
 * transaksi, jadi halaman berikutnya diambil sampai jumlahnya sama dengan
 * meta.total (paling banyak 2.000 transaksi). Dulu halaman ini hanya meminta
 * 20 transaksi terbaru, sehingga ringkasan, filter periode, pencarian dan
 * halaman daftar tidak pernah melihat transaksi yang lebih lama.
 */
export async function loadAllSellerTransactions(options = {}) {
  const first = await sellerTransactionService.list({ limit: TRANSACTIONS_PAGE_LIMIT, page: 1 }, options);
  let transactions = Array.isArray(first?.transactions) ? first.transactions : [];
  const total = Number(first?.meta?.total ?? transactions.length);
  let page = 1;
  while (transactions.length < total && page < TRANSACTIONS_MAX_PAGES) {
    page += 1;
    const next = await sellerTransactionService.list({ limit: TRANSACTIONS_PAGE_LIMIT, page }, options);
    if (!Array.isArray(next?.transactions) || !next.transactions.length) {
      break;
    }
    transactions = transactions.concat(next.transactions);
  }
  return { ...first, transactions, meta: { ...(first?.meta ?? {}), page: 1, limit: transactions.length, total } };
}

function render(root, context, state, actions) {
  if (!root) {
    return;
  }

  const snapshotTransactions = sellerState.snapshot("transactions", { transactions: [] });
  const workingTransactions = sellerState.working("sellerTransactions", "transactions", snapshotTransactions);
  const transactions = workingTransactions?.transactions ?? snapshotTransactions?.transactions ?? [];
  const listHydratedAt = appStore.get("working.sellerTransactions.transactions.hydratedAt", 0) ?? 0;
  const hasSource = Boolean(workingTransactions || snapshotTransactions?.transactions?.length);
  const query = state.query ?? DEFAULT_QUERY;
  const filteredTransactions = filterTransactions(transactions, query);
  const pageSize = Math.max(1, Number(query.pageSize || 10));
  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(Math.max(1, Number(query.page || 1)), totalPages);
  const pagedTransactions = filteredTransactions.slice((safePage - 1) * pageSize, safePage * pageSize);
  const selectedTransaction = resolveTransaction(transactions, query.transactionId);
  const loading = !listHydratedAt && !hasSource;

  ensureShowroomPageStyle();
  ensureSellerTransactionsStyle();
  const focus = captureFocus(root);

  const layout = document.createElement("section");
  layout.id = "slrtx_page";
  layout.className = "slrs slrtx";
  layout.dataset.ds = "seller.transactions.page";
  layout.append(
    pageHeader(actions.goDashboard),
    applyDesignHook(SellerTransactionSummaryCards({
      transactions,
      total: Number((workingTransactions ?? snapshotTransactions)?.meta?.total ?? 0),
    }), "seller.transactions.summary"),
    applyDesignHook(SellerTransactionsList({
      transactions: pagedTransactions,
      totalItems: filteredTransactions.length,
      loading,
      hasTransactions: transactions.length > 0,
      page: safePage,
      perPage: pageSize,
      selectedTransactionId: query.transactionId,
      toolbar: transactionsFilterBar({
        query,
        transactions,
        keywordDraft: state.keywordDraft,
        onDraft: (value) => actions.setKeywordDraft(value),
        onChange: (nextFilters) => actions.applyFilters(nextFilters),
      }),
      onOpen: (transaction) => actions.openDetail(transaction),
      onPageChange: (nextPage) => {
        actions.changePage(nextPage);
        scrollListIntoView(root);
      },
      onPerPageChange: (nextPageSize) => actions.changePerPage(nextPageSize),
      onReset: () => actions.applyFilters({ keyword: "", status: "", paymentType: "", period: "", customMonth: "" }),
    }), "seller.transactions.list"),
  );

  root.replaceChildren(layout);
  if (state.focusAfterRender && !query.transactionId) {
    restoreFocus(root, { id: state.focusAfterRender, start: null, end: null });
    state.focusAfterRender = "";
  } else {
    restoreFocus(root, focus);
  }

  if (query.transactionId) {
    // Popup aksi (Batalkan/Retur/Konfirmasi/Tolak) sedang memakai slot modal:
    // jangan ditimpa modal detail saat data diperbarui berkala.
    if (!isSellerTransactionDialogOpen()) {
      openTransactionModal({ transaction: selectedTransaction, actions });
    }
  } else {
    closeTransactionModal();
  }
}

async function saveFulfillmentChecklist(transaction, state, actions) {
  if (!transaction?.id || state.checklistSavingId) {
    return;
  }

  state.checklistSavingId = transaction.id;
  actions.refresh();

  try {
    const updated = await sellerTransactionService.updateFulfillmentChecklist(transaction.id, {
      items: buildChecklistPayload(transaction, state.checklistDraft),
    });
    syncBusinessTransaction(updated ?? transaction, {
      primaryRole: "seller",
      source: "seller:fulfillment-checklist",
    });
    state.checklistDraft = checklistToDraft(updated?.fulfillment_checklist ?? transaction.fulfillment_checklist ?? []);
    showToast("Checklist transaksi disimpan.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal menyimpan checklist transaksi.", { type: "error" });
  } finally {
    state.checklistSavingId = null;
    actions.refresh();
  }
}

function checklistToDraft(items = []) {
  return items.reduce((carry, item) => ({
    ...carry,
    [item.key]: {
      key: item.key,
      is_completed: Boolean(item.is_completed),
      notes: stripHandoverDate(item.notes ?? ""),
      handover_date: item.key === "handover_schedule" ? extractHandoverDate(item.notes ?? "") : "",
    },
  }), {});
}

function buildChecklistPayload(transaction, draft = {}) {
  const sourceItems = (transaction?.fulfillment_checklist ?? []).length
    ? transaction.fulfillment_checklist
    : Object.values(draft ?? {});

  return sourceItems
    .map((item) => {
      const key = item.key ?? item.checklist_key ?? "";
      if (!key) {
        return null;
      }

      const current = draft[key] ?? {};
      const notes = key === "handover_schedule"
        ? composeHandoverNotes(current.notes ?? item.notes ?? "", current.handover_date ?? extractHandoverDate(item.notes ?? ""))
        : (current.notes ?? item.notes ?? "");

      return {
        key,
        is_completed: Boolean(current.is_completed ?? item.is_completed),
        notes,
      };
    })
    .filter(Boolean);
}

function extractHandoverDate(notes = "") {
  const match = String(notes).match(/Tanggal serah terima:\s*(\d{4}-\d{2}-\d{2})/i);
  return match?.[1] ?? "";
}

function stripHandoverDate(notes = "") {
  return String(notes)
    .replace(/Tanggal serah terima:\s*\d{4}-\d{2}-\d{2}\s*/i, "")
    .trim();
}

function composeHandoverNotes(notes = "", handoverDate = "") {
  const cleanNotes = stripHandoverDate(notes);
  return [
    handoverDate ? `Tanggal serah terima: ${handoverDate}` : "",
    cleanNotes,
  ].filter(Boolean).join("\n");
}

function canSellerCancel(transaction) {
  return sellerTransactionService.canCancel(transaction);
}

function canSellerReturn(transaction) {
  return sellerTransactionService.canReturn(transaction);
}

function openTransactionModal({ transaction, actions }) {
  const flags = actions.getFlags?.() ?? {};
  const content = document.createElement("section");
  content.id = "slrtx_detail_modal_content_section";
  content.className = "grid min-w-0 gap-4 pb-24 sm:pb-4";
  content.append(applyDesignHook(SellerTransactionDetailPanel({
    transaction,
    checklistDraft: actions.getChecklistDraft?.() ?? {},
    checklistSaving: actions.isChecklistSaving?.(transaction) ?? false,
    onChecklistToggle: (key, isCompleted) => actions.patchChecklist?.(key, { is_completed: isCompleted }),
    onChecklistNote: (key, notes) => actions.patchChecklist?.(key, { notes }, false),
    onChecklistDate: (key, handoverDate) => actions.patchChecklist?.(key, { handover_date: handoverDate }, false),
    onChecklistSave: () => actions.saveChecklist?.(transaction),
    // Sebelumnya empat prop ini tidak pernah dikirim ke panel, jadi tombol
    // Konfirmasi/Tolak/Batalkan/Retur di modal ini render tapi onClick-nya
    // null -- diklik tidak terjadi apa-apa sama sekali (beda dengan
    // /seller/transactions/:id yang sudah benar mem-wiring ini).
    isCancelling: Boolean(flags.isCancelling),
    onCancel: () => actions.cancelTransaction?.(transaction),
    isReturning: Boolean(flags.isReturning),
    onReturn: () => actions.returnTransaction?.(transaction),
    isRecordingCompletion: Boolean(flags.isRecordingCompletion),
    onRecordCompletion: () => actions.recordCompletion?.(transaction),
    isMarkingDelivered: Boolean(flags.isMarkingDelivered),
    onMarkDelivered: () => actions.markDelivered?.(transaction),
    isConfirmingManualTransfer: Boolean(flags.isConfirmingManualTransfer),
    onConfirmManualTransfer: () => actions.confirmManualTransfer?.(transaction),
    onRejectManualTransfer: () => actions.rejectManualTransfer?.(transaction),
    isConfirmingCompletionTransfer: Boolean(flags.isConfirmingManualTransfer),
    onConfirmCompletionTransfer: () => actions.confirmCompletionTransfer?.(transaction),
    onRejectCompletionTransfer: () => actions.rejectCompletionTransfer?.(transaction),
    offlinePaymentOpen: Boolean(flags.offlinePaymentOpen),
    offlinePaymentDraft: flags.offlinePaymentDraft ?? {},
    offlinePaymentSaving: Boolean(flags.isRecordingOfflinePayment),
    offlinePaymentError: flags.offlinePaymentError ?? "",
    onOpenOfflinePayment: () => actions.openOfflinePayment?.(transaction),
    onCloseOfflinePayment: () => actions.closeOfflinePayment?.(),
    onOfflinePaymentChange: (patch) => actions.patchOfflinePayment?.(patch),
    onSubmitOfflinePayment: (payload) => actions.recordOfflinePayment?.(transaction, payload),
  }), "seller.transactions.detail"));

  openModal(content, {
    key: "slrtx-detail-modal",
    title: "Detail transaksi",
    size: "xl",
    footer: null,
    panelId: "slrtx_detail_modal",
    headerId: "slrtx_detail_modal_header",
    bodyId: "slrtx_detail_modal_body",
    closeButtonId: "slrtx_detail_modal_close_button",
    panelClassName: "max-h-[calc(100dvh-6.5rem)] mb-16 sm:mb-0 sm:max-h-[min(92vh,820px)]",
    onClose: () => actions.closeDetail(),
  });
}

function closeTransactionModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === "slrtx-detail-modal") {
    closeModal({ notify: false });
  }
}

function resetOfflinePaymentForm(state) {
  state.offlinePaymentOpen = false;
  state.offlinePaymentDraft = {};
  state.offlinePaymentError = "";
}

/** Judul halaman. "Home" membawa kembali ke dasbor seller. */
function pageHeader(onHome) {
  const header = document.createElement("header");
  header.id = "slrtx_header";
  header.className = "slrs-head";
  header.dataset.ds = "seller.transactions.hero";

  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrtx_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => onHome?.());
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.transactions", "Transaksi"));

  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.transactions", "Transaksi"),
  );
  return header;
}

const PERIOD_OPTIONS = [
  ["this_month", "Bulan ini"],
  ["last_month", "Bulan lalu"],
  ["custom_month", "Pilih bulan"],
  ["", "Semua periode"],
];

/**
 * Alat cari dan saring di dalam kartu Daftar transaksi. Nilai dan aturan
 * saringannya sama seperti sebelumnya (filterTransactions); status kini
 * dipilih lewat tombol pil, bukan dropdown.
 */
function transactionsFilterBar({ query, transactions, keywordDraft = null, onDraft, onChange }) {
  const statuses = sortStatuses(uniqueValues(transactions.map((transaction) => transaction.transaction_status)));
  const paymentTypes = uniqueValues(transactions.map((transaction) => transaction.payment_type));
  const section = document.createElement("div");
  section.id = "slrtx_filter_section";
  section.className = "slrtx-tools";
  section.dataset.ds = "seller.transactions.filters";

  const topRow = document.createElement("div");
  topRow.className = "slrtx-tools-row";

  const searchWrap = document.createElement("label");
  searchWrap.className = "slrtx-search";
  const search = document.createElement("input");
  search.id = "slrtx_search_input";
  search.type = "search";
  search.value = keywordDraft ?? query.keyword ?? "";
  search.placeholder = "Cari pembeli, kode, atau mobil";
  search.autocomplete = "off";
  search.enterKeyHint = "search";
  search.setAttribute("aria-label", "Cari transaksi");
  search.addEventListener("input", () => onDraft?.(search.value));
  search.addEventListener("change", () => onChange?.({ keyword: search.value }));
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      onChange?.({ keyword: search.value });
    }
  });
  // Tombol silang bawaan kolom cari mengosongkan isi tanpa memicu "change".
  search.addEventListener("search", () => {
    if (!search.value && query.keyword) {
      onChange?.({ keyword: "" });
    }
  });
  searchWrap.append(createIcon("search"), search);

  // Kata kunci yang sudah diketik tapi belum diterapkan ikut diterapkan bila
  // saringan lain dipilih. Dibaca dari kolomnya saat itu, bukan saat render.
  const hasPendingKeyword = () => search.value !== String(query.keyword ?? "");
  const withDraft = (patch) => (hasPendingKeyword() ? { keyword: search.value, ...patch } : patch);

  const filters = document.createElement("div");
  filters.className = "slrtx-filters";

  const period = selectControl("slrtx_period_filter", PERIOD_OPTIONS.map(([value, label]) => [value, label, value === query.period]));
  period.addEventListener("change", () => onChange?.(withDraft({
    period: period.value,
    customMonth: period.value === "custom_month" ? (query.customMonth || currentMonthValue()) : "",
  })));
  filters.append(fieldWrap("Periode", period));

  if (query.period === "custom_month") {
    const monthInput = document.createElement("input");
    monthInput.type = "month";
    monthInput.id = "slrtx_period_month_input";
    monthInput.className = "slrtx-control";
    monthInput.value = query.customMonth || currentMonthValue();
    monthInput.addEventListener("change", () => onChange?.(withDraft({ customMonth: monthInput.value })));
    filters.append(fieldWrap("Bulan", monthInput));
  }

  const payment = selectControl("slrtx_payment_filter", [
    ["", "Semua tipe", !query.paymentType],
    ...paymentTypes.map((value) => [value, sellerTransactionService.paymentTypeLabel(value), value === query.paymentType]),
  ]);
  payment.addEventListener("change", () => onChange?.(withDraft({ paymentType: payment.value })));
  filters.append(fieldWrap("Tipe pembayaran", payment));

  topRow.append(searchWrap, filters);

  // Jumlah di tiap pil mengikuti saringan lain yang sedang aktif.
  const counts = statusCounts(filterTransactions(transactions, { ...query, status: "" }));
  const chips = document.createElement("div");
  chips.id = "slrtx_status_filter";
  chips.className = "slrtx-chips";
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status transaksi");
  [["", "Semua"], ...statuses.map((value) => [value, transactionStatusLabel(value)])].forEach(([value, label]) => {
    const active = value === String(query.status ?? "");
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrtx_status_filter_${value || "all"}`;
    chip.className = active ? "slrtx-chip is-active" : "slrtx-chip";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    // Titik berwarna = warna pil status yang sama di baris transaksi.
    if (value) {
      const dot = textNode("span", "slrtx-chip-dot", "");
      dot.dataset.tone = transactionStatusTone(value);
      dot.setAttribute("aria-hidden", "true");
      chip.append(dot);
    }
    chip.append(textNode("span", "slrtx-chip-label", label), textNode("span", "slrtx-chip-count", String(counts[value] ?? 0)));
    // Kolom cari menerapkan ketikan saat kehilangan fokus, dan itu menggambar
    // ulang halaman sebelum ketukan pada pil sampai. Jadi selama ada ketikan
    // yang belum diterapkan, kolom cari tidak dilepas fokusnya; klik pil
    // membawa ketikan itu sekaligus (withDraft).
    chip.addEventListener("mousedown", (event) => {
      if (hasPendingKeyword()) {
        event.preventDefault();
      }
    });
    chip.addEventListener("click", () => {
      if (!active || hasPendingKeyword()) {
        onChange?.(withDraft({ status: value }));
      }
    });
    chips.append(chip);
  });

  section.append(topRow, chips);
  // Di HP pil bergeser ke samping dalam satu baris; pil yang aktif digeser
  // supaya terlihat setelah halaman digambar ulang.
  requestAnimationFrame(() => {
    const activeChip = chips.querySelector(".slrtx-chip.is-active");
    if (activeChip && chips.scrollWidth > chips.clientWidth) {
      chips.scrollLeft = Math.max(0, activeChip.offsetLeft - 20);
    }
  });
  return section;
}

function statusCounts(transactions = []) {
  return transactions.reduce((carry, transaction) => {
    const status = String(transaction.transaction_status ?? "");
    return { ...carry, [status]: (carry[status] ?? 0) + 1 };
  }, { "": transactions.length });
}

/** Urutan pil status mengikuti alur transaksi; status lain di belakang. */
function sortStatuses(values = []) {
  const order = (value) => {
    const index = CANON_TRANSACTION_STATUSES.indexOf(value);
    return index === -1 ? CANON_TRANSACTION_STATUSES.length : index;
  };
  return [...values].sort((left, right) => order(left) - order(right));
}

function fieldWrap(label, control) {
  const wrap = document.createElement("label");
  wrap.className = "slrtx-field";
  wrap.append(document.createTextNode(label), control);
  return wrap;
}

function selectControl(id, options = []) {
  const select = document.createElement("select");
  select.id = id;
  select.className = "slrtx-control";
  options.forEach(([value, label, selected]) => select.append(optionNode(value, label, selected)));
  return select;
}

/** Setelah pindah halaman, bawa awal daftar ke layar. */
function scrollListIntoView(root) {
  const list = root?.querySelector("#slrtx_transactions_table");
  if (!list || typeof list.scrollIntoView !== "function") {
    return;
  }
  const top = list.getBoundingClientRect().top;
  if (top < 0) {
    list.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

/**
 * render() membuat ulang seluruh halaman; kembalikan fokus ke kontrol yang
 * sama (misalnya pil status yang baru diklik) supaya pengguna keyboard tidak
 * terlempar ke awal halaman.
 */
function captureFocus(root) {
  const active = document.activeElement;
  if (!active || !active.id || !root.contains(active)) {
    return null;
  }
  return {
    id: active.id,
    start: typeof active.selectionStart === "number" ? active.selectionStart : null,
    end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
  };
}

function restoreFocus(root, focus) {
  if (!focus?.id) {
    return;
  }
  const target = root.querySelector(`#${CSS.escape(focus.id)}`);
  if (!target) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    try {
      target.setSelectionRange(focus.start, focus.end ?? focus.start);
    } catch {
      // Kolom seperti type="month" tidak mendukung seleksi teks.
    }
  }
}

function filterTransactions(transactions = [], query = {}) {
  const keyword = String(query.keyword ?? "").trim().toLowerCase();
  const status = String(query.status ?? "").trim();
  const paymentType = String(query.paymentType ?? "").trim();
  const period = String(query.period ?? "").trim();

  return transactions.filter((transaction) => {
    if (status && transaction.transaction_status !== status) {
      return false;
    }

    if (paymentType && transaction.payment_type !== paymentType) {
      return false;
    }

    if (period && !isInPeriod(transaction.created_at, period, query.customMonth)) {
      return false;
    }

    if (!keyword) {
      return true;
    }

    return [
      transaction.transaction_code,
      transaction.id,
      transaction.buyer?.name,
      transaction.buyer?.email,
      transaction.buyer?.phone_number,
      transaction.car?.brand_name,
      transaction.car?.model_name,
      transaction.car_id,
      transaction.payment_type,
      transaction.transaction_status,
    ].filter(Boolean).join(" ").toLowerCase().includes(keyword);
  });
}

function resolveTransaction(transactions = [], transactionId = "") {
  if (!transactionId) {
    return null;
  }
  return transactions.find((transaction) => Number(transaction.id) === Number(transactionId)) ?? null;
}

function buildTransactionsPath(query = {}) {
  const params = new URLSearchParams();
  if (query.keyword) params.set("keyword", query.keyword);
  if (query.status) params.set("status", query.status);
  if (query.paymentType) params.set("payment_type", query.paymentType);
  if (query.period) params.set("period", query.period);
  if (query.customMonth) params.set("month", query.customMonth);
  if (query.transactionId) params.set("transaction_id", String(query.transactionId));
  if (Number(query.page) > 1) params.set("page", String(query.page));
  if (Number(query.pageSize) > 0 && Number(query.pageSize) !== DEFAULT_QUERY.pageSize) params.set("page_size", String(query.pageSize));
  const qs = params.toString();
  return qs ? `/seller/transactions?${qs}` : "/seller/transactions";
}

function createTransactionsQuery(query = {}) {
  return {
    ...DEFAULT_QUERY,
    keyword: query.keyword ?? "",
    status: query.status ?? "",
    paymentType: query.payment_type ?? query.paymentType ?? "",
    period: query.period ?? DEFAULT_QUERY.period,
    customMonth: query.month ?? query.customMonth ?? "",
    transactionId: query.transaction_id ?? query.transactionId ?? "",
    page: Math.max(1, Number(query.page || DEFAULT_QUERY.page)),
    pageSize: Math.max(1, Number(query.page_size || query.pageSize || DEFAULT_QUERY.pageSize)),
  };
}

function syncTransactionsUrl(query) {
  const target = new URL(buildTransactionsPath(query), window.location.origin);
  window.history.replaceState(window.history.state, "", target);
}

function isDocumentHidden() {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function isInPeriod(value, period, customMonth = "") {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return false;
  }
  const now = new Date();
  if (period === "this_month") {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }
  if (period === "last_month") {
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return date.getFullYear() === lastMonth.getFullYear() && date.getMonth() === lastMonth.getMonth();
  }
  if (period === "custom_month") {
    const [yearStr, monthStr] = String(customMonth ?? "").split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!year || !month) {
      return true;
    }
    return date.getFullYear() === year && date.getMonth() === month - 1;
  }
  return true;
}

function currentMonthValue() {
  return new Date().toISOString().slice(0, 7);
}

function uniqueValues(values = []) {
  return [...new Set(values.filter(Boolean).map(String))];
}

function optionNode(value, label, selected = false) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  option.selected = selected;
  return option;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
