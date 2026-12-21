import { currentLandingPageName, loadLandingPage, resolveLandingPageOption } from "../landingPageRegistry.js";

/** Kode landing yang sedang dipilih admin; dipanggil rute "/" sebelum dipasang. */
export function loadSelectedLandingPage() {
  return loadLandingPage(currentLandingPageName());
}

export function LandingPageSwitcher() {
  let activePage = null;
  let activeName = "";

  const ensurePage = () => {
    const nextName = currentLandingPageName();
    if (activePage && activeName === nextName) {
      return activePage;
    }

    const option = resolveLandingPageOption(nextName);
    // Pilihan landing berubah tapi kodenya belum diunduh: landing yang
    // sedang tampil dipertahankan sampai halaman dibuka lagi.
    if (activePage && typeof option.page?.isLoaded === "function" && !option.page.isLoaded()) {
      option.page.load().catch(() => {});
      return activePage;
    }

    activePage?.dispose?.();
    activeName = option.name;
    activePage = option.page();
    return activePage;
  };

  return {
    async bootstrap(context) {
      // Biasanya sudah diunduh oleh router; di sini hanya jaga-jaga.
      await loadSelectedLandingPage();
      await ensurePage()?.bootstrap?.(contextForSelectedPage(context));
    },
    mount(context) {
      return ensurePage()?.mount?.(contextForSelectedPage(context));
    },
    hydrate(context) {
      return ensurePage()?.hydrate?.(contextForSelectedPage(context));
    },
    bindEvents(context) {
      return ensurePage()?.bindEvents?.(contextForSelectedPage(context));
    },
    unmount(context) {
      return activePage?.unmount?.(contextForSelectedPage(context));
    },
    dispose(context) {
      const selectedContext = contextForSelectedPage(context);
      activePage?.dispose?.(selectedContext);
      activePage = null;
      activeName = "";
    },
  };
}

function contextForSelectedPage(context = {}) {
  const option = resolveLandingPageOption(currentLandingPageName());
  return {
    ...context,
    name: option.name,
    path: option.path,
    route: {
      ...(context.route ?? {}),
      name: option.name,
      path: option.path,
      shell: "public",
      role: "public",
      workingStateKey: option.name === "public.catalog-alias" ? "publicCatalog" : null,
    },
  };
}
