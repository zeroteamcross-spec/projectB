import { createIcon } from "../../../theme/iconRegistry.js";
import { CAR_PHOTO_CARD, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { cropIcon } from "./sellerImageCropper.js";

/**
 * Satu foto di galeri mobil: foto (ketuk = layar penuh) dengan penanda
 * Cover atau nomor urut, lalu 6 tombol ikon dalam 2 baris (Lihat, Crop,
 * Jadikan cover / Naik, Turun, Hapus). Di HP dua foto sejajar, jadi satu
 * foto tidak lagi memakan satu layar karena tombol bertumpuk.
 */
export function SellerImageCard({
  image,
  index = 0,
  total = 1,
  busy = false,
  onPreview = null,
  onSetCover = null,
  onCrop = null,
  onDelete = null,
  onMoveUp = null,
  onMoveDown = null,
} = {}) {
  const imageKey = safeId(image.id ?? image.sort_order ?? index + 1);
  const position = index + 1;

  const tile = document.createElement("li");
  tile.id = `slri_image_card_${imageKey}_section`;
  tile.className = ["slrph-tile", image.is_cover ? "is-cover" : "", busy ? "is-busy" : ""].filter(Boolean).join(" ");
  tile.setAttribute("aria-busy", busy ? "true" : "false");

  const photo = document.createElement("button");
  photo.type = "button";
  photo.id = `slri_image_open_${imageKey}_button`;
  photo.className = "slrph-photo";
  photo.disabled = busy;
  photo.setAttribute("aria-label", `Lihat foto ${position} layar penuh`);
  photo.addEventListener("click", () => onPreview?.(image));
  const img = document.createElement("img");
  img.src = carPhotoUrl(image.file_path, CAR_PHOTO_CARD);
  img.alt = image.file_name ?? `Foto ${position}`;
  img.decoding = "async";
  // Tidak "lazy": galeri kecil dan langsung tampil, jadi tidak ada manfaat
  // menunda, hanya risiko foto tidak pernah muncul.
  const badge = document.createElement("span");
  badge.className = image.is_cover ? "slrph-badge is-cover" : "slrph-badge";
  if (image.is_cover) {
    badge.append(createIcon("star"), document.createTextNode("Cover"));
  } else {
    badge.textContent = String(position);
  }
  photo.append(img, badge);

  const tools = document.createElement("div");
  tools.className = "slrph-tools";
  tools.append(
    tool(`slri_image_preview_${imageKey}_button`, "Lihat layar penuh", createIcon("eye"), busy, () => onPreview?.(image)),
    onCrop ? tool(`slri_image_crop_${imageKey}_button`, "Crop foto", cropIcon("h-4 w-4"), busy, () => onCrop(image)) : spacer(),
    image.is_cover
      ? tool(`slri_image_cover_${imageKey}_badge`, "Sudah jadi cover", createIcon("star"), true, null, "is-on")
      : tool(`slri_image_set_cover_${imageKey}_button`, "Jadikan cover", createIcon("star"), busy || !onSetCover, () => onSetCover?.(image)),
    tool(`slri_image_move_up_${imageKey}_button`, "Pindah ke depan", createIcon("arrowLeft"), busy || index <= 0, () => onMoveUp?.(image)),
    tool(`slri_image_move_down_${imageKey}_button`, "Pindah ke belakang", createIcon("arrowRight"), busy || index >= total - 1, () => onMoveDown?.(image)),
    tool(`slri_image_delete_${imageKey}_button`, "Hapus foto", createIcon("trash"), busy, () => onDelete?.(image), "is-danger"),
  );

  tile.append(photo, tools);
  return tile;
}

function tool(id, label, icon, disabled, onClick, tone = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = tone ? `slrph-tool ${tone}` : "slrph-tool";
  button.disabled = Boolean(disabled);
  button.title = label;
  button.setAttribute("aria-label", label);
  button.append(icon);
  if (onClick) {
    button.addEventListener("click", onClick);
  }
  return button;
}

function spacer() {
  const node = document.createElement("span");
  node.className = "slrph-tool is-empty";
  node.setAttribute("aria-hidden", "true");
  return node;
}

function safeId(value) {
  return String(value ?? "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "item";
}
