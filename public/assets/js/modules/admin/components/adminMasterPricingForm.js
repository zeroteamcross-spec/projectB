import { Button } from "../../../ui/primitives/button.js";
import { enableThousandsSeparator, numericInputValue, rawNumericValue } from "../../../ui/primitives/numericInput.js";
import { titipkanAksiModal } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminMasterService } from "../services/adminMasterService.js";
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

export function AdminMasterPricingForm({
  plan = null,
  mode = "create",
  saving = false,
  onSubmit = null,
  onDelete = null,
  onCancel = null,
} = {}) {
  const draft = plan ? { ...plan } : adminMasterService.createEmptyPlan();
  const form = document.createElement("form");
  form.id = "admstpr_plan_form_section";
  form.className = "grid gap-5";
  form.dataset.ds = "admin.master.pricing.form";

  const name = inputField("admstpr_plan_name_input", "name", "Nama paket", draft.name, "Contoh: Pro");
  name.wrap.classList.add("md:col-span-2");
  const prices = priceFields(draft);
  const billingPeriod = billingPeriodField(draft.billing_period);
  const billingOptions = additionalBillingOptionsField(draft.additional_billing_options, billingPeriod);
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
    bagian("admstpr_form_identity_section", "tag", "Nama & tampilan", "Hanya paket aktif yang bisa dipilih showroom.", kisi(name.wrap, status.wrap, recommendedWrap, recommendedLabelBox)),
    bagian("admstpr_form_price_section", "money", "Harga & durasi", "Harga yang dibayar showroom untuk setiap periode langganan.", kisi(prices.originalWrap, prices.discountWrap, billingPeriod.wrap), billingOptions.wrap),
    bagian("admstpr_form_limit_section", "gauge", "Batas paket", "Berlaku sama untuk semua durasi paket ini.", kisi(listingLimit.wrap, staffLimit.wrap), marketingLimit.wrap, customDomain, addons),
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
    textNode("p", "text-[11px] leading-5 text-gray-500", "Berubah mengikuti isian. Tersimpan setelah menekan Simpan Paket."),
  );

  const layout = document.createElement("div");
  layout.className = "grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start";
  layout.append(column, aside);
  form.append(layout);

  // Pratinjau dirakit dari pembaca yang sama dengan yang dikirim saat simpan.
  let antre = 0;
  const segarkanPratinjau = () => {
    antre = 0;
    previewHolder.replaceChildren(AdminMasterPricingCard({ plan: bacaPaket(), id: "admstpr_form_preview_card" }));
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
    return {
      ...draft,
      name: nameValue,
      slug: slugify(nameValue),
      ...prices.value(),
      billing_period: billingPeriod.value(),
      additional_billing_options: billingOptions.value(),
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
  head.className = "flex min-w-0 items-start gap-3";
  const chip = document.createElement("span");
  chip.className = "grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e7f3f8] text-[#1e81b0]";
  chip.append(createIcon(icon, { className: "text-xs" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("h3", "text-sm font-black text-gray-950", judul),
    textNode("p", "text-[11px] leading-5 text-gray-500", keterangan),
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
 * (ShowroomService::planPricesFor()).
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

  const hint = document.createElement("span");
  hint.id = `${idPrefix}_discount_price_hint`;
  hint.className = "block text-[11px] font-medium leading-5 text-gray-500";
  discount.input.setAttribute("aria-describedby", hint.id);
  scope.select.setAttribute("aria-describedby", hint.id);

  const discountGroup = document.createElement("div");
  discountGroup.id = `${idPrefix}_discount_field`;
  discountGroup.className = "grid content-start gap-2";
  discountGroup.append(discount.wrap, scope.wrap, hint);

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
  };
  const sync = () => {
    const { asli, diskon } = read();
    if (diskon === null) {
      discount.input.setCustomValidity("");
      showScope(false);
      hint.textContent = "Tanpa diskon, showroom membayar harga asli.";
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
    const { discountPercent } = planPriceView({ price: diskon, original_price: asli });
    const saving = discountPercent >= 1 ? ` (hemat ${discountPercent}%)` : "";
    hint.textContent = isFirstPaymentOnly()
      ? `Pembayaran pertama ${formatCurrency(diskon)}${saving}, lalu setiap perpanjangan otomatis ${formatCurrency(asli)}. Promo ini hanya untuk showroom yang belum pernah membayar paket; yang sudah pernah langsung membayar harga asli.`
      : `Showroom membayar ${formatCurrency(diskon)}${saving}, juga saat perpanjangan. Harga asli ${formatCurrency(asli)} tampil dicoret di kartu harga.`;
  };
  original.input.addEventListener("input", sync);
  discount.input.addEventListener("input", sync);
  scope.select.addEventListener("change", sync);
  sync();

  return {
    originalWrap: original.wrap,
    discountWrap: discountGroup,
    value: () => {
      const { asli, diskon } = read();
      return diskon !== null && diskon < asli
        ? { price: diskon, original_price: asli, discount_first_payment_only: isFirstPaymentOnly() }
        : { price: asli, original_price: null, discount_first_payment_only: false };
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
  const hint = textNode("p", "text-[11px] font-medium leading-5 text-gray-500", "Pilihan jumlah dan harga add-on diatur di bagian Add-on, di bawah daftar paket.");
  hint.id = "admstpr_plan_addon_hint";
  wrap.append(hint);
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
    custom.input.disabled = !customOn;
    custom.input.required = customOn;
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

  wrap.append(choice.wrap, custom.wrap, errorText, hint);
  return {
    wrap,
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
 * "Pilihan durasi lain": durasi tambahan paket ini, mis. Tahunan di samping
 * durasi utama Bulanan, masing-masing dengan harga sendiri. Showroom memilih
 * salah satunya saat mendaftar atau mengganti paket. Batas listing,
 * marketing dan isi paket sama untuk semua durasi. Disimpan di
 * `additional_billing_options` (utils/planBillingOptions.js); server memakai
 * aturan yang sama untuk harga yang ditagihkan (PlanBillingOptions.php).
 */
function additionalBillingOptionsField(options = [], mainPeriod) {
  const wrap = document.createElement("section");
  wrap.id = "admstpr_plan_billing_options_section";
  wrap.className = "grid gap-3 rounded-[1.25rem] border border-[var(--pb-border)] bg-white/70 p-4";

  const heading = document.createElement("div");
  heading.className = "grid gap-1";
  heading.append(
    textNode("p", "text-xs font-black text-gray-900", "Pilihan durasi lain (opsional)"),
    textNode("p", "text-[11px] font-medium leading-5 text-gray-500", "Tambahkan durasi lain dengan harga sendiri, misalnya Tahunan di samping Bulanan. Showroom memilih salah satu durasi saat mendaftar atau mengganti paket. Batas listing, marketing, dan isi paket sama untuk semua durasi."),
  );

  const list = document.createElement("div");
  list.id = "admstpr_plan_billing_options_list";
  list.className = "grid gap-3";

  const rows = [];
  let nextRowNumber = 1;

  const validate = () => {
    const mainMonths = mainPeriod.months();
    const seen = new Map();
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
  };

  const addRow = (option = null) => {
    const number = nextRowNumber++;
    const idPrefix = `admstpr_plan_option_${number}`;
    const namePrefix = `option_${number}_`;
    // Durasi baru dimulai dari Tahunan: pilihan tambahan yang paling umum.
    const draftOption = option ?? { billing_period: "/tahun", price: "", original_price: null, discount_first_payment_only: false };

    const card = document.createElement("div");
    card.id = `${idPrefix}_section`;
    card.className = "grid gap-3 rounded-[1rem] border border-[var(--pb-border)] bg-[var(--pb-form-input-bg)] p-3";

    const head = document.createElement("div");
    head.className = "flex items-center justify-between gap-2";
    const title = textNode("p", "text-xs font-black text-gray-800", "");
    const remove = Button({ label: "Hapus durasi", variant: "secondary" });
    remove.id = `${idPrefix}_remove_button`;
    remove.type = "button";
    remove.classList.add("min-h-8", "px-3", "text-[11px]");
    remove.prepend(createIcon("trash", { className: "h-3.5 w-3.5" }));
    head.append(title, remove);

    const grid = document.createElement("div");
    grid.className = "grid items-start gap-4 md:grid-cols-2";
    const period = billingPeriodField(draftOption.billing_period, { idPrefix, namePrefix });
    const prices = priceFields(draftOption, { idPrefix, namePrefix });
    prices.originalWrap.querySelector("input")?.setAttribute("required", "");
    grid.append(period.wrap, prices.originalWrap, prices.discountWrap);

    card.append(head, grid);
    const row = { card, title, period, prices };
    rows.push(row);
    list.append(card);
    period.onChange(validate);

    remove.addEventListener("click", () => {
      rows.splice(rows.indexOf(row), 1);
      card.remove();
      validate();
    });

    validate();
    return row;
  };

  const add = Button({ label: "Tambah durasi", variant: "secondary" });
  add.id = "admstpr_plan_billing_options_add_button";
  add.type = "button";
  add.classList.add("w-fit");
  add.addEventListener("click", () => {
    const row = addRow();
    row.period.wrap.querySelector("select")?.focus();
  });

  (Array.isArray(options) ? options : []).forEach((option) => addRow(option));
  mainPeriod.onChange(validate);

  wrap.append(heading, list, add);
  return {
    wrap,
    value: () => rows.map((row) => ({
      billing_period: row.period.value(),
      ...row.prices.value(),
    })),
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
