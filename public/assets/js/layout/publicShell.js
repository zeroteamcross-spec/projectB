import { renderBrandLockup } from "../theme/brandLockup.js";
import { brandConfig } from "../theme/brandConfig.js";
import { createIcon } from "../theme/iconRegistry.js";
import { RouteHydrateAlert } from "../ui/composites/routeHydrateAlert.js";
import { tw } from "../theme/tailwindClasses.js";
import { applyDesignHook } from "../theme/designStudioHooks.js";
import { applyBuyerLoginHeader, buyerLoginCatalogPath, buyerLoginContextPath, buyerLoginLogoUrl, buyerLoginShowroomName, isBuyerLoginLogoLoading, loadBuyerLoginLogo } from "./buyerLoginBranding.js";
import { renderImpersonationBanner as mountImpersonationBanner } from "./impersonationBanner.js";
import { loginPathForCurrentHost } from "../core/roleGuard.js";
import { navigateTo } from "../core/router.js";
import { BuyerMobileFooterNav } from "../modules/buyer/components/buyerMobileFooterNav.js";
import { publicContextService } from "../modules/public/services/publicContextService.js";
import { publicReservedRoutePrefixes } from "../core/publicReservedRouteWords.js";
import { isBuyerAccountPath } from "./mobileFrame.js";

/**
 * Rute publik yang sengaja tidak menampilkan tombol Login di header.
 *
 * Halaman pendaftaran showroom memang dirancang hanya untuk mendaftar; jalan
 * masuk login-nya ada di landing page, bukan di sini. Halaman Syarat &
 * Ketentuan dan Kebijakan Privasi hanya untuk dibaca.
 */
const RUTE_TANPA_TOMBOL_LOGIN = Object.freeze([
  "/daftar-showroom",
  "/login/seller",
  "/google-login/buyer",
  "/syarat-ketentuan",
  "/kebijakan-privasi",
]);

const RESERVED_ROOT_WORD_PATTERN = new RegExp(`^(?:${publicReservedRoutePrefixes.join("|")})$`);

/**
 * Slug showroom di bentuk baru (carlynk.id/{slug}) tidak punya prefix --
 * satu-satunya penanda adalah segmen pertamanya BUKAN kata cadangan (rute
 * sistem lain semua terdaftar di publicReservedRoutePrefixes).
 */
function bareShowroomSlugFromPath(path) {
  const match = String(path ?? "").match(/^\/([^/]+)/);
  return match && !RESERVED_ROOT_WORD_PATTERN.test(match[1]) ? match[1] : "";
}

/**
 * Katalog contoh (tombol "Contoh Katalog" di landing). Isinya mobil dari semua
 * showroom, tetapi tampilannya memakai desain katalog showroom: header shell
 * disembunyikan dan menu bawah HP ikut tampil, sama seperti "/{slug}".
 */
export const EXAMPLE_CATALOG_PATH = "/contoh-katalog";

export function isExampleCatalogPath(path) {
  const value = String(path ?? "").split("?", 1)[0].replace(/\/+$/, "");
  return value === EXAMPLE_CATALOG_PATH;
}

// Segmen sesudah slug yang milik halaman showroom sendiri, bukan slug
// marketing -- sama dengan SHOWROOM_SUBPATH_RESERVED di modules/public/routes.js.
const SHOWROOM_SUBPATH_RESERVED = Object.freeze(["cars", "transactions", "login"]);

/**
 * Alamat katalog showroom/marketing: "/{slug}", "/{slug}/{marketingSlug}",
 * atau root domain kustom showroom. Halaman ini menggambar header hijaunya
 * sendiri, jadi header shell (logo + Login) disembunyikan sejak render
 * pertama -- kalau tidak, header itu sempat tampil sebentar sebelum katalog
 * selesai dimuat.
 */
function isShowroomCatalogPath(path) {
  const value = String(path ?? "/").split("?", 1)[0];
  if (value === "/" || value === "") {
    return Boolean(publicContextService.customDomainShowroomSlug());
  }
  const segments = value.replace(/^\/+|\/+$/g, "").split("/");
  if (segments.length > 2 || segments.some((segment) => segment === "")) {
    return false;
  }
  if (!bareShowroomSlugFromPath(value)) {
    return false;
  }
  if (segments.length === 2 && SHOWROOM_SUBPATH_RESERVED.includes(segments[1])) {
    return false;
  }
  // Slug yang ternyata tidak ada tetap memakai tampilan lama ("Showroom
  // tidak ditemukan"), jadi header shell -- jalan kembali ke beranda --
  // dimunculkan lagi begitu slug-nya dinyatakan tidak valid.
  const invalid = String(publicContextService.invalidSlug() ?? "").toLowerCase();
  return !invalid || !segments.some((segment) => segment.toLowerCase() === invalid);
}

// Kotak lambang saat belum ada logo yang diunggah. Begitu logonya ada, kelas
// ini tidak dipakai sama sekali -- gambarnya berdiri sendiri tanpa kotak.
const PUBLIC_MARK_CLASS = "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] bg-[linear-gradient(135deg,var(--pb-brand-primary),var(--pb-brand-accent),var(--pb-brand-secondary))] text-white leading-none shadow-[var(--pb-shadow-card)]";

export class PublicShell {
  constructor({ store } = {}) {
    this.store = store;
    this.root = null;
    this.outlet = document.createElement("main");
    this.outlet.className = tw.brand.page;
    this.headerNode = null;
    this.actionLink = null;
    this.bannerHost = null;
    this.alertHost = document.createElement("div");
    this.alertHost.className = "mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-6 2xl:max-w-[1240px]";
    this.unsubscribe = null;
  }

  render() {
    if (!this.root) {
      this.root = document.createElement("div");
      this.root.className = tw.layout.publicRoot;
      applyDesignHook(this.root, "shell.public.root");
      this.headerNode = this.header();
      this.outlet.className = tw.layout.publicMain;
      this.mobileFooterContainer = document.createElement("div");
      this.root.append(this.headerNode, this.alertHost, this.outlet, this.mobileFooterContainer);
      this.unsubscribe = this.store?.subscribe?.(() => this.syncActionLink()) ?? null;
      window.addEventListener("popstate", () => this.syncActionLink());
    }

    this.syncActionLink();
    this.renderHydrateAlert();
    return this.root;
  }

  header() {
    const header = document.createElement("header");
    header.className = "sticky top-0 z-30 border-b border-[var(--pb-border)] bg-[var(--pb-shell-public-header)] shadow-[var(--pb-shadow-soft)] backdrop-blur-xl";
    applyDesignHook(header, "shell.public.header");

    const inner = document.createElement("div");
    inner.className = "mx-auto flex min-w-0 w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 2xl:max-w-[1240px]";

    const brand = document.createElement("a");
    brand.href = "/";
    brand.className = "flex min-w-0 flex-1 items-center gap-2.5 no-underline";
    this.brandLinkNode = brand;

    const mark = document.createElement("span");

    const copy = document.createElement("span");
    copy.className = "grid min-w-0";

    const title = document.createElement("strong");
    title.className = `min-w-0 truncate text-sm font-bold tracking-normal ${tw.text.gradientBrand}`;
    title.textContent = brandConfig.appName;

    const subtitle = document.createElement("span");
    subtitle.className = "hidden text-[10px] font-medium text-[var(--pb-text-muted)] sm:block";
    subtitle.textContent = "Showroom mobil pilihan";

    copy.append(title, subtitle);

    const bootPath = window.location.pathname || "/";
    syncBrandMark(mark, [copy], bootPath);

    brand.append(mark, copy);

    const actions = document.createElement("div");
    actions.className = "flex shrink-0 items-center gap-1.5 sm:gap-2";

    const login = document.createElement("a");
    this.actionLink = login;
    login.className = "inline-flex h-10 shrink-0 items-center justify-center rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-[var(--pb-btn-secondary-bg)] px-3 text-xs font-semibold text-[var(--pb-btn-secondary-text)] leading-none shadow-[var(--pb-shadow-soft)] transition hover:brightness-95";
    login.setAttribute("aria-label", "Akun");
    this.syncActionLink();

    actions.append(login);
    inner.append(brand, actions);
    this.bannerHost = document.createElement("div");
    this.bannerHost.id = "public_impersonation_banner_host";
    this.bannerHost.className = "mx-auto hidden w-full max-w-[1200px] px-4 pb-3 pt-2 sm:px-6 2xl:max-w-[1240px]";
    this.brandTitleNode = title;
    this.brandSubtitleNode = subtitle;
    this.brandMarkNode = mark;
    this.brandCopyNode = copy;
    header.append(inner);
    header.append(this.bannerHost);
    return header;
  }

  contentOutlet() {
    return this.outlet;
  }

  syncActionLink() {
    const currentPath = window.location.pathname || "/";
    publicContextService.syncBrandingFromPath(currentPath);
    loadBuyerLoginLogo(currentPath, () => this.syncActionLink());

    if (!this.actionLink) {
      return;
    }

    const isAuthenticated = this.store?.get("auth.isAuthenticated", false) ?? false;
    const role = this.store?.get("auth.role", "public") ?? "public";
    const showroomLogin = loginHashForShowroomRoute();
    const target = isAuthenticated ? dashboardHash(role) : showroomLogin ?? loginHashForCurrentHost();

    // Saat sudah login tautan ini menjadi pintasan dashboard, bukan tombol
    // login, jadi yang disembunyikan hanya versi tamunya.
    this.actionLink.style.display = !isAuthenticated && tanpaTombolLogin() ? "none" : "";
    this.brandTitleNode && (this.brandTitleNode.textContent = showroomNameWithoutLogo(currentPath) || brandConfig.appName);
    this.brandSubtitleNode && (this.brandSubtitleNode.textContent = brandConfig.appTagline || "Showroom mobil pilihan");
    syncBrandMark(this.brandMarkNode, [this.brandCopyNode], currentPath);
    if (this.brandLinkNode) {
      this.brandLinkNode.href = ownCatalogHrefForPath(currentPath);
    }
    this.actionLink.href = target;
    this.actionLink.title = isAuthenticated ? "Dashboard akun" : "Masuk";
    const isTargetBuyer = isAuthenticated && target === "/buyer";
    this.actionLink.classList.toggle("w-10", isAuthenticated && !isTargetBuyer);
    this.actionLink.classList.toggle("px-0", isAuthenticated && !isTargetBuyer);
    this.actionLink.classList.toggle("px-3", !isAuthenticated || isTargetBuyer);
    const usesCatalogHeader = this.headerNode ? applyBuyerLoginHeader(this.headerNode, currentPath, activeShowroomHeader(currentPath)) : false;
    this.actionLink.replaceChildren(
      isAuthenticated
        ? (isTargetBuyer
            ? document.createTextNode("Back To Home")
            : createIcon("user", { className: "block h-4 w-4 leading-none" }))
        // Alamat showroom (juga yang tidak ditemukan) memakai kata yang sama
        // dengan katalognya.
        : document.createTextNode(usesCatalogHeader || showroomLogin ? "Masuk" : "Login")
    );
    this.renderImpersonationBanner();

    // Toggle public header, sync mobile footer.
    const isBuyerLoggedIn = isAuthenticated && role === "buyer";
    // Bottom footer juga tampil di halaman showroom bahkan sebelum login,
    // supaya pengunjung mobile langsung punya navigasi -- klik menunya nanti
    // yang mengarahkan ke login buyer kalau memang belum masuk.
    const isCustomDomainShowroomPage = publicContextService.customDomainShowroomSlug()
      && publicContextService.isCustomDomainShowroomPath(currentPath);
    // Landing page di root membawa navbar sendiri dan menyembunyikan header
    // shell saat mount. Sembunyikan shell sejak render pertama agar tidak
    // terlihat berkedip sebelum landing selesai dimuat. Root custom domain
    // showroom tetap memakai header shell katalog seperti biasa.
    const isMainDomainLandingRoot = currentPath === "/"
      && !publicContextService.customDomainShowroomSlug();
    // Halaman Fitur Lengkap (carlynk.id/produk) memakai navbar landing yang
    // sama, jadi header shell juga disembunyikan sejak render pertama.
    const isMainDomainProductPage = currentPath === "/produk"
      && !publicContextService.customDomainShowroomSlug();
    const isShowroomPage = /^\/(?:s|showrooms)\/[^/]+/.test(currentPath)
      || Boolean(bareShowroomSlugFromPath(currentPath))
      || Boolean(isCustomDomainShowroomPage);
    const isExampleCatalogPage = isExampleCatalogPath(currentPath);
    // Landing carlynk.id, Fitur Lengkap, dan Daftar Showroom ditujukan ke calon pemilik
    // showroom: menu bawah pembeli (Home, Katalog, Favorit, ...) tidak
    // relevan di sana dan menutupi tombol daftar, walau pembeli sedang login.
    const isShowroomOwnerPage = isMainDomainLandingRoot || isMainDomainProductPage || isShowroomRegisterPath(currentPath);
    // Syarat & Ketentuan dan Kebijakan Privasi hanya untuk dibaca: menu bawah
    // pembeli tidak tampil di sana, juga saat pembeli sedang login.
    const showMobileFooter = !isLoginPath(currentPath)
      && !isShowroomOwnerPage
      && !isLegalDocumentPath(currentPath)
      && (isBuyerLoggedIn || isShowroomPage || isExampleCatalogPage);

    if (this.headerNode) {
      // Selama status login belum dicek, header (logo + Login) belum
      // ditampilkan: bagi yang sudah login header ini disembunyikan, jadi
      // menampilkannya dulu membuatnya berkedip.
      const authChecked = this.store?.get("auth.checked", true) ?? true;
      // Halaman login (modules/auth/components/authSplitLayout.js) membawa
      // logo dan merek sendiri, selebar layar, jadi header shell tidak perlu.
      // Halaman Mitra Carlynk (/mitra, /mitra/daftar) juga membawa merek sendiri.
      this.headerNode.classList.toggle("hidden", !authChecked || isAuthenticated || isMainDomainLandingRoot || isMainDomainProductPage || isShowroomCatalogPath(currentPath) || isExampleCatalogPage || isLoginPath(currentPath) || isPartnerPath(currentPath));
      this.headerNode.classList.toggle("sm:block", false);
    }

    if (this.mobileFooterContainer) {
      this.mobileFooterContainer.replaceChildren();
      if (showMobileFooter) {
        const activePath = window.location.pathname || "/";
        const footer = BuyerMobileFooterNav({
          activePath,
          // Katalog showroom: ikon Katalog berwarna juga untuk pengunjung yang
          // belum login (tanpa showroom tersimpan, menu tidak mengenalinya).
          catalogActive: isShowroomCatalogPath(currentPath),
          // Di katalog contoh, menu Katalog menandai halaman ini sendiri,
          // seperti di katalog showroom.
          ...(isExampleCatalogPage ? { resolveCatalogTarget: () => EXAMPLE_CATALOG_PATH } : {}),
          onNavigate: (path) => {
            if (!isBuyerLoggedIn) {
              navigateTo(loginHashForShowroomRoute() ?? loginHashForCurrentHost());
              return;
            }
            navigateTo(path);
          }
        });
        this.mobileFooterContainer.append(footer);
        // Halaman lain di bawah shell ini (mis. sticky CTA "Booking Sekarang"
        // di detail mobil) juga fixed di dasar layar dengan bottom:0 --
        // tanpa variabel ini, footer nav (z-index lebih tinggi) menutupi
        // tombolnya begitu saja. Diukur dari elemen sungguhan, bukan angka
        // tetap, supaya tetap benar walau tinggi footer berubah nanti.
        const footerHeight = footer.getBoundingClientRect().height;
        document.documentElement.style.setProperty("--pb-mobile-footer-height", `${footerHeight}px`);
      } else {
        document.documentElement.style.setProperty("--pb-mobile-footer-height", "0px");
      }
    }
  }

  dispose() {
    this.unsubscribe?.();
  }
}

/** Halaman Syarat & Ketentuan dan Kebijakan Privasi (dengan atau tanpa query). */
function isLegalDocumentPath(path) {
  return /^\/(?:syarat-ketentuan|kebijakan-privasi)\/?$/.test(String(path ?? "").split("?", 1)[0]);
}

/** Halaman Daftar Showroom ("/daftar-showroom", dengan atau tanpa query). */
function isShowroomRegisterPath(path) {
  return /^\/daftar-showroom\/?$/.test(String(path ?? "").split("?", 1)[0]);
}

/** Semua halaman login: "/{showroom}/login", "/login/...", "/google-login/...". */
/** Halaman Mitra Carlynk: akun dan formulir daftarnya. */
function isPartnerPath(path) {
  const value = String(path ?? "");
  // Daftar Marketing (/affiliate/daftar/{slug}) juga membawa logo showroom sendiri.
  return value === "/mitra" || value.startsWith("/mitra/") || value.startsWith("/affiliate/daftar/");
}

function isLoginPath(path) {
  return /^\/(?:(?:google-)?login(?:\/|$)|[^/]+\/login\/?$)/.test(String(path ?? ""));
}

function tanpaTombolLogin() {
  const jalur = window.location.pathname || "/";
  const dinormalkan = jalur.length > 1 ? jalur.replace(/\/$/, "") : jalur;

  // Tamu di halaman akun pembeli hanya melihat "Halaman tidak dapat
  // diakses" (core/roleGuard.js): pembeli masuk lewat showroom, bukan dari
  // tombol Login umum.
  return RUTE_TANPA_TOMBOL_LOGIN.includes(dinormalkan) || isBuyerAccountPath(dinormalkan);
}

function publicLogoIcon() {
  return brandConfig.logoIcon === "bell" ? "brandMark" : brandConfig.logoIcon;
}

/**
 * Logo header pojok kiri atas milik showroom sendiri -- hanya dipakai kalau
 * showroom itu sedang aktif (halaman #/showrooms/:slug dan sejenisnya) dan
 * showroom itu memang sudah mengunggah header_logo_url-nya sendiri. Field
 * ini sengaja terpisah dari icon_url (favicon): favicon dipotong persegi
 * untuk tab browser, logo header biasanya memanjang, jadi keduanya tidak
 * boleh berbagi satu gambar. Di luar itu, renderBrandLockup() jatuh kembali
 * ke logo global Konfigurasi WEB.
 *
 * Halaman marketing (#/af/:slug) tidak punya showroom-nya sendiri di
 * publicContextState -- affiliate itu MEWAKILI sebuah showroom, bukan
 * showroom itu sendiri -- tapi affiliate.showroom (dikembalikan bersama
 * validateReferralCode()) berisi data showroom yang sama. Jatuhkan ke situ
 * kalau tidak ada showroom aktif, supaya logo pojok kiri atas tetap
 * menampilkan logo showroom pemilik affiliate itu, bukan logo default.
 */
function showroomLogoUrl() {
  const showroom = publicContextService.activeShowroom();
  const direct = String(showroom?.showroom?.header_logo_url ?? "").trim();
  if (direct) {
    return direct;
  }

  const affiliate = publicContextService.activeAffiliate();
  return String(affiliate?.showroom?.header_logo_url ?? "").trim();
}

/**
 * Nama showroom untuk header bila showroom itu belum punya logo, sama dengan
 * header katalognya. Kosong bila logonya ada atau tidak ada showroom.
 */
function showroomNameWithoutLogo(path) {
  if (buyerLoginContextPath(path)) {
    return buyerLoginLogoUrl(path) ? "" : buyerLoginShowroomName(path);
  }
  if (showroomLogoUrl() || !showroomContextMatchesPath(path)) {
    return "";
  }
  const active = publicContextService.activeShowroom() || publicContextService.activeAffiliate();
  return String(active?.showroom?.name ?? "").trim();
}

/**
 * Halaman showroom tanpa header sendiri (mis. "Mobil tidak ditemukan"): header
 * shell memakai warna showroom, karena logonya sering putih polos dan tidak
 * terlihat di header putih.
 */
function activeShowroomHeader(path) {
  const logoUrl = showroomLogoUrl();
  const name = showroomNameWithoutLogo(path);
  if ((!logoUrl && !name) || buyerLoginContextPath(path) || !showroomContextMatchesPath(path)) {
    return null;
  }
  const active = publicContextService.activeShowroom() || publicContextService.activeAffiliate();
  return { logoUrl, name, headerColor: active?.showroom?.header_color };
}

// Kata yang sudah dipakai showroom sendiri persis satu segmen sesudah
// slug-nya -- kalau segmen kedua path BUKAN salah satu ini, path itu rute
// marketing-di-root ("/{showroom}/{marketingSlug}"), bukan rute showroom.
const SHOWROOM_SUBPATH_WORDS = new Set(["cars", "transactions", "login"]);

function showroomSlugFromPath(path) {
  const value = String(path ?? "");
  const customDomainSlug = publicContextService.customDomainShowroomSlug();
  if (customDomainSlug && publicContextService.isCustomDomainShowroomPath(value)) {
    return customDomainSlug;
  }

  const legacy = value.match(/^\/(?:showrooms|s)\/([^/]+)/);
  if (legacy) {
    return legacy[1];
  }

  const bareMatch = value.match(/^\/([^/]+)(?:\/([^/]+))?/);
  if (bareMatch && (!bareMatch[2] || SHOWROOM_SUBPATH_WORDS.has(bareMatch[2]))) {
    return bareShowroomSlugFromPath(value);
  }

  return "";
}

function affiliateSlugFromPath(path) {
  const value = String(path ?? "");
  const legacy = value.match(/^\/(?:af|a)\/([^/]+)/);
  if (legacy) {
    return legacy[1];
  }

  const bareMatch = value.match(/^\/([^/]+)\/([^/]+)/);
  if (bareMatch && !RESERVED_ROOT_WORD_PATTERN.test(bareMatch[1]) && !SHOWROOM_SUBPATH_WORDS.has(bareMatch[2])) {
    return bareMatch[2];
  }

  return "";
}

/**
 * Konteks showroom/affiliate baru terisi setelah validateSlug()/
 * validateReferralCode() selesai di latar belakang -- tidak diblokir
 * menunggu, sesuai desain SPA ini, tapi itu berarti render pertama header
 * kadang terjadi sebelum konteksnya sampai. Dipakai syncBrandMark() untuk
 * tahu kapan showroomLogoUrl() masih boleh dipercaya untuk path saat ini.
 */
function showroomContextMatchesPath(path) {
  const slug = showroomSlugFromPath(path).toLowerCase();
  if (slug) {
    return publicContextService.activeShowroom()?.slug?.toLowerCase?.() === slug;
  }

  const affiliateSlug = affiliateSlugFromPath(path).toLowerCase();
  if (affiliateSlug) {
    return publicContextService.activeAffiliate()?.slug?.toLowerCase?.() === affiliateSlug;
  }

  return true;
}

/**
 * Tanpa ini, pembuka halaman showroom sempat melihat brand global (logo DAN
 * teks nama aplikasi) berkedip lalu berganti ke milik showroom begitu
 * context-nya sampai -- salah satu bug yang dilaporkan. Awalnya hanya
 * lambangnya yang disembunyikan; teksnya ("Siata Mobilindo" dkk, dari
 * brandConfig.appName yang memang selalu global) tetap kelihatan sendirian
 * di sebelah kotak kosong, jadi tetap terlihat seperti header yang salah
 * muncul duluan. Sekarang keduanya ditahan sebagai satu kesatuan: selama
 * slug di URL belum cocok dengan showroom aktif di state, tidak ada logo
 * ATAU teks apa pun yang tampil -- kotaknya tetap ada supaya tata letak
 * header tidak ikut melompat begitu brand yang benar muncul.
 */
function syncBrandMark(mark, copyNodes, currentPath) {
  if (!mark) {
    return;
  }

  // Halaman login pembeli tidak mengaktifkan konteks showroom; logonya
  // diambil terpisah oleh buyerLoginBranding.
  const menahan = buyerLoginContextPath(currentPath)
    ? isBuyerLoginLogoLoading(currentPath)
    : !showroomContextMatchesPath(currentPath);
  copyNodes.forEach((node) => {
    if (!node) {
      return;
    }
    node.hidden = menahan;
    if (menahan) {
      node.style.display = "none";
    } else {
      node.style.removeProperty("display");
    }
  });

  if (menahan) {
    mark.className = PUBLIC_MARK_CLASS;
    mark.replaceChildren();
    mark.style.visibility = "hidden";
    return;
  }

  mark.style.removeProperty("visibility");
  const withoutLogo = Boolean(showroomNameWithoutLogo(currentPath));
  renderBrandLockup(mark, copyNodes, {
    markClass: withoutLogo ? "pb-showroom-mark" : PUBLIC_MARK_CLASS,
    iconName: withoutLogo ? "carFront" : publicLogoIcon(),
    pakaiLogo: !withoutLogo,
    logoUrlOverride: showroomLogoUrl() || buyerLoginLogoUrl(currentPath),
  });
}

/**
 * Buyer yang belum login juga punya "showroom sendiri" -- showroom yang
 * sedang mereka jelajahi. brand.href dulu selalu #/ , jadi klik logo di
 * halaman showroom malah melempar pengunjung ke landing page, bukan
 * mengembalikannya ke katalog showroom yang sama. catalogPath() sudah
 * tahu jalur showroom/affiliate aktif; dipakai di sini juga supaya logo
 * ikut pola yang sama seperti untuk buyer/marketing yang sudah login.
 */
function ownCatalogHrefForPath(currentPath) {
  const loginCatalogPath = buyerLoginCatalogPath(currentPath);
  if (loginCatalogPath) {
    return loginCatalogPath;
  }

  if (!showroomContextMatchesPath(currentPath)) {
    return "/public";
  }

  return publicContextService.catalogPath();
}

function dashboardHash(role) {
  if (role === "admin") {
    return "/admin";
  }

  if (role === "affiliate_admin") {
    return "/affiliate";
  }

  if (role === "seller") {
    return "/seller";
  }

  if (role === "buyer") {
    return "/buyer";
  }

  return "/";
}

/**
 * On a showroom's own catalog page, "Login" should return the buyer to that
 * same showroom rather than to the generic buyer home. Returns null outside
 * that route so the caller falls back to loginHashForCurrentHost().
 */
function loginHashForShowroomRoute() {
  const jalur = window.location.pathname || "/";

  const customDomainSlug = publicContextService.customDomainShowroomSlug();
  if (customDomainSlug && publicContextService.isCustomDomainShowroomPath(jalur)) {
    return `/${encodeURIComponent(customDomainSlug)}/login`;
  }

  const legacy = jalur.match(/^\/(?:s|showrooms)\/([^/]+)$/);
  if (legacy) {
    return `/${legacy[1]}/login`;
  }

  const bare = jalur.match(/^\/([^/]+)$/);
  if (bare && !RESERVED_ROOT_WORD_PATTERN.test(bare[1])) {
    return `/${bare[1]}/login`;
  }

  return null;
}

/**
 * Peta host-nya ada di roleGuard, bukan di sini. Berkas ini dulu menyimpan
 * salinannya sendiri yang dipatok ke garasi-mobil.com, jadi begitu domainnya
 * berganti tombol Login berhenti mengenali host mana pun.
 */
function loginHashForCurrentHost() {
  return loginPathForCurrentHost();
}

/** Tujuan tombol Masuk di halaman publik, sama dengan tombol Login header. */
export function publicLoginPath() {
  return loginHashForShowroomRoute() ?? loginHashForCurrentHost();
}

PublicShell.prototype.renderImpersonationBanner = function renderImpersonationBanner() {
  mountImpersonationBanner(this.bannerHost, this.store, { redirectTo: "/admin" });
};

PublicShell.prototype.renderHydrateAlert = function renderHydrateAlert() {
  if (!this.alertHost) {
    return;
  }

  const error = this.store?.get("app.routeHydrateError", null) ?? null;
  const alert = RouteHydrateAlert({
    error,
    onDismiss: () => this.store?.patchState("app.routeHydrateError", null, "route:hydrate-error-dismiss"),
  });
  this.alertHost.classList.toggle("hidden", !alert);
  this.alertHost.replaceChildren(...(alert ? [alert] : []));
};
