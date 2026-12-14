import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { authStore } from "../../../state/authStore.js";
import { favoritesStore } from "../../../state/favoritesStore.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { publicContextService } from "../../public/services/publicContextService.js";
import { BuyerDesktopTopNav } from "../components/buyerDesktopTopNav.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../components/buyerMobileFooterNav.js";
import {
  MobileHomeCardGrid,
  MobileHomeEmpty,
  MobileHomeHeader,
  MobileHomeSkeletonGrid,
  MobileHomeTitle,
} from "../components/buyerMobileHome.js";
import { loadBuyerHeaderShowroom } from "../services/buyerHomeShowroomService.js";
import { buyerState } from "../state/buyerState.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";

/**
 * Halaman Favorit buyer (desain "UI Buyer Carlynk"): judul "Mobil
 * Favoritmu", jumlah unit tersimpan, lalu kartu 2 kolom. Mobil yang sudah
 * terjual (view_sold) tetap tampil abu-abu dengan label "Terjual".
 */
export function BuyerFavoritesPage() {
  let root = null;
  let currentContext = null;
  let unsubscribe = null;
  let showroom = null;

  const actions = {
    navigate(path) {
      currentContext?.router?.navigate(path);
    },
    openCatalog() {
      const url = getBuyerShowroomCatalogUrl();
      if (url) currentContext?.router?.navigate(url);
    },
    openCar(car) {
      buyerState.setSelectedCar(car.id);
      if (car?.id) currentContext?.router?.navigate(publicContextService.carDetailPath(car.id));
    },
    isFavorite: (car) => favoritesStore.isFavorited(car.id),
    toggleFavorite(car) {
      return favoritesStore.toggle(car?.id).catch((error) => {
        showToast(error?.message || "Favorit gagal disimpan.", {
          type: "error",
          key: "favorite-toggle-error",
          dedupeMs: 3000,
        });
      });
    },
  };

  const rerender = () => render(root, currentContext, actions, showroom);

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      rerender();
      loadBuyerHeaderShowroom().then((result) => {
        if (!root || !result) return;
        showroom = result;
        rerender();
      });
      return root;
    },
    hydrate(context) {
      currentContext = context;
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      let last = favoritesSignature();
      unsubscribe = appStore.subscribe(() => {
        const next = favoritesSignature();
        if (next === last) return;
        last = next;
        rerender();
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, actions, showroom) {
  if (!root) return;

  const state = favoritesStore.state();
  // Hati yang baru dimatikan langsung hilang dari daftar, tanpa menunggu
  // jawaban server.
  const cars = (Array.isArray(state.cars) ? state.cars : [])
    .filter((car) => favoritesStore.isFavorited(car.id));
  const loading = !state.loadedAt;
  const activePath = context?.path ?? appStore.get("app.currentRoute.path", "/buyer/favorites");

  const page = document.createElement("section");
  page.id = "byrfv_page";
  page.className = "byrm byrm--app";
  page.dataset.ds = "buyer.favorites.page";

  const body = document.createElement("section");
  body.className = "byrm-body";
  if (loading && state.error) {
    body.append(PageLoadFailed("Favorit gagal dimuat"));
  } else if (loading) {
    body.append(MobileHomeSkeletonGrid(4));
  } else if (!cars.length) {
    body.append(MobileHomeEmpty("Belum ada mobil favorit. Tekan ikon hati pada mobil di katalog showroom, mobilnya akan tersimpan di sini."));
  } else {
    body.append(MobileHomeCardGrid("byrfv_grid", cars, actions));
  }

  page.append(
    MobileHomeHeader({ user: authStore.user(), showroom, actions }),
    MobileHomeTitle({
      id: "byrfv_title",
      title: "Mobil Favoritmu",
      subtitle: loading ? "" : `${cars.length} Unit Tersimpan`,
    }),
    body,
  );

  root.querySelectorAll("*").forEach((node) => node.dispose?.());
  root.replaceChildren(
    BuyerDesktopTopNav({
      activePath,
      onNavigate: (path) => actions.navigate(path),
      brandLabel: "Favorit",
      brandIcon: "heart",
    }),
    page,
    BuyerMobileFooterNav({
      activePath,
      items: BUYER_MOBILE_FOOTER_ITEMS,
      onNavigate: (path) => actions.navigate(path),
    }),
  );
}

function favoritesSignature() {
  const state = favoritesStore.state();
  return JSON.stringify([state.loadedAt, state.carIds, (state.cars ?? []).map((car) => [car.id, car.listing_status])]);
}
