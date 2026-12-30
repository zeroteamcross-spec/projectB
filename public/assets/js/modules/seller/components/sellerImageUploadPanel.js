import { createIcon } from "../../../theme/iconRegistry.js";
import { ensureSellerImagesStyle } from "./sellerImagesList.js";

/**
 * Kartu "Tambah foto". Tombol "Pilih foto" membungkus input file, jadi
 * tulisan bawaan browser ("Choose Files / No file chosen") tidak tampil.
 */
export function SellerImageUploadPanel({
  uploading = false,
  error = "",
  onFilesChange = null,
} = {}) {
  ensureSellerImagesStyle();
  const section = document.createElement("section");
  section.id = "slri_upload_section";
  section.className = "slrs-card slrph-upload";
  section.setAttribute("data-ds", "seller.images.upload");

  const head = document.createElement("div");
  head.className = "slrph-upload-head";
  const copy = document.createElement("div");
  copy.className = "slrph-upload-copy";
  const title = document.createElement("h2");
  title.textContent = "Tambah foto";
  const helper = document.createElement("p");
  helper.className = "slrph-hint";
  helper.textContent = "JPG, PNG, atau WebP, maksimal 5 MB per foto. Bisa pilih beberapa sekaligus.";
  copy.append(title, helper);
  head.append(createIcon("upload"), copy);
  section.append(head);

  if (error) {
    const errorNode = document.createElement("p");
    errorNode.id = "slri_upload_error";
    errorNode.className = "slrph-error";
    errorNode.setAttribute("role", "alert");
    errorNode.textContent = error;
    section.append(errorNode);
  }

  const pick = document.createElement("label");
  pick.id = "slri_upload_pick_button";
  pick.className = "slrph-pick";
  const input = document.createElement("input");
  input.id = "slri_upload_image_input";
  input.name = "image";
  input.type = "file";
  input.accept = "image/*";
  input.multiple = true;
  input.disabled = Boolean(uploading);
  input.addEventListener("change", () => {
    onFilesChange?.(input.files ?? []);
    input.value = "";
  });
  pick.append(createIcon("camera"), document.createTextNode(uploading ? "Mengunggah..." : "Pilih foto"), input);
  section.append(pick);

  const tip = document.createElement("p");
  tip.className = "slrph-hint";
  tip.textContent = "Gunakan foto eksterior dan interior yang terang.";
  section.append(tip);
  return section;
}
