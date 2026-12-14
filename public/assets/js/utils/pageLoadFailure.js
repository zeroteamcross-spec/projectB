import { Button } from "../ui/primitives/button.js";
import { EmptyState } from "../ui/primitives/emptyState.js";

/**
 * Penanda "data gagal dimuat" untuk loader halaman, supaya gangguan server
 * atau sesi yang habis tidak tampil sebagai "belum ada data".
 */
export function listLoadFailed(fallback = {}) {
  return { ...fallback, loadFailed: true };
}

/** Detail yang memang tidak ada atau bukan miliknya = null; sisanya gagal dimuat. */
export function detailLoadFailed(error) {
  return [403, 404].includes(Number(error?.status)) ? null : { loadFailed: true };
}

/** Muat ulang juga mengarahkan ke login bila ternyata sesinya sudah habis. */
export function PageLoadFailed(title = "Data gagal dimuat") {
  const retry = Button({ label: "Coba lagi", onClick: () => window.location.reload() });
  return EmptyState({
    title,
    description: "Koneksi atau server sedang bermasalah. Data Anda tetap aman, silakan coba lagi.",
    action: retry,
  });
}
