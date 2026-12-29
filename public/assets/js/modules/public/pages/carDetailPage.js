import { authStore } from "../../../state/authStore.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { createBackgroundVideoLayer } from "../../../ui/composites/backgroundVideo.js";
import { PublicAffiliateContextBanner } from "../components/publicAffiliateContextBanner.js";
import { PublicCarGallery } from "../components/publicCarGallery.js";
import { PublicCarTitleBlock } from "../components/publicCarTitleBlock.js";
import { PublicInspectionSummary } from "../components/publicInspectionSummary.js";
import { PublicPriceBlock } from "../components/publicPriceBlock.js";
import { PublicSellerSummary } from "../components/publicSellerSummary.js";
import { PublicSpecSummary } from "../components/publicSpecSummary.js";
import { PublicStickyCta } from "../components/publicStickyCta.js";
import { PublicMobileCarDetail, PublicMobileCarDetailSkeleton } from "../components/publicMobileCarDetail.js";
import { closePhotoViewer } from "../components/publicPhotoViewer.js";
import { consumeVisitReturnParam, openDealerVisit } from "../components/publicDealerVisitDialog.js";
import { applyShowroomActionColor, syncShowroomActionColor } from "../services/publicShowroomColorService.js";
import { isPreviewFrame, loadPreviewShowroomColor, markPreviewFrame, previewFrameSrc, previewOnlyNotice } from "../services/carPreviewFrame.js";
import { PhonePreviewFrame } from "../../../ui/composites/phonePreviewFrame.js";
import { publicAffiliateTrackingService } from "../services/publicAffiliateTrackingService.js";
import { publicContactService } from "../services/publicContactService.js";
import { publicContextService } from "../services/publicContextService.js";
import { publicCatalogState } from "../state/publicCatalogState.js";
import { MaintenancePage } from "./maintenancePage.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { getListingLockStatus, getListingStatusMeta } from "../../../utils/transactionStatus.js";
import { BuyerMobileThemedBar } from "../../buyer/components/buyerMobileThemedBar.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { matchesMobileLayout, watchLayout } from "../../../layout/mobileFrame.js";

const MOBILE_QUERY = "(max-width: 767px)";

/** Tata letak HP: layar sempit, atau kolom HP halaman showroom (layout/mobileFrame.js). */
function isMobileViewport() {
  return matchesMobileLayout(MOBILE_QUERY);
}

const PUBLIC_DETAIL_FALLBACK ="bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--pb-brand-accent)_18%,transparent),transparent_24%),linear-gradient(180deg,var(--pb-public-canvas-start)_0%,var(--pb-public-canvas-mid)_48%,var(--pb-public-canvas-end)_100%)]";

/**
 * mobileBuyerLayout (pratinjau seller): tampil persis seperti halaman mobil
 * di HP pembeli. Di HP langsung tampilan HP pembeli; di layar lebar halaman
 * yang sama dimuat di bingkai HP selebar layar HP.
 *
 * previewColor(car): Promise warna header showroom pemilik mobil (bawaan:
 * dari daftar showroom akun seller).
 */
export function PublicCarDetailPage({
  preview = false,
  previewStateKey = "sellerCarPreview",
  previewBasePath = "/seller/cars",
  mobileBuyerLayout = false,
  previewColor = null,
} = {}) {
  let root = null;
  let unsubscribe = null;
  let backgroundVideoLayer = null;
  const getBackgroundVideoLayer = () => {
    backgroundVideoLayer ??= createBackgroundVideoLayer({
      id: "public_car_detail_background_video_layer",
      fallbackClassName: PUBLIC_DETAIL_FALLBACK,
      overlayClassName: "bg-black/30",
    });
    return backgroundVideoLayer;
  };

  return createPageLifecycle({
    async bootstrap(context) {
      if (preview) {
        return;
      }
      publicContextService.syncRouteContext(context);
      const affiliateSlug = publicContextService.routeAffiliateSlug(context);
      const showroomSlug = publicContextService.routeShowroomSlug(context);

      if (affiliateSlug) {
        await publicContextService.activateAffiliateBySlug(affiliateSlug).catch(() => null);
        if (await publicContextService.redirectInactiveMarketingLink(context)) {
          return;
        }
      }

      if (showroomSlug) {
        await publicContextService.activateShowroomBySlug(showroomSlug).catch(() => null);
      }
    },
    mount(context) {
      if (preview && mobileBuyerLayout && isPreviewFrame(context)) {
        markPreviewFrame();
      }
      root = document.createElement("div");
      root.className = "min-h-screen pb-24 sm:pb-0";
      render(root, context, getBackgroundVideoLayer, { preview, previewStateKey, previewBasePath, mobileBuyerLayout, previewColor });
      if (!preview) {
        publicAffiliateTrackingService.trackCurrentPage();
      }
      return root;
    },
    hydrate(context) {
      render(root, context, getBackgroundVideoLayer, { preview, previewStateKey, previewBasePath, mobileBuyerLayout, previewColor });
    },
    bindEvents(context) {
      const rerender = () => render(root, context, getBackgroundVideoLayer, { preview, previewStateKey, previewBasePath, mobileBuyerLayout, previewColor });
      unsubscribe = appStore.subscribe(rerender);
      // Pindah antara tata letak HP dan desktop saat lebar layar berubah.
      const stopLayoutWatch = watchLayout(MOBILE_QUERY, rerender);
      return () => {
        unsubscribe?.();
        stopLayoutWatch();
      };
    },
    unmount() {},
    dispose() {
      publicContextService.setPageTitle("");
      closePhotoViewer();
      releasePhoneFrame(root);
      backgroundVideoLayer?.dispose?.();
      backgroundVideoLayer = null;
      unsubscribe = null;
    },
  });
}

function render(root, context, getBackgroundVideoLayer, previewOptions) {
  if (!root) {
    return;
  }

  const { preview, previewStateKey, previewBasePath, mobileBuyerLayout, previewColor } = previewOptions;
  const routeCarId = String(context.params?.id ?? "");
  const detailStatePath = preview ? `working.${previewStateKey}.detail` : "working.publicCarDetail.detail";
  const detailNode = appStore.get(detailStatePath, null);
  const previewResult = preview ? detailNode?.data ?? null : null;
  const rawDetail = preview
    ? (previewResult?.status === "ready" ? previewResult.detail : null)
    : detailNode?.data ?? null;
  const detail = String(rawDetail?.car?.id ?? "") === routeCarId ? rawDetail : null;
  const hasHydrated = Boolean(detailNode?.hydratedAt);
  const affiliate = preview ? null : publicContextService.activeAffiliate();
  const showroom = preview ? null : publicContextService.activeShowroom();
  const activeContext = affiliate || showroom;

  if (!preview && (publicContextService.routeAffiliateSlug(context) || publicContextService.routeShowroomSlug(context))) {
    const maintenance = publicContextService.inactiveShowroomContext();
    if (maintenance.isInactive) {
      root.replaceChildren(MaintenancePage({ showroomName: maintenance.showroomName }));
      return;
    }
  }

  const summary = preview ? null : publicCatalogState.selectedCarSummary(context.params.id, {
    affiliateSlug: publicContextService.routeAffiliateSlug(context),
    showroomSlug: publicContextService.routeShowroomSlug(context),
    filters: publicCatalogState.filters(),
    page: publicCatalogState.page(),
  });
  const car = detail?.car ?? summary;
  if (!preview) {
    // Tab: "Nama mobil | Showroom", sama dengan judul dari server.
    publicContextService.setPageTitle(car ? carTitle(car) : "");
  }
  const images = detail?.images ?? car?.images ?? [];
  const inspection = detail?.inspection ?? null;
  const inspectionFiles = Array.isArray(detail?.inspectionFiles) ? detail.inspectionFiles : [];
  const backgroundVideoLayer = preview || isPublicCarDetailRoute(context) ? getBackgroundVideoLayer?.() : null;

  if (preview && previewResult?.status === "error") {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, previewLoadFailure(context, previewResult, previewBasePath)));
    return;
  }

  if (preview && previewResult?.status === "not_found") {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, notFound(context, true, previewBasePath)));
    return;
  }

  if (!car && !hasHydrated) {
    // Tampilan HP (pembeli, pratinjau admin, pratinjau seller di HP/bingkai):
    // kerangka berbentuk halaman HP, bukan kerangka tata letak desktop.
    if (isMobileViewport()) {
      releasePhoneFrame(root);
      root.replaceChildren(PublicMobileCarDetailSkeleton({
        onBack: preview
          ? (isPreviewFrame(context) ? previewOnlyNotice : () => context.router.navigate(previewBasePath))
          : () => context.router.navigate(publicContextService.catalogPath()),
      }));
      return;
    }
    // Pratinjau seller di layar lebar: bingkai HP langsung tampil (isinya
    // kerangka HP); saat data tiba hanya status listing yang diisi.
    if (preview && mobileBuyerLayout) {
      renderPhoneFramePreview(root, context, null, backgroundVideoLayer, previewBasePath);
      return;
    }
    root.replaceChildren(backgroundShell(backgroundVideoLayer, loadingDetail(context, preview, previewBasePath)));
    return;
  }

  if (!car) {
    root.replaceChildren(backgroundShell(
      backgroundVideoLayer,
      ...(preview ? [] : buyerBar(context)),
      !preview && detailNode?.data?.loadFailed
        ? centered(PageLoadFailed("Mobil gagal dimuat"))
        : notFound(context, preview, previewBasePath),
    ));
    return;
  }

  // Pratinjau seller: komponen yang sama dengan HP pembeli. Tombolnya tetap
  // terlihat, tapi hanya memberi tahu bahwa ini pratinjau.
  if (preview && mobileBuyerLayout) {
    if (isMobileViewport()) {
      releasePhoneFrame(root);
      const inFrame = isPreviewFrame(context);
      root.replaceChildren(PublicMobileCarDetail({
        car,
        images,
        inspection,
        inspectionFiles,
        onBack: inFrame ? previewOnlyNotice : () => context.router.navigate(previewBasePath),
        onBook: previewOnlyNotice,
        onInfo: previewOnlyNotice,
        onVisit: previewOnlyNotice,
      }));
      applySellerPreviewColor(root.querySelector("#pcdm_page"), car, previewColor);
      return;
    }
    renderPhoneFramePreview(root, context, car, backgroundVideoLayer, previewBasePath);
    return;
  }

  // HP: desain detail mobil baru. Pratinjau admin dan desktop tetap memakai
  // tata letak lama di bawah.
  if (!preview && isMobileViewport()) {
    root.replaceChildren(PublicMobileCarDetail({
      car,
      images,
      inspection,
      inspectionFiles,
      onBack: () => context.router.navigate(publicContextService.catalogPath()),
      onBook: (selectedCar) => startTransactionEntry(context, selectedCar),
      onInfo: (selectedCar) => publicContactService.openWhatsAppConsultation(selectedCar),
      onVisit: (selectedCar) => openDealerVisit(selectedCar),
    }));
    syncShowroomActionColor(root.querySelector("#pcdm_page"), car);
    // Kembali dari login Google untuk Visit Dealer (?visit=1): buka lagi
    // jendelanya setelah status login diketahui.
    if (appStore.get("auth.checked", false) && consumeVisitReturnParam() && !getListingLockStatus({ car }).locked) {
      openDealerVisit(car);
    }
    return;
  }

  const frame = document.createElement("main");
  frame.className = "mx-auto grid w-full max-w-[1200px] gap-6 px-4 py-5 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:gap-8 2xl:max-w-[1240px]";
  applyDesignHook(frame, "public.car_detail.page");

  const mainColumn = document.createElement("div");
  mainColumn.className = "grid gap-6";
  const banner = activeContext
    ? PublicAffiliateContextBanner({
      affiliate: activeContext,
      onClear: () => {
        publicContextService.clear();
        context.router.navigate(`/cars/${car.id}`);
      },
    })
    : null;
  mainColumn.append(
    backButton(context, preview, previewBasePath),
    ...(banner ? [banner] : []),
    applyDesignHook(PublicCarGallery({ car, images }), "public.car_detail.gallery"),
    applyDesignHook(PublicCarTitleBlock({ car }), "public.car_detail.title"),
    PublicSpecSummary({ car }),
    applyDesignHook(PublicInspectionSummary({ car, inspection }), "public.car_detail.inspection"),
    descriptionSection(car)
  );

  const aside = document.createElement("aside");
  aside.className = "grid gap-4 lg:sticky lg:top-6 xl:top-8";
  aside.append(applyDesignHook(PublicPriceBlock({ car }), "public.car_detail.price_panel"));
  if (!preview) {
    aside.append(desktopCta({ car, context }));
  }
  aside.append(applyDesignHook(PublicSellerSummary({ car }), "public.car_detail.seller_summary"));

  frame.append(mainColumn, aside);

  root.replaceChildren(backgroundShell(
    backgroundVideoLayer,
    frame,
    preview ? null : PublicStickyCta({
      car,
      onStartTransaction: (selectedCar) => startTransactionEntry(context, selectedCar),
      onConsult: (selectedCar) => publicContactService.openWhatsAppConsultation(selectedCar),
    }),
  ));
}

const previewColors = new Map();
const previewFrames = new WeakMap();

function releasePhoneFrame(root) {
  if (!root) {
    return;
  }
  previewFrames.get(root)?.destroy();
  previewFrames.delete(root);
}

/** Warna tombol showroom pemilik mobil, dimuat sekali per showroom. */
function applySellerPreviewColor(page, car, previewColor = null) {
  const key = String(car?.showroom_id ?? "");
  const cached = previewColors.get(key);
  if (cached && "color" in cached) {
    applyShowroomActionColor(page, cached.color);
    return;
  }
  if (cached) {
    return;
  }
  const entry = {};
  previewColors.set(key, entry);
  (previewColor ? previewColor(car) : loadPreviewShowroomColor(car?.showroom_id)).then((color) => {
    entry.color = color;
    applyShowroomActionColor(document.querySelector("#pcdm_page"), color);
  });
}

/**
 * Layar lebar: halaman ini juga dimuat di bingkai HP (lebar 390) supaya isinya
 * tampilan HP pembeli. Bingkai tidak digambar ulang selama alamat dan status
 * mobilnya sama, supaya halaman di dalamnya tidak dimuat ulang. car = null:
 * data masih dimuat; bingkai sudah tampil, status listing menyusul di tempat.
 */
function renderPhoneFramePreview(root, context, car, backgroundVideoLayer, previewBasePath) {
  const src = previewFrameSrc(window.location.pathname, context.query);
  const listingStatus = car?.listing_status ?? "";
  const current = root.firstElementChild;
  if (current?.dataset.previewFrameKey === src
    && (current.dataset.previewStatus === "" || current.dataset.previewStatus === listingStatus)) {
    current.dataset.previewStatus = listingStatus;
    fillPreviewStatus(current.querySelector("#slrc_car_preview_status"), car);
    return;
  }

  const layout = document.createElement("main");
  layout.id = "slrc_car_preview_layout";
  layout.className = "mx-auto grid w-full max-w-[1100px] items-start gap-8 px-6 py-6 lg:grid-cols-[minmax(0,1fr)_auto]";

  const info = document.createElement("section");
  info.className = "grid content-start gap-4";
  const card = document.createElement("section");
  card.id = "slrc_car_preview_note";
  card.className = "grid gap-2 rounded-[24px] border border-[var(--pb-border)] bg-white/95 px-5 py-4 shadow-card";
  const title = document.createElement("h1");
  title.className = "text-base font-bold text-gray-950";
  title.textContent = "Pratinjau seperti di HP pembeli";
  const body = document.createElement("p");
  body.className = "text-sm leading-6 text-gray-600";
  body.textContent = "Bingkai di samping menampilkan halaman mobil ini persis seperti yang dilihat pembeli di HP. Tombol Booking Sekarang dan Konsultasi tidak mengirim apa pun.";
  const statusLine = document.createElement("p");
  statusLine.id = "slrc_car_preview_status";
  statusLine.className = "text-sm leading-6 text-gray-600";
  fillPreviewStatus(statusLine, car);
  card.append(title, body, statusLine);
  info.append(backButton(context, true, previewBasePath), card);

  const holder = document.createElement("div");
  holder.className = "flex justify-center lg:sticky lg:top-6";
  const frame = PhonePreviewFrame({
    id: "slrc_car_preview_phone",
    src,
    title: "Pratinjau halaman mobil di HP pembeli",
    available: () => ({ width: 440, height: Math.max(420, window.innerHeight - 48) }),
  });
  holder.append(frame.element);
  layout.append(info, holder);

  const shell = backgroundShell(backgroundVideoLayer, layout);
  shell.dataset.previewFrameKey = src;
  shell.dataset.previewStatus = listingStatus;
  releasePhoneFrame(root);
  previewFrames.set(root, frame);
  root.replaceChildren(shell);
}

/** Baris status listing di samping bingkai HP; selama dimuat berupa garis abu-abu. */
function fillPreviewStatus(line, car) {
  if (!line) {
    return;
  }
  if (!car) {
    const bar = document.createElement("span");
    bar.className = "block h-4 w-3/4 animate-pulse rounded-full bg-gray-200";
    line.setAttribute("aria-busy", "true");
    line.replaceChildren(bar);
    return;
  }
  const status = getListingStatusMeta(car.listing_status).label;
  line.removeAttribute("aria-busy");
  line.textContent = car.listing_status === "published"
    ? `Status listing: ${status}. Pembeli sudah bisa melihat mobil ini.`
    : `Status listing: ${status}. Pembeli baru bisa melihat mobil ini setelah statusnya Published.`;
}

function backgroundShell(backgroundVideoLayer, ...children) {
  const shell = document.createElement("section");
  shell.className = "relative isolate min-h-screen overflow-x-clip bg-transparent";
  if (backgroundVideoLayer) {
    shell.append(backgroundVideoLayer);
  }

  const content = document.createElement("section");
  content.className = "relative z-10";
  content.append(...children.filter(Boolean));
  shell.append(content);
  return shell;
}

function loadingDetail(context, preview, previewBasePath) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid w-full max-w-[1200px] gap-6 px-4 py-5 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_360px] 2xl:max-w-[1240px]";

  const left = document.createElement("div");
  left.className = "grid gap-4";
  left.append(backButton(context, preview, previewBasePath), Skeleton({ lines: 8 }), Skeleton({ lines: 6 }));

  const right = document.createElement("div");
  right.className = "grid gap-4";
  right.append(Skeleton({ lines: 6 }), Skeleton({ lines: 4 }));

  wrap.append(left, right);
  return wrap;
}

/** Header showroom untuk buyer yang login; tamu memakai header shell. */
function buyerBar(context) {
  if (authStore.role() !== "buyer") {
    return [];
  }
  const navigate = (path) => context.router.navigate(path);
  return [BuyerMobileThemedBar({
    flush: true,
    actions: { navigate, openCatalog: () => navigate(getBuyerShowroomCatalogUrl() || "/public") },
  })];
}

function centered(node) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid min-h-[70vh] w-full max-w-3xl place-items-center px-4 py-10";
  wrap.append(node);
  return wrap;
}

function notFound(context, preview, previewBasePath) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid min-h-[70vh] w-full max-w-3xl place-items-center px-4 py-10";
  const content = document.createElement("div");
  content.className = "grid gap-4";
  content.append(EmptyState({
    title: preview ? "Pratinjau mobil tidak tersedia" : "Mobil tidak ditemukan",
    description: preview
      ? "Listing ini tidak ditemukan atau akun Anda tidak memiliki akses ke listing tersebut."
      : "Kembali ke katalog untuk melihat mobil publik yang masih tersedia.",
  }));
  const button = backButton(context, preview, previewBasePath);
  button.classList.add("justify-self-center");
  content.append(button);
  wrap.append(content);
  return wrap;
}

function previewLoadFailure(context, result, previewBasePath) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid min-h-[70vh] w-full max-w-3xl place-items-center px-4 py-10";

  const content = document.createElement("section");
  content.className = "grid justify-items-center gap-4 rounded-[24px] border border-[var(--pb-border)] bg-white/95 p-6 text-center shadow-card sm:p-8";
  content.append(EmptyState({
    title: "Live preview gagal dimuat",
    description: result.message || "Terjadi kendala koneksi atau server. Silakan coba lagi.",
  }));

  const actions = document.createElement("div");
  actions.className = "flex flex-wrap justify-center gap-3";
  const retry = Button({
    id: previewBasePath === "/admin/cars" ? "adcars_preview_retry_button" : "slrc_preview_retry_button",
    label: "Coba lagi",
    onClick: () => retryCarPreview(context, previewBasePath),
  });
  retry.prepend(createIcon("history", { className: "h-4 w-4" }));
  actions.append(retry, backButton(context, true, previewBasePath));
  content.append(actions);
  wrap.append(content);
  return wrap;
}

/** Sama dengan carName() di publicMobileCarDetail.js dan CarShareMetadata::carName(). */
function carTitle(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].map((part) => String(part ?? "").trim()).filter(Boolean).join(" ") || "Mobil pilihan";
}

function retryCarPreview(context, previewBasePath) {
  const query = new URLSearchParams();
  if (context.query?.status === "archived") {
    query.set("status", "archived");
  }
  query.set("retry", String(Date.now()));
  context.router.navigate(`${previewBasePath}/${encodeURIComponent(context.params?.id ?? "")}/preview?${query.toString()}`);
}

function backButton(context, preview = false, previewBasePath = "/seller/cars") {
  const button = Button({
    label: preview ? "Kembali ke daftar mobil" : "Kembali ke katalog",
    // Pindah halaman, bukan membatalkan: biru (netral), bukan merah.
    variant: "netral",
    onClick: () => context.router.navigate(preview ? previewBasePath : publicContextService.catalogPath()),
  });
  button.classList.add("w-fit");
  button.prepend(createIcon("search", { className: "h-4 w-4" }));
  return button;
}

function desktopCta({ car, context }) {
  const section = document.createElement("section");
  section.className = "hidden gap-4 rounded-[28px] border border-[var(--pb-card-border)] bg-white/95 p-5 shadow-card backdrop-blur sm:grid";
  applyDesignHook(section, "public.car_detail.cta_panel");
  const lock = getListingLockStatus({ car });

  const eyebrow = document.createElement("span");
  eyebrow.className = "text-[10px] font-semibold uppercase tracking-normal text-[var(--pb-brand-secondary)]";
  eyebrow.textContent = "Lanjutkan minat";

  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = lock.locked ? `${lock.label}. Konsultasi seller untuk alternatif unit.` : "Buka transaksi atau konsultasi lebih dulu.";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = lock.locked
    ? "Unit ini tidak lagi tersedia untuk checkout karena sudah dikunci transaksi."
    : "Gunakan WhatsApp untuk tanya kondisi, lalu lanjutkan ke transaksi saat sudah yakin.";

  const primary = Button({
    label: lock.locked ? lock.label : "Booking Sekarang",
    variant: "primary",
    disabled: lock.locked,
    onClick: lock.locked ? null : () => startTransactionEntry(context, car),
  });

  const secondary = Button({
    label: "Konsultasi WhatsApp",
    variant: "secondary",
    onClick: () => publicContactService.openWhatsAppConsultation(car),
  });

  section.append(eyebrow, title, body, primary, secondary);
  return section;
}

function descriptionSection(car) {
  const section = document.createElement("section");
  section.className = "grid gap-3 rounded-[28px] border border-[var(--pb-card-border)] bg-white/95 p-5 shadow-card backdrop-blur";
  applyDesignHook(section, "public.car_detail.description");

  const eyebrow = document.createElement("span");
  eyebrow.className = "text-[10px] font-semibold uppercase tracking-normal text-[var(--pb-brand-secondary)]";
  eyebrow.textContent = "Catatan listing";

  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Catatan mobil";

  const body = document.createElement("p");
  body.className = "text-xs leading-7 text-gray-600";
  body.textContent = car?.description || "Deskripsi detail belum tersedia. Gunakan konsultasi untuk menanyakan kondisi dan dokumen mobil.";

  section.append(eyebrow, title, body);
  return section;
}

function startTransactionEntry(context, car) {
  publicCatalogState.setSelectedCar(car?.id);
  context.router.navigate(publicContextService.transactionEntryPath(car?.id ?? ""));
}

function isPublicCarDetailRoute(context) {
  const name = String(context?.name ?? context?.route?.name ?? "");
  const path = String(context?.path ?? "");
  return name === "public.car-detail"
    || name === "public.affiliate.car-detail"
    || name === "public.showroom.car-detail"
    || /^\/cars\/[^/]+$/.test(path)
    || /^\/af\/[^/]+\/cars\/[^/]+$/.test(path)
    || /^\/showrooms\/[^/]+\/cars\/[^/]+$/.test(path);
}
