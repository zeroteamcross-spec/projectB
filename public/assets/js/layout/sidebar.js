import { brandConfig } from "../theme/brandConfig.js";
import { KELAS_GAMBAR_LOGO, renderBrandLockup } from "../theme/brandLockup.js";
import { createIcon } from "../theme/iconRegistry.js";
import { applyDesignHook } from "../theme/designStudioHooks.js";
import { adminMasterService } from "../modules/admin/services/adminMasterService.js";
import { uiStore } from "../state/uiStore.js";
import { designStudioV2MenuItem, isDesignStudioV2Allowed } from "../modules/designStudioV2/accessGuard.js";
import { navigateToOwnShowroom, hasOwnShowroomLink } from "./ownShowroomLink.js";
import { sellerShowroomIconUrl, sellerShowroomLogoUrl } from "./sellerHeaderColorSync.js";
import {
  SELLER_MASTER_MENU_KEY,
  SELLER_MASTER_MENU_ROUTE,
  SELLER_SHOWROOM_GROUP_KEY,
  SELLER_WA_GATEWAY_KEY,
  SELLER_WA_GATEWAY_ROUTE,
  currentHiddenMenus,
  currentMenuLabels,
  withMenuLabels,
  withoutHiddenMenus,
} from "../modules/seller/state/sellerMenuLabels.js";
import { ensureSidebarStyle, sidebarGroupTone } from "./sidebarStyle.js";

/**
 * Grup yang dibuka-tutup sendiri oleh pengguna, per peran + nama grup.
 * Sidebar digambar ulang setiap kali halaman berganti, jadi pilihan itu
 * disimpan di sini supaya tidak hilang. Bentuknya { open, path }: path adalah
 * halaman saat grup itu diklik (lihat resolveGroupOpen).
 */
const groupOpenState = new Map();

// "Katalog" (#/buyer/cars) is intentionally absent: it lists cars across every
// showroom, which is not how buyers browse. They arrive through a showroom or
// marketing link instead. The route itself is still reachable directly.
const BUYER_LINKS = [
  { href: "/buyer", label: "Buyer Home", icon: "dashboard" },
  { href: "/buyer/transactions", label: "Transaksi", icon: "transaction" },
  { href: "/profile", label: "Profil Saya", icon: "user" },
];

// Menu bawaan bila Master Sidebar kosong. key = kunci item Master Sidebar,
// supaya nama pilihan showroom (Master Menu) tetap berlaku di sini.
const SELLER_LINKS = [
  { key: "seller.dashboard", href: "/seller", label: "Dashboard Showroom", icon: "dashboard" },
  { key: "seller.profile", href: "/profile", label: "Profil Saya", icon: "user" },
  { key: "seller.showroom", href: "/seller/showroom", label: "Showroom Saya", icon: "showroom" },
  { key: "seller.sliders", href: "/seller/sliders", label: "Slider", icon: "image" },
  { key: "seller.cars", href: "/seller/cars", label: "Katalog", icon: "car" },
  { key: "seller.inspection", href: "/seller/inspection", label: "Inspeksi", icon: "clipboard" },
  { key: "seller.master_inspection", href: "/seller/master-inspection", label: "Master Inspeksi", icon: "clipboard" },
  { key: SELLER_MASTER_MENU_KEY, href: SELLER_MASTER_MENU_ROUTE, label: "Master Menu", icon: "sitemap" },
  { key: SELLER_WA_GATEWAY_KEY, href: SELLER_WA_GATEWAY_ROUTE, label: "WA Gateway", icon: "whatsapp" },
  { key: "seller.affiliates", href: "/seller/affiliates", label: "Marketing", icon: "affiliate" },
  { key: "seller.affiliate_commissions", href: "/seller/affiliate-commissions", label: "Komisi Marketing", icon: "commission" },
  { key: "seller.transactions", href: "/seller/transactions", label: "Transaksi", icon: "transaction" },
  { key: "seller.customers", href: "/seller/customers", label: "Data Pelanggan", icon: "addressBook" },
];

/**
 * Staf showroom -- subset SELLER_LINKS TANPA Kelola Staf, Marketing, Komisi
 * Marketing, dan Langganan (billing tidak ada di menu seller sama sekali,
 * jadi tidak perlu dikecualikan lagi di sini). Staf terikat ke satu cabang
 * tertentu, tidak pernah melihat pemilih cabang atau menu pemilik.
 */
const STAFF_LINKS = [
  { key: "seller.dashboard", href: "/seller", label: "Dashboard Showroom", icon: "dashboard" },
  { key: "seller.profile", href: "/profile", label: "Profil Saya", icon: "user" },
  { key: "seller.showroom", href: "/seller/showroom", label: "Showroom Saya", icon: "showroom" },
  { key: "seller.cars", href: "/seller/cars", label: "Katalog", icon: "car" },
  { key: "seller.inspection", href: "/seller/inspection", label: "Inspeksi", icon: "clipboard" },
  { key: "seller.transactions", href: "/seller/transactions", label: "Transaksi", icon: "transaction" },
  // Scan QR jadwal Visit pembeli (langsung dicatat datang).
  { key: "seller.visit_scan", href: "/seller/visit-scan", label: "Scan Visit", icon: "camera" },
];

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard Admin", icon: "dashboard" },
  { href: "/profile", label: "Profil Saya", icon: "user" },
  { href: "/admin/approvals", label: "Approval Queue", icon: "transaction" },
  { href: "/admin/users", label: "User Management", icon: "transaction" },
  { href: "/admin/cars", label: "Katalog Mobil", icon: "car" },
  { href: "/admin/transactions", label: "Transactions", icon: "transaction" },
  { href: "/admin/settlements", label: "Settlements", icon: "commission" },
  { href: "/admin/mitra", label: "Mitra Carlynk", icon: "users" },
  { href: "/admin/sliders", label: "Slider", icon: "image" },
  {
    href: "#",
    label: "Master",
    icon: "sort",
      children: [
        { href: "/admin/master-brand", label: "Master Brand", icon: "car" },
        { href: "/admin/master-sidebar", label: "Master Sidebar", icon: "sitemap" },
        { href: "/admin/master-bank", label: "Master Bank", icon: "bank" },
        { href: "/admin/master-inspection", label: "Master Inspeksi", icon: "clipboard" },
        { href: "/admin/master-location", label: "Master Lokasi", icon: "location" },
      ],
    },
  { href: "/admin/web-config", label: "Konfigurasi WEB", icon: "settings" },
];

/**
 * Sidebar super admin ditulis tetap di sini, tidak diambil dari master data
 * app.sidebar seperti peran lain -- renderLinks() menimpa apa pun dengan daftar
 * ini begitu peran aslinya super_admin. Halaman super admin yang baru harus
 * didaftarkan di sini, kalau tidak menunya tidak akan pernah muncul.
 */
const SUPER_ADMIN_LINKS = [
  { href: "/super-admin", label: "Superadmin Dashboard", icon: "dashboard" },
  { href: "/super-admin/accounts", label: "Buat Akun", icon: "user" },
  { href: "/tasks", label: "Daftar Tugas", icon: "clipboard" },
  { href: "/admin/web-config", label: "Konfigurasi WEB", icon: "settings" },
  { href: "/admin/landing-page", label: "Landing Page", icon: "home" },
  { href: "/admin/release-versions", label: "Release Version Manager", icon: "download" },
  { href: "/admin/migrations", label: "Migration Manager", icon: "database" },
  {
    href: "#",
    label: "Level User Switcher (Super)",
    icon: "user",
    children: [
      { href: "/admin", label: "Admin View", icon: "dashboard" },
      { href: "/buyer", label: "Buyer View", icon: "user" },
      { href: "/seller", label: "Showroom View", icon: "car" },
      { href: "/affiliate", label: "Marketing View", icon: "affiliate" },
    ],
  },
];

const AFFILIATE_LINKS = [
  { href: "/affiliate", label: "Dashboard Marketing", icon: "affiliate" },
  { href: "/profile", label: "Profil Saya", icon: "user" },
  { href: "/affiliate/activity", label: "Activity Clicks", icon: "transaction" },
  { href: "/affiliate/ledger", label: "Ledger Komisi", icon: "commission" },
  { href: "/affiliate/settlements", label: "Payout Settlement", icon: "commission" },
];

export function sidebar(store = null, options = {}) {
  const mode = options.mode ?? "desktop";
  const collapsed = isSidebarCollapsed(store, mode);
  ensureSidebarStyle();
  const aside = document.createElement("aside");
  aside.className = mode === "drawer" ? drawerSidebarClassName() : desktopSidebarClassName(collapsed);
  applyDesignHook(aside, "shell.app.sidebar");
  aside.dataset.sidebarMode = mode;

  // Bagian atas sidebar setinggi dan sewarna header aplikasi, jadi keduanya
  // terbaca sebagai satu bilah di atas layar (lihat .pbsb-band).
  const brand = document.createElement("div");
  brand.className = "pbsb-band";

  const brandCopy = document.createElement("div");
  brandCopy.className = brandCopyClassName(collapsed);
  brandCopy.dataset.shellBrand = "1";

  const brandName = document.createElement("div");
  brandName.className = mode === "drawer" ? brandNameClassName(false) : brandNameClassName(collapsed);
  brandName.textContent = brandConfig.appName;

  const tagline = document.createElement("p");
  tagline.className = mode === "drawer" ? taglineClassName(false) : taglineClassName(collapsed);
  tagline.textContent = brandConfig.appTagline;

  const compactMark = document.createElement("span");
  renderBrandMark(
    compactMark,
    [brandName, tagline],
    mode === "drawer" ? "hidden" : compactMarkClassName(collapsed),
    collapsed,
    sellerShowroomLogoUrl(store),
    sellerShowroomIconUrl(store)
  );

  brandCopy.append(compactMark, brandName, tagline);
  brand.append(brandCopy);
  syncBrandLink(brandCopy, resolveSidebarRole(store));

  if (mode === "drawer") {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "pbsb-tool pbsb-tool--round inline-flex shrink-0";
    close.setAttribute("aria-label", "Tutup sidebar");
    close.title = "Tutup sidebar";
    close.append(createIcon("circleXmark", { className: "block h-4 w-4 leading-none" }));
    close.addEventListener("click", () => options.onClose?.());
    brand.append(close);
  }

  const nav = document.createElement("nav");
  nav.className = "pbsb-nav";
  nav.setAttribute("aria-label", "Menu utama");
  renderLinks(nav, store, { ...options, store });

  const syncBrand = () => {
    const collapsed = isSidebarCollapsed(store, mode);
    aside.className = mode === "drawer" ? drawerSidebarClassName() : desktopSidebarClassName(collapsed);
    // flex-1 di drawer: tanpa lebar pasti, logo SVG tanpa ukuran bawaan
    // menyusut sampai 0 dan bagian atas drawer tampak kosong.
    brandCopy.className = mode === "drawer" ? "grid min-w-0 flex-1 gap-1" : brandCopyClassName(collapsed);
    brandName.className = mode === "drawer" ? brandNameClassName(false) : brandNameClassName(collapsed);
    tagline.className = mode === "drawer" ? taglineClassName(false) : taglineClassName(collapsed);
    brandName.textContent = brandConfig.appName;
    tagline.textContent = brandConfig.appTagline;
    syncBrandLink(brandCopy, resolveSidebarRole(store));
    renderBrandMark(
      compactMark,
      [brandName, tagline],
      mode === "drawer" ? "hidden" : compactMarkClassName(collapsed),
      collapsed,
      sellerShowroomLogoUrl(store),
      sellerShowroomIconUrl(store)
    );
  };

  const unsubscribe = store?.subscribe?.(() => {
    syncBrand();
    renderLinks(nav, store, { ...options, store });
  }) ?? null;

  // Tombol ciutkan/lebarkan menu ada di header (appShell.desktopToggle).
  aside.append(brand, nav);
  aside.dispose = () => unsubscribe?.();
  return aside;
}

/**
 * Sidebar memakai aturan yang sama: logo unggahan tampil sendirian, dan nama
 * beserta taglinenya ikut disembunyikan.
 *
 * Kelas wadahnya dihitung ulang tiap sync mengikuti keadaan compact, jadi
 * dioperkan setiap kali, bukan disimpan.
 */
/**
 * Untuk buyer dan marketing, klik logo sidebar langsung membuka katalog
 * publik showroom yang bersangkutan. Seller dikecualikan (dashboard sendiri
 * sudah jadi tujuan defaultnya); role lain tidak diubah, logo tetap dekoratif.
 */
function syncBrandLink(brandCopyNode, role) {
  const hasLink = hasOwnShowroomLink(role);
  brandCopyNode.classList.toggle("cursor-pointer", hasLink);
  brandCopyNode.onclick = hasLink ? () => { navigateToOwnShowroom(); } : null;
}

function renderBrandMark(mark, teks = [], markClass = "", collapsed = false, logoUrlOverride = "", iconUrl = "") {
  // Ikon showroom yang sudah tampil tidak dibangun ulang pada setiap
  // perubahan state, supaya tidak berkedip ke icon aplikasi lalu kembali.
  const shown = mark.querySelector("img.pbsb-brand-mark-img");
  if (collapsed && iconUrl && shown?.getAttribute("src") === iconUrl) {
    hideBrandText(teks);
    return;
  }

  renderBrandLockup(mark, teks, {
    markClass,
    imageClass: KELAS_GAMBAR_LOGO,
    // Dasbor showroom memakai logo yang diunggah showroom itu.
    logoUrlOverride,
    tandaiNadaLogo: true,
    // Rail yang diciutkan hanya menyisakan 56px. Logo memanjang di sana akan
    // jadi pita 9px yang tidak terbaca, jadi rail memakai icon dan nama
    // aplikasi tetap disembunyikan seperti label menu lainnya.
    pakaiLogo: !collapsed,
  });

  if (collapsed) {
    hideBrandText(teks);
    // Rail dasbor showroom: ikon persegi showroom itu (favicon) menggantikan
    // icon aplikasi, setelah gambarnya selesai dimuat. Selama memuat, atau
    // bila gagal, icon aplikasi tetap tampil.
    if (iconUrl) {
      const image = document.createElement("img");
      image.alt = "Ikon showroom";
      image.className = "pbsb-brand-mark-img";
      // Gambar milik showroom: tidak ikut diputihkan di atas warna header
      // gelap seperti logo Carlynk (lihat theme/showroomHeaderColor.js).
      image.dataset.brandLogo = "showroom";
      image.addEventListener("load", () => {
        // Rail sudah dibuka lagi atau showroom berganti selama memuat.
        if (!mark.isConnected || mark.dataset.iconUrl !== iconUrl) {
          return;
        }
        mark.className = "pbsb-brand-mark pbsb-brand-mark--image";
        mark.replaceChildren(image);
      }, { once: true });
      mark.dataset.iconUrl = iconUrl;
      image.src = iconUrl;
      return;
    }
  }
  delete mark.dataset.iconUrl;
}

function hideBrandText(teks) {
  teks.filter(Boolean).forEach((simpul) => {
    simpul.hidden = true;
    simpul.style.display = "none";
  });
}

/**
 * Sidebar sedang diciutkan atau tidak. Bawaannya tidak -- melebar penuh.
 *
 * Kelas `xl:` yang dulu menempel di helper-helper di bawah memaksa tampilan
 * melebar begitu layar mencapai xl, apa pun keadaannya, sehingga tombol ciutkan
 * tidak berpengaruh di layar besar. Sekarang keadaan inilah yang menentukan, di
 * semua lebar mulai md; di bawah md sidebar memakai drawer, bukan rail.
 */
function isSidebarCollapsed(store, mode = "desktop") {
  return mode === "desktop" && Boolean(store?.get("ui.sidebarCollapsed", false));
}

/**
 * w-full wajib di sini. Induknya memakai justify-items, yang membuat setiap
 * item grid menyusut ke isinya. Begitu nama dan tagline disembunyikan karena
 * ada logo, isinya tinggal gambar ber-w-auto yang justru menunggu lebar dari
 * wadahnya -- keduanya saling menunggu dan hasilnya nol.
 */
function brandCopyClassName(collapsed = false) {
  return collapsed
    ? "grid w-full min-w-0 justify-items-center gap-1"
    : "grid w-full min-w-0 gap-1";
}

function brandNameClassName(collapsed = false) {
  return collapsed ? "pbsb-brand-name hidden" : "pbsb-brand-name";
}

function taglineClassName(collapsed = false) {
  return collapsed ? "pbsb-brand-tagline hidden" : "pbsb-brand-tagline";
}

function compactMarkClassName(collapsed = false) {
  return collapsed ? "pbsb-brand-mark" : "hidden";
}

/**
 * Kelas tampilan (latar, garis, jarak) ada di sidebarStyle.js. Di sini hanya
 * kelas Tailwind yang mengatur kapan sidebar tampil dan cara ia menempel.
 */
function desktopSidebarClassName(collapsed = false) {
  const base = "pbsb hidden min-w-0 md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto";
  return collapsed ? `${base} pbsb--rail` : base;
}

function drawerSidebarClassName() {
  return "pbsb pbsb--drawer h-full w-[min(82vw,292px)] min-w-0 overflow-y-auto";
}

function renderLinks(nav, store, options = {}) {
  const role = resolveSidebarRole(store);
  const path = store?.get("app.currentRoute.path", "/buyer") ?? "/buyer";
  const fallbackLinks = role === "seller"
    ? SELLER_LINKS
    : role === "seller_staff"
      ? STAFF_LINKS
      : role === "admin"
        ? ADMIN_LINKS
        : role === "affiliate_admin"
          ? AFFILIATE_LINKS
          : BUYER_LINKS;
  const userRealRole = store?.get("auth.user.role", "") || store?.get("auth.role", "");

  // Menu showroom/admin/marketing berasal dari Master Sidebar. Selama data itu
  // belum datang, menu bawaan di atas sempat tampil lalu berganti sendiri
  // menjadi menu berkelompok -- membingungkan pemilik showroom. Jadi selama
  // menunggu, yang tampil hanya kerangka menu; menu bawaan baru dipakai bila
  // Master Sidebar kosong, gagal dimuat, atau belum datang setelah
  // SIDEBAR_MASTER_WAIT_MS.
  if (userRealRole !== "super_admin" && isSidebarMasterPending(nav, role, store, options)) {
    renderSidebarPlaceholder(nav);
    return;
  }

  let links = hideSellerStaffMenu(getSidebarLinksForRole(role, store, fallbackLinks), role);
  if (role === "seller" || role === "seller_staff") {
    // Nama menu dan grup pilihan showroom, dan menu yang disembunyikan
    // showroom (Master Menu). Ikut di signature di bawah, jadi menu
    // digambar ulang begitu pilihannya berubah.
    links = withoutHiddenMenus(withMenuLabels(links, currentMenuLabels(store)), currentHiddenMenus(store));
  }

  if (userRealRole === "super_admin") {
    links = SUPER_ADMIN_LINKS;
  }

  const visibleLinks = userRealRole === "super_admin"
    ? links
    : withAdminTasksMenu(withDesignStudioV2Menu(links, role, store), role);
  const collapsed = isSidebarCollapsed(store, options.mode);

  // Store memberi tahu setiap perubahan state apa pun, termasuk polling
  // halaman yang tidak ada hubungannya dengan menu. Menggambar ulang di setiap
  // pemberitahuan itu membuang fokus keyboard yang sedang ada di sidebar, jadi
  // menu hanya digambar ulang kalau isinya, halamannya, atau lebarnya berubah.
  const signature = JSON.stringify([role, userRealRole, path, collapsed, visibleLinks]);
  if (nav.__sidebarSignature === signature) {
    return;
  }
  nav.__sidebarSignature = signature;

  nav.removeAttribute("aria-busy");
  const items = simplifySidebarLinks(visibleLinks);
  const context = {
    ...options,
    path,
    collapsed,
    activeHref: resolveActiveHref(items, path),
    stateKey: userRealRole === "super_admin" ? "super_admin" : role,
  };
  let groupIndex = 0;
  nav.replaceChildren(...items.map((link) => {
    if (!link.children.length) {
      return renderSidebarLink(link, context);
    }
    const index = groupIndex;
    groupIndex += 1;
    return renderSidebarGroup(link, context, index);
  }));
}

const SIDEBAR_MASTER_WAIT_MS = 5000;

/**
 * true selama Master Sidebar untuk peran ini belum pernah dimuat (bukan
 * "kosong": hasil kosong atau gagal tetap tersimpan sebagai snapshot dan
 * memakai menu bawaan). Batas tunggu dihitung per elemen nav, dan setelah
 * lewat, nav digambar ulang sekali walau store tidak berubah.
 */
function isSidebarMasterPending(nav, role, store, options) {
  const normalizedRole = normalizeSidebarRole(role);
  if (!["admin", "seller", "affiliate"].includes(normalizedRole)) {
    return false;
  }

  const snapshotRole = role === "affiliate_admin" ? "affiliate_admin" : normalizedRole;
  const loaded = store?.get("working.adminMaster.sidebar.data", null)
    ?? store?.get(`snapshot.${snapshotRole}.masterSidebar`, null)
    ?? store?.get("snapshot.admin.masterSidebar", null);
  if (loaded) {
    return false;
  }

  nav.__sidebarPendingSince ??= Date.now();
  const waited = Date.now() - nav.__sidebarPendingSince;
  if (waited >= SIDEBAR_MASTER_WAIT_MS) {
    return false;
  }

  if (!nav.__sidebarPendingTimer) {
    nav.__sidebarPendingTimer = window.setTimeout(() => {
      nav.__sidebarPendingTimer = 0;
      if (nav.isConnected) {
        renderLinks(nav, store, options);
      }
    }, SIDEBAR_MASTER_WAIT_MS - waited + 50);
  }
  return true;
}

function renderSidebarPlaceholder(nav) {
  if (nav.__sidebarSignature === "pending") {
    return;
  }
  nav.__sidebarSignature = "pending";
  nav.setAttribute("aria-busy", "true");
  nav.replaceChildren(...Array.from({ length: 6 }, () => {
    const bar = document.createElement("div");
    bar.className = "pbsb-pill pbsb-pill--placeholder";
    bar.setAttribute("aria-hidden", "true");
    return bar;
  }));
}

function resolveSidebarRole(store) {
  const routeRole = store?.get("app.currentRoute.route.role", "") ?? "";
  // route.role sekarang bisa berupa array (rute yang dibagi seller & staf) --
  // begitu itu terjadi, jatuhkan ke role asli user di bawah alih-alih
  // memakai array itu sendiri sebagai "peran".
  if (typeof routeRole === "string" && routeRole && routeRole !== "public") {
    return routeRole;
  }

  return firstConcreteRole([
    store?.get("app.activeRole", ""),
    store?.get("auth.user.role", ""),
    store?.get("auth.role", ""),
    store?.get("working.profilePage.profile.data.role", ""),
  ]) ?? "buyer";
}

function firstConcreteRole(roles = []) {
  return roles.find((role) => role && role !== "public") ?? null;
}

function normalizeHref(href) {
  return String(href ?? "").trim().replace(/^#/, "");
}

/**
 * Satu menu saja yang aktif: yang alamatnya paling panjang cocok dengan
 * halaman ini. Dulu setiap menu yang cocok ikut aktif, jadi "Dashboard
 * Showroom" (/seller) selalu tersorot bersama menu halaman yang dibuka.
 */
function resolveActiveHref(items, path) {
  const current = String(path ?? "");
  let best = "";
  const visit = (link) => {
    const href = normalizeHref(link?.href);
    if (href && (current === href || current.startsWith(`${href}/`)) && href.length > best.length) {
      best = href;
    }
    (link?.children ?? []).forEach(visit);
  };
  items.forEach(visit);
  return best;
}

function getSidebarLinksForRole(role, store, fallbackLinks) {
  const normalizedRole = normalizeSidebarRole(role);
  if (!["admin", "seller", "affiliate"].includes(normalizedRole)) {
    return fallbackLinks;
  }

  const workingMaster = store?.get("working.adminMaster.sidebar.data", null);
  const snapshotRole = role === "affiliate_admin" ? "affiliate_admin" : normalizedRole;
  const snapshotMaster = store?.get(`snapshot.${snapshotRole}.masterSidebar.data`, null)
    ?? store?.get("snapshot.admin.masterSidebar.data", null);
  const items = adminMasterService
    .normalizeSidebarMaster(workingMaster ?? snapshotMaster)
    .data.items
    .filter((item) => item.role === normalizedRole
      && item.is_active
      && item.is_visible);

  if (!items.length) {
    return fallbackLinks;
  }

  // Daftar dari master data dipakai apa adanya.
  //
  // Dulu "Profil Saya" dan "Konfigurasi WEB" disisipkan paksa di sini kalau
  // tidak ditemukan. Maksudnya menjaga admin supaya tidak kehilangan jalan ke
  // halaman konfigurasinya sendiri -- tapi keadaan itu sudah dijaga beberapa
  // baris di atas: master data yang kosong mengembalikan daftar bawaan yang
  // lengkap. Jadi penyisipan ini hanya pernah aktif pada satu keadaan, yaitu
  // ketika admin punya daftar isi dan sengaja membuang menu itu -- persis saat
  // ia paling tidak boleh aktif. Menghapus menu lewat Master Sidebar jadi tidak
  // pernah bisa bertahan, dan tidak ada pesan apa pun yang menjelaskannya.
  //
  // Rutenya sendiri tetap bisa dibuka lewat URL, dan sidebar super admin selalu
  // memuat Konfigurasi WEB, jadi tidak ada yang benar-benar terkunci.
  const tree = buildSidebarTree(items);
  if (normalizedRole === "seller" && role === "seller"
    && !tree.some((item) => String(item.href ?? "") === "/seller/master-inspection"
      || (item.children ?? []).some((child) => String(child.href ?? "") === "/seller/master-inspection"))) {
    tree.push({ key: "seller.master_inspection", href: "/seller/master-inspection", label: "Master Inspeksi", icon: "clipboard", children: [] });
  }
  if (normalizedRole === "seller" && role === "seller") {
    return withWaGatewayItem(withMasterMenuItem(tree));
  }

  return tree;
}

/**
 * Master Menu (2026-12-28) ada di grup Showroom Management walau belum
 * ditambahkan di Master Sidebar Admin: diletakkan sesudah Master Inspeksi,
 * atau di akhir grup. Bila grup itu tidak ada, menu tampil di akhir daftar.
 */
function withMasterMenuItem(tree) {
  const isMasterMenu = (link) => link?.key === SELLER_MASTER_MENU_KEY
    || normalizeHref(link?.href) === SELLER_MASTER_MENU_ROUTE;
  if (tree.some((link) => isMasterMenu(link) || (link.children ?? []).some(isMasterMenu))) {
    return tree;
  }

  const item = { key: SELLER_MASTER_MENU_KEY, href: SELLER_MASTER_MENU_ROUTE, label: "Master Menu", icon: "sitemap", children: [] };
  const groupIndex = tree.findIndex((link) => link.key === SELLER_SHOWROOM_GROUP_KEY);
  if (groupIndex < 0) {
    return [...tree, item];
  }

  const group = tree[groupIndex];
  const children = [...(group.children ?? [])];
  const after = children.findIndex((child) => normalizeHref(child.href) === "/seller/master-inspection");
  children.splice(after < 0 ? children.length : after + 1, 0, item);
  return tree.map((link, index) => (index === groupIndex ? { ...group, children } : link));
}

/**
 * WA Gateway (2026-12-28) ada di grup Showroom Management walau belum
 * ditambahkan di Master Sidebar Admin: diletakkan sesudah Master Menu, atau
 * di akhir grup; tanpa grup itu, di akhir daftar. Hanya pemilik showroom
 * (staf tidak melihatnya). Paket tanpa WA Gateway tetap melihat menunya,
 * tetapi halamannya terkunci.
 */
function withWaGatewayItem(tree) {
  const isWaGateway = (link) => link?.key === SELLER_WA_GATEWAY_KEY
    || normalizeHref(link?.href) === SELLER_WA_GATEWAY_ROUTE;
  if (tree.some((link) => isWaGateway(link) || (link.children ?? []).some(isWaGateway))) {
    return tree;
  }

  const item = { key: SELLER_WA_GATEWAY_KEY, href: SELLER_WA_GATEWAY_ROUTE, label: "WA Gateway", icon: "whatsapp", children: [] };
  const groupIndex = tree.findIndex((link) => link.key === SELLER_SHOWROOM_GROUP_KEY);
  if (groupIndex < 0) {
    return [...tree, item];
  }

  const group = tree[groupIndex];
  const children = [...(group.children ?? [])];
  const after = children.findIndex((child) => child.key === SELLER_MASTER_MENU_KEY
    || normalizeHref(child.href) === SELLER_MASTER_MENU_ROUTE);
  children.splice(after < 0 ? children.length : after + 1, 0, item);
  return tree.map((link, index) => (index === groupIndex ? { ...group, children } : link));
}

/**
 * Menu showroom seperti yang tampil untuk pemilik, dengan nama awal (belum
 * memakai nama pilihan showroom). Dipakai halaman Master Menu. null selama
 * Master Sidebar belum datang (dimuat di latar, lihat preloadPlans).
 */
export function sellerMenuOutline(store) {
  const loaded = store?.get("working.adminMaster.sidebar.data", null)
    ?? store?.get("snapshot.seller.masterSidebar", null)
    ?? store?.get("snapshot.admin.masterSidebar", null);
  if (!loaded) {
    return null;
  }

  return simplifySidebarLinks(hideSellerStaffMenu(getSidebarLinksForRole("seller", store, SELLER_LINKS), "seller"));
}

function normalizeSidebarRole(role) {
  if (role === "affiliate_admin") {
    return "affiliate";
  }

  if (role === "super_admin") {
    return "admin";
  }

  return role;
}

function hideSellerStaffMenu(links, role) {
  if (normalizeSidebarRole(role) !== "seller") {
    return links;
  }

  return (Array.isArray(links) ? links : []).flatMap((link) => {
    const href = String(link?.href ?? "").replace(/^#/, "");
    if (href === "/seller/staff") {
      return [];
    }

    if (!Array.isArray(link?.children) || !link.children.length) {
      return [link];
    }

    const children = hideSellerStaffMenu(link.children, role);
    return children.length ? [{ ...link, children }] : [];
  });
}

function withDesignStudioV2Menu(links, role, store) {
  if (normalizeSidebarRole(role) !== "admin" || !isDesignStudioV2Allowed({ store })) {
    return links;
  }

  if (links.some((link) => String(link.href ?? "").replace(/^#/, "") === "/admin/design-studio-v2")) {
    return links;
  }

  return [...links, designStudioV2MenuItem()];
}

function withAdminTasksMenu(links, role) {
  if (normalizeSidebarRole(role) !== "admin" || links.some((link) => String(link.href ?? "").replace(/^#/, "") === "/tasks")) {
    return links;
  }

  return [...links, { href: "/tasks", label: "Daftar Tugas", icon: "clipboard" }];
}

function buildSidebarTree(items) {
  const byParent = new Map();
  items.forEach((item) => {
    const parentKey = item.parent_key || "";
    byParent.set(parentKey, [...(byParent.get(parentKey) ?? []), item]);
  });

  const sortItems = (list = []) => [...list].sort((a, b) => {
    const orderDelta = Number(a.order ?? 0) - Number(b.order ?? 0);
    return orderDelta || String(a.label).localeCompare(String(b.label));
  });

  const topLevel = sortItems(byParent.get("") ?? []);
  return topLevel.map((item) => ({
    key: item.key,
    href: item.route || "#",
    label: item.label,
    icon: item.icon || "sort",
    isParent: Boolean(item.is_parent),
    children: sortItems(byParent.get(item.key) ?? []).map((child) => ({
      key: child.key,
      href: child.route || "#",
      label: child.label,
      icon: child.icon || "sort",
      children: [],
    })),
  }));
}

/**
 * Bentuk menu yang digambar: grup dengan satu menu tampil sebagai menu itu
 * sendiri (mis. "Main" yang hanya berisi Dashboard), dan induk tanpa menu
 * maupun alamat tidak ditampilkan karena tidak membawa ke mana pun.
 */
function simplifySidebarLinks(links = []) {
  return (Array.isArray(links) ? links : []).flatMap((link) => {
    const children = (Array.isArray(link?.children) ? link.children : [])
      .filter((child) => normalizeHref(child?.href) !== "");
    if (children.length === 1) {
      return [{ ...children[0], children: [] }];
    }
    if (children.length > 1) {
      return [{ ...link, children }];
    }
    return normalizeHref(link?.href) !== "" ? [{ ...link, children: [] }] : [];
  });
}

/**
 * Grup terbuka bila berisi halaman yang sedang dibuka, kecuali pengguna
 * sudah menutupnya di halaman ini. Pindah ke halaman lain di dalam grup itu
 * membukanya lagi; grup lain tetap seperti terakhir diklik.
 */
function resolveGroupOpen(key, hasActive, path) {
  const saved = groupOpenState.get(key);
  if (!saved) {
    return hasActive;
  }
  if (saved.path === path) {
    return saved.open;
  }
  if (hasActive) {
    groupOpenState.delete(key);
    return true;
  }
  saved.path = path;
  return saved.open;
}

function renderSidebarLink(link, context) {
  const active = isActiveHref(link, context);
  const anchor = document.createElement("a");
  anchor.href = link.href;
  anchor.className = active ? "pbsb-pill pbsb-pill--link is-active" : "pbsb-pill pbsb-pill--link";
  anchor.title = link.label ?? "";
  if (active) {
    anchor.setAttribute("aria-current", "page");
  }
  // Icon hanya tampil saat sidebar diciutkan; saat lebar, kotaknya berisi
  // nama menu saja seperti desainnya.
  anchor.append(sidebarIcon(link.icon, "pbsb-icon pbsb-pill-icon"), sidebarLabel(link.label, "pbsb-pill-label"));
  bindDrawerNavigate(anchor, context);
  return anchor;
}

/**
 * Grup menu: kotak berwarna yang membuka-tutup daftar menunya. Saat sidebar
 * diciutkan kotaknya disembunyikan dan menunya selalu tampil sebagai icon.
 */
function renderSidebarGroup(link, context, index = 0) {
  const tone = sidebarGroupTone(index);
  const key = `${context.stateKey}|${link.label ?? ""}`;
  const hasActive = link.children.some((child) => isActiveHref(child, context));
  const modeKey = context.mode === "drawer" ? "drawer" : "desktop";
  const listId = `global_sidebar_${modeKey}_group_${index}_menu`;
  let open = resolveGroupOpen(key, hasActive, context.path);

  const group = document.createElement("div");
  group.className = "pbsb-group";
  group.style.setProperty("--sb-tint", tone.tint);
  group.style.setProperty("--sb-accent", tone.accent);
  group.style.setProperty("--sb-ink", tone.ink);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = `global_sidebar_${modeKey}_group_${index}_button`;
  toggle.title = link.label ?? "";
  toggle.setAttribute("aria-controls", listId);
  const chevron = document.createElement("span");
  chevron.className = "pbsb-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.append(createIcon("chevron-down", { className: "block leading-none" }));
  toggle.append(sidebarLabel(link.label, "pbsb-pill-label"), chevron);

  const list = document.createElement("div");
  list.id = listId;
  list.className = "pbsb-children";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", link.label ?? "");
  link.children.forEach((child) => list.append(renderSidebarChild(child, context)));

  const sync = () => {
    toggle.className = ["pbsb-pill", "pbsb-pill--group", open ? "is-open" : "", hasActive ? "has-active" : ""]
      .filter(Boolean)
      .join(" ");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    list.hidden = !open;
  };
  toggle.addEventListener("click", () => {
    open = !open;
    groupOpenState.set(key, { open, path: context.path });
    sync();
  });
  sync();

  group.append(toggle, list);
  return group;
}

function renderSidebarChild(link, context) {
  const active = isActiveHref(link, context);
  const anchor = document.createElement("a");
  anchor.href = link.href;
  anchor.className = active ? "pbsb-item is-active" : "pbsb-item";
  anchor.title = link.label ?? "";
  if (active) {
    anchor.setAttribute("aria-current", "page");
  }
  anchor.append(sidebarIcon(link.icon, "pbsb-icon"), sidebarLabel(link.label, "pbsb-item-label"));
  bindDrawerNavigate(anchor, context);
  return anchor;
}

function isActiveHref(link, context) {
  const href = normalizeHref(link?.href);
  return href !== "" && href === context.activeHref;
}

function bindDrawerNavigate(anchor, context) {
  if (context.mode === "drawer") {
    anchor.addEventListener("click", () => context.onNavigate?.());
  }
}

function sidebarIcon(name, className) {
  const wrap = document.createElement("span");
  wrap.className = className;
  wrap.setAttribute("aria-hidden", "true");
  wrap.append(createIcon(name || "sort", { className: "block leading-none" }));
  return wrap;
}

function sidebarLabel(text, className) {
  const label = document.createElement("span");
  label.className = className;
  label.textContent = text ?? "";
  return label;
}
