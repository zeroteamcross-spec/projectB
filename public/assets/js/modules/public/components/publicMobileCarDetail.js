import { createIcon } from "../../../theme/iconRegistry.js";
import { transmissionLabel } from "../../../utils/transmissionLabel.js";
import { carBodyTypeLabel } from "../../../core/carBodyTypes.js";
import { batteryCapacityText, electricRangeText, engineCapacityText, isElectricCar } from "../../../utils/electricCarSpecs.js";
import { getListingLockStatus } from "../../../utils/transactionStatus.js";
import { fallbackCarImageUrl, normalizeImages } from "./publicCarGallery.js";
import { CAR_PHOTO_LARGE, CAR_PHOTO_SMALL, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { openPhotoViewer } from "./publicPhotoViewer.js";

const STYLE_ID = "pb-public-mobile-car-detail-style";

/**
 * Detail mobil versi HP (desain "UI Detail Mobil"): foto + thumbnail, nama
 * dan harga, kotak spesifikasi, laporan inspeksi, dan bar bawah Booking
 * Sekarang + Informasi (WhatsApp). Desktop tetap memakai tata letak lama.
 * Menu bawah dan header shell disembunyikan selama halaman ini tampil.
 */
export function PublicMobileCarDetail({ car, images = [], inspection = null, onBack = null, onBook = null, onInfo = null } = {}) {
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
  heading.textContent = "Deskripsi";
  topBar.append(back, heading);

  root.append(topBar, gallery(car, images), titleBlock(car), specGrid(car), inspectionCard(inspection), actionBar(car, onBook, onInfo));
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
  heading.textContent = "Deskripsi";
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

  const inspection = document.createElement("section");
  inspection.className = "pcdm-inspection pcdm-inspection--loading";
  inspection.append(bone("pcdm-bone--heading"), bone("pcdm-bone--line"));

  const bar = document.createElement("div");
  bar.className = "pcdm-actions pcdm-actions--loading";
  bar.append(bone("pcdm-bone--button"), bone("pcdm-bone--button"));

  root.append(topBar, bone("pcdm-bone--photo"), title, specs, inspection, bar);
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

function inspectionCard(inspection) {
  const card = document.createElement("section");
  card.id = "pcdm_inspection";
  card.className = "pcdm-inspection";
  const title = document.createElement("h2");
  title.textContent = "Laporan Inspeksi";
  card.append(title);

  const items = Array.isArray(inspection?.items) ? inspection.items : [];
  const published = Boolean(inspection?.id)
    && ["published", "completed"].includes(String(inspection?.report_status ?? "").toLowerCase());

  if (!published || items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "pcdm-inspection__empty";
    empty.textContent = "Laporan inspeksi belum tersedia untuk mobil ini.";
    card.append(empty);
    return card;
  }

  const list = document.createElement("ul");
  items.forEach((item) => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.className = "pcdm-inspection__name";
    name.textContent = item?.item_name_snapshot || item?.template?.item_name || "Item inspeksi";
    const meta = statusMeta(item?.result_status);
    const pill = document.createElement("span");
    pill.className = `pcdm-pill pcdm-pill--${meta.tone}`;
    pill.textContent = meta.label;
    row.append(name, pill);
    list.append(row);
  });
  card.append(list);
  return card;
}

function actionBar(car, onBook, onInfo) {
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

  const info = document.createElement("button");
  info.type = "button";
  info.id = "pcdm_info_button";
  info.className = "pcdm-actions__info";
  info.textContent = "Informasi";
  info.addEventListener("click", () => onInfo?.(car));

  bar.append(book, info);
  return bar;
}

function statusMeta(value) {
  const status = String(value ?? "").trim().toLowerCase();
  if (status === "good") return { label: "Baik", tone: "good" };
  if (status === "fair") return { label: "Kurang baik", tone: "fair" };
  if (status === "bad") return { label: "Tidak baik", tone: "bad" };
  if (status === "not_available") return { label: "Tidak ada", tone: "bad" };
  return { label: "Belum dicek", tone: "none" };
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
    .pcdm-inspection {
      border: 1px solid #bdbdbd; border-radius: 12px; padding: 12px 14px 4px;
    }
    .pcdm-inspection h2 { margin: 0 0 2px; font-size: 15px; font-weight: 800; }
    .pcdm-inspection ul { list-style: none; margin: 0; padding: 0; }
    .pcdm-inspection li {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 10px 0; border-bottom: 1px solid #dadada;
    }
    .pcdm-inspection li:last-child { border-bottom: 0; }
    .pcdm-inspection__name { font-size: 13px; min-width: 0; }
    .pcdm-inspection__empty { margin: 6px 0 10px; font-size: 13px; color: #8a8a8a; }
    .pcdm-pill {
      flex: 0 0 auto; min-width: 84px; text-align: center;
      border-radius: 999px; padding: 3px 10px; font-size: 11px; font-weight: 500;
    }
    .pcdm-pill--good { background: #d3f3d3; color: #179a17; }
    .pcdm-pill--fair { background: #fbe5c2; color: #c37a10; }
    .pcdm-pill--bad { background: #f6d3d6; color: #d01a2c; }
    .pcdm-pill--none { background: #ececec; color: #6b6b6b; }
    .pcdm-actions {
      position: fixed; z-index: 30;
      left: 14px; right: 14px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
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
    .pcdm-actions__info { background: #fff; color: var(--pb-action-text, #0a9a0a); border: 2px solid var(--pb-action, #0a9a0a); }
    @media (max-width: 345px) {
      .pcdm-actions button { padding: 0 4px; font-size: 12px; }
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
    .pcdm-inspection--loading { display: grid; gap: 10px; padding: 14px 14px 16px; }
    .pcdm-bone--heading { width: 44%; height: 16px; }
    .pcdm-bone--line { width: 82%; height: 12px; }
    .pcdm-actions--loading .pcdm-bone--button { height: 40px; border-radius: 999px; }
    @keyframes pcdm-shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
    @media (prefers-reduced-motion: reduce) { .pcdm-bone { animation: none; } }
  `;
  document.head.append(style);
}
