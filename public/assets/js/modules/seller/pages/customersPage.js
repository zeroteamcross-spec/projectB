import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { SectionHeader } from "../../../ui/composites/sectionHeader.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";
import { sellerState } from "../state/sellerState.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";
import { SellerCustomersList } from "../components/sellerCustomersList.js";

const WORKING_KEY = "sellerCustomers";
const RUNTIME_KEY = "sellerCustomers";
const DEFAULT_RUNTIME = {
  keyword: "",
  page: 1,
  perPage: 10,
};

/**
 * Data Pelanggan (khusus pemilik showroom): nama dan nomor WhatsApp yang
 * diisi pengunjung di popup "Chat dengan Showroom" pada katalog showroom ini.
 * Data dimuat lewat preload rute; pencarian dan halaman tabel di frontend.
 */
export function SellerCustomersPage() {
  let root = null;
  let listHost = null;
  let searchTimer = null;
  let renderedHydratedAt = null;

  const renderList = () => {
    if (!listHost) {
      return;
    }
    renderedHydratedAt = contactsHydratedAt();
    listHost.replaceChildren(listContent(actions));
  };

  const actions = {
    search(keyword) {
      setRuntime({ keyword, page: 1 });
      renderList();
    },
    changePage(page) {
      setRuntime({ page: Number(page) || 1 });
      renderList();
    },
    changePerPage(perPage) {
      setRuntime({ perPage: Number(perPage) || DEFAULT_RUNTIME.perPage, page: 1 });
      renderList();
    },
    chat(contact) {
      const url = sellerCustomerService.whatsappUrl(contact?.customer_phone);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    },
  };

  return createPageLifecycle({
    bootstrap() {
      ensureRuntime();
    },
    mount() {
      ensureRuntime();
      root = document.createElement("div");
      const frame = document.createElement("section");
      frame.id = "slrcust_page_section";
      frame.className = "mx-auto grid w-full max-w-[1180px] gap-6";
      frame.dataset.ds = "seller.customers.page";

      listHost = document.createElement("div");
      listHost.id = "slrcust_list_host";
      listHost.className = "grid min-w-0 gap-4";

      frame.append(
        SectionHeader({
          title: "Data Pelanggan",
          description: "Nama dan nomor WhatsApp yang diisi pengunjung saat menekan tombol Pesan di katalog Anda.",
        }),
        applyDesignHook(searchToolbar((keyword) => {
          window.clearTimeout(searchTimer);
          searchTimer = window.setTimeout(() => actions.search(keyword), 150);
        }), "seller.customers.toolbar"),
        listHost,
      );
      root.append(frame);
      renderList();
      return root;
    },
    hydrate() {
      renderList();
    },
    bindEvents() {
      // Hanya gambar ulang bila data pelanggan berubah, bukan tiap state lain.
      const unsubscribe = appStore.subscribe(() => {
        if (contactsHydratedAt() !== renderedHydratedAt) {
          renderList();
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      window.clearTimeout(searchTimer);
      root = null;
      listHost = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function contactsHydratedAt() {
  return appStore.get(`working.${WORKING_KEY}.contacts.hydratedAt`, 0) ?? 0;
}

function listContent(actions) {
  const payload = sellerState.working(WORKING_KEY, "contacts", null);
  const hydratedAt = contactsHydratedAt();

  if (payload?.loadFailed) {
    return PageLoadFailed("Data pelanggan gagal dimuat");
  }

  const runtime = runtimeState();
  const all = Array.isArray(payload?.contacts) ? payload.contacts : [];
  const filtered = sellerCustomerService.filter(all, runtime.keyword);
  const perPage = Math.max(1, Number(runtime.perPage) || DEFAULT_RUNTIME.perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(Math.max(1, Number(runtime.page) || 1), totalPages);

  return SellerCustomersList({
    contacts: filtered.slice((page - 1) * perPage, page * perPage),
    totalItems: filtered.length,
    sourceTotal: all.length,
    loading: !hydratedAt,
    page,
    perPage,
    onPageChange: (nextPage) => actions.changePage(nextPage),
    onPerPageChange: (nextPerPage) => actions.changePerPage(nextPerPage),
    onChat: (contact) => actions.chat(contact),
  });
}

function searchToolbar(onSearch) {
  const section = document.createElement("section");
  section.id = "slrcust_toolbar_section";
  section.className = "grid gap-3 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/80 p-4 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-xl";

  const label = document.createElement("label");
  label.className = "grid min-w-0 gap-1.5 text-xs font-bold text-gray-700";
  label.textContent = "Cari pelanggan";
  const input = document.createElement("input");
  input.id = "slrcust_search_input";
  input.type = "search";
  input.value = runtimeState().keyword ?? "";
  input.placeholder = "Nama atau nomor WhatsApp";
  input.autocomplete = "off";
  input.className = "min-h-11 min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--pb-text)] outline-none transition duration-150 placeholder:text-[var(--pb-text-muted)] focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  input.addEventListener("input", () => onSearch(input.value));
  label.append(input);
  section.append(label);
  return section;
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:customers-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:customers-runtime");
}
