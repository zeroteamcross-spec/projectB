import { createPageLifecycle } from "../../../core/lifecycle.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import {
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerMessage,
  partnerRetry,
  text,
} from "../components/partnerAccountLayout.js";
import { ensurePartnerHomeStyle, prefersReducedMotion, revealOnView, sectionTitle } from "../components/partnerHomeCharts.js";
import { avatar, heroCard, heroTop, pageSkeleton, staggerItems, toneCard } from "../components/partnerPageParts.js";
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
 * Profil Mitra (/mitra/profil): kartu akun (email Google, kode Mitra,
 * status), lalu satu form dengan dua kartu: data diri dan rekening tujuan
 * komisi, dengan pratinjau kartu rekening yang ikut berubah saat diketik.
 * Email Google dan kode Mitra tidak bisa diubah, karena link yang sudah
 * dibagikan memakai kode itu. Kartu beranimasi singkat sekali saat dibuka.
 */
export function PartnerProfilePage() {
  let layout = null;
  let disposed = false;
  let animated = false;
  let stopReveal = null;
  const state = { loading: true, partner: null, banks: [], cities: [], values: {}, fieldErrors: {}, error: "", loadError: "", saving: false };

  function render() {
    if (!layout || disposed) {
      return;
    }
    stopReveal?.();
    stopReveal = null;
    if (state.loading) {
      layout.setContent(pageSkeleton("partner_profile_loading", "Memuat profil...", ["h-52 rounded-[1.75rem]", "h-72", "h-80"]));
      return;
    }
    if (!state.partner) {
      layout.setContent(
        partnerMessage(state.loadError || "Profil belum bisa dimuat.", "partner_profile_load_error", "error"),
        partnerRetry("partner_profile_retry_button", reload),
      );
      return;
    }
    const animate = !animated && !prefersReducedMotion();
    animated = true;
    const root = document.createElement("div");
    root.id = "partner_profile_view";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;
    root.append(accountCard(state.partner), profileForm());
    layout.setContent(root);
    if (animate) {
      stopReveal = revealOnView(root);
    }
  }

  function profileForm() {
    const values = state.values;
    const errors = state.fieldErrors;
    const form = document.createElement("form");
    form.id = FORM_ID;
    form.className = "grid min-w-0 gap-4";
    form.noValidate = true;

    const personal = toneCard("partner_profile_personal_card", "blue");
    personal.append(
      sectionTitle({ icon: "user", tone: "blue", title: "Data diri", subtitle: "Untuk dihubungi admin Carlynk" }),
      inputField({ name: "full_name", label: "Nama lengkap", value: values.full_name, error: errors.full_name, autocomplete: "name", icon: "user" }),
      inputField({ name: "phone_number", label: "Nomor WhatsApp", value: values.phone_number, error: errors.phone_number, type: "tel", inputMode: "tel", autocomplete: "tel", placeholder: "contoh: 081234567890", icon: "whatsapp" }),
      selectField({ name: "city_name", label: "Kota", value: values.city_name, options: partnerCityOptions(state.cities, values.city_name), emptyLabel: "Kota tidak ditemukan", error: errors.city_name, icon: "location" }),
    );

    const hasBank = state.partner?.has_bank_account !== false;
    const bank = toneCard("partner_profile_bank_card", "green");
    const preview = bankPreview();
    bank.append(
      sectionTitle({ icon: "bank", tone: "green", title: "Rekening komisi", subtitle: "Transfer setiap Senin", aside: partnerBadge(hasBank ? "Tersimpan" : "Belum diisi", hasBank, "partner_profile_bank_status") }),
      preview.node,
      // Daftar Mitra tidak meminta rekening, jadi diisi pertama kali di sini.
      ...(hasBank ? [] : [partnerMessage("Rekening belum diisi. Isi Bank, Nomor rekening, dan Atas nama rekening supaya komisi Anda bisa ditransfer.", "partner_profile_bank_notice", "warning")]),
      selectField({ name: "bank_type", label: "Bank", value: values.bank_type, options: partnerBankOptions(state.banks, values.bank_type), emptyLabel: "Bank tidak ditemukan", error: errors.bank_type, optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }) }),
      inputField({ name: "bank_account_number", label: "Nomor rekening", value: values.bank_account_number, error: errors.bank_account_number, inputMode: "numeric", placeholder: "Hanya angka", icon: "creditCard" }),
      inputField({ name: "bank_account_name", label: "Atas nama rekening", value: values.bank_account_name, error: errors.bank_account_name, icon: "idCard", hint: "Sesuai buku tabungan." }),
    );

    const actions = document.createElement("div");
    actions.className = "pmh-rise grid min-w-0 gap-3";
    if (state.error) {
      actions.append(partnerMessage(state.error, "partner_profile_error", "error"));
    }
    const save = document.createElement("button");
    save.type = "submit";
    save.id = "partner_profile_save_button";
    save.className = `${partnerButtonClass(true)} min-h-12 w-full text-sm`;
    save.disabled = state.saving;
    save.append(createIcon(state.saving ? "refresh" : "circleCheck", { className: `h-4 w-4${state.saving ? " animate-spin" : ""}` }), text("span", "", state.saving ? "Menyimpan..." : "Simpan profil"));
    actions.append(save);

    form.append(personal, bank, actions);
    staggerItems([...personal.children]);
    staggerItems([...bank.children]);

    // Pratinjau rekening mengikuti isian (pilih bank, ketik nomor/nama).
    let pending = 0;
    const refresh = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => preview.update(readValues(form)));
    };
    ["input", "change", "click", "keyup", "focusout"].forEach((type) => form.addEventListener(type, refresh));
    preview.update(values);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submit(form);
    });
    return form;
  }

  /** Kartu rekening kecil: logo bank, nomor (dikelompokkan 4 angka), nama. */
  function bankPreview() {
    const node = document.createElement("div");
    node.id = "partner_profile_bank_preview";
    node.className = "relative grid min-w-0 gap-3 overflow-hidden rounded-[1.25rem] p-4 text-white shadow-[0_16px_30px_-14px_rgba(0,102,79,0.65)]";
    node.style.background = "radial-gradient(120% 90% at 100% 0%, rgba(255,255,255,0.18), transparent 55%), linear-gradient(140deg, #00866b, #0d5f4f 55%, #0d3f58)";
    node.setAttribute("aria-live", "polite");
    const top = document.createElement("div");
    top.className = "flex min-w-0 items-center justify-between gap-3";
    const logoHost = document.createElement("span");
    logoHost.className = "grid min-h-8 shrink-0 place-items-center";
    const bankName = text("span", "min-w-0 truncate text-right text-xs font-black text-white/90", "");
    top.append(logoHost, bankName);
    const number = text("strong", "block min-w-0 truncate font-mono text-lg font-black tracking-[0.12em]", "");
    number.id = "partner_profile_bank_preview_number";
    const owner = document.createElement("div");
    owner.className = "flex min-w-0 items-end justify-between gap-3";
    const ownerName = text("span", "min-w-0 truncate text-xs font-bold uppercase tracking-[0.06em] text-white/85", "");
    owner.append(ownerName, createIcon("wallet", { className: "h-5 w-5 shrink-0 text-white/40" }));
    node.append(top, number, owner);

    let lastBank = null;
    const update = (current) => {
      const option = partnerBankOptions(state.banks, current.bank_type).find((item) => item.value && item.value === current.bank_type);
      const label = option?.label || (current.bank_type && current.bank_type === state.partner?.bank_type ? state.partner?.bank_name : "") || "";
      if (lastBank !== current.bank_type) {
        lastBank = current.bank_type;
        const logo = option?.icon ? bankLogo(option.icon) : null;
        logoHost.replaceChildren(logo ?? createIcon("bank", { className: "h-5 w-5 text-white/80" }));
      }
      bankName.textContent = label || "Pilih bank";
      const digits = String(current.bank_account_number ?? "").replace(/\D/g, "");
      number.textContent = digits ? digits.replace(/(\d{4})(?=\d)/g, "$1 ") : "•••• •••• ••••";
      number.classList.toggle("text-white/50", !digits);
      ownerName.textContent = current.bank_account_name || "Atas nama rekening";
      ownerName.classList.toggle("text-white/50", !current.bank_account_name);
    };
    return { node, update };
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
      animated = false;
      Object.assign(state, { loading: true, partner: null, banks: [], cities: [], values: {}, fieldErrors: {}, error: "", loadError: "", saving: false });
    },
    mount() {
      ensurePartnerHomeStyle();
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
      stopReveal?.();
      stopReveal = null;
      layout?.dispose();
      layout = null;
    },
  });
}

function accountCard(partner) {
  const active = partner.status !== "inactive";
  const card = heroCard("partner_profile_account_card");
  const top = heroTop("Akun Mitra", active ? "Aktif" : "Dinonaktifkan admin", { pillId: "partner_profile_status_pill", dot: active ? "bg-emerald-300" : "bg-amber-300" });

  const who = document.createElement("div");
  who.className = "flex min-w-0 items-center gap-3.5";
  const face = avatar(partner.full_name, "lg");
  face.classList.add("ring-2", "ring-white/30");
  const names = document.createElement("div");
  names.className = "grid min-w-0 gap-0.5";
  const name = text("strong", "truncate text-lg font-black leading-tight text-white", partner.full_name || "Mitra Carlynk");
  name.id = "partner_profile_name";
  names.append(name, text("span", "truncate text-xs font-semibold text-white/70", partner.city_name || "Mitra Carlynk"));
  who.append(face, names);

  const rows = document.createElement("dl");
  rows.className = "grid min-w-0 gap-0 overflow-hidden rounded-[1.1rem] bg-[rgba(6,34,50,0.38)] ring-1 ring-white/15";
  [
    ["email", "envelope", "Email Google", partner.email],
    ["code", "link", "Kode Mitra", partner.referral_code],
    ["status", "shield", "Status", active ? "Aktif" : "Dinonaktifkan admin"],
  ].forEach(([key, icon, label, value], index) => {
    const row = document.createElement("div");
    row.id = `partner_profile_${key}`;
    row.className = `flex min-w-0 items-center gap-3 px-3.5 py-2.5${index ? " border-t border-white/10" : ""}`;
    const dt = document.createElement("dt");
    dt.className = "flex shrink-0 items-center gap-2 text-xs font-semibold text-white/70";
    dt.append(createIcon(icon, { className: "h-3.5 w-3.5 text-[#eab676]" }), text("span", "", label));
    row.append(dt, text("dd", "min-w-0 flex-1 text-right text-xs font-black text-white [overflow-wrap:anywhere]", value || "-"));
    rows.append(row);
  });

  const note = text("p", "text-[11px] leading-relaxed text-white/65", "Email dan kode Mitra tidak bisa diubah, karena link yang sudah Anda bagikan memakai kode itu.");
  staggerItems([top, who, rows, note]);
  card.append(top, who, rows, note);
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

function inputField({ name, label, value = "", error = "", type = "text", inputMode = "", autocomplete = "off", placeholder = "", icon = "", hint = "" }) {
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
  input.className = icon ? `${CONTROL} pl-11` : CONTROL;
  if (icon) {
    const box = document.createElement("span");
    box.className = "relative grid min-w-0";
    box.append(input, createIcon(icon, { className: "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pb-text-muted)]" }));
    wrap.append(box);
  } else {
    wrap.append(input);
  }
  if (hint && !error) {
    wrap.append(text("span", "text-[11px] font-medium text-[var(--pb-text-muted)]", hint));
  }
  appendError(wrap, input, name, error);
  return wrap;
}

function selectField({ name, label, value, options, emptyLabel, error = "", optionMedia = null, icon = "" }) {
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
  // Ikon tetap di kiri (kolom tanpa gambar pilihan), sejajar kolom lain.
  if (search && icon && !optionMedia) {
    search.classList.add("pl-11");
    search.after(createIcon(icon, { className: "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pb-text-muted)]" }));
  }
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
