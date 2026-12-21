import { createPageLifecycle } from "../../../core/lifecycle.js";
import { imagesResource } from "../../../resources/imagesResource.js";
import { apiErrorMessage } from "../../../core/apiClient.js";
import { appStore } from "../../../state/store.js";
import { markPreloadSnapshotsStale } from "../../../state/sync/sharedMutationSync.js";
import { SectionHeader } from "../../../ui/composites/sectionHeader.js";
import { galleryLightboxModalOptions } from "../../../ui/composites/galleryLightbox.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerState } from "../state/sellerState.js";
import { SellerImageGalleryPreviewModal } from "../components/sellerImageGalleryPreviewModal.js";
import { SellerImageUploadPanel } from "../components/sellerImageUploadPanel.js";
import { SellerImageUploadQueueFooter, SellerImageUploadQueueModal, queueSaveBlocker } from "../components/sellerImageUploadQueueModal.js";
import { SellerImagesList } from "../components/sellerImagesList.js";
import { CROP_MODAL_KEY, openImageCropper } from "../components/sellerImageCropper.js";

const RUNTIME_KEY = "sellerCarImages";
const DEFAULT_RUNTIME = {
  uploading: false,
  busyImageId: null,
  error: "",
  notice: "",
  queueVersion: 0,
  queueModalOpen: false,
  // Visible by default: a seller who just uploaded a photo and doesn't
  // notice the toggle would otherwise conclude the upload silently failed.
  showGallery: true,
  previewOpen: false,
  previewIndex: 0,
};

const QUEUE_MODAL_KEY = "seller-image-upload-queue-modal";
const PREVIEW_MODAL_KEY = "seller-image-gallery-preview-modal";
const MAX_IMAGE_SIZE = 5242880;
const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

export function SellerCarImagesPage() {
  let root = null;
  let unsubscribe = null;
  let uploadQueue = [];

  const touchQueue = () => setRuntime({ queueVersion: Date.now(), error: "", notice: "" });

  function addFiles(files = []) {
    const nextFiles = Array.from(files).filter(Boolean);
    if (!nextFiles.length) {
      return;
    }
    const accepted = [];

    nextFiles.forEach((file) => {
      const validation = validateImageFile(file);
      if (validation) {
        accepted.push(createQueueItem(file, { status: "invalid", error: validation }));
        return;
      }
      accepted.push(createQueueItem(file));
    });

    uploadQueue = [...uploadQueue, ...accepted];
    const hasInvalid = accepted.some((item) => item.status === "invalid");
    // Tidak langsung terupload: seller bisa crop dulu, lalu menekan Mulai Upload.
    setRuntime({
      queueVersion: Date.now(),
      queueModalOpen: true,
      error: hasInvalid ? "Sebagian file tidak valid. Cek detail pada Queue Upload." : "",
      notice: "",
    });
    if (hasInvalid) {
      showToast("Sebagian file tidak valid.", { type: "error" });
    }
  }

  function removeQueueItem(queueId) {
    if (runtimeState().uploading) {
      return;
    }
    const item = uploadQueue.find((entry) => entry.id === queueId);
    revokeQueueItem(item);
    uploadQueue = uploadQueue.filter((entry) => entry.id !== queueId);
    touchQueue();
  }

  function closeQueueModal() {
    const blocker = queueSaveBlocker(uploadQueue, runtimeState().uploading);
    if (blocker) {
      setRuntime({ error: blocker, notice: "" });
      showToast(blocker, { type: "error" });
      return;
    }
    uploadQueue.forEach(revokeQueueItem);
    uploadQueue = [];
    setRuntime({
      queueModalOpen: false,
      queueVersion: Date.now(),
      error: "",
      notice: "",
    });
    closeModal({ notify: false });
  }

  function cropQueueItem(item) {
    if (runtimeState().uploading || !["queued", "ready", "failed"].includes(item?.status)) {
      return;
    }
    const previousStatus = item.status;
    openImageCropper({
      source: item.originalFile ?? item.file,
      fileName: item.name,
      onSave: async (file) => {
        revokeQueueItem(item);
        item.file = file;
        item.previewUrl = URL.createObjectURL(file);
        item.size = file.size;
        item.type = file.type;
        item.status = "ready";
        item.error = "";
        item.progress = 0;
        item.edited = true;
        touchQueue();
      },
      onCancel: () => {
        item.status = previousStatus;
        touchQueue();
      },
    });
    item.status = "editing";
    touchQueue();
  }

  const queueApi = {
    getQueue: () => uploadQueue,
    addFiles,
    removeQueueItem,
    closeQueueModal,
    cropQueueItem,
    touchQueue,
  };

  return createPageLifecycle({
    mount({ router, params, query }) {
      ensureRuntime();
      prepareAutoOpenUpload(query);
      root = document.createElement("div");
      render(root, router, params, queueApi);
      return root;
    },
    hydrate({ router, params }) {
      render(root, router, params, queueApi);
    },
    bindEvents({ router, params }) {
      unsubscribe = appStore.subscribe(() => render(root, router, params, queueApi));
      return () => unsubscribe?.();
    },
    dispose() {
      closeModal({ notify: false });
      unsubscribe = null;
      uploadQueue.forEach(revokeQueueItem);
      uploadQueue = [];
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, router, params, queueApi) {
  if (!root) {
    return;
  }

  const carId = params.id;
  const carNode = appStore.get("working.sellerCarImages.car", null);
  const imagesNode = appStore.get("working.sellerCarImages.images", null);
  const car = carNode?.data ?? sellerState.working("sellerCarImages", "car", null);
  const images = imagesNode?.data ?? sellerState.working("sellerCarImages", "images", []);
  const hasHydrated = Boolean(carNode?.hydratedAt) && Boolean(imagesNode?.hydratedAt);
  const runtime = runtimeState();

  const title = car
    ? [car.brand_name, car.model_name, car.sub_model_name].filter(Boolean).join(" ")
    : "Gambar Mobil";

  const notice = document.createElement("p");
  notice.className = "mb-4 rounded-lg border border-[color-mix(in_srgb,var(--pb-success)_26%,white)] bg-[color-mix(in_srgb,var(--pb-success)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-success)_84%,black)]";
  notice.textContent = runtime.notice;
  notice.hidden = !runtime.notice;

  const backPath = isAdminCarsPath() ? "/admin/cars" : "/seller/cars";
  const backButton = Button({ label: "Kembali ke Katalog", variant: "secondary", onClick: () => router?.navigate(backPath) });
  backButton.id = "slri_back_to_cars_button";
  backButton.prepend(createIcon("arrowLeft", { className: "h-4 w-4" }));

  const header = SectionHeader({
    title,
    description: "Kelola galeri mobil, cover image, dan kesiapan visual listing dari satu tempat.",
    action: backButton,
  });

  if (!hasHydrated) {
    root.replaceChildren(pageShell([header, Skeleton({ lines: 8 })]));
    return;
  }

  if (!car) {
    root.replaceChildren(pageShell([
      header,
      EmptyState({
        title: "Mobil tidak ditemukan",
        description: "Pastikan gambar dibuka dari list mobil showroom yang masih tersedia.",
      }),
    ]));
    return;
  }

  root.replaceChildren(pageShell([
    header,
    notice,
    summaryPanel({ images, car }),
    SellerImageUploadPanel({
      uploading: runtime.uploading,
      error: runtime.error,
      onFilesChange: queueApi.addFiles,
    }),
    galleryTogglePanel({
      images,
      showGallery: runtime.showGallery,
      onToggle: () => setRuntime({ showGallery: !runtime.showGallery }),
    }),
    runtime.showGallery
      ? SellerImagesList({
          images,
          busyImageId: runtime.busyImageId,
          onPreview: (image) => openGalleryPreview(image),
          onSetCover: (image) => setCover(carId, image),
          onCrop: (image) => cropSavedImage(carId, image),
          onDelete: (image) => deleteImage(carId, image),
          onMoveUp: (image) => reorderImage(carId, image, -1),
          onMoveDown: (image) => reorderImage(carId, image, 1),
        })
      : document.createDocumentFragment(),
  ]));

  syncQueueModal({ carId, queueApi, runtime });
  syncGalleryPreviewModal(images, runtime);
}

function pageShell(children = []) {
  const section = document.createElement("section");
  section.id = "slri_page_section";
  section.className = "grid min-w-0 gap-5 animate-[pbFadeIn_160ms_ease-out]";
  section.setAttribute("data-ds", "seller.images.page");
  section.append(...children);
  return section;
}

function summaryPanel({ images = [], car = null } = {}) {
  const section = document.createElement("section");
  section.id = "slri_summary_section";
  section.className = "grid gap-3 rounded-[var(--pb-radius-2xl)] border border-[color-mix(in_srgb,var(--pb-brand-primary)_18%,white)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pb-brand-primary)_10%,white),var(--pb-surface-card),color-mix(in_srgb,var(--pb-brand-accent)_10%,white))] p-4 shadow-[var(--pb-shadow-card)] md:grid-cols-3";
  section.setAttribute("data-ds", "seller.images.summary");

  const total = images.length;
  const cover = images.find((image) => image.is_cover);
  const carName = car ? [car.brand_name, car.model_name].filter(Boolean).join(" ") : "-";

  section.append(
    summaryMetric({
      icon: "image",
      label: "Total gambar",
      value: `${total} foto`,
      tone: "text-[var(--pb-brand-secondary)]",
    }),
    summaryMetric({
      icon: "star",
      label: "Cover listing",
      value: cover ? `Urutan ${cover.sort_order ?? 1}` : "Belum dipilih",
      tone: cover ? "text-[var(--pb-success)]" : "text-[var(--pb-warning)]",
    }),
    summaryMetric({
      icon: "car",
      label: "Unit",
      value: carName || "-",
      tone: "text-[var(--pb-text)]",
    })
  );

  return section;
}

function summaryMetric({ icon, label, value, tone }) {
  const item = document.createElement("div");
  item.className = "flex min-w-0 items-center gap-3 rounded-[var(--pb-radius-xl)] border border-[var(--pb-card-border)] bg-white/70 p-3 shadow-[var(--pb-shadow-soft)]";

  const iconWrap = document.createElement("span");
  iconWrap.className = `grid h-10 w-10 shrink-0 place-items-center rounded-[var(--pb-radius-xl)] bg-white ${tone}`;
  iconWrap.append(createIcon(icon, { className: "h-4 w-4" }));

  const copy = document.createElement("div");
  copy.className = "min-w-0";
  const title = document.createElement("p");
  title.className = "text-[10px] font-semibold uppercase text-[var(--pb-text-muted)]";
  title.textContent = label;
  const text = document.createElement("p");
  text.className = "truncate text-xs font-bold text-[var(--pb-text)]";
  text.textContent = value;
  copy.append(title, text);

  item.append(iconWrap, copy);
  return item;
}

function galleryTogglePanel({ images = [], showGallery = false, onToggle = null } = {}) {
  const section = document.createElement("section");
  section.id = "slri_gallery_toggle_section";
  section.className = "flex min-w-0 flex-col gap-3 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-4 shadow-[var(--pb-shadow-soft)] sm:flex-row sm:items-center sm:justify-between";

  const copy = document.createElement("div");
  copy.className = "min-w-0";
  const title = document.createElement("h2");
  title.className = "text-sm font-black text-[var(--pb-text)]";
  title.textContent = "Galeri mobil";
  const helper = document.createElement("p");
  helper.className = "mt-1 text-xs text-[var(--pb-text-muted)]";
  helper.textContent = `${images.length} gambar tersimpan`;
  copy.append(title, helper);

  const button = Button({
    label: showGallery ? "Sembunyikan galeri" : "Tampilkan galeri",
    variant: showGallery ? "secondary" : "primary",
    onClick: () => onToggle?.(),
  });
  button.id = "slri_gallery_toggle_button";
  button.prepend(createIcon(showGallery ? "eyeSlash" : "image", { className: "h-4 w-4" }));

  section.append(copy, button);
  return section;
}

function syncQueueModal({ carId, queueApi, runtime }) {
  if (!runtime.queueModalOpen) {
    return;
  }

  const activeModalKey = appStore.get("ui.modal.key", "");
  if (activeModalKey === CROP_MODAL_KEY || activeModalKey === PREVIEW_MODAL_KEY) {
    return;
  }

  openModal(SellerImageUploadQueueModal({
    queue: queueApi.getQueue(),
    uploading: runtime.uploading,
    error: runtime.error,
    onFilesChange: queueApi.addFiles,
    onStart: () => uploadQueueItems(carId, queueApi.getQueue(), queueApi.touchQueue),
    onRetryFailed: () => uploadQueueItems(carId, queueApi.getQueue(), queueApi.touchQueue, ["failed"]),
    onClose: queueApi.closeQueueModal,
    onRemove: queueApi.removeQueueItem,
    onCrop: queueApi.cropQueueItem,
    showActions: false,
  }), {
    key: QUEUE_MODAL_KEY,
    size: "xl",
    footer: "custom",
    footerNode: SellerImageUploadQueueFooter({
      queue: queueApi.getQueue(),
      uploading: runtime.uploading,
      onStart: () => uploadQueueItems(carId, queueApi.getQueue(), queueApi.touchQueue),
      onRetryFailed: () => uploadQueueItems(carId, queueApi.getQueue(), queueApi.touchQueue, ["failed"]),
      onClose: queueApi.closeQueueModal,
    }),
    panelId: "slri_queue_modal_panel_section",
    bodyId: "slri_queue_modal_body_section",
    panelClassName: "max-h-[92vh]",
  });
}

function syncGalleryPreviewModal(images, runtime) {
  if (!runtime.previewOpen) {
    return;
  }

  openModal(SellerImageGalleryPreviewModal({
    images,
    activeIndex: runtime.previewIndex,
    onClose: closeGalleryPreview,
    onNext: () => moveGalleryPreview(1),
    onPrevious: () => moveGalleryPreview(-1),
    onSelect: (index) => setRuntime({ previewIndex: index }),
  }), {
    ...galleryLightboxModalOptions,
    key: PREVIEW_MODAL_KEY,
    panelId: "slri_preview_modal_panel_section",
    bodyId: "slri_preview_modal_body_section",
  });
}

function openGalleryPreview(image) {
  const images = sortedImages(currentImages());
  const index = images.findIndex((item) => String(item.id) === String(image?.id));
  if (index < 0) {
    showToast("Preview gambar belum tersedia.", { type: "error" });
    return;
  }
  setRuntime({ previewOpen: true, previewIndex: index });
}

function closeGalleryPreview() {
  setRuntime({ previewOpen: false, previewIndex: 0 });
  closeModal();
}

function moveGalleryPreview(direction) {
  const images = sortedImages(currentImages());
  if (!images.length) {
    return;
  }
  const runtime = runtimeState();
  const nextIndex = (Number(runtime.previewIndex || 0) + direction + images.length) % images.length;
  setRuntime({ previewIndex: nextIndex });
}

async function uploadQueueItems(carId, queue, touchQueue, statuses = ["queued", "ready"]) {
  if (runtimeState().uploading) {
    return;
  }
  const pending = queue.filter((item) => statuses.includes(item.status));
  if (!pending.length) {
    setRuntime({ error: "Pilih gambar terlebih dahulu.", notice: "" });
    showToast("Pilih gambar terlebih dahulu.", { type: "error" });
    return;
  }

  setRuntime({ uploading: true, error: "", notice: "" });
  let successCount = 0;
  let failedCount = 0;

  for (const item of pending) {
    item.status = "uploading";
    item.error = "";
    item.progress = 0;
    touchQueue();

    try {
      const image = await imagesResource.uploadWithProgress(carId, item.file, {
        isCover: item.isCover,
        onProgress: (progress) => {
          item.progress = progress;
          touchQueue();
        },
      });
      upsertImage(image);
      item.status = "success";
      item.progress = 100;
      successCount += 1;
    } catch (error) {
      item.status = "failed";
      item.error = error?.message ?? "Gambar gagal diupload.";
      item.progress = 0;
      failedCount += 1;
    }
    touchQueue();
  }

  setRuntime({
    uploading: false,
    error: failedCount ? `${failedCount} gambar gagal diupload. Cek status pada queue.` : "",
    notice: successCount ? `${successCount} gambar berhasil diupload.` : "",
  });
  invalidateCarImageSnapshots();
  showToast(successCount ? `${successCount} gambar berhasil diupload.` : "Gambar gagal diupload.", { type: successCount ? "success" : "error" });
}

/**
 * Crop foto yang sudah tersimpan: hasilnya menggantikan file foto itu di
 * server (id, urutan, dan cover tetap), lalu kartu memakai alamat barunya.
 */
function cropSavedImage(carId, image) {
  if (runtimeState().busyImageId) {
    return;
  }
  openImageCropper({
    source: image.file_path,
    fileName: image.file_name || `foto-${image.id}`,
    onSave: async (file, report) => {
      setRuntime({ busyImageId: image.id, error: "", notice: "" });
      try {
        const updated = await imagesResource.replaceWithProgress(carId, image.id, file, {
          onProgress: (progress) => report(`Menyimpan ${Math.round(progress)}%`),
        });
        if (updated) {
          setImages(currentImages().map((item) => (Number(item.id) === Number(updated.id) ? { ...item, ...updated } : item)));
        }
        invalidateCarImageSnapshots();
        setRuntime({ busyImageId: null, notice: "Foto berhasil di-crop." });
        showToast("Foto berhasil di-crop.", { type: "success" });
      } catch (error) {
        const message = apiErrorMessage(error, "Foto gagal disimpan. Coba lagi.");
        setRuntime({ busyImageId: null, error: message });
        showToast(message, { type: "error" });
        throw error;
      }
    },
  });
}

async function setCover(carId, image) {
  const previous = currentImages();
  setImages(previous.map((item) => ({ ...item, is_cover: item.id === image.id })));
  setRuntime({ busyImageId: image.id, error: "", notice: "" });

  try {
    const updated = await imagesResource.setCover(carId, image.id);
    const images = currentImages().map((item) => ({
      ...item,
      is_cover: item.id === updated.id,
    }));
    setImages(images);
    invalidateCarImageSnapshots();
    setRuntime({ busyImageId: null, notice: "Cover berhasil diperbarui." });
    showToast("Cover berhasil diperbarui.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Cover gagal diperbarui.";
    setImages(previous);
    setRuntime({ busyImageId: null, error: message });
    showToast(message, { type: "error" });
  }
}

async function deleteImage(carId, image) {
  const confirmed = await confirmDialog({
    title: "Hapus gambar",
    message: "Yakin mau hapus gambar ini?",
    confirmLabel: "Hapus",
    key: `slri-delete-image-${image.id}`,
  });
  if (!confirmed) {
    return;
  }

  setRuntime({ busyImageId: image.id, error: "", notice: "" });

  try {
    const deleted = await imagesResource.delete(carId, image.id);
    // Server memindahkan sampul ke foto paling depan bila sampulnya yang dihapus.
    const coverId = Number(deleted?.cover_image_id ?? 0);
    setImages(currentImages()
      .filter((item) => item.id !== image.id)
      .map((item) => (coverId ? { ...item, is_cover: Number(item.id) === coverId } : item)));
    invalidateCarImageSnapshots();
    setRuntime({ busyImageId: null, notice: "Gambar berhasil dihapus." });
    showToast("Gambar berhasil dihapus.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Gambar gagal dihapus.";
    setRuntime({ busyImageId: null, error: message });
    showToast(message, { type: "error" });
  }
}

async function reorderImage(carId, image, direction) {
  const previous = sortedImages(currentImages());
  const currentIndex = previous.findIndex((item) => item.id === image.id);
  const targetIndex = currentIndex + direction;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= previous.length) {
    return;
  }

  const optimistic = previous.map((item) => ({ ...item }));
  const [moved] = optimistic.splice(currentIndex, 1);
  optimistic.splice(targetIndex, 0, moved);
  const normalized = optimistic.map((item, index) => ({ ...item, sort_order: index }));
  setImages(normalized);
  setRuntime({ busyImageId: image.id, error: "", notice: "" });

  try {
    const updated = await imagesResource.reorder(carId, normalized.map((item) => ({
      id: item.id,
      sort_order: item.sort_order,
    })));
    setImages(updated);
    invalidateCarImageSnapshots();
    setRuntime({ busyImageId: null, notice: "Urutan gambar berhasil diperbarui." });
    showToast("Urutan gambar berhasil diperbarui.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Urutan gambar gagal diperbarui.";
    setImages(previous);
    setRuntime({ busyImageId: null, error: message });
    showToast(message, { type: "error" });
  }
}

function upsertImage(image) {
  const images = currentImages();
  const next = image.is_cover
    ? images.map((item) => ({ ...item, is_cover: false }))
    : images;
  setImages([image, ...next].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)));
}

function invalidateCarImageSnapshots() {
  markPreloadSnapshotsStale([
    { role: "seller", key: "cars" },
    { role: "public", key: "catalog" },
    { role: "buyer", key: "catalog" },
    { role: "admin", key: "cars" },
  ], { source: "seller:car-images-mutated" });
}

function currentImages() {
  return sellerState.working("sellerCarImages", "images", []) ?? [];
}

function setImages(images) {
  appStore.patchState("working.sellerCarImages.images", {
    data: sortedImages(images),
    hydratedAt: Date.now(),
  }, "seller:car-images");
}

function sortedImages(images = []) {
  return [...images].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) || Number(a.id ?? 0) - Number(b.id ?? 0));
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:images-runtime-init");
  }
}

function prepareAutoOpenUpload(query = {}) {
  if (String(query?.openUpload ?? "") !== "1") {
    return;
  }

  setRuntime({
    queueModalOpen: true,
    queueVersion: Date.now(),
    error: "",
    notice: "",
  });
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:images-runtime");
}

function createQueueItem(file, overrides = {}) {
  return {
    id: `queue_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    originalFile: file,
    file,
    previewUrl: file?.type?.startsWith("image/") ? URL.createObjectURL(file) : "",
    name: file.name,
    size: file.size,
    type: file.type,
    status: "queued",
    progress: 0,
    error: "",
    isCover: false,
    edited: false,
    ...overrides,
  };
}

function revokeQueueItem(item) {
  if (item?.previewUrl) {
    URL.revokeObjectURL(item.previewUrl);
  }
}

function validateImageFile(file) {
  if (!file?.type?.startsWith("image/")) {
    return "File harus berupa gambar.";
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return "Format harus JPG, PNG, atau WebP.";
  }
  const extension = String(file.name || "").split(".").pop().toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
    return "Ekstensi harus jpg, jpeg, png, atau webp.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "Ukuran maksimal 5 MB.";
  }
  return "";
}

function isAdminCarsPath() {
  return String(window.location.pathname ?? "").startsWith("/admin/cars/");
}
