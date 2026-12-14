import {
  MobileHomeCardGrid,
  MobileHomeEmpty,
  MobileHomeFilterRow,
  MobileHomeHeader,
  MobileHomeSearch,
  MobileHomeSection,
  MobileHomeSkeletonGrid,
} from "../../buyer/components/buyerMobileHome.js";
import { CAR_BODY_TYPES, carBodyTypeLabel } from "../../../core/carBodyTypes.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "promo", label: "Promo" },
  { value: "price-low", label: "Termurah" },
  { value: "mileage-low", label: "KM rendah" },
];

/**
 * Katalog showroom/marketing versi HP (desain "UI Buyer Carlynk", halaman
 * Katalog): header hijau, kolom cari bulat, baris filter Merk/Tahun/
 * Transmisi, tombol jenis mobil, lalu kartu 2 kolom. Layar lebar tanpa
 * baris filter dan tombol jenis memakai slider seperti Home. Komponen ini
 * hanya menggambar; data, filter, dan aksi tetap milik halaman katalog.
 */
export function PublicMobileCatalog({
  user = null,
  showroom = null,
  slider = null,
  cars = [],
  loading = false,
  loadFailed = false,
  search = "",
  filterCount = 0,
  sort = "newest",
  canLoadMore = false,
  isLoadingMore = false,
  headerNav = null,
  bodyTypes = null,
  filterRow = null,
  actions = {},
} = {}) {
  const page = document.createElement("section");
  page.id = "pubm_page";
  page.className = "byrm byrm--public";
  page.dataset.ds = "catalog.mobile";

  const top = document.createElement("section");
  top.className = "byrm-top";
  top.append(MobileHomeSearch({
    search,
    actions,
    filterCount,
    placeholder: filterRow ? "Cari merk, tipe, atau model mobil" : "Cari mobil impianmu",
    // Dengan baris filter, tombol corong pindah ke baris itu.
    withFilter: !filterRow,
  }));
  if (filterRow) {
    // Tombol jenis mobil ikut digeser dalam baris filter yang sama.
    top.append(MobileHomeFilterRow({
      ...filterRow,
      extra: bodyTypes ? bodyTypeRow({ ...bodyTypes, onSelect: actions.bodyType }) : null,
      onOpenFilter: actions.openFilter,
    }));
  } else if (bodyTypes) {
    // Di HP banner slider diganti tombol jenis mobil (SUV, MPV, ...) yang
    // langsung menyaring katalog; layar lebar tetap memakai slider.
    top.append(bodyTypeRow({ ...bodyTypes, onSelect: actions.bodyType }));
  } else if (slider) {
    const sliderWrap = document.createElement("section");
    sliderWrap.className = "byrm-slider";
    sliderWrap.append(slider);
    top.append(sliderWrap);
  }

  const body = document.createElement("section");
  body.className = "byrm-body";

  // Favorit punya halaman sendiri (/buyer/favorites), jadi katalog tidak
  // lagi menampilkan cuplikan Mobil Favoritmu.
  const activeBodyType = String(bodyTypes?.active ?? "");
  const catalog = MobileHomeSection({
    id: "pubm_catalog_section",
    title: search || filterCount
      ? "Hasil Pencarian"
      : (activeBodyType ? `Mobil ${carBodyTypeLabel(activeBodyType)}` : "Koleksi Mobil"),
  });
  catalog.querySelector(".byrm-section__head")?.append(sortControl({ sort, onSort: actions.sort }));

  if (loadFailed && !cars.length) {
    catalog.append(PageLoadFailed("Katalog gagal dimuat"));
  } else if (loading && !cars.length) {
    catalog.append(MobileHomeSkeletonGrid(4));
  } else if (!cars.length) {
    catalog.append(MobileHomeEmpty(
      search || filterCount || activeBodyType
        ? "Mobil tidak ditemukan. Ubah kata kunci atau filter untuk melihat mobil lainnya."
        : "Belum ada mobil di katalog showroom ini."
    ));
  } else {
    catalog.append(MobileHomeCardGrid("pubm_catalog_grid", cars, actions));
    catalog.append(moreRow({ canLoadMore, isLoadingMore, onLoadMore: actions.loadMore }));
  }
  body.append(catalog);

  page.append(MobileHomeHeader({ user, showroom, actions, nav: headerNav }), top, body);
  return page;
}

/**
 * Deretan tombol jenis mobil yang bisa digeser. "Semua" dan jenis utama
 * (SUV, MPV, Hatchback, City Car) selalu ada; jenis lain hanya tampil bila
 * showroom punya mobilnya (counts dari API), kecuali jenis yang sedang
 * aktif supaya tetap bisa dimatikan.
 */
function bodyTypeRow({ active = "", counts = null, onSelect } = {}) {
  const row = document.createElement("nav");
  row.id = "pubm_body_type_row";
  row.className = "byrm-types";
  row.setAttribute("aria-label", "Filter jenis mobil");

  const options = [
    { value: "", label: "Semua", icon: "list" },
    ...CAR_BODY_TYPES.filter((type) => (
      type.always || type.value === active || !counts || Number(counts[type.value] ?? 0) > 0
    )),
  ];

  options.forEach((option) => {
    const selected = option.value === active;
    const button = document.createElement("button");
    button.type = "button";
    button.id = `pubm_body_type_${option.value || "semua"}`;
    button.className = selected ? "byrm-type byrm-type--active" : "byrm-type";
    button.setAttribute("aria-pressed", selected ? "true" : "false");
    const icon = document.createElement("span");
    icon.className = "byrm-type__icon";
    icon.append(createIcon(option.icon));
    const label = document.createElement("span");
    label.textContent = option.label;
    button.append(icon, label);
    button.addEventListener("click", () => {
      if (!selected) onSelect?.(option.value);
    });
    row.append(button);
  });

  return row;
}

function sortControl({ sort, onSort }) {
  const wrap = document.createElement("section");
  wrap.className = "byrm-sort";

  const current = SORT_OPTIONS.find((option) => option.value === sort) ?? SORT_OPTIONS[0];
  const button = document.createElement("button");
  button.id = "pubm_sort_button";
  button.type = "button";
  button.className = "byrm-section__link";
  button.textContent = `${current.label} >`;
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", `Urutkan: ${current.label}`);

  const menu = document.createElement("section");
  menu.className = "byrm-sort__menu";
  menu.setAttribute("role", "menu");
  menu.hidden = true;

  const close = () => {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutside, true);
  };
  const onOutside = (event) => {
    if (!wrap.contains(event.target)) close();
  };

  SORT_OPTIONS.forEach((option) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "byrm-sort__option";
    item.setAttribute("role", "menuitemradio");
    item.setAttribute("aria-checked", option.value === current.value ? "true" : "false");
    item.textContent = option.label;
    item.addEventListener("click", () => {
      close();
      if (option.value !== current.value) onSort?.(option.value);
    });
    menu.append(item);
  });

  button.addEventListener("click", () => {
    if (!menu.hidden) {
      close();
      return;
    }
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", onOutside, true);
  });

  wrap.append(button, menu);
  return wrap;
}

function moreRow({ canLoadMore, isLoadingMore, onLoadMore }) {
  const row = document.createElement("section");
  row.className = "byrm-more";

  if (!canLoadMore) {
    const note = document.createElement("p");
    note.className = "byrm-more__note";
    note.textContent = "Semua mobil sudah ditampilkan.";
    row.append(note);
    return row;
  }

  const button = document.createElement("button");
  button.id = "pubm_load_more_button";
  button.type = "button";
  button.className = "byrm-more__button";
  button.disabled = isLoadingMore;
  button.textContent = isLoadingMore ? "Memuat..." : "Muat lebih banyak";
  button.addEventListener("click", () => onLoadMore?.());
  row.append(button);
  return row;
}
