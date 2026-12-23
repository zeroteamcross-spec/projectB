import { formatCurrency } from "../../../utils/formatCurrency.js";
import { getListingStatusMeta } from "../../../utils/transactionStatus.js";
import { AdminList, adminAction, adminActions, adminMain, adminPill, adminPills, adminStack, formatCount } from "./adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };
const INSPECTION = {
  not_checked: { label: "Inspeksi belum dicek", tone: "neutral" },
  partial: { label: "Inspeksi sebagian", tone: "warning" },
  completed: { label: "Inspeksi selesai", tone: "success" },
};

/**
 * Daftar Katalog Mobil di Admin. Halaman showroom tetap memakai
 * SellerCarsList; id tombolnya (slrc_*) sengaja sama supaya skrip uji lama
 * tetap menemukan tombol yang sama.
 */
export function AdminCarsList({
  cars = [],
  totalItems = cars.length,
  onEdit = null,
  onArchive = null,
  onImages = null,
  onInspection = null,
  onPreview = null,
  onMarkSoldExternal = null,
  pager = null,
} = {}) {
  return AdminList({
    id: "slrc_cars_table_section",
    ds: "admin.cars.list",
    title: "Daftar mobil",
    count: `${formatCount(totalItems)} mobil`,
    rows: cars,
    rowId: (car) => `slrc_car_row_${car.id}_section`,
    rowClassName: (car) => (car.listing_status === "archived" ? "is-muted" : ""),
    template: "minmax(0, 1fr) 11rem 8.5rem 14rem",
    columns: [
      {
        label: "Mobil",
        render: (car) => {
          const cover = coverUrl(car);
          const main = adminMain({
            lead: cover ? { image: cover, alt: carTitle(car), wide: true, fallbackIcon: "car" } : { icon: "car", wide: true, placeholder: "Belum ada foto" },
            title: carTitle(car),
            subtitle: carMeta(car),
            meta: [
              { icon: "showroom", text: showroomName(car) },
              { icon: "gauge", text: `${Number(car.mileage_km ?? 0).toLocaleString("id-ID")} km` },
              { icon: "location", text: car.location_name || "" },
            ],
          });
          main.id = `slrc_car_identity_${car.id}_section`;
          if (car.external_sale_note) {
            const note = document.createElement("p");
            note.id = `slrc_car_external_sale_note_${car.id}_section`;
            note.className = "adcars-note";
            note.textContent = `Terjual di luar sistem: ${car.external_sale_note}`;
            main.querySelector(".adu-main-copy")?.append(note);
          }
          return main;
        },
      },
      {
        label: "Status",
        render: (car) => {
          const pills = adminCarStatusPills(car);
          // Selalu bertumpuk: status listing di atas, inspeksi di bawah.
          pills.classList.add("is-column");
          pills.id = `slrc_car_status_${car.id}_section`;
          return pills;
        },
      },
      {
        label: "Harga",
        render: (car) => priceStack(car),
      },
      {
        label: "Aksi",
        actions: true,
        render: (car) => actionButtons(car, { onEdit, onArchive, onImages, onInspection, onPreview, onMarkSoldExternal }),
      },
    ],
    emptyTitle: "Mobil belum tersedia",
    emptyText: "Belum ada listing mobil yang cocok dengan filter.",
    emptyIcon: "car",
    pager,
  });
}

/** Semua tombol berupa ikon berukuran sama; namanya muncul saat kursor diarahkan. */
function actionButtons(car, { onEdit, onArchive, onImages, onInspection, onPreview, onMarkSoldExternal }) {
  const carId = car?.id ?? "unknown";
  const buttons = [
    adminAction({ id: `slrc_edit_car_button_${carId}`, label: "Edit", icon: "edit", variant: "netral", iconOnly: true, onClick: () => onEdit?.(car) }),
    adminAction({ id: `slrc_car_images_button_${carId}`, label: "Foto", icon: "image", variant: "netral", iconOnly: true, onClick: () => onImages?.(car) }),
    adminAction({ id: `slrc_car_inspection_button_${carId}`, label: "Inspeksi", icon: "clipboard", variant: "netral", iconOnly: true, onClick: () => onInspection?.(car) }),
    adminAction({ id: `slrc_car_live_preview_button_${carId}`, label: "Pratinjau", icon: "eye", variant: "netral", iconOnly: true, onClick: () => onPreview?.(car) }),
  ];
  if (onMarkSoldExternal && car.listing_status !== "sold" && car.listing_status !== "archived") {
    buttons.push(adminAction({ id: `slrc_mark_sold_external_button_${carId}`, label: "Tandai Terjual (Luar Sistem)", icon: "circleCheck", variant: "ya", iconOnly: true, onClick: () => onMarkSoldExternal(car) }));
  }
  if (car.listing_status !== "archived") {
    buttons.push(adminAction({ id: `slrc_archive_car_button_${carId}`, label: "Keluarkan dari Listing", icon: "folder", variant: "tidak", iconOnly: true, onClick: () => onArchive?.(car) }));
  }
  const wrap = adminActions(buttons);
  wrap.id = `slrc_car_actions_${carId}_section`;
  return wrap;
}

/** Harga jual; harga cash dicoret bila ada harga diskon yang lebih rendah. */
function priceStack(car) {
  const cash = Number(car.price_cash || 0);
  const discount = Number(car.price_discount || 0);
  const stack = adminStack(formatCurrency(discount || cash || 0), "", { strong: true });
  if (discount && cash > discount) {
    const old = document.createElement("s");
    old.className = "adu-stack-sub";
    old.textContent = formatCurrency(cash);
    stack.append(old);
  }
  return stack;
}

function showroomName(car) {
  return car.showroom_name || car.showroom?.name || (car.showroom_id ? `Showroom #${car.showroom_id}` : "");
}

function coverUrl(car) {
  const value = String(car?.cover_image ?? car?.cover_image_url ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) return value;
  return `/${value}`;
}

/** Label status listing dan status inspeksi (juga dipakai pratinjau mobil admin). */
export function adminCarStatusPills(car) {
  const listing = getListingStatusMeta(car?.listing_status);
  const inspection = INSPECTION[car?.inspection_summary_status ?? "not_checked"] ?? { label: `Inspeksi ${car?.inspection_summary_status}`, tone: "neutral" };
  return adminPills([
    adminPill(listing.label, TONE[listing.variant] ?? "neutral"),
    adminPill(inspection.label, inspection.tone),
  ]);
}

export function adminCarTitle(car) {
  return carTitle(car ?? {});
}

function carTitle(car) {
  return [car.brand_name, car.model_name, car.sub_model_name].filter(Boolean).join(" ") || "Mobil";
}

function carMeta(car) {
  return [car.registration_date?.slice(0, 4), labelize(car.transmission), car.primary_color, car.license_plate_number]
    .filter(Boolean)
    .join(" · ") || "Detail listing belum lengkap";
}

function labelize(value) {
  return String(value ?? "").replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
