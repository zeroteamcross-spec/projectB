import { header } from "./header.js";
import { sidebar } from "./sidebar.js";
import { pageFrame } from "./pageFrame.js";
import { RouteHydrateAlert } from "../ui/composites/routeHydrateAlert.js";
import { createBackgroundVideoLayer } from "../ui/composites/backgroundVideo.js";
import { tw } from "../ui/theme/tailwindClasses.js";
import { applyDesignHook } from "../theme/designStudioHooks.js";
import { createIcon } from "../theme/iconRegistry.js";
import { uiStore } from "../state/uiStore.js";
import { renderImpersonationBanner as mountImpersonationBanner } from "./impersonationBanner.js";
import { publicContextService } from "../modules/public/services/publicContextService.js";
import { createSellerHeaderColorSync } from "./sellerHeaderColorSync.js";

export class AppShell {
  constructor({ store } = {}) {
    this.store = store;
    this.root = null;
    this.content = pageFrame();
    // main sekarang flex column (lihat syncBuyerShell/tw.layout.main) supaya
    // sisa ruang vertikal selalu jatuh ke konten, bukan ke banner/alert host
    // yang opsional -- flex-1 di sini yang mewujudkannya.
    this.defaultContentClassName = `${this.content.className} flex-1`;
    this.sidebarNode = null;
    this.mobileSidebarNode = null;
    this.mobileSidebarContentNode = null;
    this.mobileBackdropNode = null;
    this.mobileToggleNode = null;
    this.desktopToggleNode = null;
    this.headerNode = null;
    this.mainNode = null;
    this.backgroundVideoNode = null;
    this.alertHost = document.createElement("div");
    this.alertHost.className = "px-4 pt-4 md:px-6 shrink-0";
    this.defaultAlertHostClassName = this.alertHost.className;
    this.bannerHost = document.createElement("div");
    this.bannerHost.id = "app_impersonation_banner_host";
    this.bannerHost.className = "px-4 pt-4 md:px-6 hidden shrink-0";
    this.unsubscribe = null;
  }

  render() {
    if (!this.root) {
      this.root = document.createElement("div");
      this.root.className = tw.layout.shell;
      applyDesignHook(this.root, "shell.app.root");
      this.backgroundVideoNode = createBackgroundVideoLayer({
        id: "buyer_background_video_layer",
        fallbackClassName: "bg-[var(--pb-page-bg)]",
        overlayClassName: "bg-black/35",
      });
      this.backgroundVideoNode.hidden = true;
      this.sidebarNode = sidebar(this.store);
      this.mobileBackdropNode = this.mobileBackdrop();
      this.mobileSidebarNode = this.mobileDrawer();
      this.mobileToggleNode = this.mobileToggle();
      this.desktopToggleNode = this.desktopToggle();
      // Tombol menu (HP: buka laci; laptop: ciutkan/lebarkan) ada di header
      // (pojok kiri atas), lihat main().
      this.root.append(this.backgroundVideoNode, this.sidebarNode, this.main(), this.mobileBackdropNode, this.mobileSidebarNode);
      this.disposeSellerHeaderColor = createSellerHeaderColorSync(this.store);
      this.unsubscribe = this.store?.subscribe?.(() => {
        this.syncBuyerShell();
        this.syncMobileSidebar();
        this.renderImpersonationBanner();
        this.renderHydrateAlert();
      }) ?? null;
    }

    this.syncBuyerShell();
    this.syncMobileSidebar();
    this.renderImpersonationBanner();
    this.renderHydrateAlert();
    return this.root;
  }

  main() {
    const main = document.createElement("main");
    main.className = `${tw.layout.main} ${tw.layout.contentBackdrop}`;
    this.mainNode = main;
    const leading = document.createElement("div");
    leading.className = "flex shrink-0 items-center";
    leading.append(this.mobileToggleNode, this.desktopToggleNode);
    this.headerNode = header(this.store, { leading });
    main.append(this.headerNode, this.bannerHost, this.alertHost, this.content);
    this.observeHeaderHeight();
    return main;
  }

  /**
   * Bagian atas sidebar dibuat setinggi header supaya garis bawah keduanya
   * segaris. Tingginya bisa berubah (mis. saat admin masuk sebagai user lain),
   * jadi diukur terus, bukan ditulis tetap.
   */
  observeHeaderHeight() {
    if (typeof ResizeObserver === "undefined" || !this.headerNode || !this.root) {
      return;
    }
    this.headerResizeObserver = new ResizeObserver(() => {
      const height = Math.round(this.headerNode.getBoundingClientRect().height);
      if (height > 0) {
        this.root.style.setProperty("--pb-app-header-h", `${height}px`);
      }
    });
    this.headerResizeObserver.observe(this.headerNode);
  }

  contentOutlet() {
    return this.content;
  }

  dispose() {
    this.sidebarNode?.dispose?.();
    this.mobileSidebarContentNode?.dispose?.();
    this.mobileSidebarNode?.dispose?.();
    this.headerNode?.dispose?.();
    this.headerResizeObserver?.disconnect();
    this.backgroundVideoNode?.dispose?.();
    this.disposeSellerHeaderColor?.();
    this.unsubscribe?.();
  }

  renderHydrateAlert() {
    const error = this.store?.get("app.routeHydrateError", null) ?? null;
    const alert = RouteHydrateAlert({
      error,
      onDismiss: () => this.store?.patchState("app.routeHydrateError", null, "route:hydrate-error-dismiss"),
    });
    this.alertHost.replaceChildren(...(alert ? [alert] : []));
  }

  renderImpersonationBanner() {
    mountImpersonationBanner(this.bannerHost, this.store, { redirectTo: "/admin" });
  }

  syncBuyerShell() {
    if (!this.root || !this.sidebarNode) {
      return;
    }

    const route = this.store?.get("app.currentRoute", null) ?? {};
    const path = route?.path ?? "";
    const rawRouteRole = route?.route?.role ?? "";
    const routeRole = Array.isArray(rawRouteRole) ? rawRouteRole[0] : rawRouteRole;
    const appRole = this.store?.get("app.activeRole", "");
    const activeRole = appRole && appRole !== "public"
      ? appRole
      : this.store?.get("auth.user.role", "") || this.store?.get("working.profilePage.profile.data.role", "");
    const role = routeRole && routeRole !== "public" ? routeRole : activeRole;
    if (role === "buyer") {
      publicContextService.syncBuyerShowroomBranding(path);
    }
    const isBuyerShell = role === "buyer" && this.isBuyerExperiencePath(path);
    const isAffiliateAccountShell = role === "affiliate_admin" && this.isAffiliateAccountExperiencePath(path);
    const isAccountShell = isBuyerShell || isAffiliateAccountShell;
    const hasSidebarShell = this.hasSidebarShell(role, path);
    const sidebarCollapsed = hasSidebarShell && Boolean(this.store?.get("ui.sidebarCollapsed", false));
    const isSuperAdminTool = this.isSuperAdminToolPath(path);

    // Lebar kolom sidebar mengikuti keadaan, bukan lebar layar. tw.layout.shell
    // masih memakai breakpoint (80px di md, 272px di xl) dan itu yang dulu
    // membuat tombol ciutkan tidak berpengaruh di layar besar.
    this.root.className = isAccountShell
      ? "relative isolate min-h-screen grid min-w-0 grid-cols-1 bg-[var(--pb-page-bg)]"
      : sidebarCollapsed
        ? "min-h-screen grid min-w-0 grid-cols-1 overflow-x-clip md:grid-cols-[80px_minmax(0,1fr)]"
        : "min-h-screen grid min-w-0 grid-cols-1 overflow-x-clip md:grid-cols-[272px_minmax(0,1fr)]";
    if (this.backgroundVideoNode) {
      this.backgroundVideoNode.hidden = !isAccountShell;
      this.backgroundVideoNode.setEnabled?.(isAccountShell);
    }
    if (this.mainNode) {
      this.mainNode.className = isAccountShell
        ? "relative z-10 flex min-w-0 flex-col bg-transparent"
        : `${tw.layout.main} ${tw.layout.contentBackdrop}`;
    }

    this.sidebarNode.hidden = !hasSidebarShell;
    this.sidebarNode.style.display = hasSidebarShell ? "" : "none";
    this.syncDesktopToggle(hasSidebarShell, sidebarCollapsed);
    this.sidebarNode.setAttribute("aria-hidden", hasSidebarShell ? "false" : "true");
    this.content.className = isAccountShell
      ? "pb-bgv-buyer-content relative mx-auto grid min-w-0 w-full max-w-[1180px] flex-1 gap-[var(--pb-space-xl)] overflow-x-clip px-3 py-4 pb-28 sm:px-5 md:px-6 md:py-6 md:pb-8 xl:px-8"
      : isSuperAdminTool
        ? "relative mx-auto grid min-w-0 w-full max-w-[1240px] flex-1 gap-[var(--pb-space-xl)] overflow-x-clip px-[var(--pb-page-x)] pb-[var(--pb-page-y)] xl:max-w-[1320px] xl:px-8 2xl:max-w-[1400px]"
      : this.defaultContentClassName;
    this.content.style.paddingTop = isAccountShell ? "" : isSuperAdminTool ? "0.75rem" : "";
    if (this.headerNode) {
      this.headerNode.hidden = isAccountShell;
      this.headerNode.style.display = isAccountShell ? "none" : "";
      this.headerNode.setAttribute("aria-hidden", isAccountShell ? "true" : "false");
    }
    this.alertHost.className = isAccountShell
      ? "px-3 pt-3 sm:px-5 md:px-6 shrink-0"
      : isSuperAdminTool && !this.store?.get("app.routeHydrateError", null)
        ? "hidden shrink-0"
        : isSuperAdminTool
          ? "px-4 pt-2 md:px-6 shrink-0"
          : this.defaultAlertHostClassName;

    if (!hasSidebarShell && this.store?.get("ui.sidebarOpen", false)) {
      uiStore.closeSidebar();
    }
    if (!hasSidebarShell && this.store?.get("ui.sidebarCollapsed", false)) {
      uiStore.setSidebarCollapsed(false);
    }
  }

  mobileBackdrop() {
    const backdrop = document.createElement("div");
    backdrop.className = "pointer-events-none fixed inset-0 z-[70] hidden bg-[var(--pb-overlay)] backdrop-blur-sm md:hidden";
    backdrop.setAttribute("aria-hidden", "true");
    // Ketuk area gelap di luar menu untuk menutupnya, seperti menu mobile
    // pada umumnya. Selagi menu tertutup lapisan ini pointer-events-none.
    backdrop.addEventListener("click", () => uiStore.closeSidebar());
    return backdrop;
  }

  mobileDrawer() {
    const drawer = document.createElement("aside");
    drawer.id = "global_mobile_sidebar_drawer";
    drawer.className = "fixed inset-y-0 left-0 z-[80] hidden transform transition-transform duration-200 ease-out md:hidden";
    drawer.setAttribute("aria-label", "Sidebar mobile");
    this.mobileSidebarContentNode = sidebar(this.store, {
      mode: "drawer",
      onClose: () => uiStore.closeSidebar(),
      onNavigate: () => uiStore.closeSidebar(),
    });
    drawer.append(this.mobileSidebarContentNode);
    return drawer;
  }

  /**
   * Tombol menu (☰) di pojok kiri atas header, hanya di bawah md -- mulai md
   * sidebar selalu tampil. Warnanya mengikuti teks header (text-current),
   * jadi tetap terbaca di atas warna header showroom yang gelap.
   */
  mobileToggle() {
    const button = document.createElement("button");
    button.id = "global_mobile_sidebar_toggle_button";
    button.type = "button";
    button.className = "-ml-2 hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl text-current transition hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] md:hidden";
    button.setAttribute("aria-controls", "global_mobile_sidebar_drawer");
    button.setAttribute("aria-label", "Buka sidebar");
    button.title = "Buka sidebar";
    button.addEventListener("click", () => uiStore.toggleSidebar());
    return button;
  }

  /**
   * Tombol ciutkan/lebarkan sidebar di pojok kiri atas header, mulai md
   * (di bawah md tombol ☰ yang membuka laci). Ikonnya empat kotak, khas
   * tombol menu; warnanya mengikuti teks header seperti tombol ☰.
   */
  desktopToggle() {
    const button = document.createElement("button");
    button.id = "global_sidebar_collapse_button";
    button.type = "button";
    button.className = "-ml-2 hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl text-current transition hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)]";
    button.append(menuGridIcon());
    button.addEventListener("click", () => uiStore.toggleSidebarCollapsed());
    return button;
  }

  syncDesktopToggle(hasSidebarShell, collapsed) {
    if (!this.desktopToggleNode) {
      return;
    }
    this.desktopToggleNode.classList.toggle("md:inline-flex", hasSidebarShell);
    const label = collapsed ? "Tampilkan menu" : "Sembunyikan menu";
    this.desktopToggleNode.setAttribute("aria-label", label);
    this.desktopToggleNode.setAttribute("aria-expanded", collapsed ? "false" : "true");
    this.desktopToggleNode.title = label;
  }

  syncMobileSidebar() {
    if (!this.mobileToggleNode || !this.mobileSidebarNode || !this.mobileBackdropNode) {
      return;
    }

    const route = this.store?.get("app.currentRoute", null) ?? {};
    const path = route?.path ?? "";
    const rawRouteRole = route?.route?.role ?? "";
    const routeRole = Array.isArray(rawRouteRole) ? rawRouteRole[0] : rawRouteRole;
    const appRole = this.store?.get("app.activeRole", "");
    const activeRole = appRole && appRole !== "public"
      ? appRole
      : this.store?.get("auth.user.role", "") || this.store?.get("working.profilePage.profile.data.role", "");
    const role = routeRole && routeRole !== "public" ? routeRole : activeRole;
    const hasSidebarShell = this.hasSidebarShell(role, path);
    const open = hasSidebarShell && Boolean(this.store?.get("ui.sidebarOpen", false));
    // Tombolnya di header (z-[79]), di bawah overlay modal (z-[80]), jadi
    // tidak perlu disembunyikan saat modal terbuka -- menyembunyikannya
    // malah menggeser logo.
    const showToggle = hasSidebarShell;

    this.mobileToggleNode.classList.toggle("hidden", !showToggle);
    this.mobileToggleNode.classList.toggle("flex", showToggle);
    this.mobileToggleNode.setAttribute("aria-expanded", open ? "true" : "false");
    this.mobileToggleNode.setAttribute("aria-label", open ? "Tutup sidebar" : "Buka sidebar");
    this.mobileToggleNode.title = open ? "Tutup sidebar" : "Buka sidebar";
    // Selagi menu terbuka, drawer menutupi tombol ini; menu ditutup lewat
    // tombol X di drawer atau dengan mengetuk area gelap di luarnya.
    if (!this.mobileToggleNode.firstChild) {
      this.mobileToggleNode.append(createIcon("bars", { className: "block h-5 w-5 leading-none" }));
    }

    this.mobileBackdropNode.classList.toggle("hidden", !open);
    this.mobileBackdropNode.classList.toggle("pointer-events-none", !open);
    this.mobileSidebarNode.classList.toggle("hidden", !open);
    this.mobileSidebarNode.setAttribute("aria-hidden", open ? "false" : "true");
  }

  hasSidebarShell(role, path) {
    const normalizedRole = role === "affiliate_admin"
      ? "affiliate"
      : role === "super_admin"
        ? "admin"
        : role;
    const isBuyerShell = role === "buyer" && this.isBuyerExperiencePath(path);
    const isAffiliateAccountShell = role === "affiliate_admin" && this.isAffiliateAccountExperiencePath(path);
    return !isBuyerShell && !isAffiliateAccountShell && ["admin", "seller", "affiliate"].includes(normalizedRole);
  }

  isBuyerExperiencePath(path) {
    const value = String(path ?? "");
    return value === "/profile" || value === "/notifications" || value.startsWith("/buyer");
  }

  isAffiliateAccountExperiencePath(path) {
    const value = String(path ?? "");
    return value === "/profile" || value === "/notifications" || value.startsWith("/affiliate");
  }

  isSuperAdminToolPath(path) {
    return path === "/super-admin"
      || path === "/admin/release-versions"
      || path === "/admin/migrations";
  }
}

/** Empat kotak (2 x 2), ikon khas tombol menu. */
function menuGridIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "block h-5 w-5");
  [[2, 2], [11, 2], [2, 11], [11, 11]].forEach(([x, y]) => {
    const rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", String(x));
    rect.setAttribute("y", String(y));
    rect.setAttribute("width", "7");
    rect.setAttribute("height", "7");
    rect.setAttribute("rx", "1.75");
    svg.append(rect);
  });
  return svg;
}
