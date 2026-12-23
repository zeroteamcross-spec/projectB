import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { authService } from "../../../core/auth.js";
import { authStore } from "../../../state/authStore.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { AuthSplitLayout, authField, authHeading, authMessage, authSubmitButton } from "../../auth/components/authSplitLayout.js";
import { PARTNER_HOME_PATH, PARTNER_ROLE, partnerService } from "../services/partnerService.js";
import { normalizePartnerCode, partnerCodeError, PARTNER_CODE_MAX_LENGTH } from "../services/partnerReferralCode.js";
import { ensurePartnerStyles, partnerGoogleButton } from "../components/partnerParts.js";
import { partnerBankOptions, partnerCityOptions, partnerProfileErrors } from "../services/partnerProfileFields.js";
import { forgetPartnerSignupDraft, readPartnerSignupDraft, savePartnerSignupDraft } from "../services/partnerSignupDraft.js";

const FIELDS = ["full_name", "phone_number", "city_name", "bank_type", "bank_account_number", "bank_account_name", "referral_code"];
const FORM_ID = "partner_signup_form";

/**
 * Formulir data diri Mitra Carlynk (/mitra/daftar), sesudah Google.
 *
 * Akun Mitra belum ada saat halaman ini dibuka: data Google dibawa cookie
 * pendaftaran (GET /api/auth/google/partner-signup). Akunnya dibuat dan
 * langsung masuk saat formulir dikirim, tanpa persetujuan admin.
 */
export function PartnerSignupPage() {
  let root = null;
  let disposed = false;
  const state = {
    loading: true,
    signup: null,
    cities: [],
    banks: [],
    values: {},
    fieldErrors: {},
    error: "",
    submitting: false,
    googleBusy: false,
    entered: false,
  };

  function render() {
    if (!root || disposed) {
      return;
    }
    const enter = !state.entered;
    state.entered = true;
    root.replaceChildren(AuthSplitLayout({
      id: "partner_signup_page",
      enter,
      content: [content()],
    }));
  }

  function content() {
    const section = document.createElement("section");
    section.className = "pbauth-form";

    if (state.loading) {
      section.append(
        authHeading({ id: "partner_signup_title", title: "Lengkapi data Mitra" }),
        authMessage("Memuat formulir...", "info", "partner_signup_loading"),
      );
      return section;
    }

    if (!state.signup) {
      section.append(
        authHeading({
          id: "partner_signup_title",
          title: "Lengkapi data Mitra",
          subtitle: "Sesi pendaftaran sudah berakhir atau belum dimulai. Login Google lagi untuk melanjutkan.",
        }),
      );
      if (state.error) {
        section.append(authMessage(state.error, "error", "partner_signup_error"));
      }
      section.append(partnerGoogleButton({ id: "partner_signup_google_button", busy: state.googleBusy, label: "Login Google", onClick: beginGoogle }));
      return section;
    }

    section.append(
      authHeading({
        id: "partner_signup_title",
        title: "Lengkapi data Mitra",
        subtitle: `Satu langkah lagi. Data ini dipakai untuk mengirim komisi ke rekening Anda. Akun Google: ${state.signup.email}`,
      }),
    );
    if (state.error) {
      section.append(authMessage(state.error, "error", "partner_signup_error"));
    }
    section.append(signupForm());
    return section;
  }

  function signupForm() {
    const values = state.values;
    const errors = state.fieldErrors;
    const form = document.createElement("form");
    form.id = FORM_ID;
    form.className = "pbauth-form";
    form.noValidate = true;

    const code = normalizePartnerCode(values.referral_code);
    const preview = document.createElement("p");
    preview.id = "partner_signup_link_preview";
    preview.className = "pbmitra-preview";

    const syncPreview = (value) => {
      const normalized = normalizePartnerCode(value);
      preview.replaceChildren(
        document.createTextNode("Link Mitra Anda: "),
        Object.assign(document.createElement("strong"), {
          textContent: normalized ? partnerService.referralLink(normalized) : "isi kode Mitra dulu",
        }),
      );
    };
    syncPreview(code);

    const codeField = authField({
      id: "partner_signup_referral_code_input",
      name: "referral_code",
      label: "Kode Mitra",
      icon: "link",
      placeholder: "contoh: andi-jualmobil",
      value: code,
      error: errors.referral_code ?? "",
      autocomplete: "off",
    });
    const codeInput = codeField.querySelector("input");
    codeInput.maxLength = PARTNER_CODE_MAX_LENGTH;
    codeInput.spellcheck = false;
    codeInput.autocapitalize = "none";
    codeInput.addEventListener("input", () => {
      const lower = codeInput.value.toLowerCase().replace(/\s+/g, "-");
      if (lower !== codeInput.value) {
        codeInput.value = lower;
      }
      syncPreview(lower);
    });

    const phoneField = authField({
      id: "partner_signup_phone_number_input",
      name: "phone_number",
      label: "Nomor WhatsApp",
      type: "tel",
      icon: "whatsapp",
      placeholder: "contoh: 081234567890",
      value: values.phone_number ?? "",
      error: errors.phone_number ?? "",
      autocomplete: "tel",
    });
    phoneField.querySelector("input").inputMode = "tel";

    const accountField = authField({
      id: "partner_signup_bank_account_number_input",
      name: "bank_account_number",
      label: "Nomor rekening",
      icon: "bank",
      placeholder: "Hanya angka",
      value: values.bank_account_number ?? "",
      error: errors.bank_account_number ?? "",
      autocomplete: "off",
    });
    accountField.querySelector("input").inputMode = "numeric";

    form.append(
      authField({
        id: "partner_signup_full_name_input",
        name: "full_name",
        label: "Nama lengkap",
        icon: "user",
        placeholder: "Sesuai KTP",
        value: values.full_name ?? "",
        error: errors.full_name ?? "",
        autocomplete: "name",
      }),
      phoneField,
      selectField({
        id: "partner_signup_city_name_input",
        name: "city_name",
        label: "Kota",
        value: values.city_name ?? "",
        options: partnerCityOptions(state.cities, values.city_name),
        emptyLabel: "Kota tidak ditemukan",
        error: errors.city_name ?? "",
      }),
      selectField({
        id: "partner_signup_bank_type_input",
        name: "bank_type",
        label: "Bank",
        value: values.bank_type ?? "",
        options: partnerBankOptions(state.banks),
        emptyLabel: "Bank tidak ditemukan",
        error: errors.bank_type ?? "",
        optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }),
      }),
      accountField,
      authField({
        id: "partner_signup_bank_account_name_input",
        name: "bank_account_name",
        label: "Atas nama rekening",
        icon: "user",
        placeholder: "Nama pemilik rekening",
        value: values.bank_account_name ?? "",
        error: errors.bank_account_name ?? "",
        autocomplete: "off",
      }),
      codeField,
      preview,
      authSubmitButton({
        id: "partner_signup_submit_button",
        label: state.submitting ? "Menyimpan..." : "Simpan dan mulai",
        busy: state.submitting,
      }),
    );

    // Setiap ketikan dan pilihan langsung disimpan di tab ini (lihat
    // partnerSignupDraft.js), supaya tidak hilang saat dimuat ulang atau saat
    // harus login Google lagi.
    const keep = () => {
      state.values = readValues(form);
      savePartnerSignupDraft(state.signup?.email, state.values);
    };
    form.addEventListener("input", keep);
    form.addEventListener("change", keep);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submit(form);
    });
    return form;
  }

  async function submit(form) {
    if (state.submitting) {
      return;
    }
    state.values = readValues(form);
    savePartnerSignupDraft(state.signup?.email, state.values);
    state.fieldErrors = validate(state.values);
    state.error = "";
    if (Object.keys(state.fieldErrors).length) {
      state.error = "Periksa lagi isian yang ditandai.";
      render();
      focusFirstError();
      return;
    }

    state.submitting = true;
    render();
    try {
      await partnerService.completeSignup(state.values);
      forgetPartnerSignupDraft();
      // Data akun lengkap (sama dengan setelah login biasa).
      await authService.loadCurrentUser().catch(() => null);
      if (disposed) {
        return;
      }
      navigateTo(PARTNER_HOME_PATH);
    } catch (error) {
      state.submitting = false;
      const errors = error?.errors && !Array.isArray(error.errors) ? error.errors : {};
      state.fieldErrors = Object.fromEntries(
        Object.entries(errors).map(([key, value]) => [key, Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "")]),
      );
      state.error = error?.message || "Pendaftaran gagal. Coba lagi.";
      // Sesi pendaftaran habis: formulir diganti tombol Google.
      if (error?.status === 401) {
        state.signup = null;
      }
      render();
      focusFirstError();
    }
  }

  function focusFirstError() {
    const first = FIELDS.find((field) => state.fieldErrors[field]);
    if (!first) {
      return;
    }
    root?.querySelector(`#partner_signup_${first}_input`)?.focus?.();
  }

  async function beginGoogle() {
    if (state.googleBusy) {
      return;
    }
    state.googleBusy = true;
    state.error = "";
    render();
    try {
      window.location.assign(await partnerService.googleUrl());
    } catch (error) {
      state.googleBusy = false;
      state.error = error?.message || "Login Google gagal dimulai. Coba lagi.";
      render();
    }
  }

  async function load() {
    const [signup, banks, cities] = await Promise.all([
      partnerService.signupContext().catch(() => null),
      adminMasterService.getBankMaster().catch(() => adminMasterService.normalizeBankMaster(null)),
      adminMasterService.getLocationMaster().catch(() => adminMasterService.normalizeLocationMaster(null)),
    ]);
    if (disposed) {
      return;
    }
    // Mitra yang sudah terdaftar dan masuk tidak perlu formulir ini.
    if (!signup && authStore.isAuthenticated() && authStore.role() === PARTNER_ROLE) {
      forgetPartnerSignupDraft();
      navigateTo(PARTNER_HOME_PATH);
      return;
    }
    state.signup = signup;
    state.banks = banks?.data?.banks ?? [];
    state.cities = cities?.data?.cities ?? [];
    // Isian yang belum terkirim (email Google yang sama) menang atas nama dari Google.
    const draft = signup ? readPartnerSignupDraft(signup.email) : null;
    state.values = { full_name: signup?.name ?? "", ...(draft ?? {}), ...state.values };
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      state.loading = true;
      state.signup = null;
      state.values = {};
      state.fieldErrors = {};
      state.error = "";
      state.submitting = false;
      state.googleBusy = false;
      state.entered = false;
    },
    mount() {
      ensurePartnerStyles();
      root = document.createElement("div");
      root.className = "min-w-0";
      render();
      load();
      return root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
    },
  });
}

function readValues(form) {
  const data = new FormData(form);
  const values = {};
  FIELDS.forEach((field) => {
    values[field] = String(data.get(field) ?? "").trim();
  });
  values.referral_code = normalizePartnerCode(values.referral_code);
  return values;
}

/** Pemeriksaan yang sama dengan server, supaya isian salah tertahan lebih dulu. */
function validate(values) {
  const errors = partnerProfileErrors(values);
  const code = partnerCodeError(values.referral_code);
  if (code) errors.referral_code = code;
  return errors;
}

function selectField({ id, name, label, value, options, emptyLabel, error, optionMedia = null }) {
  const field = SearchableSelect({
    id,
    name,
    label,
    value,
    options,
    emptyLabel,
    optionMedia,
    labelClass: "pbmitra-select",
    controlClass: "pbmitra-select-control",
  });
  if (error) {
    const search = field.querySelector("input[type='text']");
    const message = document.createElement("span");
    message.className = "pbauth-field-error";
    message.id = `${id}_error`;
    message.textContent = error;
    search?.setAttribute("aria-invalid", "true");
    search?.setAttribute("aria-describedby", message.id);
    field.append(message);
  }
  return field;
}
