import { brandConfig } from "../../../theme/brandConfig.js";
import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { authStore } from "../../../state/authStore.js";
import { publicContextState } from "../state/publicContextState.js";
import { getLastViewedPublicContextPath, lastViewedMarketingSlug, persistLastViewedShowroom, persistLastViewedAffiliate } from "../../../utils/lastViewedPublicContext.js";
import { buyerDesignShowroomSlug } from "../../../utils/buyerDesignShowroom.js";
import { persistBuyerShowroomIcon } from "../../../utils/buyerShowroomIcon.js";
import { publicReservedRoutePrefixes } from "../../../core/publicReservedRouteWords.js";
import { showroomPathWithoutMarketing } from "../../../utils/marketingLinkPath.js";

const ICON_RELS = ["icon", "shortcut icon", "apple-touch-icon"];
const MAIN_CARLYNK_REGISTER_ICON = String(globalThis.__PROJECTB_CARLYNK_REGISTER_ICON__ ?? "");
const RESERVED_ROOT_WORD_PATTERN = new RegExp(`^(?:${publicReservedRoutePrefixes.join("|")})$`);

let brandingOriginal = null;
let brandingShowroomId = null;
let mainRegistrationBrandingOriginal = null;
let buyerShowroomBrandingSlug = "";
let buyerShowroomBrandingContext = null;
let buyerShowroomBrandingPromise = null;
let buyerShowroomBrandingRequestSlug = "";
let buyerShowroomBrandingAttemptedSlug = "";
// Branding tab akun Marketing terakhir (applyAffiliateAccountBranding).
let affiliateAccountBranding = null;
let marketingRestorePromise = null;
let marketingRestoreRejectedPath = "";
// Kode marketing terakhir yang ada tetapi sudah nonaktif, beserta slug
// showroom pemiliknya (lihat redirectInactiveMarketingLink()).
let inactiveMarketingLink = null;

/**
 * Showroom di tautan marketing ("/{showroom}/{kode}/..."). URL marketing unik
 * per showroom, jadi kodenya dicari di showroom itu. Di luar tautan itu
 * (memulihkan marketing terakhir di halaman buyer), dari tautan marketing
 * yang terakhir dilihat. Kosong: server memakai aturan tautan lama /af/{kode}.
 */
function marketingShowroomSlug(code) {
  const here = typeof window !== "undefined" ? window.location.pathname : "";
  return showroomBeforeMarketing(here, code) || showroomBeforeMarketing(getLastViewedPublicContextPath(), code);
}

function showroomBeforeMarketing(path, code) {
  const [first = "", second = ""] = String(path ?? "").split(/[?#]/, 1)[0].split("/").filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part).toLowerCase();
    } catch (error) {
      return part.toLowerCase();
    }
  });
  if (!first || second !== code || first === "af" || first === "a" || RESERVED_ROOT_WORD_PATTERN.test(first)) {
    return "";
  }
  return first;
}

// Judul halaman di depan judul showroom, mis. nama mobil di halaman detail:
// "Toyota Avanza 1.5 G | Hakim Mobilindo" (audit buyer 2026-12-23, G). Sama
// dengan judul dari server (CarShareMetadata). Kosong = judul showroom saja.
let pageTitle = "";
let brandingTabTitle = "";

function brandedTitle(tabTitle) {
  return pageTitle ? `${pageTitle} | ${tabTitle}` : tabTitle;
}

function applyShowroomBranding(showroom) {
  const iconUrl = String(showroom?.showroom?.icon_url ?? "").trim();
  const tabTitle = String(showroom?.showroom?.tab_title ?? "").trim()
    || String(showroom?.showroom?.name ?? showroom?.name ?? "").trim();

  if (!iconUrl && !tabTitle) {
    return;
  }

  if (brandingOriginal === null) {
    brandingOriginal = {
      title: document.title,
      // null means the tag didn't exist originally, so revert should
      // remove it rather than write back an empty href.
      icons: Object.fromEntries(ICON_RELS.map((rel) => [
        rel,
        document.head.querySelector(`link[rel="${rel}"]`)?.getAttribute("href") ?? null,
      ])),
    };
  }
  brandingShowroomId = showroom?.id ?? null;

  if (tabTitle) {
    brandingTabTitle = tabTitle;
    document.title = brandedTitle(tabTitle);
  }

  if (iconUrl) {
    ICON_RELS.forEach((rel) => upsertShowroomIconLink(rel, iconUrl));
  }
}

function revertShowroomBranding() {
  if (brandingOriginal === null) {
    return;
  }
  brandingTabTitle = "";

  document.title = typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__ === "function"
    ? globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(brandingOriginal.title)
    : brandingOriginal.title;
  ICON_RELS.forEach((rel) => {
    const originalHref = brandingOriginal.icons[rel];
    if (originalHref === null) {
      document.head.querySelectorAll(`link[rel="${rel.replace(/"/g, '\\"')}"]`).forEach((node) => node.remove());
    } else {
      upsertShowroomIconLink(rel, originalHref);
    }
  });
  brandingOriginal = null;
  brandingShowroomId = null;
}

/**
 * tailwindRuntimeConfig.js (the inline bootstrap script) runs before the
 * server-rendered <link rel="icon"> tags reach the parser, so on some pages
 * two nodes end up sharing the same rel -- one it created, one from the
 * static HTML. querySelector() only ever sees/updates the first, which may
 * not be the one the browser actually renders as the tab icon. Cleaning up
 * the extras here keeps exactly one canonical node per rel from this point
 * on, regardless of how many existed when this first ran.
 */
function upsertShowroomIconLink(rel, href) {
  const selector = `link[rel="${rel.replace(/"/g, '\\"')}"]`;
  const nodes = document.head.querySelectorAll(selector);
  let node = nodes[0];
  if (!node) {
    node = document.createElement("link");
    node.rel = rel;
    document.head.append(node);
  } else {
    nodes.forEach((extra, index) => index > 0 && extra.remove());
  }
  // Ikon yang sama tidak dipasang ulang: halaman akun marketing memanggil
  // ini di setiap render.
  if (node.getAttribute("href") !== href) {
    node.href = href;
  }
}

export const publicContextService = {
  /**
   * Judul halaman ini di depan judul showroom (lihat brandedTitle). Halaman
   * yang memakainya mengosongkannya lagi saat ditinggalkan.
   */
  setPageTitle(text = "") {
    const next = String(text ?? "").trim();
    if (next === pageTitle) {
      return;
    }
    pageTitle = next;
    if (brandingTabTitle) {
      document.title = brandedTitle(brandingTabTitle);
    }
  },

  restore() {
    publicContextState.setDefault();
    return null;
  },

  current() {
    return publicContextState.current();
  },

  activeAffiliate() {
    return publicContextState.activeAffiliate();
  },

  activeShowroom() {
    return publicContextState.activeShowroom();
  },

  isAffiliateActive() {
    return publicContextState.isAffiliateActive();
  },

  invalidSlug() {
    return publicContextState.invalidSlug();
  },

  /**
   * Server-resolved showroom context for an active custom-domain root. The
   * value is deliberately injected into the initial shell instead of being
   * inferred from the hostname in the browser, so an arbitrary Host header
   * can never select a showroom without the backend confirming the mapping.
   */
  customDomainShowroomSlug() {
    if (typeof window === "undefined") {
      return "";
    }

    return String(window.__PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__ ?? "")
      .trim()
      .toLowerCase();
  },

  /**
   * Canonical paths served by the custom-domain showroom context. The root is
   * the primary page; the two resource paths keep the same context when a
   * visitor opens a car detail or checkout URL from that root catalog.
   */
  isCustomDomainShowroomPath(path = typeof window !== "undefined" ? window.location.pathname : "/") {
    if (!this.customDomainShowroomSlug()) {
      return false;
    }

    const value = String(path ?? "/").split("?", 1)[0].replace(/\/+$/, "") || "/";
    return value === "/"
      || /^\/cars\/[^/]+$/.test(value)
      || value === "/transactions/new";
  },

  /**
   * true kalau context showroom/affiliate yang sedang aktif menunjuk ke
   * showroom yang dinonaktifkan admin -- dipakai halaman katalog/detail
   * mobil/entry transaksi untuk beralih menampilkan MaintenancePage alih-alih
   * konten normalnya. Nama showroom disertakan supaya pesannya bisa
   * menyebut showroom mana, bukan generik.
   */
  inactiveShowroomContext() {
    const affiliate = this.activeAffiliate();
    if (affiliate) {
      return affiliate.isActive === false
        ? { isInactive: true, showroomName: affiliate.showroom?.name ?? "" }
        : { isInactive: false };
    }

    const showroom = this.activeShowroom();
    if (showroom) {
      return showroom.isActive === false
        ? { isInactive: true, showroomName: showroom.showroom?.name ?? "" }
        : { isInactive: false };
    }

    return { isInactive: false };
  },

  async activateAffiliateBySlug(slug, options = {}) {
    const normalizedSlug = String(slug ?? "").trim().toLowerCase();
    if (!normalizedSlug) {
      this.clear();
      return null;
    }

    const showroomSlug = String(options.showroomSlug ?? marketingShowroomSlug(normalizedSlug)).trim().toLowerCase();
    const activeAffiliate = this.activeAffiliate();
    const activeShowroomSlug = String(activeAffiliate?.showroom?.slug ?? "").toLowerCase();
    if (activeAffiliate?.slug?.toLowerCase?.() === normalizedSlug && activeAffiliate.sellerUserId
      && (!showroomSlug || !activeShowroomSlug || activeShowroomSlug === showroomSlug)) {
      if (activeAffiliate.showroom) {
        applyShowroomBranding({ id: activeAffiliate.showroom.id, showroom: activeAffiliate.showroom });
      }
      persistLastViewedAffiliate(activeAffiliate.slug, activeAffiliate.showroom?.slug ?? "");
      persistBuyerShowroomIcon(authStore.user());
      return activeAffiliate;
    }

    const result = await affiliatesResource.validateReferralCode(normalizedSlug, { ...options, showroomSlug });
    if (options.isStale?.()) {
      return null;
    }
    if (!result?.is_valid || !result?.affiliate_id || !result?.seller_user_id) {
      // affiliate_id terisi berarti kodenya ada, hanya statusnya nonaktif.
      // Kode yang tidak ada sama sekali tetap ke "Marketing tidak ditemukan".
      inactiveMarketingLink = result?.affiliate_id
        ? { slug: normalizedSlug, showroomSlug: String(result?.showroom?.slug ?? "").trim() }
        : null;
      this.clearInvalidSlug(normalizedSlug);
      return null;
    }
    inactiveMarketingLink = null;

    const affiliate = {
      id: Number(result.affiliate_id),
      slug: result.referral_code ?? normalizedSlug,
      sellerUserId: Number(result.seller_user_id),
      contactWhatsapp: result.contact_whatsapp ?? result?.affiliate?.phone_number ?? result?.showroom?.phone_number ?? result?.seller?.phone_number ?? "",
      // Pemilik menyalakan "Alihkan chat ke Showroom": contactWhatsapp sudah
      // nomor showroom.
      chatToShowroom: result.chat_to_showroom === true,
      profile: result.affiliate ?? null,
      seller: result.seller ?? null,
      showroom: result.showroom ?? null,
      isActive: result.showroom?.is_active !== false,
    };

    publicContextState.setAffiliate(affiliate);
    if (affiliate.showroom) {
      // affiliate.showroom is the showroom the affiliate SELLS FOR -- same
      // tab title/favicon/header-logo branding a direct showroom visit gets,
      // shaped to what applyShowroomBranding() expects (a `showroom` field
      // nested one level in, matching activateShowroomBySlug()'s object).
      applyShowroomBranding({ id: affiliate.showroom.id, showroom: affiliate.showroom });
    } else if (brandingShowroomId !== null) {
      revertShowroomBranding();
    }
    persistLastViewedAffiliate(affiliate.slug, affiliate.showroom?.slug ?? "");
    persistBuyerShowroomIcon(authStore.user());
    return affiliate;
  },

  /**
   * Hidupkan lagi marketing dari tautan terakhir setelah halaman dimuat ulang
   * atau sesudah login. Konteks marketing hanya tersimpan di memori, jadi
   * tanpa ini booking dari Home/Favorit kehilangan kode marketing-nya. Hanya
   * untuk halaman buyer, dan tidak menimpa konteks yang sudah aktif.
   */
  restoreLastViewedMarketing() {
    if (this.activeAffiliate() || this.activeShowroom()) {
      return Promise.resolve(this.activeAffiliate());
    }
    if (marketingRestorePromise) {
      return marketingRestorePromise;
    }

    const slug = lastViewedMarketingSlug();
    const path = getLastViewedPublicContextPath();
    const onBuyerPage = () => authStore.role() === "buyer" && isBuyerTabTitlePath(window.location.pathname);
    if (!slug || path === marketingRestoreRejectedPath || !onBuyerPage()) {
      return Promise.resolve(null);
    }

    // Buyer bisa berpindah halaman selagi kodenya diperiksa.
    const isStale = () => Boolean(this.activeAffiliate() || this.activeShowroom())
      || getLastViewedPublicContextPath() !== path
      || !onBuyerPage();
    marketingRestorePromise = this.activateAffiliateBySlug(slug, { isStale })
      .then((affiliate) => {
        if (!affiliate && !isStale()) {
          marketingRestoreRejectedPath = path;
        }
        return affiliate;
      })
      .catch(() => null)
      .finally(() => {
        marketingRestorePromise = null;
      });
    return marketingRestorePromise;
  },

  async activateShowroomBySlug(slug, options = {}) {
    const normalizedSlug = String(slug ?? "").trim().toLowerCase();
    if (!normalizedSlug) {
      this.clear();
      return null;
    }

    const activeShowroom = this.activeShowroom();
    if (activeShowroom?.slug?.toLowerCase?.() === normalizedSlug && activeShowroom.sellerUserId) {
      applyShowroomBranding(activeShowroom);
      persistLastViewedShowroom(activeShowroom.slug);
      persistBuyerShowroomIcon(authStore.user());
      return activeShowroom;
    }

    const result = await showroomsResource.validateSlug(normalizedSlug, options);
    if (!result?.is_valid || !result?.seller_user_id) {
      this.clearInvalidSlug(normalizedSlug);
      return null;
    }

    const showroom = {
      id: Number(result.showroom?.id ?? 0),
      slug: result.slug ?? result.showroom?.slug ?? normalizedSlug,
      sellerUserId: Number(result.seller_user_id),
      contactWhatsapp: result.contact_whatsapp ?? result?.showroom?.phone_number ?? result?.seller?.phone_number ?? "",
      seller: result.seller ?? null,
      showroom: result.showroom ?? null,
      isActive: result.showroom?.is_active !== false,
    };

    publicContextState.setShowroom(showroom);
    applyShowroomBranding(showroom);
    persistLastViewedShowroom(showroom.slug);
    persistBuyerShowroomIcon(authStore.user());
    return showroom;
  },

  clear() {
    if (brandingShowroomId !== null) {
      revertShowroomBranding();
    }
    publicContextState.setDefault();
  },

  /**
   * Preserve the showroom's tab title and favicon across buyer account pages.
   * The design follows the showroom being visited, not the account (see
   * buyerDesignShowroom.js); when the current public context already belongs
   * to that showroom, reuse its data.
   */
  syncBuyerShowroomBranding(path = typeof window !== "undefined" ? window.location.pathname : "/") {
    if (authStore.role() !== "buyer" || !isBuyerTabTitlePath(path)) {
      return Promise.resolve(null);
    }

    const user = authStore.user();
    const slug = buyerDesignShowroomSlug(user);
    if (!slug) {
      return Promise.resolve(null);
    }

    const activeShowroom = this.activeShowroom();
    if (activeShowroom?.slug?.toLowerCase?.() === slug) {
      buyerShowroomBrandingSlug = slug;
      buyerShowroomBrandingContext = activeShowroom;
      applyShowroomBranding(activeShowroom);
      return Promise.resolve(activeShowroom);
    }

    const activeAffiliate = this.activeAffiliate();
    if (activeAffiliate?.showroom?.slug?.toLowerCase?.() === slug) {
      const context = { id: activeAffiliate.showroom.id, showroom: activeAffiliate.showroom };
      buyerShowroomBrandingSlug = slug;
      buyerShowroomBrandingContext = context;
      applyShowroomBranding(context);
      return Promise.resolve(context);
    }

    if (buyerShowroomBrandingSlug === slug && buyerShowroomBrandingContext) {
      applyShowroomBranding(buyerShowroomBrandingContext);
      return Promise.resolve(buyerShowroomBrandingContext);
    }
    if (buyerShowroomBrandingRequestSlug === slug && buyerShowroomBrandingPromise) {
      return buyerShowroomBrandingPromise;
    }
    if (buyerShowroomBrandingAttemptedSlug === slug) {
      return Promise.resolve(null);
    }

    buyerShowroomBrandingSlug = slug;
    buyerShowroomBrandingContext = null;
    buyerShowroomBrandingAttemptedSlug = slug;
    buyerShowroomBrandingRequestSlug = slug;
    const request = showroomsResource.validateSlug(slug)
      .then((result) => {
        const currentUser = authStore.user();
        const currentSlug = buyerDesignShowroomSlug(currentUser);
        if (authStore.role() !== "buyer" || currentSlug !== slug || !isBuyerTabTitlePath(window.location.pathname)) {
          return null;
        }
        if (!result?.is_valid || !result?.seller_user_id || !result?.showroom) {
          return null;
        }

        const context = {
          id: Number(result.showroom.id ?? 0),
          slug: result.slug ?? result.showroom.slug ?? slug,
          sellerUserId: Number(result.seller_user_id),
          showroom: result.showroom,
          isActive: result.showroom.is_active !== false,
        };
        buyerShowroomBrandingContext = context;
        applyShowroomBranding(context);
        return context;
      })
      .catch(() => null)
      .finally(() => {
        if (buyerShowroomBrandingRequestSlug === slug) {
          buyerShowroomBrandingPromise = null;
          buyerShowroomBrandingRequestSlug = "";
        }
      });
    buyerShowroomBrandingPromise = request;
    return request;
  },

  /**
   * Akun Marketing (marketing.carlynk.id): ikon dan judul tab browser
   * mengikuti showroom tempat Marketing terdaftar, sama dengan halaman buyer
   * showroom itu (judul tab showroom, atau namanya). Showroom tanpa ikon tetap
   * memakai ikon bawaan. showroom = headerShowroomFromAffiliate().
   */
  applyAffiliateAccountBranding(showroom) {
    const id = Number(showroom?.id ?? 0);
    if (!id) {
      return;
    }
    affiliateAccountBranding = {
      id,
      showroom: { icon_url: showroom.iconUrl ?? "", tab_title: showroom.tabTitle ?? "", name: showroom.name ?? "" },
    };
    applyShowroomBranding(affiliateAccountBranding);
  },

  /**
   * Safety net for showroom branding (tab title/favicon/header logo): the
   * pages that activate a showroom's branding (catalog/car-detail/
   * transaction-entry, and now affiliate/marketing catalog pages too) are
   * also the only ones that ever revert it via clear(). Routes outside that
   * set (e.g. the plain landing page) never call syncRouteContext(), so
   * branding -- and the header logo, which reads activeShowroom()/
   * activeAffiliate() straight from state -- would otherwise stay stuck
   * after navigating away. Called from PublicShell on every hash change
   * instead, using the raw path so it works regardless of which page
   * component is mounted.
   */
  syncBrandingFromPath(path = "") {
    const value = String(path ?? "");
    const normalizedPath = value.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
    const isMainHost = ["carlynk.id", "www.carlynk.id"].includes(
      String(window.location.hostname ?? "").toLowerCase()
    );

    if (isMainHost && normalizedPath === "/daftar-showroom") {
      if (brandingShowroomId !== null) {
        revertShowroomBranding();
      }
      if (publicContextState.activeShowroom() || publicContextState.activeAffiliate()) {
        publicContextState.setDefault();
      }
      applyMainRegistrationBranding();
      return;
    }

    revertMainRegistrationBranding();
    if (isBuyerTabTitlePath(normalizedPath) && authStore.role() === "buyer") {
      const designSlug = buyerDesignShowroomSlug(authStore.user());
      const activeShowroom = this.activeShowroom();
      const activeAffiliate = this.activeAffiliate();
      if (activeShowroom && (!designSlug || activeShowroom.slug?.toLowerCase?.() === designSlug)) {
        applyShowroomBranding(activeShowroom);
      } else if (activeAffiliate?.showroom && (!designSlug || activeAffiliate.showroom.slug?.toLowerCase?.() === designSlug)) {
        applyShowroomBranding({ id: activeAffiliate.showroom.id, showroom: activeAffiliate.showroom });
      } else {
        this.syncBuyerShowroomBranding(normalizedPath);
      }
      return;
    }
    if (authStore.role() === "affiliate_admin" && isAffiliateAccountPath(normalizedPath)) {
      // Akun Marketing: tab tetap memakai ikon dan judul showroom-nya.
      if (affiliateAccountBranding) {
        applyShowroomBranding(affiliateAccountBranding);
      }
      return;
    }
    if (this.isCustomDomainShowroomPath(value)) {
      return;
    }

    const isLegacyBrandedPath = /^\/(?:showrooms|s|af|a)\//.test(value);
    // Showroom di bentuk baru tidak punya prefix -- satu-satunya penanda
    // adalah segmen pertamanya BUKAN kata cadangan (rute sistem lain semua
    // terdaftar di publicReservedRoutePrefixes). Tanpa ini, tiap
    // pindah-path di halaman showroom-di-root langsung menghapus context
    // yang baru saja diaktifkan activateShowroomBySlug() -- katalog jadi
    // macet di loading terus-menerus.
    const bareMatch = value.match(/^\/([^/]+)/);
    const isBareShowroomPath = Boolean(bareMatch) && !RESERVED_ROOT_WORD_PATTERN.test(bareMatch[1]);
    if (isLegacyBrandedPath || isBareShowroomPath) {
      return;
    }

    if (brandingShowroomId !== null) {
      revertShowroomBranding();
    }

    if (publicContextState.activeShowroom() || publicContextState.activeAffiliate()) {
      publicContextState.setDefault();
    }
  },

  clearInvalidSlug(slug) {
    publicContextState.setInvalidSlug(slug);
  },

  /**
   * Tautan marketing yang sudah tidak aktif dibuka sebagai halaman showroom
   * pemilik marketing itu tanpa kode marketing ("/showroom/kode/cars/9" ->
   * "/showroom/cars/9"), jadi pengunjung tetap melihat showroom itu dan
   * chat-nya masuk ke nomor showroom (tercatat di Data Pelanggan).
   * location.replace dipakai supaya tombol Kembali tidak memantul ke tautan
   * mati. Panggil sesudah activateAffiliateBySlug(); true bila halaman
   * sedang dialihkan.
   */
  async redirectInactiveMarketingLink(context = {}) {
    const affiliateSlug = this.routeAffiliateSlug(context);
    const inactive = inactiveMarketingLink;
    if (!affiliateSlug || !context.params?.marketingSlug || inactive?.slug !== affiliateSlug || this.customDomainShowroomSlug()) {
      return false;
    }

    const target = showroomPathWithoutMarketing(window.location.pathname, window.location.search, inactive.showroomSlug);
    if (!target) {
      return false;
    }

    window.location.replace(target);
    // Tahan render halaman ini selagi browser pindah, supaya "Marketing tidak
    // ditemukan" tidak sempat berkedip. Batas waktu hanya jaga-jaga.
    await new Promise((resolve) => setTimeout(resolve, 4000));
    return true;
  },

  syncRouteContext(context = {}) {
    if (this.routeAffiliateSlug(context) || this.routeShowroomSlug(context)) {
      return;
    }

    this.clear();
  },

  // Rute marketing-di-root ("/{showroom}/{marketingSlug}") membawa DUA slug
  // named-group sekaligus -- params.slug adalah showroom yang muncul di URL,
  // params.marketingSlug yang sebenarnya jadi context aktif. Rute lama
  // (/af/:slug, /a/:slug) cuma redirect sekarang (lihat routes.js), jadi
  // param.slug tunggal itu praktis tidak pernah lagi sampai ke sini, tapi
  // fallback-nya dibiarkan sebagai jaring pengaman.
  routeAffiliateSlug(context = {}) {
    const name = String(context.name ?? context.route?.name ?? "");
    const isAffiliateRoute = name.includes("affiliate");

    if (!isAffiliateRoute) {
      return "";
    }

    const slug = String(context.params?.marketingSlug ?? context.params?.slug ?? "").trim().toLowerCase();
    return slug;
  },

  // Cocok dengan catatan di routeAffiliateSlug() -- rute marketing juga
  // punya params.slug (showroom yang tertulis di URL-nya), tapi itu bukan
  // showroom yang sedang "aktif" untuk halaman ini (yang aktif adalah
  // affiliate-nya). Dikembalikan langsung di awal supaya tidak keliru
  // menyalakan activeShowroom() sekaligus activeAffiliate() -- keduanya
  // saling menghapus satu sama lain di publicContextState (lihat
  // setShowroom()/setAffiliate()), jadi dobel-aktifkan ini akan mematikan
  // context marketing yang baru saja dinyalakan.
  routeShowroomSlug(context = {}) {
    const name = String(context.name ?? context.route?.name ?? "");
    if (name.includes("affiliate")) {
      return "";
    }

    const path = String(context.path ?? "");
    const customDomainSlug = this.customDomainShowroomSlug();
    if (customDomainSlug && this.isCustomDomainShowroomPath(path)) {
      return customDomainSlug;
    }

    const slug = String(context.params?.slug ?? "").trim().toLowerCase();
    if (!slug) {
      return "";
    }

    const isShowroomPath = path.startsWith(`/showrooms/${slug}`) || path.startsWith(`/s/${slug}`)
      || path === `/${slug}` || path.startsWith(`/${slug}/`);
    const isShowroomRoute = name.includes("showroom");
    return isShowroomPath || isShowroomRoute ? slug : "";
  },

  applyCatalogFilters(filters = {}) {
    const affiliate = this.activeAffiliate();

    if (!affiliate?.sellerUserId) {
      const showroom = this.activeShowroom();

      if (!showroom?.id) {
        return { ...filters };
      }

      // Per CABANG (id showroom-nya sendiri), bukan per akun -- dua cabang
      // berbeda milik akun yang sama tidak boleh menampilkan katalog yang
      // identik. Beda dengan cabang affiliate di bawah: program afiliasi
      // sengaja tetap berlaku lintas semua cabang (lihat keputusan cakupan
      // v1 di plan fitur Multi-Cabang), jadi TIDAK ikut diubah.
      return {
        ...filters,
        showroom_id: showroom.id,
      };
    }

    return {
      ...filters,
      seller_user_id: affiliate.sellerUserId,
    };
  },

  resolveWhatsAppTarget(car = null) {
    const affiliate = this.activeAffiliate();

    // showroomSlug/referralCode dipakai untuk mencatat Data Pelanggan dari
    // popup "Chat dengan Showroom"; nomor tujuannya tetap ditentukan di atas.
    if (affiliate?.contactWhatsapp) {
      // Chat yang dialihkan ke showroom tetap membawa referralCode, supaya
      // Data Pelanggan mencatatnya atas nama marketing ini.
      const showroomName = affiliate.showroom?.name ?? "";
      return {
        phone: affiliate.contactWhatsapp,
        label: affiliate.chatToShowroom
          ? (showroomName ? `Showroom ${showroomName}` : "Showroom")
          : (affiliate.profile?.name ? `Affiliate ${affiliate.profile.name}` : "Marketing"),
        showroomSlug: affiliate.showroom?.slug ?? "",
        referralCode: affiliate.slug ?? "",
      };
    }

    const showroom = this.activeShowroom();
    if (showroom?.contactWhatsapp) {
      return {
        phone: showroom.contactWhatsapp,
        label: showroom.showroom?.name ? `Showroom ${showroom.showroom.name}` : "Showroom",
        showroomSlug: showroom.slug ?? showroom.showroom?.slug ?? "",
      };
    }

    const listingPhone = car?.whatsapp_number ?? car?.seller_whatsapp ?? car?.showroom_whatsapp ?? "";
    if (listingPhone) {
      return {
        phone: listingPhone,
        label: "Listing",
      };
    }

    return {
      phone: brandConfig.contact?.whatsapp ?? "",
      label: "Default",
    };
  },

  // "/public" (alias katalog publik), BUKAN "/" -- "/" adalah landing page
  // SaaS untuk pemilik showroom (lihat landingPageRegistry.js), bukan katalog
  // apa pun. Sempat salah dipakai sebagai fallback di banyak tempat karena
  // dulu, sebelum ada landing page SaaS, "/" memang katalog buyer.
  catalogPath() {
    if (this.customDomainShowroomSlug() && this.isCustomDomainShowroomPath()) {
      return "/";
    }

    const affiliate = this.activeAffiliate();
    if (affiliate?.slug) {
      return affiliate.showroom?.slug
        ? `/${encodeURIComponent(affiliate.showroom.slug)}/${encodeURIComponent(affiliate.slug)}`
        : `/af/${encodeURIComponent(affiliate.slug)}`;
    }

    const showroom = this.activeShowroom();
    return showroom?.slug ? `/${encodeURIComponent(showroom.slug)}` : "/public";
  },

  carDetailPath(carId) {
    const affiliate = this.activeAffiliate();
    if (affiliate?.slug) {
      return affiliate.showroom?.slug
        ? `/${encodeURIComponent(affiliate.showroom.slug)}/${encodeURIComponent(affiliate.slug)}/cars/${encodeURIComponent(carId)}`
        : `/af/${encodeURIComponent(affiliate.slug)}/cars/${encodeURIComponent(carId)}`;
    }

    if (this.customDomainShowroomSlug() && this.isCustomDomainShowroomPath()) {
      return `/cars/${encodeURIComponent(carId)}`;
    }

    const showroom = this.activeShowroom();
    if (showroom?.slug) {
      return `/${encodeURIComponent(showroom.slug)}/cars/${encodeURIComponent(carId)}`;
    }

    return `/cars/${encodeURIComponent(carId)}`;
  },

  /**
   * Alamat detail untuk mobil dari daftar yang bisa memuat showroom mana pun
   * (Favorit dan Home buyer). Konteks yang aktif hanya dipakai bila mobilnya
   * memang miliknya; selain itu dibuka lewat showroom pemilik mobil, karena
   * mobil tidak ditemukan di bawah alamat showroom lain.
   */
  carDetailPathFor(car = {}) {
    const affiliate = this.activeAffiliate();
    const showroom = this.activeShowroom();
    const belongsToContext = affiliate
      ? Number(affiliate.sellerUserId) === Number(car.seller_user_id)
      : Boolean(showroom) && Number(showroom.id) === Number(car.showroom_id);
    if (belongsToContext) {
      return this.carDetailPath(car.id);
    }

    const slug = String(car.showroom_slug ?? "").trim();
    return slug
      ? `/${encodeURIComponent(slug)}/cars/${encodeURIComponent(car.id)}`
      : `/cars/${encodeURIComponent(car.id)}`;
  },

  transactionEntryPath(carId) {
    const affiliate = this.activeAffiliate();
    if (affiliate?.slug) {
      const base = affiliate.showroom?.slug
        ? `/${encodeURIComponent(affiliate.showroom.slug)}/${encodeURIComponent(affiliate.slug)}`
        : `/af/${encodeURIComponent(affiliate.slug)}`;
      return `${base}/transactions/new?car_id=${encodeURIComponent(carId)}`;
    }

    if (this.customDomainShowroomSlug() && this.isCustomDomainShowroomPath()) {
      return `/transactions/new?car_id=${encodeURIComponent(carId)}`;
    }

    const showroom = this.activeShowroom();
    if (showroom?.slug) {
      return `/${encodeURIComponent(showroom.slug)}/transactions/new?car_id=${encodeURIComponent(carId)}`;
    }

    return `/transactions/new?car_id=${encodeURIComponent(carId)}`;
  },
};

function isAffiliateAccountPath(path = "") {
  return /^\/(?:affiliate|profile|notifications)(?:\/|$)/.test(String(path ?? ""));
}

function isBuyerTabTitlePath(path = "") {
  const normalizedPath = String(path ?? "/").split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  return /^\/(?:buyer(?:\/|$)|notifications(?:\/|$)|profile(?:\/|$))/.test(normalizedPath);
}

function applyMainRegistrationBranding() {
  if (mainRegistrationBrandingOriginal === null) {
    mainRegistrationBrandingOriginal = {
      title: document.title,
      icons: Object.fromEntries(ICON_RELS.map((rel) => [
        rel,
        document.head.querySelector(`link[rel="${rel}"]`)?.getAttribute("href") ?? null,
      ])),
    };
  }
  document.title = "carlynk.id";
  if (MAIN_CARLYNK_REGISTER_ICON) {
    ICON_RELS.forEach((rel) => upsertShowroomIconLink(rel, MAIN_CARLYNK_REGISTER_ICON));
  }
}

function revertMainRegistrationBranding() {
  if (mainRegistrationBrandingOriginal === null) {
    return;
  }

  document.title = typeof globalThis.__PROJECTB_RESOLVE_TAB_TITLE__ === "function"
    ? globalThis.__PROJECTB_RESOLVE_TAB_TITLE__(mainRegistrationBrandingOriginal.title)
    : mainRegistrationBrandingOriginal.title;
  ICON_RELS.forEach((rel) => {
    const originalHref = mainRegistrationBrandingOriginal.icons[rel];
    if (originalHref === null) {
      document.head.querySelectorAll(`link[rel="${rel.replace(/"/g, '\\"')}"]`).forEach((node) => node.remove());
    } else {
      upsertShowroomIconLink(rel, originalHref);
    }
  });
  mainRegistrationBrandingOriginal = null;
}
