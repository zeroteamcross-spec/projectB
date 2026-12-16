import { appStore } from "../state/store.js";
import { authStore } from "../state/authStore.js";
import { buyerDesignShowroomSlug } from "../utils/buyerDesignShowroom.js";

/**
 * Where logout lands, per role.
 *
 * Admin and seller (a showroom account) always go to the landing page —
 * their session doesn't belong to any one showroom the way a buyer's or a
 * marketing's does. Buyer and marketing return to the showroom they belong
 * to; otherwise they fall back to the landing page too, since "/s/" without
 * a slug isn't a real page.
 *
 * Shared by the Profile page and the header's profile menu, so both Logout
 * buttons land in the same place.
 */
export function logoutRedirectPath(role = authStore.role()) {
  if (role === "buyer") {
    // The showroom this visitor viewed last; the account's own showroom is
    // only the fallback (see buyerDesignShowroom.js).
    const slug = buyerDesignShowroomSlug(authStore.user());
    return slug ? `/${encodeURIComponent(slug)}` : "/";
  }

  if (role === "affiliate_admin") {
    // Preloaded at boot for every affiliate_admin session (preloadPlans.js),
    // so this is already in the store by the time Logout is reachable.
    const slug = appStore.get("snapshot.affiliate_admin.affiliateProfile.data.showroom.slug", null);
    return slug ? `/${encodeURIComponent(slug)}` : "/";
  }

  return "/";
}
