import { showroomsResource } from "../../../resources/showroomsResource.js";
import { showToast } from "../../../ui/primitives/toast.js";

/**
 * Pratinjau mobil seller "seperti di HP pembeli": halaman pembeli yang asli
 * (PublicMobileCarDetail) dimuat di bingkai HP (ui/composites/
 * phonePreviewFrame.js). Modul ini berisi aturan bersama halaman di dalam
 * bingkai dan halaman yang memasangnya.
 */

/** Halaman di bingkai siap menerima data mobil (formulir Tambah/Edit mobil). */
export const LIVE_PREVIEW_READY = "pb:car-live-preview:ready";
/** Data mobil terbaru dari formulir untuk digambar di bingkai. */
export const LIVE_PREVIEW_DATA = "pb:car-live-preview:data";
/** Alamat halaman pratinjau langsung untuk formulir. */
export const LIVE_PREVIEW_PATH = "/seller/cars/preview/live";

const STYLE_ID = "pb-car-preview-frame-style";

/** Halaman ini sedang tampil di dalam bingkai HP pratinjau. */
export function isPreviewFrame(context) {
  return String(context?.query?.frame ?? "") === "1" && window.parent !== window;
}

/**
 * Tandai dokumen sebagai isi bingkai: unsur milik akun seller/admin yang
 * tidak pernah dilihat pembeli (mis. pita "masuk sebagai") disembunyikan,
 * supaya isi bingkai sama dengan layar pembeli.
 */
export function markPreviewFrame() {
  document.documentElement.dataset.pbPreviewFrame = "1";
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Di dalam bingkai: tanpa banner masuk-sebagai dan tanpa tombol muat ulang
  // versi baru (bingkai ikut dimuat ulang bersama halaman seller).
  style.textContent = `html[data-pb-preview-frame="1"] #global_impersonation_banner,
    html[data-pb-preview-frame="1"] #global_release_update_button { display: none !important; }`;
  document.head.append(style);
}

/** Alamat halaman yang sama untuk dimuat di bingkai HP. */
export function previewFrameSrc(pathname, query = {}) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (key !== "frame" && value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  params.set("frame", "1");
  return `${pathname}?${params.toString()}`;
}

/** Tombol pembeli di pratinjau: terlihat sama, tapi tidak mengirim apa pun. */
export function previewOnlyNotice() {
  showToast("Ini hanya pratinjau. Booking dan pesan tidak dikirim dari sini.", { type: "info", key: "car-preview-only" });
}

/**
 * Warna header showroom pemilik mobil (sumber warna tombol di halaman
 * pembeli). Staf hanya punya satu showroom; seller multi-cabang dicocokkan
 * dengan showroom mobilnya. null = warna bawaan.
 */
/**
 * Warna header showroom dari alamat (slug) showroom-nya. Dipakai pratinjau
 * Admin, yang tidak punya showroom sendiri. null = warna bawaan.
 */
export async function loadShowroomColorBySlug(slug, { showrooms = showroomsResource } = {}) {
  if (!slug) {
    return null;
  }
  try {
    return (await showrooms.validateSlug(slug))?.header_color ?? null;
  } catch {
    return null;
  }
}

export async function loadPreviewShowroomColor(showroomId, { showrooms = showroomsResource } = {}) {
  try {
    const list = await showrooms.mineList();
    const owner = list.find((item) => Number(item?.id) === Number(showroomId)) ?? (showroomId ? null : list[0]);
    return owner?.header_color ?? null;
  } catch {
    return null;
  }
}
