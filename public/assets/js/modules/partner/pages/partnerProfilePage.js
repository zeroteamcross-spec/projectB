import { createPageLifecycle } from "../../../core/lifecycle.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import {
  PARTNER_CARD,
  createPartnerAccountLayout,
  partnerButtonClass,
  partnerMessage,
  partnerRetry,
  text,
} from "../components/partnerAccountLayout.js";
import {
  PARTNER_PROFILE_FIELDS,
  partnerBankOptions,
  partnerCityOptions,
  partnerProfileErrors,
} from "../services/partnerProfileFields.js";
import { PARTNER_PROFILE_PATH, partnerService } from "../services/partnerService.js";

const LABEL = "grid min-w-0 gap-1.5 text-xs font-bold text-[var(--pb-text)]";
const CONTROL = "min-h-12 w-full min-w-0 rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-4 text-sm font-medium text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)] aria-[invalid=true]:border-[var(--pb-danger)]";
const FORM_ID = "partner_profile_form";

/**
 * Profil Mitra (/mitra/profil): data diri dan rekening tujuan komisi. Email
 * Google dan kode Mitra tidak bisa diubah, karena link yang sudah dibagikan
 * memakai kode itu.
 */
export function PartnerProfilePage() {
  let layout = null;
  let disposed = false;
  const state = { loading: true, partner: null, banks: [], cities: [], values: {}, fieldErrors: {}, error: "", loadError: "", saving: false };

  function render() {
    if (!layout || disposed) {
      return;
    }
    if (state.loading) {
      layout.setContent(partnerMessage("Memuat profil...", "partner_profile_loading"));
      return;
    }
    if (!state.partner) {
      layout.setContent(
        partnerMessage(state.loadError || "Profil belum bisa dimuat.", "partner_profile_load_error", "error"),
        partnerRetry("partner_profile_retry_button", reload),
      );
      return;
    }
    layout.setContent(accountCard(state.partner), profileForm());
  }

  function profileForm() {
    const values = state.values;
    const errors = state.fieldErrors;
    const form = document.createElement("form");
    form.id = FORM_ID;
    form.className = PARTNER_CARD;
    form.noValidate = true;

    form.append(
      text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Data diri dan rekening"),
      text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Komisi ditransfer ke rekening ini setiap Senin. Pastikan nama pemilik rekening sesuai buku tabungan."),
      inputField({ name: "full_name", label: "Nama lengkap", value: values.full_name, error: errors.full_name, autocomplete: "name" }),
      inputField({ name: "phone_number", label: "Nomor WhatsApp", value: values.phone_number, error: errors.phone_number, type: "tel", inputMode: "tel", autocomplete: "tel", placeholder: "contoh: 081234567890" }),
      selectField({ name: "city_name", label: "Kota", value: values.city_name, options: partnerCityOptions(state.cities, values.city_name), emptyLabel: "Kota tidak ditemukan", error: errors.city_name }),
      // Daftar Mitra tidak meminta rekening, jadi diisi pertama kali di sini.
      ...(state.partner?.has_bank_account === false
        ? [partnerMessage("Rekening belum diisi. Isi Bank, Nomor rekening, dan Atas nama rekening supaya komisi Anda bisa ditransfer.", "partner_profile_bank_notice", "warning")]
        : []),
      selectField({ name: "bank_type", label: "Bank", value: values.bank_type, options: partnerBankOptions(state.banks, values.bank_type), emptyLabel: "Bank tidak ditemukan", error: errors.bank_type, optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }) }),
      inputField({ name: "bank_account_number", label: "Nomor rekening", value: values.bank_account_number, error: errors.bank_account_number, inputMode: "numeric", placeholder: "Hanya angka" }),
      inputField({ name: "bank_account_name", label: "Atas nama rekening", value: values.bank_account_name, error: errors.bank_account_name }),
    );
    if (state.error) {
      form.append(partnerMessage(state.error, "partner_profile_error", "error"));
    }
    const save = document.createElement("button");
    save.type = "submit";
    save.id = "partner_profile_save_button";
    save.className = partnerButtonClass(true);
    save.disabled = state.saving;
    save.textContent = state.saving ? "Menyimpan..." : "Simpan profil";
    form.append(save);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submit(form);
    });
    return form;
  }

  async function submit(form) {
    if (state.saving) {
      return;
    }
    state.values = readValues(form);
    // Rekening boleh kosong selama belum pernah diisi; yang sudah tersimpan tidak bisa dikosongkan.
    state.fieldErrors = partnerProfileErrors(state.values, { bank: state.partner?.has_bank_account === false ? "optional" : "required" });
    state.error = "";
    if (Object.keys(state.fieldErrors).length) {
      state.error = "Periksa lagi isian yang ditandai.";
      render();
      focusFirstError();
      return;
    }
    state.saving = true;
    render();
    try {
      const partner = await partnerService.updateProfile(state.values);
      if (disposed) {
        return;
      }
      state.partner = partner ?? state.partner;
      state.values = valuesFrom(state.partner);
      state.saving = false;
      render();
      showToast("Profil Mitra tersimpan.", { type: "success" });
    } catch (error) {
      if (disposed) {
        return;
      }
      state.saving = false;
      const errors = error?.errors && !Array.isArray(error.errors) ? error.errors : {};
      state.fieldErrors = Object.fromEntries(
        Object.entries(errors).map(([key, value]) => [key, Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "")]),
      );
      state.error = error?.message || "Profil belum tersimpan. Coba lagi.";
      render();
      focusFirstError();
    }
  }

  function focusFirstError() {
    const first = PARTNER_PROFILE_FIELDS.find((field) => state.fieldErrors[field]);
    const target = first ? document.querySelector(`#${FORM_ID} [data-field="${first}"]`) : document.getElementById("partner_profile_error");
    target?.focus?.();
    target?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  }

  function reload() {
    state.loading = true;
    render();
    load();
  }

  async function load() {
    const [partner, banks, cities] = await Promise.allSettled([
      partnerService.me(),
      adminMasterService.getBankMaster(),
      adminMasterService.getLocationMaster(),
    ]);
    if (disposed) {
      return;
    }
    state.partner = partner.status === "fulfilled" ? partner.value : null;
    state.loadError = partner.status === "rejected" ? partner.reason?.message || "" : "";
    state.banks = banks.status === "fulfilled" ? banks.value?.data?.banks ?? [] : [];
    state.cities = cities.status === "fulfilled" ? cities.value?.data?.cities ?? [] : [];
    state.values = valuesFrom(state.partner);
    state.fieldErrors = {};
    state.error = "";
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      Object.assign(state, { loading: true, partner: null, banks: [], cities: [], values: {}, fieldErrors: {}, error: "", loadError: "", saving: false });
    },
    mount() {
      layout = createPartnerAccountLayout({ activePath: PARTNER_PROFILE_PATH, title: "Profil", pageId: "partner_profile_page" });
      render();
      load();
      return layout.root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      layout?.dispose();
      layout = null;
    },
  });
}

function accountCard(partner) {
  const card = document.createElement("section");
  card.id = "partner_profile_account_card";
  card.className = PARTNER_CARD;
  const rows = document.createElement("dl");
  rows.className = "grid min-w-0 gap-2 text-sm";
  [
    ["email", "Email Google", partner.email],
    ["code", "Kode Mitra", partner.referral_code],
    ["status", "Status", partner.status === "inactive" ? "Dinonaktifkan admin" : "Aktif"],
  ].forEach(([key, label, value]) => {
    const row = document.createElement("div");
    row.id = `partner_profile_${key}`;
    row.className = "flex min-w-0 items-start justify-between gap-4";
    row.append(
      text("dt", "shrink-0 text-[var(--pb-text-muted)]", label),
      text("dd", "min-w-0 text-right font-bold text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", value || "-"),
    );
    rows.append(row);
  });
  card.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Akun"),
    rows,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Email dan kode Mitra tidak bisa diubah, karena link yang sudah Anda bagikan memakai kode itu."),
  );
  return card;
}

/** Nomor WhatsApp disimpan berawalan 62; di kolom ditampilkan berawalan 0. */
function valuesFrom(partner) {
  if (!partner) {
    return {};
  }
  const phone = String(partner.phone_number ?? "");
  return {
    full_name: partner.full_name ?? "",
    phone_number: phone.startsWith("62") ? `0${phone.slice(2)}` : phone,
    city_name: partner.city_name ?? "",
    bank_type: partner.bank_type ?? "",
    bank_account_number: partner.bank_account_number ?? "",
    bank_account_name: partner.bank_account_name ?? "",
  };
}

function readValues(form) {
  const data = new FormData(form);
  return Object.fromEntries(PARTNER_PROFILE_FIELDS.map((field) => [field, String(data.get(field) ?? "").trim()]));
}

function inputField({ name, label, value = "", error = "", type = "text", inputMode = "", autocomplete = "off", placeholder = "" }) {
  const wrap = document.createElement("label");
  wrap.className = LABEL;
  wrap.append(text("span", "", label));
  const input = document.createElement("input");
  input.id = `partner_profile_${name}_input`;
  input.name = name;
  input.type = type;
  input.value = value ?? "";
  input.autocomplete = autocomplete;
  input.placeholder = placeholder;
  input.dataset.field = name;
  if (inputMode) {
    input.inputMode = inputMode;
  }
  input.className = CONTROL;
  wrap.append(input);
  appendError(wrap, input, name, error);
  return wrap;
}

function selectField({ name, label, value, options, emptyLabel, error = "", optionMedia = null }) {
  const field = SearchableSelect({
    id: `partner_profile_${name}_input`,
    name,
    label,
    value,
    options,
    emptyLabel,
    optionMedia,
    labelClass: LABEL,
    controlClass: CONTROL,
  });
  const search = field.querySelector("input[type='text']");
  if (search) {
    search.dataset.field = name;
    appendError(field, search, name, error);
  }
  return field;
}

function appendError(wrap, input, name, error) {
  if (!error) {
    return;
  }
  const message = text("span", "text-xs font-semibold text-[var(--pb-danger)]", error);
  message.id = `partner_profile_${name}_error`;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", message.id);
  wrap.append(message);
}
