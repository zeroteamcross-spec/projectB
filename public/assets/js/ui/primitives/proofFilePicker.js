import { createIcon } from "../../theme/iconRegistry.js";
import { PROOF_ACCEPT, PROOF_HINT, proofFileError } from "../../utils/proofFile.js";

/**
 * Kolom unggah bukti transfer: tombol "Pilih file" bergaya, nama berkas yang
 * dipilih tepat di sebelah kanannya (selalu satu baris; nama panjang dipotong
 * "…", nama lengkapnya di tooltip), dan keterangan jenis/ukuran. Berkas yang tidak sesuai langsung
 * ditolak di sini (onFile(null, pesan)) dan tidak pernah dikirim.
 *
 * `file` dipakai halaman yang menggambar ulang seluruh form setiap ada
 * perubahan: input file baru tidak bisa membawa berkas lama, jadi nama
 * berkasnya diambil dari state halaman.
 */
export function ProofFilePicker({ id, label = "Bukti transfer", file = null, disabled = false, onFile = null } = {}) {
  const wrapper = document.createElement("section");
  wrapper.id = `${id}_picker`;
  wrapper.className = "grid min-w-0 gap-1";

  const title = document.createElement("p");
  title.id = `${id}_label`;
  title.className = "text-xs font-semibold text-gray-700";
  title.textContent = label;

  const input = document.createElement("input");
  input.id = id;
  input.type = "file";
  input.name = "proof";
  input.accept = PROOF_ACCEPT;
  input.hidden = true;
  input.disabled = disabled;

  const box = document.createElement("section");
  box.className = "flex min-w-0 flex-nowrap items-center gap-3 rounded-[var(--pb-radius-xl)] border border-dashed border-[var(--pb-form-border)] bg-white px-3 py-2.5";

  const choose = document.createElement("button");
  choose.id = `${id}_choose_button`;
  choose.type = "button";
  choose.disabled = disabled;
  choose.setAttribute("aria-describedby", `${id}_label ${id}_file_name ${id}_hint`);
  choose.className = "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-[var(--pb-surface-muted)] px-3 text-xs font-bold text-[var(--pb-text)] transition hover:border-[var(--pb-form-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-60";
  choose.append(createIcon("upload", { className: "block h-3.5 w-3.5 leading-none" }), document.createTextNode(file ? "Ganti file" : "Pilih file"));
  choose.addEventListener("click", () => input.click());

  const name = document.createElement("p");
  name.id = `${id}_file_name`;
  // w-0 + flex-1: nama mengisi sisa baris tanpa ikut menentukan lebar, jadi
  // nama berkas yang panjang tidak turun ke bawah tombol dan tidak melebarkan form.
  const showName = (picked) => {
    name.className = picked
      ? "w-0 min-w-0 flex-1 truncate text-xs font-semibold text-[var(--pb-success)]"
      : "w-0 min-w-0 flex-1 truncate text-xs text-gray-500";
    name.textContent = picked ? picked.name : "Belum ada file dipilih";
    name.title = picked ? picked.name : "";
    choose.lastChild.textContent = picked ? "Ganti file" : "Pilih file";
  };
  showName(file);

  input.addEventListener("change", () => {
    const picked = input.files?.[0] ?? null;
    if (!picked) return;
    const error = proofFileError(picked);
    if (error) {
      input.value = "";
      showName(null);
      onFile?.(null, error);
      return;
    }
    showName(picked);
    onFile?.(picked, "");
  });

  const hint = document.createElement("p");
  hint.id = `${id}_hint`;
  hint.className = "text-[11px] text-gray-500";
  hint.textContent = PROOF_HINT;

  box.append(choose, name);
  wrapper.append(title, input, box, hint);
  return wrapper;
}
