// Same limits as the server (SubmitManualTransferProofRequest): a transfer
// proof is a JPG, PNG, WEBP or PDF of at most 5 MB. Checking here lets the
// form refuse a wrong file at once instead of after the upload.

export const PROOF_MAX_BYTES = 5 * 1024 * 1024;
export const PROOF_ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
export const PROOF_HINT = "JPG, PNG, WEBP, atau PDF, maks. 5 MB";

const ALLOWED_TYPES = new Set(PROOF_ACCEPT.split(","));
const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "pdf"]);

/** Pesan galat untuk berkas bukti transfer, atau "" bila berkasnya sesuai. */
export function proofFileError(file) {
  if (!file) return "Pilih file bukti transfer terlebih dahulu.";

  const type = String(file.type ?? "").toLowerCase();
  const extension = String(file.name ?? "").split(".").pop().toLowerCase();
  // Some systems give no type for a file; fall back to its extension then.
  const allowed = type ? ALLOWED_TYPES.has(type) : ALLOWED_EXTENSIONS.has(extension);
  if (!allowed) return "Bukti transfer harus berupa JPG, PNG, WEBP, atau PDF.";

  const size = Number(file.size ?? 0);
  if (size < 1) return "Berkas bukti transfer kosong.";
  if (size > PROOF_MAX_BYTES) return "Berkas bukti transfer maksimal 5 MB.";

  return "";
}
