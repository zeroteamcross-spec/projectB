import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { customerWhatsappUrl } from "../../../utils/customerContactText.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../components/affiliateAccountShell.js";
import {
  AffiliateCustomerList,
  AffiliateCustomersEmpty,
  AffiliateCustomersHero,
  AffiliateCustomersPanel,
  AffiliateCustomersSearchInput,
} from "../components/affiliateCustomersView.js";
import { AffiliateLedgerSkeleton } from "../components/affiliateLedgerView.js";
import { affiliateCustomerService } from "../services/affiliateCustomerService.js";

const TITLE = "Pelanggan";
const SUBTITLE = "Akun marketing";
const STEP = 10;
const DATA_PATH = "working.affiliateCustomers.customers";

/**
 * Pelanggan akun Marketing (tugas 093, menggantikan Profil di menu bawah;
 * Profil tetap dari avatar). Isinya seperti Data Pelanggan showroom, hanya
 * pelanggan dari link Marketing ini. Data dimuat lewat preload rute;
 * pencarian dan "Tampilkan lagi" di frontend.
 *
 * Halaman digambar ulang hanya saat data pelanggan berubah. Saat mengetik
 * yang diganti hanya daftarnya, jadi kotak cari tidak kehilangan fokus.
 */
export function AffiliateCustomersPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  let renderedKey = null;
  let listHost = null;
  let searchInput = null;
  let searchTimer = null;
  const state = { keyword: "", visible: STEP, introPlayed: false, contacts: [], manyShowrooms: false };

  const actions = {
    chat(contact) {
      const url = customerWhatsappUrl(contact?.customer_phone);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    },
    more() {
      state.visible += STEP;
      renderList();
    },
    search(keyword) {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.keyword = keyword;
        state.visible = STEP;
        renderList();
      }, 150);
    },
  };

  const renderList = (animate = false) => {
    if (!listHost) {
      return;
    }
    listHost.replaceChildren(AffiliateCustomerList({
      contacts: affiliateCustomerService.filter(state.contacts, state.keyword),
      visible: state.visible,
      keyword: state.keyword,
      manyShowrooms: state.manyShowrooms,
      animate,
      onMore: () => actions.more(),
      onChat: (contact) => actions.chat(contact),
    }));
  };

  const render = () => {
    if (!root || !currentContext) {
      return;
    }
    const payload = appStore.get(`${DATA_PATH}.data`, null);
    const hydratedAt = appStore.get(`${DATA_PATH}.hydratedAt`, 0) ?? 0;
    const key = `${hydratedAt}|${currentContext.path}`;
    if (key === renderedKey) {
      return;
    }
    renderedKey = key;

    const frame = document.createElement("div");
    frame.id = "aff_customers_page_section";
    frame.className = "grid min-w-0 w-full gap-4";
    listHost = null;
    searchInput = null;

    if (!hydratedAt && !payload) {
      frame.append(AffiliateLedgerSkeleton());
    } else if (payload?.loadFailed) {
      frame.append(PageLoadFailed("Data pelanggan gagal dimuat"));
    } else {
      const animate = !state.introPlayed;
      if (animate) {
        frame.classList.add("afl-intro");
        state.introPlayed = true;
      }
      state.contacts = Array.isArray(payload?.contacts) ? payload.contacts : [];
      state.manyShowrooms = affiliateCustomerService.hasManyShowrooms(state.contacts);
      frame.append(applyDesignHook(AffiliateCustomersHero({ summary: affiliateCustomerService.summary(state.contacts) }), "affiliate.customers.summary"));
      if (state.contacts.length) {
        listHost = document.createElement("div");
        listHost.className = "min-w-0";
        searchInput = AffiliateCustomersSearchInput({ value: state.keyword, onInput: (value) => actions.search(value) });
        frame.append(applyDesignHook(AffiliateCustomersPanel({ total: state.contacts.length, searchInput, listHost }), "affiliate.customers.list"));
        renderList(animate);
      } else {
        frame.append(applyDesignHook(AffiliateCustomersEmpty(), "affiliate.customers.empty"));
      }
    }

    root.replaceChildren(AffiliateAccountLayout({
      activePath: currentContext.path,
      title: TITLE,
      subtitle: SUBTITLE,
      icon: "addressBook",
      actions: affiliateAccountActions(currentContext),
      children: [frame],
    }));
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
    },
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      renderedKey = null;
      render();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      render();
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => render());
      return () => unsubscribe?.();
    },
    dispose() {
      window.clearTimeout(searchTimer);
      unsubscribe = null;
      listHost = null;
      searchInput = null;
    },
  });
}
