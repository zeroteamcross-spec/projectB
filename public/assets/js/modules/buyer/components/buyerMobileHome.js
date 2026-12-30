import { createIcon } from "../../../theme/iconRegistry.js";
import { ShowroomInfoCard } from "../../public/components/showroomInfoCard.js";
import { BuyerTransactionRecap } from "./buyerTransactionRecap.js";
import { BuyerVisitSchedule } from "./buyerVisitSchedule.js";
import { headerColorGradient, headerColorText, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { NotificationBell } from "../../notifications/components/notificationBell.js";
import { BUYER_FAVORITES_SECTION_ID, setCapsuleNavAccent } from "./buyerCapsuleFooterNav.js";
import { desktopRules } from "../../../layout/mobileFrame.js";
import { attachProfileMenu } from "../../../layout/profileMenu.js";
import { authStore } from "../../../state/authStore.js";
import { CAR_PHOTO_SMALL, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { SLIDER_COMPACT_CLASS } from "../../../ui/composites/sliderBanner.js";

const STYLE_ID = "pb-buyer-mobile-home-style";
const PREVIEW_COUNT = 2;
const LOAD_FAILED_NOTE = "Data gagal dimuat. Periksa koneksi Anda, lalu muat ulang halaman ini.";

/**
 * Home buyer versi mobile (desain "Home Buyer Carlynk"): header showroom,
 * kolom cari, slider, Mobil Favoritmu, dan Koleksi Terbaru. Komponen ini
 * hanya menggambar; data dan aksinya tetap datang dari halaman dashboard.
 */
export function BuyerMobileHome({
  user = null,
  showroom = null,
  slider = null,
  favorites = [],
  favoritesTotal = 0,
  favoritesExpanded = false,
  latest = [],
  latestLoading = false,
  favoritesLoading = false,
  favoritesFailed = false,
  latestFailed = false,
  search = "",
  // { transactions, loading, failed }: kartu Rekap Transaksi; null = tidak tampil.
  transactionRecap = null,
  // Jadwal Visit aktif pembeli (kartu QR check-in di atas Mobil Favoritmu).
  visits = [],
  actions = {},
} = {}) {
  ensureMobileHomeStyles();

  const page = document.createElement("section");
  page.id = "byrm_page";
  page.className = "byrm";
  page.dataset.ds = "buyer.dashboard.mobile";

  const top = document.createElement("section");
  top.className = "byrm-top";
  top.append(searchBar({ search, actions, withFilter: false }));
  if (slider) {
    const sliderWrap = document.createElement("section");
    // Banner Beranda setinggi 144 px: desain bertulisan memakai susunan
    // slider pendek (SLIDER_COMPACT_CLASS di ui/composites/sliderBanner.js).
    sliderWrap.className = `byrm-slider ${SLIDER_COMPACT_CLASS}`;
    // Desain bentuk memakai warna header showroom ini.
    const sliderTone = normalizeHeaderColor(showroom?.headerColor);
    if (sliderTone) {
      sliderWrap.style.setProperty("--pb-slider-tone", sliderTone);
    }
    sliderWrap.append(slider);
    top.append(sliderWrap);
  }

  const body = document.createElement("section");
  body.className = "byrm-body";
  const visitSchedule = BuyerVisitSchedule({ visits, showroom });
  if (visitSchedule) {
    body.append(visitSchedule);
  }
  body.append(
    favoritesSection({ cars: favorites, total: favoritesTotal, expanded: favoritesExpanded, searching: Boolean(search), loading: favoritesLoading, failed: favoritesFailed, actions }),
    latestSection({ cars: latest, loading: latestLoading, searching: Boolean(search), failed: latestFailed, actions }),
  );
  if (transactionRecap) {
    body.append(BuyerTransactionRecap({
      ...transactionRecap,
      onOpenHistory: actions.navigate ? () => actions.navigate("/buyer/portfolio") : null,
      onOpenCatalog: actions.openCatalog ?? null,
    }));
  }
  const info = showroomInfoCard(showroom);
  if (info) {
    body.append(info);
  }

  page.append(header({ user, showroom, actions }), top, body);
  return page;
}

/**
 * Kartu Info Showroom paling bawah Beranda: rancangan showroom yang sama
 * dengan kartu Showroom Anda akun Marketing, tanpa nama pemilik. Tidak
 * tampil selama showroom dimuat atau bila tidak ada showroom.
 */
function showroomInfoCard(showroom) {
  if (!showroom || showroom === NO_SHOWROOM || !showroom.id) {
    return null;
  }
  return ShowroomInfoCard({
    id: "byrm_showroom_info",
    title: "Info Showroom",
    showroom: {
      name: showroom.name,
      address: showroom.address,
      city_name: showroom.cityName,
      header_color: showroom.headerColor,
      header_logo_url: showroom.logoUrl,
      icon_url: showroom.iconUrl,
    },
    phone: showroom.phone ?? "",
    socials: showroom.socials ?? null,
  });
}

/**
 * Penanda "showroom sudah dimuat, tapi tidak ada": header memakai tampilan
 * bawaan. null/undefined berarti showroom masih dimuat dan header digambar
 * kosong (lihat header()).
 */
export const NO_SHOWROOM = Object.freeze({});

/**
 * Showroom header setelah loadBuyerHeaderShowroom() selesai. Hasil kosong
 * hanya mengganti header yang masih kosong (jadi tampilan bawaan); showroom
 * yang sudah tampil tetap dipakai. Showroom yang sama tidak diganti, supaya
 * halaman tidak digambar ulang tanpa perlu.
 */
export function nextHeaderShowroom(current, loaded) {
  if (!loaded) {
    return current ?? NO_SHOWROOM;
  }
  return current && current !== NO_SHOWROOM && current.id === loaded.id ? current : loaded;
}

export function MobileHomeHeader(options) {
  ensureMobileHomeStyles();
  return header(options);
}

export function MobileHomeSearch(options) {
  ensureMobileHomeStyles();
  return searchBar(options);
}

export function MobileHomeSection(options) {
  ensureMobileHomeStyles();
  return sectionShell(options);
}

export function MobileHomeCardGrid(id, cars, actions) {
  ensureMobileHomeStyles();
  return cardGrid(id, cars, actions);
}

export function MobileHomeSkeletonGrid(count = PREVIEW_COUNT) {
  ensureMobileHomeStyles();
  return skeletonGrid(count);
}

function skeletonGrid(count) {
  const grid = document.createElement("section");
  grid.className = "byrm-grid";
  for (let index = 0; index < count; index += 1) {
    const skeleton = document.createElement("span");
    skeleton.className = "byrm-card byrm-card--skeleton";
    skeleton.setAttribute("aria-hidden", "true");
    grid.append(skeleton);
  }
  return grid;
}

export function MobileHomeEmpty(text) {
  ensureMobileHomeStyles();
  return emptyNote(text);
}

/**
 * Blok judul putih di bawah header (desain Favorit dan Riwayat Pembelian):
 * judul tebal, keterangan kecil opsional.
 */
export function MobileHomeTitle({ id = "", title = "", subtitle = "" } = {}) {
  ensureMobileHomeStyles();
  const block = document.createElement("section");
  if (id) block.id = id;
  block.className = "byrm-title";
  const heading = document.createElement("h1");
  heading.className = "byrm-title__text";
  heading.textContent = title;
  block.append(heading);
  if (subtitle) {
    const note = document.createElement("p");
    note.className = "byrm-title__note";
    note.textContent = subtitle;
    block.append(note);
  }
  return block;
}

/**
 * Baris filter katalog: satu baris yang bisa digeser berisi pil Merk,
 * Tahun, Transmisi, lalu pil tambahan (tombol jenis mobil), dengan tombol
 * "Filter" yang diam di kanan untuk membuka filter lengkap. Tiap pil
 * pilihan memakai <select> asli supaya di HP muncul pemilih bawaan.
 */
export function MobileHomeFilterRow({ selects = [], extra = null, hiddenCount = 0, onOpenFilter = null } = {}) {
  ensureMobileHomeStyles();
  const row = document.createElement("section");
  row.id = "byrm_filter_row";
  row.className = "byrm-filters";

  const scroll = document.createElement("section");
  scroll.className = "byrm-filters__scroll";
  selects.forEach((item) => scroll.append(filterSelect(item)));
  if (extra) scroll.append(extra);
  row.append(scroll);

  if (onOpenFilter) {
    const open = document.createElement("button");
    open.id = "byrm_filter_button";
    open.type = "button";
    open.className = "byrm-filters__open";
    open.setAttribute("aria-label", hiddenCount ? `Filter lengkap (${hiddenCount} aktif)` : "Filter lengkap");
    const icon = document.createElement("span");
    icon.className = "byrm-filters__open-icon";
    icon.append(createIcon("filter"));
    if (hiddenCount) {
      const badge = document.createElement("span");
      badge.className = "byrm-search__badge";
      badge.textContent = String(hiddenCount);
      icon.append(badge);
    }
    const label = document.createElement("span");
    label.textContent = "Filter";
    open.append(icon, label);
    open.addEventListener("click", () => onOpenFilter());
    row.append(open);
  }

  return row;
}

function filterSelect({ id, label, value = "", options = [], onChange }) {
  const wrap = document.createElement("label");
  wrap.className = value ? "byrm-select byrm-select--active" : "byrm-select";

  const select = document.createElement("select");
  select.id = id;
  select.className = "byrm-select__input";
  select.setAttribute("aria-label", label);

  // Pilihan pertama = judul pil ("Merk") dan sekaligus "semua".
  const all = document.createElement("option");
  all.value = "";
  all.textContent = label;
  select.append(all);
  const values = options.map(([optionValue]) => String(optionValue));
  // Nilai yang sedang aktif tetap dicantumkan walau tidak ada di daftar
  // (mis. merek dari filter lengkap yang mobilnya belum termuat).
  const list = value && !values.includes(String(value)) ? [[value, String(value)], ...options] : options;
  list.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = String(optionValue);
    option.textContent = optionLabel;
    select.append(option);
  });
  select.value = String(value ?? "");
  select.addEventListener("change", () => onChange?.(select.value));

  const caret = document.createElement("span");
  caret.className = "byrm-select__caret";
  caret.setAttribute("aria-hidden", "true");
  caret.append(createIcon("chevron-down"));

  wrap.append(select, caret);
  return wrap;
}

/**
 * Kartu Riwayat Pembelian: foto di kiri, lalu nomor transaksi, nama mobil,
 * tahun/KM, harga, tanggal, dan label status singkat.
 */
export function MobileHomeHistoryCard({ transaction = {}, status = null, onOpen = null } = {}) {
  ensureMobileHomeStyles();
  const car = { ...(transaction.car ?? {}) };
  const card = document.createElement("button");
  card.id = `byrm_history_${transaction.id ?? "unknown"}_card`;
  card.type = "button";
  card.className = "byrm-history";
  card.addEventListener("click", () => onOpen?.(transaction));

  const media = document.createElement("span");
  media.className = "byrm-history__media";
  const image = document.createElement("img");
  image.src = carPhotoUrl(carImageUrl(car), CAR_PHOTO_SMALL) || fallbackImage();
  image.alt = cardTitle(car);
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = fallbackImage();
  }, { once: true });
  media.append(image);

  const body = document.createElement("span");
  body.className = "byrm-history__body";

  const code = document.createElement("span");
  code.className = "byrm-history__code";
  code.textContent = transaction.transaction_code ? `#${transaction.transaction_code}` : `#${transaction.id ?? "-"}`;

  const title = document.createElement("span");
  title.className = "byrm-history__title";
  title.textContent = cardTitle(car);

  const meta = document.createElement("span");
  meta.className = "byrm-card__meta";
  const year = /^\d{4}/.exec(String(car.registration_date ?? ""))?.[0];
  if (year) meta.append(metaItem("settings", year));
  const mileage = Number(car.mileage_km ?? 0);
  if (mileage > 0) meta.append(metaItem("gauge", `${mileage.toLocaleString("id-ID")} KM`));

  const price = document.createElement("span");
  price.className = "byrm-history__price";
  price.textContent = `Rp${Math.round(Number(transaction.car_price ?? 0)).toLocaleString("id-ID")}`;

  const foot = document.createElement("span");
  foot.className = "byrm-history__foot";
  const date = document.createElement("span");
  date.className = "byrm-history__date";
  date.append(createIcon("calendar"), document.createTextNode(longDate(transaction.created_at)));
  foot.append(date);
  if (status?.label) {
    const pill = document.createElement("span");
    pill.className = `byrm-history__status byrm-history__status--${status.tone ?? "neutral"}`;
    pill.textContent = status.label;
    foot.append(pill);
  }

  body.append(code, title, meta, price, foot);
  card.append(media, body);
  return card;
}

function longDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  if (!match) return "-";
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${Number(match[3])} ${months[Number(match[2]) - 1] ?? ""} ${match[1]}`;
}

function header({ user, showroom, actions, nav = null, brandLabel = "" }) {
  const node = document.createElement("header");
  node.id = "byr_profile_header";
  node.className = "byrm-header";
  node.dataset.ds = "buyer.dashboard.profile_header";
  // Showroom masih dimuat: header kosong (tanpa warna, logo, dan tombol).
  // Dulu header bawaan Carlynk tampil lebih dulu lalu berganti ke header
  // showroom, yang terlihat jelas di koneksi lambat.
  if (showroom == null) {
    node.classList.add("byrm-header--pending");
    node.setAttribute("aria-busy", "true");
    return node;
  }
  // Warna header pilihan showroom (kosong = hijau tua bawaan). Menu bawah
  // ikut warna yang sama.
  const headerColor = normalizeHeaderColor(showroom?.headerColor);
  setCapsuleNavAccent(headerColor);
  if (headerColor) {
    node.style.setProperty("--byrm-header-bg", headerColorGradient(headerColor));
    node.style.setProperty("--byrm-header-fg", headerColorText(headerColor));
  }

  const brand = document.createElement("button");
  brand.id = "byrm_brand_button";
  brand.type = "button";
  brand.className = "byrm-brand";
  brand.setAttribute("aria-label", brandLabel || (showroom?.name ? `Katalog ${showroom.name}` : "Katalog showroom"));
  brand.addEventListener("click", () => actions.openCatalog?.());

  if (showroom?.logoUrl) {
    const logo = document.createElement("img");
    logo.className = "byrm-brand__logo";
    logo.src = normalizeImageUrl(showroom.logoUrl);
    logo.alt = showroom.name || "Logo showroom";
    logo.addEventListener("error", () => {
      logo.replaceWith(...brandFallback(showroom));
    }, { once: true });
    brand.append(logo);
  } else {
    brand.append(...brandFallback(showroom));
  }

  const right = document.createElement("section");
  right.className = "byrm-header__actions";
  if (user) {
    right.append(
      NotificationBell({
        idPrefix: "byr_mobile",
        compact: true,
        onNavigate: actions.navigate,
        withBackdrop: true,
      }),
      avatarButton({ user, actions }),
    );
  } else {
    // Pengunjung belum login (katalog publik showroom): ganti lonceng dan
    // avatar dengan tombol Masuk.
    const login = document.createElement("button");
    login.id = "byrm_login_button";
    login.type = "button";
    login.className = "byrm-login";
    login.textContent = "Masuk";
    login.addEventListener("click", () => actions.login?.());
    right.append(login);
  }

  node.append(...[brand, nav, right].filter(Boolean));
  return node;
}

function brandFallback(showroom) {
  const icon = document.createElement("span");
  icon.className = "byrm-brand__icon";
  icon.append(createIcon("carFront"));
  const name = document.createElement("span");
  name.className = "byrm-brand__name";
  name.textContent = showroom?.name || "Showroom";
  return [icon, name];
}

function avatarButton({ user }) {
  const button = document.createElement("button");
  button.id = "byrm_profile_button";
  button.type = "button";
  button.className = "byrm-avatar";
  button.setAttribute("aria-label", "Buka menu profil");
  button.title = "Profil";
  // Sama dengan avatar di header showroom: klik membuka menu kecil berisi
  // "Profil Saya" dan "Logout" (layout/profileMenu.js), bukan langsung /profile.
  const menu = attachProfileMenu(button, {
    getUser: () => authStore.user() ?? user,
    getRole: () => authStore.role(),
    idPrefix: "byrm",
  });
  button.dispose = () => menu.dispose();

  const src = user?.avatar_url ?? user?.photo_url ?? user?.profile_photo_url ?? "";
  if (src) {
    const image = document.createElement("img");
    image.src = normalizeImageUrl(src);
    image.alt = "Avatar buyer";
    image.addEventListener("error", () => {
      button.textContent = initials(user);
    }, { once: true });
    button.append(image);
  } else {
    button.textContent = initials(user);
  }
  return button;
}

function searchBar({ search, actions, filterCount = 0, placeholder = "Cari mobil impianmu", withFilter = true }) {
  const form = document.createElement("form");
  form.id = "byrm_search_form";
  form.className = "byrm-search";
  form.setAttribute("role", "search");

  const input = document.createElement("input");
  input.id = "byrm_search_input";
  input.type = "search";
  input.name = "keyword";
  input.className = "byrm-search__input";
  input.placeholder = placeholder;
  input.autocomplete = "off";
  input.enterKeyHint = "search";
  input.value = search;
  input.setAttribute("aria-label", placeholder);

  const button = document.createElement("button");
  button.id = "byrm_search_button";
  button.type = "submit";
  button.className = "byrm-search__button";
  button.setAttribute("aria-label", "Cari");
  button.append(createIcon("search"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    input.blur();
    actions.search?.(input.value);
  });
  input.addEventListener("search", () => {
    // Tombol hapus bawaan input search: kosongkan hasil cari.
    if (!input.value) {
      actions.search?.("");
    }
  });

  form.append(input);
  if (actions.openFilter && withFilter) {
    // Katalog publik masih butuh filter merek/lokasi/transmisi; tombolnya
    // dibuat sekecil ikon cari supaya kolomnya tetap seperti desain.
    const filter = document.createElement("button");
    filter.id = "byrm_filter_button";
    filter.type = "button";
    filter.className = "byrm-search__button byrm-search__button--filter";
    filter.setAttribute("aria-label", filterCount ? `Filter (${filterCount} aktif)` : "Filter");
    filter.append(createIcon("filter"));
    if (filterCount) {
      const badge = document.createElement("span");
      badge.className = "byrm-search__badge";
      badge.textContent = String(filterCount);
      filter.append(badge);
    }
    filter.addEventListener("click", () => actions.openFilter());
    form.append(filter);
  }
  form.append(button);
  return form;
}

function favoritesSection({ cars, total, expanded, searching, loading = false, failed = false, actions }) {
  const section = sectionShell({
    id: BUYER_FAVORITES_SECTION_ID,
    title: "Mobil Favoritmu",
    // Lihat Semua membuka halaman Favorit (desain baru); tanpa aksi itu
    // daftar dibuka di tempat seperti sebelumnya.
    linkLabel: total > PREVIEW_COUNT && !searching
      ? (actions.openFavorites ? "Lihat Semua" : (expanded ? "Ringkas" : "Lihat Semua"))
      : "",
    onLink: actions.openFavorites ?? actions.toggleFavorites,
  });

  // Selama daftar favorit belum datang, jangan bilang "Belum ada": tampilkan
  // kotak tunggu seperti Koleksi Terbaru.
  if (!total && loading) {
    section.setAttribute("aria-busy", "true");
    section.append(skeletonGrid(PREVIEW_COUNT));
    return section;
  }
  if (!total && failed) {
    section.append(emptyNote(LOAD_FAILED_NOTE));
    return section;
  }
  if (!total) {
    section.append(emptyNote("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan muncul di sini."));
    return section;
  }
  if (!cars.length) {
    section.append(emptyNote("Tidak ada mobil favorit yang cocok dengan pencarian."));
    return section;
  }

  const visible = expanded || searching ? cars : cars.slice(0, PREVIEW_COUNT);
  section.append(cardGrid("byrm_favorites_grid", visible, actions));
  return section;
}

function latestSection({ cars, loading, searching, failed = false, actions }) {
  const section = sectionShell({
    id: "byrm_latest_section",
    title: "Koleksi Terbaru",
    linkLabel: "Lihat Semua",
    onLink: actions.openCatalog,
  });

  if (loading && !cars.length) {
    section.append(skeletonGrid(PREVIEW_COUNT));
    return section;
  }

  if (!cars.length && failed) {
    section.append(emptyNote(LOAD_FAILED_NOTE));
    return section;
  }
  if (!cars.length) {
    section.append(emptyNote(searching ? "Tidak ada koleksi terbaru yang cocok dengan pencarian." : "Belum ada mobil di katalog showroom."));
    return section;
  }

  section.append(cardGrid("byrm_latest_grid", cars.slice(0, PREVIEW_COUNT), actions));
  return section;
}

function sectionShell({ id, title, linkLabel, onLink }) {
  const section = document.createElement("section");
  section.id = id;
  section.className = "byrm-section";

  const head = document.createElement("section");
  head.className = "byrm-section__head";
  const heading = document.createElement("h2");
  heading.className = "byrm-section__title";
  heading.textContent = title;
  head.append(heading);

  if (linkLabel) {
    const link = document.createElement("button");
    link.id = `${id}_more_button`;
    link.type = "button";
    link.className = "byrm-section__link";
    link.textContent = `${linkLabel} >`;
    link.addEventListener("click", () => onLink?.());
    head.append(link);
  }

  section.append(head);
  return section;
}

function cardGrid(id, cars, actions) {
  const grid = document.createElement("section");
  grid.id = id;
  grid.className = "byrm-grid";
  cars.forEach((car) => grid.append(carCard(car, actions)));
  return grid;
}

function carCard(car, actions) {
  const card = document.createElement("button");
  card.id = `byrm_car_${car.id ?? "unknown"}_card`;
  card.type = "button";
  card.className = "byrm-card";
  card.setAttribute("aria-label", `${cardTitle(car)}, ${priceLabel(car)}`);
  card.addEventListener("click", () => actions.openCar?.(car));

  const media = document.createElement("span");
  media.className = "byrm-card__media";
  const image = document.createElement("img");
  image.src = carPhotoUrl(carImageUrl(car), CAR_PHOTO_SMALL) || fallbackImage();
  image.alt = cardTitle(car);
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = fallbackImage();
  }, { once: true });
  media.append(image);
  if (String(car.listing_status ?? "").toLowerCase() === "view_sold") {
    // Desain Favorit: foto jadi abu-abu dengan lingkaran "Terjual".
    card.classList.add("byrm-card--sold");
    const sold = document.createElement("span");
    sold.className = "byrm-card__sold";
    sold.textContent = "Terjual";
    media.append(sold);
  } else if (actions.showPromo && promoPercent(car) > 0) {
    const promo = document.createElement("span");
    promo.className = "byrm-card__sold byrm-card__promo";
    promo.textContent = `Promo ${promoPercent(car)}%`;
    media.append(promo);
  }

  const body = document.createElement("span");
  body.className = "byrm-card__body";

  const title = document.createElement("span");
  title.className = "byrm-card__title";
  title.textContent = cardTitle(car);

  const meta = document.createElement("span");
  meta.className = "byrm-card__meta";
  // Mobil tidak punya kolom tahun; seperti kartu katalog publik, tahun
  // diambil dari tanggal registrasi.
  const year = car.year ?? car.production_year ?? /^\d{4}/.exec(String(car.registration_date ?? ""))?.[0];
  if (year) {
    meta.append(metaItem("settings", String(year)));
  }
  const mileage = Number(car.mileage_km ?? 0);
  if (mileage > 0) {
    meta.append(metaItem("gauge", `${mileage.toLocaleString("id-ID")} KM`));
  }

  const price = document.createElement("span");
  price.className = "byrm-card__price";
  price.textContent = priceLabel(car);

  body.append(title, meta, price);
  card.append(media, body);

  if (!actions.toggleFavorite) {
    return card;
  }

  // Hati diletakkan di atas kartu, bukan di dalam tombol kartu, supaya
  // menekannya tidak ikut membuka detail mobil.
  const wrap = document.createElement("section");
  wrap.className = "byrm-card-wrap";
  const active = Boolean(actions.isFavorite?.(car));
  const heart = document.createElement("button");
  heart.id = `byrm_car_${car.id ?? "unknown"}_favorite`;
  heart.type = "button";
  heart.className = active ? "byrm-card__heart byrm-card__heart--active" : "byrm-card__heart";
  heart.setAttribute("aria-pressed", active ? "true" : "false");
  heart.setAttribute("aria-label", active ? `Hapus ${cardTitle(car)} dari favorit` : `Simpan ${cardTitle(car)} ke favorit`);
  heart.append(createIcon("heart"));
  heart.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    actions.toggleFavorite(car);
  });
  wrap.append(card, heart);
  return wrap;
}

function promoPercent(car = {}) {
  const cash = Number(car.price_cash ?? 0);
  const discount = Number(car.price_discount ?? 0);
  if (!cash || !discount || discount >= cash) return 0;
  return Math.round(((cash - discount) / cash) * 100);
}

function metaItem(icon, text) {
  const item = document.createElement("span");
  item.className = "byrm-card__meta-item";
  item.append(createIcon(icon, { className: "byrm-card__meta-icon" }), document.createTextNode(text));
  return item;
}

function emptyNote(text) {
  const note = document.createElement("p");
  note.className = "byrm-empty";
  note.textContent = text;
  return note;
}

function cardTitle(car = {}) {
  // Desain memakai nama pendek: "S-Presso AGS", "MG ZS". Tanpa varian,
  // merek ikut ditulis supaya nama tidak terlalu pendek.
  const model = String(car.model_name ?? "").trim();
  const variant = String(car.sub_model_name ?? "").trim();
  if (model && variant) return `${model} ${variant}`;
  return [car.brand_name, car.model_name].filter(Boolean).join(" ") || `Mobil #${car.id ?? "-"}`;
}

function priceLabel(car = {}) {
  const cash = Number(car.price_cash ?? 0);
  const discount = Number(car.price_discount ?? 0);
  const value = discount > 0 && (!cash || discount < cash) ? discount : cash || Number(car.price_credit ?? 0);
  return `Rp${Math.round(value).toLocaleString("id-ID")}`;
}

function carImageUrl(car) {
  const images = Array.isArray(car?.images) ? car.images : [];
  const cover = images.find((image) => image?.is_cover || image?.is_primary) ?? images[0] ?? null;
  const url = car?.cover_image
    || car?.cover_image_url
    || car?.car_cover_image
    || car?.image_url
    || car?.primary_image_url
    || car?.thumbnail_url
    || car?.photo_url
    || (typeof cover === "string" ? cover : cover?.url || cover?.public_url || cover?.file_url || cover?.file_path)
    || "";
  return normalizeImageUrl(url);
}

function normalizeImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) return value;
  return `/${value}`;
}

function fallbackImage() {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 160'><rect width='300' height='160' fill='#e5e7eb'/><path d='M70 112c6-22 22-36 48-38h58c24 1 40 14 52 38l14 4c6 2 10 8 10 14v8h-22a22 22 0 0 0-44 0h-76a22 22 0 0 0-44 0H52v-10c0-8 6-14 14-15z' fill='#cbd5e1'/></svg>";
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function initials(user = {}) {
  const name = user?.name ?? user?.full_name ?? user?.username ?? user?.email?.split("@")[0] ?? "Buyer";
  return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "B";
}

function ensureMobileHomeStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byrm {
      --byrm-teal: #1f5b60;
      --byrm-gutter: 23px;
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 100dvh;
      /* Lepas dari padding konten shell buyer supaya header dan latar abu-abu
         penuh selebar layar seperti desain. */
      margin: -1rem -0.75rem -7rem;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
      color: #111111;
      background: #efefef;
    }

    ${desktopRules("(min-width: 640px)", `
      .byrm { margin-left: -1.25rem; margin-right: -1.25rem; }
    `)}

    /* Wadah alert shell yang kosong masih memberi padding atas 12px; di Home
       mobile header harus menempel ke tepi atas layar seperti desain. */
    main > div:empty:has(+ #page-outlet .byrm) {
      padding-top: 0;
    }

    .byrm-header {
      position: relative;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 65px;
      padding: 0 var(--byrm-gutter);
      background: var(--byrm-header-bg, linear-gradient(90deg, #2d6d70 0%, #235a5f 55%, #183f45 100%));
      color: var(--byrm-header-fg, #ffffff);
    }

    /* Showroom belum dimuat: tinggi tetap sama, isinya kosong. */
    .byrm-header.byrm-header--pending { background: transparent; }

    .byrm-brand {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      max-width: 62%;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--byrm-header-fg, #ffffff);
      cursor: pointer;
    }

    .byrm-brand__logo {
      display: block;
      max-width: 100%;
      height: 26px;
      object-fit: contain;
      object-position: left center;
    }

    .byrm-brand__icon {
      display: inline-flex;
      flex-shrink: 0;
      font-size: 27px;
      line-height: 1;
    }

    .byrm-brand__name {
      display: -webkit-box;
      overflow: hidden;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      max-width: 100%;
      max-width: 8.6em;
      font-size: 13px;
      font-weight: 800;
      line-height: 0.92;
      letter-spacing: 0.01em;
      text-align: left;
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }

    .byrm-header__actions {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      gap: 12px;
    }

    .byrm-header .pb-notification-bell__button {
      position: relative;
      width: 26px;
      height: 26px;
      min-width: 0;
      min-height: 0;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: var(--byrm-header-fg, #ffffff);
    }

    .byrm-header .pb-notification-bell__icon {
      font-size: 18px;
      width: auto;
      height: auto;
      color: var(--byrm-header-fg, #ffffff);
    }

    .byrm-header .pb-notification-bell__badge {
      position: absolute;
      top: -2px;
      right: -1px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 11px;
      width: auto;
      height: 11px;
      padding: 0 2px;
      border: 1px solid #ffffff;
      border-radius: 999px;
      background: #e11d2e;
      font-size: 0;
      line-height: 1;
    }

    .byrm-header .pb-notification-bell__badge::after {
      content: attr(data-count);
      font-size: 6.5px;
      font-weight: 800;
      color: #ffffff;
    }

    .byrm-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 33px;
      height: 33px;
      overflow: hidden;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: #d9e6e7;
      color: var(--byrm-teal);
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .byrm-avatar img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .byrm-top {
      display: grid;
      gap: 20px;
      padding: 19px 0 22px;
      background: #ffffff;
    }

    .byrm-search {
      position: relative;
      display: flex;
      align-items: center;
      height: 39px;
      margin: 0 var(--byrm-gutter);
      border: 1.5px solid #737373;
      border-radius: 999px;
      background: #ffffff;
    }

    .byrm-search__input {
      flex: 1;
      min-width: 0;
      height: 100%;
      padding: 0 8px 0 24px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      font: inherit;
      font-size: 12.5px;
      font-weight: 400;
      color: #111111;
      outline: none;
      -webkit-appearance: none;
      appearance: none;
    }

    .byrm-search__input::placeholder { color: #b3b3b3; opacity: 1; }
    .byrm-search__input::-webkit-search-decoration { -webkit-appearance: none; }

    .byrm-search:focus-within { border-color: var(--byrm-teal); }

    .byrm-search__button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 100%;
      margin-right: 6px;
      padding: 0;
      border: 0;
      background: transparent;
      color: #bdbdbd;
      font-size: 19px;
      cursor: pointer;
    }

    /* Lebar kolom slider: tinggi banner dihitung dari lebar ini. */
    .byrm-slider { container-type: inline-size; }

    /* ".byrm" di depan: aturan HP slider (min-height 250px untuk satu
       slider) sama kuatnya dan bisa termuat sesudah gaya ini bila slider
       datang belakangan; tanpa ini tinggi banner berganti 144/250 px.
       Tinggi mengikuti lebar slider dengan bentuk 1600 x 670 (344 x 144 di
       HP 390 px), jadi di HP lebar dan kolom 520 px di laptop gambar tidak
       makin terpotong atas-bawahnya. 144px untuk peramban tanpa cqw. */
    .byrm .byrm-slider .pb-slider-banner {
      aspect-ratio: auto;
      height: 144px;
      height: calc((100cqw - var(--byrm-gutter) * 2) * 670 / 1600);
      min-height: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item {
      flex-basis: calc(100% - (var(--byrm-gutter) * 2));
      border-radius: 12px;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item-before-active,
    .byrm-slider .pb-slider-banner .pb-slider-item-after-active {
      border-radius: 12px;
    }

    .byrm-slider .pb-slider-banner .pb-slider-item-active {
      box-shadow: none;
    }

    .byrm-slider .pb-slider-banner .pb-slider-track {
      gap: 14px;
    }

    /* Satu slider (tidak bisa digeser): di tengah, sejajar dengan kotak
       pencarian, bukan menempel di tepi kiri layar. */
    .byrm .byrm-slider .pb-slider-banner:not(.pb-slider-side-peek) .pb-slider-track {
      justify-content: center;
    }

    .byrm-slider .pb-slider-banner .pb-slider-dots {
      display: none;
    }

    .byrm-body {
      display: grid;
      flex: 1;
      align-content: start;
      gap: 22px;
      padding: 20px var(--byrm-gutter) 120px;
      background: #efefef;
    }

    .byrm-section {
      display: grid;
      gap: 7px;
      min-width: 0;
      scroll-margin-top: 12px;
    }

    .byrm-section__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-width: 0;
    }

    .byrm-section__title {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.2;
      color: #111111;
    }

    /* Bidang sentuh 36px; margin negatif menjaga tinggi barisnya tetap. */
    .byrm-section__link {
      flex-shrink: 0;
      margin: -7px 0;
      padding: 11px 0 11px 10px;
      border: 0;
      background: transparent;
      font: inherit;
      font-size: 11.5px;
      font-weight: 400;
      line-height: 1.2;
      color: #111111;
      cursor: pointer;
    }

    .byrm-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .byrm-card {
      display: grid;
      grid-template-rows: auto 1fr;
      min-width: 0;
      overflow: hidden;
      padding: 0;
      border: 0;
      border-radius: 10px;
      background: #ffffff;
      text-align: left;
      color: inherit;
      cursor: pointer;
      font: inherit;
    }

    .byrm-card:focus-visible { outline: 2px solid var(--byrm-teal); outline-offset: 2px; }

    .byrm-card--skeleton {
      height: 142px;
      background: linear-gradient(90deg, #f6f6f6 0%, #ffffff 50%, #f6f6f6 100%);
      background-size: 200% 100%;
      animation: byrmShimmer 1.2s ease-in-out infinite;
    }

    @keyframes byrmShimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }

    .byrm-card__media {
      position: relative;
      display: block;
      aspect-ratio: 149 / 80;
      overflow: hidden;
      background: #e5e7eb;
    }

    .byrm-card__media img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .byrm-card__sold {
      position: absolute;
      top: 6px;
      left: 6px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(17, 17, 17, 0.78);
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
    }

    /* Mobil terjual (desain Favorit): foto abu-abu dan lingkaran putih
       "Terjual" di tengah foto. */
    .byrm-card--sold .byrm-card__media img { filter: grayscale(1); }

    .byrm-card--sold .byrm-card__sold {
      top: 50%;
      left: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      padding: 0;
      background: rgba(255, 255, 255, 0.78);
      color: #111111;
      font-size: 10px;
      font-weight: 500;
      transform: translate(-50%, -50%);
    }

    /* Blok judul putih (Favorit, Riwayat Pembelian). */
    .byrm-title {
      display: grid;
      align-content: center;
      gap: 2px;
      min-height: 78px;
      padding: 16px var(--byrm-gutter);
      background: #ffffff;
    }

    .byrm-title__text {
      margin: 0;
      font-size: 16.5px;
      font-weight: 800;
      line-height: 1.2;
      color: #111111;
    }

    .byrm-title__note {
      margin: 0;
      font-size: 12px;
      line-height: 1.3;
      color: #222222;
    }

    /* Baris filter katalog: satu baris pil yang bisa digeser (Merk, Tahun,
       Transmisi, lalu jenis mobil) dan tombol Filter yang diam di kanan. */
    .byrm-filters {
      display: flex;
      align-items: stretch;
      min-width: 0;
      padding-left: var(--byrm-gutter);
    }

    .byrm-filters__scroll {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: 8px;
      min-width: 0;
      overflow-x: auto;
      padding: 2px 12px 2px 0;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .byrm-filters__scroll::-webkit-scrollbar { display: none; }

    .byrm-filters__open {
      display: inline-flex;
      flex: 0 0 auto;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      width: 62px;
      padding: 0 4px;
      border: 0;
      border-left: 1px solid #ececec;
      border-radius: 10px 0 0 10px;
      background: #ffffff;
      box-shadow: -6px 0 10px -6px rgba(15, 23, 42, 0.18);
      color: var(--byrm-teal);
      font: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      cursor: pointer;
    }

    .byrm-filters__open-icon { position: relative; display: inline-flex; font-size: 16px; }
    .byrm-filters__open .byrm-search__badge { top: -5px; right: -10px; background: #e11d48; }

    /* Pil pilihan (Merk/Tahun/Transmisi). */
    .byrm-select {
      position: relative;
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      height: 36px;
      border-radius: 8px;
      background: #f2f3f5;
      color: #1f2937;
    }

    .byrm-select--active { background: #e6f0f0; color: var(--byrm-teal); }

    .byrm-select__input {
      width: auto;
      min-width: 78px;
      max-width: 140px;
      height: 100%;
      padding: 0 28px 0 13px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 12.5px;
      font-weight: 500;
      text-overflow: ellipsis;
      outline: none;
      cursor: pointer;
      field-sizing: content;
      -webkit-appearance: none;
      appearance: none;
    }

    .byrm-select--active .byrm-select__input { font-weight: 700; }
    .byrm-select__input:focus-visible { box-shadow: 0 0 0 2px var(--byrm-teal); }
    .byrm-select__input option { color: #111111; background: #ffffff; font-weight: 400; }

    .byrm-select__caret {
      position: absolute;
      right: 11px;
      display: inline-flex;
      color: #6b7280;
      font-size: 9px;
      line-height: 1;
      pointer-events: none;
    }

    .byrm-select--active .byrm-select__caret { color: var(--byrm-teal); }

    /* Tombol jenis mobil di dalam baris filter: pil polos tanpa ikon,
       bentuknya sama dengan pil pilihan. */
    .byrm-filters .byrm-types { display: contents; }

    .byrm-filters .byrm-type {
      height: 36px;
      padding: 0 15px;
      border: 0;
      border-radius: 8px;
      background: #f2f3f5;
      color: #1f2937;
      font-size: 12.5px;
      font-weight: 500;
    }

    .byrm-filters .byrm-type__icon { display: none; }

    .byrm-filters .byrm-type--active {
      background: #e6f0f0;
      color: var(--byrm-teal);
      font-weight: 700;
    }

    /* Kartu Riwayat Pembelian. */
    .byrm-history-list { display: grid; gap: 12px; }

    .byrm-history {
      display: grid;
      grid-template-columns: 118px minmax(0, 1fr);
      gap: 14px;
      align-items: center;
      width: 100%;
      padding: 6px 12px 6px 6px;
      border: 0;
      border-radius: 9px;
      background: #ffffff;
      color: #111111;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .byrm-history:focus-visible { outline: 2px solid var(--byrm-teal); outline-offset: 2px; }

    .byrm-history__media {
      display: block;
      aspect-ratio: 118 / 100;
      overflow: hidden;
      border-radius: 9px;
      background: #e5e7eb;
    }

    .byrm-history__media img { display: block; width: 100%; height: 100%; object-fit: cover; }

    .byrm-history__body { display: grid; gap: 1px; min-width: 0; }

    .byrm-history__code {
      overflow: hidden;
      margin-bottom: 4px;
      color: #8a8a8a;
      font-size: 9.5px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .byrm-history__title {
      overflow: hidden;
      font-size: 14px;
      font-weight: 800;
      line-height: 1.2;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .byrm-history__price { font-size: 14px; font-weight: 800; line-height: 1.25; }

    .byrm-history__foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 4px 8px;
      margin-top: 7px;
    }

    .byrm-history__date {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #8a8a8a;
      font-size: 10px;
    }

    .byrm-history__date i { font-size: 11px; }

    .byrm-history__status {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
      white-space: nowrap;
    }

    .byrm-history__status--success { background: #e3f4ea; color: #166534; }
    .byrm-history__status--warning { background: #fdf1d8; color: #92400e; }
    .byrm-history__status--danger { background: #fde4e4; color: #b91c1c; }
    .byrm-history__status--neutral { background: #eceff1; color: #475569; }

    .byrm-card__body {
      display: grid;
      align-content: start;
      gap: 1px;
      min-width: 0;
      padding: 7px 12px 11px;
    }

    .byrm-card__title {
      overflow: hidden;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: #111111;
    }

    .byrm-card__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 8px;
      min-height: 14px;
      font-size: 11px;
      font-weight: 400;
      line-height: 1.3;
      color: #737373;
    }

    .byrm-card__meta-item {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      white-space: nowrap;
    }

    .byrm-card__meta-icon {
      font-size: 9px;
      color: #8a8a8a;
    }

    .byrm-card__price {
      overflow: hidden;
      margin-top: 1px;
      font-size: 13.5px;
      font-weight: 800;
      line-height: 1.25;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: #111111;
    }

    /* HP sangat kecil: harga ratusan juta tetap terbaca utuh. */
    @media (max-width: 359px) {
      .byrm-card__body { padding-left: 9px; padding-right: 9px; }
      .byrm-card__price { font-size: 12px; letter-spacing: -0.01em; }
    }

    .byrm-empty {
      margin: 0;
      padding: 14px 16px;
      border-radius: 10px;
      background: #ffffff;
      font-size: 11px;
      line-height: 1.5;
      color: #6b6b6b;
    }

    .byrm-login {
      height: 30px;
      padding: 0 16px;
      border: 1px solid rgba(255, 255, 255, 0.7);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .byrm-search__button--filter {
      position: relative;
      width: 34px;
      margin-right: 0;
      font-size: 15px;
    }

    .byrm-search__button--filter + .byrm-search__button {
      width: 38px;
    }

    .byrm-search__badge {
      position: absolute;
      top: 6px;
      right: 2px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 13px;
      height: 13px;
      padding: 0 3px;
      border-radius: 999px;
      background: var(--byrm-teal);
      color: #ffffff;
      font-size: 8px;
      font-weight: 800;
    }

    .byrm-card-wrap {
      position: relative;
      display: grid;
      min-width: 0;
    }

    .byrm-card__heart {
      position: absolute;
      top: 5px;
      right: 5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.92);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.16);
      color: #c4c4c4;
      font-size: 9px;
      cursor: pointer;
    }

    /* Tombolnya kecil, tapi area sentuhnya tetap sekitar 32px. */
    .byrm-card__heart::before {
      content: "";
      position: absolute;
      inset: -6px;
    }

    .byrm-card__heart--active { color: #e11d48; }

    /* Tombol jenis mobil (katalog showroom versi HP, pengganti slider). */
    .byrm-types {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 0 var(--byrm-gutter) 2px;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .byrm-types::-webkit-scrollbar { display: none; }

    .byrm-type {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 7px;
      height: 36px;
      padding: 0 14px 0 5px;
      border: 1px solid #e3e7ea;
      border-radius: 999px;
      background: #ffffff;
      color: #1f2937;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
    }

    .byrm-type__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border-radius: 999px;
      background: #e8f1f1;
      color: var(--byrm-teal);
      font-size: 11px;
    }

    .byrm-type--active {
      border-color: var(--byrm-teal);
      background: var(--byrm-teal);
      color: #ffffff;
    }

    .byrm-type--active .byrm-type__icon {
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
    }

    .byrm-card__promo { background: #e11d48; }

    .byrm-sort {
      position: relative;
      flex-shrink: 0;
    }

    .byrm-sort__menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      z-index: 20;
      display: grid;
      min-width: 132px;
      padding: 4px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #ffffff;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
    }

    .byrm-sort__menu[hidden] { display: none; }

    .byrm-sort__option {
      padding: 8px 10px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      font: inherit;
      font-size: 11.5px;
      text-align: left;
      color: #111111;
      cursor: pointer;
    }

    .byrm-sort__option[aria-checked="true"] {
      background: #eef5f5;
      color: var(--byrm-teal);
      font-weight: 700;
    }

    .byrm-more {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding-top: 4px;
    }

    .byrm-more__button {
      height: 36px;
      padding: 0 22px;
      border: 1.5px solid var(--byrm-teal);
      border-radius: 999px;
      background: #ffffff;
      color: var(--byrm-teal);
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .byrm-more__button:disabled { opacity: 0.6; cursor: default; }

    .byrm-more__note {
      margin: 0;
      font-size: 11px;
      color: #8a8a8a;
    }

    /* Katalog publik showroom: halaman ini tidak berada di shell buyer, jadi
       tidak perlu menetralkan padding shell itu. Header shell publik (logo +
       Login) diganti header hijau milik halaman ini. */
    .byrm--public {
      margin: 0;
      min-height: 100dvh;
    }

    body:has(.byrm--public) header[data-ds="shell.public.header"],
    body:has(.byrm--public) [data-ds="shell.public.root"] > div:empty {
      display: none !important;
    }

    .byrm-header__nav { display: none; }

    /* Halaman Favorit dan Riwayat di layar lebar: menu desktop buyer yang
       lama tetap dipakai (desain desktop menyusul), jadi header hijau
       disembunyikan dan isinya ditaruh dalam kartu. */
    ${desktopRules("(min-width: 768px)", `
      .byrm--app {
        min-height: 0;
        margin: 16px 0 0;
        overflow: hidden;
        border-radius: 24px;
      }
      .byrm--app .byrm-header { display: none; }
      .byrm--app .byrm-title { padding: 20px 28px; }
      .byrm--app .byrm-body { padding-left: 28px; padding-right: 28px; padding-bottom: 28px; }
      .byrm--app .byrm-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
      .byrm--app .byrm-history-list { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
    `)}

    /* Layar tablet/desktop: gaya yang sama, dilebarkan. Isi dibatasi 1200px
       di tengah lewat --byrm-gutter, kartu 3-4 per baris, dan menu kapsul
       bawah (tersembunyi mulai md) pindah ke header. */
    ${desktopRules("(min-width: 768px)", `
      .byrm--public {
        --byrm-gutter: max(32px, calc((100% - 1200px) / 2));
      }

      .byrm--public .byrm-header {
        height: 76px;
        gap: 24px;
      }

      .byrm--public .byrm-brand { max-width: 260px; }
      .byrm--public .byrm-brand__logo { height: 36px; }
      .byrm--public .byrm-brand__name { font-size: 15px; max-width: 12em; }

      .byrm--public .byrm-header__nav {
        display: flex;
        flex: 1;
        justify-content: center;
        gap: 4px;
        min-width: 0;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item {
        display: inline-flex;
        grid-auto-flow: column;
        align-items: center;
        gap: 8px;
        height: 38px;
        padding: 0 14px;
        border-radius: 999px;
        color: var(--byrm-header-fg, #ffffff);
        opacity: 0.9;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item:hover {
        background: color-mix(in srgb, var(--byrm-header-fg, #ffffff) 12%, transparent);
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__item--active {
        background: color-mix(in srgb, var(--byrm-header-fg, #ffffff) 18%, transparent);
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__icon {
        width: auto;
        height: auto;
        font-size: 15px;
        color: inherit;
      }

      .byrm--public .byrm-header__nav .byr-capsule-nav__label {
        max-width: none;
        overflow: visible;
        font-size: 13px;
        font-weight: 600;
        color: inherit;
      }

      .byrm--public .byrm-avatar { width: 38px; height: 38px; font-size: 13px; }
      .byrm--public .byrm-login { height: 36px; padding: 0 20px; font-size: 13px; }

      .byrm--public .byrm-top {
        gap: 24px;
        padding: 26px 0 30px;
      }

      .byrm--public .byrm-search { height: 48px; }
      .byrm--public .byrm-search__input { font-size: 14px; padding-left: 28px; }
      .byrm--public .byrm-search__button { font-size: 20px; }
      .byrm--public .byrm-search__button--filter { font-size: 17px; }

      /* Rasio banner sama dengan di HP (344 x 144, sekitar 2,4 : 1) supaya
         gambar slider tidak terpotong. */
      .byrm--public .byrm-slider .pb-slider-banner {
        height: calc(min(100vw - 64px, 1200px) / 2.39);
        max-height: 470px;
      }

      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item,
      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item-before-active,
      .byrm--public .byrm-slider .pb-slider-banner .pb-slider-item-after-active {
        border-radius: 18px;
      }

      .byrm--public .byrm-body {
        gap: 32px;
        padding-top: 32px;
        padding-bottom: 64px;
      }

      .byrm--public .byrm-section { gap: 12px; }
      .byrm--public .byrm-section__title { font-size: 18px; }
      .byrm--public .byrm-section__link { font-size: 13px; }

      .byrm--public .byrm-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 20px;
      }

      .byrm--public .byrm-card { border-radius: 14px; transition: box-shadow 160ms ease, transform 160ms ease; }
      .byrm--public .byrm-card:hover { box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1); transform: translateY(-2px); }
      .byrm--public .byrm-card--skeleton { height: 260px; }
      .byrm--public .byrm-card__body { gap: 3px; padding: 12px 16px 16px; }
      .byrm--public .byrm-card__title { font-size: 16px; }
      .byrm--public .byrm-card__meta { font-size: 11.5px; gap: 2px 12px; }
      .byrm--public .byrm-card__meta-icon { font-size: 9px; }
      .byrm--public .byrm-card__price { font-size: 18px; }
      .byrm--public .byrm-card__sold { top: 10px; left: 10px; padding: 3px 10px; font-size: 11px; }
      .byrm--public .byrm-card--sold .byrm-card__sold { top: 50%; left: 50%; width: 72px; height: 72px; padding: 0; font-size: 13px; }
      .byrm--public .byrm-filters { gap: 12px; }
      .byrm--public .byrm-select { flex: 0 1 200px; height: 40px; }
      .byrm--public .byrm-select__input { font-size: 13.5px; padding-left: 16px; }
      .byrm--public .byrm-card__heart { top: 10px; right: 10px; width: 34px; height: 34px; font-size: 15px; }
      .byrm--public .byrm-empty { padding: 20px 22px; font-size: 13px; }
      .byrm--public .byrm-more__button { height: 42px; padding: 0 28px; font-size: 13px; }
      .byrm--public .byrm-more__note { font-size: 12px; }
      .byrm--public .byrm-sort__option { font-size: 13px; }
    `)}

    ${desktopRules("(min-width: 768px) and (max-width: 1023px)", `
      .byrm--public .byrm-header { gap: 12px; }
      .byrm--public .byrm-brand { max-width: 150px; }
      .byrm--public .byrm-header__nav { gap: 0; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__item { gap: 6px; padding: 0 9px; }
      .byrm--public .byrm-header__nav .byr-capsule-nav__label { font-size: 12px; }
    `)}

    ${desktopRules("(min-width: 1100px)", `
      .byrm--public .byrm-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    `)}

    @media (prefers-reduced-motion: reduce) {
      .byrm-card--skeleton { animation: none; }
    }
  `;
  document.head.append(style);
}
