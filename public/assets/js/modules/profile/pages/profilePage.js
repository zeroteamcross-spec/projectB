import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { authService } from "../../../core/auth.js";
import { logoutRedirectPath } from "../../../core/logoutRedirect.js";
import { roleLabel } from "../../../core/roleLabels.js";
import { profileResource } from "../../../resources/profileResource.js";
import { appStore } from "../../../state/store.js";
import { authStore } from "../../../state/authStore.js";
import { mergeActiveUserIdentity, syncAuthUserPatch } from "../../../state/sync/authUserSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { BUYER_MOBILE_FOOTER_ITEMS, BuyerMobileFooterNav } from "../../buyer/components/buyerMobileFooterNav.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { AffiliateAccountLayout, affiliateAccountActions } from "../../affiliate/components/affiliateAccountShell.js";
import { BuyerFlatPage, FlatCard, FlatRows } from "../../buyer/components/buyerFlatPage.js";
import { activeShowroom } from "../../seller/state/activeShowroom.js";
import { ShowroomProfileView } from "../components/showroomProfileView.js";
import { AffiliateProfileView, profileDateLabel, profileStatus } from "../components/affiliateProfileView.js";
import { cachedAffiliateProfile, loadAffiliateProfile, rememberAffiliateHeaderShowroom } from "../../affiliate/services/affiliateHeaderShowroom.js";
import { affiliateDashboardResource } from "../../../resources/affiliateDashboardResource.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { BANK_ACCOUNT_NAME_MAX, bankSelectOptions } from "../../../utils/bankOptions.js";
import { bankDisplayName } from "../../../utils/bankDisplayName.js";
import { accountNumberError } from "../../../utils/contactNumber.js";
import { AdminCard, AdminCardHead, AdminPage, AdminPageHeader, adminAction, adminMessage, adminPill, adminPills, ensureAdminUiStyle } from "../../admin/components/adminUi.js";

const PROFILE_MODAL_KEY = "profile-edit-modal";
const PASSWORD_MODAL_KEY = "profile-password-modal";
const LOGOUT_MODAL_KEY = "profile-logout-confirm-modal";
const AVATAR_REMOVE_MODAL_KEY = "profile-avatar-remove-confirm";
const BANK_MODAL_KEY = "profile-bank-account-modal";
const SHOWROOM_ROLES = new Set(["seller", "seller_staff"]);

export function ProfilePage() {
  let root = null;
  let contextRef = null;
  let unsubscribe = null;
  // Logo dan kota showroom hanya untuk tampilan; datanya sama dengan yang
  // dimuat header showroom (GET /showrooms/me), diambil sekali per kunjungan.
  let showroomDetail = null;
  let showroomRequested = false;

  const loadShowroomDetail = () => {
    if (showroomRequested || !SHOWROOM_ROLES.has(resolveProfile().role)) {
      return;
    }
    showroomRequested = true;
    activeShowroom.resolveMine()
      .then((showroom) => {
        showroomDetail = showroom ?? null;
        render(root, contextRef, actions);
      })
      .catch(() => {});
  };

  // Marketing: showroom dan kode marketing dari GET /affiliate/me yang sama
  // dengan header (lihat affiliateHeaderShowroom.js), tidak diminta lagi.
  // Hasilnya disimpan di sini juga: bila gagal, cache header dikosongkan dan
  // panel tidak boleh menunggu selamanya.
  let affiliateRequested = false;
  let affiliateDetail;
  const loadAffiliateDetail = () => {
    if (affiliateRequested || resolveProfile().role !== "affiliate_admin" || cachedAffiliateProfile() !== undefined) {
      return;
    }
    affiliateRequested = true;
    loadAffiliateProfile()
      .catch(() => null)
      .then((affiliate) => {
        affiliateDetail = affiliate ?? null;
        render(root, contextRef, actions);
      });
  };

  // Master Bank untuk rekening komisi marketing (nama bank dan pilihan di
  // form). Diminta sekali per kunjungan, hanya untuk akun marketing.
  let banks = [];
  let banksRequested = false;
  const loadBanks = () => {
    if (banksRequested || resolveProfile().role !== "affiliate_admin") {
      return;
    }
    banksRequested = true;
    adminMasterService.getBankMaster()
      .then((master) => {
        banks = Array.isArray(master?.data?.banks) ? master.data.banks : [];
        render(root, contextRef, actions);
      })
      .catch(() => {});
  };

  const actions = {
    showroomDetail() {
      return showroomDetail;
    },
    affiliateDetail() {
      const cached = cachedAffiliateProfile();
      return cached !== undefined ? cached : affiliateDetail;
    },
    banks() {
      return banks;
    },
    openBankAccount() {
      const current = actions.affiliateDetail();
      if (!current) {
        return;
      }
      openBankAccountModal(current, banks, (saved) => {
        const merged = { ...current, ...pickBankFields(saved) };
        affiliateDetail = merged;
        if (cachedAffiliateProfile() !== undefined) {
          rememberAffiliateHeaderShowroom(merged);
        }
        render(root, contextRef, actions);
      });
    },
    openEditProfile() {
      openEditProfileModal(resolveProfile(), () => render(root, contextRef, actions));
    },
    openChangePassword() {
      openChangePasswordModal();
    },
    logout() {
      openLogoutConfirmModal();
    },
    navigate(path) {
      contextRef?.router?.navigate(path);
    },
  };

  return createPageLifecycle({
    mount(context) {
      contextRef = context;
      root = document.createElement("div");
      render(root, context, actions);
      loadShowroomDetail();
      loadAffiliateDetail();
      loadBanks();
      return root;
    },
    hydrate(context) {
      contextRef = context;
      render(root, context, actions);
      loadShowroomDetail();
      loadAffiliateDetail();
      loadBanks();
    },
    bindEvents(context) {
      contextRef = context;
      unsubscribe = appStore.subscribe((state, action) => {
        if (!String(action ?? "").startsWith("ui:")) {
          render(root, contextRef, actions);
          loadShowroomDetail();
          loadAffiliateDetail();
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      closeProfileModal(PROFILE_MODAL_KEY);
      closeProfileModal(PASSWORD_MODAL_KEY);
      closeProfileModal(LOGOUT_MODAL_KEY);
      closeProfileModal(AVATAR_REMOVE_MODAL_KEY);
      closeProfileModal(BANK_MODAL_KEY);
      unsubscribe = null;
    },
  });
}

function render(root, context, actions) {
  if (!root) {
    return;
  }

  const profile = resolveProfile();
  if (profile.role === "buyer") {
    renderBuyerProfile(root, context, profile, actions);
    return;
  }

  if (profile.role === "affiliate_admin") {
    renderAffiliateProfile(root, context, profile, actions);
    return;
  }

  if (SHOWROOM_ROLES.has(profile.role)) {
    renderShowroomProfile(root, profile, actions);
    return;
  }

  // Peran lain (admin, super admin) memakai tampilan panel admin.
  ensureAdminUiStyle();
  const page = AdminPage({ id: "profile_page", ds: "profile.page", className: "prf" });

  page.append(
    pageHeader(profile, actions),
    profileGrid(profile, actions),
  );

  disposeChildren(root);
  root.replaceChildren(page);
}

function renderShowroomProfile(root, profile, actions) {
  const showroom = profile.showroom ?? {};
  const detail = actions.showroomDetail?.() ?? null;
  // Seller dengan beberapa cabang: logo hanya dipakai bila cabang aktif sama
  // dengan showroom di profil, supaya logo dan nama tidak tertukar.
  const sameShowroom = Boolean(detail?.id && showroom.id && Number(detail.id) === Number(showroom.id));
  const optional = (value) => cleanValue(value, "");

  const view = {
    name: profileName(profile),
    email: optional(profile.email),
    phone: optional(profile.phone_number || profile.phone),
    address: optional(profile.address),
    roleText: roleLabel(profile.role),
    status: { label: accountStatusLabel(profile.account_status), tone: accountStatusTone(profile.account_status) },
    createdAt: optional(formatDate(profile.created_at)),
    updatedAt: optional(formatDate(profile.updated_at)),
    canChangePassword: profile.role !== "seller",
    locked: isAdminImpersonatingAffiliate(),
    avatar: {
      src: normalizeImageUrl(avatarSource(profile)),
      initials: initials(profile),
      canManage: canManageAvatar(profile),
      busy: avatarState.busy,
    },
    showroom: {
      name: optional(showroom.name),
      phone: optional(showroom.phone_number),
      address: optional(showroom.address),
      city: sameShowroom ? optional(detail.city_name) : "",
      logoUrl: sameShowroom ? normalizeImageUrl(detail.icon_url || detail.header_logo_url || "") : "",
    },
  };

  const page = ShowroomProfileView({
    view,
    actions: {
      editProfile: actions.openEditProfile,
      changePassword: actions.openChangePassword,
      logout: actions.logout,
      pickAvatar: uploadAvatar,
      removeAvatar: confirmRemoveAvatar,
      navigate: actions.navigate,
    },
    hiddenNodes: [hiddenLegacyLogoutButton("profile_logout_button", actions.logout)],
  });

  disposeChildren(root);
  root.replaceChildren(page);
}

function accountStatusTone(status) {
  if (status === "active") {
    return "ok";
  }
  return status === "suspended" ? "bad" : "warn";
}

function isAdminImpersonatingAffiliate() {
  const impersonation = authStore.impersonation();
  const actor = authStore.actor();
  return Boolean(impersonation?.is_impersonating && actor?.role === "admin");
}

function renderAffiliateProfile(root, context, profile, actions) {
  const optional = (value) => cleanValue(value, "");
  const affiliate = actions.affiliateDetail?.();
  const view = {
    name: profileName(profile),
    email: optional(profile.email),
    phone: optional(profile.phone_number || profile.phone),
    address: optional(profile.address),
    initials: initials(profile),
    status: profileStatus(profile.account_status),
    joinedAt: profileDateLabel(affiliate?.created_at || profile.created_at),
    locked: isAdminImpersonatingAffiliate(),
    marketing: affiliate === undefined ? undefined : (affiliate ? {
      showroom: optional(affiliate.showroom?.name),
      code: optional(affiliate.referral_code),
    } : null),
    bank: affiliate === undefined ? undefined : (affiliate ? {
      bankName: optional(bankDisplayName(affiliate.bank_type, actions.banks?.() ?? [])),
      number: optional(affiliate.bank_account_number),
      holder: optional(affiliate.bank_account_name),
      complete: Boolean(affiliate.has_bank_account),
    } : null),
  };

  const page = AffiliateAccountLayout({
    activePath: context?.path ?? "/profile",
    title: "Profil Saya",
    subtitle: "Akun marketing",
    icon: "user",
    actions: {
      ...affiliateAccountActions(context),
      ...actions,
    },
    children: [
      AffiliateProfileView({
        view,
        actions: {
          editProfile: actions.openEditProfile,
          changePassword: actions.openChangePassword,
          editBank: actions.openBankAccount,
          logout: actions.logout,
        },
        hiddenNodes: [hiddenLegacyLogoutButton("profile_logout_button", actions.logout)],
      }),
    ],
  });

  disposeChildren(root);
  root.replaceChildren(page);
}

function renderBuyerProfile(root, context, profile, actions) {
  const activePath = context?.path ?? "/profile";
  // Gaya rata seperti Riwayat: kartu identitas (satu tombol Edit Profil),
  // Informasi Akun tanpa mengulang nama/email, lalu satu tombol Logout.
  const page = BuyerFlatPage({
    id: "byr_profile_page",
    ds: "buyer.profile.page",
    title: "Profil Saya",
    actions: { navigate: actions.navigate, openCatalog: () => actions.navigate(getBuyerShowroomCatalogUrl() || "/public") },
    body: [
      buyerHeroCard(profile, actions),
      buyerAccountCard(profile),
      buyerLogoutCard(actions),
    ],
  });

  disposeChildren(root);
  root.replaceChildren(
    page,
    BuyerMobileFooterNav({
      activePath,
      items: BUYER_MOBILE_FOOTER_ITEMS,
      onNavigate: (path) => actions.navigate(path),
    }),
  );
}

function disposeChildren(root) {
  root?.querySelectorAll?.("*").forEach((node) => node.dispose?.());
}

function buyerHeroCard(profile, actions) {
  const avatar = avatarNode(profile);
  avatar.classList.remove("h-24", "w-24", "text-2xl", "shadow-[var(--pb-shadow-card)]");
  avatar.classList.add("h-16", "w-16", "text-lg");

  const copy = document.createElement("section");
  copy.className = "grid min-w-0 gap-0.5";
  copy.append(
    textNode("h2", "break-words text-[15px] font-extrabold leading-tight text-[#111111]", profileName(profile)),
    textNode("p", "break-words text-xs text-[#6b6b6b]", compactContact(profile)),
  );
  const who = document.createElement("section");
  who.className = "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3";
  who.append(avatar, copy);

  const edit = Button({ label: "Edit Profil", onClick: actions.openEditProfile, designHook: "shared.button.primary" });
  edit.id = "byr_profile_edit_button";
  edit.prepend(createIcon("edit", { className: "block h-4 w-4 leading-none" }));

  const card = FlatCard({
    id: "byr_profile_identity_card",
    children: [who, edit, hiddenLegacyLogoutButton("byr_profile_logout_button", actions.logout)],
  });
  card.dataset.ds = "buyer.profile.identity_card";
  return card;
}

function buyerAccountCard(profile) {
  const card = FlatCard({
    id: "byr_profile_account_card",
    title: "Informasi Akun",
    children: [FlatRows([
      ["Nomor HP", cleanValue(profile.phone_number || profile.phone)],
      ["Level User", cleanValue(roleLabel(profile.role))],
      ["Status akun", accountStatusLabel(profile.account_status)],
      ["Tanggal bergabung", cleanValue(formatDate(profile.created_at))],
    ])],
  });
  card.dataset.ds = "buyer.profile.info_card";
  return card;
}

function buyerLogoutCard(actions) {
  const logout = roleSpecificLogoutButton("byr_profile_footer_role_specific_logout_button", actions.logout);
  const card = FlatCard({
    id: "byr_profile_logout_card",
    title: "Keluar dari akun",
    note: "Gunakan logout saat Anda selesai memakai akun di perangkat ini.",
    children: [hiddenLegacyLogoutButton("byr_profile_footer_logout_button", actions.logout), logout],
  });
  card.dataset.ds = "buyer.profile.logout_card";
  return card;
}

function pageHeader(profile, actions) {
  const blocked = isAdminImpersonatingAffiliate();
  const edit = adminAction({
    id: "profile_edit_button",
    label: blocked ? "Profil Dikunci" : "Edit Profil",
    icon: "edit",
    variant: "netral",
    disabled: blocked,
    onClick: blocked ? null : actions.openEditProfile,
  });
  const password = adminAction({
    id: "profile_change_password_button",
    label: blocked ? "Password Dikunci" : "Ubah Password",
    icon: "lock",
    variant: "netral",
    disabled: blocked,
    onClick: blocked ? null : actions.openChangePassword,
  });
  return AdminPageHeader({
    id: "profile_header_section",
    title: "Profil Saya",
    actions: [password, edit],
  });
}

function profileGrid(profile, actions) {
  const grid = document.createElement("div");
  grid.className = "prf-grid";
  grid.append(identityCard(profile, actions), detailPanel(profile));
  return grid;
}

function identityCard(profile, actions) {
  const card = AdminCard({ id: "profile_identity_section", className: "prf-identity", tag: "aside" });

  const top = document.createElement("div");
  top.className = "prf-identity-top";
  const copy = document.createElement("div");
  copy.className = "prf-identity-copy";
  copy.append(
    textNode("p", "prf-identity-name", profileName(profile)),
    textNode("p", "prf-identity-email", cleanValue(profile.email)),
    adminPills([
      adminPill(roleLabel(profile.role) || "Admin", "info"),
      adminPill(accountStatusLabel(profile.account_status), profile.account_status === "active" ? "success" : "neutral"),
    ]),
  );
  top.append(avatarNode(profile), copy);

  // Tanggal akun cukup dua baris kecil di sini, tidak perlu kartu sendiri.
  const login = document.createElement("dl");
  login.id = "profile_login_section";
  login.className = "prf-dates";
  [
    ["calendar", "Dibuat", formatDate(profile.created_at)],
    ["history", "Diperbarui", formatDate(profile.updated_at)],
  ].forEach(([icon, label, value]) => {
    const row = document.createElement("div");
    row.className = "prf-date";
    const term = document.createElement("dt");
    term.append(createIcon(icon), document.createTextNode(label));
    row.append(term, textNode("dd", "", cleanValue(value)));
    login.append(row);
  });

  const foot = document.createElement("div");
  foot.className = "prf-identity-foot";
  const logout = adminAction({ id: "profile_role_specific_logout_button", label: "Logout", icon: "logout", variant: "tidak", onClick: actions.logout });
  foot.append(hiddenLegacyLogoutButton("profile_logout_button", actions.logout), logout);

  card.append(top, login, foot);
  return card;
}

function detailPanel(profile) {
  const panel = document.createElement("div");
  panel.className = "prf-details";

  if (isAdminImpersonatingAffiliate()) {
    panel.append(adminMessage({ id: "profile_locked_notice", tone: "warning", text: "Anda sedang login sebagai marketing melalui akun admin. Perubahan profil dan password diblokir untuk menjaga keamanan akun target." }));
  }

  // Status akun sudah tampil sebagai label di kartu kiri, jadi tidak diulang.
  panel.append(
    detailSection("profile_account_section", "Informasi akun", "idCard", [
      ["user", "Username", profile.username || profile.email || "-"],
      ["idCard", "Nama lengkap", profileName(profile)],
      ["envelope", "Email", profile.email || "-"],
      ["phone", "Nomor HP", profile.phone_number || profile.phone || "-"],
    ]),
  );

  return panel;
}

function detailSection(id, title, icon, rows) {
  const card = AdminCard({ id });
  card.append(AdminCardHead({ title, icon }));
  const list = document.createElement("dl");
  list.className = "adu-card-body prf-facts";
  rows.forEach(([rowIcon, label, value]) => {
    const item = document.createElement("div");
    item.className = "prf-fact";
    const badge = document.createElement("span");
    badge.className = "prf-fact-icon";
    badge.setAttribute("aria-hidden", "true");
    badge.append(createIcon(rowIcon));
    const copy = document.createElement("div");
    copy.className = "prf-fact-copy";
    copy.append(textNode("dt", "", label), textNode("dd", "", cleanValue(value)));
    item.append(badge, copy);
    list.append(item);
  });
  card.append(list);
  return card;
}

function relationRows(profile) {
  const showroom = profile.showroom ?? null;
  const affiliate = profile.affiliate ?? null;
  return [
    ["Karyawan terkait", profile.employee?.name || "-"],
    ["Santri terkait", profile.student?.name || "-"],
    ["Wali santri terkait", profile.guardian?.name || "-"],
    ["Showroom terkait", showroom?.name || "-"],
    ["Marketing terkait", affiliate?.referral_code || "-"],
    ["Referensi lain", profile.reference_note || profile.fid_keterangan || "-"],
  ];
}

function hiddenLegacyLogoutButton(id, onClick) {
  const button = Button({ label: "Logout", variant: "danger", onClick, designHook: "shared.button.danger" });
  button.id = id;
  button.hidden = true;
  button.setAttribute("aria-hidden", "true");
  button.classList.add("hidden");
  button.prepend(createIcon("unlock", { className: "block h-4 w-4 leading-none" }));
  return button;
}

function roleSpecificLogoutButton(id, onClick, extraClasses = []) {
  const button = Button({ label: "Logout", variant: "danger", onClick, designHook: "shared.button.danger" });
  button.id = id;
  button.classList.add(...extraClasses);
  button.prepend(createIcon("unlock", { className: "block h-4 w-4 leading-none" }));
  return button;
}

function openEditProfileModal(profile, onSaved) {
  let saving = false;
  let mounted = true;
  let errors = {};
  const draft = {
    name: profileName(profile) === "User" ? "" : profileName(profile),
    email: profile.email || "",
    phone_number: profile.phone_number || "",
    address: profile.address || "",
  };

  const renderModal = () => {
    const form = document.createElement("form");
    form.id = "profile_edit_form";
    form.className = "grid min-w-0 gap-4";
    const cancelEdit = () => {
      mounted = false;
      closeModal({ notify: false });
    };
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errors = validateProfile(draft);
      if (Object.keys(errors).length) {
        renderModal();
        return;
      }
      saving = true;
      renderModal();
      const payload = {
        name: draft.name.trim(),
        email: draft.email.trim(),
        phone_number: draft.phone_number.trim() || null,
        address: draft.address.trim() || null,
      };
      try {
        const updated = await profileResource.updateMe(payload);
        syncAuthUserPatch(updated ?? payload, { source: "profile:update" });
        showToast("Profil berhasil diperbarui.", { type: "success" });
        mounted = false;
        closeModal({ notify: false });
        onSaved?.();
      } catch (error) {
        errors = normalizeErrors(error);
        showToast(error.message || "Gagal memperbarui profil.", { type: "error" });
      } finally {
        saving = false;
        if (mounted) {
          renderModal();
        }
      }
    });

    form.append(
      formInput("Nama lengkap", "profile_name_input", "text", draft.name, (value) => { draft.name = value; }, errors.name, saving),
      // Email dikunci. Ia dipakai sebagai identitas login dan ditautkan ke akun
      // Google, jadi mengubahnya di sini akan memutus jalan masuk pemiliknya
      // sendiri. Nilainya tetap ikut terkirim supaya payload-nya tidak berubah
      // bentuk, tapi isinya selalu sama dengan yang tersimpan.
      formInput("Email", "profile_email_input", "email", draft.email, (value) => { draft.email = value; }, errors.email, true, "Email tidak dapat diubah."),
      formInput("Nomor HP", "profile_phone_input", "text", draft.phone_number, (value) => { draft.phone_number = value; }, errors.phone_number, saving),
      formTextarea("Alamat", "profile_address_input", draft.address, (value) => { draft.address = value; }, errors.address, saving),
      modalActions(saving, saving ? "Menyimpan..." : "Simpan", cancelEdit),
    );

    openModal(form, {
      key: PROFILE_MODAL_KEY,
      title: "Edit Profil",
      size: "lg",
      footer: null,
      panelId: "profile_edit_modal",
      headerId: "profile_edit_modal_header",
      bodyId: "profile_edit_modal_body",
    });
  };

  renderModal();
}

const BANK_FIELDS = ["bank_type", "bank_account_number", "bank_account_name", "has_bank_account"];

function pickBankFields(affiliate) {
  return Object.fromEntries(BANK_FIELDS.filter((key) => affiliate && key in affiliate).map((key) => [key, affiliate[key]]));
}

/**
 * Rekening komisi marketing (tugas 085): Bank dari Master Bank, Nomor
 * rekening, Atas nama -- ketiganya wajib. Sama dengan aturan server
 * (BankAccountInput). Rekening tersimpan tidak bisa dikosongkan.
 */
function validateBankAccount(draft) {
  const errors = {};
  if (!draft.bank_type) {
    errors.bank_type = "Pilih bank.";
  }
  const number = draft.bank_account_number.trim();
  const numberError = number ? accountNumberError("Nomor rekening", number) : "Nomor rekening wajib diisi.";
  if (numberError) {
    errors.bank_account_number = numberError;
  }
  const holder = draft.bank_account_name.replace(/\s+/g, " ").trim();
  if (!holder) {
    errors.bank_account_name = "Atas nama rekening wajib diisi.";
  } else if (holder.length > BANK_ACCOUNT_NAME_MAX) {
    errors.bank_account_name = `Atas nama rekening maksimal ${BANK_ACCOUNT_NAME_MAX} karakter.`;
  }
  return errors;
}

function openBankAccountModal(affiliate, banks, onSaved) {
  let saving = false;
  let mounted = true;
  let errors = {};
  const draft = {
    bank_type: String(affiliate?.bank_type ?? ""),
    bank_account_number: String(affiliate?.bank_account_number ?? ""),
    bank_account_name: String(affiliate?.bank_account_name ?? ""),
  };

  const renderModal = () => {
    const form = document.createElement("form");
    form.id = "profile_bank_form";
    form.className = "grid min-w-0 gap-4";
    form.noValidate = true;
    const cancel = () => {
      mounted = false;
      closeModal({ notify: false });
    };
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      draft.bank_type = String(new FormData(form).get("bank_type") ?? "").trim();
      errors = validateBankAccount(draft);
      if (Object.keys(errors).length) {
        renderModal();
        return;
      }
      saving = true;
      renderModal();
      try {
        const saved = await affiliateDashboardResource.updateBankAccount({
          bank_type: draft.bank_type,
          bank_account_number: draft.bank_account_number.trim(),
          bank_account_name: draft.bank_account_name.replace(/\s+/g, " ").trim(),
        });
        showToast("Rekening berhasil disimpan.", { type: "success" });
        mounted = false;
        closeModal({ notify: false });
        onSaved?.(saved ?? {});
      } catch (error) {
        errors = error?.errors && !Array.isArray(error.errors) ? { ...error.errors } : normalizeErrors(error);
        showToast(error.message || "Rekening belum tersimpan.", { type: "error" });
      } finally {
        saving = false;
        if (mounted) {
          renderModal();
        }
      }
    });

    const bankWrap = document.createElement("div");
    bankWrap.className = "grid min-w-0 gap-1";
    const bankSelect = SearchableSelect({
      id: "profile_bank_type_input",
      name: "bank_type",
      label: "Bank",
      value: draft.bank_type,
      options: bankSelectOptions(banks, draft.bank_type),
      emptyLabel: "Bank tidak ditemukan",
      optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }),
    });
    bankSelect.addEventListener("change", () => {
      draft.bank_type = String(new FormData(form).get("bank_type") ?? "").trim();
    });
    bankWrap.append(bankSelect);
    if (!banks.length) {
      bankWrap.append(textNode("span", "text-[10px] font-semibold text-[var(--pb-text-muted)]", "Daftar bank sedang dimuat. Tutup lalu buka lagi bila daftarnya kosong."));
    }
    if (errors.bank_type) {
      bankWrap.append(textNode("span", "text-[10px] font-semibold text-[var(--pb-danger)]", errors.bank_type));
    }

    const intro = textNode("p", "text-xs font-medium leading-5 text-[var(--pb-text-muted)]", "Komisi Anda ditransfer admin ke rekening ini. Pastikan nama sesuai buku tabungan.");
    const numberField = formInput("Nomor rekening", "profile_bank_account_number_input", "text", draft.bank_account_number, (value) => { draft.bank_account_number = value; }, errors.bank_account_number, saving, "Hanya angka.");
    numberField.querySelector("input")?.setAttribute("inputmode", "numeric");
    const holderField = formInput("Atas nama rekening", "profile_bank_account_name_input", "text", draft.bank_account_name, (value) => { draft.bank_account_name = value; }, errors.bank_account_name, saving, "Sesuai buku tabungan.");
    holderField.querySelector("input")?.setAttribute("maxlength", String(BANK_ACCOUNT_NAME_MAX));

    form.append(intro, bankWrap, numberField, holderField, modalActions(saving, saving ? "Menyimpan..." : "Simpan rekening", cancel));

    openModal(form, {
      key: BANK_MODAL_KEY,
      title: "Rekening komisi",
      size: "lg",
      footer: null,
      panelId: "profile_bank_modal",
      headerId: "profile_bank_modal_header",
      bodyId: "profile_bank_modal_body",
    });
  };

  renderModal();
}

function openChangePasswordModal() {
  let saving = false;
  let mounted = true;
  let errors = {};
  const draft = {
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  };

  const renderModal = () => {
    const form = document.createElement("form");
    form.className = "grid min-w-0 gap-4";
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errors = validatePassword(draft);
      if (Object.keys(errors).length) {
        renderModal();
        return;
      }
      saving = true;
      renderModal();
      try {
        await profileResource.changePassword(draft);
        showToast("Password berhasil diperbarui.", { type: "success" });
        mounted = false;
        closeModal({ notify: false });
      } catch (error) {
        errors = normalizeErrors(error);
        showToast(error.message || "Gagal mengubah password.", { type: "error" });
      } finally {
        saving = false;
        if (mounted) {
          renderModal();
        }
      }
    });

    form.append(
      formInput("Password lama", "profile_current_password_input", "password", draft.current_password, (value) => { draft.current_password = value; }, errors.current_password, saving),
      formInput("Password baru", "profile_new_password_input", "password", draft.new_password, (value) => { draft.new_password = value; }, errors.new_password, saving),
      formInput("Konfirmasi password baru", "profile_new_password_confirmation_input", "password", draft.new_password_confirmation, (value) => { draft.new_password_confirmation = value; }, errors.new_password_confirmation, saving),
      modalActions(saving, saving ? "Menyimpan..." : "Simpan Password", () => {
        mounted = false;
        closeModal({ notify: false });
      }),
    );

    openModal(form, {
      key: PASSWORD_MODAL_KEY,
      title: "Ubah Password",
      description: "Gunakan password baru minimal 6 karakter.",
      size: "lg",
      footer: null,
      panelId: "profile_password_modal",
      headerId: "profile_password_modal_header",
      bodyId: "profile_password_modal_body",
      closeButtonId: "profile_password_modal_close_button",
    });
  };

  renderModal();
}

function openLogoutConfirmModal() {
  let processing = false;
  const logoutPath = logoutRedirectPath(authStore.role());

  const renderModal = () => {
    const content = document.createElement("section");
    content.id = "profile_logout_confirm_content";
    content.className = "grid min-w-0 gap-5";

    const message = document.createElement("section");
    message.className = "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[1.25rem] border border-[color-mix(in_srgb,var(--pb-danger)_18%,var(--pb-border))] bg-[var(--pb-surface-muted)] p-4";
    message.append(
      iconBox("unlock", "h-11 w-11 rounded-full bg-[color-mix(in_srgb,var(--pb-danger)_12%,white)] text-[var(--pb-danger)]"),
      textWrap("Keluar dari akun?", "Anda akan keluar dari sesi saat ini dan perlu login kembali untuk mengakses akun."),
    );

    const actions = document.createElement("section");
    actions.className = "flex flex-col-reverse gap-2 border-t border-[var(--pb-border)] pt-4 sm:flex-row sm:justify-end";

    const cancel = Button({
      label: "Batal",
      variant: "secondary",
      disabled: processing,
      onClick: () => closeModal({ notify: false }),
      designHook: "shared.button.secondary",
    });
    cancel.id = "profile_logout_cancel_button";

    const confirm = Button({
      label: processing ? "Memproses..." : "Ya, Logout",
      variant: "danger",
      disabled: processing,
      onClick: async () => {
        processing = true;
        renderModal();
        try {
          await authService.logout();
          closeModal({ notify: false });
          showToast("Logout berhasil.", { type: "success" });
          navigateTo(logoutPath);
        } catch (error) {
          processing = false;
          renderModal();
          showToast(error.message || "Logout gagal.", { type: "error" });
        }
      },
      designHook: "shared.button.danger",
    });
    confirm.id = "profile_logout_confirm_button";
    confirm.prepend(createIcon("unlock", { className: "block h-4 w-4 leading-none" }));

    actions.append(cancel, confirm);
    content.append(message, actions);

    openModal(content, {
      key: LOGOUT_MODAL_KEY,
      title: "Konfirmasi Logout",
      description: "",
      size: "md",
      footer: null,
      panelId: "profile_logout_confirm_modal",
      headerId: "profile_logout_confirm_modal_header",
      bodyId: "profile_logout_confirm_modal_body",
      closeButtonId: "profile_logout_confirm_modal_close_button",
    });
  };

  renderModal();
}

function formInput(label, id, type, value, onChange, error, disabled, hint = "") {
  const wrap = document.createElement("label");
  wrap.className = "grid min-w-0 gap-1 text-xs font-bold text-[var(--pb-text-strong)]";
  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  input.value = value;
  input.disabled = disabled;
  input.className = "min-h-11 w-full rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 text-xs font-semibold text-[var(--pb-text)] outline-none focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:bg-[var(--pb-surface-muted)] disabled:opacity-70";
  input.addEventListener("input", () => onChange(input.value));
  wrap.append(textNode("span", "", label), input);
  if (hint) {
    wrap.append(textNode("span", "text-[10px] font-semibold text-[var(--pb-text-muted)]", hint));
  }
  if (error) {
    wrap.append(textNode("span", "text-[10px] font-semibold text-[var(--pb-danger)]", error));
  }
  return wrap;
}

function formTextarea(label, id, value, onChange, error, disabled) {
  const wrap = document.createElement("label");
  wrap.className = "grid min-w-0 gap-1 text-xs font-bold text-[var(--pb-text-strong)]";
  const input = document.createElement("textarea");
  input.id = id;
  input.value = value;
  input.disabled = disabled;
  input.rows = 3;
  input.className = "min-h-24 w-full resize-y rounded-[1rem] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2 text-xs font-semibold text-[var(--pb-text)] outline-none focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:opacity-60";
  input.addEventListener("input", () => onChange(input.value));
  wrap.append(textNode("span", "", label), input);
  if (error) {
    wrap.append(textNode("span", "text-[10px] font-semibold text-[var(--pb-danger)]", error));
  }
  return wrap;
}

function modalActions(saving, submitLabel, onCancel) {
  const actions = document.createElement("section");
  actions.className = "flex flex-col-reverse gap-2 border-t border-[var(--pb-border)] pt-4 sm:flex-row sm:justify-end";
  const cancel = Button({ label: "Batal", variant: "secondary", onClick: onCancel, designHook: "shared.button.secondary" });
  cancel.disabled = saving;
  const submit = Button({ label: submitLabel, disabled: saving, designHook: "shared.button.primary" });
  submit.type = "submit";
  actions.append(cancel, submit);
  return actions;
}

function validateProfile(draft) {
  const errors = {};
  if (!draft.name.trim()) {
    errors.name = "Nama lengkap wajib diisi.";
  }
  if (!draft.email.trim()) {
    errors.email = "Email wajib diisi.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.email = "Email tidak valid.";
  }
  return errors;
}

function validatePassword(draft) {
  const errors = {};
  if (!draft.current_password) {
    errors.current_password = "Password lama wajib diisi.";
  }
  if (!draft.new_password) {
    errors.new_password = "Password baru wajib diisi.";
  } else if (draft.new_password.length < 6) {
    errors.new_password = "Password baru minimal 6 karakter.";
  }
  if (draft.new_password !== draft.new_password_confirmation) {
    errors.new_password_confirmation = "Konfirmasi password baru tidak sama.";
  }
  return errors;
}

function normalizeErrors(error) {
  const list = Array.isArray(error?.errors) ? error.errors : [];
  if (!list.length && error?.response?.errors && typeof error.response.errors === "object") {
    return error.response.errors;
  }
  return list.reduce((carry, item) => {
    if (Array.isArray(item) && item.length >= 2) {
      carry[item[0]] = item[1];
    }
    return carry;
  }, {});
}

function resolveProfile() {
  const working = appStore.get("working.profilePage.profile.data", null);
  const authUser = authStore.user();
  return mergeActiveUserIdentity(working, authUser);
}

function avatarNode(profile) {
  const wrap = document.createElement("span");
  wrap.className = "inline-flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] text-2xl font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)]";
  const src = avatarSource(profile);
  if (src) {
    const image = document.createElement("img");
    image.src = normalizeImageUrl(src);
    image.alt = "Foto profil";
    image.loading = "lazy";
    image.className = "block h-full w-full object-cover";
    image.addEventListener("error", () => {
      wrap.textContent = initials(profile);
    }, { once: true });
    wrap.append(image);
    return wrap;
  }
  wrap.textContent = initials(profile);
  return wrap;
}

/* ---------- Foto profil akun showroom ---------- */

const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const avatarState = { busy: "" };

function canManageAvatar(profile) {
  return ["seller", "seller_staff"].includes(String(profile?.role ?? ""));
}

async function uploadAvatar(file) {
  if (avatarState.busy) {
    return;
  }
  if (!AVATAR_TYPES.includes(String(file.type ?? "").toLowerCase())) {
    showToast("Foto profil harus berformat JPG, PNG, atau WEBP.", { type: "error" });
    return;
  }
  if (file.size > AVATAR_MAX_BYTES) {
    showToast("Ukuran foto profil maksimal 2 MB.", { type: "error" });
    return;
  }

  await runAvatarAction("upload", () => profileResource.uploadAvatar(file), "Foto profil berhasil diperbarui.");
}

async function confirmRemoveAvatar() {
  if (avatarState.busy) {
    return;
  }
  const confirmed = await confirmDialog({
    title: "Hapus foto profil?",
    message: "Tampilan akan kembali memakai inisial nama.",
    confirmLabel: "Hapus foto",
    tone: "danger",
    key: AVATAR_REMOVE_MODAL_KEY,
  });
  if (confirmed) {
    await removeAvatar();
  }
}

async function removeAvatar() {
  if (avatarState.busy) {
    return;
  }
  await runAvatarAction("remove", () => profileResource.removeAvatar(), "Foto profil berhasil dihapus.");
}

async function runAvatarAction(kind, request, successMessage) {
  avatarState.busy = kind;
  appStore.patchState("ui.profileAvatar", { busy: kind }, "profile:avatar-busy");
  try {
    const updated = await request();
    avatarState.busy = "";
    syncAuthUserPatch({ avatar_url: updated?.avatar_url ?? null }, { source: "profile:avatar" });
    showToast(successMessage, { type: "success" });
  } catch (error) {
    avatarState.busy = "";
    const message = error?.errors?.avatar || error?.message || "Foto profil gagal diproses.";
    showToast(String(message), { type: "error" });
    appStore.patchState("ui.profileAvatar", { busy: "" }, "profile:avatar-idle");
  }
}

function avatarSource(profile) {
  return profile.avatar_url || profile.photo_url || profile.profile_photo_url || "";
}

function textWrap(label, value) {
  const wrap = document.createElement("section");
  wrap.className = "grid min-w-0 gap-0.5";
  wrap.append(
    textNode("span", "text-[10px] font-black uppercase tracking-normal text-[var(--pb-text-muted)]", label),
    textNode("span", "break-words text-xs font-bold text-[var(--pb-text)]", value || "-"),
  );
  return wrap;
}

function iconBox(icon, className) {
  const wrap = document.createElement("span");
  wrap.className = `inline-flex shrink-0 items-center justify-center ${className}`;
  wrap.append(createIcon(icon, { className: "block h-4 w-4 leading-none" }));
  return wrap;
}

function closeProfileModal(key) {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === key) {
    closeModal({ notify: false });
  }
}

function profileName(profile) {
  return cleanValue(profile.name || profile.full_name || profile.username, "User");
}

function initials(profile) {
  return profileName(profile).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "U";
}

function accountStatusLabel(status) {
  const labels = {
    active: "Aktif",
    pending: "Pending",
    suspended: "Nonaktif",
  };
  return labels[status] ?? statusLabel(status || "Belum diisi");
}

function branchLabel(profile) {
  return cleanValue(profile.branch?.name || profile.cabang?.name || profile.showroom?.name);
}

function statusLabel(value) {
  return cleanValue(value).replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function compactContact(profile) {
  const email = cleanValue(profile.email, "");
  const phone = cleanValue(profile.phone_number || profile.phone, "");
  return [email, phone].filter(Boolean).join(" | ") || "Kontak belum diisi";
}

function cleanValue(value, fallback = "Belum diisi") {
  if (value === null || value === undefined) {
    return fallback;
  }
  const text = String(value).trim();
  if (!text || text === "-" || text.toLowerCase() === "null" || text.toLowerCase() === "undefined" || text === "Invalid Date") {
    return fallback;
  }
  return text;
}

function normalizeImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) {
    return value;
  }
  return `/${value}`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
