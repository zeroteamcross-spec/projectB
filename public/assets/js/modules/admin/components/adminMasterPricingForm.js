import { Button } from "../../../ui/primitives/button.js";
import { enableThousandsSeparator, numericInputValue, rawNumericValue } from "../../../ui/primitives/numericInput.js";
import { titipkanAksiModal } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import {
  adminMasterService,
  MAX_PLAN_BADGE_LENGTH,
  MAX_PLAN_DESCRIPTION_LENGTH,
  MAX_PLAN_DISPLAY_ORDER,
} from "../services/adminMasterService.js";
import { AdminMasterPricingCard } from "./adminMasterPricingCard.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { planPriceView } from "../../../utils/planPrice.js";
import { MAX_MARKETING_LIMIT, normalizeMarketingLimit } from "../../../utils/marketingLimit.js";
import {
  billingCycleEvery,
  billingCycleMonths,
  billingCycleText,
  billingPeriodLabel,
  MAX_BILLING_CYCLE_MONTHS,
} from "../../../utils/billingCycle.js";
import { MAX_RECOMMENDED_LABEL_LENGTH, normalizeRecommendedLabel } from "../../../utils/planRecommendedLabel.js";
import { planAllowsCustomDomain } from "../../../utils/planCustomDomain.js";
import {
  MAX_BILLING_OPTION_BADGE_LENGTH,
  MAX_BILLING_OPTION_LABEL_LENGTH,
  MAX_PLAN_BILLING_OPTIONS,
  defaultBillingOptionLabel,
  mainMonthlyPrice,
  monthlyEquivalent,
  planBillingOptions,
} from "../../../utils/planBillingOptions.js";

// Periode disimpan sebagai teks ("/bulan", "/6 bulan", "/tahun") karena teks
// yang sama tampil di belakang harga ("Rp 600.000 /6 bulan"). Server membaca
// jumlah bulannya dari teks ini untuk masa aktif dan jatuh tempo perpanjangan
// (BillingCycle::months), jadi teksnya selalu dibuat dari pilihan di sini.
const BILLING_PERIOD_OPTIONS = [
  ["/bulan", "Per bulan"],
  ["/3 bulan", "Per 3 bulan"],
  ["/6 bulan", "Per 6 bulan"],
  ["/tahun", "Per tahun"],
  // "/2 tahun" = 24 bulan (billingCycleMonths), sama dengan "Jumlah bulan
  // lain" 24; pilihan ini hanya supaya tidak perlu diketik.
  ["/2 tahun", "Per 2 tahun"],
];
const CUSTOM_BILLING_PERIOD = "lainnya";
// Tombol "Tambah cepat" durasi, seperti Master Paket appdigital.
const QUICK_DURATIONS = [
  [1, "Bulanan"],
  [3, "3 bulan"],
  [6, "6 bulan"],
  [12, "Tahunan"],
];

export function AdminMasterPricingForm({
  plan = null,
  mode = "create",
  plans = [],
  // { showroom_count, billing_periods: [{ months, showroom_count }] } paket
  // ini, untuk mengunci nama dan durasi yang masih dipakai showroom.
  usage = null,
  saving = false,
  onSubmit = null,
  onDelete = null,
  onCancel = null,
} = {}) {
  const draft = plan ? { ...plan } : {
    ...adminMasterService.createEmptyPlan(),
    // Paket baru tampil paling belakang.
    display_order: Math.min(MAX_PLAN_DISPLAY_ORDER, Math.max(0, ...plans.map((item) => Number(item.display_order) || 0)) + 1),
  };
  const usedCount = mode === "edit" ? Number(usage?.showroom_count) || 0 : 0;
  // Showroom lama tanpa periode tersimpan memakai durasi utama.
  const usedMonths = new Map();
  if (mode === "edit") {
    (usage?.billing_periods ?? []).forEach((item) => {
      const months = String(item.billing_period ?? "").trim() ? Number(item.months) : billingCycleMonths(draft.billing_period);
      usedMonths.set(months, (usedMonths.get(months) || 0) + (Number(item.showroom_count) || 0));
    });
  }
  const form = document.createElement("form");
  form.id = "admstpr_plan_form_section";
  form.className = "grid gap-5";
  form.dataset.ds = "admin.master.pricing.form";

  const name = inputField("admstpr_plan_name_input", "name", "Nama paket", draft.name, "Contoh: Pro");
  const nameBox = document.createElement("div");
  nameBox.id = "admstpr_plan_name_field";
  nameBox.className = "grid gap-1 md:col-span-2";
  nameBox.append(name.wrap);
  // Showroom menyimpan nama paket (bukan id), jadi paket yang dipakai tidak
  // bisa diganti namanya; server juga menolaknya (PricingPlanService).
  if (usedCount > 0) {
    name.input.readOnly = true;
    name.input.classList.add("cursor-not-allowed", "!bg-gray-100", "text-gray-500");
    const nameHint = textNode("span", "text-[11px] font-medium leading-5 text-gray-500", `Dipakai ${usedCount} showroom: nama paket tidak bisa diganti, karena showroom menyimpan nama ini.`);
    nameHint.id = "admstpr_plan_name_hint";
    name.input.setAttribute("aria-describedby", nameHint.id);
    nameBox.append(nameHint);
  }

  const displayOrder = inputField("admstpr_plan_display_order_input", "display_order", "Urutan tampil", draft.display_order ?? 0, "0", "number");
  displayOrder.input.max = String(MAX_PLAN_DISPLAY_ORDER);
  displayOrder.input.step = "1";
  displayOrder.input.inputMode = "numeric";
  const displayOrderBox = hintedField(displayOrder, "admstpr_plan_display_order_hint", "Angka kecil tampil lebih dulu di kartu paket.");

  const badge = inputField("admstpr_plan_badge_input", "badge", "Badge paket (opsional)", draft.badge ?? "", "Contoh: Terlaris");
  badge.input.maxLength = MAX_PLAN_BADGE_LENGTH;
  const badgeBox = hintedField(badge, "admstpr_plan_badge_hint", "Tampil di samping label Rekomendasi.");

  const descriptionWrap = document.createElement("label");
  descriptionWrap.className = "grid gap-1 text-xs font-semibold text-gray-700 md:col-span-2";
  descriptionWrap.textContent = "Keterangan singkat (opsional)";
  const description = document.createElement("textarea");
  description.id = "admstpr_plan_description_input";
  description.name = "description";
  description.rows = 2;
  description.maxLength = MAX_PLAN_DESCRIPTION_LENGTH;
  description.placeholder = "Contoh: Untuk showroom yang baru mulai jualan online.";
  description.value = draft.description ?? "";
  description.className = "min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  descriptionWrap.append(description);

  const durations = durationsEditor(draft, { usedMonths });
  const listingLimit = inputField("admstpr_plan_listing_limit_input", "listing_limit", "Batas listing mobil (kosongkan = tanpa batas)", draft.listing_limit ?? "", "Contoh: 10", "number");
  enableThousandsSeparator(listingLimit.input);
  const staffLimit = inputField("admstpr_plan_staff_limit_input", "staff_limit", "Batas akun staf (0 = fitur staf nonaktif)", draft.staff_limit ?? 0, "Contoh: 3", "number");
  staffLimit.input.min = "0";
  // Fitur staf disembunyikan sampai fiturnya siap dipakai. Kolomnya tetap
  // dikirim (tersembunyi) supaya nilai staff_limit yang sudah ada tidak hilang.
  // Atribut hidden saja kalah oleh kelas "grid" pada pembungkusnya, jadi
  // kelas "hidden" ikut dipasang.
  staffLimit.wrap.hidden = true;
  staffLimit.wrap.classList.add("hidden");
  const status = selectField("admstpr_plan_status_input", "status", "Status", draft.status, [
    ["active", "Aktif"],
    ["inactive", "Nonaktif"],
  ]);

  const recommendedWrap = document.createElement("label");
  recommendedWrap.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  const recommended = document.createElement("input");
  recommended.id = "admstpr_plan_recommended_input";
  recommended.name = "is_recommended";
  recommended.type = "checkbox";
  recommended.checked = Boolean(draft.is_recommended);
  recommended.className = "h-4 w-4 rounded border-[var(--pb-form-border)]";
  recommendedWrap.append(recommended, document.createTextNode("Tandai sebagai \"Rekomendasi\""));

  // Teks label rekomendasi, muncul hanya saat dicentang. Kosong = label
  // bawaan ("Rekomendasi" / "Paling diminati"), lihat utils/planRecommendedLabel.js.
  // Kolomnya hanya disembunyikan, tidak dinonaktifkan, supaya teks yang sudah
  // diisi tidak hilang kalau centangnya dilepas sebentar.
  const recommendedLabelField = inputField(
    "admstpr_plan_recommended_label_input",
    "recommended_label",
    "Teks label rekomendasi",
    normalizeRecommendedLabel(draft.recommended_label),
    "rekomendasi",
  );
  recommendedLabelField.input.maxLength = MAX_RECOMMENDED_LABEL_LENGTH;
  const recommendedLabelHint = textNode("span", "text-[11px] font-medium leading-5 text-gray-500", "Tampil di kartu paket. Kosongkan untuk memakai label bawaan.");
  recommendedLabelHint.id = "admstpr_plan_recommended_label_hint";
  recommendedLabelField.input.setAttribute("aria-describedby", recommendedLabelHint.id);
  // Keterangan di luar <label>, supaya tidak ikut terbaca sebagai nama kolom.
  const recommendedLabelBox = document.createElement("div");
  recommendedLabelBox.id = "admstpr_plan_recommended_label_field";
  recommendedLabelBox.className = "grid gap-1";
  recommendedLabelBox.append(recommendedLabelField.wrap, recommendedLabelHint);
  const syncRecommendedLabel = () => {
    recommendedLabelBox.classList.toggle("hidden", !recommended.checked);
  };
  recommended.addEventListener("change", () => {
    syncRecommendedLabel();
    if (recommended.checked) {
      recommendedLabelField.input.focus();
    }
  });
  syncRecommendedLabel();
  // Baris sendiri di bawah Status & centang, supaya centangnya tetap sejajar
  // dengan kolom Status.
  recommendedLabelBox.classList.add("md:col-span-2");

  // Pilihan "Boleh multi-cabang" disembunyikan dari form; nilai paket yang
  // sudah ada tetap disimpan apa adanya (lihat onSubmit di bawah).
  const marketingLimit = marketingLimitField(draft.marketing_limit);
  const customDomain = customDomainField(draft);
  const addons = addonField(draft);

  const featuresWrap = document.createElement("label");
  featuresWrap.className = "grid gap-1 text-xs font-semibold text-gray-700";
  featuresWrap.textContent = "Daftar fitur (satu per baris)";
  const features = document.createElement("textarea");
  features.id = "admstpr_plan_features_input";
  features.name = "features";
  features.rows = 5;
  features.placeholder = "Contoh:\nListing mobil tanpa batas\nFitur Marketing/Affiliate\nDukungan prioritas";
  features.value = (draft.features ?? []).join("\n");
  features.className = "min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  featuresWrap.append(features);

  const actions = document.createElement("section");
  actions.id = "admstpr_form_actions_section";
  actions.className = "flex w-full shrink-0 flex-wrap items-center justify-between gap-2";
  const left = document.createElement("section");
  left.id = "admstpr_form_destructive_actions_section";
  const right = document.createElement("section");
  right.id = "admstpr_form_primary_actions_section";
  right.className = "ml-auto flex flex-wrap justify-end gap-2";

  if (mode === "edit") {
    const remove = Button({ label: "Hapus", variant: "secondary", disabled: saving, onClick: () => onDelete?.(draft) });
    remove.id = "admstpr_delete_plan_form_button";
    remove.type = "button";
    remove.prepend(createIcon("trash", { className: "h-4 w-4" }));
    left.append(remove);
  }
  const cancel = Button({ label: "Batal", variant: "secondary", disabled: saving, onClick: onCancel });
  cancel.id = "admstpr_cancel_plan_button";
  cancel.type = "button";
  const submit = Button({ label: saving ? "Menyimpan..." : "Simpan Paket", disabled: saving });
  submit.id = "admstpr_save_plan_button";
  submit.type = "submit";
  // Tayang di header modal, jadi di luar <form>.
  submit.setAttribute("form", form.id);
  submit.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  right.append(cancel, submit);
  // HP sempit: Hapus, Batal, dan Simpan tetap muat sebaris.
  [...left.querySelectorAll("button"), cancel, submit].forEach((button) => button.classList.add("max-sm:!px-3"));
  actions.append(left, right);

  // Bidang dikelompokkan per pokok. items-start di tiap kisi: kolom Periode
  // bisa lebih tinggi (jumlah bulan + keterangan), kolom sebelahnya tidak
  // ikut memanjang.
  const column = document.createElement("div");
  column.id = "admstpr_form_fields_section";
  column.className = "grid min-w-0 gap-4";
  column.append(
    bagian("admstpr_form_identity_section", "tag", "Nama & tampilan", "Hanya paket aktif yang bisa dipilih showroom.", kisi(nameBox, status.wrap, displayOrderBox, recommendedWrap, badgeBox, recommendedLabelBox, descriptionWrap)),
    bagian("admstpr_form_price_section", "money", "Harga & durasi", "Durasi utama adalah harga normal paket: selalu dijual, dan harga per bulannya menjadi acuan diskon % dan harga coret otomatis durasi lain.", durations.wrap),
    bagian("admstpr_form_limit_section", "gauge", "Batas paket", "", kisi(listingLimit.wrap, staffLimit.wrap), marketingLimit.wrap, customDomain, addons),
    bagian("admstpr_form_features_section", "list", "Isi paket", "Setiap baris tampil sebagai satu poin bercentang di kartu.", featuresWrap),
  );
  recommendedWrap.classList.add("md:min-h-10", "md:self-end");

  const previewHolder = document.createElement("div");
  const aside = document.createElement("aside");
  aside.id = "admstpr_form_preview_section";
  aside.className = "grid min-w-0 content-start gap-2 lg:sticky lg:top-0";
  aside.append(
    textNode("p", "text-[10px] font-black uppercase tracking-[0.16em] text-gray-500", "Pratinjau kartu"),
    previewHolder,
  );

  const layout = document.createElement("div");
  layout.className = "grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start";
  layout.append(column, aside);
  form.append(layout);

  // Pratinjau dirakit dari pembaca yang sama dengan yang dikirim saat simpan.
  let antre = 0;
  const segarkanPratinjau = () => {
    antre = 0;
    const paket = bacaPaket();
    durations.refresh(paket);
    previewHolder.replaceChildren(AdminMasterPricingCard({ plan: paket, id: "admstpr_form_preview_card" }));
  };
  const jadwalkanPratinjau = () => {
    if (!antre) {
      antre = requestAnimationFrame(segarkanPratinjau);
    }
  };
  // "Tambah durasi"/"Hapus durasi" mengubah isian tanpa event input.
  ["input", "change", "click"].forEach((jenis) => form.addEventListener(jenis, jadwalkanPratinjau));

  function bacaPaket() {
    const formData = new FormData(form);
    const nameValue = String(formData.get("name") ?? "").trim();
    const order = Math.trunc(Number(formData.get("display_order")));
    return {
      ...draft,
      name: nameValue,
      slug: slugify(nameValue),
      description: String(formData.get("description") ?? "").trim(),
      badge: String(formData.get("badge") ?? "").trim(),
      display_order: Number.isFinite(order) ? Math.min(MAX_PLAN_DISPLAY_ORDER, Math.max(0, order)) : 0,
      ...durations.main(),
      additional_billing_options: durations.value(),
      featured_billing_period: durations.featured(),
      features: String(formData.get("features") ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
      is_recommended: formData.get("is_recommended") === "on",
      recommended_label: normalizeRecommendedLabel(formData.get("recommended_label")),
      allows_multi_branch: Boolean(draft.allows_multi_branch),
      marketing_limit: marketingLimit.value(),
      allows_custom_domain: formData.get("allows_custom_domain") === "on",
      allows_listing_addon: formData.get("allows_listing_addon") === "on",
      allows_marketing_addon: formData.get("allows_marketing_addon") === "on",
      listing_limit: (() => {
        const raw = rawNumericValue(formData.get("listing_limit"));
        if (raw === "") {
          return null;
        }
        const n = Math.trunc(Number(raw));
        return Number.isFinite(n) && n > 0 ? n : null;
      })(),
      staff_limit: (() => {
        const n = Math.trunc(Number(formData.get("staff_limit")));
        return Number.isFinite(n) && n > 0 ? n : 0;
      })(),
      status: String(formData.get("status") ?? "active"),
    };
  }

  segarkanPratinjau();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit?.(bacaPaket());
  });

  return titipkanAksiModal(form, actions);
}

function bagian(id, icon, judul, keterangan, ...isi) {
  const section = document.createElement("section");
  section.id = id;
  section.className = "grid min-w-0 gap-4 rounded-[1.25rem] border border-[var(--pb-border)] bg-white p-4";
  const head = document.createElement("header");
  // Tanpa keterangan, judul sejajar tengah dengan ikonnya.
  head.className = `flex min-w-0 gap-3 ${keterangan ? "items-start" : "items-center"}`;
  const chip = document.createElement("span");
  chip.className = "grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e7f3f8] text-[#1e81b0]";
  chip.append(createIcon(icon, { className: "text-xs" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("h3", "text-sm font-black text-gray-950", judul),
    ...(keterangan ? [textNode("p", "text-[11px] leading-5 text-gray-500", keterangan)] : []),
  );
  head.append(chip, copy);
  section.append(head, ...isi);
  return section;
}

function kisi(...isi) {
  const grid = document.createElement("div");
  grid.className = "grid items-start gap-4 md:grid-cols-2";
  grid.append(...isi);
  return grid;
}

/**
 * Harga asli + harga diskon (opsional). Yang disimpan sebagai `price` -- dan
 * ditagihkan ke showroom -- adalah harga diskon kalau diisi, selain itu harga
 * asli. Harga asli disimpan di `original_price` hanya kalau ada diskon, untuk
 * ditampilkan dicoret (utils/planPrice.js). Kalau ada diskon, Admin memilih
 * diskon itu berlaku untuk semua pembayaran atau hanya pembayaran pertama
 * (`discount_first_payment_only`): perpanjangannya lalu memakai harga asli
 * dikurangi `renewal_discount_percent` (ShowroomService::planPricesFor(),
 * PromoRenewalPricing.php), yang dibaca saat tagihan perpanjangan dibuat.
 */
function priceFields(draft, { idPrefix = "admstpr_plan", namePrefix = "" } = {}) {
  const view = planPriceView(draft);
  const original = inputField(
    `${idPrefix}_price_input`,
    `${namePrefix}price`,
    "Harga asli (Rp)",
    view.hasDiscount ? view.originalPrice : (draft.price || ""),
    "Contoh: 1.500.000",
    "number",
  );
  enableThousandsSeparator(original.input);
  const discount = inputField(
    `${idPrefix}_discount_price_input`,
    `${namePrefix}discount_price`,
    "Harga diskon (Rp, opsional)",
    view.hasDiscount ? view.price : "",
    "Kosongkan bila tidak ada diskon",
    "number",
  );
  enableThousandsSeparator(discount.input);

  const scope = selectField(
    `${idPrefix}_discount_scope_input`,
    `${namePrefix}discount_scope`,
    "Harga diskon berlaku untuk",
    view.firstPaymentOnly ? "first" : "all",
    [
      ["all", "Semua pembayaran"],
      ["first", "Pembayaran pertama"],
    ],
  );

  const renewal = percentField(`${idPrefix}_renewal_discount_input`, `${namePrefix}renewal_discount_percent`, "Diskon perpanjangan (%)", draft.renewal_discount_percent);

  const hint = document.createElement("span");
  hint.id = `${idPrefix}_discount_price_hint`;
  hint.className = "block text-[11px] font-medium leading-5 text-gray-500";
  discount.input.setAttribute("aria-describedby", hint.id);
  scope.select.setAttribute("aria-describedby", hint.id);
  renewal.input.setAttribute("aria-describedby", hint.id);

  const discountGroup = document.createElement("div");
  discountGroup.id = `${idPrefix}_discount_field`;
  discountGroup.className = "grid content-start gap-2";
  discountGroup.append(discount.wrap, scope.wrap, renewal.wrap, hint);

  const read = () => {
    const asli = Math.max(0, Number(numericInputValue(original.input)) || 0);
    const raw = numericInputValue(discount.input);
    return { asli, diskon: raw === "" ? null : Math.max(0, Math.trunc(Number(raw)) || 0) };
  };
  const isFirstPaymentOnly = () => scope.select.value === "first";
  // Pilihan berlaku hanya muncul kalau ada diskon yang sah; yang tersembunyi
  // tidak ikut dikirim.
  const showScope = (visible) => {
    scope.wrap.classList.toggle("hidden", !visible);
    scope.select.disabled = !visible;
    const renewalOn = visible && isFirstPaymentOnly();
    renewal.wrap.classList.toggle("hidden", !renewalOn);
    renewal.input.disabled = !renewalOn;
  };
  const sync = () => {
    const { asli, diskon } = read();
    hint.hidden = false;
    if (diskon === null) {
      discount.input.setCustomValidity("");
      showScope(false);
      hint.textContent = "";
      hint.hidden = true;
      return;
    }
    if (diskon >= asli) {
      const message = "Harga diskon harus lebih kecil dari harga asli.";
      discount.input.setCustomValidity(message);
      showScope(false);
      hint.textContent = message;
      return;
    }
    discount.input.setCustomValidity("");
    showScope(true);
    const view = planPriceView({ price: diskon, original_price: asli, discount_first_payment_only: true, renewal_discount_percent: renewal.read() });
    const saving = view.discountPercent >= 1 ? ` (hemat ${view.discountPercent}%)` : "";
    hint.textContent = isFirstPaymentOnly()
      ? `Pembayaran pertama ${formatCurrency(diskon)}${saving}, lalu setiap perpanjangan ${formatCurrency(view.renewalPrice)}${view.renewalDiscountPercent > 0 ? ` (harga asli ${formatCurrency(asli)} dikurangi diskon perpanjangan ${percentText(view.renewalDiscountPercent)}%)` : " (harga asli)"}. Promo ini hanya untuk showroom yang belum pernah membayar paket; yang sudah pernah langsung membayar harga asli. Diskon perpanjangan bisa diganti kapan pun dan berlaku untuk tagihan perpanjangan berikutnya.`
      : `Showroom membayar ${formatCurrency(diskon)}${saving}, juga saat perpanjangan. Harga asli ${formatCurrency(asli)} tampil dicoret di kartu harga.`;
  };
  original.input.addEventListener("input", sync);
  discount.input.addEventListener("input", sync);
  scope.select.addEventListener("change", sync);
  renewal.input.addEventListener("input", sync);
  sync();

  return {
    originalWrap: original.wrap,
    discountWrap: discountGroup,
    value: () => {
      const { asli, diskon } = read();
      return diskon !== null && diskon < asli
        ? {
          price: diskon,
          original_price: asli,
          discount_first_payment_only: isFirstPaymentOnly(),
          renewal_discount_percent: isFirstPaymentOnly() ? renewal.read() : 0,
        }
        : { price: asli, original_price: null, discount_first_payment_only: false, renewal_discount_percent: 0 };
    },
  };
}

/**
 * "Batasi jumlah marketing": kalau dicentang, showroom dengan paket ini hanya
 * bisa punya marketing aktif sebanyak angka di bawahnya (0 = tidak ada).
 * Tidak dicentang = tanpa batas (null). Disalin ke showroom saat memilih paket
 * (selected_plan_marketing_limit) dan ditegakkan di server
 * (AffiliateService::ensureMarketingQuotaAvailable()).
 */
/**
 * "Termasuk Domain Custom": showroom di paket ini bisa memakai domain
 * sendiri. Disalin ke showroom saat memilih paket, jadi mengubahnya hanya
 * berlaku untuk showroom yang memilih paket setelahnya.
 */
function customDomainField(plan) {
  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_custom_domain_field";
  wrap.className = "grid gap-1";
  const label = document.createElement("label");
  label.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  const input = document.createElement("input");
  input.id = "admstpr_plan_custom_domain_input";
  input.name = "allows_custom_domain";
  input.type = "checkbox";
  input.checked = planAllowsCustomDomain(plan);
  input.className = "h-4 w-4 rounded border-[var(--pb-form-border)]";
  label.append(input, document.createTextNode("Termasuk Domain Custom"));
  const hint = document.createElement("span");
  hint.id = "admstpr_plan_custom_domain_hint";
  hint.className = "block pl-6 text-[11px] font-medium leading-5 text-gray-500";
  hint.textContent = "Showroom bisa memakai domain sendiri. Tanpa centang, domainnya tidak bisa didaftarkan dan domain yang sudah aktif berhenti. Perubahan berlaku untuk showroom yang memilih paket ini setelahnya.";
  input.setAttribute("aria-describedby", hint.id);
  wrap.append(label, hint);
  return wrap;
}

/**
 * Paket ini boleh membeli add-on di halaman Langganan. Pilihan add-on dan
 * harganya diatur di bagian "Add-on" Master Harga (utils/planAddons.js).
 */
function addonField(plan) {
  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_addon_field";
  wrap.className = "grid gap-2 rounded-2xl bg-[#f5f8fa] p-3";
  wrap.append(textNode("p", "text-xs font-bold text-gray-800", "Add-on yang bisa dibeli"));
  [
    ["listing", "Bisa beli Add-on Listing", "Hanya untuk paket dengan batas listing."],
    ["marketing", "Bisa beli Add-on Marketing", "Hanya untuk paket yang membatasi jumlah marketing."],
  ].forEach(([type, text, note]) => {
    const label = document.createElement("label");
    label.className = "flex items-start gap-2 text-xs font-semibold text-gray-700";
    const input = document.createElement("input");
    input.id = `admstpr_plan_${type}_addon_input`;
    input.name = `allows_${type}_addon`;
    input.type = "checkbox";
    input.checked = Boolean(plan?.[`allows_${type}_addon`]);
    input.className = "mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--pb-form-border)]";
    const copy = document.createElement("span");
    copy.className = "grid gap-0.5";
    copy.append(document.createTextNode(text), textNode("span", "text-[11px] font-medium leading-5 text-gray-500", note));
    label.append(input, copy);
    wrap.append(label);
  });
  return wrap;
}

function marketingLimitField(limit) {
  const initial = normalizeMarketingLimit(limit);

  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_marketing_limit_field";
  wrap.className = "grid gap-2";

  const toggleWrap = document.createElement("label");
  toggleWrap.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  const toggle = document.createElement("input");
  toggle.id = "admstpr_plan_marketing_limit_enabled_input";
  toggle.name = "marketing_limit_enabled";
  toggle.type = "checkbox";
  toggle.checked = initial !== null;
  toggle.className = "h-4 w-4 rounded border-[var(--pb-form-border)]";
  toggleWrap.append(toggle, document.createTextNode("Batasi jumlah marketing"));

  const countRow = document.createElement("div");
  countRow.className = "grid items-start gap-4 pl-6 md:grid-cols-2";
  const count = inputField(
    "admstpr_plan_marketing_limit_input",
    "marketing_limit",
    `Maksimal marketing aktif (0-${MAX_MARKETING_LIMIT})`,
    initial ?? "",
    "Contoh: 3",
    "number",
  );
  count.input.min = "0";
  count.input.max = String(MAX_MARKETING_LIMIT);
  count.input.step = "1";
  count.input.inputMode = "numeric";
  countRow.append(count.wrap);

  const hint = document.createElement("span");
  hint.id = "admstpr_plan_marketing_limit_hint";
  hint.className = "block pl-6 text-[11px] font-medium leading-5 text-gray-500";
  toggle.setAttribute("aria-describedby", hint.id);
  count.input.setAttribute("aria-describedby", hint.id);

  const readCount = () => {
    const raw = String(count.input.value ?? "").trim();
    if (raw === "") {
      return null;
    }
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 && n <= MAX_MARKETING_LIMIT ? n : null;
  };
  const sync = () => {
    const on = toggle.checked;
    countRow.classList.toggle("hidden", !on);
    // Kolom yang tersembunyi tidak boleh ikut menahan simpan.
    count.input.disabled = !on;
    count.input.required = on;
    if (!on) {
      hint.textContent = "Tanpa batas: showroom dengan paket ini bisa punya marketing aktif sebanyak apa pun.";
      return;
    }
    const n = readCount();
    if (n === null) {
      hint.textContent = `Isi jumlah marketing aktif dari 0 sampai ${MAX_MARKETING_LIMIT}.`;
    } else if (n === 0) {
      hint.textContent = "Showroom dengan paket ini tidak bisa mengaktifkan marketing. Showroom yang sudah memakai paket ini tidak ikut berubah.";
    } else {
      hint.textContent = `Showroom dengan paket ini bisa punya maksimal ${n} marketing aktif. Marketing yang dinonaktifkan tidak dihitung. Showroom yang sudah memakai paket ini tidak ikut berubah.`;
    }
  };
  toggle.addEventListener("change", () => {
    sync();
    if (toggle.checked && count.input.value === "") {
      count.input.focus();
    }
  });
  count.input.addEventListener("input", sync);
  sync();

  wrap.append(toggleWrap, countRow, hint);
  return {
    wrap,
    /** null kalau tidak dibatasi; isian tidak sah ditahan validasi form. */
    value: () => (toggle.checked ? readCount() : null),
  };
}

/**
 * Pilihan periode umum, plus "Jumlah bulan lain" untuk siklus bebas (mis. 2,
 * 18 atau 24 bulan). Teks lama yang dulu diketik bebas dibaca sama seperti
 * server membacanya, lalu disimpan ulang dalam bentuk baku.
 */
function billingPeriodField(period, { idPrefix = "admstpr_plan", namePrefix = "" } = {}) {
  const initialMonths = Math.min(billingCycleMonths(period), MAX_BILLING_CYCLE_MONTHS);
  const preset = BILLING_PERIOD_OPTIONS.find(([value]) => billingCycleMonths(value) === initialMonths);
  const changeListeners = [];

  const wrap = document.createElement("div");
  wrap.id = `${idPrefix}_billing_period_field`;
  wrap.className = "grid content-start gap-2";

  const choice = selectField(
    `${idPrefix}_billing_period_input`,
    `${namePrefix}billing_period`,
    "Periode tagihan",
    preset ? preset[0] : CUSTOM_BILLING_PERIOD,
    [...BILLING_PERIOD_OPTIONS, [CUSTOM_BILLING_PERIOD, "Jumlah bulan lain"]],
  );
  const custom = inputField(
    `${idPrefix}_billing_months_input`,
    `${namePrefix}billing_months`,
    `Jumlah bulan per periode (1-${MAX_BILLING_CYCLE_MONTHS})`,
    initialMonths,
    "Contoh: 18",
    "number",
  );
  custom.input.min = "1";
  custom.input.max = String(MAX_BILLING_CYCLE_MONTHS);
  custom.input.step = "1";
  custom.input.inputMode = "numeric";

  const hint = document.createElement("span");
  hint.id = `${idPrefix}_billing_period_hint`;
  hint.className = "block text-[11px] font-medium leading-5 text-gray-500";
  // Pesan galat (mis. durasi kembar) tampil di bawah kolom, bukan hanya
  // sebagai gelembung bawaan browser saat Simpan ditekan.
  const errorText = document.createElement("span");
  errorText.id = `${idPrefix}_billing_period_error`;
  errorText.className = "hidden text-[11px] font-semibold leading-5 text-[var(--pb-danger)]";
  errorText.setAttribute("role", "alert");
  choice.select.setAttribute("aria-describedby", `${hint.id} ${errorText.id}`);
  custom.input.setAttribute("aria-describedby", `${hint.id} ${errorText.id}`);

  // Durasi yang dipakai showroom: jumlah bulannya tidak bisa diganti.
  let locked = false;
  const lockNote = document.createElement("span");
  lockNote.id = `${idPrefix}_billing_period_lock`;
  lockNote.className = "hidden text-[11px] font-semibold leading-5 text-[#2952a3]";

  const isCustom = () => choice.select.value === CUSTOM_BILLING_PERIOD;
  const readMonths = () => {
    if (!isCustom()) {
      return billingCycleMonths(choice.select.value);
    }
    const n = Math.trunc(Number(custom.input.value));
    return Number.isFinite(n) && n >= 1 && n <= MAX_BILLING_CYCLE_MONTHS ? n : null;
  };
  const sync = () => {
    const customOn = isCustom();
    custom.wrap.classList.toggle("hidden", !customOn);
    // Kolom yang tersembunyi tidak boleh ikut menahan simpan.
    custom.input.disabled = locked || !customOn;
    custom.input.required = customOn && !locked;
    const months = readMonths();
    hint.textContent = months
      ? `Harga paket ditagih ${billingCycleEvery(months)}. Masa aktif ${billingCycleText(months)} dimulai saat pembayaran dikonfirmasi, lalu perpanjangannya juga ${billingCycleEvery(months)}. Showroom yang sudah memakai paket ini tidak ikut berubah.`
      : `Isi jumlah bulan dari 1 sampai ${MAX_BILLING_CYCLE_MONTHS}.`;
  };

  let lastPresetMonths = initialMonths;
  choice.select.addEventListener("change", () => {
    if (isCustom()) {
      // Mulai dari periode yang tadi dipilih, bukan kolom kosong.
      custom.input.value = String(lastPresetMonths);
    } else {
      lastPresetMonths = billingCycleMonths(choice.select.value);
    }
    sync();
    changeListeners.forEach((listener) => listener());
  });
  custom.input.addEventListener("input", () => {
    sync();
    changeListeners.forEach((listener) => listener());
  });
  sync();

  wrap.append(choice.wrap, custom.wrap, lockNote, errorText, hint);
  return {
    wrap,
    /** Kunci jumlah bulan (durasi yang masih dipakai showroom). */
    lock: (message) => {
      locked = true;
      choice.select.disabled = true;
      sync();
      lockNote.textContent = message;
      lockNote.classList.remove("hidden");
    },
    /** Teks baku yang disimpan, mis. "/6 bulan" atau "/tahun". */
    value: () => billingPeriodLabel(readMonths() ?? 1),
    /** Jumlah bulan yang dipilih, atau null kalau isian belum sah. */
    months: () => readMonths(),
    onChange: (listener) => changeListeners.push(listener),
    /** Pesan galat ("" = sah) yang menahan simpan, mis. durasi kembar. */
    setError: (message) => {
      choice.select.setCustomValidity(message);
      custom.input.setCustomValidity(isCustom() ? message : "");
      errorText.textContent = message;
      errorText.classList.toggle("hidden", !message);
    },
  };
}

/**
 * Durasi paket, seperti tabel opsi harga Master Paket appdigital: durasi
 * utama (kolom paket: periode, harga, label, badge) di atas, lalu durasi
 * tambahan (`additional_billing_options`). Tiap durasi tambahan punya label,
 * badge, status aktif, harga nominal atau diskon % dari harga per bulan
 * durasi utama, harga coret (kosong = otomatis), dan promo masa pertama
 * dengan diskon perpanjangannya. Satu durasi aktif menjadi "Unggulan": harga
 * besar di kartu paket. Kolom Hasil memakai pembaca yang sama dengan server
 * (utils/planBillingOptions.js = PlanBillingOptions.php).
 *
 * Durasi yang masih dipakai showroom (`usedMonths`, jumlah bulan -> jumlah
 * showroom) tidak bisa dihapus atau diganti jumlah bulannya: tombol hapusnya
 * menjadi Nonaktifkan. Server juga menolaknya (PricingPlanService.php).
 */
function durationsEditor(draft, { usedMonths = new Map() } = {}) {
  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_durations_section";
  wrap.className = "grid gap-3";
  const featuredMonths = (() => {
    const period = String(draft.featured_billing_period ?? "").trim();
    return period ? billingCycleMonths(period) : null;
  })();

  // Durasi utama
  const mainCard = durationCard("admstpr_plan_main_duration_section");
  const mainTitle = durationHead("Durasi utama");
  mainTitle.chips.append(chip("Selalu dijual", "bg-emerald-50 text-emerald-700"));
  const mainFeatured = featuredRadio("admstpr_plan_main_featured_input", "main", featuredMonths === null || featuredMonths === billingCycleMonths(draft.billing_period));
  mainTitle.side.append(mainFeatured.wrap);
  const mainPeriod = billingPeriodField(draft.billing_period);
  const mainLabel = inputField("admstpr_plan_billing_label_input", "billing_label", "Label (opsional)", draft.billing_label ?? "", defaultBillingOptionLabel(billingCycleMonths(draft.billing_period)));
  mainLabel.input.maxLength = MAX_BILLING_OPTION_LABEL_LENGTH;
  const mainBadge = inputField("admstpr_plan_billing_badge_input", "billing_badge", "Badge (opsional)", draft.billing_badge ?? "", "Contoh: Paling fleksibel");
  mainBadge.input.maxLength = MAX_BILLING_OPTION_BADGE_LENGTH;
  const prices = priceFields(draft);
  const mainResult = resultBox("admstpr_plan_main_duration_result");
  const mainUsed = usedMonths.get(billingCycleMonths(draft.billing_period)) || 0;
  if (mainUsed > 0) {
    mainPeriod.lock(`Dipakai ${mainUsed} showroom: jumlah bulan durasi ini tidak bisa diganti.`);
    mainTitle.chips.append(chip(`Dipakai ${mainUsed} showroom`, "bg-[#eef4ff] text-[#2952a3]"));
  }
  mainCard.append(
    mainTitle.head,
    kisi(mainPeriod.wrap, mainLabel.wrap, prices.originalWrap, prices.discountWrap, mainBadge.wrap),
    mainResult.box,
  );

  // Durasi tambahan
  const list = document.createElement("div");
  list.id = "admstpr_plan_billing_options_list";
  list.className = "grid gap-3";
  const rows = [];
  let nextRowNumber = 1;

  const quick = document.createElement("div");
  quick.id = "admstpr_plan_billing_options_quick_section";
  quick.className = "flex flex-wrap items-center gap-2";
  const limitNote = textNode("p", "hidden w-full text-[11px] font-semibold text-gray-500", `Paling banyak ${MAX_PLAN_BILLING_OPTIONS} durasi per paket, termasuk durasi utama.`);
  limitNote.id = "admstpr_plan_billing_options_limit_text";

  const presentMonths = () => new Set([mainPeriod.months(), ...rows.map((row) => row.period.months())].filter(Boolean));

  const validate = () => {
    const seen = new Map();
    const mainMonths = mainPeriod.months();
    if (mainMonths) {
      seen.set(mainMonths, "durasi utama");
    }
    rows.forEach((row, index) => {
      row.title.textContent = `Durasi tambahan ${index + 1}`;
      const months = row.period.months();
      if (months && seen.has(months)) {
        row.period.setError(`Jumlah bulan ini sama dengan ${seen.get(months)}. Pilih jumlah bulan lain.`);
        return;
      }
      row.period.setError("");
      if (months) {
        seen.set(months, `durasi tambahan ${index + 1}`);
      }
    });
    const full = rows.length + 1 >= MAX_PLAN_BILLING_OPTIONS;
    const present = presentMonths();
    quickButtons.forEach(({ button, months }) => {
      button.disabled = full || present.has(months);
    });
    otherButton.disabled = full;
    limitNote.classList.toggle("hidden", !full);
  };

  const addRow = (option = null) => {
    const number = nextRowNumber++;
    const idPrefix = `admstpr_plan_option_${number}`;
    const namePrefix = `option_${number}_`;
    const isNew = option === null || option.__new === true;
    const draftOption = option ?? { billing_period: "/tahun", price_mode: "percent", discount_percent: 0, status: "active" };
    const initialMonths = billingCycleMonths(draftOption.billing_period);
    const usedHere = isNew ? 0 : usedMonths.get(initialMonths) || 0;

    const card = durationCard(`${idPrefix}_section`);
    const head = durationHead("");
    const statusChip = chip("Nonaktif", "hidden bg-gray-200 text-gray-600");
    head.chips.append(statusChip);
    if (usedHere > 0) {
      head.chips.append(chip(`Dipakai ${usedHere} showroom`, "bg-[#eef4ff] text-[#2952a3]"));
    }
    const remove = Button({ label: usedHere > 0 ? "Nonaktifkan" : "Hapus durasi", variant: "secondary" });
    remove.id = `${idPrefix}_remove_button`;
    remove.type = "button";
    remove.classList.add("min-h-8", "px-3", "text-[11px]");
    remove.prepend(createIcon(usedHere > 0 ? "eyeSlash" : "trash", { className: "h-3.5 w-3.5" }));
    if (usedHere > 0) {
      remove.title = "Durasi ini dipakai showroom, jadi hanya bisa dinonaktifkan.";
    }
    head.side.append(remove);

    const period = billingPeriodField(draftOption.billing_period, { idPrefix, namePrefix });
    if (usedHere > 0) {
      period.lock(`Dipakai ${usedHere} showroom: jumlah bulan durasi ini tidak bisa diganti.`);
    }
    const label = inputField(`${idPrefix}_label_input`, `${namePrefix}label`, "Label (opsional)", draftOption.label ?? "", defaultBillingOptionLabel(initialMonths));
    label.input.maxLength = MAX_BILLING_OPTION_LABEL_LENGTH;
    const badge = inputField(`${idPrefix}_badge_input`, `${namePrefix}badge`, "Badge (opsional)", draftOption.badge ?? "", "Contoh: Hemat 10%");
    badge.input.maxLength = MAX_BILLING_OPTION_BADGE_LENGTH;
    const mode = selectField(`${idPrefix}_price_mode_input`, `${namePrefix}price_mode`, "Cara harga", draftOption.price_mode === "percent" ? "percent" : "nominal", [
      ["percent", "Diskon % dari durasi utama"],
      ["nominal", "Harga nominal"],
    ]);
    const amount = inputField(`${idPrefix}_price_input`, `${namePrefix}price`, "Harga (Rp)", draftOption.price_mode === "percent" ? "" : (draftOption.price || ""), "Contoh: 3.000.000", "number");
    enableThousandsSeparator(amount.input);
    const percent = percentField(`${idPrefix}_discount_percent_input`, `${namePrefix}discount_percent`, "Diskon (%)", draftOption.discount_percent);
    const strike = inputField(`${idPrefix}_original_price_input`, `${namePrefix}original_price`, "Harga coret (Rp, opsional)", draftOption.original_price || "", "Otomatis", "number");
    enableThousandsSeparator(strike.input);

    const active = checkField(`${idPrefix}_active_input`, `${namePrefix}active`, "Aktif: bisa dipilih showroom", draftOption.status !== "inactive");
    const featured = featuredRadio(`${idPrefix}_featured_input`, String(number), featuredMonths !== null && featuredMonths === initialMonths && draftOption.status !== "inactive");
    const promo = checkField(`${idPrefix}_promo_input`, `${namePrefix}promo`, "Promo masa pertama", Boolean(draftOption.discount_first_payment_only));
    const renewal = percentField(`${idPrefix}_renewal_discount_input`, `${namePrefix}renewal_discount_percent`, "Diskon perpanjangan (%)", draftOption.renewal_discount_percent);
    const promoHint = textNode("span", "block text-[11px] font-medium leading-5 text-gray-500", "Harga durasi ini hanya untuk pembayaran pertama showroom yang belum pernah berlangganan. Perpanjangannya harga coret dikurangi diskon perpanjangan; diskon itu bisa diganti kapan pun dan berlaku untuk tagihan perpanjangan berikutnya.");
    promoHint.id = `${idPrefix}_promo_hint`;
    promo.input.setAttribute("aria-describedby", promoHint.id);
    renewal.input.setAttribute("aria-describedby", promoHint.id);
    const promoBox = document.createElement("div");
    promoBox.className = "grid gap-2 md:col-span-2";
    promoBox.append(renewal.wrap, promoHint);

    const toggles = document.createElement("div");
    toggles.className = "flex flex-wrap items-center gap-x-5 gap-y-2 md:col-span-2";
    toggles.append(active.wrap, featured.wrap, promo.wrap);

    const result = resultBox(`${idPrefix}_result`);
    card.append(head.head, kisi(period.wrap, label.wrap, mode.wrap, amount.wrap, percent.wrap, strike.wrap, badge.wrap, toggles, promoBox), result.box);

    const syncMode = () => {
      const percentMode = mode.select.value === "percent";
      amount.wrap.classList.toggle("hidden", percentMode);
      amount.input.disabled = percentMode;
      amount.input.required = !percentMode;
      percent.wrap.classList.toggle("hidden", !percentMode);
      percent.input.disabled = !percentMode;
      percent.input.required = percentMode;
    };
    const syncPromo = () => {
      promoBox.classList.toggle("hidden", !promo.input.checked);
      renewal.input.disabled = !promo.input.checked;
    };
    const syncActive = () => {
      const on = active.input.checked;
      statusChip.classList.toggle("hidden", on);
      card.classList.toggle("opacity-70", !on);
      // Durasi unggulan harus aktif: kembali ke durasi utama.
      featured.input.disabled = !on;
      if (!on && featured.input.checked) {
        mainFeatured.input.checked = true;
      }
      if (usedHere > 0) {
        remove.disabled = !on;
      }
    };
    mode.select.addEventListener("change", () => {
      syncMode();
      (mode.select.value === "percent" ? percent.input : amount.input).focus();
    });
    promo.input.addEventListener("change", syncPromo);
    active.input.addEventListener("change", syncActive);
    syncMode();
    syncPromo();
    syncActive();

    const row = {
      card,
      title: head.title,
      period,
      featured,
      active,
      value: () => {
        const percentMode = mode.select.value === "percent";
        const strikeRaw = numericInputValue(strike.input);
        return {
          billing_period: period.value(),
          label: label.input.value.trim(),
          badge: badge.input.value.trim(),
          status: active.input.checked ? "active" : "inactive",
          price_mode: percentMode ? "percent" : "nominal",
          discount_percent: percentMode ? percent.read() : 0,
          // Harga durasi diskon % dihitung saat disimpan (adminMasterService).
          price: percentMode ? 0 : Math.max(0, Number(numericInputValue(amount.input)) || 0),
          original_price: strikeRaw === "" ? null : Number(strikeRaw),
          discount_first_payment_only: promo.input.checked,
          renewal_discount_percent: promo.input.checked ? renewal.read() : 0,
        };
      },
      refresh: (plan) => {
        const months = period.months();
        const option = months ? planBillingOptions(plan, { includeInactive: true }).find((item) => !item.is_main && item.months === months) : null;
        result.render(option);
        label.input.placeholder = defaultBillingOptionLabel(months || initialMonths);
        const normal = months ? Math.round(mainMonthlyPrice(plan) * months) : 0;
        strike.input.placeholder = normal > 0 ? `Otomatis: ${formatCurrency(normal)}` : "Otomatis";
        const strikeRaw = numericInputValue(strike.input);
        strike.input.setCustomValidity(option && strikeRaw !== "" && Number(strikeRaw) <= option.price
          ? "Harga coret harus lebih tinggi dari harga durasi ini. Kosongkan untuk otomatis."
          : "");
        promo.input.setCustomValidity(option && promo.input.checked && !option.discount_first_payment_only
          ? "Promo masa pertama butuh harga coret yang lebih tinggi dari harga durasi ini."
          : "");
      },
    };
    rows.push(row);
    list.append(card);
    period.onChange(validate);

    remove.addEventListener("click", () => {
      if (usedHere > 0) {
        active.input.checked = false;
        syncActive();
        return;
      }
      rows.splice(rows.indexOf(row), 1);
      card.remove();
      if (featured.input.checked) {
        mainFeatured.input.checked = true;
      }
      validate();
    });

    validate();
    return row;
  };

  const quickButtons = QUICK_DURATIONS.map(([months, text]) => {
    const button = Button({ label: text, variant: "secondary" });
    button.id = `admstpr_plan_billing_options_quick_${months}_button`;
    button.type = "button";
    button.classList.add("!min-h-8", "!px-3", "!text-[11px]");
    button.prepend(createIcon("plus", { className: "h-3 w-3" }));
    button.addEventListener("click", () => {
      const row = addRow({ __new: true, billing_period: billingPeriodLabel(months), price_mode: "percent", discount_percent: 0, status: "active" });
      row.card.querySelector("select")?.focus();
    });
    return { button, months };
  });
  const otherButton = Button({ label: "Durasi lain", variant: "secondary" });
  otherButton.id = "admstpr_plan_billing_options_add_button";
  otherButton.type = "button";
  otherButton.classList.add("!min-h-8", "!px-3", "!text-[11px]");
  otherButton.prepend(createIcon("plus", { className: "h-3 w-3" }));
  otherButton.addEventListener("click", () => {
    const present = presentMonths();
    const months = [12, 24, 3, 6, 2, 18, 36].find((item) => !present.has(item))
      ?? Array.from({ length: MAX_BILLING_CYCLE_MONTHS }, (_, index) => index + 1).find((item) => !present.has(item))
      ?? 12;
    const row = addRow({ __new: true, billing_period: billingPeriodLabel(months), price_mode: "percent", discount_percent: 0, status: "active" });
    row.card.querySelector("select")?.focus();
  });
  quick.append(textNode("span", "text-[11px] font-bold text-gray-600", "Tambah cepat:"), ...quickButtons.map(({ button }) => button), otherButton, limitNote);

  const extrasHead = document.createElement("div");
  extrasHead.className = "grid gap-1";
  extrasHead.append(
    textNode("p", "text-xs font-black text-gray-900", "Durasi lain (opsional)"),
    textNode("p", "text-[11px] font-medium leading-5 text-gray-500", "Diskon % = harga per bulan durasi utama x jumlah bulan, dikurangi diskon. Harga coret kosong = harga normal untuk jumlah bulan itu. Batas listing, marketing, dan isi paket sama untuk semua durasi."),
  );

  (Array.isArray(draft.additional_billing_options) ? draft.additional_billing_options : []).forEach((option) => addRow(option));
  if (!rows.some((row) => row.featured.input.checked)) {
    mainFeatured.input.checked = true;
  }
  mainPeriod.onChange(validate);
  validate();

  wrap.append(mainCard, extrasHead, list, quick);

  return {
    wrap,
    /** Kolom durasi utama di paket. */
    main: () => ({
      ...prices.value(),
      billing_period: mainPeriod.value(),
      billing_label: mainLabel.input.value.trim(),
      billing_badge: mainBadge.input.value.trim(),
    }),
    value: () => rows.map((row) => row.value()),
    /** Periode durasi unggulan; kosong = durasi utama. */
    featured: () => {
      const row = rows.find((item) => item.featured.input.checked && item.active.input.checked);
      return row ? row.period.value() : "";
    },
    refresh: (plan) => {
      const main = planBillingOptions(plan, { includeInactive: true }).find((option) => option.is_main);
      mainResult.render(main);
      mainLabel.input.placeholder = defaultBillingOptionLabel(mainPeriod.months() || 1);
      rows.forEach((row) => row.refresh(plan));
    },
  };
}

function durationCard(id) {
  const card = document.createElement("div");
  card.id = id;
  card.className = "grid gap-3 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-form-input-bg)] p-3 transition-opacity";
  return card;
}

function durationHead(text) {
  const head = document.createElement("div");
  head.className = "flex flex-wrap items-center justify-between gap-2";
  const left = document.createElement("div");
  left.className = "flex min-w-0 flex-wrap items-center gap-1.5";
  const title = textNode("p", "text-xs font-black text-gray-800", text);
  const chips = document.createElement("span");
  chips.className = "flex flex-wrap items-center gap-1.5";
  left.append(title, chips);
  const side = document.createElement("div");
  side.className = "ml-auto flex flex-wrap items-center gap-3";
  head.append(left, side);
  return { head, title, chips, side };
}

function chip(text, className) {
  return textNode("span", `rounded-full px-2 py-0.5 text-[10px] font-bold ${className}`, text);
}

function checkField(id, name, text, checked) {
  const wrap = document.createElement("label");
  wrap.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "checkbox";
  input.checked = Boolean(checked);
  input.className = "h-4 w-4 rounded border-[var(--pb-form-border)]";
  wrap.append(input, document.createTextNode(text));
  return { wrap, input };
}

/** Satu durasi "Unggulan": harga besar di kartu paket. */
function featuredRadio(id, value, checked) {
  const wrap = document.createElement("label");
  wrap.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  wrap.title = "Harga durasi ini tampil paling besar di kartu paket.";
  const input = document.createElement("input");
  input.id = id;
  input.name = "featured_billing";
  input.type = "radio";
  input.value = value;
  input.checked = Boolean(checked);
  input.className = "h-4 w-4 border-[var(--pb-form-border)]";
  wrap.append(input, document.createTextNode("Unggulan di kartu"));
  return { wrap, input };
}

/** Kolom persen 0-100 (dua angka desimal). */
function percentField(id, name, label, value) {
  const field = inputField(id, name, label, Number(value) > 0 ? String(value) : "0", "0", "number");
  field.input.max = "100";
  field.input.step = "0.01";
  field.input.inputMode = "decimal";
  return {
    ...field,
    read: () => {
      const n = Number(String(field.input.value ?? "").replace(",", "."));
      return Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n)) * 100) / 100 : 0;
    },
  };
}

function percentText(value) {
  return String(value).replace(".", ",");
}

/** Kolom dengan keterangan di bawahnya (di luar <label>). */
function hintedField(field, hintId, text) {
  const box = document.createElement("div");
  box.className = "grid gap-1";
  const hint = textNode("span", "text-[11px] font-medium leading-5 text-gray-500", text);
  hint.id = hintId;
  field.input.setAttribute("aria-describedby", hintId);
  box.append(field.wrap, hint);
  return box;
}

/** Kolom "Hasil": harga yang ditagihkan untuk satu durasi. */
function resultBox(id) {
  const box = document.createElement("div");
  box.id = id;
  box.className = "grid gap-0.5 rounded-xl border border-dashed border-[var(--pb-border)] bg-white px-3 py-2 text-[11px] leading-5 text-gray-600";
  box.setAttribute("aria-live", "polite");
  return {
    box,
    render: (option) => {
      if (!option) {
        box.replaceChildren(textNode("span", "", "Lengkapi periode dan harga untuk melihat hasilnya."));
        return;
      }
      const lines = [];
      const first = document.createElement("p");
      first.className = "flex flex-wrap items-baseline gap-x-1";
      first.append(
        textNode("span", "font-bold text-gray-500", "Hasil:"),
        textNode("strong", "text-sm font-black text-gray-900", formatCurrency(option.price)),
        textNode("span", "font-semibold text-gray-500", option.billing_period ?? ""),
      );
      const monthly = monthlyEquivalent(option);
      if (monthly !== null) {
        first.append(textNode("span", "text-gray-500", `(≈ ${formatCurrency(monthly)}/bulan)`));
      }
      lines.push(first);
      if (option.original_price !== null) {
        const hemat = Math.floor(((option.original_price - option.price) / option.original_price) * 100);
        lines.push(textNode("p", "", `Harga coret ${formatCurrency(option.original_price)}${hemat >= 1 ? ` (hemat ${hemat}%)` : ""}`));
      }
      if (option.discount_first_payment_only) {
        lines.push(textNode("p", "", `Hanya pembayaran pertama. Lalu ${formatCurrency(option.renewal_price)} ${option.billing_period ?? ""}${option.renewal_discount_percent > 0 ? ` (diskon ${percentText(option.renewal_discount_percent)}% dari ${formatCurrency(option.original_price)})` : ""}`.trim()));
      }
      if (option.status === "inactive") {
        lines.push(textNode("p", "font-semibold text-gray-500", "Nonaktif: tidak bisa dipilih showroom; yang sudah memakainya tetap berjalan."));
      }
      box.replaceChildren(...lines);
    },
  };
}

function inputField(id, name, label, value, placeholder, type = "text") {
  const wrap = document.createElement("label");
  wrap.className = "grid gap-1 text-xs font-semibold text-gray-700";
  wrap.textContent = label;
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = type;
  if (type === "number") {
    input.min = "0";
  }
  input.value = value ?? "";
  input.placeholder = placeholder;
  input.className = "min-h-11 min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  wrap.append(input);
  return { wrap, input };
}

function selectField(id, name, label, value, options) {
  const wrap = document.createElement("label");
  wrap.className = "grid gap-1 text-xs font-semibold text-gray-700";
  wrap.textContent = label;
  const select = document.createElement("select");
  select.id = id;
  select.name = name;
  select.className = "min-h-11 min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    option.selected = optionValue === value;
    select.append(option);
  });
  wrap.append(select);
  return { wrap, select };
}

function slugify(value) {
  return String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
