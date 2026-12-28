import { apiErrorMessage } from "../../../core/apiClient.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { carsResource } from "../../../resources/carsResource.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { syncBusinessListing, syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { sellerState } from "../state/sellerState.js";
import { SellerCarForm } from "../components/sellerCarForm.js";
import { LIVE_PREVIEW_ROOT_CLASS, createSellerCarLivePreview } from "../components/sellerCarLivePreview.js";
import { createSellerBuyerShowroomPreview } from "../components/sellerBuyerShowroomPreview.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { SellerCatalogCarRow, listingStatusKey } from "../components/sellerCatalogList.js";
import { ensureSellerCatalogStyle } from "../components/sellerCatalogStyle.js";
import { ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { getListingStatusMeta } from "../../../utils/transactionStatus.js";
import { SellerOfflineBookingForm } from "../components/sellerOfflineBookingForm.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";

const RUNTIME_KEY = "sellerCars";
const CAR_FORM_MODAL_KEY = "seller-cars-form-modal";
// Pratinjau di HP pembeli selama formulir Tambah/Edit mobil terbuka (satu
// per formulir; dibuang saat formulir ditutup).
let livePreview = null;
let livePreviewKey = "";
const OFFLINE_BOOKING_MODAL_KEY = "seller-offline-booking-modal";
export const OFFLINE_BOOKING_REFRESH_WARNING = "Booking berhasil dicatat, tetapi daftar mobil gagal diperbarui. Mobil telah ditandai terjual agar tidak bisa dibooking ulang. Muat ulang halaman untuk memeriksa status terbaru.";
const PAGE_SIZES = [10, 25, 50, 100];
const LISTING_FILTERS = ["", "published", "reserved", "draft", "sold", "view_sold", "archived"];
const SELLER_CARS_PAGE_LIMIT = 100;
const DEFAULT_RUNTIME = {
  mode: "list",
  selectedCar: null,
  form: null,
  saving: false,
  archivingId: null,
  error: "",
  notice: "",
  filters: {
    keyword: "",
    status: "",
  },
  pagination: {
    page: 1,
    pageSize: 10,
  },
  formStep: 1,
};

export function SellerCarsPage() {
  let root = null;
  let unsubscribe = null;

  return createPageLifecycle({
    mount({ router }) {
      ensureRuntime();
      root = document.createElement("div");
      render(root, router);
      return root;
    },
    hydrate({ router }) {
      render(root, router);
    },
    bindEvents({ router }) {
      unsubscribe = appStore.subscribe((state, action) => {
        if (action !== "seller:cars-form") {
          render(root, router);
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      root?.__slrcatView?.buyerPreview?.destroy();
      closeCarFormModal();
      closeOfflineBookingModal();
      unsubscribe = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, router) {
  if (!root) {
    return;
  }

  ensureShowroomPageStyle();
  ensureSellerCatalogStyle();

  const snapshotCars = sellerState.snapshot("cars", { cars: [] });
  const workingCars = sellerState.working("sellerCars", "cars", snapshotCars);
  const cars = workingCars?.cars ?? snapshotCars?.cars ?? [];
  const isLoaded = Boolean(appStore.get("working.sellerCars.cars", null)?.hydratedAt) || cars.length > 0;
  const showroom = sellerState.working("sellerCars", "showroom", sellerState.snapshot("showroom", null));
  const defaultLocation = String(showroom?.city_name ?? "").trim() || null;
  const snapshotBrandMaster = sellerState.snapshot("masterBrand", adminMasterService.normalizeMaster(null));
  const workingBrandMaster = sellerState.working("sellerCars", "masterBrand", snapshotBrandMaster);
  const brandMaster = adminMasterService.normalizeMaster(workingBrandMaster ?? snapshotBrandMaster);
  const brandOptions = brandMaster?.data?.brands ?? [];
  const snapshotLocationMaster = sellerState.snapshot("masterLocation", adminMasterService.normalizeLocationMaster(null));
  const workingLocationMaster = sellerState.working("sellerCars", "masterLocation", snapshotLocationMaster);
  const locationMaster = adminMasterService.normalizeLocationMaster(workingLocationMaster ?? snapshotLocationMaster);
  const cityOptions = locationMaster?.data?.cities ?? [];
  const runtime = runtimeState();
  const isForm = runtime.mode === "create" || runtime.mode === "edit";
  const filteredCars = filterCars(cars, runtime.filters);
  const pagination = paginate(filteredCars, runtime.pagination);

  const focus = captureFocus(root);
  const view = catalogLayout(root, router);
  const openCreate = () => setRuntime({ mode: "create", selectedCar: null, form: emptyCarForm(defaultLocation), error: "", notice: "", formStep: 1 });
  view.openCreate = openCreate;

  const isOfflineBookingRefreshWarning = runtime.notice === OFFLINE_BOOKING_REFRESH_WARNING;
  view.notice.className = isOfflineBookingRefreshWarning ? "slrcat-msg is-warning" : "slrcat-msg is-notice";
  view.notice.setAttribute("role", isOfflineBookingRefreshWarning ? "alert" : "status");
  view.notice.textContent = runtime.notice;
  view.notice.hidden = !runtime.notice;
  view.error.textContent = runtime.error;
  view.error.hidden = !runtime.error || isForm;

  // Tampilan pembeli di sisi kanan: showroom yang sama, dimuat ulang bila
  // mobil berubah (disimpan, diarsipkan, dipublikasikan).
  view.buyerPreview.setShowroom(showroom);
  if (isLoaded) {
    const carsSignature = buyerPreviewCarsSignature(cars);
    if (view.carsSignature !== undefined && view.carsSignature !== carsSignature) {
      view.buyerPreview.reload();
    }
    view.carsSignature = carsSignature;
  }

  view.count.textContent = `${filteredCars.length} mobil`;
  if (document.activeElement !== view.search && view.search.value !== String(runtime.filters.keyword ?? "")) {
    view.search.value = String(runtime.filters.keyword ?? "");
  }
  view.tools.hidden = !cars.length;
  view.chips.replaceChildren(...statusChips(cars, runtime.filters));

  const handlers = {
    onEdit: (car) => setRuntime({ mode: "edit", selectedCar: car, form: carToForm(car), error: "", notice: "", formStep: 1 }),
    onArchive: (car) => archiveCar(car),
    onImages: (car) => router?.navigate(`/seller/cars/${car.id}/images`),
    onInspection: (car) => router?.navigate(`/seller/cars/${car.id}/inspection`),
    onPreview: (car) => router?.navigate(
      `/seller/cars/${encodeURIComponent(car.id)}/preview${car.listing_status === "archived" ? "?status=archived" : ""}`
    ),
    canCreateOfflineBooking: (car) => sellerTransactionService.canCreateOfflineBooking(car),
    onOfflineBooking: (car) => openOfflineBookingModal(car),
  };

  if (!isLoaded) {
    view.list.replaceChildren(Skeleton({ lines: 6 }));
  } else if (!cars.length) {
    view.list.replaceChildren(emptyBlock({
      id: "slrc_empty_section",
      icon: "car",
      title: "Belum ada mobil",
      text: "Tambahkan mobil pertama agar pembeli bisa melihatnya di katalog showroom.",
      action: buttonWithIcon({ id: "slrc_empty_create_car_button", label: "Tambah mobil pertama", icon: "plus", onClick: openCreate }),
    }));
  } else if (!filteredCars.length) {
    view.list.replaceChildren(emptyBlock({
      id: "slrc_empty_section",
      icon: "search",
      title: "Tidak ada mobil yang cocok",
      text: "Coba kata kunci lain atau pilih status yang berbeda.",
      action: buttonWithIcon({
        id: "slrc_reset_filter_button",
        label: "Tampilkan semua mobil",
        variant: "netral",
        onClick: () => setRuntime({ filters: { keyword: "", status: "" }, pagination: { ...runtimeState().pagination, page: 1 } }),
      }),
    }));
  } else {
    view.list.replaceChildren(...pagination.items.map((car) => SellerCatalogCarRow(car, {
      ...handlers,
      archiving: runtime.archivingId !== null && String(runtime.archivingId) === String(car.id),
    })));
  }

  view.pager.replaceChildren(...(filteredCars.length > PAGE_SIZES[0] ? [createCarsPagination(pagination)] : []));

  restoreFocus(root, focus);

  if (isForm) {
    openCarFormModal({ runtime, brandOptions, cityOptions, router });
  } else {
    closeCarFormModal();
  }
}

/**
 * Kerangka halaman dibuat sekali per mount; render() hanya mengganti isi
 * bagiannya. Kolom cari ikut bertahan, jadi menyaring sambil mengetik tidak
 * membuat ulang kolomnya (keyboard HP tidak terganggu).
 */
function catalogLayout(root, router) {
  if (root.__slrcatView && root.contains(root.__slrcatView.layout)) {
    return root.__slrcatView;
  }
  root.__slrcatView?.buyerPreview?.destroy();

  const layout = document.createElement("section");
  layout.id = "slrc_page_section";
  layout.className = "slrs slrcat";
  layout.dataset.ds = "seller.cars.page";

  const view = { layout, openCreate: null };

  const head = document.createElement("div");
  head.id = "slrc_hero_section";
  head.className = "slrcat-head";
  head.dataset.ds = "seller.cars.hero";
  const header = document.createElement("header");
  header.className = "slrs-head";
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrc_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => router?.navigate("/seller"));
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.cars", "Katalog"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.cars", "Katalog"),
  );
  head.append(header, buttonWithIcon({ id: "slrc_add_car_button", label: "Tambah mobil", icon: "plus", onClick: () => view.openCreate?.() }));

  view.notice = textNode("p", "slrcat-msg is-notice", "");
  view.notice.id = "slrc_notice_section";
  view.notice.hidden = true;
  view.error = textNode("p", "slrcat-msg is-error", "");
  view.error.id = "slrc_error_section";
  view.error.setAttribute("role", "alert");
  view.error.hidden = true;

  view.count = textNode("span", "slrs-count", "");
  view.count.id = "slrc_list_count";
  const { card, body } = ShowroomSectionCard({
    id: "slrc_list_section",
    icon: "car",
    title: "Daftar mobil",
    note: "Mobil terbaru tampil paling atas.",
    aside: view.count,
  });
  card.dataset.ds = "seller.cars.list";

  view.tools = document.createElement("div");
  view.tools.id = "slrc_toolbar_section";
  view.tools.className = "slrcat-tools";
  view.tools.dataset.ds = "seller.cars.toolbar";
  const searchWrap = document.createElement("label");
  searchWrap.className = "slrcat-search";
  view.search = document.createElement("input");
  view.search.id = "slrc_search_input";
  view.search.type = "search";
  view.search.autocomplete = "off";
  view.search.placeholder = "Cari merek, model, warna, plat, atau lokasi";
  view.search.setAttribute("aria-label", "Cari mobil");
  view.search.addEventListener("input", () => {
    const current = runtimeState();
    setRuntime({
      filters: { ...current.filters, keyword: view.search.value },
      pagination: { ...current.pagination, page: 1 },
    });
  });
  searchWrap.append(createIcon("search"), view.search);
  view.chips = document.createElement("div");
  view.chips.id = "slrc_status_filter_section";
  view.chips.className = "slrcat-chips";
  view.chips.setAttribute("role", "group");
  view.chips.setAttribute("aria-label", "Saring status iklan");
  view.tools.append(searchWrap, view.chips);

  view.list = document.createElement("div");
  view.list.id = "slrc_cars_list_section";
  view.list.className = "slrcat-cars";
  view.pager = document.createElement("div");
  view.pager.id = "slrc_pagination_slot";
  body.append(view.tools, view.list, view.pager);

  // Isi Katalog di kiri, tampilan pembeli di sisi kanan halaman bila cukup
  // lebar; di layar sempit tampilan pembeli dibuka lewat tombolnya.
  view.buyerPreview = createSellerBuyerShowroomPreview();
  const main = document.createElement("div");
  main.id = "slrc_main_column";
  main.className = "slrcat-main";
  main.append(head, view.notice, view.error, view.buyerPreview.bar, card);
  const split = document.createElement("div");
  split.id = "slrc_split_section";
  split.className = "slrcat-split";
  split.append(main, view.buyerPreview.element);

  layout.append(split);
  root.replaceChildren(layout);
  root.__slrcatView = view;
  return view;
}

/** Yang terlihat pembeli dari daftar mobil; berubah = tampilan pembeli dimuat ulang. */
function buyerPreviewCarsSignature(cars) {
  return (Array.isArray(cars) ? cars : [])
    .map((car) => [car?.id, car?.listing_status, car?.updated_at, car?.price_cash, car?.price_discount, car?.cover_image_url].join(":"))
    .join("|");
}

function statusChips(cars, filters) {
  const active = String(filters.status ?? "");
  const counts = new Map();
  cars.forEach((car) => {
    const status = String(car.listing_status ?? "");
    counts.set(status, (counts.get(status) ?? 0) + 1);
  });
  return LISTING_FILTERS
    .filter((value) => value === "" || value === active || counts.get(value))
    .map((value) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.id = `slrc_status_filter_${value || "all"}`;
      const isActive = value === active;
      chip.className = isActive ? "slrcat-chip is-active" : "slrcat-chip";
      chip.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (value) {
        // Titik warna sama dengan garis tepi kartu mobil berstatus ini.
        chip.dataset.status = listingStatusKey(value);
        const dot = textNode("span", "slrcat-chip-dot", "");
        dot.setAttribute("aria-hidden", "true");
        chip.append(dot);
      }
      chip.append(
        document.createTextNode(value ? getListingStatusMeta(value).label : "Semua"),
        textNode("span", "slrcat-chip-count", String(value ? counts.get(value) ?? 0 : cars.length)),
      );
      chip.addEventListener("click", () => {
        if (!isActive) {
          setRuntime({ filters: { ...runtimeState().filters, status: value }, pagination: { ...runtimeState().pagination, page: 1 } });
        }
      });
      return chip;
    });
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = document.createElement("div");
  section.id = id;
  section.className = "slrcat-empty";
  const tile = textNode("span", "slrcat-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slrcat-empty-title", title), textNode("p", "slrcat-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

function buttonWithIcon({ id, label, icon = "", variant = "primary", onClick }) {
  const button = Button({ label, variant, onClick });
  button.id = id;
  if (icon) {
    button.prepend(createIcon(icon, { className: "h-4 w-4" }));
  }
  return button;
}

function captureFocus(root) {
  const active = typeof document !== "undefined" ? document.activeElement : null;
  if (!active || !active.id || !root.contains(active)) {
    return null;
  }
  return { id: active.id };
}

function restoreFocus(root, focus) {
  if (!focus || document.activeElement?.id === focus.id) {
    return;
  }
  // Nomor halaman yang baru diklik berganti id menjadi "..._current_N";
  // tombol "Tampilkan semua mobil" hilang setelah dipakai, jadi fokus pindah
  // ke kolom cari.
  const fallbacks = [
    focus.id,
    focus.id.replace("slrc_pagination_page_button_", "slrc_pagination_page_current_"),
    focus.id === "slrc_reset_filter_button" ? "slrc_search_input" : "",
  ].filter(Boolean);
  for (const id of fallbacks) {
    const target = root.querySelector(`#${CSS.escape(id)}`);
    if (target) {
      target.focus({ preventScroll: true });
      return;
    }
  }
}

function openCarFormModal({ runtime, brandOptions, cityOptions, router }) {
  const isEdit = runtime.mode === "edit" && runtime.selectedCar?.id;
  const previewKey = isEdit ? `edit:${runtime.selectedCar.id}` : "create";
  if (livePreview && livePreviewKey !== previewKey) {
    livePreview.destroy();
    livePreview = null;
  }
  if (!livePreview) {
    livePreview = createSellerCarLivePreview({
      car: isEdit ? runtime.selectedCar : null,
      showroomId: activeShowroom.id(),
      brandOptions,
    });
    livePreviewKey = previewKey;
  }
  const content = document.createElement("section");
  content.id = "slrc_car_form_modal_content_section";
  content.className = "grid min-w-0 gap-4";
  content.append(livePreview.openButton(), SellerCarForm({
    car: isEdit ? runtime.selectedCar : null,
    draft: runtime.form,
    saving: runtime.saving,
    error: runtime.error,
    brandOptions,
    cityOptions,
    step: runtime.formStep ?? 1,
    showNavigation: false,
    onStepChange: (formStep) => setRuntime({ formStep }),
    onCancel: () => setRuntime({ mode: "list", selectedCar: null, form: null, error: "", formStep: 1 }),
    onChange: (form) => setFormState(form),
    onSubmit: (payload) => saveCar(payload, router),
  }));

  openModal(content, {
    key: CAR_FORM_MODAL_KEY,
    title: isEdit ? "Edit mobil" : "Tambah mobil",
    size: "xl",
    footer: "custom",
    footerNode: createCarFormFooter(runtime),
    panelId: "slrc_car_form_modal_section",
    rootClassName: `p-0 sm:p-4 ${LIVE_PREVIEW_ROOT_CLASS}`,
    panelClassName: "h-screen max-h-screen rounded-none sm:h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-2rem)] sm:!max-w-[900px] sm:rounded-[1.5rem] md:min-w-[900px]",
    bodyClassName: "modal-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6",
    headerId: "slrc_car_form_modal_header_section",
    bodyId: "slrc_car_form_modal_body_section",
    closeButtonId: "slrc_car_form_modal_close_button",
    onClose: () => setRuntime({ mode: "list", selectedCar: null, form: null, error: "", formStep: 1 }),
    preserveContentOnSameSignature: true,
    contentSignature: carFormModalSignature(runtime),
  });
  livePreview.mount(document.querySelector("#modal-root"));
  livePreview.update(runtime.form ?? (isEdit ? runtime.selectedCar : null));
}

function createCarFormFooter(runtime) {
  const currentStep = Number(runtime.formStep ?? 1);
  const saving = Boolean(runtime.saving);
  const footer = document.createElement("section");
  footer.id = "slrc_car_form_modal_footer_actions_section";
  footer.className = "flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between";

  const cancel = Button({
    label: "Batal",
    variant: "secondary",
    disabled: saving,
    onClick: () => dispatchCarFormEvent("seller-car-form:cancel"),
  });
  cancel.id = "slrc_cancel_car_button";

  const actions = document.createElement("section");
  actions.id = "slrc_car_form_modal_footer_step_actions_section";
  actions.className = "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end";

  const back = Button({
    label: "Kembali",
    variant: "secondary",
    disabled: saving || currentStep === 1,
    onClick: () => {
      scrollCarFormModalToTop();
      dispatchCarFormEvent("seller-car-form:previous");
      requestAnimationFrame(scrollCarFormModalToTop);
    },
  });
  back.id = "slrc_car_form_back_button";
  back.prepend(createIcon("arrowLeft", { className: "h-4 w-4" }));
  setFooterButtonVisibility(back, currentStep !== 1);

  const next = Button({
    label: "Lanjut",
    disabled: saving,
    onClick: () => {
      scrollCarFormModalToTop();
      dispatchCarFormEvent("seller-car-form:next");
      requestAnimationFrame(scrollCarFormModalToTop);
    },
  });
  next.id = "slrc_car_form_next_button";
  next.append(createIcon("arrowRight", { className: "h-4 w-4" }));
  setFooterButtonVisibility(next, currentStep !== 3);

  const submit = Button({
    label: saving ? "Menyimpan..." : "Simpan mobil",
    disabled: saving,
    onClick: () => dispatchCarFormEvent("seller-car-form:submit"),
  });
  submit.id = "slrc_car_form_submit_button";
  submit.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  setFooterButtonVisibility(submit, currentStep === 3);

  actions.append(back, next, submit);
  footer.append(cancel, actions);
  return footer;
}

function dispatchCarFormEvent(name) {
  document.querySelector("#slrc_car_form_section")?.dispatchEvent(new Event(name));
}

function scrollCarFormModalToTop() {
  document.querySelector("#slrc_car_form_modal_body_section")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

function setFooterButtonVisibility(button, visible) {
  button.hidden = !visible;
  button.style.display = visible ? "" : "none";
  button.setAttribute("aria-hidden", visible ? "false" : "true");
}

function closeCarFormModal() {
  livePreview?.destroy();
  livePreview = null;
  livePreviewKey = "";
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === CAR_FORM_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

/**
 * Semua mobil seller untuk halaman Katalog. Server membatasi satu permintaan
 * paling banyak 100 mobil (ListCarsRequest), jadi halaman berikutnya diambil
 * sampai jumlahnya sama dengan meta.total. Dulu Katalog hanya meminta 24
 * mobil, sehingga mobil ke-25 dan seterusnya tidak pernah tampil.
 */
export async function loadAllSellerCars(options = {}) {
  const first = await carsResource.sellerList({ limit: SELLER_CARS_PAGE_LIMIT, page: 1 }, options);
  let cars = Array.isArray(first?.cars) ? first.cars : [];
  const total = Number(first?.meta?.total ?? cars.length);
  let page = 1;
  while (cars.length < total && page < 50) {
    page += 1;
    const next = await carsResource.sellerList({ limit: SELLER_CARS_PAGE_LIMIT, page }, options);
    if (!Array.isArray(next?.cars) || !next.cars.length) {
      break;
    }
    cars = cars.concat(next.cars);
  }
  return { ...first, cars, meta: { ...(first?.meta ?? {}), page: 1, limit: cars.length, total } };
}

export function markOfflineBookedCarReservedLocally(car) {
  if (!car?.id) {
    return null;
  }

  // Booking Fee offline dicatat: mobil Dipesan sampai pelunasan.
  return syncBusinessListing({ ...car, listing_status: "reserved" }, {
    primaryRole: "",
    source: "seller-cars:offline-booking-reserved",
  });
}

export function preserveOfflineBookedCarStatus(fresh, car) {
  if (!Array.isArray(fresh?.cars) || !car?.id) {
    return fresh;
  }

  return {
    ...fresh,
    cars: fresh.cars.map((item) => String(item?.id) === String(car.id)
      ? { ...item, listing_status: "reserved" }
      : item),
  };
}

export function showOfflineBookingRefreshWarning() {
  setRuntime({ notice: OFFLINE_BOOKING_REFRESH_WARNING });
}

function openOfflineBookingModal(car) {
  if (!sellerTransactionService.canCreateOfflineBooking(car)) {
    return;
  }
  if (!Number.isSafeInteger(Number(car.dp_amount)) || Number(car.dp_amount) <= 0) {
    showToast("Isi Booking Fee yang valid pada listing mobil terlebih dahulu.", { type: "error" });
    return;
  }

  const content = SellerOfflineBookingForm({
    car,
    onCancel: closeOfflineBookingModal,
    onSubmit: async (payload) => {
      if (!sellerTransactionService.canCreateOfflineBooking(car)) {
        throw new Error("Hanya pemilik showroom yang dapat mencatat booking untuk mobil published.");
      }
      const transaction = await sellerTransactionService.createOfflineBooking(payload);
      if (!transaction?.id) {
        throw new Error("Respons booking offline tidak memuat transaksi.");
      }
      syncBusinessTransaction(transaction, {
        primaryRole: "seller",
        source: "seller-cars:offline-booking",
      });
      markOfflineBookedCarReservedLocally(car);
      closeOfflineBookingModal();
      showToast("Booking dan pembayaran offline berhasil dicatat.", { type: "success" });
      void loadAllSellerCars().then((fresh) => {
        if (appStore.get("app.currentRoute.name", "") === "seller.cars") {
          appStore.patchState("working.sellerCars.cars", {
            data: preserveOfflineBookedCarStatus(fresh, car),
            hydratedAt: Date.now(),
          }, "seller-cars:offline-booking-refresh");
        }
      }).catch(() => {
        if (appStore.get("app.currentRoute.name", "") === "seller.cars") {
          showOfflineBookingRefreshWarning();
        }
      });
    },
  });
  openModal(content, {
    key: OFFLINE_BOOKING_MODAL_KEY,
    title: "Booking Offline",
    size: "lg",
    footer: null,
    panelId: "slrc_offline_booking_modal",
  });
}

function closeOfflineBookingModal() {
  if (appStore.get("ui.modal.key", "") === OFFLINE_BOOKING_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function carFormModalSignature(runtime) {
  return [
    runtime.mode,
    runtime.selectedCar?.id ?? "new",
    runtime.saving ? "saving" : "idle",
    runtime.error ?? "",
    runtime.formStep ?? 1,
  ].join("|");
}

async function saveCar(payload, router) {
  const runtime = runtimeState();
  const isEdit = runtime.mode === "edit" && runtime.selectedCar?.id;
  setRuntime({ saving: true, error: "", notice: "" });

  try {
    const car = isEdit
      ? await carsResource.sellerUpdate(runtime.selectedCar.id, payload)
      : await carsResource.sellerCreate(payload);
    upsertCarInWorkingList(car);
    closeCarFormModal();
    setRuntime({ mode: "list", selectedCar: null, form: null, saving: false, error: "", notice: "Mobil berhasil disimpan.", formStep: 1 });
    showToast(isEdit ? "Mobil berhasil diperbarui." : "Mobil berhasil ditambahkan.", { type: "success" });
    if (!isEdit && car?.id) {
      router?.navigate("/seller/cars/" + car.id + "/images?openUpload=1");
    }
  } catch (error) {
    const message = apiErrorMessage(error, "Mobil gagal disimpan.");
    setRuntime({
      saving: false,
      error: message,
    });
    showToast(message, { type: "error" });
  }
}

async function archiveCar(car) {
  if (!car?.id) {
    return;
  }
  const confirmed = await confirmDialog({
    title: "Keluarkan dari Listing",
    message: "Mobil ini akan disembunyikan dari katalog publik. Anda bisa memunculkannya lagi kapan saja lewat form edit. Lanjutkan?",
    confirmLabel: "Keluarkan",
    key: `slrc-archive-car-${car.id}`,
  });
  if (!confirmed) {
    return;
  }

  setRuntime({ archivingId: car.id, error: "", notice: "" });

  try {
    const archived = await carsResource.sellerArchive(car.id);
    upsertCarInWorkingList({ ...car, ...archived, listing_status: "archived" });
    setRuntime({ archivingId: null, notice: "Mobil berhasil diarsipkan." });
    showToast("Mobil berhasil diarsipkan.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Mobil gagal diarsipkan.";
    setRuntime({
      archivingId: null,
      error: message,
    });
    showToast(message, { type: "error" });
  }
}

function upsertCarInWorkingList(car) {
  const current = sellerState.working("sellerCars", "cars", { cars: [] }) ?? { cars: [] };
  const cars = current.cars ?? [];
  const exists = cars.some((item) => item.id === car.id);
  const nextCars = exists
    ? cars.map((item) => (item.id === car.id ? { ...item, ...car } : item))
    : [car, ...cars];

  const next = {
    ...current,
    cars: nextCars,
  };

  appStore.patchState("working.sellerCars.cars", {
    data: next,
    hydratedAt: Date.now(),
  }, "seller:cars-upsert");
  syncBusinessListing(car, {
    primaryRole: "seller",
    source: "seller:cars-snapshot",
  });
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:cars-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:cars-runtime");
}

function setFormState(form) {
  livePreview?.update(form);
  appStore.patchState(`runtime.${RUNTIME_KEY}.form`, form, "seller:cars-form");
}

function filterCars(cars = [], filters = {}) {
  const keyword = String(filters.keyword ?? "").trim().toLowerCase();
  const status = String(filters.status ?? "").trim().toLowerCase();

  return cars.filter((car) => {
    if (status && String(car.listing_status ?? "").toLowerCase() !== status) {
      return false;
    }

    if (!keyword) {
      return true;
    }

    return [
      car.brand_name,
      car.model_name,
      car.sub_model_name,
      car.license_plate_number,
      car.primary_color,
      car.transmission,
      car.location_name,
      car.listing_status,
    ].filter(Boolean).join(" ").toLowerCase().includes(keyword);
  });
}

function paginate(items = [], pagination = {}) {
  const pageSize = allowedPageSize(pagination.pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = clampPage(Number(pagination.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
  };
}

function createCarsPagination({ page, pageSize, totalItems, totalPages }) {
  const section = document.createElement("nav");
  section.id = "slrc_pagination_section";
  section.className = "slrcat-pages";
  section.setAttribute("aria-label", "Halaman daftar mobil");

  const meta = document.createElement("div");
  meta.className = "slrcat-pages-meta";
  const label = textNode("p", "", paginationLabel({ page, pageSize, totalItems, totalPages }));
  label.id = "slrc_pagination_label";
  const sizeWrap = document.createElement("label");
  sizeWrap.className = "slrcat-pages-size";
  const sizeSelect = document.createElement("select");
  sizeSelect.id = "slrc_rows_per_page_input";
  PAGE_SIZES.forEach((option) => {
    const node = document.createElement("option");
    node.value = String(option);
    node.textContent = String(option);
    node.selected = Number(option) === Number(pageSize);
    sizeSelect.append(node);
  });
  sizeSelect.addEventListener("change", () => {
    setRuntime({ pagination: { page: 1, pageSize: Number(sizeSelect.value) } });
  });
  sizeWrap.append(document.createTextNode("Tampilkan"), sizeSelect, document.createTextNode("per halaman"));
  meta.append(label, sizeWrap);
  section.append(meta);

  if (totalPages > 1) {
    const controls = document.createElement("div");
    controls.id = "slrc_pagination_controls_section";
    controls.className = "slrcat-pager";
    controls.append(pageButton({
      id: "slrc_pagination_previous_button",
      icon: "arrowLeft",
      ariaLabel: "Halaman sebelumnya",
      disabled: page <= 1,
      onClick: () => changePage(page - 1),
    }));
    pageWindow(page, totalPages).forEach((item) => {
      if (item === "...") {
        controls.append(textNode("span", "slrcat-page-gap", "..."));
        return;
      }
      controls.append(pageButton({
        id: item === page ? `slrc_pagination_page_current_${item}` : `slrc_pagination_page_button_${item}`,
        label: String(item),
        ariaLabel: `Halaman ${item}`,
        current: item === page,
        // Halaman yang sedang tampil tidak dinonaktifkan supaya fokus
        // keyboard bisa tetap di situ setelah pindah halaman.
        onClick: item === page ? null : () => changePage(item),
      }));
    });
    controls.append(pageButton({
      id: "slrc_pagination_next_button",
      icon: "arrowRight",
      ariaLabel: "Halaman berikutnya",
      disabled: page >= totalPages,
      onClick: () => changePage(page + 1),
    }));
    section.append(controls);
  }

  return section;
}

function changePage(page) {
  const current = runtimeState().pagination ?? DEFAULT_RUNTIME.pagination;
  setRuntime({
    pagination: {
      ...current,
      page,
    },
  });
  document.querySelector("#slrc_list_section")?.scrollIntoView({ block: "start", behavior: "auto" });
}

function pageButton({ id, label = "", icon = "", ariaLabel = "", disabled = false, current = false, onClick = null }) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.disabled = disabled;
  button.className = current ? "slrcat-page is-current" : "slrcat-page";
  if (current) {
    button.setAttribute("aria-current", "page");
  }
  if (ariaLabel) {
    button.setAttribute("aria-label", ariaLabel);
  }
  if (icon) {
    button.append(createIcon(icon));
  }
  if (label) {
    button.append(document.createTextNode(label));
  }
  if (onClick) {
    button.addEventListener("click", onClick);
  }
  return button;
}

function pageWindow(page, totalPages) {
  if (totalPages <= 9) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [1, 2];
  const start = Math.max(3, page - 1);
  const end = Math.min(totalPages - 2, page + 1);

  if (start > 3) {
    items.push("...");
  }

  for (let item = start; item <= end; item += 1) {
    items.push(item);
  }

  if (end < totalPages - 2) {
    items.push("...");
  }

  [totalPages - 1, totalPages].forEach((item) => {
    if (!items.includes(item)) {
      items.push(item);
    }
  });

  return items;
}

function paginationLabel({ page, pageSize, totalItems, totalPages }) {
  if (!totalItems) {
    return `Halaman ${page} dari ${totalPages}`;
  }

  const from = ((page - 1) * pageSize) + 1;
  const to = Math.min(page * pageSize, totalItems);
  return `${from}-${to} dari ${totalItems} mobil`;
}

function allowedPageSize(value) {
  const normalized = Number(value);
  return PAGE_SIZES.includes(normalized) ? normalized : PAGE_SIZES[0];
}

function clampPage(page, totalPages) {
  if (!Number.isFinite(page)) {
    return 1;
  }

  return Math.max(1, Math.min(Math.trunc(page), totalPages));
}

function emptyCarForm(defaultLocation = null) {
  return {
    brand_name: "",
    model_name: "",
    license_plate_number: null,
    sub_model_name: null,
    primary_color: null,
    secondary_color: null,
    color_variation: null,
    document_type: "new",
    transmission: null,
    fuel_type: null,
    location_name: defaultLocation,
    registration_date: null,
    engine_number: null,
    chassis_number: null,
    engine_capacity_cc: null,
    battery_capacity_kwh: null,
    electric_range_km: null,
    mileage_km: null,
    seat_count: null,
    previous_owner_count: null,
    has_service_book: null,
    key_count: null,
    stock: 1,
    price_cash: null,
    dp_amount: null,
    price_discount: null,
    price_credit: null,
    youtube_url: null,
    description: null,
    listing_status: "draft",
    inspection_summary_status: "not_checked",
  };
}

function carToForm(car) {
  return {
    ...emptyCarForm(),
    brand_name: car?.brand_name ?? "",
    model_name: car?.model_name ?? "",
    license_plate_number: car?.license_plate_number ?? null,
    sub_model_name: car?.sub_model_name ?? null,
    primary_color: car?.primary_color ?? null,
    secondary_color: car?.secondary_color ?? null,
    color_variation: car?.color_variation ?? null,
    document_type: car?.document_type ?? "new",
    transmission: car?.transmission ?? null,
    fuel_type: car?.fuel_type ?? null,
    location_name: car?.location_name ?? null,
    registration_date: car?.registration_date ?? null,
    engine_number: car?.engine_number ?? null,
    chassis_number: car?.chassis_number ?? null,
    engine_capacity_cc: car?.engine_capacity_cc ?? null,
    battery_capacity_kwh: car?.battery_capacity_kwh ?? null,
    electric_range_km: car?.electric_range_km ?? null,
    mileage_km: car?.mileage_km ?? null,
    seat_count: car?.seat_count ?? null,
    previous_owner_count: car?.previous_owner_count ?? null,
    has_service_book: car?.has_service_book ?? null,
    key_count: car?.key_count ?? null,
    stock: car?.stock ?? 1,
    price_cash: car?.price_cash ?? null,
    dp_amount: car?.dp_amount ?? null,
    price_discount: car?.price_discount ?? null,
    price_credit: car?.price_credit ?? null,
    youtube_url: car?.youtube_url ?? null,
    description: car?.description ?? null,
    listing_status: car?.listing_status ?? "draft",
    inspection_summary_status: car?.inspection_summary_status ?? "not_checked",
  };
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
