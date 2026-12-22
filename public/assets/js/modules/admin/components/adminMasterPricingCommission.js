import { enablePercentInput, enableThousandsSeparator, percentInputValue, rawNumericValue } from "../../../ui/primitives/numericInput.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { billingOptionLabel, planBillingOptions } from "../../../utils/planBillingOptions.js";

const FIELD_CLASS = "min-h-11 min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 py-2.5 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Bagian "Komisi Mitra Carlynk" di formulir paket Master Harga: satu komisi
 * (persen dari harga, atau rupiah) untuk setiap pilihan harga yang dijual.
 * Komisi dibayar sekali, dari pembayaran pertama showroom yang datang lewat
 * link Mitra; pilihan harga tanpa komisi tidak memberi komisi.
 *
 * Pilihan harga dikenali dari jumlah bulannya, sama seperti di server
 * (partner_commission_rules: plan_id + billing_months). Pilihan nonaktif
 * hanya tampil kalau sudah punya komisi, supaya bisa dihapus.
 *
 * rows() = null bila komisi gagal dimuat: formulir tidak mengirim komisi,
 * supaya komisi yang sudah ada tidak tertimpa kosong.
 */
export function partnerCommissionEditor({ rules = [], loadFailed = false } = {}) {
  const values = new Map();
  (Array.isArray(rules) ? rules : []).forEach((rule) => {
    const months = Math.trunc(Number(rule?.billing_months));
    if (months > 0 && (rule.commission_type === "percent" || rule.commission_type === "flat")) {
      values.set(months, { type: rule.commission_type, value: String(rule.commission_value ?? "") });
    }
  });
  const saved = new Set(values.keys());

  const wrap = document.createElement("div");
  wrap.id = "admstpr_plan_commission_section";
  wrap.className = "grid min-w-0 gap-3";
  let shown = [];

  if (loadFailed) {
    const note = text("p", "rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-800", "Komisi Mitra belum bisa dimuat. Muat ulang halaman untuk mengubahnya. Menyimpan paket sekarang tidak mengubah komisi yang sudah ada.");
    note.id = "admstpr_plan_commission_load_error";
    wrap.append(note);
    return { wrap, refresh() {}, rows: () => null };
  }

  const list = document.createElement("div");
  list.id = "admstpr_plan_commission_list";
  list.className = "grid min-w-0 gap-2";
  wrap.append(list);

  function refresh(plan) {
    const active = planBillingOptions(plan);
    const inactiveWithCommission = planBillingOptions(plan, { includeInactive: true })
      .filter((option) => option.status !== "active" && saved.has(option.months) && !active.some((item) => item.months === option.months));
    const options = [...active, ...inactiveWithCommission];
    const key = options.map((option) => `${option.months}:${option.price}:${option.status}:${option.label ?? ""}`).join("|");
    if (key === list.dataset.key) {
      return;
    }
    list.dataset.key = key;
    shown = options.map((option) => option.months);
    if (!options.length) {
      list.replaceChildren(text("p", "text-[11px] leading-5 text-gray-500", "Tambahkan harga paket dulu untuk mengatur komisinya."));
      return;
    }
    list.replaceChildren(...options.map((option) => row(option)));
  }

  function row(option) {
    const months = option.months;
    const box = document.createElement("div");
    box.id = `admstpr_plan_commission_${months}_row`;
    box.className = "grid min-w-0 gap-2 rounded-2xl border border-[var(--pb-border)] bg-white p-3 sm:grid-cols-[minmax(0,1fr)_10rem_10rem] sm:items-end";

    const title = document.createElement("div");
    title.className = "grid min-w-0 gap-0.5";
    title.append(
      text("p", "text-xs font-bold text-gray-900", billingOptionLabel(option)),
      text("p", "text-[11px] text-gray-500", `Harga ${formatCurrency(option.price)}${option.billing_period ? ` ${option.billing_period}` : ""}${option.status !== "active" ? " · tidak dijual lagi" : ""}`),
    );

    const typeWrap = document.createElement("label");
    typeWrap.className = "grid gap-1 text-[11px] font-semibold text-gray-700";
    typeWrap.textContent = "Jenis komisi";
    const type = document.createElement("select");
    type.id = `admstpr_plan_commission_${months}_type_input`;
    type.className = FIELD_CLASS;
    [["", "Tanpa komisi"], ["percent", "Persen dari harga"], ["flat", "Rupiah"]].forEach(([value, label]) => {
      const item = document.createElement("option");
      item.value = value;
      item.textContent = label;
      item.selected = (values.get(months)?.type ?? "") === value;
      type.append(item);
    });
    typeWrap.append(type);

    const valueBox = document.createElement("div");
    valueBox.className = "grid gap-1";
    const hint = text("p", "text-[11px] font-semibold leading-5 text-gray-600 sm:col-span-3", "");
    hint.id = `admstpr_plan_commission_${months}_hint`;
    hint.setAttribute("aria-live", "polite");

    const paintValue = () => {
      const current = values.get(months) ?? { type: "", value: "" };
      const label = document.createElement("label");
      label.className = "grid gap-1 text-[11px] font-semibold text-gray-700";
      label.textContent = current.type === "percent" ? "Besar komisi (%)" : "Besar komisi (Rp)";
      const input = document.createElement("input");
      input.id = `admstpr_plan_commission_${months}_value_input`;
      input.className = FIELD_CLASS;
      input.value = current.type === "percent" ? String(current.value).replace(".", ",") : current.value;
      input.placeholder = current.type === "percent" ? "Contoh: 10" : "Contoh: 100.000";
      input.disabled = current.type === "";
      input.setAttribute("aria-describedby", hint.id);
      if (current.type === "percent") {
        enablePercentInput(input, { max: 100, decimals: 2 });
      } else {
        enableThousandsSeparator(input, { max: 1000000000 });
      }
      input.addEventListener("input", () => {
        const entry = values.get(months);
        if (entry) {
          entry.value = entry.type === "percent" ? String(percentInputValue(input)) : rawNumericValue(input.value);
          if (entry.type === "percent" && input.value.trim() === "") {
            entry.value = "";
          }
        }
        paintHint();
      });
      label.append(input);
      valueBox.replaceChildren(label);
    };

    const paintHint = () => {
      const current = values.get(months);
      const amount = commissionAmount(current, option.price);
      hint.textContent = amount === null
        ? "Tanpa komisi untuk pilihan harga ini."
        : `Mitra mendapat ${formatCurrency(amount)} saat showroom membayar pilihan harga ini pertama kali.`;
      hint.classList.toggle("text-gray-500", amount === null);
    };

    type.addEventListener("change", () => {
      if (type.value === "") {
        values.delete(months);
      } else {
        values.set(months, { type: type.value, value: "" });
      }
      paintValue();
      paintHint();
      valueBox.querySelector("input")?.focus();
    });

    paintValue();
    paintHint();
    box.append(title, typeWrap, valueBox, hint);
    return box;
  }

  return {
    wrap,
    refresh,
    rows: () => shown.map((months) => {
      const current = values.get(months);
      return current && current.value !== ""
        ? { billing_months: months, commission_type: current.type, commission_value: current.value }
        : { billing_months: months, commission_type: "", commission_value: "" };
    }),
  };
}

/** Sama dengan PartnerCommissionService::amount(): persen dibulatkan ke rupiah. */
export function commissionAmount(entry, price) {
  const value = Number(entry?.value);
  if (!entry || !(value > 0) || !(Number(price) > 0)) {
    return null;
  }
  return entry.type === "percent" ? Math.round((Number(price) * value) / 100) : Math.round(value);
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value;
  return node;
}
