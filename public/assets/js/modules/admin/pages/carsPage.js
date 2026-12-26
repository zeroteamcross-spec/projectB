import { createPageLifecycle } from "../../../core/lifecycle.js";
import { carsResource } from "../../../resources/carsResource.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessListing } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminMasterService } from "../services/adminMasterService.js";
import { adminCarsBackgroundLoader } from "../services/adminCarsBackgroundLoader.js";
import { adminShowroomFilterService } from "../services/adminShowroomFilterService.js";
import { SellerCarForm } from "../../seller/components/sellerCarForm.js";
import { AdminCarsList } from "../components/adminCarsList.js";
import { AdminFilterBar, AdminPage, AdminPageHeader, AdminStats, adminAction, adminPagerFor } from "../components/adminUi.js";

const RUNTIME_KEY = "adminCars";
const CAR_FORM_MODAL_KEY = "admin-cars-form-modal";
const MARK_SOLD_EXTERNAL_MODAL_KEY = "admin-cars-mark-sold-external-modal";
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
    showroomId: "",
  },
  pagination: {
    page: 1,
    pageSize: 10,
  },
  formStep: 1,
  markSoldExternal: null,
};

export function AdminCarsPage() {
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
        if (action !== "admin:cars-form") {
          render(root, router);
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      closeCarFormModal();
      closeMarkSoldExternalModal();
      unsubscribe = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, router) {
  if (!root) {
    return;
  }

  const carsPayload = resolveCarsPayload();
  const cars = carsPayload?.cars ?? [];
  const masterPayload = appStore.get("working.adminCars.masterBrand.data", null)
    ?? appStore.get("snapshot.admin.masterBrand.data", null)
    ?? adminMasterService.normalizeMaster(null);
  const brandMaster = adminMasterService.normalizeMaster(masterPayload);
  const brandOptions = brandMaster?.data?.brands ?? [];
  const showroomOptions = adminShowroomFilterService.options(cars);
  const runtime = runtimeState();
  const isForm = runtime.mode === "create" || runtime.mode === "edit";
  const filteredCars = filterCars(cars, runtime.filters);
  const pagination = paginate(filteredCars, runtime.pagination);

  const notice = message("green", runtime.notice);
  notice.id = "adcars_notice_section";
  const error = message("red", runtime.error);
  error.id = "adcars_error_section";
  error.hidden = !runtime.error || isForm;

  const body = AdminCarsList({
    cars: pagination.items,
    totalItems: filteredCars.length,
    onEdit: (car) => setRuntime({ mode: "edit", selectedCar: car, form: carToForm(car), error: "", notice: "", formStep: 1 }),
    onArchive: (car) => archiveCar(car),
    onImages: (car) => router?.navigate(`/admin/cars/${car.id}/images`),
    onInspection: (car) => router?.navigate(`/admin/cars/${car.id}/inspection`),
    onPreview: (car) => router?.navigate(`/admin/cars/${encodeURIComponent(car.id)}/preview`),
    onMarkSoldExternal: (car) => setRuntime({ markSoldExternal: { car, note: "", saving: false, error: "" } }),
    pager: createCarsPagination(pagination),
  });

  const layout = AdminPage({ id: "adcars_page_section", ds: "admin.cars.page" });
  layout.append(
    carsHero({ cars, filteredCars, isForm }),
    carsToolbar({ filters: runtime.filters, showrooms: showroomOptions }),
    notice,
    error,
    body
  );

  root.replaceChildren(layout);

  if (isForm) {
    openCarFormModal({ runtime, brandOptions });
  } else {
    closeCarFormModal();
  }

  if (runtime.markSoldExternal) {
    openMarkSoldExternalModal(runtime.markSoldExternal);
  } else {
    closeMarkSoldExternalModal();
  }

  startBackgroundLoad();
}

function openMarkSoldExternalModal(state) {
  const content = document.createElement("section");
  content.id = "adcars_mark_sold_external_modal_content_section";
  content.className = "grid min-w-0 gap-3";

  const carLabel = [state.car?.brand_name, state.car?.model_name, state.car?.sub_model_name].filter(Boolean).join(" ") || "Mobil";
  content.append(textNode("p", "text-xs leading-6 text-gray-600", `${carLabel} akan ditandai Terjual dan disembunyikan dari katalog publik. Jelaskan alasannya (mis. laku lewat WhatsApp, transaksi langsung di showroom) untuk keperluan audit.`));

  const label = document.createElement("label");
  label.className = "grid gap-1.5 text-xs font-bold text-gray-700";
  label.textContent = "Keterangan";
  const textarea = document.createElement("textarea");
  textarea.id = "adcars_mark_sold_external_note_input";
  textarea.rows = 4;
  textarea.value = state.note ?? "";
  textarea.placeholder = "Contoh: Laku langsung ke pembeli di showroom pada 31 Agustus 2026, dibayar tunai.";
  textarea.className = "min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--pb-text)] outline-none transition duration-150 placeholder:text-[var(--pb-text-muted)] focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  textarea.addEventListener("input", () => {
    setRuntime({ markSoldExternal: { ...runtimeState().markSoldExternal, note: textarea.value } });
  });
  label.append(textarea);
  content.append(label);

  const error = message("red", state.error);
  error.id = "adcars_mark_sold_external_error_section";
  content.append(error);

  openModal(content, {
    key: MARK_SOLD_EXTERNAL_MODAL_KEY,
    title: "Tandai Terjual (Luar Sistem)",
    description: "Untuk mobil yang laku tanpa transaksi di aplikasi.",
    size: "md",
    footer: "custom",
    footerNode: markSoldExternalFooter(state),
    panelId: "adcars_mark_sold_external_modal_section",
    onClose: () => setRuntime({ markSoldExternal: null }),
    preserveContentOnSameSignature: true,
    contentSignature: [state.car?.id, state.saving ? "saving" : "idle", state.error ?? ""].join("|"),
  });
}

function markSoldExternalFooter(state) {
  const footer = document.createElement("section");
  footer.className = "flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end";

  const cancel = Button({ label: "Batal", variant: "secondary", disabled: state.saving, onClick: () => setRuntime({ markSoldExternal: null }) });
  cancel.id = "adcars_mark_sold_external_cancel_button";

  const submit = Button({
    label: state.saving ? "Menyimpan..." : "Tandai Terjual",
    disabled: state.saving,
    onClick: () => submitMarkSoldExternal(),
  });
  submit.id = "adcars_mark_sold_external_submit_button";

  footer.append(cancel, submit);
  return footer;
}

async function submitMarkSoldExternal() {
  const state = runtimeState().markSoldExternal;
  if (!state?.car?.id) {
    return;
  }

  const note = String(state.note ?? "").trim();
  if (note.length < 5) {
    setRuntime({ markSoldExternal: { ...state, error: "Keterangan minimal 5 karakter." } });
    return;
  }

  setRuntime({ markSoldExternal: { ...state, saving: true, error: "" } });

  try {
    const car = await carsResource.adminMarkSoldExternal(state.car.id, note);
    upsertCarInWorkingList(car);
    setRuntime({ markSoldExternal: null, notice: "Mobil berhasil ditandai terjual di luar sistem." });
    showToast("Mobil berhasil ditandai terjual di luar sistem.", { type: "success" });
  } catch (error) {
    const messageText = error?.message ?? "Mobil gagal ditandai terjual.";
    setRuntime({ markSoldExternal: { ...runtimeState().markSoldExternal, saving: false, error: messageText } });
    showToast(messageText, { type: "error" });
  }
}

function closeMarkSoldExternalModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === MARK_SOLD_EXTERNAL_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function openCarFormModal({ runtime, brandOptions }) {
  const isEdit = runtime.mode === "edit" && runtime.selectedCar?.id;
  const content = document.createElement("section");
  content.id = "adcars_car_form_modal_content_section";
  content.className = "grid min-w-0 gap-4";
  content.append(adminSellerSelector(runtime), SellerCarForm({
    car: isEdit ? runtime.selectedCar : null,
    draft: runtime.form,
    saving: runtime.saving,
    error: runtime.error,
    brandOptions,
    step: runtime.formStep ?? 1,
    showNavigation: false,
    onStepChange: (formStep) => setRuntime({ formStep }),
    onCancel: () => setRuntime({ mode: "list", selectedCar: null, form: null, error: "", formStep: 1 }),
    onChange: (form) => setFormState(form),
    onSubmit: (payload) => saveCar(payload),
  }));

  openModal(content, {
    key: CAR_FORM_MODAL_KEY,
    title: isEdit ? "Edit mobil" : "Tambah mobil",
    size: "xl",
    footer: "custom",
    footerNode: createCarFormFooter(runtime),
    panelId: "adcars_car_form_modal_section",
    rootClassName: "p-0 sm:p-4",
    panelClassName: "h-screen max-h-screen rounded-none sm:h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-2rem)] sm:!max-w-[900px] sm:rounded-[1.5rem] md:min-w-[900px]",
    bodyClassName: "modal-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6",
    headerId: "adcars_car_form_modal_header_section",
    bodyId: "adcars_car_form_modal_body_section",
    closeButtonId: "adcars_car_form_modal_close_button",
    onClose: () => setRuntime({ mode: "list", selectedCar: null, form: null, error: "", formStep: 1 }),
    preserveContentOnSameSignature: true,
    contentSignature: carFormModalSignature(runtime),
  });
}

function createCarFormFooter(runtime) {
  const currentStep = Number(runtime.formStep ?? 1);
  const saving = Boolean(runtime.saving);
  const footer = document.createElement("section");
  footer.id = "adcars_car_form_modal_footer_actions_section";
  footer.className = "flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between";

  const cancel = Button({
    label: "Batal",
    variant: "secondary",
    disabled: saving,
    onClick: () => dispatchCarFormEvent("seller-car-form:cancel"),
  });
  cancel.id = "adcars_cancel_car_button";

  const actions = document.createElement("section");
  actions.id = "adcars_car_form_modal_footer_step_actions_section";
  actions.className = "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end";

  const back = Button({
    label: "Kembali",
    variant: "secondary",
    disabled: saving || currentStep === 1,
    onClick: () => dispatchCarFormEvent("seller-car-form:previous"),
  });
  back.id = "adcars_car_form_back_button";
  back.prepend(createIcon("arrowLeft", { className: "h-4 w-4" }));
  setFooterButtonVisibility(back, currentStep !== 1);

  const next = Button({
    label: "Lanjut",
    disabled: saving,
    onClick: () => dispatchCarFormEvent("seller-car-form:next"),
  });
  next.id = "adcars_car_form_next_button";
  next.append(createIcon("arrowRight", { className: "h-4 w-4" }));
  setFooterButtonVisibility(next, currentStep !== 3);

  const submit = Button({
    label: saving ? "Menyimpan..." : "Simpan mobil",
    disabled: saving,
    onClick: () => dispatchCarFormEvent("seller-car-form:submit"),
  });
  submit.id = "adcars_car_form_submit_button";
  submit.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  setFooterButtonVisibility(submit, currentStep === 3);

  actions.append(back, next, submit);
  footer.append(cancel, actions);
  return footer;
}

function dispatchCarFormEvent(name) {
  document.querySelector("#slrc_car_form_section")?.dispatchEvent(new Event(name));
}

function setFooterButtonVisibility(button, visible) {
  button.hidden = !visible;
  button.style.display = visible ? "" : "none";
  button.setAttribute("aria-hidden", visible ? "false" : "true");
}

function closeCarFormModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === CAR_FORM_MODAL_KEY) {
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

function carsHero({ cars, filteredCars, isForm }) {
  const main = isForm
    ? adminAction({ id: "adcars_back_to_list_button", label: "Lihat list", icon: "list", variant: "netral", onClick: () => setRuntime({ mode: "list", selectedCar: null, form: null, error: "", formStep: 1 }) })
    : adminAction({ id: "adcars_add_car_button", label: "Tambah mobil", icon: "plus", variant: "ya", onClick: () => setRuntime({ mode: "create", selectedCar: null, form: emptyCarForm(), error: "", notice: "", formStep: 1 }) });
  const fragment = document.createDocumentFragment();
  const header = AdminPageHeader({
    id: "adcars_hero_section",
    title: isForm ? "Form listing mobil" : "Katalog Mobil",
    actions: [main],
  });
  header.dataset.ds = "admin.cars.hero";
  fragment.append(
    header,
    AdminStats({
      id: "adcars_summary_section",
      items: [
        { id: "adcars_summary_total_section", label: "Total", value: cars.length, icon: "car", tone: "brand" },
        { id: "adcars_summary_published_section", label: "Tersedia", value: cars.filter((car) => car.listing_status === "published").length, icon: "circleCheck", tone: "green" },
        { id: "adcars_summary_terjual_section", label: "Terjual", value: cars.filter((car) => car.listing_status === "sold" || car.listing_status === "view_sold").length, icon: "tag", tone: "violet" },
        // Jumlah "sesuai filter" sudah tertulis di judul daftar, jadi petak ini
        // dipakai untuk mobil yang dikeluarkan dari listing.
        { id: "adcars_summary_archived_section", label: "Dikeluarkan", value: cars.filter((car) => car.listing_status === "archived").length, icon: "folder", tone: "slate" },
      ],
    }),
  );
  return fragment;
}

function carsToolbar({ filters, showrooms = [] }) {
  const applyFilters = (values) => setRuntime({
    filters: { ...runtimeState().filters, keyword: values.keyword ?? "", status: values.status ?? "", showroomId: values.showroom_id ?? "" },
    pagination: { ...runtimeState().pagination, page: 1 },
  });
  const form = AdminFilterBar({
    id: "adcars_toolbar_section",
    ds: "admin.cars.toolbar",
    search: { id: "adcars_search_input", name: "keyword", value: filters.keyword ?? "", placeholder: "Cari brand, model, warna, atau lokasi" },
    selects: [
      {
        id: "adcars_status_filter_input",
        name: "status",
        label: "Status",
        value: filters.status ?? "",
        options: [
          { value: "", label: "Semua status" },
          { value: "draft", label: "Draft" },
          { value: "published", label: "Tersedia" },
          { value: "reserved", label: "Terkunci DP" },
          { value: "sold", label: "Terjual" },
          { value: "view_sold", label: "Terjual (Tampil)" },
          { value: "archived", label: "Dikeluarkan dari Listing" },
        ],
      },
      {
        id: "adcars_showroom_filter_input",
        name: "showroom_id",
        label: "Showroom",
        value: String(filters.showroomId ?? ""),
        options: [
          { value: "", label: "Semua showroom" },
          ...showrooms.map((showroom) => ({ value: String(showroom.id), label: showroom.name })),
        ],
      },
    ],
    applyId: "adcars_apply_filter_button",
    resetId: "adcars_reset_filter_button",
    onApply: applyFilters,
  });
  // Pilihan status dan showroom langsung berlaku, seperti sebelumnya.
  form.querySelectorAll("select").forEach((select) => select.addEventListener("change", () => form.requestSubmit()));
  return form;
}

async function saveCar(payload) {
  const runtime = runtimeState();
  const isEdit = runtime.mode === "edit" && runtime.selectedCar?.id;
  const sellerUserId = Number(isEdit
    ? runtime.selectedCar.seller_user_id ?? 0
    : runtime.form?.seller_user_id ?? 0);
  if (!sellerUserId) {
    setRuntime({ error: "Pilih showroom terlebih dahulu." });
    showToast("Pilih showroom terlebih dahulu.", { type: "error" });
    return;
  }
  setRuntime({ saving: true, error: "", notice: "" });

  try {
    const adminPayload = {
      ...payload,
      seller_user_id: sellerUserId,
      showroom_id: isEdit
        ? runtime.selectedCar.showroom_id ?? null
        : runtime.form?.showroom_id ?? null,
    };
    const car = isEdit
      ? await carsResource.adminUpdate(runtime.selectedCar.id, adminPayload)
      : await carsResource.adminCreate(adminPayload);
    upsertCarInWorkingList(car);
    closeCarFormModal();
    setRuntime({ mode: "list", selectedCar: null, form: null, saving: false, error: "", notice: "Mobil berhasil disimpan.", formStep: 1 });
    showToast(isEdit ? "Mobil berhasil diperbarui." : "Mobil berhasil ditambahkan.", { type: "success" });
  } catch (error) {
    const messageText = error?.message ?? "Mobil gagal disimpan.";
    setRuntime({
      saving: false,
      error: messageText,
    });
    showToast(messageText, { type: "error" });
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
    key: `adcars-archive-car-${car.id}`,
  });
  if (!confirmed) {
    return;
  }

  setRuntime({ archivingId: car.id, error: "", notice: "" });

  try {
    const archived = await carsResource.adminArchive(car.id);
    upsertCarInWorkingList({ ...car, ...archived, listing_status: "archived" });
    setRuntime({ archivingId: null, notice: "Mobil berhasil diarsipkan." });
    showToast("Mobil berhasil diarsipkan.", { type: "success" });
  } catch (error) {
    const messageText = error?.message ?? "Mobil gagal diarsipkan.";
    setRuntime({
      archivingId: null,
      error: messageText,
    });
    showToast(messageText, { type: "error" });
  }
}

function upsertCarInWorkingList(car) {
  if (!car?.id) {
    return;
  }
  const current = resolveCarsPayload();
  const cars = current.cars ?? [];
  const exists = cars.some((item) => item.id === car.id);
  const nextCars = exists
    ? cars.map((item) => (item.id === car.id ? { ...item, ...car } : item))
    : [car, ...cars];

  const next = {
    ...current,
    cars: nextCars,
  };

  appStore.patchState("working.adminCars.cars", {
    data: next,
    hydratedAt: Date.now(),
  }, "admin:cars-upsert");
  syncBusinessListing(car, {
    primaryRole: "admin",
    source: "admin:cars-snapshot",
  });
}

function resolveCarsPayload() {
  return largestCarsPayload([
    appStore.get("working.adminCars.cars.data", null),
    appStore.get("snapshot.admin.cars.data", null),
    appStore.get("working.adminDashboard.cars.data", null),
  ]) ?? { cars: [] };
}

function largestCarsPayload(payloads = []) {
  return payloads
    .filter(Boolean)
    .sort((left, right) => normalizeCarsPayload(right).length - normalizeCarsPayload(left).length)[0] ?? null;
}

function normalizeCarsPayload(payload) {
  if (Array.isArray(payload)) {
    return payload.filter(Boolean);
  }
  if (Array.isArray(payload?.cars)) {
    return payload.cars.filter(Boolean);
  }
  if (Array.isArray(payload?.data?.cars)) {
    return payload.data.cars.filter(Boolean);
  }
  return [];
}

function adminSellerSelector(runtime) {
  const usersPayload = appStore.get("working.adminCars.users.data", null)
    ?? appStore.get("snapshot.admin.users.data", null)
    ?? appStore.get("working.adminUsers.users.data", null)
    ?? { users: [] };
  const sellers = normalizeUsers(usersPayload).filter((user) => user.role === "seller");
  const selectedSellerId = String(runtime.form?.seller_user_id ?? runtime.selectedCar?.seller_user_id ?? "");
  const isEdit = runtime.mode === "edit" && Boolean(runtime.selectedCar?.id);

  const section = document.createElement("section");
  section.id = "adcars_seller_selector_section";
  section.className = "grid gap-2 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] p-4";

  const label = document.createElement("label");
  label.className = "grid gap-1.5 text-xs font-bold text-gray-700";
  label.textContent = "Showroom";

  const select = document.createElement("select");
  select.id = "adcars_seller_user_id_input";
  select.disabled = isEdit;
  select.className = "min-h-11 min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--pb-text)] outline-none transition duration-150 focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-70";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = sellers.length ? "Pilih showroom" : "Showroom belum tersedia di preload users";
  placeholder.selected = !selectedSellerId;
  select.append(placeholder);

  sellers.forEach((seller) => {
    const option = document.createElement("option");
    option.value = String(seller.id);
    const isSelectedListingOwner = isEdit && String(seller.id) === selectedSellerId;
    const showroomName = isSelectedListingOwner
      ? runtime.selectedCar?.showroom_name || seller.showroom?.name
      : seller.showroom?.name;
    option.textContent = showroomName || "Nama showroom tidak tersedia";
    option.selected = String(seller.id) === selectedSellerId;
    select.append(option);
  });

  select.addEventListener("change", () => {
    const seller = sellers.find((item) => String(item.id) === select.value);
    setRuntime({
      form: {
        ...(runtimeState().form ?? emptyCarForm()),
        seller_user_id: select.value ? Number(select.value) : null,
        showroom_id: seller?.showroom?.id ?? seller?.showroom_id ?? null,
        location_name: seller?.showroom?.city_name ?? null,
      },
      error: "",
    });
  });

  const helper = document.createElement("p");
  helper.className = "text-[10px] font-semibold leading-5 text-[var(--pb-brand-secondary)]";
  helper.textContent = isEdit
    ? "Showroom pemilik listing dikunci dan tidak dapat diubah saat edit."
    : "Wajib dipilih agar listing admin tercatat sebagai milik showroom yang benar.";

  label.append(select);
  section.append(label, helper);
  return section;
}

function normalizeUsers(payload) {
  if (Array.isArray(payload)) {
    return payload.filter(Boolean);
  }
  if (Array.isArray(payload?.users)) {
    return payload.users.filter(Boolean);
  }
  if (Array.isArray(payload?.data?.users)) {
    return payload.data.users.filter(Boolean);
  }
  return [];
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "admin:cars-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "admin:cars-runtime");
}

function setFormState(form) {
  const current = runtimeState().form ?? {};
  appStore.patchState(`runtime.${RUNTIME_KEY}.form`, {
    ...form,
    seller_user_id: current.seller_user_id ?? form?.seller_user_id ?? null,
    showroom_id: current.showroom_id ?? form?.showroom_id ?? null,
  }, "admin:cars-form");
}

function filterCars(cars = [], filters = {}) {
  const keyword = String(filters.keyword ?? "").trim().toLowerCase();
  const status = String(filters.status ?? "").trim().toLowerCase();
  const showroomId = String(filters.showroomId ?? "");

  return cars.filter((car) => {
    if (showroomId && String(car.showroom_id ?? "") !== showroomId) {
      return false;
    }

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
      car.seller?.name,
      car.showroom_name,
      car.seller_name,
    ].filter(Boolean).join(" ").toLowerCase().includes(keyword);
  });
}

function appendShowroomOptions(select, showrooms = [], selectedId = "") {
  const options = [["", "Semua showroom"], ...showrooms.map((showroom) => [showroom.id, showroom.name])];
  options.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    option.selected = String(value) === String(selectedId);
    select.append(option);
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

function createCarsPagination({ page, pageSize, totalItems }) {
  return adminPagerFor("adcars", {
    page,
    perPage: pageSize,
    totalItems,
    itemLabel: "mobil",
    pageSizeOptions: [10, 25, 50, 100],
    onPageChange: (nextPage) => changePage(nextPage),
    onPerPageChange: (nextSize) => setRuntime({ pagination: { page: 1, pageSize: Number(nextSize) } }),
  });
}

function changePage(page) {
  const current = runtimeState().pagination ?? DEFAULT_RUNTIME.pagination;
  setRuntime({
    pagination: {
      ...current,
      page,
    },
  });
}

function allowedPageSize(value) {
  const normalized = Number(value);
  return [10, 25, 50, 100].includes(normalized) ? normalized : 10;
}

function clampPage(page, totalPages) {
  if (!Number.isFinite(page)) {
    return 1;
  }

  return Math.max(1, Math.min(Math.trunc(page), totalPages));
}

function emptyCarForm() {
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
    location_name: null,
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
    seller_user_id: car?.seller_user_id ?? null,
    showroom_id: car?.showroom_id ?? null,
    brand_name: car?.brand_name ?? "",
    model_name: car?.model_name ?? "",
    license_plate_number: car?.license_plate_number ?? null,
    sub_model_name: car?.sub_model_name ?? null,
    primary_color: car?.primary_color ?? null,
    secondary_color: car?.secondary_color ?? null,
    color_variation: car?.color_variation ?? null,
    document_type: car?.document_type ?? "new",
    transmission: car?.transmission ?? null,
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
    price_discount: car?.price_discount ?? null,
    price_credit: car?.price_credit ?? null,
    dp_amount: car?.dp_amount ?? null,
    youtube_url: car?.youtube_url ?? null,
    description: car?.description ?? null,
    listing_status: car?.listing_status ?? "draft",
    inspection_summary_status: car?.inspection_summary_status ?? "not_checked",
  };
}

function message(color, text) {
  const node = document.createElement("p");
  const palette = color === "green"
    ? "border-[color-mix(in_srgb,var(--pb-success)_26%,white)] bg-[color-mix(in_srgb,var(--pb-success)_8%,white)] text-[color-mix(in_srgb,var(--pb-success)_84%,black)]"
    : "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
  node.className = `rounded-[1rem] border px-4 py-3 text-xs font-semibold ${palette}`;
  node.textContent = text ?? "";
  node.hidden = !text;
  return node;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}

function startBackgroundLoad() {
  if (adminCarsBackgroundLoader.status().running) {
    return;
  }

  adminCarsBackgroundLoader.ensure({ batchLimit: 100 }).catch((error) => {
    console.warn?.("Admin cars background load failed.", error);
  });
}
