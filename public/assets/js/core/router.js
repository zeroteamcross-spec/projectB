import { resolveCrossDomainTarget } from "./domainRouteGuard.js";
import { buyerPreviewAllowsPath, showBuyerPreviewNotice } from "./buyerPreviewFrame.js";
import { routePageLoader } from "./lazyPage.js";
import { apiClient } from "./apiClient.js";

const PAGE_RELOAD_KEY = "projectB:page-code-reload";
const PAGE_RELOAD_WINDOW_MS = 60 * 1000;

/**
 * Satu-satunya jalan menulis URL, dipakai router sendiri maupun modul lain
 * yang tidak punya akses ke instance Router (banner, popover, dsb -- lihat
 * publicShell.js, header.js, dkk). pushState tidak memicu apa pun sendirian,
 * jadi popstate disintesis manual di sini supaya router.handleChange() ikut
 * jalan, sama seperti hashchange dulu memicu otomatis.
 *
 * Navigasi ke path yang sama persis (termasuk query) tidak melakukan apa-apa
 * -- meniru perilaku lama saat location.hash diisi nilai yang sudah sama
 * (browser tidak memicu hashchange untuk itu).
 *
 * Kalau `path` ternyata rute milik host lain (mis. tombol "Kembali ke
 * Katalog" di halaman login buyer, dipanggil dari subdomain buyer),
 * location.replace() LANGSUNG ke situ -- tidak lewat pushState/popstate sama
 * sekali. Tanpa ini, popstate yang disintesis di bawah membuat Router SPA
 * (masih hidup di halaman ini) ikut memproses path itu di host yang SALAH
 * sebelum domainRouteGuard (juga mendengarkan popstate yang sama) sempat
 * pindah host -- race itulah yang terlihat sebagai halaman/form yang
 * berkedip atau muncul dua kali.
 */
export function navigateTo(path) {
  const target = normalizePathForNavigation(path);

  // Tampilan pembeli di Katalog seller: selain halaman showroom dan detail
  // mobilnya, tidak ada yang dibuka (Booking, login, akun pembeli).
  if (!buyerPreviewAllowsPath(target)) {
    showBuyerPreviewNotice();
    return;
  }

  const crossDomainUrl = resolveCrossDomainTarget(target);
  if (crossDomainUrl) {
    window.location.replace(crossDomainUrl);
    return;
  }

  const current = window.location.pathname + window.location.search;

  if (target === current) {
    return;
  }

  window.history.pushState(null, "", target);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

function normalizePathForNavigation(path) {
  const raw = String(path ?? "").replace(/^#/, "");
  return raw.startsWith("/") ? raw : `/${raw}`;
}

/**
 * Dulu tiap `<a href="#/x">` otomatis "gratis" jadi navigasi SPA: klik pada
 * fragment tidak pernah memicu muat ulang, jadi tidak satu pun tempat yang
 * merender anchor (sidebar, publicShell, notifikasi, dll.) perlu event
 * handler sendiri. Begitu href berisi path asli, browser akan memuat ulang
 * halaman sungguhan pada setiap klik kecuali dicegat di sini -- jadi
 * interceptor ini menggantikan "keuntungan gratis" yang hilang itu, dipasang
 * sekali secara global saat app boot (lihat app.js).
 *
 * href berformat lama `#/x` (mis. dari data Master Sidebar yang disimpan
 * admin sebelum migrasi ini) sengaja tetap diterima di sini selamanya --
 * dibaca toleran, bukan dipaksa migrasi -- supaya menu custom yang sudah
 * disimpan tidak mendadak diam.
 */
export function bindInternalLinkInterceptor(root = document) {
  const handleClick = (event) => {
    if (event.defaultPrevented || event.button !== 0) {
      return;
    }

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const anchor = event.target.closest?.("a[href]");
    if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) {
      return;
    }

    const rawHref = anchor.getAttribute("href") || "";

    if (rawHref.startsWith("#/")) {
      event.preventDefault();
      navigateTo(rawHref);
      return;
    }

    if (rawHref === "" || rawHref === "#") {
      event.preventDefault();
      return;
    }

    let url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) {
      return;
    }

    const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
    if (samePage && url.hash) {
      return;
    }

    event.preventDefault();
    navigateTo(url.pathname + url.search);
  };

  root.addEventListener("click", handleClick);
  return () => root.removeEventListener("click", handleClick);
}

/**
 * Peran yang data awalnya (snapshot) dimuat untuk sebuah rute. Rute yang
 * dibagi beberapa peran menyebut role sebagai array (mis. ["seller",
 * "seller_staff"]). Array itu dulu diteruskan apa adanya ke
 * PreloadManager.boot(), yang tidak mengenalinya lalu memakai rencana
 * pembeli -- akibatnya setelah login lewat formulir, Master Sidebar showroom
 * tidak pernah dimuat dan menu baru berganti ke versi yang benar setelah
 * halaman dimuat ulang. Peran yang dipakai: peran user yang login bila ada
 * di array, selain itu peran pertama.
 */
export function snapshotRoleForRoute(declared, store = null) {
  if (!Array.isArray(declared)) {
    return declared ?? "public";
  }

  const current = store?.get?.("auth.role", "") || store?.get?.("auth.user.role", "");
  return declared.includes(current) ? current : (declared[0] ?? "public");
}

export class Router {
  constructor({ outlet, store, preloadManager, bus, notFound = null, guard = null, resolveMissing = null, resolveArea = null } = {}) {
    this.routes = [];
    // Dipanggil bila sebuah path tidak cocok dengan rute mana pun. Dipakai
    // untuk memuat manifest role secara malas, supaya tamu tidak ikut
    // mengunduh graf modul admin, seller, dan marketing.
    this.resolveMissing = resolveMissing;
    // Dipanggil saat path tidak cocok dengan rute mana pun, untuk mengetahui
    // area (shell + role) yang seharusnya dipakai, supaya halaman 404 tetap
    // tampil di dalam shell area tersebut (mis. sidebar admin), bukan jatuh
    // diam-diam ke shell publik.
    this.resolveArea = resolveArea;
    this.outletResolver = outlet;
    this.store = store;
    this.preloadManager = preloadManager;
    this.bus = bus;
    this.notFound = notFound;
    this.guard = guard;
    this.activePage = null;
    // Jalur yang sedang tampil, dipakai untuk membedakan "pindah halaman" dari
    // "query berubah di halaman yang sama" (mis. tab role di /auth). Hanya yang
    // pertama yang memulangkan gulir ke atas.
    this.jalurTampil = null;
    this.gulirDitahan = false;
    this.handleChange = this.handleChange.bind(this);
  }

  // route.pattern (RegExp siap pakai, dengan named group lewat (?<nama>...))
  // dipakai apa adanya kalau disediakan -- jalan keluar untuk rute yang
  // butuh pengecualian tidak bisa diekspresikan lewat sintaks ":nama" biasa,
  // mis. slug showroom di root yang harus menolak kata cadangan seperti
  // "admin" (lihat public.showroom.catalog-root di modules/public/routes.js).
  add(route) {
    this.routes.push({
      ...route,
      pattern: route.pattern ?? this.compile(route.path),
    });

    return this;
  }

  start() {
    // Peramban memulihkan posisi gulir sendiri saat hash berubah atau saat
    // tombol back ditekan, dan itu bertabrakan dengan halaman yang baru saja
    // kita pasang. Kita yang pegang kendali gulirnya.
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    window.addEventListener("popstate", this.handleChange);
    this.handleChange();

    return () => this.dispose();
  }

  navigate(path) {
    navigateTo(path);
  }

  async handleChange() {
    // Nomor navigasi ini. Bila pengguna sudah pindah lagi selagi kode atau
    // data halaman ini diunduh, halaman ini tidak dipasang (lihat di bawah).
    this.navigationSeq = (this.navigationSeq ?? 0) + 1;
    const navigation = this.navigationSeq;
    // Permintaan data yang sama persis selama halaman ini dibuka memakai satu
    // jawaban (A2 audit kecepatan 2026-12-18, lihat apiClient).
    apiClient.beginNavigation();
    const location = this.location();
    let match = this.match(location.path);

    // Rute bisa belum terdaftar karena manifest pemiliknya sengaja ditunda.
    // Muat dulu, baru cocokkan ulang. Ini harus terjadi sebelum guard, karena
    // guard memutuskan berdasarkan ada tidaknya rute.
    if (!match && typeof this.resolveMissing === "function") {
      try {
        const dimuat = await this.resolveMissing(location.path);
        if (dimuat) {
          match = this.match(location.path);
        }
      } catch (error) {
        console.error("Gagal memuat modul rute secara malas.", error);
      }
    }

    const requestedRoute = match?.route ?? null;
    const requestedParams = match?.params ?? {};
    const access = this.guard?.({
      route: requestedRoute,
      params: requestedParams,
      location,
      router: this,
      store: this.store,
      bus: this.bus,
    }) ?? { type: "allow", route: requestedRoute };
    const route = access.route ?? requestedRoute;
    const params = access.params ?? requestedParams;

    if (access.type === "redirect") {
      await this.leaveActivePage();
      this.bus?.emit("route:guard-redirect", {
        ...access.meta,
        toPath: access.path,
      });
      this.navigate(access.path);
      return;
    }

    const area = !route ? (this.resolveArea?.(location.path) ?? null) : null;

    const context = {
      name: route?.name ?? null,
      path: location.path,
      params,
      query: location.query,
      route,
      requestedRoute,
      area,
      access,
      store: this.store,
      router: this,
      bus: this.bus,
    };

    // Kode halaman yang diunduh terpisah (lazyPage) dimuat bersamaan dengan
    // data awalnya, sebelum halaman lama dilepas.
    const [, pageReady] = await Promise.all([
      this.ensureRoleSnapshot(route, area),
      this.loadRoutePage(route, location),
    ]);
    if (navigation !== this.navigationSeq || !pageReady) {
      return;
    }
    await this.leaveActivePage();
    this.store.patchState("app.currentRoute", {
      name: context.name,
      path: context.path,
      params: context.params,
      query: context.query,
      route: route ? {
        name: route.name,
        path: route.path,
        shell: route.shell ?? "public",
        role: route.role ?? "public",
        workingStateKey: route.workingStateKey ?? null,
      } : area ? {
        name: null,
        path: location.path,
        shell: area.shell ?? "app",
        role: area.role ?? "public",
        workingStateKey: null,
      } : null,
    }, "route:change");
    this.bus?.emit("route:change", context);

    const pindahHalaman = this.jalurTampil !== location.path;
    this.jalurTampil = location.path;
    // Dibersihkan sebelum halaman dipasang, supaya penahanan dari navigasi
    // sebelumnya tidak terbawa ke navigasi ini.
    this.gulirDitahan = false;

    if (!route) {
      await this.mountPage(this.notFound(context), context);
      this.pulangkanGulir(pindahHalaman);
      this.bus?.emit("route:mounted", context);
      return;
    }

    if (route.workingStateKey) {
      this.store.destroyWorkingState(route.workingStateKey);
    }

    await this.mountPage(route.page(context), context);
    this.pulangkanGulir(pindahHalaman);
    this.bus?.emit("route:mounted", context);
    this.prefetchNextPages(route);

    this.preloadManager?.hydrateRoute(route, context)
      .then(() => {
        if (this.activePage?.__routeName === route.name) {
          return this.call(this.activePage, "hydrate", context);
        }

        return null;
      })
      .catch((error) => this.bus?.emit("route:hydrate-error", { error, route, context }));
  }

  /**
   * Halaman baru selalu dibaca dari atas. Ini yang dilakukan peramban pada
   * situs biasa, dan pengguna tetap mengharapkannya walau ini SPA: berpindah
   * dari daftar transaksi yang tergulir jauh ke halaman detail tidak boleh
   * mendarat di tengah-tengah isinya.
   *
   * Modal dan popup tidak lewat sini -- keduanya dibuka tanpa mengubah rute --
   * jadi posisi gulir di belakangnya aman.
   *
   * Halaman berisi daftar panjang boleh mengecualikan diri lewat
   * tahanGulirSekali(); lihat catatannya di sana.
   */
  pulangkanGulir(pindahHalaman) {
    const ditahan = this.gulirDitahan;
    this.gulirDitahan = false;

    if (!pindahHalaman || ditahan) {
      return;
    }

    // "instant", bukan "auto". "auto" berarti ikut CSS, dan landing memasang
    // scroll-behavior:smooth di <html>; pemulangan gulir jadi dianimasikan,
    // lalu terpotong di tengah jalan saat halaman lama dilepas dan berhenti
    // beberapa piksel dari atas.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  /**
   * Membatalkan pemulangan gulir untuk satu navigasi ini saja.
   *
   * Dipakai daftar panjang yang ingin mengembalikan pembaca ke baris yang tadi
   * dibuka: katalog menyimpan posisinya sebelum membuka detail mobil, lalu
   * memulihkannya saat pembaca menekan kembali. Tanpa ini pembaca terlempar ke
   * baris pertama dan harus menggulir dari awal setiap kali melihat satu unit.
   *
   * Dipanggil dari mount() halaman, yang berjalan sebelum pulangkanGulir(),
   * dan hanya berlaku sekali -- navigasi berikutnya kembali ke aturan umum.
   */
  tahanGulirSekali() {
    this.gulirDitahan = true;
  }

  async leaveActivePage() {
    if (!this.activePage) {
      return;
    }

    await this.call(this.activePage, "unmount");
    await this.call(this.activePage, "dispose");

    if (this.activePage.__workingStateKey) {
      this.store.destroyWorkingState(this.activePage.__workingStateKey);
    }

    this.activePage = null;
  }

  async mountPage(page, context) {
    const outlet = this.outlet();
    const pageModule = normalizePage(page);
    pageModule.__workingStateKey = context.route?.workingStateKey ?? null;
    pageModule.__routeName = context.route?.name ?? null;
    this.activePage = pageModule;

    await this.call(pageModule, "bootstrap", context);
    const node = await pageModule.mount(context);
    outlet.replaceChildren(node);
    await this.call(pageModule, "bindEvents", context);
  }

  /**
   * Mengunduh kode halaman rute ini bila halamannya file terpisah
   * (core/lazyPage.js). Mengembalikan false bila halaman tidak bisa dipasang.
   *
   * Penyebab gagal yang paling mungkin: tab dibuka sebelum pembaruan
   * dipasang, sehingga file kode lama sudah tidak ada di server. Halaman
   * tujuan lalu dibuka ulang secara penuh, yang memuat versi terbaru. Supaya
   * tidak berulang tanpa henti (mis. internet putus), pembukaan ulang untuk
   * jalur yang sama hanya dilakukan sekali per menit; sesudah itu pengguna
   * diberi tahu dan tetap di halaman sekarang.
   */
  async loadRoutePage(route, location) {
    const load = routePageLoader(route);
    if (!load) {
      return true;
    }

    try {
      await load();
      return true;
    } catch (error) {
      console.error(`Gagal memuat kode halaman ${route?.name ?? ""}.`, error);
    }

    const target = `${location?.path ?? "/"}${window.location.search ?? ""}`;
    if (reloadPageOnce(target)) {
      return false;
    }

    this.bus?.emit("route:page-load-error", { route, path: location?.path ?? null });
    return false;
  }

  /**
   * Kode halaman yang kemungkinan dibuka berikutnya (route.prefetch, berisi
   * halaman lazyPage) diunduh saat browser senggang, setelah halaman ini
   * tampil. Gagal di sini tidak apa-apa: router mencoba lagi saat halamannya
   * benar-benar dibuka.
   */
  prefetchNextPages(route) {
    let pages = route?.prefetch;
    try {
      pages = typeof pages === "function" ? pages() : pages;
    } catch (error) {
      return;
    }
    if (!Array.isArray(pages) || !pages.length) {
      return;
    }

    const run = () => pages.forEach((page) => {
      routePageLoader({ page })?.().catch(() => {});
    });
    // Paling lambat 1,2 detik setelah halaman tampil: pengunjung yang cepat
    // mengetuk "Daftar" atau "Masuk" tidak sempat menunggu unduhan baru.
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 1200 });
    } else {
      window.setTimeout(run, 600);
    }
  }

  /**
   * Data awal (snapshot) yang harus siap sebelum halaman dipasang.
   *
   * Sejak A1 audit kecepatan (2026-12-18) aplikasi tidak lagi menunggu
   * seluruh data awal semua peran sebelum halaman pertama tampil:
   * - Rute yang menyebut `preload.snapshot` hanya menunggu data itu.
   * - Rute peran yang belum menyebutnya tetap menunggu seluruh data awal
   *   perannya, seperti sebelumnya.
   * - Halaman publik memuat datanya sendiri, jadi tidak menunggu apa pun,
   *   kecuali halaman "tidak ditemukan" di luar area peran: halaman itu
   *   menampilkan katalog umum dari data awal publik.
   */
  async ensureRoleSnapshot(route, area = null) {
    if (!this.preloadManager) {
      return null;
    }

    if (!route) {
      if (area?.role && area.role !== "public") {
        this.preloadManager.ensureBackground(area.role);
        return null;
      }

      return area ? null : this.preloadManager.boot("public");
    }

    const role = snapshotRoleForRoute(route.role, this.store);
    if (role === "public") {
      // Detail mobil memakai daftar 10 mobil terbaru untuk ringkasan awal.
      // Pemuatannya sudah dimulai bersamaan dengan cek login, jadi biasanya
      // sudah selesai di sini.
      if (Array.isArray(route.preload?.snapshot) && route.preload.snapshot.length) {
        return this.preloadManager.ensure("public", route.preload.snapshot);
      }

      // Halaman tanpa peran di dalam bingkai aplikasi (Profil, Notifikasi)
      // tetap menampilkan menu samping peran yang login.
      if (route.shell === "app") {
        const signedInRole = this.store?.get?.("auth.role", "") || this.store?.get?.("auth.user.role", "");
        if (signedInRole && signedInRole !== "public") {
          this.preloadManager.ensureBackground(signedInRole);
        }
      }
      return null;
    }

    const keys = route.preload?.snapshot;
    return Array.isArray(keys)
      ? this.preloadManager.ensureForRoute(role, keys)
      : this.preloadManager.boot(role);
  }

  async call(page, method, context = {}) {
    if (typeof page?.[method] === "function") {
      await page[method](context);
    }
  }

  outlet() {
    return typeof this.outletResolver === "function" ? this.outletResolver() : this.outletResolver;
  }

  location() {
    const path = window.location.pathname || "/";
    const queryString = window.location.search.replace(/^\?/, "");
    return {
      path: this.normalize(path),
      query: Object.fromEntries(new URLSearchParams(queryString)),
    };
  }

  match(path) {
    for (const route of this.routes) {
      const matches = path.match(route.pattern);

      if (matches) {
        return { route, params: matches.groups ?? {} };
      }
    }

    return null;
  }

  compile(path) {
    const normalized = this.normalize(path);
    const names = [];
    const pattern = normalized
      .replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
        names.push(name);
        return `__PARAM_${names.length - 1}__`;
      })
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/__PARAM_(\d+)__/g, (_, index) => `(?<${names[Number(index)]}>[^/]+)`);

    return new RegExp(`^${pattern}$`);
  }

  normalize(path) {
    const normalized = `/${String(path || "/").replace(/^#?\/?/, "")}`;
    return normalized === "/" ? "/" : normalized.replace(/\/$/, "");
  }

  dispose() {
    window.removeEventListener("popstate", this.handleChange);
    this.leaveActivePage();
  }
}

function reloadPageOnce(target) {
  try {
    const last = JSON.parse(window.sessionStorage.getItem(PAGE_RELOAD_KEY) || "null");
    if (last?.target === target && Date.now() - Number(last.at ?? 0) < PAGE_RELOAD_WINDOW_MS) {
      return false;
    }
    window.sessionStorage.setItem(PAGE_RELOAD_KEY, JSON.stringify({ target, at: Date.now() }));
  } catch (error) {
    // Tanpa sessionStorage pembukaan ulang tidak bisa dijaga dari pengulangan.
    return false;
  }

  window.location.assign(target);
  return true;
}

function normalizePage(page) {
  if (page instanceof Node) {
    return {
      mount: () => page,
      hydrate: () => {},
      bindEvents: () => {},
      unmount: () => {},
      dispose: () => {},
    };
  }

  return page;
}
