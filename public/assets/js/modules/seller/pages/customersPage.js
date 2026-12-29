import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerState } from "../state/sellerState.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";
import { SellerCustomersList } from "../components/sellerCustomersList.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerCustomersStyle } from "../components/sellerCustomersStyle.js";
import { SellerStatTiles } from "../components/sellerStatTiles.js";
import { SellerPageTabs } from "../components/sellerAffiliateSalesReport.js";
import { SellerDealerVisitsPanel } from "../components/sellerDealerVisitsPanel.js";

const WORKING_KEY = "sellerCustomers";
const RUNTIME_KEY = "sellerCustomers";
const DEFAULT_RUNTIME = {
  keyword: "",
  page: 1,
  perPage: 10,
};
const LOADING_NOTE = "Memuat data pelanggan...";
const PAGE_PATH = "/seller/customers";
/** ?tab=visit: tab Visit Dealer (tautan notifikasi dan pesan WA showroom). */
const VISIT_TAB = "visit";
const TABS = [
  { key: "contacts", label: "Pelanggan", icon: "addressBook" },
  { key: VISIT_TAB, label: "Visit Dealer", icon: "calendar" },
];

/**
 * Data Pelanggan (khusus pemilik showroom): nama dan nomor WhatsApp yang
 * diisi pengunjung di popup "Chat dengan Showroom" pada katalog showroom ini.
 * Data dimuat lewat preload rute; pencarian dan halaman daftar di frontend.
 *
 * Kerangka halaman (judul, kartu, kolom cari) dibuat sekali saat mount; yang
 * digambar ulang hanya isi daftar, jadi kolom cari tidak dibuat ulang di
 * tengah ketikan.
 *
 * Tab kedua "Visit Dealer" (?tab=visit): kunjungan pelanggan ke dealer,
 * lihat components/sellerDealerVisitsPanel.js.
 */
export function SellerCustomersPage() {
  let root = null;
  let listHost = null;
  let toolbar = null;
  let countPill = null;
  let listNote = null;
  let summaryHost = null;
  let summaryHydratedAt = null;
  let searchTimer = null;
  let renderedHydratedAt = null;
  let pageRouter = null;
  let visitPanel = null;

  const renderList = () => {
    if (!listHost) {
      return;
    }
    renderedHydratedAt = contactsHydratedAt();
    const view = listView();
    updateListHeader(view);
    if (summaryHost && summaryHydratedAt !== renderedHydratedAt) {
      summaryHydratedAt = renderedHydratedAt;
      const summary = summaryCard();
      summaryHost.replaceChildren(...(summary ? [summary] : []));
      summaryHost.hidden = !summary;
    }
    const focus = captureFocus(listHost);
    listHost.replaceChildren(SellerCustomersList({
      ...view.props,
      onPageChange: (nextPage) => actions.changePage(nextPage),
      onPerPageChange: (nextPerPage) => actions.changePerPage(nextPerPage),
      onChat: (contact) => actions.chat(contact),
    }));
    restoreFocus(listHost, focus);
  };

  const updateListHeader = (view) => {
    const ready = !view.props.loading && !view.props.loadFailed;
    if (toolbar) {
      toolbar.hidden = !ready || !view.props.sourceTotal;
    }
    if (countPill) {
      countPill.hidden = !ready || !view.props.sourceTotal;
      countPill.textContent = `${number(view.props.sourceTotal)} pelanggan`;
    }
    if (listNote) {
      const note = noteText(view, ready);
      listNote.hidden = !note || (!view.props.loading && !(ready && view.props.sourceTotal));
      listNote.textContent = note;
    }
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
    mount({ router } = {}) {
      pageRouter = router ?? null;
      ensureRuntime();
      ensureShowroomPageStyle();
      ensureSellerCustomersStyle();

      root = document.createElement("div");
      const frame = document.createElement("section");
      frame.id = "slrcust_page_section";
      frame.className = "slrs slrcust";
      frame.dataset.ds = "seller.customers.page";
      const activeTab = new URLSearchParams(window.location.search).get("tab") === VISIT_TAB ? VISIT_TAB : "contacts";
      const tabs = SellerPageTabs({
        id: "slrcust_tabs",
        tabs: TABS,
        active: activeTab,
        label: "Bagian Data Pelanggan",
        onChange: (key) => pageRouter?.navigate(key === VISIT_TAB ? `${PAGE_PATH}?tab=${VISIT_TAB}` : PAGE_PATH),
      });
      if (activeTab === VISIT_TAB) {
        visitPanel = SellerDealerVisitsPanel();
        frame.append(pageHeader(() => pageRouter?.navigate("/seller")), tabs, visitPanel.element);
        root.append(frame);
        return root;
      }

      countPill = ShowroomPill("", "info");
      countPill.id = "slrcust_count_pill";
      countPill.hidden = true;

      const { card, body } = ShowroomSectionCard({
        id: "slrcust_list_section",
        icon: "addressBook",
        title: "Daftar pelanggan",
        // Catatan hanya untuk status muat dan hasil pencarian.
        note: LOADING_NOTE,
        aside: countPill,
      });
      card.dataset.ds = "seller.customers.list";
      listNote = card.querySelector(".slrs-sec-note");
      if (listNote) {
        listNote.id = "slrcust_list_note";
        listNote.setAttribute("aria-live", "polite");
      }

      toolbar = applyDesignHook(searchToolbar((keyword) => {
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => actions.search(keyword), 150);
      }), "seller.customers.toolbar");

      listHost = document.createElement("div");
      listHost.id = "slrcust_list_host";
      listHost.className = "slrcust-host";

      body.append(toolbar, listHost);
      summaryHost = document.createElement("div");
      summaryHost.id = "slrcust_summary_host";
      summaryHost.className = "slrcust-summary-host";
      summaryHost.hidden = true;
      summaryHydratedAt = null;
      frame.append(pageHeader(() => pageRouter?.navigate("/seller")), tabs, summaryHost, card);
      root.append(frame);
      renderList();
      return root;
    },
    hydrate({ router } = {}) {
      pageRouter = router ?? pageRouter;
      renderList();
    },
    bindEvents({ router } = {}) {
      pageRouter = router ?? pageRouter;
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
      visitPanel?.dispose();
      visitPanel = null;
      root = null;
      listHost = null;
      toolbar = null;
      countPill = null;
      listNote = null;
      summaryHost = null;
      summaryHydratedAt = null;
      pageRouter = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function contactsHydratedAt() {
  return appStore.get(`working.${WORKING_KEY}.contacts.hydratedAt`, 0) ?? 0;
}

/** Data yang ditampilkan sekarang: hasil pencarian, dipotong per halaman. */
function listView() {
  const payload = sellerState.working(WORKING_KEY, "contacts", null);
  const hydratedAt = contactsHydratedAt();
  const runtime = runtimeState();

  if (payload?.loadFailed) {
    return { searching: false, props: { loadFailed: true, contacts: [], totalItems: 0, sourceTotal: 0 } };
  }

  const all = Array.isArray(payload?.contacts) ? payload.contacts : [];
  const filtered = sellerCustomerService.filter(all, runtime.keyword);
  const perPage = Math.max(1, Number(runtime.perPage) || DEFAULT_RUNTIME.perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(Math.max(1, Number(runtime.page) || 1), totalPages);

  return {
    searching: Boolean(String(runtime.keyword ?? "").trim()),
    props: {
      contacts: filtered.slice((page - 1) * perPage, page * perPage),
      totalItems: filtered.length,
      sourceTotal: all.length,
      loading: !hydratedAt,
      page,
      perPage,
    },
  };
}

/**
 * Kartu Ringkasan di atas daftar: dihitung dari semua pelanggan yang dimuat
 * (bukan hasil pencarian). Tidak dipasang selama memuat, saat gagal, atau
 * bila belum ada pelanggan; daftar di bawahnya sudah menjelaskan keadaannya.
 */
function summaryCard() {
  const payload = sellerState.working(WORKING_KEY, "contacts", null);
  const contacts = !payload?.loadFailed && Array.isArray(payload?.contacts) ? payload.contacts : [];
  if (!contactsHydratedAt() || !contacts.length) {
    return null;
  }
  const chats = contacts.reduce((total, contact) => total + (Number(contact?.contact_count ?? 0) || 0), 0);
  const viaMarketing = contacts.filter((contact) => contact?.affiliate).length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = contacts.filter((contact) => {
    const time = Date.parse(String(contact?.last_contacted_at ?? "").replace(" ", "T"));
    return Number.isFinite(time) && time >= weekAgo;
  }).length;

  const { card, body } = ShowroomSectionCard({ id: "slrcust_summary_section", icon: "chart", title: "Ringkasan" });
  card.dataset.ds = "seller.customers.summary";
  body.append(SellerStatTiles({
    id: "slrcust_summary_stats",
    items: [
      { id: "slrcust_summary_total", tone: "main", icon: "addressBook", label: "Total pelanggan", value: number(contacts.length) },
      { id: "slrcust_summary_chats", tone: "indigo", icon: "message", label: "Total chat", value: number(chats) },
      {
        id: "slrcust_summary_marketing",
        tone: "cyan",
        icon: "affiliate",
        label: "Lewat marketing",
        value: number(viaMarketing),
        help: `${number(contacts.length - viaMarketing)} langsung ke showroom`,
      },
      { id: "slrcust_summary_recent", tone: "green", icon: "clock", label: "Chat 7 hari terakhir", value: number(recent) },
    ],
  }));
  return card;
}

function noteText(view, ready) {
  if (view.props.loading) {
    return LOADING_NOTE;
  }
  if (!ready || !view.searching) {
    return "";
  }
  return view.props.totalItems
    ? `${number(view.props.totalItems)} dari ${number(view.props.sourceTotal)} pelanggan cocok dengan pencarian.`
    : "Tidak ada pelanggan yang cocok dengan pencarian.";
}

function pageHeader(onHome) {
  const header = document.createElement("header");
  header.id = "slrcust_page_header";
  header.className = "slrs-head";

  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrcust_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => onHome?.());
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.customers", "Data Pelanggan"));

  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.customers", "Data Pelanggan"),
  );
  return header;
}

function searchToolbar(onSearch) {
  const section = document.createElement("div");
  section.id = "slrcust_toolbar_section";
  section.className = "slrcust-tools";
  section.hidden = true;

  const label = document.createElement("label");
  label.className = "slrcust-search";
  const input = document.createElement("input");
  input.id = "slrcust_search_input";
  input.type = "search";
  input.value = runtimeState().keyword ?? "";
  input.placeholder = "Cari nama atau nomor WhatsApp";
  input.autocomplete = "off";
  input.enterKeyHint = "search";
  input.setAttribute("aria-label", "Cari pelanggan");
  input.addEventListener("input", () => onSearch(input.value));
  label.append(createIcon("search"), input);
  section.append(label);
  return section;
}

/**
 * Isi daftar dibuat ulang saat pindah halaman; kembalikan fokus ke tombol
 * yang sama supaya pengguna keyboard tidak terlempar ke awal halaman.
 * Nomor halaman yang baru dipilih berganti id (..._page_current_N), dan
 * tombol yang jadi nonaktif (Berikutnya di halaman terakhir) diganti tombol
 * halaman lain yang masih aktif.
 */
function captureFocus(container) {
  const active = document.activeElement;
  if (!container || !active?.id || !container.contains(active)) {
    return null;
  }
  return {
    id: active.id,
    start: typeof active.selectionStart === "number" ? active.selectionStart : null,
    end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
  };
}

function restoreFocus(container, focus) {
  if (!focus || !container) {
    return;
  }
  const ids = [focus.id];
  const pageMatch = focus.id.match(/^slrcust_pagination_page_button_(\d+)$/);
  if (pageMatch) {
    ids.push(`slrcust_pagination_page_current_${pageMatch[1]}`);
  }
  let target = ids
    .map((id) => container.querySelector(`#${CSS.escape(id)}`))
    .find((node) => node && !node.disabled) ?? null;
  if (!target && focus.id.startsWith("slrcust_pagination_")) {
    target = container.querySelector("#slrcust_pagination_section button:not([disabled])");
  }
  if (!target) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    try {
      target.setSelectionRange(focus.start, focus.end ?? focus.start);
    } catch {
      // Kolom angka tidak mendukung posisi kursor; cukup fokusnya.
    }
  }
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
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
