import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { buyerTransactionService } from "../services/buyerTransactionService.js";
import { ManualTransferPanel } from "../components/manualTransferPanel.js";
import { PaymentActionPanel } from "../components/paymentActionPanel.js";
import { PaymentInstructionPanel } from "../components/paymentInstructionPanel.js";
import { PaymentStatusSummary } from "../components/paymentStatusSummary.js";
import { downloadBlobFile } from "../../transactions/paymentDownload.js";
import { markGopayAutoOpened, resolvePaymentArtifacts, shouldAutoOpenGopay } from "../../transactions/paymentMethodSupport.js";
import { BOOKING_PAYMENT_MINUTES, bookingPaymentView, isBookingPanelMethod } from "../../transactions/bookingPaymentView.js";
import { PaymentMethodSwitch } from "../../../ui/composites/paymentMethodSwitch.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { subscriptionMidtransMethod, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../components/buyerMobileFooterNav.js";
import { buyerCancelDialog } from "../components/buyerCancelDialog.js";
import { isPaymentPaid } from "../../../utils/transactionStatus.js";
import { TransactionFlowSteps, transactionFlowSteps } from "../../transactions/transactionFlow.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { BuyerFlatPage, FlatCard, FlatEmpty, FlatRows, flatNote } from "../components/buyerFlatPage.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import {
  COMPLETION_PAYMENT_MINUTES,
  canPayCompletionInApp,
  completionAmount,
  completionMethod,
  completionPaymentView,
  completionTransfer,
  hasActiveCompletionVa,
  hasPendingCompletionTransfer,
} from "../../transactions/completionPaymentView.js";
import { buyerConfirmDialog } from "../components/buyerConfirmDialog.js";

const AUTO_STATUS_POLL_INTERVAL_MS = 12000;

// Mode Master Pembayaran (manual/midtrans/both) untuk pilihan pelunasan;
// "both" dipakai sampai pengaturannya selesai dimuat.
let completionPaymentMode = null;
let completionPaymentModeRequest = null;

// Nama bank rekening showroom (Transfer Manual) dari Master Bank. Daftar
// bawaan Master Bank dipakai sampai daftar dari server selesai dimuat.
let manualTransferBanks = null;
let manualTransferBanksRequest = null;
const PAYMENT_SUCCESS_SEEN_PREFIX = "projectB:payment_success_seen:";

export function PaymentStatusPage() {
  let root = null;
  let unsubscribe = null;
  let visibilityCleanup = null;
  const flags = {
    isRefreshing: false,
    isAutoChecking: false,
    isCompleting: false,
    isFinishing: false,
    isCancelling: false,
    isDownloadingQr: false,
    isSubmittingManualTransfer: false,
    isSubmittingCompletionTransfer: false,
    hasStartedInitialSync: false,
  };
  // Panel Virtual Account & QRIS booking ({ id, instance }), satu selama
  // transaksi ini menunggu dibayar; pemeriksaan otomatisnya ikut panel.
  // Terpisah dari flags karena flags disalin ke store (setActionState).
  // `completion`: panel Virtual Account pelunasan, dengan aturan yang sama.
  const booking = { panel: null, completion: null };
  const poller = {
    timer: null,
    transactionId: null,
    inFlight: false,
  };

  return createPageLifecycle({
    mount(context) {
      root = document.createElement("div");
      // Polos: halaman rata (.byrm) sendiri yang mengatur jarak tepinya.
      scrollToPageTop();
      render(root, context, flags, booking);
      syncAutoStatusPolling(context, flags, poller);
      return root;
    },
    hydrate(context) {
      scrollToPageTop();
      render(root, context, flags, booking);
      syncAutoStatusPolling(context, flags, poller);
      syncInitialPaymentStatus(context, flags);
    },
    bindEvents(context) {
      unsubscribe = appStore.subscribe(() => {
        render(root, context, flags, booking);
        syncAutoStatusPolling(context, flags, poller);
      });
      visibilityCleanup = bindVisibilityResume(context, flags, poller);
      return () => {
        unsubscribe?.();
        visibilityCleanup?.();
        stopAutoStatusPolling(poller);
      };
    },
    unmount() {
      unsubscribe?.();
      visibilityCleanup?.();
      stopAutoStatusPolling(poller);
      releaseBookingPanel(booking);
      releaseCompletionPanel(booking);
      appStore.destroyRuntimeState("buyerPaymentStatus");
    },
    dispose() {
      unsubscribe = null;
      visibilityCleanup = null;
    },
  });
}

function manualTransferBankList() {
  if (manualTransferBanks) {
    return manualTransferBanks;
  }

  manualTransferBanksRequest ??= adminMasterService.getBankMaster()
    .then((master) => {
      manualTransferBanks = master?.data?.banks ?? [];
      appStore.patchState("runtime.buyerPaymentStatus.bankMasterLoadedAt", Date.now(), "buyer-payment-status:bank-master");
    })
    .catch(() => {
      manualTransferBanks = adminMasterService.normalizeBankMaster(null).data.banks;
    })
    .finally(() => {
      manualTransferBanksRequest = null;
    });
  return adminMasterService.normalizeBankMaster(null).data.banks;
}

function completionPaymentModeValue() {
  if (completionPaymentMode) {
    return completionPaymentMode;
  }

  completionPaymentModeRequest ??= adminMasterService.getSubscriptionDestinationMaster()
    .then((master) => {
      completionPaymentMode = adminMasterService.normalizeSubscriptionPaymentMode(master?.data?.payment_mode);
    })
    .catch(() => {
      completionPaymentMode = "both";
    })
    .finally(() => {
      completionPaymentModeRequest = null;
      appStore.patchState("runtime.buyerPaymentStatus.paymentModeLoadedAt", Date.now(), "buyer-payment-status:payment-mode");
    });
  return "both";
}

function scrollToPageTop() {
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  });
}

function render(root, context, flags, booking = { panel: null }) {
  if (!root) {
    return;
  }

  const routeTransactionId = String(context.params?.id ?? "");
  const node = appStore.get("working.buyerPaymentStatus.transaction", null);
  const rawTransaction = node?.data ?? null;
  const transaction = String(rawTransaction?.id ?? "") === routeTransactionId ? rawTransaction : null;
  const hasHydrated = Boolean(node?.hydratedAt);
  const successOverlay = appStore.get("runtime.buyerPaymentStatus.successOverlay", {
    open: false,
    transactionId: null,
  });

  const usesBookingPanel = Boolean(transaction) && isPendingPayment(transaction) && isBookingPanelMethod(transaction)
    && Boolean(bookingPaymentView(transaction).subscription_midtrans_order_id);
  if (!usesBookingPanel) {
    releaseBookingPanel(booking);
  }
  const paysCompletion = Boolean(transaction) && canPayCompletionInApp(transaction);
  if (!paysCompletion) {
    releaseCompletionPanel(booking);
  }

  if (!transaction && !hasHydrated) {
    disposeChildren(root);
    root.replaceChildren(flatPage(context, null, [loadingState()]), buyerFooter(context));
    return;
  }

  if (!transaction) {
    disposeChildren(root);
    root.replaceChildren(
      flatPage(context, null, [rawTransaction?.loadFailed ? PageLoadFailed("Transaksi gagal dimuat") : emptyState(context)]),
      buyerFooter(context),
    );
    return;
  }

  maybeAutoOpenGopay(transaction);
  markInitialPaidSeen(transaction);

  // Tombol "Kembali ke transaksi" di atas detail dihapus atas permintaan;
  // kembali ke daftar lewat menu bawah (Riwayat) atau tombol kembali.
  // Gaya rata (seperti Riwayat): panel-panel jadi kartu putih polos.
  const layout = document.createElement("div");
  layout.className = "byrf-stack";

  const main = document.createElement("div");
  main.className = "byrf-stack byrf-plain";
  const isManualTransfer = transaction.payment_method === "manual_transfer";
  if (isPaymentPaid(transaction)) {
    main.append(paymentSuccessPanel(transaction));
    if (paysCompletion) {
      main.append(completionPaymentSection(root, context, flags, booking, transaction));
    }
    main.append(PaymentStatusSummary({ transaction }), carSummary(transaction));
  } else {
    if (isPendingPayment(transaction) && isManualTransfer) {
      main.append(applyDesignHook(ManualTransferPanel({
        transaction,
        isSubmitting: flags.isSubmittingManualTransfer,
        error: appStore.get("runtime.buyerPaymentStatus.manualTransferError", ""),
        onSubmit: (file, note) => submitManualTransferProof(context, flags, file, note),
        existingForm: root.querySelector("#byrpay_manual_transfer_upload_form"),
        banks: manualTransferBankList(),
      }), "buyer.payment.manual-transfer"));
    } else if (usesBookingPanel) {
      // Virtual Account & QRIS: desain yang sama dengan pembayaran showroom.
      main.append(bookingPaymentSection(booking, transaction));
    } else if (isPendingPayment(transaction)) {
      main.append(applyDesignHook(PaymentInstructionPanel({
        transaction,
        isDownloadingQr: flags.isDownloadingQr,
        onDownloadQr: () => downloadPaymentQr(context, flags, transaction),
        onOpenGopay: () => openGopayDeeplink(transaction),
      }), "buyer.payment.instructions"));
    }
    main.append(isManualTransfer && isPendingPayment(transaction)
      ? manualPaymentStatusSummary(transaction)
      : PaymentStatusSummary({ transaction }));
    if (isPendingPayment(transaction) && !usesBookingPanel) {
      main.append(pendingPaymentGuidePanel({
        transaction,
        isRefreshing: flags.isRefreshing,
        onRefresh: () => refreshStatus(context, flags, {
          source: "buyer-payment-status:refresh",
        }),
      }));
    }
    if (canBuyerCancel(transaction)) {
      main.append(cancelTransactionPanel({
        transaction,
        isCancelling: flags.isCancelling,
        onCancel: () => cancelTransaction(context, flags),
      }));
    }
    main.append(carSummary(transaction));
  }

  const aside = document.createElement("aside");
  aside.className = "byrf-stack byrf-plain";
  // Transaksi yang dibatalkan atau kedaluwarsa tidak punya langkah
  // berikutnya: kartu "Langkah berikutnya" tidak ditampilkan (atas permintaan).
  const closedStatus = String(transaction?.transaction_status ?? "").toLowerCase();
  const isClosedUnpaid = closedStatus === "cancelled" || closedStatus === "expired";
  if (!isPaymentPaid(transaction) && !isPendingPayment(transaction) && !isClosedUnpaid) {
    aside.append(applyDesignHook(PaymentActionPanel({
      transaction,
      isRefreshing: flags.isRefreshing,
      onRefresh: () => refreshStatus(context, flags, {
        showToastOnSuccess: true,
        source: "buyer-payment-status:refresh",
      }),
    }), "buyer.payment.actions"));
  }

  layout.append(main);
  if (aside.childElementCount) {
    layout.append(aside);
  }
  disposeChildren(root);
  const children = [flatPage(context, transaction, [layout]), buyerFooter(context)];
  if (successOverlay.open && String(successOverlay.transactionId ?? "") === String(transaction.id ?? "")) {
    children.push(paymentSuccessOverlay(() => closePaymentSuccessOverlay()));
  }
  root.replaceChildren(...children);
}

/** Kerangka halaman rata: header showroom, judul + nomor transaksi, isi. */
function flatPage(context, transaction, body) {
  const navigate = (path) => context?.router?.navigate(path);
  const code = !transaction ? "" : transaction.transaction_code ? `#${transaction.transaction_code}` : `Transaksi #${transaction.id ?? "-"}`;
  return BuyerFlatPage({
    id: "byrpay_page",
    ds: "buyer.payment.page",
    title: "Detail Transaksi",
    subtitle: code,
    actions: { navigate, openCatalog: () => navigate(getBuyerShowroomCatalogUrl() || "/public") },
    body,
  });
}

function buyerFooter(context) {
  return BuyerMobileFooterNav({
    activePath: context?.path ?? "/buyer/transactions",
    items: BUYER_MOBILE_FOOTER_ITEMS,
    onNavigate: (path) => context?.router?.navigate(path),
  });
}

/**
 * Booking Fee lewat Virtual Account/QRIS: kartu metode (tidak bisa diganti
 * setelah booking dibuat) dan kartu "Belum dibayar" milik
 * SubscriptionMidtransPanel, yang memeriksa pembayaran secara otomatis.
 */
function bookingPaymentSection(booking, transaction) {
  const view = bookingPaymentView(transaction);
  const isQris = subscriptionMidtransMethod(view).kind === "qris";
  const section = document.createElement("section");
  section.id = "byrpay_booking_payment";
  section.className = "grid gap-3 byrf-plain";
  section.append(PaymentMethodSwitch({
    idPrefix: "byrpay",
    method: "midtrans",
    paymentMode: "both",
    descriptions: { midtrans: "" },
    lockedReason: isQris
      ? "Metode tidak bisa diganti setelah booking dibuat. Bayar dengan kode QRIS di bawah sebelum batas waktunya."
      : "Metode tidak bisa diganti setelah booking dibuat. Bayar ke Virtual Account di bawah sebelum batas waktunya.",
  }));
  section.append(ensureBookingPanel(booking, transaction).element);
  return section;
}

function ensureBookingPanel(booking, transaction) {
  const id = String(transaction.id);
  if (booking.panel?.id === id) {
    booking.panel.instance.refresh();
    return booking.panel.instance;
  }

  releaseBookingPanel(booking);
  const instance = SubscriptionMidtransPanel({
    purpose: "booking",
    getShowroom: () => bookingPaymentView(currentStatusTransaction(id) ?? transaction),
    reload: async () => bookingPaymentView(await buyerTransactionService.syncPaymentStatus(id)),
    // Metode booking tidak bisa diganti; panel tidak pernah membuat pembayaran di sini.
    charge: async () => {
      throw new Error("Metode pembayaran booking tidak bisa diganti.");
    },
    onPaid: (view) => applyBookingPanelTransaction(view?.transaction),
    onPaymentSuccess: (view) => showPaymentSuccessOverlay(view?.transaction),
    totalLabel: () => "Total Booking Fee",
    vaMinutes: BOOKING_PAYMENT_MINUTES,
    qrisMinutes: BOOKING_PAYMENT_MINUTES,
    allowMethodChange: false,
  });
  booking.panel = { id, instance };
  return instance;
}

function releaseBookingPanel(booking) {
  booking?.panel?.instance?.dispose();
  if (booking) {
    booking.panel = null;
  }
}

/**
 * "Bayar Pelunasan" setelah Booking Fee: Virtual Account (Midtrans, tanpa
 * QRIS) atau transfer ke rekening showroom, sesuai Master Pembayaran.
 * Metode terkunci selama VA masih aktif atau bukti transfer diperiksa.
 */
function completionPaymentSection(root, context, flags, booking, transaction) {
  const mode = completionPaymentModeValue();
  const method = completionMethod(transaction, appStore.get("runtime.buyerPaymentStatus.completionMethod", ""), mode);
  const activeVa = hasActiveCompletionVa(transaction);
  const pendingProof = hasPendingCompletionTransfer(transaction);

  const section = document.createElement("section");
  section.id = "byrpay_completion_payment";
  section.className = "grid gap-3 byrf-plain";
  applyDesignHook(section, "buyer.payment.completion");

  // Sisa dan pilihan bayar di showroom sudah tertulis di langkah Pelunasan di atas.
  const title = document.createElement("h2");
  title.id = "byrpay_completion_title";
  title.className = "byrf-card__title px-1";
  title.textContent = "Bayar Pelunasan";
  section.append(title);

  section.append(PaymentMethodSwitch({
    idPrefix: "byrpay_completion",
    method,
    paymentMode: mode,
    labels: { midtrans: "Virtual Account (Instan)", manual: "Transfer ke Rekening Showroom" },
    descriptions: {
      midtrans: "Bayar ke Virtual Account bank pilihan Anda. Pelunasan tercatat otomatis.",
      manual: "Transfer ke rekening showroom, lalu unggah bukti transfernya untuk diperiksa showroom.",
    },
    lockedReason: activeVa
      ? "Metode tidak bisa diganti selama Virtual Account pelunasan masih aktif. Batalkan tagihannya dulu untuk beralih ke transfer."
      : pendingProof
      ? "Bukti transfer sedang diperiksa showroom."
      : "",
    onSwitch: (target) => appStore.patchState("runtime.buyerPaymentStatus.completionMethod", target, "buyer-payment-status:completion-method"),
  }));

  if (method === "midtrans") {
    section.append(ensureCompletionPanel(booking, transaction).element);
    return section;
  }

  releaseCompletionPanel(booking);
  section.append(applyDesignHook(ManualTransferPanel({
    transaction,
    idPrefix: "byrpay_completion_transfer",
    title: "Transfer Pelunasan ke Rekening Showroom",
    amount: completionAmount(transaction),
    state: completionTransfer(transaction),
    isSubmitting: flags.isSubmittingCompletionTransfer,
    error: appStore.get("runtime.buyerPaymentStatus.completionTransferError", ""),
    onSubmit: (file, proofNote) => submitCompletionTransferProof(context, flags, file, proofNote),
    existingForm: root.querySelector("#byrpay_completion_transfer_upload_form"),
    banks: manualTransferBankList(),
  }), "buyer.payment.completion-transfer"));
  return section;
}

function ensureCompletionPanel(booking, transaction) {
  const id = String(transaction.id);
  if (booking.completion?.id === id) {
    booking.completion.instance.refresh();
    return booking.completion.instance;
  }

  releaseCompletionPanel(booking);
  const instance = SubscriptionMidtransPanel({
    purpose: "completion",
    getShowroom: () => completionPaymentView(currentStatusTransaction(id) ?? transaction),
    reload: async () => completionPaymentView(await buyerTransactionService.syncPaymentStatus(id)),
    charge: async (bank) => completionPaymentView(await buyerTransactionService.completePayment(id, { payment_method: `${bank}_va` })),
    onPaid: (view) => applyBookingPanelTransaction(view?.transaction),
    onPaymentSuccess: (view) => showPaymentSuccessOverlay(view?.transaction, ":pelunasan"),
    totalLabel: () => "Total pelunasan",
    processLabel: "Buat Virtual Account",
    vaMinutes: COMPLETION_PAYMENT_MINUTES,
    showQris: false,
    onCancelPayment: () => cancelCompletionPayment(id),
  });
  booking.completion = { id, instance };
  return instance;
}

function releaseCompletionPanel(booking) {
  booking?.completion?.instance?.dispose();
  if (booking) {
    booking.completion = null;
  }
}

/** "Batalkan tagihan ini": popup dulu, lalu batalkan di server. true = batal. */
async function cancelCompletionPayment(id) {
  const confirmed = await buyerConfirmDialog({
    key: "buyer-cancel-completion-va",
    title: "Batalkan tagihan pelunasan?",
    message: "Virtual Account ini tidak bisa dibayar lagi. Anda bisa membuat tagihan baru dengan bank lain.",
    confirmLabel: "Ya, batalkan",
  });
  if (!confirmed) {
    return false;
  }

  const transaction = await buyerTransactionService.cancelCompletionPayment(id);
  applyBookingPanelTransaction(transaction);
  showToast("Tagihan pelunasan dibatalkan.", { type: "success" });
  return true;
}

function currentStatusTransaction(id) {
  const data = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  return String(data?.id ?? "") === String(id) ? data : null;
}

/** Data baru dari pemeriksaan panel: simpan, dan tampilkan "Pembayaran Berhasil" sekali. */
function applyBookingPanelTransaction(transaction) {
  if (!transaction?.id) {
    return;
  }
  const current = currentStatusTransaction(transaction.id);
  // Sebelum disimpan: render menandai transaksi lunas sebagai "sudah dilihat".
  if (current && !isPaymentPaid(current) && isPaymentPaid(transaction)) {
    showPaymentSuccessOverlay(transaction);
  }
  appStore.patchState("working.buyerPaymentStatus.transaction", {
    data: transaction,
    hydratedAt: Date.now(),
  }, "buyer-payment-status:booking-panel");
  syncBusinessTransaction(transaction, {
    primaryRole: "buyer",
    source: "buyer-payment-status:booking-panel",
  });
}

function disposeChildren(root) {
  root?.querySelectorAll?.("*").forEach((node) => node.dispose?.());
}

function loadingState() {
  const wrap = document.createElement("div");
  wrap.className = "byrf-stack";
  wrap.append(Skeleton({ lines: 8 }), Skeleton({ lines: 5 }));
  return wrap;
}

function emptyState(context) {
  const button = Button({ label: "Kembali ke transaksi", variant: "netral", onClick: () => context.router.navigate("/buyer/transactions") });
  return FlatEmpty({
    id: "byrpay_not_found",
    title: "Transaksi tidak ditemukan",
    text: "Pastikan transaksi dibuka dari daftar transaksi buyer yang sesuai.",
    action: button,
  });
}

function carSummary(transaction) {
  // Baris "Seller: {nama showroom}" dihapus atas permintaan.
  const name = [transaction?.car?.brand_name, transaction?.car?.model_name].filter(Boolean).join(" ") || `Mobil #${transaction?.car_id ?? "-"}`;
  return FlatCard({ title: "Mobil yang dibeli", children: [flatNote(name)] });
}

function manualPaymentStatusSummary(transaction) {
  const hasProof = Boolean(transaction?.manual_transfer?.proof_path);
  const section = document.createElement("section");
  section.id = "buyer_payment_detail_summary";
  section.className = "byrf-card";
  applyDesignHook(section, "buyer.payment.summary");

  const status = textNode("h2", "byrf-card__title", hasProof
    ? "Menunggu konfirmasi transfer oleh showroom"
    : transaction?.manual_transfer?.rejected_reason
      ? "Bukti transfer ditolak. Unggah ulang bukti yang benar."
      : "Menunggu transfer dan bukti pembayaran");
  const detail = textNode("p", "byrf-card__note", hasProof
    ? "Showroom akan memeriksa rekening sebelum pembayaran dinyatakan lunas."
    : "Transfer Booking Fee ke rekening showroom, lalu unggah bukti pada form di atas.");
  section.append(status, detail);

  const values = [
    ["Metode", "Transfer Manual"],
    ["Harga mobil", formatCurrency(transaction.car_price)],
    ["Booking Fee", formatCurrency(transaction.dp_amount)],
    ["Sisa pembayaran", transaction.remaining_amount ? formatCurrency(transaction.remaining_amount) : "-"],
  ];
  if (!hasProof && transaction.expires_at) {
    values.push(["Batas waktu transaksi", transaction.expires_at]);
  }
  section.append(FlatRows(values));
  return section;
}

// Judul dan keterangan panel perjalanan pembeli per status (alur pelunasan).
const BUYER_JOURNEY_COPY = {
  dp_paid: ["Booking Fee Diterima", "Mobil dipesan untuk Anda."],
  paid: ["Pembayaran Lunas", "Pelunasan sudah diterima showroom. Tinggal serah terima unit."],
  completed: ["Transaksi Selesai", "Unit sudah diserahkan. Terima kasih sudah membeli."],
};

/** Panel perjalanan pembeli: Booking Fee -> Pelunasan -> Serah terima. */
function paymentSuccessPanel(transaction) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  const [heading, note] = BUYER_JOURNEY_COPY[status] ?? ["Pembayaran Berhasil", "Pembayaran Anda sudah diterima."];
  const section = document.createElement("section");
  section.id = "byrpay_journey_section";
  section.className = "byrf-card";
  applyDesignHook(section, "buyer.payment.success");

  const copy = document.createElement("div");
  copy.className = "grid gap-1";
  const title = document.createElement("h2");
  title.className = "byrf-card__title text-[color-mix(in_srgb,var(--pb-success)_84%,black)]";
  title.textContent = heading;
  const body = document.createElement("p");
  body.className = "byrf-card__note";
  body.textContent = note;
  copy.append(title, body);

  section.append(copy, TransactionFlowSteps(transactionFlowSteps(transaction, { audience: "buyer" }), { idPrefix: "byrpay_journey" }));
  return section;
}

function fulfillmentProgressPanel({ transaction, isFinishing = false, onFinish = null } = {}) {
  const checklist = transaction?.fulfillment_checklist ?? [];
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  const isCompleted = status === "completed";
  const canFinish = ["dp_paid", "paid"].includes(status) && isFulfillmentChecklistComplete(transaction);
  const doneCount = checklist.filter((item) => Boolean(item.is_completed)).length;

  const section = document.createElement("section");
  section.className = `grid gap-4 ${tw.surface.raisedCard} p-5`;
  applyDesignHook(section, "buyer.payment.fulfillment");

  const header = document.createElement("div");
  header.className = "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between";
  const copy = document.createElement("div");
  copy.className = "grid gap-1";
  const eyebrow = document.createElement("p");
  eyebrow.className = tw.text.eyebrow;
  eyebrow.textContent = "Proses showroom";
  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Checklist penyelesaian";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = isCompleted
    ? "Semua proses sudah selesai dan transaksi sudah ditutup."
    : "Buyer bisa menyelesaikan transaksi setelah seluruh checklist showroom selesai.";
  copy.append(eyebrow, title, body);

  const progress = document.createElement("span");
  progress.className = "inline-flex w-fit items-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] px-3 py-1 text-[10px] font-black text-[var(--pb-brand-secondary)]";
  progress.textContent = `${doneCount}/${checklist.length} selesai`;
  header.append(copy, progress);
  section.append(header);

  const list = document.createElement("div");
  list.className = "grid gap-3";
  if (checklist.length) {
    checklist.forEach((item) => list.append(readOnlyChecklistItem(item)));
  } else {
    list.append(textNode("p", "text-xs leading-6 text-gray-600", "Checklist belum tersedia dari seller."));
  }
  section.append(list);

  const action = Button({
    label: isCompleted ? "Transaksi Selesai" : isFinishing ? "Menyelesaikan..." : "Selesaikan",
    variant: canFinish && !isFinishing ? "primary" : "secondary",
    disabled: isCompleted || !canFinish || isFinishing,
    onClick: onFinish,
    designHook: canFinish && !isFinishing ? "shared.button.primary" : "shared.button.secondary",
  });
  action.id = "buyer_finish_transaction_button";
  action.classList.add("w-full", "sm:w-fit", "sm:justify-self-end");
  section.append(action);

  return section;
}

function readOnlyChecklistItem(item) {
  const row = document.createElement("section");
  row.className = "grid gap-2 rounded-[1rem] border border-[var(--pb-card-border)] bg-gray-50/70 p-3";

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-start gap-3";
  const mark = document.createElement("span");
  mark.className = [
    "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black",
    item.is_completed ? "bg-[color-mix(in_srgb,var(--pb-success)_14%,white)] text-[color-mix(in_srgb,var(--pb-success)_84%,black)]" : "bg-gray-200 text-gray-500",
  ].join(" ");
  mark.textContent = item.is_completed ? "OK" : "-";

  const label = document.createElement("p");
  label.className = "break-words text-xs font-black text-gray-950";
  label.textContent = item.label ?? item.key;
  top.append(mark, label);
  row.append(top);

  if (item.notes) {
    row.append(textNode("p", "break-words pl-8 text-xs leading-6 text-gray-600", item.notes));
  }

  return row;
}

function handoverInstructionPanel() {
  const section = document.createElement("section");
  section.className = `grid gap-3 ${tw.surface.raisedCard} p-5`;
  applyDesignHook(section, "buyer.payment.handover");

  const eyebrow = document.createElement("p");
  eyebrow.className = tw.text.eyebrow;
  eyebrow.textContent = "Serah terima";
  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Instruksi serah terima";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = "Showroom akan menghubungi buyer untuk jadwal serah terima, kesiapan dokumen, dan konfirmasi unit.";

  section.append(eyebrow, title, body);
  return section;
}

function pendingPaymentGuidePanel({ transaction, isRefreshing = false, onRefresh = null } = {}) {
  const isManualTransfer = transaction?.payment_method === "manual_transfer";
  const hasProof = Boolean(transaction?.manual_transfer?.proof_path);
  const section = document.createElement("section");
  section.className = `grid gap-4 ${tw.surface.accentPanel} p-5`;
  applyDesignHook(section, "buyer.payment.pendingGuide");

  const copy = document.createElement("div");
  copy.className = "grid gap-2";
  const title = document.createElement("h2");
  title.className = "byrf-card__title";
  title.textContent = isManualTransfer
    ? hasProof ? "Bukti transfer sedang diperiksa" : "Transfer ke rekening showroom"
    : "Lanjutkan dari instruksi pembayaran di bawah";
  const body = document.createElement("p");
  body.className = "byrf-card__note";
  body.textContent = isManualTransfer
    ? hasProof
      ? "Bukti transfer sudah terkirim. Showroom akan memeriksa mutasi rekening dan mengonfirmasi pembayaran."
      : "Gunakan rekening showroom dan nominal Booking Fee yang tertera, lalu unggah bukti transfer pada form di atas."
    : "Status transaksi belum berubah karena pembayaran belum terkonfirmasi. Setelah membayar, halaman ini akan mengecek otomatis dan menampilkan notifikasi saat status berubah.";
  copy.append(title, body);

  const steps = document.createElement("div");
  steps.className = "grid gap-2";
  const guideSteps = isManualTransfer
    ? [
        ["1", "Transfer Booking Fee", "Transfer sesuai nominal ke rekening showroom yang tertera di atas."],
        ["2", "Unggah bukti transfer", hasProof ? "Bukti transfer sudah diterima dan menunggu pemeriksaan." : paymentDueCopy(transaction)],
        ["3", "Konfirmasi showroom", "Showroom memeriksa transfer sebelum status pembayaran berubah."],
      ]
    : [
        ["1", "Ikuti instruksi", "Gunakan Virtual Account atau QRIS yang tampil di halaman ini."],
        ["2", "Selesaikan pembayaran", paymentDueCopy(transaction)],
        ["3", "Tunggu konfirmasi", "Halaman akan refresh otomatis; gunakan refresh manual hanya jika perlu."],
      ];
  guideSteps.forEach(([number, label, description]) => {
    const item = document.createElement("section");
    item.className = "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-lg bg-[#f5f6f7] px-3 py-2.5";
    const mark = document.createElement("span");
    mark.className = "row-span-2 grid h-6 w-6 place-items-center rounded-full bg-[var(--pb-brand-primary)] text-[11px] font-bold text-white";
    mark.textContent = number;
    const itemTitle = document.createElement("h3");
    itemTitle.className = "text-xs font-bold text-gray-950";
    itemTitle.textContent = label;
    const itemBody = document.createElement("p");
    itemBody.className = "text-[11.5px] leading-5 text-gray-600";
    itemBody.textContent = description;
    item.append(mark, itemTitle, itemBody);
    steps.append(item);
  });

  section.append(copy, steps);

  const refresh = Button({
    label: isRefreshing ? "Memuat status..." : "Cek status",
    variant: "secondary",
    disabled: isRefreshing,
    onClick: onRefresh,
    designHook: "shared.button.secondary",
  });
  refresh.id = "byrpay_refresh_status_button";
  refresh.classList.add("w-full", "sm:w-fit");
  section.append(refresh);

  return section;
}

function cancelTransactionPanel({ transaction, isCancelling = false, onCancel = null } = {}) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  const isDpPaid = status === "dp_paid";
  const section = document.createElement("section");
  section.className = "byrf-card";

  const title = document.createElement("h2");
  title.className = "byrf-card__title";
  title.textContent = "Batalkan transaksi";
  // Sebelum DP dibayar tidak ada keterangan (teks "Buyer bisa membatalkan
  // selama pembayaran belum lunas." dihapus atas permintaan).
  const body = isDpPaid ? document.createElement("p") : null;
  if (body) {
    body.className = "byrf-card__note";
    body.textContent = "Buyer bisa membatalkan sebelum pelunasan. Refund DP akan dipotong 10%, dan nomor rekening wajib diisi.";
  }

  const action = Button({
    label: isCancelling ? "Membatalkan..." : "Batalkan Transaksi",
    variant: "secondary",
    disabled: isCancelling,
    onClick: onCancel,
    designHook: "shared.button.secondary",
  });
  action.classList.add("w-full", "sm:w-fit");

  section.append(...[title, body, action].filter(Boolean));
  return section;
}

async function refreshStatus(context, flags, {
  silent = false,
  showToastOnSuccess = true,
  source = "buyer-payment-status:refresh",
} = {}) {
  if (flags.isRefreshing || flags.isAutoChecking) {
    return null;
  }

  const current = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  const wasPaid = isPaymentPaid(current);

  if (silent) {
    flags.isAutoChecking = true;
  } else {
    flags.isRefreshing = true;
  }
  setActionState(flags);

  try {
    // Menunggu pelunasan tanpa VA aktif (mis. bukti transfer diperiksa
    // showroom): cukup baca ulang, tidak perlu bertanya ke Midtrans.
    const readOnly = current?.payment_method === "manual_transfer"
      || (canPayCompletionInApp(current) && !hasActiveCompletionVa(current));
    const transaction = readOnly
      ? await buyerTransactionService.detail(context.params.id, { fresh: true })
      : await buyerTransactionService.syncPaymentStatus(context.params.id);

    if (!transaction) {
      return null;
    }

    if (!wasPaid && isPaymentPaid(transaction)) {
      showPaymentSuccessOverlay(transaction);
    }

    appStore.patchState("working.buyerPaymentStatus.transaction", {
      data: transaction,
      hydratedAt: Date.now(),
    }, source);
    syncBusinessTransaction(transaction, {
      primaryRole: "buyer",
      source,
    });

    if (!silent && showToastOnSuccess) {
      const feedback = statusFeedback(transaction);
      showToast(feedback.message, { type: feedback.type });
      scrollPaymentSummaryIntoView();
    }

    return transaction;
  } catch (error) {
    if (!silent) {
      showToast(error.message || "Gagal refresh status.", { type: "error" });
    }

    return null;
  } finally {
    if (silent) {
      flags.isAutoChecking = false;
    } else {
      flags.isRefreshing = false;
    }
    setActionState(flags);
  }
}

function syncInitialPaymentStatus(context, flags) {
  if (flags.hasStartedInitialSync) {
    return;
  }

  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (!isPendingPayment(transaction)) {
    return;
  }

  if (transaction.payment_method === "manual_transfer" && !transaction.manual_transfer?.proof_path) {
    return;
  }

  flags.hasStartedInitialSync = true;
  void refreshStatus(context, flags, {
    silent: true,
    showToastOnSuccess: false,
    source: "buyer-payment-status:initial-sync",
  });
}

function syncAutoStatusPolling(context, flags, poller) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;

  if (!shouldAutoPollTransaction(transaction) || document.visibilityState === "hidden") {
    stopAutoStatusPolling(poller);
    return;
  }

  const transactionId = String(transaction.id);
  if (poller.timer && poller.transactionId === transactionId) {
    return;
  }

  stopAutoStatusPolling(poller);
  poller.transactionId = transactionId;
  poller.timer = window.setInterval(() => {
    runAutoStatusCheck(context, flags, poller);
  }, AUTO_STATUS_POLL_INTERVAL_MS);
}

async function runAutoStatusCheck(context, flags, poller) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (poller.inFlight || !shouldAutoPollTransaction(transaction) || document.visibilityState === "hidden") {
    syncAutoStatusPolling(context, flags, poller);
    return;
  }

  poller.inFlight = true;
  try {
    await refreshStatus(context, flags, {
      silent: true,
      showToastOnSuccess: false,
      source: "buyer-payment-status:auto-refresh",
    });
  } finally {
    poller.inFlight = false;
    syncAutoStatusPolling(context, flags, poller);
  }
}

function stopAutoStatusPolling(poller) {
  if (poller.timer) {
    window.clearInterval(poller.timer);
  }

  poller.timer = null;
  poller.transactionId = null;
}

function bindVisibilityResume(context, flags, poller) {
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      stopAutoStatusPolling(poller);
      return;
    }

    syncAutoStatusPolling(context, flags, poller);
    runAutoStatusCheck(context, flags, poller);
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => document.removeEventListener("visibilitychange", onVisibilityChange);
}

function shouldAutoPollTransaction(transaction) {
  // Bukti transfer pelunasan menunggu showroom: halaman ikut berubah begitu
  // showroom mengonfirmasi atau menolaknya.
  if (transaction?.id && canPayCompletionInApp(transaction) && hasPendingCompletionTransfer(transaction)) {
    return true;
  }
  // Showroom can record a pending manual transfer offline, even before the
  // buyer uploads proof. Keep checking the transaction detail so that the
  // buyer page reflects that status change without requiring a reload.
  if (!transaction?.id || !isPendingPayment(transaction)) {
    return false;
  }
  // Virtual Account/QRIS yang masih bisa dibayar diperiksa oleh panel booking.
  return !(isBookingPanelMethod(transaction) && subscriptionVaState(bookingPaymentView(transaction)) === "waiting");
}

async function downloadPaymentQr(context, flags, transaction) {
  if (flags.isDownloadingQr || !transaction?.id) {
    return;
  }

  flags.isDownloadingQr = true;
  setActionState(flags);

  try {
    const result = await buyerTransactionService.downloadPaymentQr(context.params.id);
    downloadBlobFile(result.blob, paymentQrFilename(transaction));
    showToast("QR pembayaran berhasil diunduh.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal mengunduh QR pembayaran.", { type: "error" });
  } finally {
    flags.isDownloadingQr = false;
    setActionState(flags);
  }
}

async function finishTransaction(context, flags) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (!transaction?.id || flags.isFinishing) {
    return;
  }

  if (!isFulfillmentChecklistComplete(transaction)) {
    showToast("Checklist showroom belum lengkap.", { type: "error" });
    return;
  }

  flags.isFinishing = true;
  setActionState(flags);

  try {
    const updated = await buyerTransactionService.updateStatus(context.params.id, {
      transaction_status: "completed",
    });
    const nextTransaction = updated ?? { ...transaction, transaction_status: "completed" };
    appStore.patchState("working.buyerPaymentStatus.transaction", {
      data: nextTransaction,
      hydratedAt: Date.now(),
    }, "buyer-payment-status:finish");
    syncBusinessTransaction(nextTransaction, {
      primaryRole: "buyer",
      source: "buyer-payment-status:finish",
    });
    showToast("Transaksi selesai.", { type: "success" });
    scrollPaymentSummaryIntoView();
  } catch (error) {
    showToast(error.message || "Gagal menyelesaikan transaksi.", { type: "error" });
  } finally {
    flags.isFinishing = false;
    setActionState(flags);
  }
}

async function submitManualTransferProof(context, flags, file, note) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (!transaction?.id || String(transaction.id) !== String(context.params.id)
    || transaction.payment_method !== "manual_transfer" || !isPendingPayment(transaction)
    || !file || flags.isSubmittingManualTransfer) {
    return;
  }

  flags.isSubmittingManualTransfer = true;
  appStore.patchState("runtime.buyerPaymentStatus.manualTransferError", "", "buyer-payment-status:manual-transfer-error-clear");
  setActionState(flags);

  try {
    const updated = await buyerTransactionService.submitManualTransferProof(context.params.id, file, note);
    if (!updated?.manual_transfer?.proof_path) {
      throw new Error("Bukti transfer belum terkonfirmasi tersimpan. Muat ulang status transaksi.");
    }
    appStore.patchState("working.buyerPaymentStatus.transaction", {
      data: updated,
      hydratedAt: Date.now(),
    }, "buyer-payment-status:manual-transfer-submitted");
    syncBusinessTransaction(updated, {
      primaryRole: "buyer",
      source: "buyer-payment-status:manual-transfer-submitted",
    });
    showToast("Bukti transfer berhasil diunggah. Menunggu konfirmasi showroom.", { type: "success" });
  } catch (error) {
    appStore.patchState("runtime.buyerPaymentStatus.manualTransferError", error.message || "Gagal mengunggah bukti transfer.", "buyer-payment-status:manual-transfer-error");
    showToast(error.message || "Gagal mengunggah bukti transfer.", { type: "error" });
  } finally {
    flags.isSubmittingManualTransfer = false;
    setActionState(flags);
  }
}

async function submitCompletionTransferProof(context, flags, file, note) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (!transaction?.id || String(transaction.id) !== String(context.params.id)
    || !canPayCompletionInApp(transaction) || !file || flags.isSubmittingCompletionTransfer) {
    return;
  }

  flags.isSubmittingCompletionTransfer = true;
  appStore.patchState("runtime.buyerPaymentStatus.completionTransferError", "", "buyer-payment-status:completion-transfer-error-clear");
  setActionState(flags);

  try {
    const updated = await buyerTransactionService.submitCompletionTransferProof(context.params.id, file, note);
    if (!updated?.completion_payment?.transfer?.proof_path) {
      throw new Error("Bukti transfer belum terkonfirmasi tersimpan. Muat ulang status transaksi.");
    }
    appStore.patchState("working.buyerPaymentStatus.transaction", {
      data: updated,
      hydratedAt: Date.now(),
    }, "buyer-payment-status:completion-transfer-submitted");
    syncBusinessTransaction(updated, {
      primaryRole: "buyer",
      source: "buyer-payment-status:completion-transfer-submitted",
    });
    showToast("Bukti transfer pelunasan terkirim. Menunggu konfirmasi showroom.", { type: "success" });
  } catch (error) {
    appStore.patchState("runtime.buyerPaymentStatus.completionTransferError", error.message || "Gagal mengunggah bukti transfer.", "buyer-payment-status:completion-transfer-error");
    showToast(error.message || "Gagal mengunggah bukti transfer.", { type: "error" });
  } finally {
    flags.isSubmittingCompletionTransfer = false;
    setActionState(flags);
  }
}

async function cancelTransaction(context, flags) {
  const transaction = appStore.get("working.buyerPaymentStatus.transaction", null)?.data ?? null;
  if (!transaction?.id || flags.isCancelling || !canBuyerCancel(transaction)) {
    return;
  }

  const payload = await buyerCancelDialog(transaction);
  if (payload === null) {
    return;
  }

  flags.isCancelling = true;
  setActionState(flags);

  try {
    const updated = await buyerTransactionService.cancel(context.params.id, payload);
    const nextTransaction = updated ?? { ...transaction, transaction_status: "cancelled" };
    appStore.patchState("working.buyerPaymentStatus.transaction", {
      data: nextTransaction,
      hydratedAt: Date.now(),
    }, "buyer-payment-status:cancel");
    syncBusinessTransaction(nextTransaction, {
      primaryRole: "buyer",
      source: "buyer-payment-status:cancel",
    });
    showToast("Transaksi berhasil dibatalkan.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal membatalkan transaksi.", { type: "error" });
  } finally {
    flags.isCancelling = false;
    setActionState(flags);
  }
}

function isFulfillmentChecklistComplete(transaction) {
  const checklist = transaction?.fulfillment_checklist ?? [];
  return checklist.length > 0 && checklist
    .filter((item) => item.is_required !== false)
    .every((item) => Boolean(item.is_completed));
}

function isPendingPayment(transaction) {
  return String(transaction?.transaction_status ?? "").toLowerCase() === "pending_payment";
}

function canBuyerCancel(transaction) {
  return ["pending_payment", "dp_paid"].includes(String(transaction?.transaction_status ?? "").toLowerCase());
}

function paymentDueCopy(transaction) {
  if (transaction?.payment_method === "manual_transfer") {
    return transaction.expires_at
      ? `Unggah bukti transfer sebelum batas waktu transaksi: ${transaction.expires_at}.`
      : "Unggah bukti transfer agar showroom dapat memeriksa pembayaran.";
  }
  return transaction?.expires_at
    ? `Selesaikan sebelum batas waktu: ${transaction.expires_at}.`
    : "Selesaikan pembayaran sebelum sesi provider berakhir.";
}

function statusFeedback(transaction) {
  if (isPaymentPaid(transaction)) {
    return {
      message: "Pembayaran sudah terkonfirmasi. Detail transaksi diperbarui.",
      type: "success",
    };
  }

  if (isPendingPayment(transaction)) {
    if (transaction.payment_method === "manual_transfer") {
      return {
        message: transaction.manual_transfer?.proof_path
          ? "Bukti transfer sudah diterima dan menunggu konfirmasi showroom."
          : "Pembayaran manual masih menunggu bukti transfer. Gunakan rekening showroom di halaman ini.",
        type: "info",
      };
    }
    return {
      message: "Pembayaran masih menunggu konfirmasi. Ikuti instruksi pembayaran aktif di halaman ini.",
      type: "info",
    };
  }

  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  if (status === "expired" || status === "cancelled") {
    return {
      message: "Transaksi sudah tidak aktif untuk pembayaran.",
      type: "error",
    };
  }

  return {
    message: "Status transaksi diperbarui.",
    type: "success",
  };
}

function setActionState(flags) {
  appStore.patchState("runtime.buyerPaymentStatus.loading", { ...flags }, "buyer-payment-status:loading");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}

function scrollPaymentSummaryIntoView() {
  window.setTimeout(() => {
    document.querySelector("#buyer_payment_detail_summary")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 80);
}

function paymentSuccessOverlay(onClose = null) {
  const overlay = document.createElement("section");
  overlay.className = "pb-frame-fixed fixed inset-0 z-[120] grid place-items-center bg-[color-mix(in_srgb,var(--pb-success)_84%,black)] px-4 backdrop-blur-sm";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");

  const card = document.createElement("div");
  card.className = "grid w-full max-w-md place-items-center gap-5 rounded-[2rem] border border-white/40 bg-white px-6 py-8 text-center shadow-2xl";

  const mark = document.createElement("div");
  mark.className = "grid h-28 w-28 place-items-center rounded-full bg-[var(--pb-success)] shadow-[0_0_60px_rgba(34,197,94,0.55)] animate-[paymentSuccessPop_700ms_cubic-bezier(.2,1.4,.3,1)_both]";
  const tick = document.createElement("span");
  tick.className = "block h-12 w-6 rotate-45 border-b-[10px] border-r-[10px] border-white";
  tick.setAttribute("aria-hidden", "true");
  mark.append(tick);

  const copy = document.createElement("div");
  copy.className = "grid gap-2";
  const title = document.createElement("h2");
  title.className = "text-2xl font-black tracking-tight text-[color-mix(in_srgb,var(--pb-success)_84%,black)]";
  title.textContent = "Pembayaran Berhasil";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-[color-mix(in_srgb,var(--pb-success)_84%,black)]";
  body.textContent = "Transaksi Anda sudah dibayar.";
  copy.append(title, body);

  const close = Button({
    label: "Lanjut",
    variant: "primary",
    onClick: onClose,
  });
  close.classList.add("w-full");

  card.append(mark, copy, close, paymentSuccessStyle());
  overlay.append(card);
  return overlay;
}

function paymentSuccessStyle() {
  const style = document.createElement("style");
  style.textContent = "@keyframes paymentSuccessPop{0%{opacity:0;transform:scale(.55) rotate(-18deg)}65%{opacity:1;transform:scale(1.08) rotate(3deg)}100%{opacity:1;transform:scale(1) rotate(0)}}";
  return style;
}

/** `seenSuffix` memisahkan tanda "sudah dilihat" pelunasan dari Booking Fee. */
function showPaymentSuccessOverlay(transaction, seenSuffix = "") {
  const transactionId = transaction?.id;
  if (!transactionId || hasPaymentSuccessBeenSeen(`${transactionId}${seenSuffix}`)) {
    return;
  }

  markPaymentSuccessSeen(`${transactionId}${seenSuffix}`);
  appStore.patchState("runtime.buyerPaymentStatus.successOverlay", {
    open: true,
    transactionId,
  }, "buyer-payment-status:success-overlay-open");
  window.setTimeout(() => closePaymentSuccessOverlay(), 2800);
}

function closePaymentSuccessOverlay() {
  appStore.patchState("runtime.buyerPaymentStatus.successOverlay", {
    open: false,
    transactionId: null,
  }, "buyer-payment-status:success-overlay-close");
}

function markInitialPaidSeen(transaction) {
  if (isPaymentPaid(transaction) && transaction?.id && !hasPaymentSuccessBeenSeen(transaction.id)) {
    markPaymentSuccessSeen(transaction.id);
  }
}

function hasPaymentSuccessBeenSeen(transactionId) {
  try {
    return window.sessionStorage?.getItem(paymentSuccessSeenKey(transactionId)) === "1";
  } catch {
    return false;
  }
}

function markPaymentSuccessSeen(transactionId) {
  try {
    window.sessionStorage?.setItem(paymentSuccessSeenKey(transactionId), "1");
  } catch {
    // no-op
  }
}

function paymentSuccessSeenKey(transactionId) {
  return `${PAYMENT_SUCCESS_SEEN_PREFIX}${transactionId}`;
}

function maybeAutoOpenGopay(transaction) {
  const details = resolvePaymentArtifacts(transaction);
  if (!shouldAutoOpenGopay(details)) {
    return;
  }

  markGopayAutoOpened(details.autoOpenKey);
  window.setTimeout(() => {
    window.location.assign(details.deeplinkUrl);
  }, 200);
}

function openGopayDeeplink(transaction) {
  const details = resolvePaymentArtifacts(transaction);
  if (!details.deeplinkUrl) {
    showToast("Link GoPay belum tersedia.", { type: "error" });
    return;
  }

  window.location.assign(details.deeplinkUrl);
}

function paymentQrFilename(transaction) {
  const code = String(transaction?.transaction_code ?? transaction?.id ?? "payment")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `qris-payment-${code || "transaction"}.png`;
}
