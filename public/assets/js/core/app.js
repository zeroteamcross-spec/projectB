import { apiClient } from "./apiClient.js";
import { fixedDataCache } from "./fixedDataCache.js";
import { EventBus } from "./eventBus.js";
import { Router } from "./router.js";
import { ReleaseManager } from "./releaseManager.js";
import { VersionManager } from "./versionManager.js";
import { appStore } from "../state/store.js";
import { authStore } from "../state/authStore.js";
import { uiStore } from "../state/uiStore.js";
import { CacheManager } from "../preload/cacheManager.js";
import { PreloadManager } from "../preload/preloadManager.js";
import { preloadPlans } from "../preload/preloadPlans.js";
import { ShellHost } from "../layout/shellHost.js";
import { authManifest } from "../modules/auth/manifest.js";
import { publicManifest } from "../modules/public/manifest.js";
import { publicContextService } from "../modules/public/services/publicContextService.js";
import { capturePartnerReferral } from "../modules/partner/services/partnerReferralStore.js";
import { notificationService } from "../modules/notifications/services/notificationService.js";
import { bindModal } from "../ui/primitives/modal.js";
import { bindToastContainer } from "../ui/primitives/toast.js";
import { showToast } from "../ui/primitives/toast.js";
import { createRoleGuard } from "./roleGuard.js";
import { pageShowroomSlug } from "../utils/buyerSessionShowroom.js";
import {
  BUYER_PREVIEW_ROUTE_NAMES,
  installBuyerPreviewFrameGuards,
  isBuyerPreviewFrame,
  setBuyerPreviewPathFilter,
} from "./buyerPreviewFrame.js";
import { NotFoundPage } from "./pages/notFoundPage.js";
import { bindDesignStudioPreviewRuntime } from "../theme/designStudioPreviewRuntime.js";
import { bindDesignStudioStyleLoader, prefetchPublishedStyles } from "../theme/designStudioStyleLoader.js";
import { earlyBuyerShowroom } from "../modules/public/services/publicInitialFetch.js";
import { bindUniqueControlIds } from "../utils/controlIds.js";
import { routePageLoader } from "./lazyPage.js";

const ADMIN_ROLES = new Set(["admin", "super_admin"]);

/**
 * Manifest yang dimuat sesuai kebutuhan, bukan di awal.
 *
 * Sebelumnya kedelapan manifest di-import statis, sehingga tamu yang membuka
 * halaman depan ikut mengunduh seluruh graf modul admin, seller, dan
 * marketing. Publik dan auth tetap statis karena selalu dibutuhkan: landing,
 * katalog, login, dan halaman notFound berasal dari sana.
 */
const MANIFEST_TERTUNDA = [
  {
    kunci: "buyer",
    awalan: ["/buyer"],
    role: ["buyer"],
    label: "Buyer",
    muat: () => import("../modules/buyer/manifest.js").then((m) => m.buyerManifest),
  },
  {
    kunci: "seller",
    awalan: ["/seller"],
    role: ["seller"],
    label: "Seller",
    muat: () => import("../modules/seller/manifest.js").then((m) => m.sellerManifest),
  },
  {
    kunci: "admin",
    awalan: ["/admin", "/super-admin"],
    role: ["admin", "super_admin"],
    label: "Admin",
    muat: () => import("../modules/admin/manifest.js").then((m) => m.adminManifest),
  },
  {
    kunci: "affiliate",
    awalan: ["/affiliate"],
    role: ["affiliate_admin"],
    label: "Marketing",
    muat: () => import("../modules/affiliate/manifest.js").then((m) => m.affiliateManifest),
  },
  {
    // Mitra Carlynk (role partner). Login dan formulir daftarnya publik,
    // jadi /login/mitra ikut dimuat dari manifest ini.
    kunci: "partner",
    awalan: ["/mitra", "/login/mitra"],
    role: ["partner"],
    label: "Mitra Carlynk",
    muat: () => import("../modules/partner/manifest.js").then((m) => m.partnerManifest),
  },
  {
    kunci: "notifications",
    awalan: ["/notifications"],
    role: [],
    muat: () => import("../modules/notifications/manifest.js").then((m) => m.notificationsManifest),
  },
  {
    kunci: "profile",
    awalan: ["/profile"],
    role: [],
    muat: () => import("../modules/profile/manifest.js").then((m) => m.profileManifest),
  },
];

/**
 * Akun pembeli terikat per showroom (2026-12-18): sebelum setiap halaman
 * dibuka, pembeli yang login di showroom lain dijadikan tamu untuk halaman
 * showroom ini (authStore.scopeToShowroom), lalu aturan peran biasa berlaku.
 * Di halaman showroom sesinya dan halaman pembeli ia kembali terlihat masuk.
 */
function showroomScopedGuard(roleGuard) {
  return (access) => {
    authStore.scopeToShowroom(pageShowroomSlug({
      route: access?.route ?? null,
      params: access?.params ?? {},
      path: access?.location?.path ?? "",
      query: access?.location?.query ?? {},
    }));
    return roleGuard(access);
  };
}

const SESSION_IDENTITY_KEY = "projectB:auth:session-identity";

/** Tanda akun sebuah sesi: peran, nomor akun, dan showroom sesi pembeli. */
function sessionIdentityOf(user) {
  return user ? `${user.role ?? ""}:${user.id ?? ""}:${user.session_showroom_slug ?? ""}` : "";
}

/**
 * Data dasbor tersimpan di perangkat per peran, tanpa tanda akun. Begitu
 * aplikasi dibuka dengan akun lain, atau pembeli yang sama dengan showroom
 * sesi lain, simpanan itu dibuang supaya data akun atau showroom
 * sebelumnya tidak sempat tampil. Dipanggil saat aplikasi dimuat, dan saat
 * akun berganti tanpa memuat ulang halaman (force: selalu dibuang, lihat
 * ProjectBApp.forgetPreviousAccountData()). Mengembalikan tanda akunnya.
 */
function forgetCachesOfAnotherSession(cache, user, { force = false } = {}) {
  const identity = sessionIdentityOf(user);
  try {
    if (force || window.localStorage.getItem(SESSION_IDENTITY_KEY) !== identity) {
      cache.forgetByPrefix("");
    }
    window.localStorage.setItem(SESSION_IDENTITY_KEY, identity);
  } catch (error) {
    // Storage can be unavailable in private browsing or restricted contexts.
  }
  return identity;
}

export function createProjectBApp(options = {}) {
  return new ProjectBApp(options);
}

export class ProjectBApp {
  constructor({ root = "#app", toastRoot = "#toast-root", modalRoot = "#modal-root" } = {}) {
    this.root = typeof root === "string" ? document.querySelector(root) : root;
    this.toastRoot = toastRoot;
    this.modalRoot = modalRoot;
    this.bus = new EventBus();
    // Akun admin selalu membaca data tetap langsung dari server, supaya
    // perubahan yang baru disimpan langsung terlihat (lihat fixedDataCache).
    fixedDataCache.setBypass(() => ADMIN_ROLES.has(authStore.role()));
    this.cache = new CacheManager({ namespace: "projectB:spa:v1" });
    this.releaseManager = new ReleaseManager();
    this.versionManager = new VersionManager({ client: apiClient, store: appStore, bus: this.bus });
    this.preloadManager = new PreloadManager({
      store: appStore,
      cache: this.cache,
      plans: preloadPlans,
      bus: this.bus,
    });
    this.shell = new ShellHost({ store: appStore });
    // Tanda akun yang datanya sedang dipakai tab ini; null sampai cek login
    // pertama selesai (loadAuthContext()).
    this.sessionIdentity = null;
    const guard = showroomScopedGuard(createRoleGuard({ auth: authStore }));
    this.router = new Router({
      outlet: () => this.shell.contentOutlet(),
      store: appStore,
      preloadManager: this.preloadManager,
      bus: this.bus,
      notFound: (context) => this.renderNotFoundPage(context),
      // Sebelum setiap halaman dibuka dan datanya dimuat: data akun
      // sebelumnya dibuang bila akun yang login sudah berganti.
      guard: (access) => {
        this.forgetPreviousAccountData();
        return guard(access);
      },
      resolveMissing: (path) => this.muatManifestUntukPath(path),
      resolveArea: (path) => this.resolveArea(path),
    });
    this.cleanup = [];
    this.manifestTermuat = new Set();
  }

  /**
   * Memuat manifest yang memiliki path ini, bila belum termuat.
   * Mengembalikan true kalau ada yang baru didaftarkan, sehingga router tahu
   * perlu mencocokkan ulang.
   */
  async muatManifestUntukPath(path) {
    const jalur = String(path || "");
    const entri = MANIFEST_TERTUNDA.find((m) => m.awalan.some(
      (awalan) => jalur === awalan || jalur.startsWith(`${awalan}/`)
    ));

    if (!entri) {
      return false;
    }

    return this.muatManifest(entri);
  }

  /**
   * Menentukan area (shell + role + halaman dashboard) milik sebuah path,
   * dipakai saat path tidak cocok dengan rute mana pun supaya halaman 404
   * tetap tampil di dalam shell area tersebut, bukan jatuh ke shell publik.
   */
  resolveArea(path) {
    const jalur = String(path || "");
    const entri = MANIFEST_TERTUNDA.find((m) => m.label && m.awalan.some(
      (awalan) => jalur === awalan || jalur.startsWith(`${awalan}/`)
    ));

    if (!entri) {
      return null;
    }

    const homePath = entri.awalan.find(
      (awalan) => jalur === awalan || jalur.startsWith(`${awalan}/`)
    ) ?? entri.awalan[0];

    return {
      shell: "app",
      role: entri.role[0] ?? "public",
      label: entri.label,
      homePath,
    };
  }

  renderNotFoundPage(context) {
    const area = context.area ?? this.resolveArea(context.path);

    if (!area) {
      return publicManifest.pages.notFound();
    }

    return NotFoundPage({
      eyebrow: `Area ${area.label}`,
      description: `Alamat yang Anda buka tidak tersedia di area ${area.label}.`,
      backLabel: "Kembali ke dashboard",
      backPath: area.homePath,
    });
  }

  async muatManifest(entri) {
    if (this.manifestTermuat.has(entri.kunci)) {
      return false;
    }

    // Ditandai sebelum await supaya dua navigasi beruntun tidak memuat ganda.
    this.manifestTermuat.add(entri.kunci);

    try {
      const manifest = await entri.muat();
      this.registerFeatures([manifest]);
      return true;
    } catch (error) {
      this.manifestTermuat.delete(entri.kunci);
      console.error(`Gagal memuat manifest ${entri.kunci}.`, error);
      return false;
    }
  }

  /**
   * Memuat manifest milik role yang sedang login, di awal, supaya halaman
   * pertama setelah login tidak menunggu satu putaran tambahan.
   *
   * Manifest tanpa peran (Profil, Notifikasi) hanya dimuat di awal untuk
   * pengguna yang login. Pengunjung yang belum login tidak membutuhkannya;
   * bila ia membuka /profile atau /notifications, router memuatnya lewat
   * resolveMissing (A3 audit kecepatan 2026-12-18: tadinya tiga putaran
   * unduhan berurutan di setiap kunjungan pertama).
   */
  async muatManifestUntukRole(role) {
    const masuk = Boolean(role) && role !== "public";
    const entri = MANIFEST_TERTUNDA.filter(
      (m) => m.role.includes(role) || (masuk && m.role.length === 0)
    );

    await Promise.all(entri.map((m) => this.muatManifest(m)));
  }

  async bootstrap() {
    if (!this.root) {
      throw new Error("SPA root element is missing.");
    }
    // Jawaban yang tiba sebelum halaman pertama dibuka (cek login, data awal)
    // dipakai lagi oleh halaman pertama itu, bukan diminta ulang.
    apiClient.beginBoot();

    this.cleanup.push(bindUniqueControlIds(document.body));
    this.root.replaceChildren(this.shell.render());
    this.cleanup.push(bindToastContainer(this.toastRoot));
    this.cleanup.push(bindModal(this.modalRoot));
    this.cleanup.push(this.bus.on("route:guard-redirect", (payload) => {
      if (payload?.message) {
        showToast(payload.message, { type: "info", key: "route-guard-redirect" });
      }
    }));
    this.cleanup.push(this.bus.on("route:page-load-error", () => {
      showToast("Halaman belum bisa dibuka. Periksa koneksi internet, lalu muat ulang halaman.", {
        type: "error",
        key: "route-page-load-error",
        dedupeMs: 3000,
      });
    }));
    this.cleanup.push(this.bus.on("route:change", (context) => {
      appStore.patchState("app.routeHydrateError", null, "route:hydrate-error-clear");
    }));
    this.cleanup.push(this.bus.on("route:hydrate-error", ({ error, route, context }) => {
      appStore.patchState("app.routeHydrateError", {
        routeName: route?.name ?? null,
        path: context?.path ?? null,
        message: error?.message || "Hydrate route gagal.",
        occurredAt: Date.now(),
      }, "route:hydrate-error");
      showToast(error?.message || "Hydrate route gagal.", {
        type: "error",
        key: "initial-preload-error",
        dedupeMs: 3000,
      });
    }));
    this.cleanup.push(notificationService.bindRealtimeLifecycle(appStore));
    bindDesignStudioPreviewRuntime();
    bindDesignStudioStyleLoader(this.bus);
    // Hanya publik dan auth yang selalu dibutuhkan. Manifest role menyusul
    // sesuai role yang login, atau saat rute miliknya benar-benar dibuka.
    this.registerFeatures([publicManifest, authManifest]);
    if (isBuyerPreviewFrame()) {
      setBuyerPreviewPathFilter((path) => {
        const pathname = String(path).split(/[?#]/)[0] || "/";
        return BUYER_PREVIEW_ROUTE_NAMES.includes(this.router.match(this.router.normalize(pathname))?.route?.name ?? "");
      });
      installBuyerPreviewFrameGuards();
    } else {
      // Link Mitra Carlynk (?sub={kode}): kodenya disimpan di browser untuk
      // Daftar Showroom dan dihitung sebagai klik. Tidak ditunggu.
      void capturePartnerReferral();
    }
    publicContextService.restore();

    // Data awal (snapshot) tidak lagi dimuat di sini untuk semua halaman.
    // Router memuat hanya data yang dipakai halaman yang dibuka, tepat
    // sebelum halaman itu dipasang (lihat Router.ensureRoleSnapshot). Dulu
    // semua halaman menunggu data awal publik (katalog umum, dua daftar
    // banner, daftar kota) dan seluruh data awal peran yang login, termasuk
    // yang tidak dipakai halaman itu (A1 audit kecepatan 2026-12-18).
    this.prefetchInitialRoute();

    // Pengecekan rilis tidak lagi menggerakkan apa pun yang terlihat (tombol
    // "Muat Ulang"-nya sudah dilepas dari shell), jadi tidak ada alasan boot
    // menunggu round-trip-nya -- dilepas begitu saja di latar belakang,
    // sementara konteks auth (yang memang dibutuhkan sebelum router jalan)
    // tetap ditunggu.
    this.checkReleaseVersion();
    await this.loadAuthContext();

    /**
     * Baris-baris di bawah ini SEMPAT dilepas jadi tidak ditunggu, dengan
     * anggapan Router sudah punya jaring pengamannya sendiri
     * (resolveMissing() dan ensureRoleSnapshot()) untuk memuat manifest dan
     * preload yang belum siap. Anggapan itu salah: muatManifest() dan
     * PreloadManager.boot() menandai targetnya sebagai "sedang/sudah
     * diproses" secara SINKRON, sebelum await pertama. Begitu baris ini
     * dilepas tanpa ditunggu, jaring pengaman Router memeriksa penanda itu,
     * melihatnya sudah ada, dan mengira pekerjaannya sudah beres -- padahal
     * importnya baru saja dimulai. Router pun melanjutkan dengan rute yang
     * belum benar-benar termuat, dan #/admin (atau #/seller, #/buyer) pada
     * pemuatan pertama jatuh ke halaman publik alih-alih dashboard atau
     * redirect login-nya. Makanya tetap ditunggu di sini seperti semula.
     */
    await this.muatManifestUntukRole(authStore.role());
    await this.bootstrapDesignStudioV2();

    // Badge lonceng notifikasi bukan syarat route mana pun untuk bisa
    // dirender -- ia dibaca reaktif dari appStore seperti panel async
    // lainnya di app ini (lihat NotificationBell). Menunggunya di sini,
    // sejajar dengan langkah yang memang wajib (auth, manifest role),
    // menahan render pertama tanpa alasan. ensureSnapshot() sudah menangani
    // errornya sendiri (lihat catch di dalamnya), jadi aman dilepas begitu
    // saja -- badge-nya tetap update begitu responsnya datang.
    notificationService.ensureSnapshot({ force: true, store: appStore });

    // Pemilik showroom yang pendaftarannya belum selesai hanya bisa membuka
    // Daftar Showroom (role guard mengalihkannya ke sana), jadi data dasbor
    // yang ditolak server untuknya tidak pernah diminta: router hanya memuat
    // data awal untuk rute peran yang lolos guard.
    this.cleanup.push(this.router.start());
    appStore.patchState("app", { bootstrapped: true, startedAt: Date.now() }, "app:bootstrapped");
    this.bus.emit("app:bootstrapped", appStore.getState().app);
    this.cleanup.push(this.bindReleaseVersionLifecycle());
  }

  /**
   * Yang dibutuhkan halaman pertama mulai dimuat sekarang, bersamaan dengan
   * cek login, bukan sesudahnya. Router nanti menunggu janji yang sama.
   * - Kode halamannya, bila halaman itu file terpisah (core/lazyPage.js).
   * - Data awal publik yang disebut rutenya (detail mobil: daftar 10 mobil
   *   terbaru).
   * - Gaya terbit halaman itu, dan permintaan baca-saja `early` rutenya
   *   (data showroom, mobil; publicInitialFetch.js).
   * - Halaman akun pembeli: data showroom yang terakhir dilihat.
   * Hanya rute yang sudah terdaftar (publik dan login); rute peran menyusul
   * bersama manifestnya.
   */
  prefetchInitialRoute() {
    try {
      const location = this.router.location();
      prefetchPublishedStyles(location.path);
      const match = this.router.match(location.path);
      const route = match?.route ?? null;
      if (!route) {
        if (/^\/(buyer|profile|notifications)(\/|$)/.test(location.path)) {
          earlyBuyerShowroom();
        }
        return;
      }

      if (typeof route.early === "function") {
        route.early({ params: match.params ?? {}, query: location.query });
      }

      routePageLoader(route)?.().catch(() => {
        // Router mencoba lagi dan menangani kegagalannya.
      });

      const keys = !route.role ? route.preload?.snapshot : null;
      if (Array.isArray(keys) && keys.length) {
        this.preloadManager.ensure("public", keys);
      }
    } catch (error) {
      // Hanya percepatan; router tetap memuat semuanya bila langkah ini gagal.
    }
  }

  /**
   * checkReleaseVersion() di bootstrap() hanya jalan sekali, saat tab
   * pertama dibuka. Tab yang dibiarkan terbuka lama tidak pernah tahu ada
   * rilis baru -- satu-satunya jalan pengguna tahu selama ini adalah
   * refresh manual. Di sini dicek ulang secara berkala selagi tab terlihat,
   * dan langsung dicek lagi begitu pengguna kembali ke tab ini, supaya
   * tombol "Muat Ulang" muncul sendiri tanpa perlu diberi tahu untuk hard
   * refresh.
   */
  bindReleaseVersionLifecycle({ intervalMs = 5 * 60 * 1000 } = {}) {
    let timer = null;

    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      if (!timer) {
        timer = window.setInterval(() => this.checkReleaseVersion(), intervalMs);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stop();
        return;
      }
      this.checkReleaseVersion();
      start();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }

  async checkReleaseVersion() {
    try {
      const release = await this.releaseManager.check();
      appStore.patchState("app.release", {
        manifest: release.manifest,
        latestVersion: release.latestVersion,
        appliedVersion: release.appliedVersion,
        updateAvailable: release.updateAvailable,
        checkedAt: Date.now(),
        error: null,
      }, "release:checked");

      if (release.updateAvailable) {
        this.bus.emit("release:update-available", release);
      }

      return release;
    } catch (error) {
      appStore.patchState("app.release", {
        ...appStore.get("app.release", {}),
        checkedAt: Date.now(),
        error: error?.message || "Release manifest gagal dimuat.",
      }, "release:check-error");
      return null;
    }
  }

  registerFeatures(manifests) {
    manifests.forEach((manifest) => {
      appStore.registerModuleState(manifest.stateNamespace, manifest.initialState ?? {});
      manifest.routes.forEach((route) => this.router.add(route));
    });
  }

  /**
   * Akun yang login berganti tanpa memuat ulang halaman: keluar lalu masuk
   * dengan akun lain, Admin "Login sebagai" dan kembali, atau selesai
   * mendaftar. Data awal akun sebelumnya, di tab ini maupun yang tersimpan
   * di perangkat, dibuang supaya halaman berikutnya memuat data akun baru.
   * Pembeli yang membuka showroom lain tidak dihitung berganti akun: sesi
   * aslinya tetap sama (authStore.sessionUser()).
   */
  forgetPreviousAccountData() {
    if (this.sessionIdentity === null) {
      return;
    }
    const user = authStore.sessionUser();
    if (sessionIdentityOf(user) === this.sessionIdentity) {
      return;
    }
    this.sessionIdentity = forgetCachesOfAnotherSession(this.cache, user, { force: true });
    this.preloadManager.forgetAccountData();
  }

  async loadAuthContext() {
    // Tampilan pembeli di Katalog seller: tampil seperti pengunjung yang belum
    // login, walau cookie seller ikut terkirim.
    if (isBuyerPreviewFrame()) {
      authStore.setContext({ user: null, actor: null, impersonation: null });
      appStore.patchState("auth.checked", true, "auth:checked");
      return null;
    }
    try {
      const response = await apiClient.get("/auth/autologin");
      const user = response.data?.user ?? null;
      this.sessionIdentity = forgetCachesOfAnotherSession(this.cache, user);
      authStore.setContext({
        user,
        actor: response.data?.actor ?? null,
        impersonation: response.data?.impersonation ?? null,
      });
      if (response.data?.designStudioV2) {
        appStore.patchState("runtime.designStudioV2", {
          enabled: Boolean(response.data.designStudioV2.enabled),
          designMode: Boolean(response.data.designStudioV2.designMode),
        }, "auth:design-studio-flags");
      }
      return user;
    } catch (error) {
      this.sessionIdentity = forgetCachesOfAnotherSession(this.cache, null);
      authStore.setContext({ user: null, actor: null, impersonation: null });
      return null;
    } finally {
      // Header publik menunggu tanda ini supaya tombol Login tidak sempat
      // tampil sebentar untuk pengguna yang ternyata sudah login.
      appStore.patchState("auth.checked", true, "auth:checked");
    }
  }

  async bootstrapDesignStudioV2() {
    const featureFlagAdapter = {
      isEnabled: () => Boolean(appStore.get("runtime.designStudioV2.enabled", false)),
    };
    const designModeAdapter = {
      isEnabled: () => Boolean(appStore.get("runtime.designStudioV2.designMode", false)),
    };
    const currentUserAdapter = {
      getUser: () => authStore.user(),
      getRole: () => authStore.role(),
    };

    const enabled = featureFlagAdapter.isEnabled();
    const designMode = designModeAdapter.isEnabled();
    const currentUser = currentUserAdapter.getUser() || { role: currentUserAdapter.getRole() };

    if (!enabled || !designMode || currentUser?.role !== "super_admin") {
      return false;
    }

    try {
      const designStudio = await import("../modules/designStudioV2/designStudioBootstrap.js");

      const initialized = Boolean(designStudio.initialize?.({
        enabled,
        designMode,
        currentUser,
        appStore,
        authStore,
        router: this.router,
        bus: this.bus,
        documentRef: document,
      }));

      if (initialized && typeof designStudio.destroy === "function") {
        this.cleanup.push(() => designStudio.destroy());
      }

      return initialized;
    } catch (error) {
      console.error("Design Studio V2 bootstrap failed.", error);
      return false;
    }
  }

  dispose() {
    this.router.dispose();
    this.preloadManager.dispose();
    this.shell.dispose();
    this.cleanup.splice(0).forEach((dispose) => dispose());
    this.bus.clear();
  }
}
