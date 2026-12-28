import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { getListingStatusMeta } from "../../../utils/transactionStatus.js";
import { CAR_PHOTO_CARD, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";

/**
 * Baris-baris daftar mobil di halaman Katalog seller (pages/carsPage.js).
 *
 * Khusus seller: halaman mobil Admin tetap memakai SellerCarsList.js (tabel),
 * jadi tampilan Admin tidak ikut berubah. Aksi dan aturannya sama dengan
 * SellerCarsList: Edit, Foto, Inspeksi, Pratinjau, Booking Offline (hanya
 * kalau canCreateOfflineBooking dan Booking Fee valid) dan Keluarkan dari
 * Listing (kecuali yang sudah dikeluarkan).
 *
 * Tiap status iklan punya warnanya sendiri (data-status), dipakai sama oleh
 * garis tepi kartu, pil status, dan titik di tombol saring status.
 */

const INSPECTION_LABELS = { not_checked: "Belum dicek", partial: "Sebagian", completed: "Selesai" };
const TRANSMISSION_LABELS = { manual: "Manual", automatic: "Otomatis", cvt: "CVT" };

/** Status inspeksi sesuai versi showroom: upload = jumlah file, input = status checklist. */
function inspectionFact(car) {
  if (car?.inspection_mode === "upload") {
    const total = Number(car?.inspection_file_count ?? 0);
    const tag = fact("clipboard", total > 0 ? `Inspeksi: ${total.toLocaleString("id-ID")} file` : "Inspeksi: Belum upload", "slrcat-insp");
    tag.dataset.state = total > 0 ? "completed" : "not_checked";
    return tag;
  }
  const inspection = String(car?.inspection_summary_status ?? "");
  const key = INSPECTION_LABELS[inspection] ? inspection : "not_checked";
  const tag = fact("clipboard", `Inspeksi: ${INSPECTION_LABELS[key]}`, "slrcat-insp");
  tag.dataset.state = key;
  return tag;
}

/** Kunci warna status iklan; status lain memakai warna Draft. */
export function listingStatusKey(status) {
  const key = String(status ?? "").trim().toLowerCase();
  return ["draft", "published", "reserved", "sold", "view_sold", "archived"].includes(key) ? key : "draft";
}

export function listingStatusPill(status) {
  const pill = document.createElement("span");
  pill.className = "slrcat-status";
  pill.dataset.status = listingStatusKey(status);
  const dot = document.createElement("span");
  dot.className = "slrcat-status-dot";
  dot.setAttribute("aria-hidden", "true");
  pill.append(dot, document.createTextNode(getListingStatusMeta(status).label));
  return pill;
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
  row.dataset.status = listingStatusKey(car?.listing_status);

  const main = element("div", `slrc_car_identity_${carId}_section`, "slrcat-car-main");
  main.append(thumbnail(car));

  const copy = element("div", `slrc_car_copy_${carId}_section`, "slrcat-car-copy");
  const head = element("div", `slrc_car_status_${carId}_section`, "slrcat-car-head");
  head.append(text("p", "slrcat-car-title", carTitle(car)), listingStatusPill(car?.listing_status));
  copy.append(
    head,
    text("p", "slrcat-car-meta", carMeta(car)),
    text("p", "slrcat-car-price", formatCurrency(car.price_discount || car.price_cash || 0)),
  );

  const facts = element("div", `slrc_car_facts_${carId}_section`, "slrcat-car-facts");
  facts.append(inspectionFact(car), fact("gauge", `${Number(car.mileage_km ?? 0).toLocaleString("id-ID")} km`));
  if (car.location_name) {
    facts.append(fact("location", car.location_name));
  }
  copy.append(facts);
  if (car.external_sale_note) {
    const note = text("p", "slrcat-car-note", `Terjual di luar sistem: ${car.external_sale_note}`);
    note.id = `slrc_car_external_sale_note_${carId}_section`;
    copy.append(note);
  }
  main.append(copy);

  const actions = element("div", `slrc_car_actions_${carId}_section`, "slrcat-car-actions");

  const tools = element("div", `slrc_car_tools_${carId}_section`, "slrcat-tools-row");
  tools.setAttribute("role", "group");
  tools.setAttribute("aria-label", `Aksi ${carTitle(car)}`);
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
  actions.append(tools);

  if (canCreateOfflineBooking?.(car)) {
    const feeValid = Number.isSafeInteger(Number(car.dp_amount)) && Number(car.dp_amount) > 0;
    const booking = Button({
      label: "Booking Offline",
      variant: "ya",
      disabled: !feeValid,
      onClick: () => onOfflineBooking?.(car),
    });
    booking.id = `slrc_offline_booking_button_${carId}`;
    booking.classList.add("slrcat-booking");
    booking.prepend(createIcon("transaction", { className: "h-4 w-4" }));
    if (!feeValid) {
      booking.title = "Isi Booking Fee yang valid pada listing mobil terlebih dahulu.";
    }
    actions.append(booking);
  }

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

function fact(icon, label, className = "") {
  const node = document.createElement("span");
  node.className = className ? `slrcat-fact ${className}` : "slrcat-fact";
  node.append(createIcon(icon), text("span", "", label));
  return node;
}

function thumbnail(car) {
  const frame = element("span", `slrc_car_thumb_${car?.id ?? "unknown"}`, "slrcat-thumb");
  const url = String(car?.cover_image_url ?? car?.cover_image ?? car?.car_cover_image ?? "").trim();
  const showEmpty = () => {
    frame.classList.add("is-empty");
    frame.append(createIcon("carFront"), text("span", "slrcat-thumb-text", "Belum ada foto"));
  };
  if (url) {
    const image = document.createElement("img");
    image.src = carPhotoUrl(url, CAR_PHOTO_CARD);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.remove();
      showEmpty();
    }, { once: true });
    frame.append(image);
  } else {
    showEmpty();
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
