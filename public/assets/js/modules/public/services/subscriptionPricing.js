/** Shared public-package rules for landing cards and showroom registration. */
import { featuredBillingOption } from "../../../utils/planBillingOptions.js";

/**
 * Paket aktif, diurutkan menurut "Urutan tampil" Master Harga
 * (`display_order`, kecil dulu), lalu harga opsi utama termurah untuk urutan
 * yang sama.
 */
export function activeSubscriptionPlans(plans = []) {
  const shownPrice = (plan) => Number(featuredBillingOption(plan)?.price ?? plan?.price ?? 0);
  return (Array.isArray(plans) ? plans : [])
    .filter((plan) => (plan?.status ?? "active") === "active")
    .sort((left, right) => (Number(left?.display_order) || 0) - (Number(right?.display_order) || 0)
      || shownPrice(left) - shownPrice(right));
}

export function selectedSubscriptionPlan(plans = [], requestedName = "") {
  const requested = String(requestedName ?? "").trim().toLocaleLowerCase("id-ID");
  if (!requested) {
    return null;
  }

  return activeSubscriptionPlans(plans).find((plan) =>
    String(plan?.name ?? "").trim().toLocaleLowerCase("id-ID") === requested
  ) ?? null;
}

export function registrationPackageUrl(path, plan) {
  const base = String(path ?? "");
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}paket=${encodeURIComponent(String(plan?.name ?? ""))}`;
}
