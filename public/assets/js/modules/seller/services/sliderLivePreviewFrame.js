/**
 * Pratinjau form Tambah/Ubah slider "seperti di HP pembeli": Beranda pembeli
 * yang asli (BuyerMobileHome) dimuat di bingkai HP di samping form, dengan
 * slider yang sedang diisi. Caranya sama dengan pratinjau form mobil
 * (public/services/carPreviewFrame.js): halaman di bingkai memberi tanda siap,
 * lalu form mengirim isiannya lewat postMessage setiap kali berubah.
 */

/** Alamat halaman isi bingkai. */
export const SLIDER_LIVE_PREVIEW_PATH = "/seller/sliders/preview/live";
/** Halaman di bingkai siap menerima data slider. */
export const SLIDER_LIVE_PREVIEW_READY = "pb:slider-live-preview:ready";
/** Data terbaru dari form untuk digambar di bingkai. */
export const SLIDER_LIVE_PREVIEW_DATA = "pb:slider-live-preview:data";

/**
 * Showroom untuk header Beranda di bingkai, dari data showroom milik seller
 * (/showrooms/me). Bentuknya sama dengan showroom header Beranda pembeli
 * (buyer/services/buyerHomeShowroomService.js).
 */
export function sliderPreviewShowroom(showroom) {
  if (!showroom) {
    return null;
  }
  return {
    id: Number(showroom.id ?? 0),
    slug: String(showroom.slug ?? ""),
    name: String(showroom.name ?? "").trim(),
    logoUrl: String(showroom.header_logo_url ?? "").trim(),
    headerColor: String(showroom.header_color ?? "").trim(),
    // Kartu Info Showroom di bawah Beranda (lihat buyerHomeShowroomService).
    iconUrl: String(showroom.icon_url ?? "").trim(),
    phone: String(showroom.phone_number ?? "").trim(),
    address: String(showroom.address ?? "").trim(),
    cityName: String(showroom.city_name ?? "").trim(),
  };
}
