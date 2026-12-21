import { createPageLifecycle } from "../../../core/lifecycle.js";
import { Button } from "../../../ui/primitives/button.js";
import { PublicMobileCarDetail } from "../../public/components/publicMobileCarDetail.js";
import { closePhotoViewer } from "../../public/components/publicPhotoViewer.js";
import { applyShowroomActionColor } from "../../public/services/publicShowroomColorService.js";
import {
  LIVE_PREVIEW_DATA,
  LIVE_PREVIEW_READY,
  isPreviewFrame,
  markPreviewFrame,
  previewOnlyNotice,
} from "../../public/services/carPreviewFrame.js";

/**
 * Isi bingkai HP di formulir Tambah/Edit mobil: data mobil dari formulir
 * (dikirim lewat postMessage oleh sellerCarLivePreview.js) digambar dengan
 * komponen yang sama dengan halaman mobil di HP pembeli, setiap kali isiannya
 * berubah. Tidak memuat data apa pun sendiri.
 */
export function SellerCarLivePreviewPage() {
  let root = null;
  let latest = null;

  const draw = () => {
    if (!root || !latest?.car) {
      return;
    }
    const scrollY = window.scrollY;
    root.replaceChildren(PublicMobileCarDetail({
      car: latest.car,
      images: Array.isArray(latest.images) ? latest.images : [],
      inspection: latest.inspection ?? null,
      onBack: previewOnlyNotice,
      onBook: previewOnlyNotice,
      onInfo: previewOnlyNotice,
    }));
    applyShowroomActionColor(root.querySelector("#pcdm_page"), latest.headerColor ?? null);
    // Mengetik tidak menggulung pratinjau kembali ke atas.
    window.scrollTo(0, scrollY);
  };

  return createPageLifecycle({
    mount(context) {
      root = document.createElement("div");
      // Pembungkus yang sama dengan halaman detail mobil pembeli.
      root.className = "min-h-screen pb-24 sm:pb-0";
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
        if (event.data?.type !== LIVE_PREVIEW_DATA) {
          return;
        }
        latest = event.data;
        draw();
      };
      window.addEventListener("message", onMessage);
      window.parent.postMessage({ type: LIVE_PREVIEW_READY }, window.location.origin);
      return () => window.removeEventListener("message", onMessage);
    },
    dispose() {
      closePhotoViewer();
      root = null;
      latest = null;
    },
  });
}

/** Dibuka langsung, bukan di bingkai formulir. */
function outsideFrameNotice(context) {
  const wrap = document.createElement("main");
  wrap.id = "slrc_live_preview_outside_frame";
  wrap.className = "mx-auto grid max-w-md gap-3 px-6 py-16 text-center";
  const text = document.createElement("p");
  text.className = "text-sm leading-6 text-gray-600";
  text.textContent = "Pratinjau ini tampil di formulir Tambah mobil dan Edit mobil.";
  const back = Button({
    label: "Kembali ke Katalog",
    variant: "secondary",
    onClick: () => context.router.navigate("/seller/cars"),
  });
  back.classList.add("justify-self-center");
  wrap.append(text, back);
  return wrap;
}
