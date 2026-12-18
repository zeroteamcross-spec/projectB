import { appStore } from "../state/store.js";
import { authStore } from "../state/authStore.js";
import { buyerDesignShowroomSlug } from "../utils/buyerDesignShowroom.js";

/**
 * Where logout lands, per role.
 *
 * - Buyer: that showroom's buyer login, carlynk.id/{slug}/login (asked for on
 *   2026-12-18). The showroom is the one viewed last on this device; the
 *   account's own showroom is only the fallback (see buyerDesignShowroom.js).
 * - Showroom owner and staff: the showroom login, which on the showroom host
 *   stays at showroom.carlynk.id/login/seller ("/" there is not a showroom
 *   page, so the host guard used to send it on to carlynk.id/).
 * - Marketing: back to its showroom.
 * - Admin, and anyone without a showroom: the landing page.
 *
 * Shared by the Profile page and the header's profile menu, so both Logout
 * buttons land in the same place.
 */
export function logoutRedirectPath(role = authStore.role()) {
  if (role === "buyer") {
    const slug = buyerDesignShowroomSlug(authStore.user());
    return slug ? `/${encodeURIComponent(slug)}/login` : "/";
  }

  if (role === "seller" || role === "seller_staff") {
    return "/login/seller";
  }

  if (role === "affiliate_admin") {
    // Preloaded at boot for every affiliate_admin session (preloadPlans.js),
    // so this is already in the store by the time Logout is reachable.
    const slug = appStore.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug", null);
    return slug ? `/${encodeURIComponent(slug)}` : "/";
  }

  return "/";
}
