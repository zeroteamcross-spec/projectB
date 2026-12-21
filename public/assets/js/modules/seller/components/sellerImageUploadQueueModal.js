import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { cropIcon } from "./sellerImageCropper.js";

export function SellerImageUploadQueueModal({
  queue = [],
  uploading = false,
  error = "",
  onFilesChange = null,
  onStart = null,
  onRetryFailed = null,
  onClose = null,
  onRemove = null,
  onCrop = null,
  showActions = true,
} = {}) {
  const section = document.createElement("section");
  section.id = "slri_queue_modal_section";
  section.className = "grid min-w-0 gap-4";

  const titleRow = document.createElement("section");
  titleRow.id = "slri_queue_modal_title_section";
  titleRow.className = "flex min-w-0 items-start justify-between gap-3 border-b border-[var(--pb-border)] pb-4";

  const copy = document.createElement("div");
  copy.className = "min-w-0";
  const title = document.createElement("h2");
  title.className = "text-base font-black text-[var(--pb-text)] sm:text-lg";
  title.textContent = "Queue Upload";
  const helper = document.createElement("p");
  helper.className = "mt-1 text-xs leading-6 text-[var(--pb-text-muted)]";
  helper.textContent = "Crop foto bila perlu, lalu tekan Mulai Upload. Upload berjalan berurutan per file.";
  copy.append(title, helper);

  const close = Button({
    label: "",
    variant: "secondary",
    disabled: uploading,
    onClick: (event) => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      onClose?.();
    },
  });
  close.id = "slri_queue_modal_close_button";
  close.className = "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] text-[var(--pb-btn-secondary-text)] shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-55";
  close.setAttribute("aria-label", uploading ? "Tunggu upload selesai" : "Tutup queue upload");
  close.append(createIcon("circleXmark", { className: "h-4 w-4" }));
  titleRow.append(copy, close);

  const uploadPicker = uploadPickerPanel({ uploading, error, onFilesChange });
  const summary = queueSummary(queue);
  const totalProgress = calculateTotalProgress(queue);
  const summaryGrid = document.createElement("section");
  summaryGrid.id = "slri_queue_summary_section";
  // Satu baris di ponsel juga, supaya foto dan tombol Crop langsung terlihat.
  summaryGrid.className = "grid grid-cols-4 gap-2";
  summaryGrid.append(
    summaryMetric("Total", queue.length),
    summaryMetric("Selesai", summary.success),
    summaryMetric("Gagal", summary.failed + summary.invalid),
    summaryMetric("Upload", summary.uploading)
  );

  const total = document.createElement("section");
  total.id = "slri_queue_total_progress_section";
  total.className = "grid gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/85 p-3";
  total.append(progressHeader("Progress total", `${totalProgress}%`), progressBar(totalProgress, uploading));

  const list = document.createElement("section");
  list.id = "slri_queue_list_section";
  list.className = "grid max-h-[48vh] min-w-0 gap-3 overflow-y-auto pr-1";
  if (queue.length) {
    queue.forEach((item) => {
      list.append(queueItem(item, { uploading, onRemove, onCrop }));
    });
  } else {
    const empty = document.createElement("section");
    empty.className = "grid min-h-36 place-items-center rounded-[var(--pb-radius-xl)] border border-dashed border-[var(--pb-border)] bg-[var(--pb-surface-muted)] px-4 text-center text-xs text-[var(--pb-text-muted)]";
    empty.textContent = "Belum ada file di queue.";
    list.append(empty);
  }

  section.append(titleRow, uploadPicker, summaryGrid, total, list);
  if (showActions) {
    section.append(SellerImageUploadQueueFooter({
      queue,
      uploading,
      onStart,
      onRetryFailed,
      onClose,
    }));
  }
  return section;
}

function uploadPickerPanel({ uploading = false, error = "", onFilesChange = null } = {}) {
  const section = document.createElement("section");
  section.id = "slri_queue_modal_upload_picker_section";
  section.className = "grid min-w-0 gap-2 rounded-[var(--pb-radius-xl)] border border-dashed border-[color-mix(in_srgb,var(--pb-brand-primary)_34%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_7%,white)] p-3";

  const label = document.createElement("label");
  label.className = "grid min-w-0 gap-2 text-xs font-bold text-[var(--pb-text-strong)]";
  label.append(document.createTextNode("Tambahkan foto mobil"));

  const input = document.createElement("input");
  input.id = "slri_queue_modal_image_input";
  input.name = "image";
  input.type = "file";
  input.accept = "image/jpeg,image/png,image/webp";
  input.multiple = true;
  input.disabled = uploading;
  input.className = "min-h-11 min-w-0 cursor-pointer rounded-lg border border-[var(--pb-border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--pb-text)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--pb-btn-secondary-bg)] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[var(--pb-btn-secondary-text)]";
  input.addEventListener("change", () => {
    onFilesChange?.(input.files ?? []);
    input.value = "";
  });

  const helper = document.createElement("span");
  helper.className = "text-[10px] font-semibold leading-5 text-[var(--pb-text-muted)]";
  helper.textContent = "Pilih satu atau beberapa foto. JPG, PNG, atau WebP sampai 5 MB per gambar.";

  const errorNode = document.createElement("p");
  errorNode.className = "text-[10px] font-semibold text-[var(--pb-danger)]";
  errorNode.textContent = error;
  errorNode.hidden = !error;

  label.append(input);
  section.append(label, helper, errorNode);
  return section;
}

export function SellerImageUploadQueueFooter({
  queue = [],
  uploading = false,
  onStart = null,
  onRetryFailed = null,
  onClose = null,
} = {}) {
  const blocker = queueSaveBlocker(queue, uploading);
  const actions = document.createElement("section");
  actions.id = "slri_queue_actions_section";
  actions.className = "grid w-full gap-2";
  const guidance = document.createElement("p");
  guidance.className = "text-xs font-semibold text-[var(--pb-text-muted)]";
  guidance.setAttribute("aria-live", "polite");
  guidance.textContent = blocker || (queue.length
    ? "Semua foto dalam antrean berhasil diupload. Simpan untuk menutup."
    : "Belum ada foto di antrean. Pilih foto, atau Simpan untuk menutup.");
  const buttons = document.createElement("div");
  buttons.className = "flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end";
  const hasQueued = queue.some((item) => ["queued", "ready"].includes(item.status));
  const hasFailed = queue.some((item) => item.status === "failed");
  const retry = Button({
    label: "Upload Ulang yang gagal",
    variant: "secondary",
    disabled: uploading || !hasFailed,
    onClick: () => onRetryFailed?.(),
  });
  retry.id = "slri_queue_retry_failed_button";
  retry.prepend(createIcon("history", { className: "h-4 w-4" }));
  const start = Button({
    label: uploading ? "Mengupload..." : "Mulai Upload",
    disabled: uploading || !hasQueued,
    onClick: () => onStart?.(),
  });
  start.id = "slri_queue_start_upload_button";
  start.prepend(createIcon(uploading ? "clock" : "upload", { className: "h-4 w-4" }));
  const done = Button({
    label: "Simpan",
    variant: "ya",
    disabled: Boolean(blocker),
    onClick: (event) => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      onClose?.();
    },
  });
  done.id = "slri_queue_done_button";
  done.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  buttons.append(retry, start, done);
  actions.append(guidance, buttons);
  return actions;
}

export function queueSaveBlocker(queue = [], uploading = false) {
  if (uploading || queue.some((item) => item.status === "uploading")) {
    return "Tunggu upload selesai sebelum menyimpan.";
  }

  const steps = [];
  if (queue.some((item) => item.status === "invalid")) {
    steps.push("Hapus file tidak valid, lalu pilih ulang foto yang sesuai.");
  }
  if (queue.some((item) => item.status === "failed")) {
    steps.push("Klik Upload Ulang yang gagal, atau Hapus foto yang tidak ingin diupload.");
  }
  if (queue.some((item) => ["queued", "ready"].includes(item.status))) {
    steps.push("Klik Mulai Upload untuk foto yang masih menunggu.");
  }
  if (queue.some((item) => !["invalid", "failed", "queued", "ready", "success"].includes(item.status))) {
    steps.push("Selesaikan atau hapus foto yang belum berhasil diupload.");
  }
  return steps.join(" ");
}

function queueItem(item, { uploading, onRemove, onCrop }) {
  const card = document.createElement("section");
  card.id = `slri_queue_modal_item_${safeId(item.id)}_section`;
  card.className = "grid min-w-0 gap-3 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white p-3 shadow-sm sm:grid-cols-[96px_minmax(0,1fr)]";

  const preview = document.createElement("section");
  preview.className = "grid aspect-[4/3] min-w-0 place-items-center overflow-hidden rounded-lg bg-[var(--pb-surface-muted)]";
  if (item.previewUrl) {
    const image = document.createElement("img");
    image.className = "h-full w-full object-cover";
    image.src = item.previewUrl;
    image.alt = item.name;
    preview.append(image);
  } else {
    preview.append(createIcon("image", { className: "h-7 w-7 text-[var(--pb-text-muted)]" }));
  }

  const body = document.createElement("section");
  body.className = "grid min-w-0 gap-2";
  const meta = document.createElement("section");
  meta.className = "flex min-w-0 flex-wrap items-start justify-between gap-2";
  const copy = document.createElement("div");
  copy.className = "min-w-0";
  copy.append(textNode("p", "truncate text-xs font-black text-[var(--pb-text)]", item.name), textNode("p", "text-[10px] font-semibold text-[var(--pb-text-muted)]", formatSize(item.size)));
  meta.append(copy, statusPill(item));

  const progress = Number(item.progress ?? 0);
  body.append(meta, progressBar(progress, item.status === "uploading"));
  if (item.error) {
    body.append(textNode("p", "text-[10px] font-semibold text-[var(--pb-danger)]", item.error));
  }

  const actions = document.createElement("section");
  actions.className = "flex flex-wrap items-center gap-2";
  const remove = Button({
    label: "Hapus",
    variant: "danger",
    disabled: uploading || item.status === "uploading",
    onClick: () => onRemove?.(item.id),
  });
  remove.id = `slri_queue_remove_${safeId(item.id)}_button`;
  remove.prepend(createIcon("trash", { className: "h-4 w-4" }));
  // Crop hanya sebelum foto terupload; foto yang sudah tersimpan di-crop dari galeri.
  if (onCrop && ["queued", "ready", "failed"].includes(item.status)) {
    const crop = Button({
      label: item.edited ? "Crop ulang" : "Crop",
      variant: "netral",
      disabled: uploading,
      onClick: () => onCrop(item),
    });
    crop.id = `slri_queue_crop_${safeId(item.id)}_button`;
    crop.prepend(cropIcon("h-4 w-4"));
    actions.append(crop);
  }
  actions.append(remove);
  body.append(actions);

  card.append(preview, body);
  return card;
}

function queueSummary(queue) {
  const summary = {
    success: 0,
    failed: 0,
    invalid: 0,
    uploading: 0,
    inProgress: false,
  };
  queue.forEach((item) => {
    if (item.status === "success") summary.success += 1;
    if (item.status === "failed") summary.failed += 1;
    if (item.status === "invalid") summary.invalid += 1;
    if (item.status === "uploading") summary.uploading += 1;
  });
  summary.inProgress = summary.uploading > 0;
  return summary;
}

function calculateTotalProgress(queue) {
  if (!queue.length) {
    return 0;
  }
  const total = queue.reduce((sum, item) => sum + Number(item.progress ?? 0), 0);
  return Math.round(total / queue.length);
}

function summaryMetric(label, value) {
  const item = document.createElement("section");
  item.className = "min-w-0 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/85 px-2 py-2 text-center";
  item.append(textNode("p", "truncate text-[10px] font-bold uppercase text-[var(--pb-text-muted)]", label), textNode("p", "mt-0.5 text-base font-black text-[var(--pb-text)]", String(value)));
  return item;
}

function progressHeader(label, value) {
  const row = document.createElement("section");
  row.className = "flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--pb-text-strong)]";
  row.append(document.createTextNode(label), textNode("span", "text-[var(--pb-brand-secondary)]", value));
  return row;
}

function progressBar(value, active = false) {
  const wrap = document.createElement("div");
  wrap.className = "h-2 overflow-hidden rounded-full bg-[var(--pb-surface-muted)]";
  const bar = document.createElement("div");
  bar.className = [
    "h-full rounded-full bg-[var(--pb-brand-secondary)] transition-all duration-200",
    active ? "animate-pulse" : "",
  ].filter(Boolean).join(" ");
  bar.style.width = `${Math.max(0, Math.min(100, Number(value || 0)))}%`;
  wrap.append(bar);
  return wrap;
}

function statusPill(item) {
  const tone = {
    queued: "border-gray-200 bg-gray-50 text-gray-600",
    editing: "border-[color-mix(in_srgb,var(--pb-warning)_26%,white)] bg-[color-mix(in_srgb,var(--pb-warning)_8%,white)] text-[color-mix(in_srgb,var(--pb-warning)_84%,black)]",
    ready: "border-[color-mix(in_srgb,var(--pb-success)_26%,white)] bg-[color-mix(in_srgb,var(--pb-success)_8%,white)] text-[color-mix(in_srgb,var(--pb-success)_84%,black)]",
    uploading: "border-[color-mix(in_srgb,var(--pb-brand-primary)_26%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)] text-[color-mix(in_srgb,var(--pb-brand-primary)_84%,black)]",
    success: "border-[color-mix(in_srgb,var(--pb-success)_26%,white)] bg-[color-mix(in_srgb,var(--pb-success)_8%,white)] text-[color-mix(in_srgb,var(--pb-success)_84%,black)]",
    failed: "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
    invalid: "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
  }[item.status] ?? "border-gray-200 bg-gray-50 text-gray-600";
  const pill = document.createElement("span");
  pill.className = `inline-flex w-fit rounded-full border px-3 py-1 text-[10px] font-black ${tone}`;
  pill.textContent = QUEUE_STATUS_LABELS[item.status] ?? item.status;
  return pill;
}

const QUEUE_STATUS_LABELS = {
  queued: "Menunggu upload",
  editing: "Sedang di-crop",
  ready: "Sudah di-crop",
  uploading: "Mengupload",
  success: "Terupload",
  failed: "Gagal",
  invalid: "Tidak valid",
};

function formatSize(size) {
  const value = Number(size || 0);
  if (value >= 1048576) {
    return `${(value / 1048576).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(value / 1024))} KB`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}

function safeId(value) {
  return String(value ?? "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "item";
}
