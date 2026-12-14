import { affiliatesResource } from "../resources/affiliatesResource.js";
import { showroomsResource } from "../resources/showroomsResource.js";

/**
 * Data showroom dari alamat publik "/{showroom}", "/{showroom}/{marketing}",
 * atau "/af/{marketing}". Hanya membaca: tidak mengaktifkan konteks
 * showroom/affiliate, jadi atribusi marketing tidak berubah. null bila
 * showroom-nya tidak ada.
 */
export async function fetchShowroomByContextPath(contextPath) {
  const [first, second] = contextPath.replace(/^\/+/, "").split("/").map(decodeURIComponent);
  const result = first === "af"
    ? await affiliatesResource.validateReferralCode(second)
    : await showroomsResource.validateSlug(first);
  return result?.is_valid ? result.showroom ?? null : null;
}
