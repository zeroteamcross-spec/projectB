import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { AffiliateLedgerSkeleton } from "../components/affiliateLedgerView.js";
import {
  AffiliateSettlementHero,
  AffiliateSettlementHistory,
  AffiliateSettlementWaiting,
} from "../components/affiliateSettlementView.js";
import { affiliateSettlementService } from "../services/affiliateSettlementService.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../components/affiliateAccountShell.js";

const TITLE = "Settlement Komisi";
const SUBTITLE = "Akun marketing";

export function AffiliateSettlementsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = { introPlayed: false };

  const rerender = () => render(root, currentContext, state);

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
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, state) {
  if (!root || !context) {
    return;
  }

  const snapshotPayload = appStore.get("snapshot.affiliate_admin.settlementActivity.data", null);
  const workingPayload = appStore.get("working.affiliateSettlements.settlements.data", null);
  const hydratedAt = appStore.get("working.affiliateSettlements.settlements.hydratedAt", 0) ?? 0;
  const payload = workingPayload ?? snapshotPayload ?? null;

  const frame = document.createElement("div");
  frame.id = "aff_settlements_page_section";
  frame.className = "grid min-w-0 w-full gap-4";

  if (!hydratedAt && !payload) {
    frame.append(AffiliateLedgerSkeleton());
  } else {
    if (!state.introPlayed) {
      frame.classList.add("afl-intro");
      state.introPlayed = true;
    }
    const summary = affiliateSettlementService.summary(payload);
    const settlements = affiliateSettlementService.normalizedSettlements(payload);
    const total = Math.max(Number(payload?.meta?.total ?? 0) || 0, settlements.length);
    // Jumlah pembayaran selesai hanya ditulis bila seluruh riwayat sudah dimuat.
    const settledCount = settlements.length >= total ? settlements.filter((item) => item.status === "settled").length : null;
    const waiting = affiliateSettlementService.normalizedEligibleLedgers(payload);

    frame.append(applyDesignHook(AffiliateSettlementHero({ summary, settledCount }), "affiliate.settlements.summary"));
    if (summary.waitingCount > 0 && waiting.length) {
      frame.append(applyDesignHook(AffiliateSettlementWaiting({
        ledgers: waiting,
        summary,
        onOpenLedger: () => context.router.navigate("/affiliate/ledger"),
      }), "affiliate.settlements.eligible"));
    }
    frame.append(applyDesignHook(AffiliateSettlementHistory({ settlements, total }), "affiliate.settlements.history"));
  }

  root.replaceChildren(AffiliateAccountLayout({
    activePath: context.path,
    title: TITLE,
    subtitle: SUBTITLE,
    icon: "transaction",
    actions: affiliateAccountActions(context),
    children: [frame],
  }));
}
