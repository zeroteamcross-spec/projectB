import { googleLoginService } from "../../auth/services/googleLoginService.js";
import { publicContextService } from "./publicContextService.js";

/**
 * Pembeli masuk dengan Google lalu kembali ke halaman ini (atau nextPath).
 * Showroom yang sedang dibuka ikut dikirim sebagai showroom asal pembeli.
 * Dipakai checkout Booking dan tombol Visit Dealer di halaman mobil.
 */
export async function redirectBuyerToGoogleLogin(nextPath = "") {
  const config = googleLoginService.configForSlug("buyer");
  const next = nextPath || (window.location.pathname + window.location.search) || "/";
  const showroomSlug = publicContextService.activeAffiliate()?.showroom?.slug
    || publicContextService.activeShowroom()?.slug
    || "";
  const authUrl = await googleLoginService.begin(config, next, showroomSlug);
  window.location.assign(authUrl);
}
