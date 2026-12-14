import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { authStore } from "../../../state/authStore.js";
import { SectionHeader } from "../../../ui/composites/sectionHeader.js";
import { CarGridSection } from "../../../ui/sections/carGridSection.js";
import { NotificationBell } from "../../notifications/components/notificationBell.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../components/buyerMobileFooterNav.js";
import { BuyerDesktopTopNav } from "../components/buyerDesktopTopNav.js";
import { openBuyerCarDetail } from "../services/buyerHomeShowroomService.js";
import { buyerState } from "../state/buyerState.js";
import { BuyerMobileThemedBar } from "../components/buyerMobileThemedBar.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";

export function BuyerCarsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  let lastRelevantState = null;

  const actions = {
    navigate(path) {
      currentContext?.router?.navigate(path);
    },
    openCar(car) {
      buyerState.setSelectedCar(car.id);
      return openBuyerCarDetail(currentContext?.router, car);
    },
  };

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      render(root, currentContext, actions);
      return root;
    },
    hydrate(context) {
      currentContext = context;
      render(root, currentContext, actions);
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe((state) => {
        const nextRelevantState = buyerCarsStateSignature(state);
        if (lastRelevantState === null) {
          lastRelevantState = nextRelevantState;
          return;
        }
        if (nextRelevantState === lastRelevantState) return;
        lastRelevantState = nextRelevantState;
        render(root, currentContext, actions);
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, actions) {
  const snapshotCatalog = buyerState.snapshot("catalog", { cars: [] });
  const workingCatalog = buyerState.working("buyerCars", "catalog", snapshotCatalog);
  const cars = marketableCars(workingCatalog?.cars ?? snapshotCatalog?.cars ?? []);
  const activePath = context?.path ?? "/buyer/cars";
  const userSignature = JSON.stringify({
    authUser: authStore.user(),
    profile: appStore.get("working.profilePage.profile.data", null),
    accountProfile: appStore.get("working.buyerAccount.profile.data", null),
  });
  const navigationSignature = JSON.stringify({ activePath, userSignature });
  const existingNavigation = root.querySelector("#byrtx_desktop_top_nav");
  const navigation = existingNavigation?.dataset.renderSignature === navigationSignature
    ? existingNavigation
    : BuyerDesktopTopNav({
        activePath,
        onNavigate: (path) => actions.navigate(path),
        brandLabel: "Katalog Mobil",
        brandIcon: "car",
      });
  navigation.dataset.renderSignature = navigationSignature;
  const existingMobileHeader = root.querySelector("#byr_cars_mobile_header");
  const mobileHeader = existingMobileHeader?.dataset.renderSignature === navigationSignature
    ? existingMobileHeader
    : BuyerMobileThemedBar({
        id: "byr_cars_mobile_header",
        actions: { navigate: actions.navigate, openCatalog: () => actions.navigate(getBuyerShowroomCatalogUrl() || "/public") },
      });
  mobileHeader.dataset.renderSignature = navigationSignature;
  const page = document.createElement("section");
  page.id = "byr_cars_page";
  page.className = "mx-auto grid min-w-0 w-full max-w-[430px] gap-5 pb-28 text-[var(--pb-text)] md:max-w-[1180px] md:gap-6 md:pb-8";

  page.append(
    navigation,
    mobileHeader,
    SectionHeader({
      title: "Katalog Mobil",
      description: cars.length ? "Mobil yang tersedia di showroom." : "Daftar mobil sedang dimuat.",
    }),
    CarGridSection({ cars, onOpenDetail: actions.openCar }),
    BuyerMobileFooterNav({
      activePath,
      items: BUYER_MOBILE_FOOTER_ITEMS,
      onNavigate: (path) => actions.navigate(path),
    }),
  );

  disposeChildren(root);
  root.replaceChildren(page);
}

function buyerCarsStateSignature(state = {}) {
  return JSON.stringify({
    catalog: state.working?.buyerCars?.catalog?.data
      ?? state.snapshot?.buyer?.catalog?.data,
    authUser: state.auth?.user,
    profile: state.working?.profilePage?.profile?.data,
    accountProfile: state.working?.buyerAccount?.profile?.data,
  });
}

function disposeChildren(root) {
  root?.querySelectorAll?.("*").forEach((node) => node.dispose?.());
}

function marketableCars(cars = []) {
  // view_sold sengaja ikut ditampilkan (dengan badge "Terjual") -- beda dari
  // status sold biasa yang memang disembunyikan seperti draft/archived.
  return (Array.isArray(cars) ? cars : []).filter((car) => ["published", "view_sold"].includes(String(car?.listing_status ?? "").toLowerCase()));
}

function normalizeImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) {
    return value;
  }
  return `/${value}`;
}

function userInitials(user = {}) {
  return (user.name ?? user.full_name ?? user.username ?? user.email?.split("@")[0] ?? "Buyer")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "B";
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
