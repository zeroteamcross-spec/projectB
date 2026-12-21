import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import {
  AffiliateLedgerHero,
  AffiliateLedgerHistory,
  AffiliateLedgerSkeleton,
  AffiliateLedgerStatusPanel,
} from "../components/affiliateLedgerView.js";
import { affiliateLedgerService } from "../services/affiliateLedgerService.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../components/affiliateAccountShell.js";

const TITLE = "Komisi Marketing";
const SUBTITLE = "Akun marketing";

export function AffiliateLedgerPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  // Halaman berikutnya yang dimuat lewat "Tampilkan lebih banyak" (hanya di halaman ini).
  const state = { extra: [], total: null, loadingMore: false, loadError: false, exhausted: false, introPlayed: false, disposed: false, abort: null };

  const rerender = () => render(root, currentContext, state, rerender);

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
    },
    mount(context) {
      currentContext = context;
      state.disposed = false;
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
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      state.disposed = true;
      state.abort?.abort();
    },
  });
}

function currentPayload() {
  const workingPayload = appStore.get("working.affiliateLedger.ledgers.data", null);
  const snapshotPayload = appStore.get("snapshot.affiliate_admin.ledgerActivity.data", null);
  return workingPayload ?? snapshotPayload ?? null;
}

function render(root, context, state, rerender) {
  if (!root || !context) {
    return;
  }

  const hydratedAt = appStore.get("working.affiliateLedger.ledgers.hydratedAt", 0) ?? 0;
  const payload = currentPayload();
  const frame = document.createElement("div");
  frame.id = "aff_ledger_page_section";
  frame.className = "grid min-w-0 w-full gap-4";

  if (!hydratedAt && !payload) {
    frame.append(AffiliateLedgerSkeleton());
  } else {
    const summary = affiliateLedgerService.summary(payload);
    const active = affiliateLedgerService.activeAmounts(summary);
    const baseRows = payload?.ledgers ?? [];
    const rows = affiliateLedgerService.mergeLedgers(baseRows, state.extra);
    const total = Math.max(Number(state.total ?? payload?.meta?.total ?? 0) || 0, rows.length);
    const statusRows = affiliateLedgerService.statusRows(summary);

    if (!state.introPlayed) {
      frame.classList.add("afl-intro");
      state.introPlayed = true;
    }

    const summaryBlock = document.createElement("div");
    summaryBlock.className = "grid min-w-0 gap-4";
    summaryBlock.append(AffiliateLedgerHero({ summary, active }));
    if (statusRows.some((row) => row.count > 0)) {
      summaryBlock.append(AffiliateLedgerStatusPanel({ rows: statusRows, active }));
    }

    frame.append(
      applyDesignHook(summaryBlock, "affiliate.ledger.summary"),
      applyDesignHook(AffiliateLedgerHistory({
        ledgers: affiliateLedgerService.normalizedLedgers(rows),
        total,
        loadingMore: state.loadingMore,
        loadError: state.loadError,
        canLoadMore: !state.exhausted && rows.length < total,
        onLoadMore: () => loadMore(state, payload, rerender),
        onOpenDashboard: () => context.router.navigate("/affiliate"),
      }), "affiliate.ledger.list"),
    );
  }

  root.replaceChildren(AffiliateAccountLayout({
    activePath: context.path,
    title: TITLE,
    subtitle: SUBTITLE,
    icon: "wallet",
    actions: affiliateAccountActions(context),
    children: [frame],
  }));
}

async function loadMore(state, payload, rerender) {
  if (state.loadingMore || state.disposed) {
    return;
  }
  const baseRows = payload?.ledgers ?? [];
  const shown = affiliateLedgerService.mergeLedgers(baseRows, state.extra);
  // Ukuran halaman mengikuti muatan awal, supaya halaman berikutnya tidak melompati baris.
  const pageSize = Math.max(1, Math.min(100, Number(payload?.meta?.limit) || baseRows.length || 30));
  const page = Math.floor(shown.length / pageSize) + 1;

  state.loadingMore = true;
  state.loadError = false;
  state.abort = new AbortController();
  rerender();
  try {
    const result = await affiliateLedgerService.list({ page, limit: pageSize }, { signal: state.abort.signal });
    if (state.disposed) {
      return;
    }
    state.extra = affiliateLedgerService.mergeLedgers(state.extra, result?.ledgers ?? []);
    const metaTotal = Number(result?.meta?.total);
    if (Number.isFinite(metaTotal) && metaTotal >= 0) {
      state.total = metaTotal;
    }
    if (affiliateLedgerService.mergeLedgers(baseRows, state.extra).length === shown.length) {
      state.exhausted = true;
    }
  } catch (error) {
    if (state.disposed || error?.name === "AbortError") {
      return;
    }
    state.loadError = true;
  } finally {
    state.loadingMore = false;
    state.abort = null;
    if (!state.disposed) {
      rerender();
    }
  }
}
