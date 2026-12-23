import { createPageLifecycle } from "../../../core/lifecycle.js";
import { Button } from "../../../ui/primitives/button.js";
import { SliderBanner } from "../../../ui/composites/sliderBanner.js";
import { carsResource } from "../../../resources/carsResource.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { BuyerMobileHome, NO_SHOWROOM } from "../../buyer/components/buyerMobileHome.js";
import { BuyerMobileFooterNav } from "../../buyer/components/buyerMobileFooterNav.js";
import { isPreviewFrame, markPreviewFrame } from "../../public/services/carPreviewFrame.js";
import { SLIDER_LIVE_PREVIEW_DATA, SLIDER_LIVE_PREVIEW_READY } from "../services/sliderLivePreviewFrame.js";

// Koleksi Terbaru di Beranda pembeli: 4 mobil terbaru showroom (sama dengan
// loadBuyerLatestCars di buyer/services/buyerHomeShowroomService.js).
const LATEST_LIMIT = 4;
const STYLE_ID = "slrsld-live-preview-page-style";
// Di pratinjau semua tombol Beranda diam: tidak pindah halaman, tidak mengirim apa pun.
const NOOP_ACTIONS = new Proxy({}, { get: () => () => {} });

/**
 * Isi bingkai HP di form Tambah/Ubah slider: Beranda pembeli showroom ini
 * (komponen yang sama dengan /buyer di HP pembeli) dengan slider yang sedang
 * diisi, dikirim form lewat postMessage (components/sellerSliderLivePreview.js).
 * Halaman ini hanya memuat sendiri mobil terbaru showroom untuk Koleksi Terbaru.
 * Pengunjung belum login, jadi header menampilkan tombol Masuk seperti
 * pratinjau halaman showroom di Katalog.
 */
export function SellerSliderLivePreviewPage() {
  let root = null;
  let latest = null;
  let sliderKey = "";
  let sliderNode = null;
  const cars = { showroomId: 0, list: [], loading: true, failed: false };

  const loadCars = (showroomId) => {
    if (!showroomId || cars.showroomId === showroomId) {
      return;
    }
    cars.showroomId = showroomId;
    cars.loading = true;
    cars.failed = false;
    carsResource.list({ limit: LATEST_LIMIT, showroom_id: showroomId, listing_status: "published" })
      .then((result) => {
        if (cars.showroomId === showroomId) {
          cars.list = Array.isArray(result?.cars) ? result.cars.filter(Boolean) : [];
        }
      })
      .catch(() => {
        if (cars.showroomId === showroomId) {
          cars.list = [];
          cars.failed = true;
        }
      })
      .finally(() => {
        if (cars.showroomId === showroomId) {
          cars.loading = false;
          draw();
        }
      });
  };

  const sliderFor = (slider) => {
    const key = JSON.stringify(slider ?? null);
    if (key === sliderKey) {
      return sliderNode;
    }
    sliderKey = key;
    sliderNode?.dispose?.();
    if (!slider) {
      sliderNode = null;
    } else if (!String(slider.image_url ?? "").trim()) {
      sliderNode = emptySlider();
    } else {
      sliderNode = SliderBanner({
        sliders: [slider],
        idPrefix: "byr",
        context: "buyer",
        onNavigate: () => {},
        resolveCtaUrl: () => "",
        fallback: null,
      });
    }
    return sliderNode;
  };

  const draw = () => {
    if (!root || !latest) {
      return;
    }
    const scrollY = window.scrollY;
    root.replaceChildren(
      BuyerMobileHome({
        user: null,
        showroom: latest.showroom ?? NO_SHOWROOM,
        slider: sliderFor(latest.slider),
        favorites: [],
        favoritesTotal: 0,
        latest: cars.list.filter((car) => ["published", "view_sold"].includes(String(car?.listing_status ?? "").toLowerCase())),
        latestLoading: cars.loading,
        latestFailed: cars.failed,
        actions: NOOP_ACTIONS,
      }),
      BuyerMobileFooterNav({ activePath: "/buyer", onNavigate: () => {}, resolveCatalogTarget: () => "" }),
    );
    // Mengetik tidak menggulung pratinjau kembali ke atas.
    window.scrollTo(0, scrollY);
  };

  return createPageLifecycle({
    mount(context) {
      ensureStyles();
      root = document.createElement("div");
      root.id = "slrsld_live_preview_page";
      if (isPreviewFrame(context)) {
        markPreviewFrame();
      } else {
        root.append(outsideFrameNotice(context));
      }
      return root;
    },
    bindEvents(context) {
      if (!isPreviewFrame(context)) {
        return null;
      }
      const onMessage = (event) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) {
          return;
        }
        if (event.data?.type !== SLIDER_LIVE_PREVIEW_DATA) {
          return;
        }
        latest = event.data;
        loadCars(Number(latest.showroom?.id ?? 0));
        if (!latest.showroom?.id) {
          cars.loading = false;
        }
        draw();
      };
      window.addEventListener("message", onMessage);
      window.parent.postMessage({ type: SLIDER_LIVE_PREVIEW_READY }, window.location.origin);
      return () => window.removeEventListener("message", onMessage);
    },
    dispose() {
      sliderNode?.dispose?.();
      sliderNode = null;
      root = null;
      latest = null;
    },
  });
}

/** Slider tanpa gambar: tempatnya ditandai, bukan kotak gelap. */
function emptySlider() {
  const box = document.createElement("div");
  box.id = "slrsld_live_preview_empty_slider";
  box.className = "slrsld-lpp-empty";
  const text = document.createElement("span");
  text.textContent = "Slider tampil di sini setelah gambar dipilih.";
  box.append(createIcon("image"), text);
  return box;
}

/** Dibuka langsung, bukan di bingkai form slider. */
function outsideFrameNotice(context) {
  const wrap = document.createElement("main");
  wrap.id = "slrsld_live_preview_outside_frame";
  wrap.className = "mx-auto grid max-w-md gap-3 px-6 py-16 text-center";
  const text = document.createElement("p");
  text.className = "text-sm leading-6 text-gray-600";
  text.textContent = "Pratinjau ini tampil di form Tambah slider dan Ubah slider.";
  const back = Button({
    label: "Kembali ke Slider",
    variant: "secondary",
    onClick: () => context.router.navigate("/seller/sliders"),
  });
  back.classList.add("justify-self-center");
  wrap.append(text, back);
  return wrap;
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Seukuran slider Beranda (bentuk 1600 x 670, 344 x 144 di HP; buyerMobileHome.js .byrm-slider).
  style.textContent = `
    .slrsld-lpp-empty {
      display: grid; place-items: center; align-content: center; gap: 6px; padding: 16px;
      margin: 0 var(--byrm-gutter, 23px);
      height: 144px; height: calc((100cqw - var(--byrm-gutter, 23px) * 2) * 670 / 1600);
      border: 1.5px dashed rgba(15, 23, 42, 0.18); border-radius: 12px; background: rgba(255, 255, 255, 0.8);
      color: #6b7280; font-size: 12px; line-height: 1.45; text-align: center;
    }
    .slrsld-lpp-empty > i { font-size: 18px; color: #9ca3af; }
  `;
  document.head.append(style);
}
