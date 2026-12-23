import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { buyerState } from "../state/buyerState.js";
import { buyerTransactionService } from "../services/buyerTransactionService.js";
import { buyerTransactionDetailPreloadService } from "../services/buyerTransactionDetailPreloadService.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../components/buyerMobileFooterNav.js";
import { buyerCancelDialog } from "../components/buyerCancelDialog.js";
import { MobileHomeHistoryCard } from "../components/buyerMobileHome.js";
import { BuyerFlatPage, FlatChips, FlatEmpty, FlatSearch, flatTone } from "../components/buyerFlatPage.js";
import { getTransactionStatusMeta } from "../../../utils/transactionStatus.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";

const STATUS_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "waiting", label: "Menunggu Pembayaran" },
  { id: "process", label: "Diproses" },
  { id: "done", label: "Selesai" },
];

export function BuyerTransactionsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const uiState = {
    search: "",
    status: "all",
  };

  const actions = {
    navigate(path) {
      currentContext?.router?.navigate(path);
    },
    openCatalog() {
      const showroomUrl = getBuyerShowroomCatalogUrl();
      if (showroomUrl) {
        currentContext?.router?.navigate(showroomUrl);
      }
    },
    openTransaction(transaction) {
      if (transaction?.id) {
        currentContext?.router?.navigate(`/buyer/transactions/${transaction.id}`);
        return;
      }
      currentContext?.router?.navigate("/buyer/transactions");
    },
    async cancelTransaction(transaction) {
      await cancelBuyerTransaction(transaction);
    },
    setSearch(value) {
      uiState.search = value;
      render(root, currentContext, actions, uiState);
      focusSearchInput();
    },
    setStatus(value) {
      uiState.status = value;
      render(root, currentContext, actions, uiState);
    },
  };

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      render(root, context, actions, uiState);
      return root;
    },
    hydrate(context) {
      currentContext = context;
      render(root, context, actions, uiState);
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe((state, action) => {
        if (String(action ?? "").startsWith("ui:")) {
          return;
        }
        render(root, currentContext, actions, uiState);
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

/**
 * Transaksi Saya, gaya rata seperti Riwayat: judul, kolom cari, pil status
 * (dengan jumlah), lalu kartu transaksi. Kartu dibuka untuk detail; tombol
 * bayar/batal tampil di bawah kartu bila berlaku.
 */
function render(root, context, actions, uiState) {
  if (!root) {
    return;
  }

  const snapshotTransactions = buyerState.snapshot("transactions", { transactions: [] });
  const workingTransactions = buyerState.working("buyerTransactions", "transactions", snapshotTransactions);
  const transactions = normalizeTransactions(workingTransactions ?? snapshotTransactions);
  const filteredTransactions = filterTransactions(transactions, uiState);
  const activePath = context?.path ?? appStore.get("app.currentRoute.path", "/buyer/transactions");
  const summary = summarizeTransactions(transactions);
  const loadFailed = Boolean(workingTransactions?.loadFailed);

  const back = Button({ label: "Kembali ke Riwayat", variant: "netral", onClick: () => actions.navigate("/buyer/portfolio"), designHook: "shared.button.secondary" });
  back.id = "byrtx_header_portfolio_button";
  back.prepend(createIcon("arrowLeft", { className: "block h-4 w-4 leading-none" }));
  const cta = Button({ label: "Cari Mobil", onClick: actions.openCatalog, designHook: "shared.button.primary" });
  cta.id = "byrtx_header_catalog_button";
  cta.prepend(createIcon("car", { className: "block h-4 w-4 leading-none" }));

  const body = loadFailed
    ? [PageLoadFailed("Transaksi gagal dimuat")]
    : [
      FlatSearch({
        id: "byrtx_search_input",
        value: uiState.search,
        placeholder: "Cari transaksi, mobil, atau showroom...",
        onInput: actions.setSearch,
      }),
      FlatChips({
        id: "byrtx_status",
        label: "Filter status transaksi",
        items: STATUS_FILTERS.map((filter) => ({ ...filter, count: summary[filter.id] ?? 0 })),
        active: uiState.status,
        onChange: actions.setStatus,
      }),
      transactionList({ transactions: filteredTransactions, hasAny: transactions.length > 0, actions }),
    ];

  const page = BuyerFlatPage({
    id: "byrtx_page",
    ds: "buyer.transactions.page",
    title: "Transaksi Saya",
    subtitle: "Pantau proses pembelian dan pembayaran mobil Anda.",
    titleActions: [back, cta],
    actions: { navigate: actions.navigate, openCatalog: actions.openCatalog },
    body,
  });

  disposeChildren(root);
  root.replaceChildren(
    page,
    BuyerMobileFooterNav({
      activePath,
      items: BUYER_MOBILE_FOOTER_ITEMS,
      onNavigate: (path) => actions.navigate(path),
    }),
  );
  buyerTransactionDetailPreloadService.enqueueTransactions(transactions, { root });
}

function disposeChildren(root) {
  root?.querySelectorAll?.("*").forEach((node) => node.dispose?.());
}

function transactionList({ transactions, hasAny, actions }) {
  if (!transactions.length) {
    const action = hasAny ? null : Button({ label: "Cari Mobil", onClick: actions.openCatalog, designHook: "shared.button.primary" });
    if (action) {
      action.id = "byrtx_empty_catalog_button";
      action.prepend(createIcon("car", { className: "block h-4 w-4 leading-none" }));
    }
    return FlatEmpty({
      id: "byrtx_empty",
      title: hasAny ? "Tidak ada transaksi yang cocok" : "Belum ada transaksi",
      text: hasAny ? "Ubah kata kunci atau pilih status lain." : "Transaksi pembelian mobil Anda akan muncul di sini.",
      action,
    });
  }

  const list = document.createElement("section");
  list.id = "byrtx_transaction_list";
  list.className = "byrm-history-list";
  list.dataset.ds = "buyer.transactions.list";
  transactions.forEach((transaction) => list.append(transactionCard({ transaction, actions })));
  return list;
}

function transactionCard({ transaction, actions }) {
  const meta = getTransactionStatusMeta(transaction.transaction_status);
  const card = MobileHomeHistoryCard({
    transaction,
    status: { label: meta.shortLabel || meta.label, tone: flatTone(meta.variant) },
    onOpen: actions.openTransaction,
  });
  card.id = `byrtx_transaction_${transaction.id ?? "unknown"}_card`;

  const buttons = transactionActions(transaction, actions);
  if (!buttons.length) {
    return card;
  }
  const wrap = document.createElement("article");
  wrap.className = "byrtx-item";
  const row = document.createElement("section");
  row.className = "byrtx-item__actions";
  row.append(...buttons);
  wrap.append(card, row);
  ensureItemStyles();
  return wrap;
}

function transactionActions(transaction, actions) {
  const buttons = [];
  const bucket = statusBucket(transaction.transaction_status);

  if (bucket === "waiting" || isPaymentExpired(transaction)) {
    const expired = isPaymentExpired(transaction);
    const pay = Button({
      label: expired ? "Pembayaran Kadaluarsa" : "Lanjutkan Pembayaran",
      variant: expired ? "secondary" : "primary",
      disabled: expired,
      onClick: expired ? null : () => actions.openTransaction(transaction),
      designHook: expired ? "shared.button.secondary" : "shared.button.primary",
    });
    pay.id = `byrtx_transaction_${transaction.id ?? "unknown"}_pay_button`;
    pay.prepend(createIcon(expired ? "clock" : "creditCard", { className: "block h-4 w-4 leading-none" }));
    if (expired) {
      pay.setAttribute("aria-disabled", "true");
      pay.title = "Pembayaran sudah kadaluarsa";
      pay.classList.add("cursor-not-allowed", "opacity-65");
    }
    buttons.push(pay);
  }

  if (canBuyerCancel(transaction)) {
    const cancel = Button({
      label: "Batalkan",
      variant: "secondary",
      onClick: () => actions.cancelTransaction(transaction),
      designHook: "shared.button.secondary",
    });
    cancel.id = `byrtx_transaction_${transaction.id ?? "unknown"}_cancel_button`;
    cancel.prepend(createIcon("circleXmark", { className: "block h-4 w-4 leading-none" }));
    buttons.push(cancel);
  }

  return buttons;
}

const ITEM_STYLE_ID = "pb-buyer-transactions-item-style";

// Kartu Riwayat + baris tombol di bawahnya, tampil sebagai satu kartu putih.
function ensureItemStyles() {
  if (document.getElementById(ITEM_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = ITEM_STYLE_ID;
  style.textContent = `
    .byrtx-item { display: grid; overflow: hidden; border-radius: 9px; background: #ffffff; }
    .byrtx-item .byrm-history { border-radius: 0; }
    .byrtx-item__actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      padding: 10px 12px 12px;
      border-top: 1px solid #f0f0f0;
    }
  `;
  document.head.append(style);
}

async function cancelBuyerTransaction(transaction) {
  if (!transaction?.id || !canBuyerCancel(transaction)) {
    return;
  }

  const payload = await buyerCancelDialog(transaction);
  if (payload === null) {
    return;
  }

  try {
    const updated = await buyerTransactionService.cancel(transaction.id, payload);
    if (updated) {
      syncBusinessTransaction(updated, {
        primaryRole: "buyer",
        source: "buyer-transactions:cancel",
      });
    }
    showToast("Transaksi berhasil dibatalkan.", { type: "success" });
  } catch (error) {
    showToast(error.message || "Gagal membatalkan transaksi.", { type: "error" });
  }
}

function canBuyerCancel(transaction) {
  return ["pending_payment", "dp_paid"].includes(String(transaction?.transaction_status ?? "").toLowerCase());
}

function isPaymentExpired(transaction) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  if (["dp_paid", "paid", "completed", "cancelled", "returned"].includes(status)) {
    return false;
  }
  return status === "expired" || isExpiredDate(transaction?.expires_at);
}

function isExpiredDate(value) {
  if (!value) {
    return false;
  }
  const time = Date.parse(value);
  return Number.isFinite(time) && time < Date.now();
}

function filterTransactions(transactions, uiState) {
  const search = String(uiState.search ?? "").trim().toLowerCase();
  return transactions.filter((transaction) => {
    if (uiState.status !== "all" && statusBucket(transaction.transaction_status) !== uiState.status) {
      return false;
    }
    if (!search) {
      return true;
    }
    const haystack = [
      transaction.transaction_code,
      transactionCarLabel(transaction),
      sellerLabel(transaction),
      transaction.transaction_status,
      transaction.payment_type,
    ].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(search);
  });
}

function summarizeTransactions(transactions) {
  const summary = { all: transactions.length, waiting: 0, process: 0, done: 0 };
  transactions.forEach((transaction) => {
    const bucket = statusBucket(transaction.transaction_status);
    if (bucket in summary) {
      summary[bucket] += 1;
    }
  });
  return summary;
}

function statusBucket(status) {
  return getTransactionStatusMeta(status).bucket;
}

function normalizeTransactions(payload) {
  if (Array.isArray(payload)) {
    return payload.filter(Boolean);
  }
  if (Array.isArray(payload?.transactions)) {
    return payload.transactions.filter(Boolean);
  }
  if (Array.isArray(payload?.data?.transactions)) {
    return payload.data.transactions.filter(Boolean);
  }
  return [];
}

function transactionCarLabel(transaction) {
  return [transaction.car?.brand_name, transaction.car?.model_name, transaction.car?.sub_model_name].filter(Boolean).join(" ") || `Mobil #${transaction.car_id ?? "-"}`;
}

function sellerLabel(transaction) {
  return transaction.seller?.name || transaction.showroom?.name || transaction.car?.seller?.name || transaction.car?.showroom?.name || "";
}

function focusSearchInput() {
  requestAnimationFrame(() => {
    const input = document.querySelector("#byrtx_search_input");
    if (input instanceof HTMLInputElement) {
      input.focus();
      const end = input.value.length;
      input.setSelectionRange(end, end);
    }
  });
}

