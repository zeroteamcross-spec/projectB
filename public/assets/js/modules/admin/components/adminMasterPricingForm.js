import { Button } from "../../../ui/primitives/button.js";
import {
  enablePercentInput,
  enableThousandsSeparator,
  numericInputValue,
  percentInputValue,
  rawNumericValue,
} from "../../../ui/primitives/numericInput.js";
import { titipkanAksiModal } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import {
  adminMasterService,
  MAX_PLAN_BADGE_LENGTH,
  MAX_PLAN_DESCRIPTION_LENGTH,
  MAX_PLAN_DISPLAY_ORDER,
} from "../services/adminMasterService.js";
import { AdminMasterPricingPreview } from "./adminMasterPricingPreview.js";
import { partnerCommissionEditor } from "./adminMasterPricingCommission.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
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
import { planAllowsWaGateway } from "../../../utils/planWaGateway.js";
import {
  MAX_BILLING_OPTION_BADGE_LENGTH,
  MAX_BILLING_OPTION_LABEL_LENGTH,
  MAX_PLAN_BILLING_OPTIONS,
  billingOptionLabel,
  defaultBillingOptionLabel,
  monthlyEquivalent,
  normalPriceFor,
  planBillingOptions,
  planRenewalOptions,
} from "../../../utils/planBillingOptions.js";
import { badgeStatesSaving } from "../../../utils/planPrice.js";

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
  // Komisi Mitra Carlynk paket ini: { rules, loadFailed } (adminPartnerCommissionService).
  commission = null,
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
  enableThousandsSeparator(displayOrder.input, { max: MAX_PLAN_DISPLAY_ORDER });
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

  const durations = durationsEditor(draft, { usedMonths, isNew: !plan });
  const commissionEditor = partnerCommissionEditor(commission ?? { loadFailed: true });
  const listingLimit = inputField("admstpr_plan_listing_limit_input", "listing_limit", "Batas listing mobil (kosongkan = tanpa batas)", draft.listing_limit ?? "", "Contoh: 10", "number");
  enableThousandsSeparator(listingLimit.input);
  const staffLimit = inputField("admstpr_plan_staff_limit_input", "staff_limit", "Batas akun staf (0 = fitur staf nonaktif)", draft.staff_limit ?? 0, "Contoh: 3", "number");
  enableThousandsSeparator(staffLimit.input);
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
  const waGateway = waGatewayField(draft);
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
    bagian("admstpr_form_price_section", "money", "Harga paket & perpanjangan", "Harga normal per bulan menjadi acuan semua harga di paket ini dan tidak tampil.", durations.wrap),
    bagian("admstpr_form_partner_commission_section", "money", "Komisi Mitra Carlynk", "Dibayar sekali ke Mitra, dari pembayaran pertama showroom yang mendaftar lewat link Mitra. Add-on tidak dihitung.", commissionEditor.wrap),
    bagian("admstpr_form_limit_section", "gauge", "Batas paket", "", kisi(listingLimit.wrap, staffLimit.wrap), marketingLimit.wrap, customDomain, waGateway, addons),
    bagian("admstpr_form_features_section", "list", "Isi paket", "Setiap baris tampil sebagai satu poin bercentang di kartu.", featuresWrap),
  );
  recommendedWrap.classList.add("md:min-h-10", "md:self-end");

  const previewHolder = document.createElement("div");
  const aside = document.createElement("aside");
  aside.id = "admstpr_form_preview_section";
  aside.className = "grid min-w-0 content-start gap-2 lg:sticky lg:top-0";
  aside.append(
    textNode("p", "text-[10px] font-black uppercase tracking-[0.16em] text-gray-500", "Pratinjau kartu"),
    textNode("p", "text-[11px] leading-5 text-gray-500", "Sama dengan kartu di halaman harga carlynk.id."),
    previewHolder,
  );

  const layout = document.createElement("div");
  // Kolom pratinjau selebar kartu asli di HP, supaya baris harganya sama.
  layout.className = "grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start";
  layout.append(column, aside);
  form.append(layout);

  // Pratinjau dirakit dari pembaca yang sama dengan yang dikirim saat simpan.
  let antre = 0;
  const segarkanPratinjau = () => {
    antre = 0;
    const paket = bacaPaket();
    const badgeChanged = durations.refresh(paket);
    const finalPlan = badgeChanged ? bacaPaket() : paket;
    commissionEditor.refresh(finalPlan);
    previewHolder.replaceChildren(AdminMasterPricingPreview({ plan: finalPlan, id: "admstpr_form_preview_card" }));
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
    const orderRaw = rawNumericValue(formData.get("display_order"));
    const order = orderRaw === "" ? 0 : Math.trunc(Number(orderRaw));
    return {
      ...draft,
      name: nameValue,
      slug: slugify(nameValue),
      description: String(formData.get("description") ?? "").trim(),
      badge: String(formData.get("badge") ?? "").trim(),
      display_order: Number.isFinite(order) ? Math.min(MAX_PLAN_DISPLAY_ORDER, Math.max(0, order)) : 0,
      ...durations.main(),
      additional_billing_options: durations.value(),
      renewal_billing_options: durations.renewals(),
      featured_billing_period: durations.featured(),
      features: String(formData.get("features") ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
      is_recommended: formData.get("is_recommended") === "on",
      recommended_label: normalizeRecommendedLabel(formData.get("recommended_label")),
      allows_multi_branch: Boolean(draft.allows_multi_branch),
      marketing_limit: marketingLimit.value(),
      allows_custom_domain: formData.get("allows_custom_domain") === "on",
      allows_wa_gateway: formData.get("allows_wa_gateway") === "on",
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
        const n = Math.trunc(Number(rawNumericValue(formData.get("staff_limit"))));
        return Number.isFinite(n) && n > 0 ? n : 0;
      })(),
      status: String(formData.get("status") ?? "active"),
    };
  }

  segarkanPratinjau();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Komisi Mitra ikut disimpan sesudah paketnya (null = tidak diubah).
    onSubmit?.(bacaPaket(), commissionEditor.rows());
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
 * "Termasuk WA Gateway" (2026-12-28): showroom di paket ini bisa
 * menyambungkan nomor WhatsApp sendiri untuk notifikasi alur transaksi.
 * Berbeda dengan Domain Custom, berlaku langsung untuk semua showroom di
 * paket ini (tidak disalin ke showroom).
 */
function waGatewayField(plan) {
  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_wa_gateway_field";
  wrap.className = "grid gap-1";
  const label = document.createElement("label");
  label.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  const input = document.createElement("input");
  input.id = "admstpr_plan_wa_gateway_input";
  input.name = "allows_wa_gateway";
  input.type = "checkbox";
  input.checked = planAllowsWaGateway(plan);
  input.className = "h-4 w-4 rounded border-[var(--pb-form-border)]";
  label.append(input, document.createTextNode("Termasuk WA Gateway"));
  const hint = document.createElement("span");
  hint.id = "admstpr_plan_wa_gateway_hint";
  hint.className = "block pl-6 text-[11px] font-medium leading-5 text-gray-500";
  hint.textContent = "Showroom bisa menyambungkan nomor WhatsApp sendiri untuk notifikasi alur transaksi. Perubahan langsung berlaku untuk semua showroom di paket ini.";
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
  enableThousandsSeparator(count.input, { max: MAX_MARKETING_LIMIT });
  countRow.append(count.wrap);

  const hint = document.createElement("span");
  hint.id = "admstpr_plan_marketing_limit_hint";
  hint.className = "block pl-6 text-[11px] font-medium leading-5 text-gray-500";
  toggle.setAttribute("aria-describedby", hint.id);
  count.input.setAttribute("aria-describedby", hint.id);

  const readCount = () => {
    const raw = numericInputValue(count.input);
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
      hint.textContent = "Showroom dengan paket ini tidak bisa mengaktifkan marketing.";
    } else {
      hint.textContent = `Showroom dengan paket ini bisa punya maksimal ${n} marketing aktif. Marketing yang dinonaktifkan tidak dihitung.`;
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
function billingPeriodField(period, {
  idPrefix = "admstpr_plan",
  namePrefix = "",
  label = "Periode tagihan",
  describe = (months) => `Harga paket ditagih ${billingCycleEvery(months)}. Masa aktif ${billingCycleText(months)} dimulai saat pembayaran dikonfirmasi, lalu perpanjangannya juga ${billingCycleEvery(months)}.`,
} = {}) {
  const initialMonths = Math.min(billingCycleMonths(period), MAX_BILLING_CYCLE_MONTHS);
  const preset = BILLING_PERIOD_OPTIONS.find(([value]) => billingCycleMonths(value) === initialMonths);
  const changeListeners = [];

  const wrap = document.createElement("div");
  wrap.id = `${idPrefix}_billing_period_field`;
  wrap.className = "grid content-start gap-2";

  const choice = selectField(
    `${idPrefix}_billing_period_input`,
    `${namePrefix}billing_period`,
    label,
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
  enableThousandsSeparator(custom.input);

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
    const raw = numericInputValue(custom.input);
    const n = raw === "" ? NaN : Math.trunc(Number(raw));
    return Number.isFinite(n) && n >= 1 && n <= MAX_BILLING_CYCLE_MONTHS ? n : null;
  };
  // Galat dari luar (mis. durasi kembar) didahulukan; jumlah bulan di luar
  // 1-batas juga menahan simpan.
  let externalError = "";
  const applyValidity = () => {
    const rangeError = isCustom() && !locked && numericInputValue(custom.input) !== "" && readMonths() === null
      ? `Isi jumlah bulan dari 1 sampai ${MAX_BILLING_CYCLE_MONTHS}.`
      : "";
    custom.input.setCustomValidity(isCustom() ? (externalError || rangeError) : "");
  };
  const sync = () => {
    const customOn = isCustom();
    custom.wrap.classList.toggle("hidden", !customOn);
    // Kolom yang tersembunyi tidak boleh ikut menahan simpan.
    custom.input.disabled = locked || !customOn;
    custom.input.required = customOn && !locked;
    const months = readMonths();
    hint.textContent = months
      ? describe(months)
      : `Isi jumlah bulan dari 1 sampai ${MAX_BILLING_CYCLE_MONTHS}.`;
    applyValidity();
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
      externalError = message;
      applyValidity();
      errorText.textContent = message;
      errorText.classList.toggle("hidden", !message);
    },
  };
}

/**
 * "Harga normal", "Opsi harga paket", dan "Opsi harga perpanjangan".
 *
 * Harga normal (kolom paket `price`, selalu `billing_period` "/bulan")
 * hanya acuan: tidak tampil dan tidak dijual selama ada opsi harga aktif.
 * Semua harga paket dihitung darinya: diskon %, harga coret otomatis, dan
 * harga perpanjangan.
 *
 * Opsi harga paket (`additional_billing_options`) adalah yang dipilih dan
 * dibayar showroom saat pertama berlangganan. Tiap opsi punya durasi, label,
 * harga (diskon % dari harga normal atau nominal), harga coret (kosong =
 * otomatis), badge, status aktif, dan satu opsi "Utama" (tampil di kartu
 * paket).
 *
 * Opsi harga perpanjangan (`renewal_billing_options`), untuk setiap tagihan
 * setelah pembayaran pertama, berdiri sendiri: bawaannya satu kartu per opsi
 * harga paket (kartu baru ikut muncul saat opsi harga paket ditambah), dan
 * bisa ditambah durasi yang hanya untuk perpanjangan. Tiap kartu punya
 * durasi, label, badge, status aktif, dan harga: dicentang "Harga
 * perpanjangan khusus" = diskon % dari harga normal x durasi atau nominal
 * total; tidak dicentang = harga normal x durasi. Kartu yang sudah tersimpan
 * tidak bisa dihapus, hanya dinonaktifkan (showroom yang sedang memakainya
 * tetap berjalan). Kolom Hasil memakai pembaca yang sama dengan server
 * (utils/planBillingOptions.js = PlanBillingOptions.php).
 *
 * Paket lama tanpa opsi harga dibuka dengan satu opsi berisi harga lamanya,
 * jadi menyimpannya tidak mengubah harga yang dibayar showroom.
 *
 * Opsi yang masih dipakai showroom (`usedMonths`, jumlah bulan -> jumlah
 * showroom) tidak bisa dihapus atau diganti durasinya: tombol hapusnya
 * menjadi Nonaktifkan. Server juga menolaknya (PricingPlanService.php).
 */
function durationsEditor(draft, { usedMonths = new Map(), isNew = false } = {}) {
  const start = startingPriceOptions(draft, isNew);
  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_durations_section";
  wrap.className = "grid gap-3";

  // Harga normal: selalu per bulan.
  const normalCard = durationCard("admstpr_plan_normal_price_section");
  const normalTitle = durationHead("Harga normal");
  normalTitle.chips.append(chip("Acuan, tidak tampil", "bg-[#e7f3f8] text-[#16688f]"));
  const normalPrice = inputField("admstpr_plan_price_input", "price", "Harga normal per bulan (Rp)", start.normalPrice || "", "Contoh: 500.000", "number");
  enableThousandsSeparator(normalPrice.input);
  normalPrice.input.required = true;
  const normalNote = textNode("p", "rounded-xl border border-dashed border-[var(--pb-border)] bg-white px-3 py-2 text-[11px] font-medium leading-5 text-gray-600", "");
  normalNote.id = "admstpr_plan_normal_price_note";
  normalNote.setAttribute("aria-live", "polite");
  // Paket lama dengan harga normal selain per bulan dibuka dalam harga per
  // bulannya dan disimpan per bulan.
  const legacyNote = start.legacyNormal
    ? `Sebelumnya ${formatCurrency(start.legacyNormal.price)} ${start.legacyNormal.period}, disimpan sebagai harga per bulan.`
    : "";
  normalCard.append(normalTitle.head, kisi(normalPrice.wrap), normalNote);

  // Opsi harga paket
  const list = document.createElement("div");
  list.id = "admstpr_plan_billing_options_list";
  list.className = "grid gap-3";
  const empty = textNode("p", "rounded-xl border border-dashed border-[var(--pb-border)] bg-white px-3 py-2 text-[11px] font-medium leading-5 text-gray-500", "Belum ada opsi harga: showroom membayar harga normal per bulan. Tambah opsi dengan tombol di bawah.");
  empty.id = "admstpr_plan_billing_options_empty_text";

  // Opsi harga perpanjangan: daftar sendiri, bawaannya satu per opsi harga.
  const renewalList = document.createElement("div");
  renewalList.id = "admstpr_plan_renewal_options_list";
  renewalList.className = "grid gap-3";
  const renewalEmpty = textNode("p", "rounded-xl border border-dashed border-[var(--pb-border)] bg-white px-3 py-2 text-[11px] font-medium leading-5 text-gray-500", "Belum ada opsi perpanjangan: perpanjangan memakai harga normal per bulan.");
  renewalEmpty.id = "admstpr_plan_renewal_options_empty_text";
  const rows = [];
  let nextRowNumber = 1;
  const renewalRows = [];
  let nextRenewalNumber = 1;
  // Kartu perpanjangan baru dibuat setelah isian awal selesai dibaca.
  let renewalReady = false;

  const quick = document.createElement("div");
  quick.id = "admstpr_plan_billing_options_quick_section";
  quick.className = "flex flex-wrap items-center gap-2";
  const limitNote = textNode("p", "hidden w-full text-[11px] font-semibold text-gray-500", `Paling banyak ${MAX_PLAN_BILLING_OPTIONS} opsi harga per paket.`);
  limitNote.id = "admstpr_plan_billing_options_limit_text";

  const presentMonths = () => new Set(rows.map((row) => row.period.months()).filter(Boolean));

  // Tepat satu opsi aktif menjadi Utama (kalau ada opsi aktif).
  const ensureFeatured = () => {
    const activeRows = rows.filter((row) => row.active.input.checked);
    if (activeRows.length && !activeRows.some((row) => row.featured.input.checked)) {
      activeRows[0].featured.input.checked = true;
    }
    rows.forEach((row) => row.syncFeatured());
  };

  const validate = () => {
    const seen = new Map();
    rows.forEach((row, index) => {
      row.title.textContent = `Opsi harga ${index + 1}`;
      const months = row.period.months();
      if (months && seen.has(months)) {
        row.period.setError(`Durasinya sama dengan opsi harga ${seen.get(months)}. Pilih durasi lain.`);
        return;
      }
      row.period.setError("");
      if (months) {
        seen.set(months, index + 1);
      }
    });
    const full = rows.length >= MAX_PLAN_BILLING_OPTIONS;
    const present = presentMonths();
    quickButtons.forEach(({ button, months }) => {
      button.disabled = full || present.has(months);
    });
    otherButton.disabled = full;
    limitNote.classList.toggle("hidden", !full);
    empty.classList.toggle("hidden", rows.length > 0);
    ensureFeatured();
    syncRenewalRows();
  };

  const addRow = (option, { featured = false } = {}) => {
    const number = nextRowNumber++;
    const idPrefix = `admstpr_plan_option_${number}`;
    const namePrefix = `option_${number}_`;
    const isNewRow = option.__new === true;
    const initialMonths = billingCycleMonths(option.billing_period);
    const usedHere = isNewRow ? 0 : usedMonths.get(initialMonths) || 0;

    const card = durationCard(`${idPrefix}_section`);
    const head = durationHead("");
    const mainChip = chip("Utama", "hidden bg-[#e3f1f3] text-[#0b5c68]");
    const statusChip = chip("Nonaktif", "hidden bg-gray-200 text-gray-600");
    head.chips.append(mainChip, statusChip);
    if (usedHere > 0) {
      head.chips.append(chip(`Dipakai ${usedHere} showroom`, "bg-[#eef4ff] text-[#2952a3]"));
    }
    const remove = Button({ label: usedHere > 0 ? "Nonaktifkan" : "Hapus opsi", variant: "secondary" });
    remove.id = `${idPrefix}_remove_button`;
    remove.type = "button";
    remove.classList.add("min-h-8", "px-3", "text-[11px]");
    remove.prepend(createIcon(usedHere > 0 ? "eyeSlash" : "trash", { className: "h-3.5 w-3.5" }));
    if (usedHere > 0) {
      remove.title = "Opsi ini dipakai showroom, jadi hanya bisa dinonaktifkan.";
    }
    head.side.append(remove);

    const period = billingPeriodField(option.billing_period, {
      idPrefix,
      namePrefix,
      label: "Durasi",
      describe: (months) => `Ditagih ${billingCycleEvery(months)}.`,
    });
    if (usedHere > 0) {
      period.lock(`Dipakai ${usedHere} showroom: durasi opsi ini tidak bisa diganti.`);
    }
    const label = inputField(`${idPrefix}_label_input`, `${namePrefix}label`, "Label (opsional)", option.label ?? "", defaultBillingOptionLabel(initialMonths));
    label.input.maxLength = MAX_BILLING_OPTION_LABEL_LENGTH;
    const mode = selectField(`${idPrefix}_price_mode_input`, `${namePrefix}price_mode`, "Harga", option.price_mode === "nominal" ? "nominal" : "percent", [
      ["percent", "Diskon % dari harga normal"],
      ["nominal", "Nominal (total untuk durasinya)"],
    ]);
    const amount = inputField(`${idPrefix}_price_input`, `${namePrefix}price`, "Harga total (Rp)", option.price_mode === "nominal" ? (option.price || "") : "", "Contoh: 3.000.000", "number");
    enableThousandsSeparator(amount.input);
    const percent = percentField(`${idPrefix}_discount_percent_input`, `${namePrefix}discount_percent`, "Diskon (%)", option.discount_percent);
    const strike = inputField(`${idPrefix}_original_price_input`, `${namePrefix}original_price`, "Harga coret (Rp, opsional)", option.original_price || "", "Otomatis", "number");
    enableThousandsSeparator(strike.input);
    const badge = inputField(`${idPrefix}_badge_input`, `${namePrefix}badge`, "Badge (opsional)", option.badge ?? "", "Contoh: Hemat 10%");
    badge.input.maxLength = MAX_BILLING_OPTION_BADGE_LENGTH;
    // Badge otomatis: mengikuti besar hemat opsi ini setiap kali angkanya
    // berubah, selama isinya kosong atau masih teks otomatis terakhir.
    // Saat form dibuka badge tidak diubah, jadi menyimpan paket tanpa
    // mengubah diskon tidak mengubah badge yang sudah ada.
    let lastAutoBadge = null;
    let autoBadge = true;
    badge.input.addEventListener("input", () => {
      const current = badge.input.value.trim();
      autoBadge = current === "" || current === lastAutoBadge;
    });

    const active = checkField(`${idPrefix}_active_input`, `${namePrefix}active`, "Aktif: bisa dipilih showroom", option.status !== "inactive");
    const featuredInput = featuredRadio(`${idPrefix}_featured_input`, String(number), featured && option.status !== "inactive");
    const toggles = document.createElement("div");
    toggles.className = "flex flex-wrap items-center gap-x-5 gap-y-2 md:col-span-2";
    toggles.append(active.wrap, featuredInput.wrap);

    const result = resultBox(`${idPrefix}_result`);
    card.append(head.head, kisi(period.wrap, label.wrap, mode.wrap, amount.wrap, percent.wrap, strike.wrap, badge.wrap, toggles), result.box);

    const syncMode = () => {
      const percentMode = mode.select.value === "percent";
      amount.wrap.classList.toggle("hidden", percentMode);
      amount.input.disabled = percentMode;
      amount.input.required = !percentMode;
      percent.wrap.classList.toggle("hidden", !percentMode);
      percent.input.disabled = !percentMode;
      percent.input.required = percentMode;
    };
    const syncActive = () => {
      const on = active.input.checked;
      statusChip.classList.toggle("hidden", on);
      card.classList.toggle("opacity-70", !on);
      featuredInput.input.disabled = !on;
      if (!on) {
        featuredInput.input.checked = false;
      }
      if (usedHere > 0) {
        remove.disabled = !on;
      }
    };
    mode.select.addEventListener("change", () => {
      syncMode();
      (mode.select.value === "percent" ? percent.input : amount.input).focus();
    });
    active.input.addEventListener("change", () => {
      syncActive();
      ensureFeatured();
    });
    featuredInput.input.addEventListener("change", () => rows.forEach((item) => item.syncFeatured()));
    syncMode();
    syncActive();

    const row = {
      card,
      title: head.title,
      period,
      featured: featuredInput,
      active,
      syncFeatured: () => mainChip.classList.toggle("hidden", !(featuredInput.input.checked && active.input.checked)),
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
          // Harga opsi diskon % dihitung saat disimpan (adminMasterService).
          price: percentMode ? 0 : Math.max(0, Number(numericInputValue(amount.input)) || 0),
          original_price: strikeRaw === "" ? null : Number(strikeRaw),
        };
      },
      /** true kalau badge otomatisnya baru saja diganti. */
      refresh: (plan, readOption) => {
        const months = period.months();
        const found = months ? readOption(months) : null;
        const saving = mode.select.value === "percent"
          ? percent.read()
          : (found?.original_price && found.price > 0 ? Math.floor(((found.original_price - found.price) / found.original_price) * 100) : 0);
        const autoText = saving > 0 ? `Hemat ${percentText(saving)}%` : "";
        let badgeChanged = false;
        if (lastAutoBadge === null) {
          const current = badge.input.value.trim();
          autoBadge = current === "" || current === autoText;
        } else if (autoText !== lastAutoBadge && autoBadge && badge.input.value.trim() !== autoText) {
          badge.input.value = autoText;
          badgeChanged = true;
        }
        lastAutoBadge = autoText;
        result.render(found ? { ...found, status: active.input.checked ? "active" : "inactive" } : null);
        label.input.placeholder = defaultBillingOptionLabel(months || initialMonths);
        const normal = months ? normalPriceFor(plan, months) : 0;
        strike.input.placeholder = normal > 0 ? `Otomatis: ${formatCurrency(normal)}` : "Otomatis";
        const strikeRaw = numericInputValue(strike.input);
        strike.input.setCustomValidity(found && strikeRaw !== "" && Number(strikeRaw) <= found.price
          ? "Harga coret harus lebih tinggi dari harga opsi ini. Kosongkan untuk otomatis."
          : "");
        return badgeChanged;
      },
    };
    rows.push(row);
    list.append(card);
    period.onChange(validate);

    remove.addEventListener("click", () => {
      if (usedHere > 0) {
        active.input.checked = false;
        syncActive();
        ensureFeatured();
        return;
      }
      rows.splice(rows.indexOf(row), 1);
      card.remove();
      validate();
    });

    validate();
    return row;
  };

  const newOption = (months) => ({ __new: true, billing_period: billingPeriodLabel(months), price_mode: "percent", discount_percent: 0, status: "active" });
  const quickButtons = QUICK_DURATIONS.map(([months, text]) => {
    const button = Button({ label: text, variant: "secondary" });
    button.id = `admstpr_plan_billing_options_quick_${months}_button`;
    button.type = "button";
    button.classList.add("!min-h-8", "!px-3", "!text-[11px]");
    button.prepend(createIcon("plus", { className: "h-3 w-3" }));
    button.addEventListener("click", () => {
      const row = addRow(newOption(months));
      row.card.querySelector("select")?.focus();
    });
    return { button, months };
  });
  const otherButton = Button({ label: "Opsi lain / promo", variant: "secondary" });
  otherButton.id = "admstpr_plan_billing_options_add_button";
  otherButton.type = "button";
  otherButton.classList.add("!min-h-8", "!px-3", "!text-[11px]");
  otherButton.prepend(createIcon("plus", { className: "h-3 w-3" }));
  otherButton.addEventListener("click", () => {
    const present = presentMonths();
    const months = [3, 12, 6, 24, 2, 18, 36].find((item) => !present.has(item))
      ?? Array.from({ length: MAX_BILLING_CYCLE_MONTHS }, (_, index) => index + 1).find((item) => !present.has(item))
      ?? 3;
    const row = addRow(newOption(months));
    row.card.querySelector("select")?.focus();
  });
  quick.append(textNode("span", "text-[11px] font-bold text-gray-600", "Tambah cepat:"), ...quickButtons.map(({ button }) => button), otherButton, limitNote);

  // Kartu opsi harga perpanjangan. `linkedTo`: opsi harga paket yang
  // membuatnya (kartu baru bawaan); kartu itu ikut durasi opsi harganya dan
  // hilang bersamanya sampai Admin mengubah isinya.
  const addRenewalRow = (option, { isNew = false, linkedTo = null } = {}) => {
    const number = nextRenewalNumber++;
    const idPrefix = `admstpr_plan_renewal_${number}`;
    const namePrefix = `renewal_${number}_`;
    const initialMonths = billingCycleMonths(option.billing_period);
    const usedHere = isNew ? 0 : usedMonths.get(initialMonths) || 0;

    const card = durationCard(`${idPrefix}_section`);
    const head = durationHead("");
    const onlyChip = chip("Khusus perpanjangan", "hidden bg-[#fff4e5] text-[#b45309]");
    const statusChip = chip("Nonaktif", "hidden bg-gray-200 text-gray-600");
    head.chips.append(onlyChip, statusChip);
    if (usedHere > 0) {
      head.chips.append(chip(`Dipakai ${usedHere} showroom`, "bg-[#eef4ff] text-[#2952a3]"));
    }
    // Hanya kartu baru di luar durasi opsi harga yang bisa dihapus; kartu
    // tersimpan cukup dinonaktifkan.
    const remove = Button({ label: "Hapus opsi", variant: "secondary" });
    remove.id = `${idPrefix}_remove_button`;
    remove.type = "button";
    remove.classList.add("hidden", "min-h-8", "px-3", "text-[11px]");
    remove.prepend(createIcon("trash", { className: "h-3.5 w-3.5" }));
    head.side.append(remove);

    const period = billingPeriodField(option.billing_period, {
      idPrefix,
      namePrefix,
      label: "Durasi",
      describe: (months) => `Ditagih ${billingCycleEvery(months)} setelah pembayaran pertama.`,
    });
    if (usedHere > 0) {
      period.lock(`Dipakai ${usedHere} showroom: durasi opsi ini tidak bisa diganti.`);
    }
    const label = inputField(`${idPrefix}_label_input`, `${namePrefix}label`, "Label (opsional)", option.label ?? "", defaultBillingOptionLabel(initialMonths));
    label.input.maxLength = MAX_BILLING_OPTION_LABEL_LENGTH;
    const badge = inputField(`${idPrefix}_badge_input`, `${namePrefix}badge`, "Badge (opsional)", option.badge ?? "", "Contoh: Promo perpanjangan");
    badge.input.maxLength = MAX_BILLING_OPTION_BADGE_LENGTH;
    // Badge otomatis "Hemat X%", aturannya sama dengan opsi harga paket.
    let lastAutoBadge = null;
    let autoBadge = true;
    badge.input.addEventListener("input", () => {
      const current = badge.input.value.trim();
      autoBadge = current === "" || current === lastAutoBadge;
    });

    const special = option.price_mode === "percent" || option.price_mode === "nominal";
    const nominalStart = option.price_mode === "nominal";
    const promo = checkField(`${idPrefix}_promo_input`, `${namePrefix}promo`, "Harga perpanjangan khusus", special);
    const mode = selectField(`${idPrefix}_price_mode_input`, `${namePrefix}price_mode`, "Harga perpanjangan", nominalStart ? "nominal" : "percent", [
      ["percent", "Diskon % dari harga normal"],
      ["nominal", "Nominal (total untuk durasinya)"],
    ]);
    const percent = percentField(`${idPrefix}_discount_input`, `${namePrefix}discount_percent`, "Diskon perpanjangan (%)", option.price_mode === "percent" ? option.discount_percent : 0);
    const amount = inputField(`${idPrefix}_price_input`, `${namePrefix}price`, "Harga perpanjangan total (Rp)", nominalStart && Number(option.price) > 0 ? option.price : "", "Contoh: 1.200.000", "number");
    enableThousandsSeparator(amount.input);
    const fields = kisi(mode.wrap, percent.wrap, amount.wrap);
    fields.id = `${idPrefix}_price_fields`;
    const active = checkField(`${idPrefix}_active_input`, `${namePrefix}active`, "Aktif: bisa dipilih saat perpanjangan", option.status !== "inactive");
    const result = renewalResultBox(`${idPrefix}_result`);
    card.append(head.head, kisi(period.wrap, label.wrap, badge.wrap), promo.wrap, fields, active.wrap, result.box);

    const syncPrice = () => {
      const on = promo.input.checked;
      const nominal = mode.select.value === "nominal";
      // Tidak dicentang: hanya centang dan Hasil (harga normal x durasi).
      fields.classList.toggle("hidden", !on);
      mode.select.disabled = !on;
      percent.wrap.classList.toggle("hidden", nominal);
      percent.input.disabled = !on || nominal;
      amount.wrap.classList.toggle("hidden", !nominal);
      amount.input.disabled = !on || !nominal;
      amount.input.required = on && nominal;
    };
    const priceInput = () => (mode.select.value === "nominal" ? amount.input : percent.input);
    const syncActive = () => {
      const on = active.input.checked;
      statusChip.classList.toggle("hidden", on);
      card.classList.toggle("opacity-70", !on);
    };
    promo.input.addEventListener("change", () => {
      syncPrice();
      if (promo.input.checked) {
        priceInput().focus();
        priceInput().select();
      }
    });
    mode.select.addEventListener("change", () => {
      syncPrice();
      priceInput().focus();
    });
    active.input.addEventListener("change", syncActive);
    syncPrice();
    syncActive();

    const row = {
      card,
      period,
      onlyChip,
      remove,
      isNew,
      linkedTo,
      value: () => {
        const on = promo.input.checked;
        const nominal = on && mode.select.value === "nominal";
        const raw = Math.round(Number(numericInputValue(amount.input)) || 0);
        return {
          billing_period: period.value(),
          label: label.input.value.trim(),
          badge: badge.input.value.trim(),
          status: active.input.checked ? "active" : "inactive",
          price_mode: !on ? "normal" : nominal ? "nominal" : "percent",
          discount_percent: on && !nominal ? percent.read() : 0,
          price: nominal && raw > 0 ? raw : null,
        };
      },
      /** true kalau badge otomatisnya baru saja diganti. */
      refresh: (plan, readRenewal) => {
        const months = period.months();
        const found = months ? readRenewal(months) : null;
        const base = found?.renewal_base_price ?? 0;
        const saving = found && base > 0 && found.renewal_price < base
          ? Math.floor(((base - found.renewal_price) / base) * 100)
          : 0;
        const autoText = saving > 0 ? `Hemat ${percentText(saving)}%` : "";
        let badgeChanged = false;
        if (lastAutoBadge === null) {
          const current = badge.input.value.trim();
          autoBadge = current === "" || current === autoText;
        } else if (autoText !== lastAutoBadge && autoBadge && badge.input.value.trim() !== autoText) {
          badge.input.value = autoText;
          badgeChanged = true;
        }
        lastAutoBadge = autoText;
        head.title.textContent = billingOptionLabel({ label: label.input.value, months: months || initialMonths });
        label.input.placeholder = defaultBillingOptionLabel(months || initialMonths);
        const normal = months ? normalPriceFor(plan, months) : 0;
        amount.input.placeholder = normal > 0 ? `Harga normal: ${formatCurrency(normal)}` : "Contoh: 1.200.000";
        result.render(found ? { ...found, status: active.input.checked ? "active" : "inactive" } : null);
        return badgeChanged;
      },
    };
    // Diubah Admin: tidak lagi mengikuti opsi harga paket yang membuatnya.
    ["input", "change"].forEach((jenis) => card.addEventListener(jenis, (event) => {
      if (event.isTrusted) {
        row.linkedTo = null;
      }
    }));
    renewalRows.push(row);
    renewalList.append(card);
    period.onChange(validateRenewals);
    remove.addEventListener("click", () => {
      removeRenewalRow(row);
      validateRenewals();
    });
    return row;
  };

  const removeRenewalRow = (row) => {
    renewalRows.splice(renewalRows.indexOf(row), 1);
    row.card.remove();
  };

  const validateRenewals = () => {
    const packageMonths = presentMonths();
    const seen = new Map();
    renewalRows.forEach((row, index) => {
      const months = row.period.months();
      const duplicate = Boolean(months) && seen.has(months);
      row.period.setError(duplicate ? `Durasinya sama dengan opsi perpanjangan ${seen.get(months)}. Pilih durasi lain.` : "");
      if (months && !duplicate) {
        seen.set(months, index + 1);
      }
      row.onlyChip.classList.toggle("hidden", !months || packageMonths.has(months));
      // Kartu pertama untuk durasi opsi harga harus ada; kartu tersimpan
      // cukup dinonaktifkan.
      row.remove.classList.toggle("hidden", !row.isNew || (Boolean(months) && !duplicate && packageMonths.has(months)));
    });
    const full = renewalRows.length >= MAX_PLAN_BILLING_OPTIONS;
    renewalQuickButtons.forEach(({ button, months }) => {
      button.disabled = full || seen.has(months);
    });
    renewalOtherButton.disabled = full;
    renewalLimitNote.classList.toggle("hidden", !full);
    renewalEmpty.classList.toggle("hidden", renewalRows.length > 0);
  };

  // Setiap durasi opsi harga punya kartu perpanjangan; kartu bawaan ikut
  // durasi opsi harganya.
  const syncRenewalRows = () => {
    if (!renewalReady) {
      return;
    }
    [...renewalRows].forEach((row) => {
      if (row.linkedTo && (!rows.includes(row.linkedTo) || row.linkedTo.period.months() !== row.period.months())) {
        removeRenewalRow(row);
      }
    });
    const covered = new Set(renewalRows.map((row) => row.period.months()).filter(Boolean));
    rows.forEach((packageRow) => {
      const months = packageRow.period.months();
      if (months && !covered.has(months) && renewalRows.length < MAX_PLAN_BILLING_OPTIONS) {
        covered.add(months);
        addRenewalRow(newRenewal(months), { isNew: true, linkedTo: packageRow });
      }
    });
    validateRenewals();
  };

  const newRenewal = (months) => ({ billing_period: billingPeriodLabel(months), price_mode: "normal", status: "active" });
  const renewalQuick = document.createElement("div");
  renewalQuick.id = "admstpr_plan_renewal_options_quick_section";
  renewalQuick.className = "flex flex-wrap items-center gap-2";
  const renewalLimitNote = textNode("p", "hidden w-full text-[11px] font-semibold text-gray-500", `Paling banyak ${MAX_PLAN_BILLING_OPTIONS} opsi perpanjangan per paket.`);
  renewalLimitNote.id = "admstpr_plan_renewal_options_limit_text";
  const addRenewal = (months) => {
    const row = addRenewalRow(newRenewal(months), { isNew: true });
    validateRenewals();
    row.card.querySelector("select")?.focus();
  };
  const renewalQuickButtons = QUICK_DURATIONS.map(([months, text]) => {
    const button = Button({ label: text, variant: "secondary" });
    button.id = `admstpr_plan_renewal_options_quick_${months}_button`;
    button.type = "button";
    button.classList.add("!min-h-8", "!px-3", "!text-[11px]");
    button.prepend(createIcon("plus", { className: "h-3 w-3" }));
    button.addEventListener("click", () => addRenewal(months));
    return { button, months };
  });
  const renewalOtherButton = Button({ label: "Durasi lain", variant: "secondary" });
  renewalOtherButton.id = "admstpr_plan_renewal_options_add_button";
  renewalOtherButton.type = "button";
  renewalOtherButton.classList.add("!min-h-8", "!px-3", "!text-[11px]");
  renewalOtherButton.prepend(createIcon("plus", { className: "h-3 w-3" }));
  renewalOtherButton.addEventListener("click", () => {
    const present = new Set(renewalRows.map((row) => row.period.months()).filter(Boolean));
    const months = [3, 12, 6, 24, 2, 18, 36].find((item) => !present.has(item))
      ?? Array.from({ length: MAX_BILLING_CYCLE_MONTHS }, (_, index) => index + 1).find((item) => !present.has(item))
      ?? 3;
    addRenewal(months);
  });
  renewalQuick.append(textNode("span", "text-[11px] font-bold text-gray-600", "Tambah cepat:"), ...renewalQuickButtons.map(({ button }) => button), renewalOtherButton, renewalLimitNote);

  const optionsHead = priceGroupHead("admstpr_plan_billing_options_head", "Opsi harga paket", "Pembayaran pertama", "Dipilih dan dibayar showroom saat pertama berlangganan. Harga coret kosong = harga normal × durasi. Batas listing, marketing, dan isi paket sama untuk semua opsi.");
  const renewalOptionsHead = priceGroupHead("admstpr_plan_renewal_options_head", "Opsi harga perpanjangan", "Tagihan berikutnya", "Tagihan setelah pembayaran pertama. Bawaannya satu per opsi harga paket, bisa ditambah. Tanpa harga khusus = harga normal × durasi.");
  renewalOptionsHead.classList.add("mt-2");

  // Durasi harga normal lama (selain per bulan) yang masih dipakai showroom
  // dan tidak tertampung opsi harga mana pun ikut sebagai opsi nonaktif
  // dengan harga lamanya, supaya showroom itu tetap berjalan.
  const startOptions = [...start.options];
  const legacyMonths = start.legacyNormal ? billingCycleMonths(start.legacyNormal.period) : 0;
  if (legacyMonths && (usedMonths.get(legacyMonths) || 0) > 0
    && !startOptions.some((option) => billingCycleMonths(option?.billing_period) === legacyMonths)) {
    startOptions.push({ billing_period: start.legacyNormal.period, price_mode: "nominal", price: start.legacyNormal.price, status: "inactive" });
  }
  startOptions.forEach((option, index) => addRow(option, { featured: index === start.featuredIndex }));
  // Opsi perpanjangan tersimpan, lalu durasi opsi harga tersimpan yang belum
  // punya (paket sebelum daftar ini: harga perpanjangan opsi itu sendiri).
  const covered = new Set();
  const initialRenewals = [];
  (Array.isArray(draft.renewal_billing_options) ? draft.renewal_billing_options : []).forEach((option) => {
    const months = billingCycleMonths(option?.billing_period);
    if (!String(option?.billing_period ?? "").trim() || covered.has(months)) {
      return;
    }
    covered.add(months);
    initialRenewals.push(option);
  });
  startOptions.forEach((option) => {
    const months = billingCycleMonths(option?.billing_period);
    if (option?.__new || covered.has(months)) {
      return;
    }
    covered.add(months);
    initialRenewals.push(renewalFromPriceOption(option));
  });
  initialRenewals.forEach((option) => addRenewalRow(option));
  renewalReady = true;
  validate();

  wrap.append(normalCard, optionsHead, empty, list, quick, renewalOptionsHead, renewalEmpty, renewalList, renewalQuick);

  return {
    wrap,
    /** Kolom harga normal di paket; kolom lama harga normal dikosongkan. */
    main: () => ({
      price: Math.max(0, Number(numericInputValue(normalPrice.input)) || 0),
      billing_period: "/bulan",
      original_price: null,
      discount_first_payment_only: false,
      renewal_discount_percent: 0,
      billing_label: "",
      billing_badge: "",
    }),
    value: () => rows.map((row) => row.value()),
    /** Opsi harga perpanjangan (`renewal_billing_options`). */
    renewals: () => renewalRows.map((row) => row.value()),
    /** Periode opsi utama; kosong = tidak ada opsi aktif. */
    featured: () => {
      const row = rows.find((item) => item.featured.input.checked && item.active.input.checked);
      return row ? row.period.value() : "";
    },
    refresh: (plan) => {
      const sold = planBillingOptions(plan).some((option) => option.is_main);
      normalNote.textContent = [
        legacyNote,
        sold ? "Belum ada opsi harga aktif, jadi showroom membayar harga normal ini." : "",
      ].filter(Boolean).join(" ");
      normalNote.classList.toggle("hidden", normalNote.textContent === "");
      // Setiap opsi dibaca sebagai aktif, supaya opsi nonaktif juga punya hasil.
      const forced = planBillingOptions({
        ...plan,
        additional_billing_options: (plan.additional_billing_options ?? []).map((option) => ({ ...option, status: "active" })),
      }, { includeInactive: true }).filter((option) => !option.is_main);
      const readOption = (months) => forced.find((option) => option.months === months) ?? null;
      const forcedRenewals = planRenewalOptions({
        ...plan,
        renewal_billing_options: (plan.renewal_billing_options ?? []).map((option) => ({ ...option, status: "active" })),
      }, { includeInactive: true });
      const readRenewal = (months) => forcedRenewals.find((renewal) => renewal.months === months) ?? null;
      // true kalau ada badge otomatis yang berubah (pratinjau perlu dibaca ulang).
      return [
        ...rows.map((row) => row.refresh(plan, readOption)),
        ...renewalRows.map((row) => row.refresh(plan, readRenewal)),
      ].some(Boolean);
    },
  };
}

/**
 * Opsi perpanjangan dari kolom perpanjangan satu opsi harga (paket yang
 * belum punya `renewal_billing_options`). Badge hemat milik harga
 * pembayaran pertama tidak ikut.
 */
function renewalFromPriceOption(option) {
  const nominal = option?.renewal_price_mode === "nominal" && Number(option?.renewal_nominal_price) > 0;
  const special = Boolean(option?.discount_first_payment_only);
  const badge = String(option?.badge ?? "").trim();
  return {
    billing_period: option?.billing_period,
    label: option?.label ?? "",
    badge: badge && !badgeStatesSaving(badge) ? badge : "",
    status: option?.status === "inactive" ? "inactive" : "active",
    price_mode: !special ? "normal" : nominal ? "nominal" : "percent",
    discount_percent: special && !nominal ? option?.renewal_discount_percent ?? 0 : 0,
    price: special && nominal ? option.renewal_nominal_price : null,
  };
}

/**
 * Isi awal Harga normal (per bulan) dan Opsi harga. Paket baru: satu opsi
 * Bulanan (diskon 0%). Paket lama tanpa opsi harga: harga lamanya menjadi
 * satu opsi, dan harga normalnya harga biasa paket itu (harga asli kalau
 * promo pembayaran pertama), supaya harga yang dibayar showroom tidak
 * berubah. Harga normal lama selain per bulan dibuka dalam harga per
 * bulannya (`legacyNormal` = harga dan periode lamanya).
 */
function startingPriceOptions(draft, isNew) {
  const extras = Array.isArray(draft.additional_billing_options) ? draft.additional_billing_options : [];
  const price = Math.max(0, Number(draft.price) || 0);
  const original = Number(draft.original_price) > price ? Number(draft.original_price) : null;
  const promo = original !== null && Boolean(draft.discount_first_payment_only);
  const normalTotal = promo ? original : price;
  const normalPeriod = String(draft.billing_period ?? "").trim() || "/bulan";
  const normalMonths = Math.max(1, billingCycleMonths(normalPeriod) || 1);
  const normalPrice = normalMonths === 1 ? normalTotal : Math.round(normalTotal / normalMonths);
  const legacyNormal = normalMonths === 1 || isNew ? null : { price: normalTotal, period: normalPeriod };

  if (extras.length) {
    const featuredPeriod = String(draft.featured_billing_period ?? "").trim();
    const featuredMonths = featuredPeriod ? billingCycleMonths(featuredPeriod) : null;
    const featuredIndex = extras.findIndex((option) => option?.status !== "inactive" && featuredMonths !== null && billingCycleMonths(option?.billing_period) === featuredMonths);
    return { normalPrice, legacyNormal, options: extras, featuredIndex };
  }
  if (isNew) {
    return { normalPrice: price, legacyNormal: null, options: [{ __new: true, billing_period: "/bulan", price_mode: "percent", discount_percent: 0, status: "active" }], featuredIndex: 0 };
  }
  // Harga lama per bulan bisa dihitung dari harga normal (diskon 0%); periode
  // lain disimpan sebagai nominal supaya harganya tetap sama persis.
  const plain = !promo && original === null && normalMonths === 1;
  return {
    normalPrice,
    legacyNormal,
    options: [plain
      ? { billing_period: normalPeriod, label: draft.billing_label ?? "", badge: draft.billing_badge ?? "", price_mode: "percent", discount_percent: 0, status: "active" }
      : {
        billing_period: normalPeriod,
        label: draft.billing_label ?? "",
        badge: draft.billing_badge ?? "",
        price_mode: "nominal",
        price,
        original_price: promo ? null : original,
        discount_first_payment_only: promo,
        renewal_discount_percent: promo ? draft.renewal_discount_percent : 0,
        status: "active",
      }],
    featuredIndex: 0,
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

/** Judul bagian harga: "Opsi harga paket" dan "Opsi harga perpanjangan". */
function priceGroupHead(id, title, tag, text) {
  const head = document.createElement("div");
  head.id = id;
  head.className = "grid gap-1";
  const line = document.createElement("p");
  line.className = "flex flex-wrap items-center gap-1.5";
  line.append(textNode("span", "text-xs font-black text-gray-900", title), chip(tag, "bg-[#e3f1f3] text-[#0b5c68]"));
  head.append(line, textNode("p", "text-[11px] font-medium leading-5 text-gray-500", text));
  return head;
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

/** Satu opsi "Utama": harganya tampil di kartu paket. */
function featuredRadio(id, value, checked) {
  const wrap = document.createElement("label");
  wrap.className = "flex items-center gap-2 text-xs font-semibold text-gray-700";
  wrap.title = "Harga opsi ini tampil di kartu paket.";
  const input = document.createElement("input");
  input.id = id;
  input.name = "featured_billing";
  input.type = "radio";
  input.value = value;
  input.checked = Boolean(checked);
  input.className = "h-4 w-4 border-[var(--pb-form-border)]";
  wrap.append(input, document.createTextNode("Utama: tampil di kartu paket"));
  return { wrap, input };
}

/** Kolom persen 0-100 (dua angka desimal). */
function percentField(id, name, label, value) {
  const field = inputField(id, name, label, Number(value) > 0 ? String(value) : "0", "0");
  enablePercentInput(field.input);
  return {
    ...field,
    read: () => Math.round(Math.min(100, Math.max(0, percentInputValue(field.input))) * 100) / 100,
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
      if (option.status === "inactive") {
        lines.push(textNode("p", "font-semibold text-gray-500", "Nonaktif: tidak bisa dipilih showroom; yang sudah memakainya tetap berjalan."));
      }
      box.replaceChildren(...lines);
    },
  };
}

/** Kolom "Hasil" opsi harga perpanjangan: setiap tagihan setelah pembayaran pertama. */
function renewalResultBox(id) {
  const box = document.createElement("div");
  box.id = id;
  box.className = "grid gap-0.5 rounded-xl border border-dashed border-[var(--pb-border)] bg-white px-3 py-2 text-[11px] leading-5 text-gray-600";
  box.setAttribute("aria-live", "polite");
  return {
    box,
    render: (option) => {
      if (!option) {
        box.replaceChildren(textNode("span", "", "Lengkapi durasi dan harga normal untuk melihat hasilnya."));
        return;
      }
      const first = document.createElement("p");
      first.className = "flex flex-wrap items-baseline gap-x-1";
      first.append(
        textNode("span", "font-bold text-gray-500", "Hasil:"),
        textNode("strong", "text-sm font-black text-gray-900", formatCurrency(option.renewal_price)),
        textNode("span", "font-semibold text-gray-500", option.billing_period ?? ""),
      );
      const monthly = monthlyEquivalent({ months: option.months, price: option.renewal_price });
      if (monthly !== null) {
        first.append(textNode("span", "text-gray-500", `(≈ ${formatCurrency(monthly)}/bulan)`));
      }
      const lines = [first];
      if (option.renewal_base_price !== null) {
        const base = formatCurrency(option.renewal_base_price);
        lines.push(textNode("p", "", option.price_mode === "normal"
          ? `Harga normal × durasi (${base}).`
          : option.price_mode === "nominal"
            ? `Nominal. Harga normal × durasi ${base}.`
            : `Harga normal ${base}, diskon ${percentText(option.discount_percent)}%.`));
      }
      if (option.status === "inactive") {
        lines.push(textNode("p", "font-semibold text-gray-500", "Nonaktif: tidak bisa dipilih lagi; showroom yang sedang memakainya tetap ditagih harga ini."));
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
