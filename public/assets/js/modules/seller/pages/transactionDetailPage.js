import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { SectionHeader } from "../../../ui/composites/sectionHeader.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { sellerState } from "../state/sellerState.js";
import { SellerTransactionDetailPanel } from "../components/sellerTransactionDetailPanel.js";
import { localPaidAtValue } from "../components/sellerOfflinePaymentFields.js";
import { sellerCancelDialog, sellerConfirmTransferDialog, sellerRejectTransferDialog, sellerReturnDialog } from "../components/sellerTransactionDialogs.js";
import { sellerCompletionDialog, sellerDeliveryDialog } from "../components/sellerTransactionFlowDialogs.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";

export function SellerTransactionDetailPage() {
  let root = null;
  let unsubscribe = null;
  const flags = {
    isCancelling: false,
    isReturning: false,
    isConfirmingManualTransfer: false,
    isRecordingCompletion: false,
    isMarkingDelivered: false,
    offlinePaymentOpen: false,
    offlinePaymentDraft: {},
    offlinePaymentError: "",
    isRecordingOfflinePayment: false,
  };

  return createPageLifecycle({
    mount(context) {
      root = document.createElement("div");
      root.className = "grid gap-5";
      render(root, context, flags);
      return root;
    },
    hydrate(context) {
      render(root, context, flags);
    },
    bindEvents(context) {
      unsubscribe = appStore.subscribe(() => render(root, context, flags));
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, flags) {
  if (!root) {
    return;
  }

  const snapshotTransactions = sellerState.snapshot("transactions", { transactions: [] });
  const snapshotTransaction = sellerTransactionService.findInSnapshot(snapshotTransactions, context.params.id);
  const node = appStore.get("working.sellerTransactionDetail.transaction", null);
  const transaction = node?.data ?? snapshotTransaction ?? null;
  const hasHydrated = Boolean(node?.hydratedAt);

  if (!transaction && !hasHydrated) {
    root.replaceChildren(
      header(context, snapshotTransaction),
      Skeleton({ lines: 10 })
    );
    return;
  }

  if (!transaction) {
    root.replaceChildren(
      header(context, null),
      EmptyState({
        title: "Transaksi tidak ditemukan",
        description: "Pastikan transaksi dibuka dari daftar transaksi showroom yang sesuai.",
      })
    );
    return;
  }

  root.replaceChildren(
    header(context, transaction),
    SellerTransactionDetailPanel({
      transaction,
      isCancelling: flags.isCancelling,
      onCancel: () => cancelTransaction(root, context, flags, transaction),
      isReturning: flags.isReturning,
      onReturn: () => returnTransaction(root, context, flags, transaction),
      isRecordingCompletion: flags.isRecordingCompletion,
      onRecordCompletion: () => recordCompletion(root, context, flags, transaction),
      isMarkingDelivered: flags.isMarkingDelivered,
      onMarkDelivered: () => markDelivered(root, context, flags, transaction),
      isConfirmingManualTransfer: flags.isConfirmingManualTransfer,
      onConfirmManualTransfer: () => confirmManualTransfer(root, context, flags, transaction),
      onRejectManualTransfer: () => rejectManualTransfer(root, context, flags, transaction),
      // Satu flag untuk kedua bukti: Booking Fee (pending) dan pelunasan (dp_paid) tidak pernah bersamaan.
      isConfirmingCompletionTransfer: flags.isConfirmingManualTransfer,
      onConfirmCompletionTransfer: () => confirmCompletionTransfer(root, context, flags, transaction),
      onRejectCompletionTransfer: () => rejectCompletionTransfer(root, context, flags, transaction),
      offlinePaymentOpen: flags.offlinePaymentOpen,
      offlinePaymentDraft: flags.offlinePaymentDraft,
      offlinePaymentSaving: flags.isRecordingOfflinePayment,
      offlinePaymentError: flags.offlinePaymentError,
      onOpenOfflinePayment: () => {
        flags.offlinePaymentOpen = true;
        flags.offlinePaymentDraft = { payment_amount: transaction.dp_amount, paid_at: localPaidAtValue(), note: "" };
        flags.offlinePaymentError = "";
        render(root, context, flags);
      },
      onCloseOfflinePayment: () => {
        if (!flags.isRecordingOfflinePayment) {
          flags.offlinePaymentOpen = false;
          flags.offlinePaymentError = "";
          render(root, context, flags);
        }
      },
      onOfflinePaymentChange: (patch) => Object.assign(flags.offlinePaymentDraft, patch),
      onSubmitOfflinePayment: (payload) => recordOfflinePayment(root, context, flags, transaction, payload),
    })
  );
}

async function recordOfflinePayment(root, context, flags, transaction, payload) {
  if (flags.isRecordingOfflinePayment || !sellerTransactionService.canRecordOfflinePayment(transaction)) {
    return;
  }
  flags.isRecordingOfflinePayment = true;
  flags.offlinePaymentError = "";
  render(root, context, flags);
  try {
    const updated = await sellerTransactionService.recordOfflinePayment(transaction.id, payload);
    if (!updated?.id) {
      throw new Error("Respons pembayaran offline tidak memuat transaksi.");
    }
    const fresh = await sellerTransactionService.detail(transaction.id).catch(() => updated);
    const current = fresh ?? updated;
    appStore.patchState("working.sellerTransactionDetail.transaction", {
      data: current,
      hydratedAt: Date.now(),
    }, "seller-transaction-detail:offline-payment");
    syncBusinessTransaction(current, {
      primaryRole: "seller",
      source: "seller-transaction-detail:offline-payment",
    });
    flags.offlinePaymentOpen = false;
    flags.offlinePaymentDraft = {};
    showToast("Pembayaran offline berhasil dicatat.", { type: "success" });
  } catch (error) {
    flags.offlinePaymentError = error?.message || "Gagal mencatat pembayaran offline.";
    showToast(flags.offlinePaymentError, { type: "error" });
  } finally {
    flags.isRecordingOfflinePayment = false;
    render(root, context, flags);
  }
}

function header(context, transaction) {
  const back = Button({
    label: "Kembali ke list",
    variant: "secondary",
    onClick: () => context.router.navigate("/seller/transactions"),
  });
  back.id = "slrtx_back_to_list_button";
  return SectionHeader({
    title: transaction?.transaction_code ?? "Detail transaksi showroom",
    description: "Ringkasan buyer, mobil, status transaksi, dan nominal pembayaran.",
    action: back,
  });
}

async function cancelTransaction(root, context, flags, transaction) {
  if (!transaction?.id || flags.isCancelling || !canSellerCancel(transaction)) {
    return;
  }

  const cancelReason = await sellerCancelDialog();
  if (cancelReason === null) {
    return;
  }

  flags.isCancelling = true;
  render(root, context, flags);

  try {
    const updated = await sellerTransactionService.cancel(transaction.id, {
      cancel_reason: cancelReason,
    });
    if (updated) {
      appStore.patchState("working.sellerTransactionDetail.transaction", {
        data: updated,
        hydratedAt: Date.now(),
      }, "seller-transaction-detail:cancel");
      syncBusinessTransaction(updated, {
        primaryRole: "seller",
        source: "seller-transaction-detail:cancel",
      });
    }
    showToast("Transaksi berhasil dibatalkan.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal membatalkan transaksi.", { type: "error" });
  } finally {
    flags.isCancelling = false;
    render(root, context, flags);
  }
}

async function confirmManualTransfer(root, context, flags, transaction) {
  if (!transaction?.id || flags.isConfirmingManualTransfer) {
    return;
  }

  if (!(await sellerConfirmTransferDialog())) {
    return;
  }

  flags.isConfirmingManualTransfer = true;
  render(root, context, flags);

  try {
    const updated = await sellerTransactionService.confirmManualTransfer(transaction.id);
    if (updated) {
      appStore.patchState("working.sellerTransactionDetail.transaction", {
        data: updated,
        hydratedAt: Date.now(),
      }, "seller-transaction-detail:manual-transfer-confirm");
      syncBusinessTransaction(updated, {
        primaryRole: "seller",
        source: "seller-transaction-detail:manual-transfer-confirm",
      });
    }
    showToast("Transfer manual berhasil dikonfirmasi.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal mengonfirmasi transfer manual.", { type: "error" });
  } finally {
    flags.isConfirmingManualTransfer = false;
    render(root, context, flags);
  }
}

async function rejectManualTransfer(root, context, flags, transaction) {
  if (!transaction?.id || flags.isConfirmingManualTransfer) {
    return;
  }

  const reason = await sellerRejectTransferDialog();
  if (reason === null) {
    return;
  }

  flags.isConfirmingManualTransfer = true;
  render(root, context, flags);

  try {
    const updated = await sellerTransactionService.rejectManualTransfer(transaction.id, reason);
    if (updated) {
      appStore.patchState("working.sellerTransactionDetail.transaction", {
        data: updated,
        hydratedAt: Date.now(),
      }, "seller-transaction-detail:manual-transfer-reject");
      syncBusinessTransaction(updated, {
        primaryRole: "seller",
        source: "seller-transaction-detail:manual-transfer-reject",
      });
    }
    showToast("Bukti transfer ditolak.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal menolak bukti transfer.", { type: "error" });
  } finally {
    flags.isConfirmingManualTransfer = false;
    render(root, context, flags);
  }
}

/** Bukti transfer pelunasan dari pembeli: Konfirmasi = lunas (Terjual). */
async function confirmCompletionTransfer(root, context, flags, transaction) {
  if (!transaction?.id || flags.isConfirmingManualTransfer) {
    return;
  }

  const confirmed = await sellerConfirmTransferDialog({
    title: "Konfirmasi transfer pelunasan?",
    note: "Pastikan transfer ini sudah masuk di mutasi rekening showroom. Setelah dikonfirmasi, mobil menjadi Terjual dan komisi Marketing tercatat.",
  });
  if (!confirmed) {
    return;
  }

  await runCompletionTransferAction(root, context, flags, {
    request: () => sellerTransactionService.confirmCompletionTransfer(transaction.id),
    source: "seller-transaction-detail:completion-transfer-confirm",
    success: "Pelunasan dikonfirmasi.",
    failure: "Gagal mengonfirmasi transfer pelunasan.",
  });
}

async function rejectCompletionTransfer(root, context, flags, transaction) {
  if (!transaction?.id || flags.isConfirmingManualTransfer) {
    return;
  }

  const reason = await sellerRejectTransferDialog({ title: "Tolak bukti transfer pelunasan?" });
  if (reason === null) {
    return;
  }

  await runCompletionTransferAction(root, context, flags, {
    request: () => sellerTransactionService.rejectCompletionTransfer(transaction.id, reason),
    source: "seller-transaction-detail:completion-transfer-reject",
    success: "Bukti transfer pelunasan ditolak.",
    failure: "Gagal menolak bukti transfer.",
  });
}

async function runCompletionTransferAction(root, context, flags, { request, source, success, failure }) {
  flags.isConfirmingManualTransfer = true;
  render(root, context, flags);

  try {
    const updated = await request();
    if (updated) {
      appStore.patchState("working.sellerTransactionDetail.transaction", {
        data: updated,
        hydratedAt: Date.now(),
      }, source);
      syncBusinessTransaction(updated, { primaryRole: "seller", source });
    }
    showToast(success, { type: "success" });
  } catch (error) {
    showToast(error.message || failure, { type: "error" });
  } finally {
    flags.isConfirmingManualTransfer = false;
    render(root, context, flags);
  }
}

function canSellerCancel(transaction) {
  return sellerTransactionService.canCancel(transaction);
}

function canSellerReturn(transaction) {
  return sellerTransactionService.canReturn(transaction);
}

function applyUpdatedTransaction(updated, source) {
  appStore.patchState("working.sellerTransactionDetail.transaction", {
    data: updated,
    hydratedAt: Date.now(),
  }, source);
  syncBusinessTransaction(updated, { primaryRole: "seller", source });
}

/** Catat Pelunasan: popup tetap terbuka bila server menolak isian. */
async function recordCompletion(root, context, flags, transaction) {
  if (!transaction?.id || flags.isRecordingCompletion || !sellerTransactionService.canRecordCompletion(transaction)) {
    return;
  }

  flags.isRecordingCompletion = true;
  const updated = await sellerCompletionDialog(transaction, {
    submit: (payload) => sellerTransactionService.recordCompletion(transaction.id, payload),
  });
  flags.isRecordingCompletion = false;
  if (updated) {
    applyUpdatedTransaction(updated, "seller-transaction-detail:completion");
    showToast("Pelunasan berhasil dicatat.", { type: "success" });
  }
  render(root, context, flags);
}

/** Unit Sudah Diserahkan: transaksi selesai. */
async function markDelivered(root, context, flags, transaction) {
  if (!transaction?.id || flags.isMarkingDelivered || !sellerTransactionService.canMarkDelivered(transaction)) {
    return;
  }

  flags.isMarkingDelivered = true;
  const updated = await sellerDeliveryDialog(transaction, {
    submit: (payload) => sellerTransactionService.markDelivered(transaction.id, payload),
  });
  flags.isMarkingDelivered = false;
  if (updated) {
    applyUpdatedTransaction(updated, "seller-transaction-detail:delivery");
    showToast("Unit ditandai sudah diserahkan.", { type: "success" });
  }
  render(root, context, flags);
}

async function returnTransaction(root, context, flags, transaction) {
  if (!transaction?.id || flags.isReturning || !canSellerReturn(transaction)) {
    return;
  }

  const reason = await sellerReturnDialog();
  if (reason === null) {
    return;
  }

  flags.isReturning = true;
  render(root, context, flags);

  try {
    const updated = await sellerTransactionService.returnTransaction(transaction.id, {
      return_reason: reason,
    });
    if (updated) {
      appStore.patchState("working.sellerTransactionDetail.transaction", {
        data: updated,
        hydratedAt: Date.now(),
      }, "seller-transaction-detail:return");
      syncBusinessTransaction(updated, {
        primaryRole: "seller",
        source: "seller-transaction-detail:return",
      });
    }
    showToast("Transaksi berhasil diretur.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal meretur transaksi.", { type: "error" });
  } finally {
    flags.isReturning = false;
    render(root, context, flags);
  }
}
