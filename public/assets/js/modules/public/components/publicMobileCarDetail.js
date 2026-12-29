import { createIcon } from "../../../theme/iconRegistry.js";
import { transmissionLabel } from "../../../utils/transmissionLabel.js";
import { carBodyTypeLabel } from "../../../core/carBodyTypes.js";
import { batteryCapacityText, electricRangeText, engineCapacityText, isElectricCar } from "../../../utils/electricCarSpecs.js";
import { getListingLockStatus } from "../../../utils/transactionStatus.js";
import { fallbackCarImageUrl, normalizeImages } from "./publicCarGallery.js";
import { CAR_PHOTO_LARGE, CAR_PHOTO_SMALL, carPhotoUrl, inspectionPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { openPhotoViewer } from "./publicPhotoViewer.js";
import { inspectionMode } from "../../../utils/inspectionFiles.js";
import { inspectionCategoryLabel, inspectionItemStatus } from "../../../utils/inspectionLabels.js";

const STYLE_ID = "pb-public-mobile-car-detail-style";

/**
 * Detail mobil versi HP (desain "UI Detail Mobil"): foto + thumbnail, nama
 * dan harga, kotak spesifikasi, laporan inspeksi, dan bar bawah Booking
 * Sekarang + Visit Dealer + ikon WA (Konsultasi). Desktop tetap memakai tata
 * letak lama.
 * Menu bawah dan header shell disembunyikan selama halaman ini tampil.
 */
export function PublicMobileCarDetail({ car, images = [], inspection = null, inspectionFiles = [], onBack = null, onBook = null, onInfo = null, onVisit = null } = {}) {
  ensureStyles();
  const root = document.createElement("main");
  root.id = "pcdm_page";
  root.className = "pcdm";

  const back = document.createElement("button");
  back.type = "button";
  back.id = "pcdm_back_button";
  back.className = "pcdm-back";
  back.setAttribute("aria-label", "Kembali ke katalog");
  back.append(createIcon("arrowLeft"));
  back.addEventListener("click", () => onBack?.());

  const topBar = document.createElement("div");
  topBar.className = "pcdm-topbar";
  const heading = document.createElement("p");
  heading.className = "pcdm-topbar__title";
  heading.textContent = "Detail";
  topBar.append(back, heading);

  const description = descriptionCard(car);
  const inspectionSection = inspectionCard(car, inspection, inspectionFiles);
  root.append(
    topBar,
    gallery(car, images),
    titleBlock(car),
    specGrid(car),
    ...(description ? [description] : []),
    ...(inspectionSection ? [inspectionSection] : []),
    actionBar(car, onBook, onInfo, onVisit),
  );
  return root;
}

/**
 * Kerangka sementara selama data mobil dimuat: bentuknya sama dengan
 * PublicMobileCarDetail (foto, nama dan harga, kotak spesifikasi, laporan
 * inspeksi, bar bawah), supaya halaman tidak berganti tampilan saat data tiba.
 */
export function PublicMobileCarDetailSkeleton({ onBack = null } = {}) {
  ensureStyles();
  const root = document.createElement("main");
  root.id = "pcdm_loading_page";
  root.className = "pcdm";
  root.setAttribute("aria-busy", "true");
  root.setAttribute("aria-label", "Memuat detail mobil");

  const back = document.createElement("button");
  back.type = "button";
  back.id = "pcdm_back_button";
  back.className = "pcdm-back";
  back.setAttribute("aria-label", "Kembali ke katalog");
  back.append(createIcon("arrowLeft"));
  back.addEventListener("click", () => onBack?.());
  const topBar = document.createElement("div");
  topBar.className = "pcdm-topbar";
  const heading = document.createElement("p");
  heading.className = "pcdm-topbar__title";
  heading.textContent = "Detail";
  topBar.append(back, heading);

  const bone = (className) => {
    const el = document.createElement("div");
    el.className = `pcdm-bone ${className}`;
    return el;
  };
  const title = document.createElement("div");
  title.className = "pcdm-title pcdm-title--loading";
  title.append(bone("pcdm-bone--name"), bone("pcdm-bone--price"));

  const specs = document.createElement("section");
  specs.className = "pcdm-specs";
  for (let index = 0; index < 8; index += 1) {
    const box = document.createElement("div");
    box.className = "pcdm-spec";
    box.append(bone("pcdm-bone--label"), bone("pcdm-bone--value"));
    specs.append(box);
  }

  const description = document.createElement("section");
  description.className = "pcdm-description pcdm-description--loading";
  description.append(bone("pcdm-bone--heading"), bone("pcdm-bone--line"));

  const bar = document.createElement("div");
  bar.className = "pcdm-actions pcdm-actions--loading";
  bar.append(bone("pcdm-bone--button"), bone("pcdm-bone--button"), bone("pcdm-bone--button pcdm-bone--round"));

  root.append(topBar, bone("pcdm-bone--photo"), title, specs, description, bar);
  return root;
}

function gallery(car, images) {
  const urls = normalizeImages(car, images);
  const wrap = document.createElement("section");
  wrap.className = "pcdm-gallery";
  let current = 0;

  const main = document.createElement("img");
  main.id = "pcdm_main_image";
  main.className = "pcdm-gallery__main";
  main.alt = carName(car);
  main.src = carPhotoUrl(urls[0], CAR_PHOTO_LARGE) || fallbackCarImageUrl();
  main.addEventListener("error", () => { main.src = fallbackCarImageUrl(); }, { once: true });

  if (urls.length) {
    // Ketuk foto untuk melihatnya layar penuh.
    const open = document.createElement("button");
    open.type = "button";
    open.id = "pcdm_main_photo_button";
    open.className = "pcdm-gallery__open";
    open.setAttribute("aria-label", "Lihat foto layar penuh");
    const badge = document.createElement("span");
    badge.className = "pcdm-gallery__expand";
    badge.setAttribute("aria-hidden", "true");
    const icon = document.createElement("i");
    icon.className = "fa-solid fa-expand";
    badge.append(icon);
    open.append(main, badge);
    open.addEventListener("click", () => openPhotoViewer({
      urls,
      index: current,
      alt: carName(car),
      onClose: (index) => showPhoto(index),
    }));
    wrap.append(open);
  } else {
    wrap.append(main);
  }

  // Halaman bisa sudah digambar ulang saat foto layar penuh ditutup, jadi
  // foto utama dan thumbnail dicari lagi dari dokumen.
  function showPhoto(index) {
    current = index;
    const target = document.getElementById("pcdm_main_image") ?? main;
    target.src = carPhotoUrl(urls[index], CAR_PHOTO_LARGE);
    document.querySelectorAll("#pcdm_thumbs .pcdm-thumb").forEach((node, position) => {
      node.dataset.active = String(position === index);
    });
  }

  if (urls.length > 1) {
    const strip = document.createElement("div");
    strip.id = "pcdm_thumbs";
    strip.className = "pcdm-gallery__thumbs";
    urls.forEach((url, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pcdm-thumb";
      button.dataset.active = String(index === 0);
      button.setAttribute("aria-label", `Foto ${index + 1}`);
      const img = document.createElement("img");
      img.src = carPhotoUrl(url, CAR_PHOTO_SMALL);
      img.alt = "";
      img.loading = "lazy";
      button.append(img);
      button.addEventListener("click", () => {
        current = index;
        main.src = carPhotoUrl(url, CAR_PHOTO_LARGE);
        strip.querySelectorAll(".pcdm-thumb").forEach((node) => { node.dataset.active = String(node === button); });
      });
      strip.append(button);
    });
    wrap.append(strip);
  }

  return wrap;
}

function titleBlock(car) {
  const wrap = document.createElement("section");
  wrap.className = "pcdm-title";
  const name = document.createElement("h1");
  name.textContent = carName(car);
  const price = document.createElement("p");
  price.id = "pcdm_price";
  price.textContent = priceText(car);
  wrap.append(name, price);
  return wrap;
}

function specGrid(car) {
  const grid = document.createElement("section");
  grid.id = "pcdm_specs";
  grid.className = "pcdm-specs";
  const year = String(car?.registration_date ?? "").slice(0, 4);
  [
    ["Tahun", /^\d{4}$/.test(year) ? year : ""],
    ["Transmisi", transmissionLabel(car?.transmission)],
    ["Kilometer", Number(car?.mileage_km) > 0 ? `${formatNumber(car.mileage_km)} km` : ""],
    ...(isElectricCar(car)
      ? [["Kapasitas Baterai", batteryCapacityText(car)], ["Jarak Sekali Isi", electricRangeText(car)]]
      : [["Kapasitas Mesin", engineCapacityText(car)]]),
    ["Tipe", carBodyTypeLabel(String(car?.body_type ?? ""))],
    ["Kursi", Number(car?.seat_count) > 0 ? `${car.seat_count} Kursi` : ""],
    ["Warna", String(car?.primary_color ?? "").trim()],
    ["Bahan Bakar", fuelTypeLabel(car?.fuel_type)],
  ].forEach(([label, value]) => {
    const box = document.createElement("div");
    box.className = "pcdm-spec";
    const small = document.createElement("span");
    small.textContent = label;
    const strong = document.createElement("strong");
    strong.textContent = value || "-";
    box.append(small, strong);
    grid.append(box);
  });
  return grid;
}

function fuelTypeLabel(value) {
  return { bensin: "Bensin", solar: "Solar", hybrid: "Hybrid", listrik: "Listrik" }[String(value ?? "").toLowerCase()] ?? "";
}

/**
 * Deskripsi yang ditulis seller di form mobil (langkah 3), apa adanya dengan
 * baris barunya. Deskripsi kosong: kotaknya tidak tampil.
 */
function descriptionCard(car) {
  const text = String(car?.description ?? "").trim();
  if (!text) {
    return null;
  }
  const card = document.createElement("section");
  card.id = "pcdm_description";
  card.className = "pcdm-description";
  const title = document.createElement("h2");
  title.textContent = "Deskripsi";
  const body = document.createElement("p");
  body.textContent = text;
  card.append(title, body);
  return card;
}

/**
 * Inspeksi di bawah Deskripsi (sejak 2026-12-28), sesuai versi yang dipilih
 * showroom: versi upload = gambar (ketuk untuk layar penuh) dan PDF; versi
 * input = laporan checklist yang sudah diterbitkan. Tanpa data: tidak tampil.
 */
function inspectionCard(car, inspection, files) {
  if (inspectionMode(car?.inspection_mode) === "upload") {
    return uploadedInspectionCard(car, Array.isArray(files) ? files : []);
  }
  return reportInspectionCard(inspection);
}

function uploadedInspectionCard(car, files) {
  const photos = files.filter((file) => file?.kind !== "pdf" && file?.file_path);
  const documents = files.filter((file) => file?.kind === "pdf" && file?.file_path);
  if (!photos.length && !documents.length) {
    return null;
  }

  const card = inspectionShell("upload");
  if (photos.length) {
    const grid = document.createElement("div");
    grid.className = "pcdm-insp-photos";
    const large = photos.map((file) => inspectionPhotoUrl(file.file_path, CAR_PHOTO_LARGE));
    photos.forEach((file, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.id = `pcdm_inspection_photo_${index + 1}`;
      button.className = "pcdm-insp-photo";
      button.setAttribute("aria-label", `Lihat gambar inspeksi ${index + 1} layar penuh`);
      const image = document.createElement("img");
      image.src = inspectionPhotoUrl(file.file_path, CAR_PHOTO_SMALL);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      button.append(image);
      button.addEventListener("click", () => openPhotoViewer({ urls: large, index, alt: `Gambar inspeksi ${carName(car)}` }));
      grid.append(button);
    });
    card.append(grid);
  }

  if (documents.length) {
    const list = document.createElement("div");
    list.className = "pcdm-insp-docs";
    documents.forEach((file, index) => {
      const link = document.createElement("a");
      link.id = `pcdm_inspection_pdf_${index + 1}`;
      link.className = "pcdm-insp-doc";
      link.href = file.file_path;
      link.target = "_blank";
      link.rel = "noopener";
      const icon = document.createElement("span");
      icon.className = "pcdm-insp-doc__icon";
      icon.textContent = "PDF";
      const label = document.createElement("span");
      label.className = "pcdm-insp-doc__label";
      label.textContent = documents.length > 1 ? `Laporan inspeksi ${index + 1}` : "Laporan inspeksi";
      const action = document.createElement("span");
      action.className = "pcdm-insp-doc__action";
      action.textContent = "Lihat PDF";
      link.append(icon, label, action);
      list.append(link);
    });
    card.append(list);
  }
  return card;
}

/** Laporan checklist yang sudah diterbitkan: catatan, jumlah per kondisi, item per bagian. */
function reportInspectionCard(report) {
  const items = Array.isArray(report?.items) ? report.items : [];
  if (!report?.id || String(report?.report_status ?? "") !== "published" || !items.length) {
    return null;
  }

  const card = inspectionShell("report");
  const notes = String(report.summary_notes ?? "").trim();
  if (notes) {
    const summary = document.createElement("p");
    summary.className = "pcdm-insp-notes";
    summary.textContent = notes;
    card.append(summary);
  }

  const counts = new Map();
  items.forEach((item) => {
    const status = inspectionItemStatus(item?.result_status);
    const entry = counts.get(status.key) ?? { ...status, total: 0 };
    entry.total += 1;
    counts.set(status.key, entry);
  });
  const tally = document.createElement("div");
  tally.className = "pcdm-insp-tally";
  ["good", "fair", "bad", "not_available"].forEach((key) => {
    const entry = counts.get(key);
    if (entry) {
      tally.append(statusChip(entry.label, entry.tone, entry.total));
    }
  });
  card.append(tally);

  const groups = new Map();
  items.forEach((item) => {
    const category = String(item?.template?.category_name ?? item?.category_name ?? "").trim() || "general";
    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category).push(item);
  });
  groups.forEach((groupItems, category) => {
    const group = document.createElement("details");
    group.className = "pcdm-insp-group";
    const head = document.createElement("summary");
    const name = document.createElement("span");
    name.textContent = inspectionCategoryLabel(category);
    const count = document.createElement("span");
    count.className = "pcdm-insp-group__count";
    const attention = groupItems.filter((item) => ["fair", "bad"].includes(inspectionItemStatus(item?.result_status).key)).length;
    count.textContent = attention ? `${groupItems.length} item · ${attention} perlu perhatian` : `${groupItems.length} item`;
    head.append(name, count);
    const list = document.createElement("ul");
    groupItems.forEach((item) => {
      const status = inspectionItemStatus(item?.result_status);
      const row = document.createElement("li");
      const label = document.createElement("span");
      label.className = "pcdm-insp-item";
      label.textContent = String(item?.item_name ?? item?.item_name_snapshot ?? "").trim() || "Item inspeksi";
      row.append(label, statusChip(status.label, status.tone));
      const note = String(item?.notes ?? "").trim();
      if (note) {
        const small = document.createElement("small");
        small.textContent = note;
        row.append(small);
      }
      list.append(row);
    });
    group.append(head, list);
    card.append(group);
  });
  return card;
}

function inspectionShell(kind) {
  const card = document.createElement("section");
  card.id = "pcdm_inspection";
  card.className = "pcdm-description pcdm-insp";
  card.dataset.kind = kind;
  const title = document.createElement("h2");
  title.textContent = "Inspeksi";
  card.append(title);
  return card;
}

function statusChip(label, tone, total = null) {
  const chip = document.createElement("span");
  chip.className = `pcdm-insp-chip is-${tone}`;
  chip.textContent = total === null ? label : `${label} ${total}`;
  return chip;
}

/**
 * Booking Sekarang, Visit Dealer (jadwal datang ke showroom), lalu tombol
 * kecil ikon WA untuk Konsultasi (keputusan pemilik produk 2026-12-29).
 */
function actionBar(car, onBook, onInfo, onVisit) {
  const bar = document.createElement("div");
  bar.id = "pcdm_action_bar";
  bar.className = "pcdm-actions";
  const lock = getListingLockStatus({ car });

  const book = document.createElement("button");
  book.type = "button";
  book.id = "pcdm_booking_button";
  book.className = "pcdm-actions__book";
  book.textContent = lock.locked ? lock.label : "Booking Sekarang";
  book.disabled = lock.locked;
  if (!lock.locked) {
    book.addEventListener("click", () => onBook?.(car));
  }

  const visit = document.createElement("button");
  visit.type = "button";
  visit.id = "pcdm_visit_button";
  visit.className = "pcdm-actions__visit";
  visit.textContent = "Visit Dealer";
  visit.disabled = lock.locked;
  if (!lock.locked) {
    visit.addEventListener("click", () => onVisit?.(car));
  }

  const info = document.createElement("button");
  info.type = "button";
  info.id = "pcdm_info_button";
  info.className = "pcdm-actions__info";
  info.setAttribute("aria-label", "Konsultasi lewat WhatsApp");
  info.title = "Konsultasi lewat WhatsApp";
  info.append(createIcon("whatsapp"));
  info.addEventListener("click", () => onInfo?.(car));

  bar.append(book, visit, info);
  return bar;
}

function carName(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].map((part) => String(part ?? "").trim()).filter(Boolean).join(" ") || "Mobil pilihan";
}

function priceText(car) {
  const cash = Number(car?.price_cash ?? 0);
  const discount = Number(car?.price_discount ?? 0);
  const value = discount > 0 && discount < cash ? discount : (cash || Number(car?.price_credit ?? 0));
  return value > 0 ? `Rp${formatNumber(value)}` : "Konsultasikan harga";
}

function formatNumber(value) {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    body:has(.pcdm) header[data-ds="shell.public.header"],
    body:has(.pcdm) #byr_mobile_footer_nav,
    body:has(.pcdm) [data-ds="shell.public.root"] > div:empty { display: none !important; }
    body:has(.pcdm),
    body:has(.pcdm) [data-ds="shell.public.root"],
    body:has(.pcdm) main:has(> * > .pcdm) { background: #fff !important; }
    *:has(> .pcdm) { padding-bottom: 0 !important; }
    .pcdm {
      min-height: 100dvh;
      background: #fff;
      color: #111;
      padding: 10px 16px calc(92px + env(safe-area-inset-bottom, 0px));
      display: grid;
      gap: 12px;
      align-content: start;
    }
    .pcdm-back {
      width: 36px; height: 36px; margin-left: -8px;
      display: inline-flex; align-items: center; justify-content: center;
      color: #8a8a8a; font-size: 18px; background: none; border: 0;
    }
    .pcdm-topbar { display: flex; align-items: center; gap: 4px; }
    .pcdm-topbar__title { margin: 0; font-size: 16px; font-weight: 600; color: #1f1f1f; }
    .pcdm-gallery { display: grid; gap: 12px; min-width: 0; }
    .pcdm-gallery__main {
      width: 100%; aspect-ratio: 15 / 8; object-fit: cover;
      border-radius: 12px; background: #f0f0f0;
    }
    .pcdm-gallery__open {
      position: relative; display: block; width: 100%; padding: 0; border: 0;
      border-radius: 12px; background: none; cursor: zoom-in;
    }
    .pcdm-gallery__open .pcdm-gallery__main { display: block; }
    .pcdm-gallery__open:focus-visible { outline: 2px solid #111; outline-offset: 2px; }
    .pcdm-gallery__expand {
      position: absolute; right: 10px; bottom: 10px;
      display: grid; place-items: center; width: 32px; height: 32px;
      border-radius: 999px; color: #fff; font-size: 13px;
      background: rgba(0, 0, 0, 0.45);
      -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    }
    .pcdm-gallery__thumbs {
      display: flex; gap: 8px; overflow-x: auto; margin-right: -16px; padding-right: 16px;
      scrollbar-width: none;
    }
    .pcdm-gallery__thumbs::-webkit-scrollbar { display: none; }
    .pcdm-thumb {
      flex: 0 0 auto; width: 64px; height: 64px; padding: 0; border-radius: 10px;
      overflow: hidden; border: 2px solid transparent; background: #f0f0f0;
    }
    .pcdm-thumb[data-active="true"] { border-color: #c9c9c9; }
    .pcdm-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pcdm-title { padding: 0 4px; }
    .pcdm-title h1 { margin: 0; font-size: 20px; line-height: 1.15; font-weight: 800; letter-spacing: -0.01em; }
    .pcdm-title p { margin: 2px 0 0; font-size: 15px; font-weight: 800; }
    .pcdm-specs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .pcdm-spec {
      display: grid; gap: 2px; min-width: 0;
      background: #f0f0f0; border-radius: 10px; padding: 10px 12px;
    }
    /* Jumlah kotak ganjil (mobil listrik): kotak terakhir selebar dua kolom. */
    .pcdm-spec:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .pcdm-spec span { font-size: 12px; color: #8a8a8a; }
    .pcdm-spec strong { font-size: 14px; font-weight: 700; overflow-wrap: anywhere; }
    .pcdm-description {
      border: 1px solid #bdbdbd; border-radius: 12px; padding: 12px 14px 14px;
    }
    .pcdm-description h2 { margin: 0; font-size: 15px; font-weight: 800; }
    .pcdm-description p {
      margin: 6px 0 0; font-size: 13px; line-height: 1.6; color: #4a4a4a;
      white-space: pre-line; overflow-wrap: anywhere;
    }
    .pcdm-insp { display: grid; gap: 10px; }
    .pcdm-insp h2 { margin: 0; }
    .pcdm-insp-photos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
    .pcdm-insp-photo {
      aspect-ratio: 1; padding: 0; border: 0; border-radius: 10px; overflow: hidden;
      background: #f0f0f0; cursor: pointer;
    }
    .pcdm-insp-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pcdm-insp-photo:focus-visible, .pcdm-insp-doc:focus-visible { outline: 2px solid #1e81b0; outline-offset: 2px; }
    .pcdm-insp-docs { display: grid; gap: 6px; }
    .pcdm-insp-doc {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px;
      padding: 8px 10px; border-radius: 10px; background: #f0f0f0; color: #1f1f1f; text-decoration: none;
    }
    .pcdm-insp-doc__icon {
      display: grid; place-items: center; width: 34px; height: 34px; border-radius: 8px;
      background: #fde8e8; color: #b42318; font-size: 10px; font-weight: 800; letter-spacing: 0.04em;
    }
    .pcdm-insp-doc__label { font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pcdm-insp-doc__action { font-size: 12px; font-weight: 700; color: var(--pb-action-text, #0a9a0a); white-space: nowrap; }
    .pcdm-insp .pcdm-insp-notes { margin: 0; }
    .pcdm-insp-tally { display: flex; flex-wrap: wrap; gap: 6px; }
    .pcdm-insp-chip {
      display: inline-flex; align-items: center; min-height: 22px; padding: 0 8px; border-radius: 999px;
      font-size: 11px; font-weight: 700; white-space: nowrap;
    }
    .pcdm-insp-chip.is-ok { background: #e3f5e7; color: #17663a; }
    .pcdm-insp-chip.is-warn { background: #fdf0d9; color: #8a4b08; }
    .pcdm-insp-chip.is-bad { background: #fde8e8; color: #a8261c; }
    .pcdm-insp-chip.is-muted { background: #ededed; color: #5b5b5b; }
    .pcdm-insp-group { border-top: 1px solid #e3e3e3; }
    .pcdm-insp-group summary {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 0;
      font-size: 13px; font-weight: 700; cursor: pointer; list-style: none;
    }
    .pcdm-insp-group summary::-webkit-details-marker { display: none; }
    .pcdm-insp-group summary::after { content: "+"; flex: none; width: 18px; text-align: center; font-size: 16px; color: #8a8a8a; }
    .pcdm-insp-group[open] summary::after { content: "\\2212"; }
    .pcdm-insp-group summary > span:first-child { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .pcdm-insp-group__count { flex: none; font-size: 11px; font-weight: 600; color: #8a8a8a; }
    .pcdm-insp-group ul { display: grid; gap: 8px; margin: 0; padding: 0 0 10px; list-style: none; }
    .pcdm-insp-group li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 10px; }
    .pcdm-insp-item { font-size: 13px; color: #303030; overflow-wrap: anywhere; }
    .pcdm-insp-group li small { grid-column: 1 / -1; font-size: 12px; line-height: 1.5; color: #6b6b6b; overflow-wrap: anywhere; }
    .pcdm-actions {
      position: fixed; z-index: 30;
      left: 14px; right: 14px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
      display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 40px; gap: 8px;
      padding: 8px 10px; background: #fff;
      border: 1px solid #cfcfcf; border-radius: 999px;
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
    }
    .pcdm-actions button {
      min-height: 40px; border-radius: 999px; font-size: 13px; font-weight: 700;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px;
    }
    .pcdm-actions__book { background: var(--pb-action, #0a9a0a); color: var(--pb-action-on, #fff); border: 2px solid var(--pb-action, #0a9a0a); }
    .pcdm-actions__book:disabled { background: #d9d9d9; border-color: #d9d9d9; color: #6b6b6b; }
    .pcdm-actions__visit { background: #fff; color: var(--pb-action-text, #0a9a0a); border: 2px solid var(--pb-action, #0a9a0a); }
    .pcdm-actions__visit:disabled { color: #8a8a8a; border-color: #d9d9d9; }
    .pcdm-actions .pcdm-actions__info {
      display: grid; place-items: center; width: 40px; height: 40px; padding: 0;
      background: #fff; color: #1fa855; border: 2px solid #1fa855; font-size: 20px;
    }
    .pcdm-actions--loading .pcdm-bone--round { width: 40px; }
    @media (max-width: 345px) {
      /* HP sangat kecil (lebar 320): tiga tombol tetap muat tanpa teks terpotong. */
      .pcdm-actions { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 36px; gap: 6px; padding: 8px; }
      .pcdm-actions button { padding: 0 4px; font-size: 11px; }
      .pcdm-actions .pcdm-actions__info { width: 36px; height: 36px; font-size: 18px; }
    }
    /* Kerangka pemuatan */
    .pcdm-bone {
      border-radius: 8px;
      background: linear-gradient(90deg, #ececec 0%, #f6f6f6 45%, #ececec 90%) 0 0 / 200% 100%;
      animation: pcdm-shimmer 1.3s ease-in-out infinite;
    }
    .pcdm-spec .pcdm-bone { background-color: #e4e4e4; background-image: linear-gradient(90deg, #e2e2e2 0%, #ebebeb 45%, #e2e2e2 90%); }
    .pcdm-bone--photo { width: 100%; aspect-ratio: 15 / 8; border-radius: 12px; }
    .pcdm-title--loading { display: grid; gap: 8px; }
    .pcdm-bone--name { width: 72%; height: 22px; }
    .pcdm-bone--price { width: 38%; height: 16px; }
    .pcdm-bone--label { width: 46%; height: 10px; margin: 3px 0; }
    .pcdm-bone--value { width: 64%; height: 14px; }
    .pcdm-description--loading { display: grid; gap: 10px; padding: 14px 14px 16px; }
    .pcdm-bone--heading { width: 44%; height: 16px; }
    .pcdm-bone--line { width: 82%; height: 12px; }
    .pcdm-actions--loading .pcdm-bone--button { height: 40px; border-radius: 999px; }
    @keyframes pcdm-shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
    @media (prefers-reduced-motion: reduce) { .pcdm-bone { animation: none; } }
  `;
  document.head.append(style);
}
