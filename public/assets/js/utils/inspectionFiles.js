/**
 * Upload Inspeksi (2026-12-28). Showroom memilih versi inspeksi:
 * - "input": checklist dari Master Inspeksi (laporan diterbitkan), seperti dulu;
 * - "upload": gambar atau PDF hasil inspeksi per mobil.
 * Pembeli melihat versi yang dipilih di bawah Deskripsi halaman mobil.
 *
 * Batasnya sama dengan server (InspectionFileService, UploadInspectionFileRequest):
 * paling banyak 10 file per mobil, 10 MB per file.
 */
export const INSPECTION_MAX_FILES = 10;
export const INSPECTION_MAX_BYTES = 10 * 1024 * 1024;
export const INSPECTION_FILE_ACCEPT = "image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf";

const KIND_BY_TYPE = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "application/pdf": "pdf",
};

const KIND_BY_EXTENSION = { jpg: "image", jpeg: "image", png: "image", webp: "image", pdf: "pdf" };

export function inspectionMode(value) {
  return value === "upload" ? "upload" : "input";
}

/** "image" | "pdf" | "" untuk berkas yang dipilih di browser (jenis, lalu ekstensi). */
export function inspectionFileKind(file) {
  const byType = KIND_BY_TYPE[String(file?.type ?? "").toLowerCase()];
  if (byType) {
    return byType;
  }
  if (file?.type) {
    return "";
  }
  const extension = String(file?.name ?? "").split(".").pop()?.toLowerCase() ?? "";
  return KIND_BY_EXTENSION[extension] ?? "";
}

/**
 * Pisahkan berkas yang boleh diunggah dari yang dilewati (jenis lain, lebih
 * dari 10 MB, atau melewati sisa jatah 10 file).
 *
 * @returns {{ accepted: File[], skipped: { name: string, reason: "type"|"size"|"limit" }[] }}
 */
export function checkInspectionFiles(files, existingCount = 0) {
  const accepted = [];
  const skipped = [];
  let room = Math.max(0, INSPECTION_MAX_FILES - Number(existingCount || 0));
  Array.from(files ?? []).forEach((file) => {
    const name = String(file?.name ?? "file");
    if (!inspectionFileKind(file)) {
      skipped.push({ name, reason: "type" });
    } else if (Number(file?.size ?? 0) > INSPECTION_MAX_BYTES) {
      skipped.push({ name, reason: "size" });
    } else if (room <= 0) {
      skipped.push({ name, reason: "limit" });
    } else {
      accepted.push(file);
      room -= 1;
    }
  });
  return { accepted, skipped };
}

export function skippedFilesMessage(skipped = []) {
  if (!skipped.length) {
    return "";
  }
  const count = (reason) => skipped.filter((item) => item.reason === reason).length;
  const parts = [
    count("type") ? `${count("type")} bukan gambar JPG/PNG/WebP atau PDF` : "",
    count("size") ? `${count("size")} lebih dari 10 MB` : "",
    count("limit") ? `${count("limit")} melewati batas ${INSPECTION_MAX_FILES} file per mobil` : "",
  ].filter(Boolean);
  return `${skipped.length} file tidak diunggah: ${parts.join(", ")}.`;
}

/**
 * Label "Inspeksi tersedia" di kartu katalog: versi upload bila mobilnya
 * punya file, versi input bila checklist-nya selesai (seperti dulu).
 */
export function hasBuyerInspection(car) {
  if (inspectionMode(car?.inspection_mode) === "upload") {
    return Number(car?.inspection_file_count ?? 0) > 0;
  }
  return ["completed", "published", "passed"].includes(String(car?.inspection_summary_status ?? "").toLowerCase());
}

/** Ukuran berkas untuk daftar file showroom, mis. "850 KB" atau "1,4 MB". */
export function fileSizeText(bytes) {
  const size = Number(bytes ?? 0);
  if (!Number.isFinite(size) || size <= 0) {
    return "";
  }
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024)).toLocaleString("id-ID")} KB`;
  }
  return `${(size / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}
