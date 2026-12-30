import { apiErrorMessage } from "../../../core/apiClient.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { Input } from "../../../ui/primitives/input.js";
import { Badge } from "../../../ui/primitives/badge.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { sellerState } from "../state/sellerState.js";
import { SellerShowroomForm } from "../components/sellerShowroomForm.js";
import { SellerShowroomView, ShowroomPageHeader, ShowroomPill, ShowroomSectionCard } from "../components/sellerShowroomView.js";
import { SellerBranchSwitcher } from "../components/sellerBranchSwitcher.js";
import { ModalHeaderFormActions } from "../../../ui/composites/modalHeaderFormActions.js";

const FORM_ID = "slrsr_form_section";

const RUNTIME_KEY = "sellerShowroom";
const EDIT_MODAL_KEY = "seller-showroom-edit-modal";
// Nama kolom formulir Edit showroom (sellerShowroomForm.js) yang dibawa
// saat jendelanya digambar ulang.
const SHOWROOM_DRAFT_FIELDS = [
  "name", "city_name", "address", "phone_number",
  "bank_type", "bank_account_number", "bank_account_name",
  "icon_url", "header_logo_url", "header_color", "tab_title",
  // Sosial media: isian tetap ada bila simpan gagal (mis. link salah).
  "instagram_url", "facebook_url", "youtube_url", "tiktok_url",
];
const DEFAULT_RUNTIME = {
  editing: false,
  saving: false,
  uploadingIcon: false,
  uploadingLogo: false,
  error: "",
  iconUrlDraft: null,
  headerLogoUrlDraft: null,
  savingDomain: false,
  checkingAvailability: false,
  checkingDns: false,
  domainError: "",
  domainAvailability: null,
};

const CUSTOM_DOMAIN_STATUS_LABEL = {
  pending_dns: "Menunggu DNS",
  verified: "DNS Terverifikasi, menunggu admin",
  active: "Aktif",
};

const CUSTOM_DOMAIN_STATUS_TONE = {
  pending_dns: "warn",
  verified: "info",
  active: "ok",
};

const CUSTOM_DOMAIN_AVAILABILITY_LABEL = {
  available: "Belum terdaftar",
  unavailable: "Tidak tersedia",
  unknown: "Belum dapat dipastikan",
  unsupported: "Ekstensi belum didukung",
};

const CUSTOM_DOMAIN_AVAILABILITY_VARIANT = {
  available: "success",
  unavailable: "danger",
  unknown: "warning",
  unsupported: "info",
};

// Draft ketikan domain SENGAJA di luar appStore (bukan runtime state) --
// appStore.subscribe() me-render ulang seluruh halaman (replaceChildren)
// pada perubahan apa pun, yang akan menghapus fokus & isi field di tengah
// mengetik kalau nilainya lewat store. Pola sama dipakai affiliateFormDraft
// di affiliatesModalPage.js.
let customDomainDraft = "";

export function SellerShowroomPage() {
  let root = null;
  let unsubscribe = null;
  let branchSwitcherWidget = null;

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
      unsubscribe = appStore.subscribe(() => render(root, router));
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      branchSwitcherWidget?.dispose?.();
      branchSwitcherWidget = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });

  function render(rootEl, router) {
    if (!rootEl) {
      return;
    }

    const snapshotShowroom = sellerState.snapshot("showroom", null);
    const showroom = sellerState.working("sellerShowroom", "showroom", snapshotShowroom);
    const snapshotBankMaster = sellerState.snapshot("masterBank", adminMasterService.normalizeBankMaster(null));
    const bankMaster = sellerState.working("sellerShowroom", "masterBank", snapshotBankMaster);
    const bankOptions = adminMasterService.normalizeBankMaster(bankMaster).data.banks;
    const snapshotLocationMaster = sellerState.snapshot("masterLocation", adminMasterService.normalizeLocationMaster(null));
    const workingLocationMaster = sellerState.working("sellerShowroom", "masterLocation", snapshotLocationMaster);
    const locationMaster = adminMasterService.normalizeLocationMaster(workingLocationMaster ?? snapshotLocationMaster);
    const cityOptions = locationMaster?.data?.cities ?? [];
    const runtime = runtimeState();

    const domainCard = showroom?.id
      ? applyDesignHook(customDomainCard(showroom, runtime, router), "seller.showroom.customDomain")
      : null;
    const body = applyDesignHook(SellerShowroomView({
      showroom,
      onEdit: () => setRuntime({ editing: true, error: "" }),
      extraCards: [domainCard],
      bankOptions,
    }), "seller.showroom.view");

    if (runtime.editing) {
      openShowroomEditModal({ showroom, bankOptions, cityOptions, runtime, router });
    } else {
      closeShowroomEditModal();
    }

    // Dibuat sekali saja (bukan tiap render) -- widget ini punya state
    // (fetch mineList()) sendiri, membuatnya ulang tiap kali appStore
    // berubah akan mengulang fetch dan membuatnya berkedip kosong lagi.
    branchSwitcherWidget ??= SellerBranchSwitcher();

    const layout = document.createElement("section");
    layout.id = "slrsr_page_section";
    layout.className = "slrs";
    layout.dataset.ds = "seller.showroom.page";
    layout.append(
      ShowroomPageHeader({ onHome: () => router?.navigate("/seller") }),
      branchSwitcherWidget.element,
      body,
    );

    rootEl.replaceChildren(layout);
  }
}

function openShowroomEditModal({ showroom, bankOptions, cityOptions, runtime, router }) {
  const modalBody = document.createElement("section");
  modalBody.id = "slrsr_edit_modal_content_section";
  modalBody.className = "grid min-w-0 gap-4";
  modalBody.dataset.ds = "seller.showroom.editModal";
  const typedDraft = typedShowroomDraft();
  const showroomDraft = (typedDraft || runtime.iconUrlDraft !== null || runtime.headerLogoUrlDraft !== null)
    ? {
      ...(showroom ?? {}),
      ...(typedDraft ?? {}),
      ...(runtime.iconUrlDraft !== null ? { icon_url: runtime.iconUrlDraft } : {}),
      ...(runtime.headerLogoUrlDraft !== null ? { header_logo_url: runtime.headerLogoUrlDraft } : {}),
    }
    : showroom;

  modalBody.append(applyDesignHook(SellerShowroomForm({
    showroom: showroomDraft,
    saving: runtime.saving,
    error: runtime.error,
    bankOptions,
    cityOptions,
    uploadingIcon: runtime.uploadingIcon,
    uploadingLogo: runtime.uploadingLogo,
    onUploadIcon: (file) => uploadBrandingIcon(file, showroom?.id ?? null),
    onUploadLogo: (file) => uploadBrandingLogo(file, showroom?.id ?? null),
    onSubmit: (payload) => saveShowroom(payload, router),
  }), "seller.showroom.form"));

  openModal(modalBody, {
    key: EDIT_MODAL_KEY,
    title: showroom ? "Edit showroom" : "Buat showroom",
    size: "xl",
    closeLabel: "Tutup",
    panelId: "slrsr_edit_modal_section",
    bodyId: "slrsr_edit_modal_body_section",
    headerId: "slrsr_edit_modal_header_section",
    // Batal/Simpan showroom live in the footer, so the default close (X)
    // button stays in the header.
    footerNode: () => ModalHeaderFormActions({
      formId: FORM_ID,
      idPrefix: "slrsr_edit_modal",
      submitLabel: "Simpan showroom",
      saving: runtime.saving,
      onCancel: () => closeModal(),
    }),
    onClose: () => setRuntime({ editing: false, error: "", iconUrlDraft: null, headerLogoUrlDraft: null }),
    preserveContentOnSameSignature: true,
    contentSignature: showroomModalSignature({ showroom, runtime }),
  });
}

/**
 * Isian yang sudah diketik di jendela Edit showroom tetapi belum disimpan.
 * Jendela ini digambar ulang saat unggah ikon/logo mulai dan selesai, saat
 * menyimpan, dan saat ada error; tanpa ini rekening bank, warna, judul tab,
 * dan isian lain kembali ke nilai tersimpan. Hanya dibaca selama jendela
 * ini masih terbuka, jadi membukanya lagi selalu mulai dari data tersimpan.
 */
export function typedShowroomDraft(doc = globalThis.document) {
  if (appStore.get("ui.modal", null)?.key !== EDIT_MODAL_KEY) {
    return null;
  }

  const form = doc?.getElementById?.(FORM_ID);
  if (!form || typeof form.querySelectorAll !== "function") {
    return null;
  }

  const draft = {};
  form.querySelectorAll("[name]").forEach((field) => {
    if (SHOWROOM_DRAFT_FIELDS.includes(field.name)) {
      draft[field.name] = String(field.value ?? "");
    }
  });
  return Object.keys(draft).length ? draft : null;
}

function closeShowroomEditModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === EDIT_MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function showroomModalSignature({ showroom, runtime }) {
  return [
    showroom?.id ?? "new",
    runtime.saving ? "saving" : "idle",
    runtime.uploadingIcon ? "uploading-icon" : "idle",
    runtime.uploadingLogo ? "uploading-logo" : "idle",
    runtime.iconUrlDraft ?? "",
    runtime.headerLogoUrlDraft ?? "",
    runtime.error ?? "",
  ].join("|");
}

async function uploadBrandingIcon(file, showroomId = null) {
  setRuntime({ uploadingIcon: true, error: "" });
  try {
    const asset = showroomId
      ? await showroomsResource.uploadBrandingIconFor(showroomId, file)
      : await showroomsResource.uploadBrandingIcon(file);
    const path = asset?.path ?? asset?.url ?? "";
    if (!path) throw new Error("Upload icon tidak mengembalikan path.");
    setRuntime({ uploadingIcon: false, iconUrlDraft: path });
    showToast("Icon showroom berhasil diupload.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Gagal upload icon showroom.";
    setRuntime({ uploadingIcon: false });
    showToast(message, { type: "error" });
  }
}

async function uploadBrandingLogo(file, showroomId = null) {
  setRuntime({ uploadingLogo: true, error: "" });
  try {
    const asset = showroomId
      ? await showroomsResource.uploadBrandingLogoFor(showroomId, file)
      : await showroomsResource.uploadBrandingLogo(file);
    const path = asset?.path ?? asset?.url ?? "";
    if (!path) throw new Error("Upload logo tidak mengembalikan path.");
    setRuntime({ uploadingLogo: false, headerLogoUrlDraft: path });
    showToast("Logo header showroom berhasil diupload.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Gagal upload logo header showroom.";
    setRuntime({ uploadingLogo: false });
    showToast(message, { type: "error" });
  }
}

async function saveShowroom(payload) {
  const existing = sellerState.working("sellerShowroom", "showroom", sellerState.snapshot("showroom", null));
  const isCreate = !existing;
  setRuntime({ saving: true, error: "" });

  try {
    // Cabang yang sudah ada (existing.id) selalu lewat updateBranch() dengan
    // id eksplisit -- mengedit showroom TIDAK BOLEH diam-diam menyasar
    // cabang lain kalau seller sempat pindah cabang aktif di tab lain.
    // Pembuatan showroom PERTAMA (belum ada existing sama sekali) tetap
    // lewat updateMine() (jalur create lama, tidak berubah).
    const showroom = existing?.id
      ? await showroomsResource.updateBranch(existing.id, payload)
      : await showroomsResource.updateMine(payload);
    appStore.patchState("working.sellerShowroom.showroom", {
      data: showroom,
      hydratedAt: Date.now(),
    }, "seller:showroom-saved");
    appStore.patchState("snapshot.seller.showroom", {
      data: showroom,
      fetchedAt: Date.now(),
      ttl: 120,
      version: "seller-showroom-v1",
      stale: false,
    }, "seller:showroom-snapshot");
    setRuntime({ editing: false, saving: false, error: "", iconUrlDraft: null, headerLogoUrlDraft: null });
    closeModal({ notify: false });
    showToast(isCreate ? "Showroom berhasil dibuat." : "Showroom berhasil diperbarui.", { type: "success" });
  } catch (error) {
    const message = apiErrorMessage(error, isCreate ? "Showroom gagal dibuat." : "Showroom gagal diperbarui.");
    setRuntime({
      saving: false,
      error: message,
    });
    showToast(message, { type: "error" });
  }
}

/**
 * Backlog #7: showroom mendaftarkan domain sendiri. URL di domain custom
 * tetap menyertakan slug (mis. www.tokomobiljaya.com/toko-mobil-jaya/...),
 * jadi kartu ini murni pendaftaran + status -- tidak ada perubahan navigasi
 * apa pun di SPA. Siklusnya: pending_dns (baru daftar) -> verified (DNS
 * sudah dicek otomatis, benar mengarah ke server) -> active (ADMIN sudah
 * menyiapkan nginx/SSL manual dan menekan Aktifkan).
 */
function customDomainCard(showroom, runtime, router) {
  const status = showroom.custom_domain_status;
  // Domain Custom termasuk fitur paket (Master Harga). Server yang memutuskan
  // (custom_domain_allowed); tanpa nilai itu dianggap termasuk.
  if (showroom.custom_domain_allowed === false) {
    return lockedCustomDomainCard(showroom, runtime, router);
  }
  const { card: frame, body: card } = ShowroomSectionCard({
    id: "slrsr_custom_domain_card",
    icon: "globe",
    title: "Domain Custom",
    aside: status ? ShowroomPill(CUSTOM_DOMAIN_STATUS_LABEL[status] ?? status, CUSTOM_DOMAIN_STATUS_TONE[status] ?? "info") : null,
  });

  if (runtime.domainError) {
    const errorNode = document.createElement("div");
    errorNode.className = "slrs-error";
    errorNode.textContent = runtime.domainError;
    card.append(errorNode);
  }

  if (!showroom.custom_domain) {
    const form = document.createElement("form");
    form.className = "slrs-domain-form";
    const field = Input({
      id: "slrsr_custom_domain_input",
      name: "domain",
      label: "Domain Anda",
      value: customDomainDraft,
      placeholder: "www.tokomobiljaya.com",
    });
    field.classList.add("min-w-0");
    form.append(field);

    const submit = Button({
      id: "slrsr_custom_domain_submit_button",
      label: runtime.savingDomain ? "Menyimpan..." : "Daftarkan Domain",
      disabled: runtime.savingDomain || runtime.checkingAvailability,
      onClick: () => form.requestSubmit(),
    });
    submit.type = "submit";

    const availabilityButton = Button({
      id: "slrsr_custom_domain_availability_button",
      label: runtime.checkingAvailability ? "Memeriksa..." : "Cek Ketersediaan",
      variant: "ghost",
      disabled: runtime.savingDomain || runtime.checkingAvailability,
      onClick: () => checkCustomDomainAvailabilityAction(
        showroom.id,
        String(new FormData(form).get("domain") ?? "").trim(),
      ),
    });
    availabilityButton.type = "button";
    // Tombol utama kartu ini adalah "Daftarkan Domain".
    availabilityButton.classList.add("slrs-btn-quiet");
    form.append(availabilityButton, submit);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const domain = String(new FormData(form).get("domain") ?? "").trim();
      saveCustomDomain(showroom.id, domain);
    });
    // Disimpan ke variabel modul (customDomainDraft), BUKAN setRuntime() --
    // menulis ke appStore di sini akan memicu render ulang seluruh halaman
    // pada tiap ketikan dan menghapus fokus/isi field itu sendiri.
    form.addEventListener("input", () => {
      customDomainDraft = String(new FormData(form).get("domain") ?? "");
    });

    card.append(form);

    const availability = availabilityForDraft(runtime.domainAvailability);
    if (availability) {
      const availabilityNode = document.createElement("div");
      availabilityNode.className = "slrs-availability";
      availabilityNode.append(
        Badge({
          label: CUSTOM_DOMAIN_AVAILABILITY_LABEL[availability.status] ?? "Status domain",
          variant: CUSTOM_DOMAIN_AVAILABILITY_VARIANT[availability.status] ?? "default",
        }),
        textNode("p", "", availability.message),
      );
      card.append(availabilityNode);
    }

    return frame;
  }

  const info = document.createElement("div");
  info.className = "grid gap-2";
  const domainName = document.createElement("p");
  domainName.className = "slrs-domain-name";
  domainName.append(createIcon("globe"), document.createTextNode(showroom.custom_domain));
  info.append(domainName);

  if (status === "pending_dns") {
    info.append(textNode(
      "p",
      "slrs-sec-note",
      `Arahkan A record domain Anda ke ${window.__PROJECTB_CUSTOM_DOMAIN_SERVER_IP__ || "IP server kami"}, lalu klik Cek DNS.`
    ));
  } else if (status === "verified") {
    info.append(textNode("p", "slrs-sec-note", "DNS sudah benar. Menunggu admin menyiapkan sertifikat & mengaktifkan domain ini."));
  } else if (status === "active" && showroom.slug) {
    info.append(textNode("p", "slrs-sec-note", `Aktif di: https://${showroom.custom_domain}/${showroom.slug}`));
  }
  card.append(info);

  const actions = document.createElement("div");
  actions.className = "slrs-domain-actions";

  if (status !== "active") {
    actions.append(Button({
      id: "slrsr_custom_domain_check_button",
      label: runtime.checkingDns ? "Memeriksa..." : "Cek DNS",
      disabled: runtime.checkingDns,
      onClick: () => checkCustomDomainDnsAction(showroom.id),
    }));
  }

  actions.append(Button({
    id: "slrsr_custom_domain_remove_button",
    label: "Cabut Domain",
    variant: "tidak",
    onClick: () => removeCustomDomainAction(showroom.id),
  }));

  card.append(actions);

  return frame;
}

/**
 * Paket showroom tidak termasuk Domain Custom: domain tidak bisa didaftarkan
 * atau diperiksa, dan domain yang sudah aktif tidak dipakai (pengunjungnya
 * diarahkan ke halaman showroom di carlynk.id). Domain yang sudah terdaftar
 * tetap bisa dicabut.
 */
function lockedCustomDomainCard(showroom, runtime, router) {
  const { card: frame, body: card } = ShowroomSectionCard({
    id: "slrsr_custom_domain_card",
    icon: "globe",
    title: "Domain Custom",
    aside: ShowroomPill("Tidak termasuk paket", "warn"),
  });

  if (runtime.domainError) {
    const errorNode = document.createElement("div");
    errorNode.className = "slrs-error";
    errorNode.textContent = runtime.domainError;
    card.append(errorNode);
  }

  const info = document.createElement("div");
  info.id = "slrsr_custom_domain_locked_info";
  info.className = "grid gap-2";
  const planName = String(showroom.selected_plan_name ?? "").trim();
  info.append(textNode(
    "p",
    "slrs-sec-note",
    `${planName ? `Paket ${planName}` : "Paket Anda"} tidak termasuk Domain Custom. Ganti ke paket yang termasuk Domain Custom untuk memakai domain sendiri.`,
  ));
  if (showroom.custom_domain) {
    const domainName = document.createElement("p");
    domainName.className = "slrs-domain-name";
    domainName.append(createIcon("globe"), document.createTextNode(showroom.custom_domain));
    info.append(domainName, textNode(
      "p",
      "slrs-sec-note",
      showroom.custom_domain_status === "active"
        ? "Domain ini berhenti dipakai. Pengunjungnya diarahkan ke halaman showroom Anda di carlynk.id sampai Anda pindah ke paket yang termasuk Domain Custom."
        : "Domain ini tidak diproses selama paket Anda tidak termasuk Domain Custom.",
    ));
  }
  card.append(info);

  const actions = document.createElement("div");
  actions.className = "slrs-domain-actions";
  actions.append(Button({
    id: "slrsr_custom_domain_plans_button",
    label: "Lihat Paket",
    onClick: () => router?.navigate("/seller/billing"),
  }));
  if (showroom.custom_domain) {
    actions.append(Button({
      id: "slrsr_custom_domain_remove_button",
      label: "Cabut Domain",
      variant: "tidak",
      onClick: () => removeCustomDomainAction(showroom.id),
    }));
  }
  card.append(actions);

  return frame;
}

async function saveCustomDomain(showroomId, domain) {
  if (!domain) {
    setRuntime({ domainError: "Domain wajib diisi." });
    return;
  }

  setRuntime({ savingDomain: true, domainError: "", domainAvailability: null });

  try {
    const showroom = await showroomsResource.requestCustomDomain(showroomId, domain);
    patchShowroomState(showroom);
    customDomainDraft = "";
    setRuntime({ savingDomain: false });
    showToast("Domain berhasil didaftarkan, menunggu verifikasi DNS.", { type: "success" });
  } catch (error) {
    const message = customDomainErrorMessage(error, "Domain gagal didaftarkan.");
    setRuntime({ savingDomain: false, domainError: message });
    showToast(message, { type: "error" });
  }
}

async function checkCustomDomainAvailabilityAction(showroomId, domain) {
  if (!domain) {
    setRuntime({ domainError: "Domain wajib diisi.", domainAvailability: null });
    return;
  }

  setRuntime({ checkingAvailability: true, domainError: "", domainAvailability: null });

  try {
    const availability = await showroomsResource.checkCustomDomainAvailability(showroomId, domain);
    setRuntime({ checkingAvailability: false, domainAvailability: availability });
  } catch (error) {
    const message = customDomainErrorMessage(error, "Ketersediaan domain gagal diperiksa.");
    setRuntime({ checkingAvailability: false, domainError: message, domainAvailability: null });
  }
}

async function checkCustomDomainDnsAction(showroomId) {
  setRuntime({ checkingDns: true, domainError: "" });

  try {
    const showroom = await showroomsResource.checkCustomDomainDns(showroomId);
    patchShowroomState(showroom);
    setRuntime({ checkingDns: false });
    showToast("DNS domain custom terverifikasi.", { type: "success" });
  } catch (error) {
    const message = customDomainErrorMessage(error, "DNS domain belum mengarah ke server kami.");
    setRuntime({ checkingDns: false, domainError: message });
    showToast(message, { type: "error" });
  }
}

async function removeCustomDomainAction(showroomId) {
  try {
    const showroom = await showroomsResource.removeCustomDomain(showroomId);
    patchShowroomState(showroom);
    setRuntime({ domainError: "", domainAvailability: null });
    showToast("Domain custom berhasil dicabut.", { type: "success" });
  } catch (error) {
    showToast(customDomainErrorMessage(error, "Domain custom gagal dicabut."), { type: "error" });
  }
}

function availabilityForDraft(availability) {
  if (!availability?.domain) {
    return null;
  }

  return normalizeCustomDomainDraft(customDomainDraft) === String(availability.domain).toLowerCase()
    ? availability
    : null;
}

function normalizeCustomDomainDraft(value) {
  let domain = String(value ?? "").trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//, "");
  domain = domain.split("/")[0] ?? domain;
  return domain.replace(/\.+$/, "");
}

/**
 * ValidationException backend selalu mengirim message generik "Validation
 * failed" -- pesan yang sebenarnya ada per-field di response.errors (lihat
 * App\Core\Exceptions\ValidationException). ApiError menyalinnya ke
 * error.errors -- ambil pesan field pertama dari situ dulu sebelum jatuh ke
 * error.message/fallback.
 */
function customDomainErrorMessage(error, fallback) {
  const errors = error?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors)[0];
    if (typeof first === "string" && first) {
      return first;
    }
  }

  return error?.message ?? fallback;
}

function patchShowroomState(showroom) {
  appStore.patchState("working.sellerShowroom.showroom", {
    data: showroom,
    hydratedAt: Date.now(),
  }, "seller:showroom-custom-domain");
  appStore.patchState("snapshot.seller.showroom", {
    data: showroom,
    fetchedAt: Date.now(),
    ttl: 120,
    version: "seller-showroom-v1",
    stale: false,
  }, "seller:showroom-custom-domain-snapshot");
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:showroom-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:showroom-runtime");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
