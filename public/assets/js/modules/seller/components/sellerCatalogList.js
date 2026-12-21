import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { getListingStatusMeta } from "../../../utils/transactionStatus.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { CAR_PHOTO_CARD, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";

/**
 * Baris-baris daftar mobil di halaman Katalog seller (pages/carsPage.js).
 *
 * Khusus seller: halaman mobil Admin tetap memakai SellerCarsList.js (tabel),
 * jadi tampilan Admin tidak ikut berubah. Aksi dan aturannya sama dengan
 * SellerCarsList: Edit, Foto, Inspeksi, Pratinjau, Booking Offline (hanya
 * kalau canCreateOfflineBooking dan Booking Fee valid) dan Keluarkan dari
 * Listing (kecuali yang sudah dikeluarkan).
 */

// Nada pil mengikuti varian label status di utils/transactionStatus.js.
const LISTING_TONES = { success: "ok", warning: "warn", info: "info", danger: "bad", default: "muted" };
const INSPECTION_LABELS = { not_checked: "Belum dicek", partial: "Sebagian", completed: "Selesai" };
const TRANSMISSION_LABELS = { manual: "Manual", automatic: "Otomatis", cvt: "CVT" };

export function listingStatusPill(status) {
  const meta = getListingStatusMeta(status);
  return ShowroomPill(meta.label, LISTING_TONES[meta.variant] ?? "muted");
}

export function SellerCatalogCarRow(car, {
  onEdit = null,
  onArchive = null,
  onImages = null,
  onInspection = null,
  onPreview = null,
  canCreateOfflineBooking = null,
  onOfflineBooking = null,
  archiving = false,
} = {}) {
  const carId = car?.id ?? "unknown";
  const row = element("article", `slrc_car_row_${carId}_section`, "slrcat-car");

  const main = element("div", `slrc_car_identity_${carId}_section`, "slrcat-car-main");
  main.append(thumbnail(car));

  const copy = element("div", `slrc_car_copy_${carId}_section`, "slrcat-car-copy");
  copy.append(
    text("p", "slrcat-car-title", carTitle(car)),
    text("p", "slrcat-car-meta", carMeta(car)),
    text("p", "slrcat-car-price", formatCurrency(car.price_discount || car.price_cash || 0)),
  );
  const tags = element("div", `slrc_car_status_${carId}_section`, "slrcat-car-tags");
  tags.append(
    listingStatusPill(car.listing_status),
    text("span", "slrcat-tag", `Inspeksi: ${INSPECTION_LABELS[car.inspection_summary_status] ?? INSPECTION_LABELS.not_checked}`),
    text("span", "slrcat-tag", [`${Number(car.mileage_km ?? 0).toLocaleString("id-ID")} km`, car.location_name].filter(Boolean).join(" · ")),
  );
  copy.append(tags);
  if (car.external_sale_note) {
    const note = text("p", "slrcat-car-note", `Terjual di luar sistem: ${car.external_sale_note}`);
    note.id = `slrc_car_external_sale_note_${carId}_section`;
    copy.append(note);
  }
  main.append(copy);

  const actions = element("div", `slrc_car_actions_${carId}_section`, "slrcat-car-actions");

  if (canCreateOfflineBooking?.(car)) {
    const feeValid = Number.isSafeInteger(Number(car.dp_amount)) && Number(car.dp_amount) > 0;
    const booking = Button({
      label: "Booking Offline",
      variant: "ya",
      disabled: !feeValid,
      onClick: () => onOfflineBooking?.(car),
    });
    booking.id = `slrc_offline_booking_button_${carId}`;
    booking.prepend(createIcon("transaction", { className: "h-4 w-4" }));
    if (!feeValid) {
      booking.title = "Isi Booking Fee yang valid pada listing mobil terlebih dahulu.";
    }
    actions.append(booking);
  }

  const tools = element("div", `slrc_car_tools_${carId}_section`, "slrcat-tools-row");
  tools.append(
    toolButton(`slrc_edit_car_button_${carId}`, "Edit", "edit", () => onEdit?.(car)),
    toolButton(`slrc_car_images_button_${carId}`, "Foto", "image", () => onImages?.(car)),
    toolButton(`slrc_car_inspection_button_${carId}`, "Inspeksi", "clipboard", () => onInspection?.(car)),
    toolButton(`slrc_car_live_preview_button_${carId}`, "Pratinjau", "eye", () => onPreview?.(car)),
  );
  if (car.listing_status !== "archived") {
    const archive = toolButton(
      `slrc_archive_car_button_${carId}`,
      archiving ? "Memproses..." : "Keluarkan",
      "folder",
      () => onArchive?.(car),
    );
    archive.classList.add("slrcat-btn-danger");
    archive.disabled = archiving;
    archive.setAttribute("aria-label", `Keluarkan ${carTitle(car)} dari listing`);
    archive.title = "Keluarkan dari Listing";
    tools.append(archive);
  }
  tools.style.setProperty("--slrcat-n", String(tools.childElementCount));
  actions.append(tools);

  row.append(main, actions);
  return row;
}

function toolButton(id, label, icon, onClick) {
  const button = Button({ label, variant: "ghost", onClick });
  button.id = id;
  button.classList.add("slrs-btn-quiet");
  button.prepend(createIcon(icon, { className: "h-4 w-4" }));
  return button;
}

function thumbnail(car) {
  const frame = element("span", `slrc_car_thumb_${car?.id ?? "unknown"}`, "slrcat-thumb");
  const url = String(car?.cover_image_url ?? car?.cover_image ?? car?.car_cover_image ?? "").trim();
  if (url) {
    const image = document.createElement("img");
    image.src = carPhotoUrl(url, CAR_PHOTO_CARD);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.remove();
      frame.append(createIcon("carFront"));
    }, { once: true });
    frame.append(image);
  } else {
    frame.append(createIcon("carFront"));
  }
  return frame;
}

export function carTitle(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].filter(Boolean).join(" ") || "Mobil";
}

function carMeta(car) {
  const transmission = TRANSMISSION_LABELS[car?.transmission] ?? labelize(car?.transmission);
  return [car?.registration_date?.slice(0, 4), transmission, car?.primary_color, car?.license_plate_number]
    .filter(Boolean)
    .join(" · ") || "Detail listing belum lengkap";
}

function labelize(value) {
  return String(value ?? "").replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function element(tagName, id, className) {
  const node = document.createElement(tagName);
  node.id = id;
  node.className = className;
  return node;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = value ?? "";
  return node;
}
