import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { PlanFirstPaymentNote, PlanOriginalPrice } from "../../../ui/primitives/planOriginalPrice.js";
import { marketingLimitText } from "../../../utils/marketingLimit.js";
import {
  billingOptionLabel,
  planBillingOptions,
  planRenewalOptions,
  planWithBillingOption,
} from "../../../utils/planBillingOptions.js";
import { recommendedLabel } from "../../../utils/planRecommendedLabel.js";
import { customDomainText, planAllowsCustomDomain } from "../../../utils/planCustomDomain.js";
import { planAllowsWaGateway, waGatewayText } from "../../../utils/planWaGateway.js";

/**
 * Kartu satu paket di Master Harga, seperti kartu Master Paket appdigital:
 * nama dan penanda, harga normal (acuan), daftar opsi harga (opsi utama
 * berbintang, opsi nonaktif redup), opsi perpanjangan, batas, dan isi paket.
 *
 * Dipakai di daftar paket (dengan `actions` dan `usage`) dan sebagai
 * pratinjau langsung di formulir paket (tanpa keduanya). Showroom hanya
 * melihat opsi harga aktif; harga normal hanya dijual kalau paket belum
 * punya opsi harga aktif (utils/planBillingOptions.js).
 *
 * `usage`: { showroom_count, billing_periods: [{ months, showroom_count }] }
 * atau null kalau tidak diketahui.
 */
export function AdminMasterPricingCard({ plan = {}, actions = null, usage = null, id = "", designHook = "" } = {}) {
  const active = plan.status !== "inactive";
  const recommended = Boolean(plan.is_recommended);

  const card = document.createElement("article");
  if (id) {
    card.id = id;
  }
  if (designHook) {
    card.dataset.ds = designHook;
  }
  card.className = [
    "relative flex h-full min-w-0 flex-col overflow-hidden rounded-[1.5rem] border bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)] transition-shadow duration-150 hover:shadow-[0_22px_56px_rgba(15,23,42,0.12)]",
    recommended && active ? "border-[#d8b46a] ring-1 ring-[#ecd9ae]" : "border-[var(--pb-card-border)]",
    active ? "" : "bg-[#f8f7f5]",
  ].filter(Boolean).join(" ");

  const body = document.createElement("div");
  body.className = "grid flex-1 content-start gap-4 p-4 sm:p-5";

  // Nama + penanda
  const head = document.createElement("header");
  // Banyak penanda (Rekomendasi, badge, status): penanda turun ke baris
  // berikutnya, nama paket tidak ikut terjepit.
  head.className = "flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-2";
  const name = textNode("h3", `min-w-[7rem] flex-1 break-words text-base font-black leading-snug ${active ? "text-gray-950" : "text-gray-500"}`, plan.name || "Paket tanpa nama");
  const tags = document.createElement("div");
  tags.className = "flex shrink-0 flex-wrap justify-end gap-1.5";
  if (recommended) {
    tags.append(pill(recommendedLabel(plan, "Rekomendasi"), "star", "bg-[#fbf1dc] text-[#8a6418]"));
  }
  // Badge paket sendiri, di samping label Rekomendasi.
  if (plan.badge) {
    tags.append(pill(plan.badge, "bookmark", "bg-[#e7f3f8] text-[#16688f]"));
  }
  tags.append(active
    ? pill("Aktif", "circleCheck", "bg-emerald-50 text-emerald-700")
    : pill("Nonaktif", "eyeSlash", "bg-gray-200/70 text-gray-600"));
  head.append(name, tags);
  body.append(head);

  if (plan.description) {
    body.append(textNode("p", "-mt-2 break-words text-xs leading-5 text-gray-600", plan.description));
  }

  if (usage) {
    const count = usage.showroom_count;
    const used = textNode(
      "p",
      `-mt-1 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${count ? "bg-[#eef4ff] text-[#2952a3]" : "bg-gray-100 text-gray-500"}`,
      "",
    );
    used.id = `${id || "admstpr_plan_card"}_usage_text`;
    used.append(createIcon("showroom", { className: "text-[10px]" }), document.createTextNode(count ? `Dipakai ${count} showroom` : "Belum dipakai showroom"));
    body.append(used);
  }

  // Harga besar: harga normal, acuan opsi harga.
  const cardId = id || "admstpr_plan_card";
  const every = planBillingOptions(plan, { includeInactive: true });
  const mainOption = every.find((option) => option.is_main) ?? null;
  const normalSold = mainOption?.status === "active";
  const options = every
    .filter((option) => !option.is_main)
    .sort((left, right) => Number(right.is_featured) - Number(left.is_featured));
  const price = document.createElement("div");
  price.className = "grid gap-1";
  price.append(priceLine({ price: plan.price, billing_period: plan.billing_period }, { besar: true, active }));
  const normalNote = textNode("p", "text-[11px] font-semibold leading-5 text-gray-500", normalSold
    ? `Harga normal · dijual karena belum ada opsi harga${options.length ? " aktif" : ""}`
    : "Harga normal · acuan opsi harga, tidak tampil untuk showroom");
  normalNote.id = `${cardId}_normal_text`;
  price.append(normalNote);
  if (normalSold) {
    const mainPlan = planWithBillingOption(plan, mainOption);
    [PlanOriginalPrice(mainPlan), PlanFirstPaymentNote(mainPlan)].filter(Boolean).forEach((node) => price.append(node));
  } else if (mainOption) {
    // Showroom yang sudah memakai durasi harga normal tetap berjalan.
    const usedNormal = usageForMonths(usage, mainOption.months);
    if (usedNormal) {
      price.append(textNode("p", "text-[11px] font-semibold leading-5 text-[#2952a3]", `Masih dipakai ${usedNormal} showroom dengan harga normal.`));
    }
  }
  body.append(price);

  // Opsi harga: yang dipilih showroom. Opsi utama tampil di kartu paket.
  const list = document.createElement("div");
  list.id = `${cardId}_options_list`;
  list.className = "grid gap-1.5 rounded-2xl bg-[#f5f8fa] p-3";
  list.append(textNode("p", "text-[10px] font-black uppercase tracking-[0.14em] text-gray-500", "Opsi harga"));
  if (!options.length) {
    list.append(textNode("p", "text-xs leading-5 text-gray-500", "Belum ada opsi harga: showroom membayar harga normal."));
  }
  options.forEach((option) => {
    const optionPlan = planWithBillingOption(plan, option);
    const optionActive = active && option.status === "active";
    const row = document.createElement("div");
    row.className = `flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 ${option.status === "active" ? "" : "opacity-60"}`;
    const label = document.createElement("span");
    label.className = "flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold text-gray-600";
    if (option.is_featured && !normalSold) {
      const star = createIcon("star", { className: "text-[10px] text-[#0b5c68]" });
      star.setAttribute("title", "Opsi utama: tampil di kartu paket");
      label.append(star);
    }
    label.append(document.createTextNode(billingOptionLabel(option)));
    if (option.badge) {
      label.append(optionBadge(option.badge));
    }
    if (option.status !== "active") {
      label.append(textNode("span", "rounded-full bg-gray-200 px-1.5 py-0.5 text-[9px] font-black text-gray-600", "Nonaktif"));
    }
    const usedHere = usageForMonths(usage, option.months);
    if (usedHere) {
      label.append(textNode("span", "text-[10px] font-semibold text-[#2952a3]", `· ${usedHere} showroom`));
    }
    row.append(label, priceLine(optionPlan, { besar: false, active: optionActive }));
    list.append(row);
    const original = PlanOriginalPrice(optionPlan, { badge: option.badge });
    if (original) {
      original.classList.add("justify-end");
      list.append(original);
    }
  });
  body.append(list);

  // Opsi perpanjangan: setiap tagihan setelah pembayaran pertama. Durasi
  // harga normal yang tidak dijual lagi hanya tampil kalau masih dipakai.
  const soldMonths = new Set(every.filter((option) => !(option.is_main && option.status !== "active")).map((option) => option.months));
  const renewals = planRenewalOptions(plan, { includeInactive: true }).filter((renewal) => !(
    renewal.is_derived && !soldMonths.has(renewal.months) && !usageForMonths(usage, renewal.months)
  ));
  if (renewals.length) {
    const renewalList = document.createElement("div");
    renewalList.id = `${cardId}_renewal_options_list`;
    renewalList.className = "grid gap-1.5 rounded-2xl bg-[#f5f8fa] p-3";
    renewalList.append(textNode("p", "text-[10px] font-black uppercase tracking-[0.14em] text-gray-500", "Opsi perpanjangan"));
    renewals.forEach((renewal) => {
      const renewalActive = active && renewal.status === "active";
      const row = document.createElement("div");
      row.className = `flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 ${renewal.status === "active" ? "" : "opacity-60"}`;
      const label = document.createElement("span");
      label.className = "flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold text-gray-600";
      label.append(document.createTextNode(billingOptionLabel(renewal)));
      if (renewal.badge) {
        label.append(optionBadge(renewal.badge));
      }
      if (!soldMonths.has(renewal.months)) {
        label.append(textNode("span", "rounded-full bg-[#fff4e5] px-1.5 py-0.5 text-[9px] font-black text-[#b45309]", "Khusus perpanjangan"));
      }
      if (renewal.status !== "active") {
        label.append(textNode("span", "rounded-full bg-gray-200 px-1.5 py-0.5 text-[9px] font-black text-gray-600", "Nonaktif"));
      }
      const usedHere = usageForMonths(usage, renewal.months);
      if (usedHere) {
        label.append(textNode("span", "text-[10px] font-semibold text-[#2952a3]", `· ${usedHere} showroom`));
      }
      row.append(label, priceLine({ price: renewal.renewal_price, billing_period: renewal.billing_period }, { besar: false, active: renewalActive }));
      renewalList.append(row);
      const base = renewal.renewal_base_price;
      if (base !== null && base > renewal.renewal_price) {
        renewalList.append(textNode("p", "text-right text-[11px] font-semibold text-gray-400 line-through", formatCurrency(base)));
      }
    });
    body.append(renewalList);
  }

  // Batas paket
  const limits = document.createElement("div");
  limits.className = "grid grid-cols-2 gap-2";
  limits.append(
    limitBox("car", "Listing mobil", plan.listing_limit ? `Maks ${plan.listing_limit}` : "Tanpa batas"),
    limitBox("users", "Marketing", marketingLimitText(plan.marketing_limit)),
  );
  const domainBox = limitBox("globe", "Domain Custom", customDomainText(planAllowsCustomDomain(plan)));
  domainBox.classList.add("col-span-2");
  limits.append(domainBox);
  const waBox = limitBox("whatsapp", "WA Gateway", waGatewayText(planAllowsWaGateway(plan)));
  waBox.id = `${id || "admstpr_plan_card"}_wa_gateway_box`;
  waBox.classList.add("col-span-2");
  limits.append(waBox);
  // Add-on Slider boleh dibeli semua paket (tanpa centang), jadi selalu disebut.
  const addonTypes = [
    plan.allows_listing_addon ? "Listing" : "",
    plan.allows_marketing_addon ? "Marketing" : "",
    "Slider",
  ].filter(Boolean);
  const addonBox = limitBox("plus", "Add-on", `Bisa beli: ${addonTypes.join(", ")}`);
  addonBox.id = `${id || "admstpr_plan_card"}_addon_box`;
  addonBox.classList.add("col-span-2");
  limits.append(addonBox);
  body.append(limits);

  // Isi paket
  const features = (plan.features ?? []).filter(Boolean);
  const featureList = document.createElement("ul");
  featureList.className = "grid gap-2";
  if (features.length) {
    features.forEach((feature) => {
      const item = document.createElement("li");
      item.className = "flex min-w-0 items-start gap-2 text-xs leading-5 text-gray-700";
      const check = document.createElement("span");
      check.className = "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600";
      check.append(createIcon("circleCheck", { className: "text-[10px]" }));
      item.append(check, textNode("span", "min-w-0 break-words", feature));
      featureList.append(item);
    });
  } else {
    featureList.append(textNode("li", "text-xs italic text-gray-400", "Isi paket belum ditulis."));
  }
  body.append(featureList);

  if (!active) {
    const note = document.createElement("p");
    note.className = "flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 text-[11px] font-semibold text-gray-500";
    note.append(createIcon("eyeSlash", { className: "text-[11px]" }), document.createTextNode("Tidak tampil untuk showroom selama nonaktif."));
    body.append(note);
  }

  card.append(body);

  if (actions) {
    const foot = document.createElement("footer");
    foot.className = "flex flex-wrap items-center gap-2 border-t border-[var(--pb-border)] bg-[#fbfaf8] px-4 py-3 sm:px-5";
    foot.append(actions);
    card.append(foot);
  }

  return card;
}

function priceLine(plan, { besar, active }) {
  const line = document.createElement("p");
  line.className = "flex min-w-0 flex-wrap items-baseline gap-x-1";
  const amount = textNode(
    "span",
    besar
      ? `text-2xl font-black tracking-tight ${active ? "text-[#0b5c68]" : "text-gray-500"}`
      : `text-sm font-black ${active ? "text-gray-900" : "text-gray-500"}`,
    formatCurrency(plan.price),
  );
  line.append(amount);
  if (plan.billing_period) {
    line.append(textNode("span", besar ? "text-xs font-semibold text-gray-500" : "text-[11px] font-semibold text-gray-500", plan.billing_period));
  }
  return line;
}

function optionBadge(text) {
  return textNode("span", "rounded-full bg-[#fff1e6] px-1.5 py-0.5 text-[9px] font-black text-[#a14a0b]", text);
}

function usageForMonths(usage, months) {
  const found = (usage?.billing_periods ?? []).find((item) => Number(item.months) === months);
  return Number(found?.showroom_count) || 0;
}

function limitBox(icon, label, value) {
  const box = document.createElement("div");
  box.className = "flex min-w-0 flex-col justify-between gap-0.5 rounded-2xl border border-[var(--pb-border)] bg-white px-3 py-2";
  const top = document.createElement("span");
  top.className = "flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-gray-500";
  top.append(createIcon(icon, { className: "text-[11px]" }), document.createTextNode(label));
  box.append(top, textNode("span", "break-words text-xs font-black text-gray-900", value));
  return box;
}

function pill(label, icon, className) {
  const node = document.createElement("span");
  node.className = `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${className}`;
  node.append(createIcon(icon, { className: "text-[10px]" }), document.createTextNode(label));
  return node;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
