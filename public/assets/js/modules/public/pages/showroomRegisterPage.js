import { apiClient, apiErrorMessage } from "../../../core/apiClient.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { phoneNumberError } from "../../../utils/contactNumber.js";
import { proofFileError } from "../../../utils/proofFile.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { authService } from "../../../core/auth.js";
import { authStore } from "../../../state/authStore.js";
import { Button } from "../../../ui/primitives/button.js";
import { createBackgroundVideoLayer } from "../../../ui/composites/backgroundVideo.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { PlanFirstPaymentNote, PlanOriginalPrice } from "../../../ui/primitives/planOriginalPrice.js";
import { brandConfig } from "../../../theme/brandConfig.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { showPaymentSuccessDialog } from "../../../ui/composites/paymentSuccessDialog.js";
import { EmailVerificationPanel } from "../../../ui/composites/emailVerificationPanel.js";
import { closeRegistrationEmailCodeDialog, isRegistrationEmailCodeDialogOpen, openRegistrationEmailCodeDialog } from "../../../ui/composites/registrationEmailCodeDialog.js";
import { registrationEmailService } from "../../auth/services/registrationEmailService.js";
import { subscriptionMidtransMethod, subscriptionVaPaidAmount, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import { activeSubscriptionPlans, selectedSubscriptionPlan } from "../services/subscriptionPricing.js";
import { billingOptionLabel, featuredBillingOption, findPlanBillingOption, monthlyEquivalent, planBillingOptions, planWithBillingOption } from "../../../utils/planBillingOptions.js";
import { badgeStatesSaving, planPriceView } from "../../../utils/planPrice.js";
import { marketingLimitLine } from "../../../utils/marketingLimit.js";
import { billingCycleMonths } from "../../../utils/billingCycle.js";
import { recommendedLabel } from "../../../utils/planRecommendedLabel.js";
import { customDomainLine } from "../../../utils/planCustomDomain.js";
import { sliderPlanLine } from "../../../utils/showroomSliderLimit.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { PaymentMethodSwitch, automaticPaymentLockedReason } from "../../../ui/composites/paymentMethodSwitch.js";
import { registrationPaymentOpen, sellerRegistrationComplete } from "../../../utils/sellerRegistration.js";
import { requestManualTransferEmailOnce, subscriptionManualTransferKey } from "../../../utils/manualTransferEmail.js";
import { registrationSlugLocked, registrationSlugRecheck } from "../../../utils/registrationSlugRecheck.js";
import { storedPartnerCode } from "../../partner/services/partnerReferralStore.js";

const SHOWROOM_REGISTER_FALLBACK = "bg-[radial-gradient(circle_at_12%_10%,color-mix(in_srgb,var(--pb-brand-primary)_18%,transparent),transparent_32%),radial-gradient(circle_at_88%_18%,color-mix(in_srgb,var(--pb-brand-accent)_16%,transparent),transparent_30%),linear-gradient(135deg,#faf4ed,#f8fcfb_44%,#e4f2f0)]";

/**
 * Warna halaman depan carlynk.id (carlynkLanding/styles.js: hijau tua dan
 * emas). Halaman daftar adalah lanjutan langsung dari tombol "Daftar" di
 * sana, jadi memakai warna yang sama, bukan warna tema aplikasi.
 */
const LANDING_PALETTE = Object.freeze({
  "--pb-brand-primary": "#00636b",
  "--pb-brand-secondary": "#003f46",
  "--pb-brand-accent": "#c1a372",
  "--pb-btn-primary-from": "#00545d",
  "--pb-btn-primary-to": "#00747a",
  "--pb-form-focus": "#00636b",
});

// Sama dengan AuthService::SHOWROOM_SLUG_MIN_LENGTH. Alamat 1 huruf boleh,
// kecuali kata yang dipakai halaman sistem (a, s, af), yang ditolak server.
const SLUG_MIN_LENGTH = 1;
const SLUG_MAX_LENGTH = 80;

export function showroomCityOptions(cities = []) {
  return (Array.isArray(cities) ? cities : [])
    .filter((city) => (city?.status ?? "active") === "active")
    .map((city) => {
      const value = String(city?.name ?? city?.city_name ?? "").trim();
      const provinceName = String(city?.province_name ?? "").trim();
      const displayName = value.replace(/^Kabupaten\s+/i, "");

      return value
        ? { value, label: provinceName ? `${displayName}, ${provinceName}` : displayName }
        : null;
    })
    .filter(Boolean);
}

export function showroomCityValue(options = [], enteredValue = "") {
  const entered = String(enteredValue ?? "").trim();
  const selected = (Array.isArray(options) ? options : []).find((option) => (
    String(option?.value ?? "").trim() === entered
    || String(option?.label ?? "").trim() === entered
  ));

  return selected ? String(selected.value) : entered;
}

/**
 * Registration-only entry point for showrooms. There is deliberately no login
 * form here — signing in happens from the landing page.
 *
 * Urutannya: pilih paket (dan durasinya) -> isi data showroom -> konfirmasi
 * email -> bayar. Paket dari langkah pertama baru disimpan ke showroom
 * setelah email dikonfirmasi, karena sesi baru ada saat itu (PATCH
 * /showrooms/me). Harga yang ditagihkan tetap ditentukan server dari Master
 * Harga (ShowroomService::resolveSelectedPlan()).
 */
export function ShowroomRegisterPage() {
  let root = null;
  let backgroundVideoLayer = null;
  const state = {
    isSubmitting: false,
    error: "",
    fieldErrors: {},
    registered: null,
    cities: [],
    // Keeps the typed values across re-renders so a failed submit never wipes
    // a long form.
    draft: {},
    plans: [],
    selectedPlanId: null,
    // Durasi paket yang dipilih: teks periode Master Harga (mis. "/tahun").
    // null = durasi utama paket (utils/planBillingOptions.js).
    selectedBillingPeriod: null,
    // Langkah "Pilih paket" sudah dilewati: paket dipilih di halaman ini atau
    // lewat tombol paket di landing (?paket=).
    planChosen: false,
    // Showroom yang sudah disetujui dan sedang login: nama showroomnya untuk
    // pesan "Anda sudah punya showroom" (existingShowroomPanel).
    existingShowroomName: "",
    isLeavingSession: false,
    leaveSessionError: "",
    isSelectingPlan: false,
    planError: "",
    // Cuma menahan di pilihan paket kalau memang ada paket aktif untuk
    // dipilih -- showroom yang mendaftar sebelum Admin sempat membuat satu
    // pun paket tidak boleh terjebak tanpa jalan keluar.
    planConfirmed: false,
    // Langkah bayar: daftar "Tampilkan paket lain" sedang terbuka.
    showOtherPlans: false,
    // Showroom dari server setelah paket disimpan: harga yang benar-benar
    // ditagihkan (selected_plan_price).
    savedShowroom: null,
    subscriptionDestination: null,
    paymentProofFile: null,
    paymentNote: "",
    isSubmittingProof: false,
    paymentError: "",
    // Sama seperti planConfirmed -- kalau memang tidak ada paket untuk
    // dipilih, tidak ada juga yang perlu dibayar, jadi langkah ini dilewati.
    paymentSubmitted: false,
    // Tombol "Periksa status" / "Buka dasbor" di langkah terakhir.
    isCheckingStatus: false,
    statusMessage: "",
    // "midtrans" (Virtual Account, instan -- ditampilkan lebih dulu) atau
    // "manual" (transfer + upload bukti, alur lama, tetap tersedia).
    paymentMethodTab: "midtrans",
    midtransShowroom: null,
    midtransPanelWidget: null,
    // Selama email belum dikonfirmasi: { email, password, state }. Password
    // hanya disimpan di memori untuk kirim ulang/ganti email, lalu dibuang.
    verification: null,
    verificationWidget: null,
    // Tombol "Verifikasi" di kolom Email, sebelum akunnya dibuat:
    // emailVerification = { email, token, expiresAt } setelah kode dari email
    // cocok (tokennya ikut dikirim saat mendaftar dan hanya berlaku untuk
    // email itu), emailCode = { email, sent, resendAt, expiresAt, ttlMinutes,
    // limitMessage } untuk kode terakhir yang diminta (expiresAt: akhir masa
    // berlakunya, selama itu tombol "Verifikasi" hanya membuka popupnya;
    // limitMessage: batas kirim harian sudah tercapai),
    // emailDialogEmail = email yang popup kodenya masih terbuka (belum
    // ditutup pengguna). Ketiganya, bersama isian
    // formulir tanpa password, disimpan di tab ini (REGISTER_SESSION_KEY)
    // supaya bertahan saat halaman dimuat ulang.
    emailVerification: null,
    emailCode: null,
    emailDialogEmail: null,
    // Pengecat kolom Email milik formulir yang sedang tampil, dipanggil
    // popup kode setelah emailnya terverifikasi.
    emailHooks: null,
    // Isian formulir dipulihkan dari tab ini setelah dimuat ulang.
    draftRestored: false,
    // Hasil cek email dan alamat halaman yang sudah didapat, supaya render
    // ulang tidak memeriksa nilai yang sama lagi.
    emailChecks: new Map(),
    slugChecks: new Map(),
    // Langkah bayar setelah pembayaran kedaluwarsa: isian cek alamat halaman
    // (registrationSlugRecheck). value = isian yang sedang diketik (null =
    // alamat awal), saved = alamat baru baru saja disimpan. Hasil cek alamat
    // di sini disimpan terpisah dari langkah pertama karena pesannya beda.
    slugRecheck: null,
    slugRecheckChecks: new Map(),
  };

  const getBackgroundVideoLayer = () => {
    backgroundVideoLayer ??= createBackgroundVideoLayer({
      id: "showroom_register_background_video_layer",
      fallbackClassName: SHOWROOM_REGISTER_FALLBACK,
      overlayClassName: "bg-white/42",
    });
    return backgroundVideoLayer;
  };

  const rerender = (context) => render(root, context, state, handlers);

  const handlers = {
    async submit(context, payload) {
      state.isSubmitting = true;
      state.error = "";
      state.fieldErrors = {};
      rerender(context);

      try {
        const response = await authService.register({ ...payload, role: "seller" });
        state.registered = {
          showroomName: payload.showroom.name,
          slug: payload.showroom.slug,
          email: payload.email,
        };
        delete state.draft.password;
        delete state.draft.password_confirmation;
        state.emailVerification = null;
        state.emailCode = null;
        state.emailDialogEmail = null;
        forgetRegisterSession();
        // Email yang sudah diverifikasi lewat tombol "Verifikasi" langsung
        // mendapat sesi. Tanpa token itu (mis. halaman lama yang masih
        // terbuka), sesi baru ada setelah kode dari email dimasukkan (lihat
        // AuthService::confirmEmailVerification()) dan halaman ini menampilkan
        // langkah "Cek email Anda".
        const verification = response?.data?.email_verification ?? null;
        if (verification?.required) {
          state.verification = { email: payload.email, password: payload.password, state: verification };
        }
        if (!state.plans.length) {
          state.planConfirmed = true;
          state.paymentSubmitted = true;
        } else {
          // Kalau tab ditutup sebelum email dikonfirmasi, paket ini dipilih
          // lagi otomatis saat pendaftar kembali (resumeExistingRegistration).
          rememberPendingPlan(state);
        }
      } catch (error) {
        state.fieldErrors = normalizeFieldErrors(error);
        // Token kedaluwarsa atau sudah terpakai: tombol "Verifikasi" aktif
        // lagi, dan pesannya tampil di bawah kolom Email.
        if (error?.response?.meta?.email_verification_token_invalid) {
          state.emailVerification = null;
          saveRegisterSession(state);
        }
        // "Validation failed" is the transport-level message; when the server
        // pinpointed fields, point the reader at those instead.
        state.error = state.fieldErrors.payload
          || (Object.keys(state.fieldErrors).length
            ? "Periksa kembali isian yang ditandai."
            : (error?.message || "Pendaftaran showroom gagal."));
      } finally {
        state.isSubmitting = false;
        rerender(context);
      }

      if (!state.registered) {
        focusFirstError(root, state.fieldErrors);
        return;
      }

      // Tanpa langkah konfirmasi email sesinya sudah ada, jadi paketnya
      // langsung disimpan.
      if (!state.verification && !state.planConfirmed && authStore.isAuthenticated()) {
        await handlers.savePlan(context);
      }
    },
    updateDraft(patch) {
      Object.assign(state.draft, patch);
      saveRegisterSession(state);
    },
    async handleEmailConfirmed(context, user) {
      // Cookie sesi sudah dipasang server dan authStore sudah diisi, jadi
      // paket dari langkah pertama (updateMine) bisa langsung disimpan.
      releaseVerificationPanel(state);
      state.verification = null;
      if (state.registered && user?.email) {
        state.registered.email = user.email;
      }
      if (state.plans.length && state.planChosen && selectedPlan(state)) {
        await handlers.savePlan(context);
        return;
      }
      rerender(context);
    },
    handleRegistrationEmailChanged(email) {
      if (state.verification) {
        state.verification.email = email;
      }
      if (state.registered) {
        state.registered.email = email;
      }
      state.draft.email = email;
    },
    restartRegistration(context) {
      releaseVerificationPanel(state);
      state.verification = null;
      state.registered = null;
      state.error = "";
      state.fieldErrors = {};
      rerender(context);
    },
    choosePlan(context, planId) {
      const plan = state.plans.find((item) => item.id === planId);
      if (!plan) {
        return;
      }
      if (state.selectedPlanId !== planId) {
        state.selectedBillingPeriod = null;
      }
      state.selectedPlanId = planId;
      state.planChosen = true;
      state.planError = "";
      if (!state.registered) {
        replacePackageQuery(plan.name);
        saveRegisterSession(state);
      }
      rerender(context);
      scrollToPageTop();
    },
    changePlan(context) {
      state.planChosen = false;
      state.planError = "";
      if (!state.registered) {
        replacePackageQuery("");
      }
      rerender(context);
      scrollToPageTop();
    },
    selectBillingOption(billingPeriod) {
      state.selectedBillingPeriod = billingPeriod;
      saveRegisterSession(state);
    },
    toggleOtherPlans(context) {
      state.showOtherPlans = !state.showOtherPlans;
      rerender(context);
      if (state.showOtherPlans) {
        root?.querySelector("#shr_register_other_plans_list")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    /**
     * Dari langkah bayar: pindah ke paket lain (atau durasi lain dari paket
     * yang sama) sebelum membayar. Paket baru baru disimpan saat pendaftar
     * menekan "Lanjutkan ke pembayaran" di langkah berikutnya.
     */
    switchPlan(context, planId) {
      const plan = state.plans.find((item) => item.id === planId);
      if (!plan) {
        return;
      }
      if (state.selectedPlanId !== planId) {
        state.selectedBillingPeriod = null;
      }
      state.selectedPlanId = planId;
      state.planChosen = true;
      state.planConfirmed = false;
      state.showOtherPlans = false;
      state.planError = "";
      rerender(context);
      scrollToPageTop();
    },
    /** Batal pindah paket: kembali ke langkah bayar dengan paket yang tersimpan. */
    cancelPlanSwitch(context) {
      const showroom = confirmedShowroom(state);
      const plan = state.plans.find((item) => item.name === showroom?.selected_plan_name);
      if (!plan) {
        return;
      }
      state.selectedPlanId = plan.id;
      state.selectedBillingPeriod = findPlanBillingOption(plan, showroom.selected_plan_billing_period)?.billing_period ?? null;
      state.planChosen = true;
      state.planConfirmed = true;
      state.planError = "";
      rerender(context);
      scrollToPageTop();
    },
    async savePlan(context) {
      const plan = selectedPlan(state);
      if (!plan) {
        state.planChosen = false;
        rerender(context);
        return;
      }
      const option = selectedBillingOption(state);

      // Server memutus Virtual Account paket lama begitu paket atau durasinya
      // berganti, jadi transfer ke nomor lama tidak akan tercatat. Pendaftar
      // diingatkan dulu selama VA itu masih bisa dibayar.
      const previous = confirmedShowroom(state);
      const changesPlan = Boolean(previous?.selected_plan_name) && (
        previous.selected_plan_name !== plan.name
        || billingCycleMonths(previous.selected_plan_billing_period) !== billingCycleMonths(option?.billing_period ?? plan.billing_period)
      );
      if (changesPlan && subscriptionVaState(previous) === "waiting") {
        const method = subscriptionMidtransMethod(previous);
        const choiceName = planBillingOptions(plan).length > 1 && option ? `${plan.name} (${billingOptionLabel(option)})` : plan.name;
        const confirmed = await confirmDialog({
          title: `Ganti ke paket ${choiceName}?`,
          message: method.kind === "qris"
            ? `Kode QRIS untuk paket ${previous.selected_plan_name} akan dibatalkan. Jangan bayar dengan kode itu. Setelah ini, pilih metode pembayaran lagi untuk paket ${choiceName}.`
            : `${method.label} untuk paket ${previous.selected_plan_name} akan dibatalkan. Jangan transfer ke nomor itu. Setelah ini, pilih metode pembayaran lagi untuk paket ${choiceName}.`,
          confirmLabel: "Ya, ganti paket",
          cancelLabel: "Batal",
          tone: "danger",
          key: "shr-register-switch-plan-confirm",
        });
        if (!confirmed) {
          return;
        }
      }

      state.isSelectingPlan = true;
      state.planError = "";
      rerender(context);

      try {
        // Harga & periode tagihan tidak dikirim -- server yang menentukan
        // keduanya dari Master Harga berdasarkan nama paket dan durasinya,
        // supaya request yang diutak-atik manual tidak bisa mengaku pilih
        // paket dengan harga karangan (lihat ShowroomService::resolveSelectedPlan()).
        const payload = { selected_plan_name: plan.name };
        if (option?.billing_period) {
          payload.selected_plan_billing_period = option.billing_period;
        }
        state.savedShowroom = await showroomsResource.updateMine(payload);
        // Panel VA membaca showroom ini: setelah ganti paket, VA lama sudah
        // tidak ada dan panel harus menawarkan VA baru.
        state.midtransShowroom = state.savedShowroom;
        state.planConfirmed = true;
        forgetPendingPlan();
      } catch (error) {
        state.planError = error?.message || "Gagal menyimpan pilihan paket harga.";
      } finally {
        state.isSelectingPlan = false;
        rerender(context);
      }
    },
    updateProofFile(context, file, error = "") {
      state.paymentProofFile = file;
      state.paymentError = error;
      rerender(context);
    },
    updateProofNote(note) {
      state.paymentNote = note;
    },
    async submitProof(context) {
      const fileError = proofFileError(state.paymentProofFile);
      if (fileError) {
        state.paymentError = fileError;
        rerender(context);
        return;
      }

      state.isSubmittingProof = true;
      state.paymentError = "";
      rerender(context);

      try {
        await showroomsResource.submitSubscriptionProof(state.paymentProofFile, state.paymentNote);
        state.paymentSubmitted = true;
      } catch (error) {
        state.paymentError = apiErrorMessage(error, "Gagal mengunggah bukti transfer.");
        if (error?.response?.meta?.slug_released) {
          void handlers.reloadRegistrationShowroom(context);
        }
      } finally {
        state.isSubmittingProof = false;
        rerender(context);
      }
    },
    goToLogin(context) {
      context?.router?.navigate("/login/seller");
    },
    openSellerDashboard(context) {
      context?.router?.navigate("/seller");
    },
    /**
     * Dasbor baru terbuka setelah pendaftaran selesai (disetujui dan sudah
     * membayar). Muat ulang status akun dari server dulu: kalau sudah
     * selesai, buka dasbor; kalau belum, tetap di sini dengan pesannya.
     */
    async checkRegistrationStatus(context) {
      if (state.isCheckingStatus) {
        return;
      }
      state.isCheckingStatus = true;
      state.statusMessage = "";
      rerender(context);
      try {
        const response = await apiClient.get("/auth/autologin");
        const user = response.data?.user ?? null;
        authStore.setContext({
          user,
          actor: response.data?.actor ?? null,
          impersonation: response.data?.impersonation ?? null,
        });
        if (sellerRegistrationComplete(user)) {
          state.isCheckingStatus = false;
          context?.router?.navigate("/seller");
          return;
        }
        // Status bukti ada di data showroom, bukan di akun. Kalau Admin
        // menolaknya, kembali ke langkah bayar seperti saat halaman dibuka
        // lagi: alasannya tampil di sana dan bukti baru bisa langsung dikirim
        // lewat cara bayar yang sama.
        const showroom = await showroomsResource.mine();
        if (showroom) {
          state.savedShowroom = showroom;
          state.midtransShowroom = showroom;
        }
        if (registrationPaymentOpen(showroom)) {
          state.paymentSubmitted = false;
          state.paymentProofFile = null;
          state.paymentNote = "";
          state.paymentError = "";
          state.isCheckingStatus = false;
          rerender(context);
          return;
        }
        state.statusMessage = "Pembayaran masih diperiksa Admin. Dasbor showroom terbuka setelah pembayaran dikonfirmasi.";
      } catch (error) {
        state.statusMessage = apiErrorMessage(error, "Status belum bisa diperiksa. Coba lagi.");
      }
      state.isCheckingStatus = false;
      rerender(context);
    },
    async leaveUnfinishedRegistration(context) {
      if (state.isLeavingSession) {
        return;
      }
      state.isLeavingSession = true;
      rerender(context);
      try {
        await authService.logout();
        state.isLeavingSession = false;
        context?.router?.navigate("/login/seller");
        return;
      } catch (error) {
        state.statusMessage = apiErrorMessage(error, "Gagal keluar. Coba lagi.");
      }
      state.isLeavingSession = false;
      rerender(context);
    },
    async leaveSessionForNewRegistration(context) {
      if (state.isLeavingSession) {
        return;
      }
      state.isLeavingSession = true;
      state.leaveSessionError = "";
      rerender(context);
      try {
        await authService.logout();
        state.existingShowroomName = "";
      } catch (error) {
        state.leaveSessionError = apiErrorMessage(error, "Gagal keluar. Coba lagi.");
      }
      state.isLeavingSession = false;
      rerender(context);
    },
    switchPaymentMethodTab(context, tab) {
      state.paymentMethodTab = tab;
      rerender(context);
    },
    updateSlugRecheck(value) {
      state.slugRecheck = { ...(state.slugRecheck ?? {}), value, saved: false, error: "" };
    },
    /**
     * Alamat halaman baru dari isian cek alamat (pembayaran kedaluwarsa).
     * Server memeriksanya lagi dan menolak bila keduluan orang lain.
     */
    async saveRegistrationSlug(context, slug) {
      if (state.slugRecheck?.saving) {
        return;
      }
      state.slugRecheck = { ...(state.slugRecheck ?? {}), value: slug, saving: true, error: "" };
      rerender(context);
      try {
        const showroom = await showroomsResource.updateMine({ slug });
        state.savedShowroom = showroom;
        state.midtransShowroom = showroom;
        if (state.registered) {
          state.registered.slug = showroom?.slug ?? slug;
        }
        state.slugRecheck = { value: null, saving: false, error: "", saved: true };
      } catch (error) {
        state.slugRecheck = { ...state.slugRecheck, saving: false, error: apiErrorMessage(error, "Alamat halaman belum bisa disimpan. Coba lagi.") };
      }
      // Ketersediaan alamat bisa sudah berubah: periksa ulang dari server.
      state.slugRecheckChecks.clear();
      rerender(context);
      root?.querySelector("#shr_register_slug_recheck_input")?.focus({ preventScroll: true });
    },
    /** Pembayaran otomatis untuk pendaftaran; alamat yang ternyata sudah dilepas memuat ulang data showroom. */
    async chargeRegistrationPayment(context, method) {
      try {
        return await showroomsResource.createSubscriptionMidtransCharge(method);
      } catch (error) {
        if (error?.response?.meta?.slug_released) {
          void handlers.reloadRegistrationShowroom(context);
        }
        throw error;
      }
    },
    async reloadRegistrationShowroom(context) {
      try {
        const showroom = await showroomsResource.mine();
        if (showroom) {
          state.savedShowroom = showroom;
          state.midtransShowroom = showroom;
          state.slugRecheck = null;
          state.slugRecheckChecks.clear();
          rerender(context);
        }
      } catch {
        // Tetap di tampilan sekarang; pesan dari server sudah tampil.
      }
    },
    handleMidtransPaid(context, showroom) {
      state.midtransShowroom = showroom;
      // "confirming": Midtrans sudah melapor lunas tetapi server belum selesai
      // mengaktifkan paket; pemeriksaan otomatis masih berjalan, jadi tunggu.
      if (showroom && showroom.subscription_payment_status !== "unpaid" && subscriptionVaState(showroom) !== "confirming") {
        state.paymentSubmitted = true;
      }
      rerender(context);
    },
    handlePaymentSuccess(showroom) {
      const method = subscriptionMidtransMethod(showroom);
      const paidWith = method.kind === "qris" ? "QRIS" : method.bank ? `VA ${method.bank}` : "";
      void showPaymentSuccessDialog({
        message: `Pembayaran ${method.name} sudah kami terima. Akun showroom Anda sudah aktif dan bisa langsung dipakai.`,
        details: [
          ["Paket", showroom?.selected_plan_name || ""],
          ["Dibayar", subscriptionVaPaidAmount(showroom) > 0 ? `${formatCurrency(subscriptionVaPaidAmount(showroom))}${paidWith ? ` · ${paidWith}` : ""}` : ""],
        ],
      });
    },
  };

  return createPageLifecycle({
    async bootstrap(context) {
      const [locationMaster, pricingMaster, destinationMaster] = await Promise.all([
        // Fallback ke normalize<X>Master(null), bukan null mentah -- itu yang
        // mengembalikan seed default (mis. daftar kota bawaan) saat master key
        // ini belum pernah disimpan Admin sama sekali. Fallback ke null polos
        // berarti pendaftar melihat form kosong tanpa penjelasan.
        adminMasterService.getLocationMaster().catch(() => adminMasterService.normalizeLocationMaster(null)),
        adminMasterService.getPricingMaster().catch(() => adminMasterService.normalizePricingMaster(null)),
        adminMasterService.getSubscriptionDestinationMaster().catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null)),
      ]);

      state.plans = activeSubscriptionPlans(pricingMaster?.data?.plans);
      const matchingPlan = selectedSubscriptionPlan(state.plans, context?.query?.paket);
      state.selectedPlanId = matchingPlan?.id ?? null;
      // Datang dari tombol "Pilih Paket" di landing: langsung ke formulir.
      state.planChosen = Boolean(matchingPlan);

      state.subscriptionDestination = destinationMaster?.data ?? null;
      const paymentMode = adminMasterService.normalizeSubscriptionPaymentMode(state.subscriptionDestination?.payment_mode);
      state.paymentMethodTab = paymentMode === "manual" ? "manual" : "midtrans";

      state.cities = showroomCityOptions(locationMaster?.data?.cities ?? locationMaster?.cities ?? []);

      // Isian yang belum dikirim kembali setelah halaman dimuat ulang.
      restoreRegisterSession(state, matchingPlan);

      await resumeExistingRegistration(state);
      if (state.registered) {
        forgetRegisterSession();
      }
    },
    mount(context) {
      root = document.createElement("div");
      rerender(context);
      return root;
    },
    hydrate(context) {
      rerender(context);
    },
    dispose() {
      backgroundVideoLayer?.dispose?.();
      backgroundVideoLayer = null;
      state.midtransPanelWidget?.dispose?.();
      state.midtransPanelWidget = null;
      releaseVerificationPanel(state);
      // Popup kode ikut ditutup, tetapi tidak dianggap ditutup pengguna:
      // muncul lagi saat halaman ini dibuka lagi di tab yang sama.
      closeRegistrationEmailCodeDialog();
      state.emailHooks = null;
      root = null;
    },
  });

  function render(target, context, pageState, actions) {
    if (!target) {
      return;
    }

    const shell = document.createElement("div");
    shell.className = "relative isolate min-h-screen overflow-x-clip";
    Object.entries(LANDING_PALETTE).forEach(([name, value]) => shell.style.setProperty(name, value));
    const background = getBackgroundVideoLayer();

    if (background) {
      shell.append(background);
    }

    const view = currentView(pageState);
    const frame = document.createElement("div");
    frame.className = `relative z-10 mx-auto grid w-full ${frameWidth(view, pageState)} gap-5 px-4 py-8 sm:px-6`;

    if (view === "existing-showroom") {
      releaseMidtransPanel(pageState);
      frame.append(existingShowroomPanel(pageState, actions, context));
      shell.append(frame);
      target.replaceChildren(shell);
      return;
    }

    frame.append(pageHeader(pageState));

    const steps = stepIndicator(pageState, view);
    if (steps) {
      frame.append(steps);
    }

    if (view !== "payment") {
      releaseMidtransPanel(pageState);
    }

    if (view === "plans") {
      frame.append(plansStep(pageState, actions, context));
    } else if (view === "register") {
      frame.append(registerStep(pageState, actions, context));
    } else if (view === "verification") {
      frame.append(verificationPanel(pageState, actions, context));
    } else if (view === "saving-plan") {
      frame.append(savingPlanPanel());
    } else if (view === "confirm-plan") {
      frame.append(confirmPlanStep(pageState, actions, context));
    } else if (view === "payment") {
      frame.append(...paymentStep(pageState, actions, context));
    } else {
      frame.append(successPanel(pageState, actions, context));
    }

    shell.append(frame);
    target.replaceChildren(shell);
  }
}

const PANEL_CLASS = "grid gap-4 rounded-[2rem] border border-[var(--pb-card-border)] bg-white/85 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl sm:p-6";
const REGISTER_STEPS = ["Pilih paket", "Data showroom", "Konfirmasi email", "Pembayaran"];

/** Langkah yang sedang tampil. */
function currentView(state) {
  if (!state.registered && hasApprovedShowroomSession()) {
    return "existing-showroom";
  }
  if (!state.registered) {
    return state.plans.length && !state.planChosen ? "plans" : "register";
  }
  if (state.verification) {
    return "verification";
  }
  if (!state.planConfirmed) {
    if (state.isSelectingPlan) {
      return "saving-plan";
    }
    return state.planChosen && selectedPlan(state) ? "confirm-plan" : "plans";
  }
  return state.paymentSubmitted ? "success" : "payment";
}

/** Kartu paket dan ringkasan paket di samping formulir butuh layar yang lebih lebar. */
function frameWidth(view, state) {
  if (view === "plans") {
    return "max-w-[1120px]";
  }
  if ((view === "register" || view === "confirm-plan") && state.plans.length && selectedPlan(state)) {
    return "max-w-[1080px]";
  }
  return "max-w-[720px]";
}

function pageHeader(state) {
  const header = document.createElement("header");
  header.id = "shr_register_header";
  header.className = "grid gap-2";

  const eyebrow = document.createElement("p");
  eyebrow.className = tw.text.eyebrow;
  eyebrow.textContent = "Pendaftaran showroom";

  const title = document.createElement("h1");
  // Judul dan body duduk di kanvas krem, bukan di atas video gelap seperti dulu.
  title.className = "text-xl font-black tracking-normal text-[var(--pb-text-strong)] sm:text-2xl";
  title.textContent = "Daftarkan showroom Anda";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-[var(--pb-text-muted)]";
  body.textContent = state.plans.length
    ? "Pilih paket, isi data showroom, konfirmasi email, lalu bayar."
    : "Isi data pemilik dan showroom.";

  header.append(eyebrow, title, body);
  return header;
}

/**
 * Penanda langkah 1-4. Pendaftar yang kembali setelah akunnya dibuat (lalu
 * memilih paket) sudah melewati langkah data showroom dan konfirmasi email.
 */
function stepIndicator(state, view) {
  if (!state.plans.length) {
    return null;
  }

  const current = {
    plans: 0,
    register: 1,
    verification: 2,
    "saving-plan": 3,
    "confirm-plan": 0,
    payment: 3,
    success: REGISTER_STEPS.length,
  }[view] ?? 0;
  const isDone = (index) => index < current || (Boolean(state.registered) && index >= 1 && index <= 2);

  const list = document.createElement("ol");
  list.id = "shr_register_steps";
  list.className = "grid grid-cols-4 gap-2 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/70 px-3 py-3 backdrop-blur-xl";
  list.setAttribute("aria-label", "Langkah pendaftaran");

  REGISTER_STEPS.forEach((label, index) => {
    const done = isDone(index) && index !== current;
    const active = index === current;
    const item = document.createElement("li");
    item.className = "grid justify-items-center gap-1.5 text-center";
    if (active) {
      item.setAttribute("aria-current", "step");
    }

    const dot = document.createElement("span");
    dot.className = [
      "grid h-8 w-8 place-items-center rounded-full border text-xs font-black",
      active
        ? "border-[var(--pb-brand-primary)] bg-[var(--pb-brand-primary)] text-white shadow-[0_8px_20px_rgba(0,63,70,0.28)]"
        : done
          ? "border-[color-mix(in_srgb,var(--pb-success)_40%,white)] bg-[color-mix(in_srgb,var(--pb-success)_14%,white)] text-[var(--pb-success)]"
          : "border-gray-200 bg-white text-gray-400",
    ].join(" ");
    if (done) {
      dot.append(createIcon("circleCheck", { className: "block h-4 w-4 leading-none" }));
    } else {
      dot.textContent = String(index + 1);
    }

    const text = document.createElement("span");
    text.className = `text-[10px] font-bold leading-4 sm:text-[11px] ${active ? "text-gray-950" : done ? "text-gray-700" : "text-gray-400"}`;
    text.textContent = label;

    const status = document.createElement("span");
    status.className = "sr-only";
    status.textContent = active ? " (langkah sekarang)" : done ? " (selesai)" : "";

    item.append(dot, text, status);
    list.append(item);
  });

  return list;
}

/** Langkah 1: kartu semua paket aktif dari Master Harga. */
function plansStep(state, actions, context) {
  const section = document.createElement("section");
  section.id = "shr_register_plans_section";
  section.className = PANEL_CLASS;

  const switching = isSwitchingPlan(state);
  if (state.registered && !switching) {
    section.append(successBadge("Akun berhasil dibuat"));
  }

  const title = document.createElement("h2");
  title.className = "text-lg font-black tracking-normal text-gray-950";
  title.textContent = "Pilih paket showroom";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = switching
    ? "Pilih paket lain untuk dibayar, atau batalkan untuk kembali ke pembayaran."
    : state.registered
      ? "Akun Anda sudah dibuat. Pilih paket untuk melanjutkan ke pembayaran."
      : "Bandingkan harga, durasi, dan isi tiap paket. Paket bisa diganti nanti dari halaman Langganan.";

  const grid = document.createElement("div");
  grid.id = "shr_register_plan_cards_section";
  grid.className = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
  grid.append(...state.plans.map((plan) => planOfferCard(plan, state, actions, context)));

  section.append(title, body, grid);

  if (state.planError) {
    section.append(errorMessage("shr_register_plan_error_message", state.planError));
  }

  if (switching) {
    section.append(cancelPlanSwitchButton(state, actions, context));
  }

  const help = planHelpBox();
  if (help) {
    section.append(help);
  }

  return section;
}

/**
 * Kartu satu paket di daftar paket. Dari langkah bayar ("Tampilkan paket
 * lain") tombolnya pindah paket, dan paket yang sedang dipakai ditandai.
 */
function planOfferCard(plan, state, actions, context, { onChoose = null, chooseLabel = "", isCurrent = false } = {}) {
  const options = planBillingOptions(plan);
  // Harga besar: durasi unggulan Master Harga (bawaan: durasi utama).
  const main = featuredBillingOption(plan);
  const mainPlan = planWithBillingOption(plan, main);
  const isSelected = state.selectedPlanId === plan.id;

  const card = document.createElement("article");
  card.id = `shr_register_plan_card_${plan.id}`;
  card.className = [
    "relative flex flex-col gap-3 rounded-[1.5rem] border p-5",
    plan.is_recommended
      ? "border-2 border-[#dbbb81] bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)] shadow-[0_16px_34px_rgba(0,63,70,0.16)]"
      : "border-[var(--pb-card-border)] bg-white/80",
    isSelected ? "ring-2 ring-[var(--pb-brand-primary)]" : "",
  ].join(" ");

  if (plan.is_recommended) {
    const ribbon = document.createElement("span");
    ribbon.className = "absolute -top-2.5 left-4 rounded-full bg-[#c1a372] px-3 py-1 text-[11px] font-extrabold text-[#092d32] shadow-sm";
    ribbon.textContent = recommendedLabel(plan, "Paling diminati");
    card.append(ribbon);
  }

  const name = document.createElement("h3");
  name.className = "text-base font-black text-gray-950";
  name.textContent = plan.name;
  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  nameRow.append(name);
  if (plan.badge) {
    nameRow.append(planBadgePill(plan.badge));
  }
  if (isCurrent) {
    const pill = document.createElement("span");
    pill.className = "rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--pb-brand-secondary)]";
    pill.textContent = "Paket Anda sekarang";
    nameRow.append(pill);
  }
  card.append(nameRow);
  if (plan.description) {
    const description = document.createElement("p");
    description.className = "-mt-1 text-xs leading-5 text-gray-600";
    description.textContent = plan.description;
    card.append(description);
  }
  card.append(...priceBlock(mainPlan, main));

  if (options.length > 1) {
    const others = document.createElement("div");
    others.className = "grid gap-1.5 rounded-2xl bg-gray-50 p-3";
    const caption = document.createElement("p");
    caption.className = "text-[10px] font-black uppercase tracking-wide text-gray-500";
    caption.textContent = "Pilihan durasi";
    const list = document.createElement("ul");
    list.className = "grid gap-1 text-xs text-gray-700";
    options.forEach((option) => {
      const item = document.createElement("li");
      item.className = "flex flex-wrap items-baseline justify-between gap-2";
      const label = document.createElement("span");
      label.className = "flex flex-wrap items-center gap-1.5 font-semibold";
      label.textContent = billingOptionLabel(option);
      if (option.badge) {
        label.append(durationBadge(option.badge));
      }
      const price = document.createElement("span");
      price.className = "font-black text-gray-900";
      price.textContent = `${formatCurrency(option.price)}${option.billing_period ? ` ${option.billing_period}` : ""}`;
      item.append(label, price);
      list.append(item);
    });
    others.append(caption, list);
    card.append(others);
  }

  const limits = planLimitLines(plan);
  if (limits.length) {
    const list = document.createElement("ul");
    list.className = "grid gap-1 text-xs font-semibold text-gray-700";
    limits.forEach(([icon, line]) => {
      const item = document.createElement("li");
      item.className = "flex items-start gap-1.5";
      item.append(createIcon(icon, { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none text-[var(--pb-brand-secondary)]" }), document.createTextNode(line));
      list.append(item);
    });
    card.append(list);
  }

  const features = featureList(plan.features);
  if (features) {
    card.append(features);
  }

  const choose = Button({
    label: chooseLabel || (state.registered ? "Pilih paket ini" : "Pilih Paket"),
    onClick: onChoose ?? (() => actions.choosePlan(context, plan.id)),
  });
  choose.id = `shr_register_plan_choose_button_${plan.id}`;
  choose.setAttribute("aria-label", isCurrent ? `Ganti durasi paket ${plan.name}` : `Pilih paket ${plan.name}`);
  // Tinggi 44 px supaya mudah ditekan jari di HP.
  choose.classList.replace("min-h-3", "min-h-11");
  choose.classList.add("mt-auto", "w-full");
  card.append(choose);

  return card;
}

/** Badge paket Master Harga, di samping nama paket. */
function planBadgePill(text) {
  const pill = document.createElement("span");
  pill.className = "rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--pb-brand-secondary)]";
  pill.textContent = text;
  return pill;
}

/** Badge satu durasi (mis. "Hemat 10%"). */
function durationBadge(text) {
  const badge = document.createElement("span");
  badge.className = "w-fit rounded-full bg-[#fbe9d6] px-2 py-0.5 text-[10px] font-black text-[#8a4210]";
  badge.textContent = text;
  return badge;
}

/** Harga dicoret + hemat, harga dibayar dengan periodenya, perkiraan per bulan, catatan promo. */
function priceBlock(optionPlan, option) {
  const nodes = [];
  const original = PlanOriginalPrice(optionPlan, { badge: option?.badge });
  if (original) {
    nodes.push(original);
  }

  const price = document.createElement("p");
  price.className = "flex flex-wrap items-baseline gap-1";
  const amount = document.createElement("span");
  amount.className = "text-2xl font-black text-[var(--pb-brand-secondary)]";
  amount.textContent = formatCurrency(option?.price ?? optionPlan.price);
  price.append(amount);
  if (optionPlan.billing_period) {
    const period = document.createElement("span");
    period.className = "text-xs font-bold text-gray-500";
    period.textContent = optionPlan.billing_period;
    price.append(period);
  }
  nodes.push(price);

  const perMonth = monthlyEquivalent(option);
  if (perMonth !== null) {
    const line = document.createElement("p");
    line.className = "-mt-2 text-[11px] font-semibold text-gray-500";
    line.textContent = `≈ ${formatCurrency(perMonth)}/bulan`;
    nodes.push(line);
  }

  const firstPayment = PlanFirstPaymentNote(optionPlan);
  if (firstPayment) {
    nodes.push(firstPayment);
  }
  return nodes;
}

/** Baris batas paket di kartu: [ikon, teks]. */
function planLimitLines(plan) {
  const lines = [["car", plan.listing_limit ? `Maks ${plan.listing_limit} listing mobil` : "Listing mobil tanpa batas"]];
  const marketing = marketingLimitLine(plan.marketing_limit);
  if (marketing) {
    lines.push(["users", marketing]);
  }
  lines.push(["globe", customDomainLine(plan)]);
  lines.push(["image", sliderPlanLine()]);
  return lines;
}

function featureList(features = []) {
  if (!Array.isArray(features) || !features.length) {
    return null;
  }
  const list = document.createElement("ul");
  list.className = "grid gap-1.5 text-xs leading-5 text-gray-600";
  features.forEach((feature) => {
    const item = document.createElement("li");
    item.className = "flex items-start gap-1.5";
    item.append(createIcon("circleCheck", { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none text-[var(--pb-success)]" }), document.createTextNode(feature));
    list.append(item);
  });
  return list;
}

/** "Masih ragu memilih paket?" ke Nomor Whatsapp Aplikasi di Konfigurasi WEB. */
function planHelpBox() {
  const number = String(brandConfig.contact?.whatsapp ?? "").replace(/\D/g, "").replace(/^0/, "62");
  if (!number) {
    return null;
  }

  const box = document.createElement("aside");
  box.id = "shr_register_plan_help";
  box.className = "flex flex-col gap-3 rounded-[1.5rem] bg-[var(--pb-brand-secondary)] p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-5";

  const copy = document.createElement("div");
  copy.className = "grid gap-1";
  const title = document.createElement("p");
  title.className = "text-sm font-black";
  title.textContent = "Masih ragu memilih paket?";
  const body = document.createElement("p");
  body.className = "text-xs leading-5 text-white/85";
  body.textContent = "Ceritakan kebutuhan showroom Anda, tim kami bantu pilihkan.";
  copy.append(title, body);

  const message = `Halo ${brandConfig.appName}, saya ingin bertanya tentang paket showroom.`;
  const link = document.createElement("a");
  link.id = "shr_register_plan_help_whatsapp_link";
  link.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-black text-[var(--pb-brand-secondary)] transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pb-brand-secondary)]";
  link.append(createIcon("whatsapp", { className: "block h-4 w-4 leading-none" }), document.createTextNode("Tanya lewat WhatsApp"));

  box.append(copy, link);
  return box;
}

/** Langkah 2: ringkasan paket (dengan pilihan durasi) di samping formulir. */
function registerStep(state, actions, context) {
  const form = registerPanel(state, actions, context);
  if (!state.plans.length || !selectedPlan(state)) {
    return form;
  }

  const layout = document.createElement("div");
  layout.id = "shr_register_layout";
  layout.className = "grid items-start gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]";
  layout.append(planSummaryCard(state, actions, context), form);
  return layout;
}

/**
 * Paket yang dipilih: ganti paket, pilih durasi, harga yang dibayar, batas
 * dan isi paket. Memilih durasi hanya menggambar ulang kartu ini, supaya
 * isian formulir di sebelahnya tidak tersentuh.
 */
function planSummaryCard(state, actions, context) {
  const plan = selectedPlan(state);
  const options = planBillingOptions(plan);
  const chosen = selectedBillingOption(state) ?? featuredBillingOption(plan);
  const chosenPlan = planWithBillingOption(plan, chosen);

  const card = document.createElement("aside");
  card.id = "shr_register_plan_summary";
  card.className = "grid overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/90 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl lg:sticky lg:top-6";

  const head = document.createElement("div");
  head.className = "grid gap-2 bg-[var(--pb-brand-secondary)] p-5 text-white";
  const eyebrow = document.createElement("p");
  eyebrow.className = "text-[10px] font-black uppercase tracking-[0.16em] text-white/70";
  eyebrow.textContent = "Paket dipilih";
  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  const name = document.createElement("h2");
  name.className = "text-lg font-black";
  name.textContent = plan.name;
  nameRow.append(name);
  if (plan.is_recommended) {
    const pill = document.createElement("span");
    pill.className = "rounded-full bg-[#c1a372] px-2.5 py-0.5 text-[10px] font-extrabold text-[#092d32]";
    pill.textContent = recommendedLabel(plan, "Paling diminati");
    nameRow.append(pill);
  }
  if (plan.badge) {
    const badge = planBadgePill(plan.badge);
    badge.className = "rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold text-white";
    nameRow.append(badge);
  }
  const headExtras = [];
  if (plan.description) {
    const description = document.createElement("p");
    description.className = "text-xs leading-5 text-white/80";
    description.textContent = plan.description;
    headExtras.push(description);
  }
  const change = document.createElement("button");
  change.type = "button";
  change.id = "shr_register_change_plan_button";
  change.className = "inline-flex min-h-10 w-fit items-center gap-1.5 rounded-full border border-white/40 px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
  change.append(createIcon("arrowLeft", { className: "block h-3.5 w-3.5 leading-none" }), document.createTextNode("Ganti paket"));
  change.addEventListener("click", () => actions.changePlan(context));
  head.append(eyebrow, nameRow, ...headExtras, change);

  const body = document.createElement("div");
  body.className = "grid gap-4 p-5";

  if (options.length > 1) {
    const group = document.createElement("fieldset");
    group.id = "shr_register_billing_options";
    group.className = "grid gap-2";
    const legend = document.createElement("legend");
    legend.className = "mb-2 text-xs font-black text-gray-900";
    legend.textContent = "Pilih durasi langganan";
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-2 gap-2";
    options.forEach((option, index) => {
      grid.append(billingOptionCard(option, index, plan, option.months === chosen.months, (selected) => {
        actions.selectBillingOption(selected.billing_period);
        const next = planSummaryCard(state, actions, context);
        card.replaceWith(next);
        next.querySelector(`#shr_register_billing_option_${index}_input`)?.focus();
      }));
    });
    group.append(legend, grid);
    body.append(group);
  }

  const recap = document.createElement("div");
  recap.id = "shr_register_plan_recap";
  recap.className = "grid gap-1 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--pb-brand-primary)_40%,white)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)] p-3";
  recap.setAttribute("aria-live", "polite");
  if (options.length > 1) {
    const label = document.createElement("p");
    label.className = "text-[11px] font-semibold text-gray-600";
    label.textContent = `Dipilih: ${billingOptionLabel(chosen)}`;
    recap.append(label);
  }
  recap.append(...priceBlock(chosenPlan, chosen));
  body.append(recap);

  const limits = document.createElement("ul");
  limits.className = "grid gap-1 text-xs font-semibold text-gray-700";
  planLimitLines(plan).forEach(([icon, line]) => {
    const item = document.createElement("li");
    item.className = "flex items-start gap-1.5";
    item.append(createIcon(icon, { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none text-[var(--pb-brand-secondary)]" }), document.createTextNode(line));
    limits.append(item);
  });
  body.append(limits);

  const features = featureList(plan.features);
  if (features) {
    const details = document.createElement("details");
    details.id = "shr_register_plan_features";
    details.className = "group grid gap-2 border-t border-[var(--pb-card-border)] pt-3";
    const summary = document.createElement("summary");
    summary.className = "flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-black text-[var(--pb-brand-secondary)]";
    summary.append(document.createTextNode("Lihat isi paket"), createIcon("chevronRight", { className: "block h-3.5 w-3.5 leading-none transition group-open:rotate-90" }));
    features.classList.add("mt-2");
    details.append(summary, features);
    body.append(details);
  }

  card.append(head, body);
  return card;
}

function billingOptionCard(option, index, plan, checked, onSelect) {
  const optionPlan = planWithBillingOption(plan, option);
  const view = planPriceView(optionPlan);

  const label = document.createElement("label");
  label.className = [
    "relative grid cursor-pointer content-start gap-1 rounded-2xl border p-3 text-left transition",
    checked
      ? "border-[var(--pb-brand-primary)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)] shadow-[0_10px_24px_rgba(0,63,70,0.16)]"
      : "border-[var(--pb-card-border)] bg-white hover:border-[color-mix(in_srgb,var(--pb-brand-primary)_35%,var(--pb-card-border))]",
  ].join(" ");

  const input = document.createElement("input");
  input.type = "radio";
  input.name = "shr_register_billing_option";
  input.id = `shr_register_billing_option_${index}_input`;
  input.value = option.billing_period ?? "";
  input.checked = checked;
  input.className = "sr-only";
  input.addEventListener("change", () => onSelect(option));

  const top = document.createElement("span");
  top.className = "flex items-center justify-between gap-2";
  const name = document.createElement("span");
  name.className = "text-xs font-black text-gray-900";
  name.textContent = billingOptionLabel(option);
  const mark = document.createElement("span");
  mark.className = [
    "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
    checked ? "border-[var(--pb-brand-primary)] bg-[var(--pb-brand-primary)]" : "border-gray-300 bg-white",
  ].join(" ");
  if (checked) {
    const inner = document.createElement("span");
    inner.className = "h-1.5 w-1.5 rounded-full bg-white";
    mark.append(inner);
  }
  top.append(name, mark);

  const price = document.createElement("span");
  price.className = "text-sm font-black text-[var(--pb-brand-secondary)]";
  price.textContent = formatCurrency(option.price);
  const period = document.createElement("span");
  period.className = "text-[10px] font-bold text-gray-500";
  period.textContent = option.billing_period ?? "";

  label.append(input, top);
  if (option.badge) {
    label.append(durationBadge(option.badge));
  }
  label.append(price, period);

  const perMonth = monthlyEquivalent(option);
  if (perMonth !== null) {
    const line = document.createElement("span");
    line.className = "text-[10px] font-semibold text-gray-500";
    line.textContent = `≈ ${formatCurrency(perMonth)}/bulan`;
    label.append(line);
  }
  if (view.hasDiscount && view.discountPercent >= 1 && !badgeStatesSaving(option.badge)) {
    const saving = document.createElement("span");
    saving.className = "w-fit rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700";
    saving.textContent = `Hemat ${view.discountPercent}%`;
    label.append(saving);
  }

  // Lingkar fokus keyboard di kartunya, karena radionya sendiri tersembunyi.
  input.addEventListener("focus", () => label.classList.add("ring-2", "ring-[var(--pb-brand-primary)]"));
  input.addEventListener("blur", () => label.classList.remove("ring-2", "ring-[var(--pb-brand-primary)]"));
  return label;
}

function registerPanel(state, actions, context) {
  const section = document.createElement("section");
  section.id = "shr_register_section";
  section.className = PANEL_CLASS;

  const form = document.createElement("form");
  form.id = "shr_register_form";
  form.className = "grid gap-4";
  form.noValidate = true;
  form.autocomplete = "off";

  const nameInput = field({
    id: "shr_register_name_input",
    name: "name",
    label: "Nama",
    placeholder: "Nama lengkap pemilik showroom",
    value: state.draft.name,
    error: state.fieldErrors.name,
  });

  const emailInput = field({
    id: "shr_register_email_input",
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "pemilik@showroom.com",
    value: state.draft.email,
    error: state.fieldErrors.email,
  });
  const emailStatus = statusNode("shr_register_email_status");
  // Hitung mundur di bawah tombol "Verifikasi" selama kode terakhir yang
  // terkirim ke email di kolom masih berlaku. Bukan aria-live, supaya
  // pembaca layar tidak membacakannya tiap detik: ia ikut dibacakan saat
  // tombolnya difokus (aria-describedby).
  const emailCodeTimer = document.createElement("p");
  emailCodeTimer.id = "shr_register_email_code_timer";
  emailCodeTimer.className = "whitespace-nowrap text-center text-[11px] font-semibold leading-5 tabular-nums text-gray-500";
  // Baru bisa ditekan setelah email dipastikan bisa dipakai mendaftar.
  const verifyEmailButton = Button({ label: "Verifikasi", variant: "ya", disabled: true });
  verifyEmailButton.id = "shr_register_email_verify_button";
  verifyEmailButton.classList.add("min-w-[6.5rem]");
  verifyEmailButton.setAttribute("aria-describedby", `${emailStatus.id} ${emailCodeTimer.id}`);
  const emailBlock = withSideButton(emailInput, verifyEmailButton, emailStatus, emailCodeTimer);

  const passwordRow = document.createElement("div");
  passwordRow.className = "grid gap-3 sm:grid-cols-2";
  passwordRow.append(
    passwordField({
      id: "shr_register_password_input",
      name: "password",
      label: "Password",
      placeholder: "Minimal 6 karakter",
      value: state.draft.password,
      error: state.fieldErrors.password,
    }),
    passwordField({
      id: "shr_register_password_confirmation_input",
      name: "password_confirmation",
      label: "Konfirmasi password",
      placeholder: "Ketik ulang password",
      value: state.draft.password_confirmation,
      error: state.fieldErrors.password_confirmation,
    }),
  );

  const showroomNameInput = field({
    id: "shr_register_showroom_name_input",
    name: "showroom_name",
    label: "Nama showroom",
    placeholder: "Contoh: Toko Jaya Motor",
    value: state.draft.showroom_name,
    error: state.fieldErrors["showroom.name"],
  });

  const slugInput = field({
    id: "shr_register_showroom_slug_input",
    name: "showroom_slug",
    label: "Alamat halaman showroom",
    placeholder: "toko-jaya-motor",
    value: state.draft.showroom_slug,
    error: state.fieldErrors["showroom.slug"],
    hint: "Dipakai untuk link katalog yang Anda bagikan ke pembeli. Boleh diketik biasa, misalnya nama showroom.",
  });
  const slugStatus = statusNode("shr_register_showroom_slug_status");

  const slugPreview = document.createElement("p");
  slugPreview.id = "shr_register_slug_preview";
  slugPreview.className = "-mt-1 break-all text-[10px] font-semibold text-[var(--pb-brand-secondary)]";
  const paintSlugPreview = (value) => {
    const normalized = normalizeSlug(value);
    slugPreview.textContent = normalized
      ? `Link katalog Anda: ${window.location.origin}/${normalized}`
      : "Link katalog Anda akan tampil di sini.";
  };
  paintSlugPreview(state.draft.showroom_slug ?? "");

  const emailField = emailBlock.querySelector("input");
  const slugField = slugInput.querySelector("input");

  // Hasil cek email terakhir; email yang sudah diverifikasi selalu tampil
  // sebagai "Email terverifikasi.", dan email yang kodenya masih berlaku
  // sebagai "Kode terkirim ke email." dengan hitung mundur di bawah
  // tombolnya.
  let emailOutcome = null;
  let sendingCode = false;
  let codeTimer = 0;
  let mounted = false;
  let unmountedTicks = 0;
  const paintEmail = () => {
    const verified = emailVerifiedFor(state, emailField.value);
    const codeLeft = verified ? 0 : sentCodeSecondsLeft(state, emailField.value);
    let outcome = verified ? EMAIL_VERIFIED_OUTCOME : (emailOutcome ?? EMAIL_IDLE_OUTCOME);
    if (codeLeft > 0 && outcome.kind === "ok") {
      outcome = EMAIL_CODE_SENT_OUTCOME;
    }
    paintStatus(emailStatus, outcome, verified ? [] : [
      outcome.suggestion ? inlineAction(outcome.suggestion, () => {
        emailField.value = outcome.suggestion;
        emailField.dispatchEvent(new Event("input", { bubbles: true }));
        emailField.focus();
      }, "?") : null,
      outcome.login ? inlineAction("Masuk di sini", () => actions.goToLogin(context)) : null,
      outcome.retry ? inlineAction("Periksa lagi", () => void emailCheck.check()) : null,
    ]);
    // Baris di bawah kolom hanya memakan tempat bila ada isinya. Tanpa
    // hitung mundur, hasilnya memakai lebar penuh (di HP kecil kolom Email
    // sempit); dengan hitung mundur, teks "Kode terkirim" turun baris
    // di samping ikonnya, bukan di bawahnya.
    emailStatus.parentElement.hidden = emailStatus.classList.contains("hidden");
    emailStatus.parentElement.classList.toggle("col-span-2", codeLeft <= 0);
    if (outcome === EMAIL_CODE_SENT_OUTCOME) {
      emailStatus.classList.remove("flex-wrap", "items-center");
      emailStatus.classList.add("items-start");
      emailStatus.firstElementChild?.classList.add("mt-[3px]");
    }
    emailCodeTimer.parentElement.hidden = codeLeft <= 0;
    emailCodeTimer.textContent = codeLeft > 0 ? `Berlaku ${clockLabel(codeLeft)}` : "";
    verifyEmailButton.disabled = sendingCode || verified || outcome.ok !== true;
    verifyEmailButton.textContent = sendingCode ? "Mengirim..." : (verified ? "Terverifikasi" : "Verifikasi");

    // Detik berikutnya digambar lagi selama kodenya berlaku. Berhenti sendiri
    // setelah formulir ini diganti render ulang (tombolnya lepas dari
    // halaman), atau bila formulirnya tidak pernah tampil.
    window.clearTimeout(codeTimer);
    codeTimer = 0;
    if (codeLeft > 0) {
      const delay = ((Number(state.emailCode.expiresAt) - Date.now()) % 1000) || 1000;
      codeTimer = window.setTimeout(() => {
        if (verifyEmailButton.isConnected) {
          mounted = true;
          paintEmail();
        } else if (!mounted && (unmountedTicks += 1) <= 5) {
          paintEmail();
        }
      }, delay + 20);
    }
  };

  // Email diperiksa saat diketik (setelah jeda) dan saat keluar kolom:
  // email yang sudah punya akun langsung diarahkan ke halaman masuk.
  const emailCheck = createLiveCheck({
    input: emailField,
    cache: state.emailChecks,
    normalize: normalizeEmail,
    validate: (email, { typing }) => {
      if (!email) {
        return { ok: false, kind: "idle", message: "" };
      }
      if (!EMAIL_PATTERN.test(email)) {
        return typing
          ? { ok: false, kind: "idle", message: "" }
          : { ok: false, kind: "error", message: "Format email belum benar." };
      }
      return null;
    },
    request: (email) => authService.checkRegistrationEmail(email),
    pendingMessage: "Memeriksa email...",
    interpret: (result, email) => {
      if (result?.available === true) {
        const suggestion = suggestEmail(email);
        return suggestion
          ? { ok: true, kind: "info", message: "Periksa lagi penulisannya. Maksud Anda", suggestion }
          : { ok: true, kind: "ok", message: "Email bisa dipakai." };
      }
      if (result?.available === false) {
        return { ok: false, kind: "error", message: result.message || "Email sudah terdaftar.", login: result.reason === "taken" };
      }
      return { ok: null, kind: "info", message: EMAIL_CHECK_UNAVAILABLE, retry: true };
    },
    interpretError: (error) => ({
      ok: null,
      kind: "info",
      message: error?.status === 429 && error?.message ? error.message : EMAIL_CHECK_UNAVAILABLE,
      retry: true,
    }),
    paint: (outcome) => {
      emailOutcome = outcome;
      paintEmail();
    },
  });

  // Popup bisa hidup lebih lama dari formulir ini (render ulang), jadi ia
  // mengubah state lalu memanggil pengecat formulir yang sedang tampil.
  state.emailHooks = {
    verified() {
      clearFieldError(form, state, emailField);
      paintEmail();
      emailField.focus({ preventScroll: true });
    },
    // "Kirim ulang kode" di popup: hitung mundurnya mulai lagi dari awal.
    codeChanged() {
      paintEmail();
    },
  };
  const openCodeDialog = (email, notice = "") => {
    state.emailDialogEmail = email;
    saveRegisterSession(state);
    openRegistrationEmailCodeDialog({
      email,
      code: state.emailCode?.email === email ? state.emailCode : null,
      notice,
      onCodeSent: (code) => {
        state.emailCode = { email, ...code };
        saveRegisterSession(state);
        state.emailHooks?.codeChanged();
      },
      // "Kirim ulang kode" kena batas harian: popup berikutnya langsung
      // mematikan tombol kirim ulangnya.
      onLimitReached: (message) => {
        if (state.emailCode?.email === email) {
          state.emailCode = { ...state.emailCode, limitMessage: message };
          saveRegisterSession(state);
        }
      },
      onVerified: ({ token, expiresAt }) => {
        state.emailVerification = { email, token, expiresAt };
        state.emailCode = null;
        state.emailDialogEmail = null;
        saveRegisterSession(state);
        state.emailHooks?.verified();
      },
      onDismiss: () => {
        state.emailDialogEmail = null;
        saveRegisterSession(state);
      },
    });
  };

  // Kode dikirim hanya untuk email yang lolos cek (server memeriksanya lagi).
  // Selama kode terakhir untuk email ini masih berlaku (30 menit), tombol ini
  // hanya membuka popupnya lagi tanpa mengirim email; kode baru hanya lewat
  // "Kirim ulang kode" di popup. Kode yang belum berhasil terkirim juga
  // tidak dikirim lagi selama jeda kirim ulangnya.
  verifyEmailButton.addEventListener("click", async () => {
    const email = normalizeEmail(emailField.value);
    if (sendingCode || emailOutcome?.ok !== true || emailVerifiedFor(state, email)) {
      return;
    }
    if (sentCodeSecondsLeft(state, email) > 0
      || (state.emailCode?.email === email && state.emailCode.resendAt > Date.now())) {
      openCodeDialog(email);
      return;
    }

    sendingCode = true;
    paintEmail();
    let opened = false;
    let failureOutcome = null;
    try {
      // Kode yang masih berlaku (mis. dikirim dari tab lain atau sebelum
      // halaman diperbarui) dipakai lagi oleh server tanpa email baru.
      const result = await registrationEmailService.send(email, { reuseValidCode: true });
      const ttlMinutes = Number(result.state?.code_ttl_minutes) || 30;
      state.emailCode = {
        email,
        sent: result.state?.sent !== false,
        resendAt: Date.now() + Math.max(0, Number(result.state?.resend_after_seconds) || 0) * 1000,
        expiresAt: Date.now() + (Number(result.state?.code_expires_in_seconds) || ttlMinutes * 60) * 1000,
        ttlMinutes,
      };
      saveRegisterSession(state);
      opened = true;
      if (normalizeEmail(emailField.value) === email) {
        openCodeDialog(email, result.state?.sent === false ? result.message : "");
      }
    } catch (failure) {
      const meta = failure?.response?.meta ?? {};
      const wait = Number(meta.resend_after_seconds);
      const message = (failure?.errors && !Array.isArray(failure.errors) && failure.errors.email) || failure?.message || "Kode belum bisa dikirim. Coba lagi.";
      if (meta.code_sent && (wait > 0 || Number(meta.code_expires_in_seconds) > 0)) {
        // Kode sebelumnya masih berlaku (jeda kirim ulang, atau batas harian
        // sudah tercapai): popupnya dibuka untuk kode itu, dengan sisa
        // umurnya untuk hitung mundur di bawah tombol.
        state.emailCode = {
          email,
          sent: true,
          resendAt: wait > 0 ? Date.now() + wait * 1000 : 0,
          expiresAt: Date.now() + Math.max(0, Number(meta.code_expires_in_seconds) || 0) * 1000,
          ttlMinutes: state.emailCode?.ttlMinutes || 30,
          limitMessage: meta.resend_limit_reached ? message : "",
        };
        saveRegisterSession(state);
        opened = normalizeEmail(emailField.value) === email;
        if (opened) {
          openCodeDialog(email);
        }
      } else if (meta.email_unavailable) {
        failureOutcome = { ok: false, kind: "error", message, login: meta.reason === "taken" };
        state.emailChecks.set(email, failureOutcome);
      } else {
        // Batas harian tercapai: tombolnya mati untuk email ini. Gagal
        // lainnya (jaringan, batas per IP): boleh dicoba lagi.
        failureOutcome = { ok: meta.resend_limit_reached ? false : true, kind: "error", message };
      }
    } finally {
      sendingCode = false;
      if (failureOutcome && normalizeEmail(emailField.value) === email) {
        emailOutcome = failureOutcome;
      }
      paintEmail();
      if (failureOutcome && !opened) {
        verifyEmailButton.disabled ? emailField.focus({ preventScroll: true }) : verifyEmailButton.focus({ preventScroll: true });
      }
    }
  });

  // Alamat halaman diperiksa dengan cara yang sama, tanpa tombol "Cek".
  const slugCheck = createLiveCheck({
    input: slugField,
    cache: state.slugChecks,
    normalize: normalizeSlug,
    validate: (slug, { typing }) => {
      if (!slug) {
        return { ok: false, kind: "idle", message: "" };
      }
      if (slug.length < SLUG_MIN_LENGTH) {
        return typing
          ? { ok: false, kind: "idle", message: "" }
          : { ok: false, kind: "error", message: `Alamat halaman minimal ${SLUG_MIN_LENGTH} huruf atau angka.` };
      }
      if (slug.length > SLUG_MAX_LENGTH) {
        return { ok: false, kind: "error", message: `Alamat halaman maksimal ${SLUG_MAX_LENGTH} karakter.` };
      }
      return null;
    },
    request: (slug) => showroomsResource.validateSlug(slug),
    pendingMessage: "Memeriksa alamat halaman...",
    interpret: (result) => {
      const available = typeof result?.is_available === "boolean"
        ? result.is_available
        : !result?.is_valid && !result?.is_reserved;
      return available
        ? { ok: true, kind: "ok", message: "Alamat halaman tersedia." }
        : {
            ok: false,
            kind: "error",
            message: result?.is_reserved
              ? "Alamat halaman dipakai oleh sistem. Pilih alamat lain."
              : "Alamat halaman sudah digunakan.",
          };
    },
    interpretError: (error) => ({
      ok: null,
      kind: "info",
      message: error?.message || "Alamat halaman belum dapat diperiksa. Alamat ini akan diperiksa lagi saat formulir dikirim.",
    }),
    paint: (outcome) => paintStatus(slugStatus, outcome),
  });

  slugField?.addEventListener("input", () => {
    const slugValue = slugField.value;
    actions.updateDraft({ showroom_slug: slugValue });
    paintSlugPreview(slugValue);
  });

  form.append(
    fieldGroup("Akun pemilik", [
      nameInput,
      emailBlock,
      passwordRow,
      ...passwordRestoreHint(state, passwordRow),
    ]),
    fieldGroup("Data showroom", [
      showroomNameInput,
      withStatus(slugInput, slugStatus),
      slugPreview,
      selectField({
        id: "shr_register_city_input",
        name: "city_name",
        label: "Kota",
        placeholder: "Pilih kota",
        options: state.cities,
        value: state.draft.city_name,
        error: state.fieldErrors["showroom.city_name"],
      }),
      // Alamat showroom, bukan alamat pemilik di atas. Keduanya memang terpisah:
      // yang ini yang tampil di #/seller/showroom dan di halaman publik showroom.
      textareaField({
        id: "shr_register_showroom_address_input",
        name: "showroom_address",
        label: "Alamat showroom",
        placeholder: "Alamat lengkap showroom",
        required: false,
        value: state.draft.showroom_address,
        error: state.fieldErrors["showroom.address"],
      }),
      field({
        id: "shr_register_showroom_phone_input",
        name: "showroom_phone_number",
        type: "tel",
        label: "Nomor WA Showroom",
        placeholder: "08123456789",
        hint: "Pembeli menghubungi showroom Anda lewat WhatsApp di nomor ini.",
        value: state.draft.showroom_phone_number,
        error: state.fieldErrors["showroom.phone_number"],
      }),
    ]),
    // Rekening showroom tidak ditanyakan saat mendaftar; pemilik mengisinya
    // nanti di menu Showroom Saya.
    termsField(state),
    honeypotField(),
    partnerCodeField(),
  );

  if (state.error) {
    form.append(errorMessage("shr_register_error_message", state.error));
  }

  const submitLabel = state.isSubmitting ? "Mendaftarkan..." : "Daftarkan showroom";
  const submit = Button({
    label: submitLabel,
    variant: "primary",
    disabled: state.isSubmitting,
  });
  submit.id = "shr_register_submit_button";
  submit.type = "submit";
  submit.classList.replace("min-h-3", "min-h-11");
  submit.classList.add("w-full", "shadow-[0_16px_34px_rgba(0,63,70,0.24)]", "transition", "duration-200");
  form.append(submit);

  const helper = document.createElement("p");
  helper.className = "text-xs leading-6 text-gray-600";
  helper.textContent = "Sudah punya akun showroom?";

  const loginLink = document.createElement("button");
  loginLink.id = "shr_register_login_link";
  loginLink.type = "button";
  loginLink.className = "ml-1 font-bold text-[var(--pb-brand-secondary)] underline underline-offset-2";
  loginLink.textContent = "Masuk di sini";
  loginLink.addEventListener("click", () => actions.goToLogin(context));
  helper.append(loginLink);
  form.append(helper);

  // Isian disimpan setiap kali berubah, supaya render ulang (mis. setelah
  // validasi) tidak menghapus apa yang sudah diketik.
  // Pesan kesalahan sebuah kolom hilang begitu kolom itu diubah; semuanya
  // diperiksa lagi saat formulir dikirim.
  const syncDraft = (event) => {
    actions.updateDraft(readRegisterForm(form));
    clearFieldError(form, state, event.target);
  };
  form.addEventListener("input", syncDraft);
  form.addEventListener("change", syncDraft);

  let isChecking = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (state.isSubmitting || isChecking) {
      return;
    }

    const data = readRegisterForm(form);
    data.city_name = showroomCityValue(state.cities, data.city_name);
    actions.updateDraft(data);

    const localError = validateDraft(data);
    if (localError) {
      state.error = localError.message;
      state.fieldErrors = localError.fields;
      focusFirstError(render(), localError.fields);
      return;
    }

    // Email dan alamat halaman harus lolos pemeriksaan dulu. Yang gagal
    // langsung difokuskan (pesannya sudah tampil di bawah kolomnya). Kalau
    // belum bisa diperiksa (null), server tetap memeriksanya saat menyimpan.
    // Email yang sudah diverifikasi tidak perlu dicek lagi: server memeriksa
    // email dan tokennya saat menyimpan.
    const emailVerified = emailVerifiedFor(state, data.email);
    isChecking = true;
    submit.disabled = true;
    submit.textContent = "Memeriksa email dan alamat halaman...";
    const [emailOk, slugOk] = await Promise.all([emailVerified ? true : emailCheck.check(), slugCheck.check()]);
    isChecking = false;
    submit.disabled = false;
    submit.textContent = submitLabel;
    if (emailOk === false) {
      focusField(emailField);
      return;
    }
    // Pendaftaran baru wajib memverifikasi email lebih dulu.
    if (!emailVerified) {
      if (emailOk === true) {
        emailOutcome = EMAIL_VERIFY_FIRST_OUTCOME;
        paintEmail();
        focusField(verifyEmailButton);
      } else {
        focusField(emailField);
      }
      return;
    }
    if (slugOk === false) {
      focusField(slugField);
      return;
    }

    actions.submit(context, {
      name: String(data.name ?? "").trim(),
      email: String(data.email ?? "").trim(),
      password: String(data.password ?? ""),
      phone_number: emptyToNull(data.phone_number),
      address: emptyToNull(data.address),
      // Kolom jebakan bot (honeypotField): selalu kosong bila diisi orang.
      website: String(new FormData(form).get("website") ?? ""),
      // Kode link Mitra Carlynk (partnerCodeField), dibaca ulang saat dikirim.
      partner_code: refreshPartnerCode(form),
      email_verification_token: state.emailVerification.token,
      showroom: {
        name: String(data.showroom_name ?? "").trim(),
        slug: normalizeSlug(data.showroom_slug),
        address: emptyToNull(data.showroom_address),
        city_name: emptyToNull(data.city_name),
        phone_number: emptyToNull(data.showroom_phone_number),
      },
    });
  });

  section.append(form);

  // Hasil pemeriksaan yang sudah ada tetap terlihat setelah render ulang.
  // Isian yang dipulihkan setelah halaman dimuat ulang diperiksa lagi tanpa
  // menunggu diketik ulang, supaya tombol "Verifikasi" langsung siap.
  if (!emailCheck.restore()) {
    paintEmail();
    if (normalizeEmail(emailField.value) && !emailVerifiedFor(state, emailField.value)) {
      void emailCheck.recheck();
    }
  }
  if (!slugCheck.restore() && normalizeSlug(slugField?.value)) {
    void slugCheck.recheck();
  }

  // Popup kode yang belum ditutup pengguna muncul lagi (mis. setelah halaman
  // dimuat ulang), selama emailnya masih sama dan belum terverifikasi.
  if (state.emailDialogEmail && !isRegistrationEmailCodeDialogOpen()) {
    if (normalizeEmail(emailField.value) === state.emailDialogEmail && !emailVerifiedFor(state, state.emailDialogEmail)) {
      openCodeDialog(state.emailDialogEmail);
    } else {
      state.emailDialogEmail = null;
      saveRegisterSession(state);
    }
  }
  return section;

  function render() {
    const next = registerPanel(state, actions, context);
    section.replaceWith(next);
    return next;
  }
}

/** Pendaftar yang kembali setelah akunnya dibuat: konfirmasi paket dan durasi, lalu bayar. */
function confirmPlanStep(state, actions, context) {
  const panel = document.createElement("section");
  panel.id = "shr_register_confirm_plan_section";
  panel.className = PANEL_CLASS;

  const switching = isSwitchingPlan(state);
  const title = document.createElement("h2");
  title.className = "text-lg font-black tracking-normal text-gray-950";
  title.textContent = switching ? "Ganti paket" : "Lanjutkan ke pembayaran";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = switching
    ? "Periksa paket dan durasi barunya, lalu lanjutkan ke pembayaran. Tagihan mengikuti paket yang baru."
    : "Akun Anda sudah dibuat. Periksa paket dan durasinya, lalu lanjutkan untuk membayar.";

  if (!switching) {
    panel.append(successBadge("Akun berhasil dibuat"));
  }
  panel.append(title, body);

  if (state.planError) {
    panel.append(errorMessage("shr_register_plan_error_message", state.planError));
  }

  const submit = Button({
    label: "Lanjutkan ke pembayaran",
    variant: "primary",
    onClick: () => actions.savePlan(context),
  });
  submit.id = "shr_register_plan_confirm_button";
  submit.classList.replace("min-h-3", "min-h-11");
  submit.classList.add("w-full", "shadow-[0_16px_34px_rgba(0,63,70,0.24)]", "transition", "duration-200");
  panel.append(submit);
  if (switching) {
    panel.append(cancelPlanSwitchButton(state, actions, context));
  }

  const layout = document.createElement("div");
  layout.id = "shr_register_layout";
  layout.className = "grid items-start gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]";
  layout.append(planSummaryCard(state, actions, context), panel);
  return layout;
}

function savingPlanPanel() {
  const section = document.createElement("section");
  section.id = "shr_register_saving_plan_section";
  section.className = PANEL_CLASS;
  section.setAttribute("role", "status");
  const text = document.createElement("p");
  text.className = "text-sm font-bold text-gray-700";
  text.textContent = "Menyimpan paket pilihan Anda...";
  section.append(text);
  return section;
}

function successBadge(text) {
  const badge = document.createElement("span");
  badge.className = "inline-flex w-fit items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-success)_16%,white)] px-3 py-1.5 text-xs font-bold text-[var(--pb-success)]";
  badge.append(createIcon("shield", { className: "block h-4 w-4 leading-none" }), document.createTextNode(text));
  return badge;
}

function errorMessage(id, text) {
  const message = document.createElement("p");
  message.id = id;
  message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
  message.textContent = text;
  return message;
}

/**
 * Showroom yang sudah tersimpan di server untuk langkah bayar: versi panel VA
 * lebih baru (diperbarui setiap VA dibuat), selain itu hasil simpan paket.
 */
function confirmedShowroom(state) {
  return state.midtransShowroom ?? state.savedShowroom ?? null;
}

/** Pendaftar sedang memilih ulang paket dari langkah bayar (paket lama masih tersimpan). */
function isSwitchingPlan(state) {
  return Boolean(state.registered) && !state.planConfirmed && Boolean(confirmedShowroom(state)?.selected_plan_name);
}

function cancelPlanSwitchButton(state, actions, context) {
  const name = confirmedShowroom(state)?.selected_plan_name ?? "";
  const button = document.createElement("button");
  button.type = "button";
  button.id = "shr_register_cancel_plan_switch_button";
  button.className = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--pb-brand-secondary)] underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-brand-primary)]";
  button.append(createIcon("arrowLeft", { className: "block h-3.5 w-3.5 leading-none" }), document.createTextNode(name ? `Batal, tetap pakai paket ${name}` : "Batal, kembali ke pembayaran"));
  button.addEventListener("click", () => actions.cancelPlanSwitch(context));
  return button;
}

/**
 * Langkah bayar: paket yang dipilih di paling atas, di bawahnya tombol
 * "Tampilkan paket lain" (pindah paket atau durasi sebelum membayar), lalu
 * cara pembayarannya.
 */
function paymentStep(state, actions, context) {
  const nodes = [];
  const chosen = chosenPlanCard(state);
  if (chosen) {
    nodes.push(chosen);
  }
  const others = otherPlansBlock(state, actions, context);
  if (others) {
    nodes.push(others);
  }
  nodes.push(paymentPanel(state, actions, context));
  return nodes;
}

function chosenPlanCard(state) {
  const view = paymentPlanView(state);
  if (!view) {
    return null;
  }
  const plan = selectedPlan(state);
  const option = plan ? selectedBillingOption(state) : null;

  const card = document.createElement("section");
  card.id = "shr_register_payment_plan_card";
  card.className = "grid overflow-hidden rounded-[2rem] border border-[var(--pb-card-border)] bg-white/90 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl";
  card.setAttribute("aria-labelledby", "shr_register_payment_plan_name");

  const head = document.createElement("div");
  head.className = "grid gap-1 bg-[var(--pb-brand-secondary)] px-5 py-4 text-white";
  const eyebrow = document.createElement("p");
  eyebrow.className = "text-[10px] font-black uppercase tracking-[0.16em] text-white/70";
  eyebrow.textContent = "Paket dipilih";
  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  const name = document.createElement("h2");
  name.id = "shr_register_payment_plan_name";
  name.className = "text-lg font-black";
  name.textContent = view.name;
  nameRow.append(name);
  if (plan?.is_recommended) {
    const pill = document.createElement("span");
    pill.className = "rounded-full bg-[#c1a372] px-2.5 py-0.5 text-[10px] font-extrabold text-[#092d32]";
    pill.textContent = recommendedLabel(plan, "Paling diminati");
    nameRow.append(pill);
  }
  head.append(eyebrow, nameRow);

  const body = document.createElement("div");
  body.className = "grid gap-3 px-5 py-4";
  if (option && plan && planBillingOptions(plan).length > 1) {
    const duration = document.createElement("p");
    duration.className = "text-xs font-semibold text-gray-600";
    duration.append(document.createTextNode("Durasi: "));
    const value = document.createElement("span");
    value.className = "font-black text-gray-900";
    value.textContent = billingOptionLabel(option);
    duration.append(value);
    body.append(duration);
  }
  // Harga dari Master Harga hanya dipakai kalau sama dengan yang ditagihkan
  // server; kalau berbeda (mis. harga diubah Admin), tampilkan tagihannya.
  if (plan && option && Number(option.price) === view.price) {
    body.append(...priceBlock(planWithBillingOption(plan, option), option));
  } else {
    const price = document.createElement("p");
    price.className = "flex flex-wrap items-baseline gap-1";
    const amount = document.createElement("span");
    amount.className = "text-2xl font-black text-[var(--pb-brand-secondary)]";
    amount.textContent = formatCurrency(view.price);
    price.append(amount);
    if (view.billing_period) {
      const period = document.createElement("span");
      period.className = "text-xs font-bold text-gray-500";
      period.textContent = view.billing_period;
      price.append(period);
    }
    body.append(price);
  }
  if (plan) {
    const limits = document.createElement("ul");
    limits.className = "grid gap-1 text-xs font-semibold text-gray-700";
    planLimitLines(plan).forEach(([icon, line]) => {
      const item = document.createElement("li");
      item.className = "flex items-start gap-1.5";
      item.append(createIcon(icon, { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none text-[var(--pb-brand-secondary)]" }), document.createTextNode(line));
      limits.append(item);
    });
    body.append(limits);
  }

  card.append(head, body);
  return card;
}

/**
 * Tombol "Tampilkan paket lain" dan daftarnya. Paket yang sedang dipakai ikut
 * tampil hanya kalau punya durasi lain untuk dipilih. Tidak tampil selama
 * pembayaran VA sedang dikonfirmasi.
 */
function otherPlansBlock(state, actions, context) {
  const current = selectedPlan(state);
  const showroom = confirmedShowroom(state);
  if (subscriptionVaState(showroom) === "confirming") {
    return null;
  }
  const choices = state.plans.filter((plan) => plan.id !== current?.id || planBillingOptions(plan).length > 1);
  if (!choices.length) {
    return null;
  }

  const wrap = document.createElement("section");
  wrap.id = "shr_register_other_plans";
  wrap.className = "grid gap-4";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = "shr_register_other_plans_toggle";
  toggle.className = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--pb-brand-primary)_45%,white)] bg-white/90 px-5 text-sm font-black text-[var(--pb-brand-secondary)] shadow-[0_10px_24px_rgba(0,63,70,0.10)] transition hover:bg-[color-mix(in_srgb,var(--pb-brand-primary)_6%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-brand-primary)]";
  toggle.setAttribute("aria-expanded", String(state.showOtherPlans));
  toggle.setAttribute("aria-controls", "shr_register_other_plans_list");
  toggle.append(
    document.createTextNode(state.showOtherPlans ? "Sembunyikan paket lain" : "Tampilkan paket lain"),
    createIcon("chevronRight", { className: `block h-3.5 w-3.5 leading-none transition ${state.showOtherPlans ? "-rotate-90" : "rotate-90"}` }),
  );
  toggle.addEventListener("click", () => actions.toggleOtherPlans(context));
  wrap.append(toggle);

  if (!state.showOtherPlans) {
    return wrap;
  }

  const list = document.createElement("div");
  list.id = "shr_register_other_plans_list";
  // Jarak cukup untuk pita "Paling diminati" yang menonjol di atas kartu.
  list.className = "grid gap-5";
  if (subscriptionVaState(showroom) === "waiting") {
    list.append(hintParagraph(subscriptionMidtransMethod(showroom).kind === "qris"
      ? "Kode QRIS yang sudah dibuat akan dibatalkan kalau Anda pindah paket atau durasi."
      : "Virtual Account yang sudah dibuat akan dibatalkan kalau Anda pindah paket atau durasi."));
  }
  const grid = document.createElement("div");
  grid.className = "grid gap-4 sm:grid-cols-2";
  choices.forEach((plan) => {
    const isCurrent = plan.id === current?.id;
    grid.append(planOfferCard(plan, state, actions, context, {
      isCurrent,
      chooseLabel: isCurrent ? "Ganti durasi" : "Pilih paket ini",
      onChoose: () => actions.switchPlan(context, plan.id),
    }));
  });
  list.append(grid);
  wrap.append(list);
  return wrap;
}

function hintParagraph(text) {
  const node = document.createElement("p");
  node.className = "rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-900";
  node.textContent = text;
  return node;
}

function paymentPanel(state, actions, context) {
  const section = document.createElement("section");
  section.id = "shr_register_payment_section";
  section.className = PANEL_CLASS;

  const plan = paymentPlanView(state);

  const title = document.createElement("h2");
  title.className = "text-lg font-black tracking-normal text-gray-950";
  title.textContent = "Bayar paket showroom";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = "Bayar lewat Virtual Account atau QRIS untuk konfirmasi otomatis, atau transfer manual dan unggah bukti untuk ditinjau Admin.";

  const recap = document.createElement("div");
  recap.className = "grid gap-2 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";
  if (plan) {
    recap.append(
      detailRow("Jumlah transfer", `${formatCurrency(plan.price)}${plan.billing_period ? ` ${plan.billing_period}` : ""}`, { copyValue: String(plan.price ?? ""), copyLabel: "Salin jumlah transfer" }),
    );
  }

  const paymentMode = adminMasterService.normalizeSubscriptionPaymentMode(state.subscriptionDestination?.payment_mode);
  // Metode hanya bisa diganti sebelum mulai bayar: selama Virtual Account
  // tagihan ini masih bisa dibayar (atau sedang dikonfirmasi), tetap di VA.
  const vaState = subscriptionVaState(confirmedShowroom(state));
  const vaStarted = paymentMode !== "manual" && (vaState === "waiting" || vaState === "confirming");
  const activePaymentTab = vaStarted ? "midtrans" : paymentMode === "manual" ? "manual" : paymentMode === "midtrans" ? "midtrans" : state.paymentMethodTab;
  if (state.paymentMethodTab !== activePaymentTab) {
    state.paymentMethodTab = activePaymentTab;
  }

  // Pembayaran yang ditolak dibayar ulang di sini; tampilkan alasannya.
  const rejected = confirmedShowroom(state);
  const rejectedNote = [];
  if (rejected?.subscription_payment_status === "rejected") {
    const reason = String(rejected.subscription_rejected_reason ?? "").trim();
    const note = hintParagraph(`Pembayaran sebelumnya ditolak Admin${reason ? `: ${reason}` : ""}. Silakan bayar lagi dengan cara di bawah.`);
    note.id = "shr_register_payment_rejected_note";
    rejectedNote.push(note);
  }

  // Pembayaran kedaluwarsa: alamat halaman tidak lagi dikunci untuk
  // pendaftar ini, jadi alamatnya dicek dulu sebelum membayar lagi. Cara bayar
  // di bawahnya terkunci selama alamatnya belum beres.
  const recheck = registrationSlugRecheck(confirmedShowroom(state), vaState);
  const area = document.createElement("div");
  area.id = "shr_register_payment_area";
  area.className = "grid gap-4 transition-opacity duration-200";
  section.append(title, body, ...rejectedNote, recap);
  if (recheck.show) {
    const recheckBlock = slugRecheckBlock(state, actions, context, recheck, area);
    section.append(...recheckBlock);
  } else {
    state.slugRecheck = null;
  }
  section.append(area);
  area.append(PaymentMethodSwitch({
    idPrefix: "shr_register",
    method: activePaymentTab,
    paymentMode,
    lockedReason: vaStarted ? automaticPaymentLockedReason(confirmedShowroom(state), vaState) : "",
    onSwitch: (method) => actions.switchPaymentMethodTab(context, method),
  }));

  if (activePaymentTab === "midtrans") {
    // Satu panel selama langkah ini tampil, supaya jadwal pemeriksaan
    // otomatisnya tidak mulai dari awal setiap render ulang.
    state.midtransPanelContext = context;
    if (state.midtransPanelWidget) {
      state.midtransPanelWidget.refresh();
    } else {
      state.midtransPanelWidget = SubscriptionMidtransPanel({
        getShowroom: () => state.midtransShowroom,
        onPaid: (showroom) => actions.handleMidtransPaid(state.midtransPanelContext, showroom),
        onPaymentSuccess: (showroom) => actions.handlePaymentSuccess(showroom),
        charge: (method) => actions.chargeRegistrationPayment(state.midtransPanelContext, method),
        purpose: "registration",
      });
    }
    area.append(state.midtransPanelWidget.element);
    return section;
  }

  releaseMidtransPanel(state);

  if (state.subscriptionDestination?.account_number) {
    recap.append(
      detailRow("Bank tujuan", state.subscriptionDestination.bank_name || "-"),
      detailRow("Nomor rekening", state.subscriptionDestination.account_number, { copyValue: state.subscriptionDestination.account_number, copyLabel: "Salin nomor rekening" }),
      detailRow("Atas nama", state.subscriptionDestination.account_holder || "-"),
    );
    // Rekening tujuan tampil: arahan transfernya juga dikirim ke email
    // pendaftar, sekali per tagihan.
    requestManualTransferEmailOnce(subscriptionManualTransferKey(confirmedShowroom(state)), () => showroomsResource.sendSubscriptionManualInstructions());
  }

  // Pilih file menggambar ulang seluruh halaman, jadi nama berkas yang
  // tampil diambil dari state (input file baru tidak membawa berkas lama).
  const fileLabel = ProofFilePicker({
    id: "shr_register_proof_file_input",
    file: state.paymentProofFile,
    disabled: state.isSubmittingProof,
    onFile: (file, error) => actions.updateProofFile(context, file, error),
  });

  const noteLabel = document.createElement("label");
  noteLabel.className = "grid gap-1 text-xs font-semibold text-gray-700";
  noteLabel.textContent = "Catatan (opsional)";
  const noteInput = document.createElement("textarea");
  noteInput.id = "shr_register_proof_note_input";
  noteInput.rows = 2;
  noteInput.className = "min-h-10 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-base text-[var(--pb-text)] outline-none transition sm:text-xs focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  noteInput.value = state.paymentNote;
  noteInput.addEventListener("input", (event) => actions.updateProofNote(event.target.value));
  noteLabel.append(noteInput);

  area.append(fileLabel, noteLabel);

  if (state.paymentError) {
    const message = document.createElement("p");
    message.id = "shr_register_payment_error_message";
    message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    message.textContent = state.paymentError;
    area.append(message);
  }

  const submit = Button({
    label: state.isSubmittingProof ? "Mengunggah..." : "Kirim bukti transfer",
    variant: "primary",
    disabled: state.isSubmittingProof || !state.paymentProofFile,
    onClick: () => actions.submitProof(context),
  });
  submit.id = "shr_register_payment_submit_button";
  submit.classList.replace("min-h-3", "min-h-11");
  submit.classList.add("w-full", "shadow-[0_16px_34px_rgba(0,63,70,0.24)]", "transition", "duration-200");
  area.append(submit);

  return section;
}

/**
 * Isian "cek alamat halaman" di langkah bayar setelah pembayaran
 * kedaluwarsa. Terisi alamat lama dan langsung diperiksa ke server seperti
 * di formulir daftar. Alamat lama yang masih tersedia: langsung pilih cara
 * bayar. Sudah dipakai orang lain, atau pendaftar mengetik alamat lain:
 * simpan alamat yang tersedia dulu ("Pakai alamat ini"); selama itu cara
 * bayar di `area` terkunci. Mengembalikan node yang dipasang di atas `area`.
 */
function slugRecheckBlock(state, actions, context, recheck, area) {
  const draft = state.slugRecheck ?? { value: null, saving: false, error: "", saved: false };
  state.slugRecheck = draft;
  const savedSlug = recheck.savedSlug;
  const origin = window.location.origin;

  const block = document.createElement("section");
  block.id = "shr_register_slug_recheck";
  block.className = "grid gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 sm:p-4";
  block.setAttribute("aria-labelledby", "shr_register_slug_recheck_title");

  const heading = document.createElement("p");
  heading.id = "shr_register_slug_recheck_title";
  heading.className = "flex items-start gap-2 text-xs font-black leading-5 text-amber-900";
  heading.append(
    createIcon("info", { className: "mt-0.5 block h-4 w-4 shrink-0 leading-none" }),
    document.createTextNode(recheck.released ? "Alamat halaman Anda sudah dipakai pendaftar lain" : "Cek lagi alamat halaman showroom Anda"),
  );

  const message = document.createElement("p");
  message.id = "shr_register_slug_recheck_message";
  message.className = "text-xs leading-5 text-amber-950/80";
  message.textContent = recheck.released
    ? `Pembayaran sebelumnya kedaluwarsa, dan alamat ${origin}/${recheck.slug} sudah dipakai pendaftar lain. Pilih alamat baru sebelum membayar lagi.`
    : "Pembayaran sebelumnya kedaluwarsa, jadi alamat halaman showroom Anda tidak lagi dikunci dan bisa saja sudah dipakai pendaftar lain. Pastikan alamatnya masih tersedia sebelum membayar lagi.";

  const fieldNode = field({
    id: "shr_register_slug_recheck_input",
    name: "slug_recheck",
    label: "Alamat halaman showroom",
    placeholder: "toko-jaya-motor",
    value: draft.value ?? recheck.slug,
  });
  const input = fieldNode.querySelector("input");
  input.disabled = Boolean(draft.saving);
  const status = statusNode("shr_register_slug_recheck_status");

  const preview = document.createElement("p");
  preview.id = "shr_register_slug_recheck_preview";
  preview.className = "-mt-1 break-all text-[10px] font-semibold text-[var(--pb-brand-secondary)]";

  const save = Button({
    label: draft.saving ? "Menyimpan..." : "Pakai alamat ini",
    variant: "primary",
    onClick: () => actions.saveRegistrationSlug(context, normalizeSlug(input.value)),
  });
  save.id = "shr_register_slug_recheck_save_button";
  save.classList.add("w-full", "sm:w-auto", "sm:justify-self-start");

  const lockHint = document.createElement("p");
  lockHint.id = "shr_register_payment_locked_hint";
  lockHint.className = "flex items-start gap-2 text-xs font-semibold leading-5 text-gray-600";
  lockHint.append(
    createIcon("lock", { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none" }),
    document.createTextNode("Simpan alamat halaman yang tersedia dulu, lalu pilih cara bayar di bawah."),
  );

  let outcome = null;
  const sync = () => {
    const value = normalizeSlug(input.value);
    const differs = value !== savedSlug;
    const locked = registrationSlugLocked({ released: recheck.released, savedSlug, value, outcome });
    preview.textContent = value ? `Link katalog Anda: ${origin}/${value}` : "Link katalog Anda akan tampil di sini.";
    // Kelas, bukan atribut hidden: kelas tampilan tombol menimpa atribut itu.
    save.classList.toggle("hidden", !differs);
    // Hasil "belum dapat diperiksa" (info) tetap boleh disimpan: server
    // yang memeriksa lagi.
    save.disabled = Boolean(draft.saving) || !differs || !(outcome?.ok === true || outcome?.kind === "info");
    lockHint.classList.toggle("hidden", !locked);
    area.inert = locked;
    area.setAttribute("aria-disabled", String(locked));
    area.classList.toggle("opacity-45", locked);
    area.classList.toggle("select-none", locked);
  };

  const check = createLiveCheck({
    input,
    cache: state.slugRecheckChecks,
    normalize: normalizeSlug,
    validate: (slug, { typing }) => {
      if (!slug) {
        return typing
          ? { ok: false, kind: "idle", message: "" }
          : { ok: false, kind: "error", message: "Isi alamat halaman showroom dengan huruf atau angka." };
      }
      if (slug.length > SLUG_MAX_LENGTH) {
        return { ok: false, kind: "error", message: `Alamat halaman maksimal ${SLUG_MAX_LENGTH} karakter.` };
      }
      return null;
    },
    request: (slug) => showroomsResource.validateSlug(slug),
    pendingMessage: "Memeriksa alamat halaman...",
    interpret: (result, slug) => {
      if (result?.is_available !== true) {
        return {
          ok: false,
          kind: "error",
          message: result?.is_reserved
            ? "Alamat halaman dipakai oleh sistem. Pilih alamat lain."
            : "Alamat ini sudah dipakai pendaftar lain. Pilih alamat lain.",
        };
      }
      if (slug !== savedSlug) {
        return { ok: true, kind: "ok", message: "Alamat tersedia. Tekan \"Pakai alamat ini\" untuk menyimpannya." };
      }
      return {
        ok: true,
        kind: "ok",
        message: draft.saved
          ? "Alamat baru sudah disimpan. Lanjutkan dengan memilih cara bayar."
          : "Alamat masih tersedia untuk showroom Anda. Lanjutkan dengan memilih cara bayar.",
      };
    },
    interpretError: (error) => ({
      ok: null,
      kind: "info",
      message: apiErrorMessage(error, "") || "Alamat halaman belum dapat diperiksa. Coba lagi sebentar.",
    }),
    paint: (next) => {
      outcome = next;
      paintStatus(status, next);
      // Pesan panjang turun baris di samping ikonnya, bukan di bawahnya
      // (sama seperti "Kode terkirim" di kolom Email).
      status.classList.remove("flex-wrap", "items-center");
      status.classList.add("items-start");
      status.firstElementChild?.classList.add("mt-[3px]");
      sync();
    },
  });

  input.addEventListener("input", () => {
    actions.updateSlugRecheck(input.value);
    sync();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !save.classList.contains("hidden") && !save.disabled) {
      event.preventDefault();
      save.click();
    }
  });

  const nodes = [heading, message, withStatus(fieldNode, status), preview, save];
  if (draft.error) {
    nodes.push(errorMessage("shr_register_slug_recheck_error", draft.error));
  }
  block.append(...nodes);

  sync();
  if (!check.restore() && normalizeSlug(input.value)) {
    void check.recheck();
  }

  return [block, lockHint];
}

/**
 * Pemilik showroom yang sudah disetujui dan sedang login tidak perlu
 * formulir pendaftaran baru: arahkan ke dasbor, atau keluar dulu untuk
 * mendaftarkan showroom lain dengan email berbeda. Showroom yang belum
 * disetujui tidak sampai ke sini (resumeExistingRegistration melanjutkan
 * langkah bayarnya).
 */
function hasApprovedShowroomSession() {
  return authStore.isAuthenticated() && authStore.role() === "seller" && sellerRegistrationComplete(authStore.user());
}

function existingShowroomPanel(state, actions, context) {
  const section = document.createElement("section");
  section.id = "shr_register_existing_showroom_section";
  section.className = PANEL_CLASS;

  const badge = document.createElement("span");
  badge.className = "inline-flex w-fit items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-success)_16%,white)] px-3 py-1.5 text-xs font-bold text-[var(--pb-success)]";
  badge.append(createIcon("showroom", { className: "block h-4 w-4 leading-none" }), document.createTextNode("Sudah terdaftar"));

  const title = document.createElement("h1");
  title.id = "shr_register_existing_showroom_title";
  title.className = "text-lg font-black tracking-normal text-gray-950 sm:text-xl";
  title.textContent = "Anda sudah punya showroom";

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = state.existingShowroomName
    ? `Anda sedang masuk sebagai pemilik showroom "${state.existingShowroomName}". Kelola showroom, mobil, dan transaksinya dari dasbor.`
    : "Anda sedang masuk sebagai pemilik showroom. Kelola showroom, mobil, dan transaksinya dari dasbor.";

  const note = document.createElement("p");
  note.className = "text-[11px] leading-5 text-gray-500";
  note.textContent = "Ingin mendaftarkan showroom lain? Keluar dulu, lalu daftar dengan email yang berbeda.";

  const actionsRow = document.createElement("div");
  actionsRow.className = "grid gap-2 sm:grid-cols-2";
  const dashboard = Button({ label: "Buka dasbor showroom", variant: "primary", onClick: () => actions.openSellerDashboard(context) });
  dashboard.id = "shr_register_existing_dashboard_button";
  const leave = Button({
    label: state.isLeavingSession ? "Keluar..." : "Keluar & daftar akun lain",
    variant: "secondary",
    disabled: state.isLeavingSession,
    onClick: () => actions.leaveSessionForNewRegistration(context),
  });
  leave.id = "shr_register_existing_logout_button";
  actionsRow.append(dashboard, leave);

  section.append(badge, title, body, note, actionsRow);

  if (state.leaveSessionError) {
    const error = document.createElement("p");
    error.id = "shr_register_existing_logout_error";
    error.setAttribute("role", "alert");
    error.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    error.textContent = state.leaveSessionError;
    section.append(error);
  }

  return section;
}

function successPanel(state, actions, context) {
  const registered = state.registered;
  const section = document.createElement("section");
  section.id = "shr_register_success_section";
  section.className = "grid gap-4 rounded-[2rem] border border-[var(--pb-card-border)] bg-white/85 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl sm:p-6";

  const badge = document.createElement("span");
  badge.className = "inline-flex w-fit items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-success)_16%,white)] px-3 py-1.5 text-xs font-bold text-[var(--pb-success)]";
  badge.append(createIcon("shield", { className: "block h-4 w-4 leading-none" }), document.createTextNode("Pendaftaran diterima"));

  const title = document.createElement("h2");
  title.className = "text-lg font-black tracking-normal text-gray-950";
  title.textContent = `${registered.showroomName} berhasil didaftarkan`;

  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  const isPaid = confirmedShowroom(state)?.subscription_payment_status === "paid";
  const automaticPaymentConfirmed = isPaid && state.paymentMethodTab === "midtrans";
  // Dasbor baru terbuka setelah pembayaran dikonfirmasi (lihat
  // utils/sellerRegistration.js), jadi teks menunggu tidak menjanjikannya.
  body.textContent = automaticPaymentConfirmed
    ? `Pembayaran ${subscriptionMidtransMethod(confirmedShowroom(state)).name} berhasil dikonfirmasi otomatis. Showroom Anda sudah aktif, buka dasbor untuk mulai mengelolanya.`
    : isPaid
      ? "Pembayaran Anda sudah dikonfirmasi. Showroom Anda sudah aktif, buka dasbor untuk mulai mengelolanya."
      : state.plans.length
        ? "Bukti transfer sudah dikirim dan sedang diperiksa Admin. Dasbor showroom terbuka setelah pembayaran dikonfirmasi. Buka halaman ini lagi kapan saja untuk melihat statusnya."
        : "Akun Anda menunggu persetujuan Admin. Dasbor showroom terbuka setelah disetujui.";

  const detail = document.createElement("div");
  detail.className = "grid gap-2 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";
  detail.append(
    detailRow("Email masuk", registered.email),
    detailRow("Halaman showroom", `${window.location.origin}/${registered.slug}`),
  );

  // Pendaftar sudah masuk sejak email dikonfirmasi. Tombolnya memeriksa
  // status ke server lalu membuka dasbor bila pendaftaran sudah selesai.
  const isLoggedIn = authStore.isAuthenticated() && authStore.role() === "seller";
  const primaryLabel = !isLoggedIn ? "Masuk sekarang" : isPaid ? "Buka dasbor showroom" : "Periksa status";
  const login = Button({
    label: state.isCheckingStatus ? "Memeriksa..." : primaryLabel,
    variant: "primary",
    disabled: state.isCheckingStatus || state.isLeavingSession,
  });
  login.id = "shr_register_success_login_button";
  login.classList.add("w-full");
  login.addEventListener("click", () => (isLoggedIn ? actions.checkRegistrationStatus(context) : actions.goToLogin(context)));

  section.append(badge, title, body, detail, login);

  if (state.statusMessage) {
    const message = document.createElement("p");
    message.id = "shr_register_status_message";
    message.setAttribute("role", "status");
    message.className = "rounded-xl border border-[var(--pb-card-border)] bg-gray-50 px-3 py-2 text-xs font-medium leading-5 text-gray-700";
    message.textContent = state.statusMessage;
    section.append(message);
  }

  if (isLoggedIn && !isPaid) {
    const leave = Button({
      label: state.isLeavingSession ? "Keluar..." : "Keluar",
      // Pilihan sampingan: jangan semenonjol tombol utama.
      variant: "ghost",
      disabled: state.isLeavingSession,
      onClick: () => actions.leaveUnfinishedRegistration(context),
    });
    leave.id = "shr_register_success_logout_button";
    leave.classList.add("w-full");
    section.append(leave);
  }

  return section;
}

function releaseMidtransPanel(state) {
  state.midtransPanelWidget?.dispose?.();
  state.midtransPanelWidget = null;
}

/**
 * Langkah "Cek email Anda". Panelnya dibuat sekali dan dipakai ulang di setiap
 * render, supaya kode yang sedang diketik dan hitung mundurnya tidak hilang.
 */
function verificationPanel(state, actions, context) {
  if (!state.verificationWidget) {
    state.verificationWidget = EmailVerificationPanel({
      idPrefix: "shr_register_verify",
      credentials: { email: state.verification.email, password: state.verification.password },
      state: state.verification.state,
      className: "rounded-[2rem] border border-[var(--pb-card-border)] bg-white/85 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-xl sm:p-6",
      // Sesudah konfirmasi, paket dari langkah 1 langsung disimpan dan
      // pendaftar masuk ke Pembayaran (handleEmailConfirmed).
      nextStep: state.plans.length ? "lalu lanjut ke pembayaran" : "lalu selesaikan pendaftaran",
      onConfirmed: (user) => actions.handleEmailConfirmed(context, user),
      onEmailChanged: (email) => actions.handleRegistrationEmailChanged(email),
      onRestart: () => actions.restartRegistration(context),
    });
  }

  return state.verificationWidget.element;
}

function releaseVerificationPanel(state) {
  state.verificationWidget?.dispose?.();
  state.verificationWidget = null;
}

function detailRow(label, value, { copyValue = null, copyLabel = "Salin" } = {}) {
  const row = document.createElement("div");
  row.className = "grid gap-0.5";

  const caption = document.createElement("span");
  caption.className = "text-[10px] font-semibold uppercase tracking-wide text-gray-500";
  caption.textContent = label;

  const content = document.createElement("span");
  content.className = "break-all font-semibold text-gray-900";
  content.textContent = value;

  if (copyValue === null) {
    row.append(caption, content);
    return row;
  }

  const valueRow = document.createElement("div");
  valueRow.className = "flex flex-wrap items-center justify-between gap-2";
  const copy = Button({ label: "Salin", variant: "ya" });
  copy.type = "button";
  copy.setAttribute("aria-label", copyLabel);
  copy.classList.add("min-h-8", "px-3", "text-[11px]", "text-white");
  const feedback = document.createElement("span");
  feedback.className = "text-[10px] font-semibold text-[var(--pb-success)]";
  feedback.setAttribute("role", "status");
  copy.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(copyValue);
    if (copied) {
      feedback.className = "text-[10px] font-semibold text-[var(--pb-success)]";
      feedback.textContent = "Berhasil disalin";
    } else {
      feedback.className = "text-[10px] font-semibold text-[var(--pb-danger)]";
      feedback.textContent = "Gagal menyalin";
    }
  });
  valueRow.append(content, copy, feedback);
  row.append(caption, valueRow);
  return row;
}

function fieldGroup(title, children) {
  const group = document.createElement("fieldset");
  group.className = "grid gap-3 rounded-2xl border border-[var(--pb-card-border)] bg-white/70 p-4";

  const legend = document.createElement("legend");
  legend.className = "px-1 text-xs font-black text-gray-900";
  legend.textContent = title;

  group.append(legend, ...children);
  return group;
}

function field({ id, name, label, type = "text", placeholder = "", required = true, value = "", hint = "", error = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  wrap.append(document.createTextNode(label));

  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = type;
  input.autocomplete = type === "password" ? "new-password" : "off";
  input.required = required;
  input.placeholder = placeholder;
  input.value = value ?? "";
  input.className = inputClassName(Boolean(error));
  wrap.append(input);

  if (hint) {
    wrap.append(hintNode(hint));
  }

  if (error) {
    wrap.append(errorNode(error));
  }

  return wrap;
}

/**
 * Combobox bergaya dropdown-dan-cari (seperti Select2 di jQuery), dibangun
 * sendiri tanpa menambah dependency baru — aplikasi ini murni vanilla JS di
 * semua tempat lain, jadi menarik jQuery+plugin hanya untuk dua field ini
 * akan jadi satu-satunya pengecualian. <input list>+<datalist> bawaan
 * browser yang dipakai sebelumnya punya masalah yang sama persis dengan
 * yang dikeluhkan: panel sarannya di-render browser sendiri (putih polos,
 * font sistem) dan sama sekali tidak bisa di-styling lewat CSS.
 *
 * Klik atau fokus pada input membuka panel; mengetik menyaring opsi secara
 * live; klik salah satu opsi mengisi input dan menutup panel. Nilai yang
 * dikirim ke form tetap teks polos dari input (sama seperti versi
 * datalist), jadi validasi backend dan frontend tidak berubah.
 */
function selectField({ id, name, label, placeholder = "", options = [], required = true, value = "", error = "", iconFor = null }) {
  const normalizedOptions = (Array.isArray(options) ? options : [])
    .map((option) => {
      if (option && typeof option === "object") {
        const optionValue = String(option.value ?? "").trim();
        const optionLabel = String(option.label ?? optionValue).trim() || optionValue;
        return optionValue ? { value: optionValue, label: optionLabel } : null;
      }

      const optionValue = String(option ?? "").trim();
      return optionValue ? { value: optionValue, label: optionValue } : null;
    })
    .filter(Boolean);
  const currentValue = String(value ?? "").trim();
  const selectedOption = normalizedOptions.find((option) => (
    option.value === currentValue || option.label === currentValue
  ));

  const wrap = document.createElement("div");
  wrap.className = "grid gap-1.5 text-xs font-semibold text-gray-700";

  const labelNode = document.createElement("label");
  labelNode.htmlFor = id;
  labelNode.textContent = label;
  wrap.append(labelNode);

  const comboWrap = document.createElement("div");
  comboWrap.id = `${id}_combobox`;
  comboWrap.className = "relative";

  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "text";
  input.required = required;
  input.autocomplete = "off";
  input.placeholder = placeholder ? `${placeholder} — ketik untuk mencari` : "Ketik untuk mencari";
  input.value = selectedOption?.label ?? currentValue;
  input.className = `${inputClassName(Boolean(error))} pr-10`;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", `${id}_listbox`);

  const chevron = document.createElement("span");
  chevron.className = "pointer-events-none absolute right-3.5 top-1/2 flex -translate-y-1/2 text-[var(--pb-text-muted)]";
  chevron.append(createIcon("chevronRight", { className: "block h-3 w-3 rotate-90 leading-none" }));

  // Ikon di dalam input sendiri, muncul begitu nilainya cocok dengan salah
  // satu opsi yang punya ikon (mis. bank) -- bukan cuma di daftar dropdown.
  const leadingIcon = document.createElement("span");
  leadingIcon.className = "pointer-events-none absolute left-2.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center overflow-hidden rounded-lg border border-[var(--pb-border)] bg-white";
  const leadingIconImg = document.createElement("img");
  leadingIconImg.alt = "";
  leadingIconImg.className = "h-full w-full object-contain p-0.5";
  leadingIcon.append(leadingIconImg);

  function syncLeadingIcon() {
    const iconUrl = iconFor?.(input.value);
    if (iconUrl) {
      leadingIconImg.src = iconUrl;
      leadingIcon.classList.remove("hidden");
      leadingIcon.classList.add("flex");
      input.classList.add("pl-11");
    } else {
      leadingIcon.classList.add("hidden");
      leadingIcon.classList.remove("flex");
      input.classList.remove("pl-11");
    }
  }

  const panel = document.createElement("div");
  panel.id = `${id}_listbox`;
  panel.setAttribute("role", "listbox");
  panel.className = "modal-scrollbar absolute inset-x-0 top-[calc(100%+0.4rem)] z-30 max-h-56 overflow-y-auto rounded-2xl border border-[var(--pb-card-border)] bg-white p-1.5 shadow-[0_20px_45px_rgba(15,23,42,0.16)]";
  panel.hidden = true;

  let filtered = normalizedOptions.slice();
  let highlighted = -1;

  function filterOptions(query) {
    const q = String(query ?? "").trim().toLowerCase();
    return q
      ? normalizedOptions.filter((option) => (
        option.label.toLowerCase().includes(q) || option.value.toLowerCase().includes(q)
      ))
      : normalizedOptions.slice();
  }

  function renderOptions() {
    panel.replaceChildren();

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "px-3 py-2 text-xs font-medium text-[var(--pb-text-muted)]";
      empty.textContent = "Tidak ada hasil.";
      panel.append(empty);
      return;
    }

    filtered.forEach((option, index) => {
      const item = document.createElement("button");
      item.type = "button";
      item.dataset.comboboxOption = option.value;
      item.setAttribute("role", "option");
      item.className = [
        "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition",
        index === highlighted ? "bg-[var(--pb-surface-muted)] text-[var(--pb-brand-secondary)]" : "text-gray-800 hover:bg-gray-50",
      ].join(" ");
      const iconUrl = iconFor?.(option.value);
      if (iconUrl) {
        const icon = document.createElement("span");
        icon.className = "grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--pb-border)] bg-white";
        const image = document.createElement("img");
        image.src = iconUrl;
        image.alt = "";
        image.className = "h-full w-full object-contain p-0.5";
        icon.append(image);
        item.append(icon);
      }
      item.append(document.createTextNode(option.label));
      // mousedown (bukan click) supaya terjadi sebelum blur input menutup panel.
      item.addEventListener("mousedown", (event) => {
        event.preventDefault();
        selectOption(option);
      });
      panel.append(item);
    });
  }

  function openPanel() {
    filtered = filterOptions(input.value);
    highlighted = -1;
    renderOptions();
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function closePanel() {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
  }

  function selectOption(option) {
    input.value = option.label;
    syncLeadingIcon();
    // Menutup panel HARUS terakhir: listener "input" di bawah membuka lagi
    // panelnya (dipakai saat mengetik manual), jadi kalau closePanel() lebih
    // dulu, dispatch "input" ini langsung membukanya kembali.
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    closePanel();
  }

  input.addEventListener("focus", openPanel);
  input.addEventListener("input", () => {
    filtered = filterOptions(input.value);
    highlighted = -1;
    renderOptions();
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    syncLeadingIcon();
  });
  input.addEventListener("blur", closePanel);
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (panel.hidden) {
        openPanel();
        return;
      }
      highlighted = Math.min(highlighted + 1, filtered.length - 1);
      renderOptions();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      highlighted = Math.max(highlighted - 1, 0);
      renderOptions();
    } else if (event.key === "Enter") {
      if (!panel.hidden && filtered[highlighted]) {
        event.preventDefault();
        selectOption(filtered[highlighted]);
      }
    } else if (event.key === "Escape") {
      closePanel();
    }
  });

  comboWrap.append(input, leadingIcon, chevron, panel);
  wrap.append(comboWrap);

  // Render sekali di awal (tetap hidden) supaya opsinya sudah ada di DOM
  // sebelum panel pernah dibuka — dibutuhkan alat uji otomatis yang mengecek
  // opsi lewat querySelector, dan menghindari kedipan kosong sesaat panel
  // pertama kali dibuka.
  renderOptions();
  syncLeadingIcon();

  if (error) {
    wrap.append(errorNode(error));
  }

  return wrap;
}

function textareaField({ id, name, label, placeholder = "", required = true, value = "", error = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  wrap.append(document.createTextNode(label));

  const input = document.createElement("textarea");
  input.id = id;
  input.name = name;
  input.autocomplete = "off";
  input.required = required;
  input.placeholder = placeholder;
  input.rows = 3;
  input.value = value ?? "";
  input.className = `${inputClassName(Boolean(error))} min-h-24 resize-y`;
  wrap.append(input);

  if (error) {
    wrap.append(errorNode(error));
  }

  return wrap;
}

function inputClassName(hasError) {
  const base = "min-h-11 min-w-0 w-full rounded-2xl border bg-white/90 px-4 py-2.5 text-base text-gray-950 outline-none sm:text-xs transition duration-200 placeholder:text-[var(--pb-text-muted)] focus:bg-white focus:ring-4";

  return hasError
    ? `${base} border-[color-mix(in_srgb,var(--pb-danger)_42%,white)] focus:border-[color-mix(in_srgb,var(--pb-danger)_70%,white)] focus:ring-[color-mix(in_srgb,var(--pb-danger)_14%,white)]`
    : `${base} border-gray-200 focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,white)] focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)]`;
}

function hintNode(text) {
  const hint = document.createElement("span");
  hint.className = "text-[10px] font-medium text-gray-500";
  hint.textContent = text;
  return hint;
}

function errorNode(text) {
  const node = document.createElement("span");
  node.dataset.fieldError = "";
  node.className = "text-[10px] font-semibold text-[var(--pb-danger)]";
  node.textContent = text;
  return node;
}

function validateDraft(data) {
  const fields = {};

  if (!String(data.name ?? "").trim()) {
    fields.name = "Nama wajib diisi.";
  }

  const email = String(data.email ?? "").trim();
  if (!email) {
    fields.email = "Email wajib diisi.";
  } else if (!EMAIL_PATTERN.test(email)) {
    fields.email = "Format email belum benar.";
  }

  if (String(data.password ?? "").length < 6) {
    fields.password = "Password minimal 6 karakter.";
  } else if (String(data.password_confirmation ?? "") !== String(data.password ?? "")) {
    fields.password_confirmation = "Konfirmasi password belum sama dengan password.";
  }

  if (!String(data.showroom_name ?? "").trim()) {
    fields["showroom.name"] = "Nama showroom wajib diisi.";
  }

  if (!String(data.city_name ?? "").trim()) {
    fields["showroom.city_name"] = "Kota wajib dipilih.";
  }

  const slug = normalizeSlug(data.showroom_slug);

  if (slug.length < SLUG_MIN_LENGTH) {
    fields["showroom.slug"] = `Alamat halaman minimal ${SLUG_MIN_LENGTH} huruf atau angka.`;
  } else if (slug.length > SLUG_MAX_LENGTH) {
    fields["showroom.slug"] = `Alamat halaman maksimal ${SLUG_MAX_LENGTH} karakter.`;
  }

  const phoneError = String(data.showroom_phone_number ?? "").trim()
    ? phoneNumberError("Nomor WA showroom", data.showroom_phone_number)
    : "Nomor WA showroom wajib diisi.";
  if (phoneError) {
    fields["showroom.phone_number"] = phoneError;
  }

  if (!data.terms) {
    fields.terms = "Centang persetujuan Syarat & Ketentuan dan Kebijakan Privasi untuk mendaftar.";
  }

  return Object.keys(fields).length
    ? { message: "Periksa kembali isian yang ditandai.", fields }
    : null;
}

/**
 * Mirrors the server-side normalizer so the preview shows exactly what will be
 * stored.
 */
function normalizeSlug(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeFieldErrors(error) {
  const errors = error?.errors ?? error?.data?.errors ?? null;

  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  return errors;
}

function emptyToNull(value) {
  const text = String(value ?? "").trim();
  return text === "" ? null : text;
}

/**
 * Seller yang akunnya sudah dibuat tapi belum disetujui (mis. sesi terputus
 * sebelum sempat bayar) kembali ke "/daftar-showroom" lewat roleGuard.js.
 * Tanpa ini, state di memori (registered/planConfirmed/paymentSubmitted)
 * selalu kosong lagi setelah reload, dan halaman menampilkan form
 * pendaftaran kosong dari awal alih-alih melanjutkan ke langkah bayar yang
 * sebenarnya masih tertunda.
 */
async function resumeExistingRegistration(state) {
  if (!authStore.isAuthenticated() || authStore.role() !== "seller") {
    return;
  }

  const user = authStore.user() ?? {};
  if (sellerRegistrationComplete(user)) {
    // Sudah punya showroom aktif: halaman ini menampilkan pesan, bukan
    // formulir baru. Nama showroom hanya untuk kalimatnya.
    try {
      state.existingShowroomName = (await showroomsResource.mine())?.name ?? "";
    } catch {
      state.existingShowroomName = "";
    }
    return;
  }

  let showroom = null;
  try {
    showroom = await showroomsResource.mine();
  } catch {
    return;
  }

  if (!showroom) {
    return;
  }

  state.registered = {
    showroomName: showroom.name ?? "",
    slug: showroom.slug ?? "",
    email: user.email ?? "",
  };

  if (!state.plans.length) {
    state.planConfirmed = true;
    state.paymentSubmitted = true;
    return;
  }

  const savedPlan = state.plans.find((plan) => plan.name === showroom.selected_plan_name);
  if (!savedPlan) {
    // Paket belum tersimpan (mis. tab ditutup sebelum email dikonfirmasi):
    // pakai pilihan yang diingat browser, lalu pendaftar tinggal konfirmasi.
    const pending = readPendingPlan();
    const pendingPlan = pending ? state.plans.find((plan) => plan.name === pending.name) : null;
    if (pendingPlan && !state.planChosen) {
      state.selectedPlanId = pendingPlan.id;
      state.selectedBillingPeriod = findPlanBillingOption(pendingPlan, pending.billing_period)?.billing_period ?? null;
      state.planChosen = true;
    }
    return;
  }

  state.selectedPlanId = savedPlan.id;
  state.selectedBillingPeriod = findPlanBillingOption(savedPlan, showroom.selected_plan_billing_period)?.billing_period ?? null;
  state.planChosen = true;
  state.planConfirmed = true;
  state.savedShowroom = showroom;
  state.midtransShowroom = showroom;
  // Bukti yang ditolak harus dibayar ulang, jadi kembali ke langkah bayar.
  state.paymentSubmitted = !registrationPaymentOpen(showroom);
  forgetPendingPlan();
}

function selectedPlan(state) {
  return state.plans.find((plan) => plan.id === state.selectedPlanId) ?? null;
}

/** Durasi yang dipilih, atau durasi utama paket bila belum/tidak ada pilihan. */
function selectedBillingOption(state) {
  const plan = selectedPlan(state);
  if (!plan) {
    return null;
  }
  // Belum memilih: durasi unggulan Master Harga (bawaan: durasi utama).
  return findPlanBillingOption(plan, state.selectedBillingPeriod) ?? featuredBillingOption(plan) ?? null;
}

/**
 * Paket untuk langkah bayar. Harga dan durasinya diambil dari showroom yang
 * dikembalikan server (selected_plan_price), karena itu yang benar-benar
 * ditagihkan; pilihan di halaman ini hanya cadangan.
 */
function paymentPlanView(state) {
  const showroom = state.savedShowroom ?? state.midtransShowroom;
  if (showroom?.selected_plan_name) {
    const price = Number(showroom.selected_plan_price);
    return {
      name: showroom.selected_plan_name,
      price: showroom.selected_plan_price !== null && showroom.selected_plan_price !== undefined && Number.isFinite(price) ? price : null,
      billing_period: showroom.selected_plan_billing_period ?? null,
    };
  }

  const plan = selectedPlan(state);
  if (!plan) {
    return null;
  }
  const option = selectedBillingOption(state);
  return {
    name: plan.name,
    price: option?.price ?? plan.price,
    billing_period: option?.billing_period ?? plan.billing_period ?? null,
  };
}

/** Menyamakan ?paket= di alamat halaman dengan paket yang sedang dipilih. */
function replacePackageQuery(planName) {
  try {
    const url = new URL(window.location.href);
    if (planName) {
      url.searchParams.set("paket", planName);
    } else {
      url.searchParams.delete("paket");
    }
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Alamat halaman hanya pelengkap; pilihan paket tetap tersimpan di state.
  }
}

function scrollToPageTop() {
  window.scrollTo({ top: 0, left: 0 });
}

const PENDING_PLAN_KEY = "pb.showroomRegister.pendingPlan";
const PENDING_PLAN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Paket pilihan disimpan di browser sampai berhasil disimpan ke showroom,
 * karena sesinya baru ada setelah email dikonfirmasi. Yang disimpan hanya
 * nama paket dan durasinya.
 */
function rememberPendingPlan(state) {
  const plan = selectedPlan(state);
  if (!plan) {
    return;
  }
  const option = selectedBillingOption(state);
  try {
    window.localStorage?.setItem(PENDING_PLAN_KEY, JSON.stringify({
      name: plan.name,
      billing_period: option?.billing_period ?? null,
      saved_at: Date.now(),
    }));
  } catch {
    // Penyimpanan browser tidak tersedia (mode privat): paket dipilih lagi nanti.
  }
}

const REGISTER_SESSION_KEY = "pb.showroomRegister.form";
const REGISTER_SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;
// Kolom yang disimpan saat halaman dimuat ulang. Password sengaja tidak
// (keputusan pemilik produk 2026-12-17): diketik ulang setelah dimuat ulang.
const REGISTER_SESSION_FIELDS = ["name", "email", "showroom_name", "showroom_slug", "city_name", "showroom_address", "showroom_phone_number", "terms"];
const VERIFICATION_TOKEN_PATTERN = /^[a-f0-9]{64}$/;

/**
 * Isian Daftar Showroom yang belum dikirim, disimpan di sessionStorage: hanya
 * tab ini, hilang saat tab ditutup, dan dihapus begitu pendaftaran berhasil.
 * Isinya kolom REGISTER_SESSION_FIELDS, durasi paket, kode terakhir yang
 * diminta (jeda kirim ulang), popup yang masih terbuka, dan token verifikasi
 * email (berlaku 1 jam, hanya untuk email itu, sekali pakai).
 */
function saveRegisterSession(state) {
  if (state.registered) {
    return;
  }
  try {
    window.sessionStorage?.setItem(REGISTER_SESSION_KEY, JSON.stringify({
      v: 1,
      saved_at: Date.now(),
      draft: registerSessionDraft(state.draft),
      plan_name: selectedPlan(state)?.name ?? null,
      billing_period: state.selectedBillingPeriod ?? null,
      email_code: state.emailCode ?? null,
      email_dialog: state.emailDialogEmail ?? null,
      email_verification: state.emailVerification ?? null,
    }));
  } catch {
    // Penyimpanan browser tidak tersedia: isian hanya bertahan sampai dimuat ulang.
  }
}

function restoreRegisterSession(state, plan) {
  let saved = null;
  try {
    saved = JSON.parse(window.sessionStorage?.getItem(REGISTER_SESSION_KEY) ?? "null");
  } catch {
    saved = null;
  }
  if (!saved || saved.v !== 1 || !(Date.now() - Number(saved.saved_at) < REGISTER_SESSION_MAX_AGE_MS)) {
    forgetRegisterSession();
    return;
  }

  const draft = registerSessionDraft(saved.draft);
  if (Object.values(draft).some(Boolean)) {
    state.draft = { ...state.draft, ...draft };
    state.draftRestored = true;
  }
  if (plan && saved.plan_name === plan.name && typeof saved.billing_period === "string") {
    state.selectedBillingPeriod = findPlanBillingOption(plan, saved.billing_period)?.billing_period ?? null;
  }

  const code = saved.email_code;
  if (code && typeof code.email === "string" && Number.isFinite(Number(code.resendAt))) {
    state.emailCode = {
      email: normalizeEmail(code.email),
      sent: code.sent !== false,
      resendAt: Number(code.resendAt),
      expiresAt: Number(code.expiresAt) || 0,
      ttlMinutes: Number(code.ttlMinutes) || 30,
      limitMessage: typeof code.limitMessage === "string" ? code.limitMessage : "",
    };
  }
  const verification = saved.email_verification;
  if (verification && typeof verification.email === "string"
    && VERIFICATION_TOKEN_PATTERN.test(String(verification.token ?? ""))
    && Number(verification.expiresAt) > Date.now()) {
    state.emailVerification = {
      email: normalizeEmail(verification.email),
      token: verification.token,
      expiresAt: Number(verification.expiresAt),
    };
  }
  state.emailDialogEmail = typeof saved.email_dialog === "string" ? normalizeEmail(saved.email_dialog) : null;
}

function forgetRegisterSession() {
  try {
    window.sessionStorage?.removeItem(REGISTER_SESSION_KEY);
  } catch {
    // Tidak ada yang perlu dibersihkan.
  }
}

function registerSessionDraft(draft) {
  const source = draft && typeof draft === "object" ? draft : {};
  return Object.fromEntries(REGISTER_SESSION_FIELDS
    .filter((key) => typeof source[key] === "string")
    .map((key) => [key, source[key].slice(0, 500)]));
}

/** Setelah dimuat ulang: password memang tidak disimpan, jadi minta diketik ulang. */
function passwordRestoreHint(state, passwordRow) {
  if (!state.draftRestored || state.draft.password) {
    return [];
  }
  const hint = document.createElement("p");
  hint.id = "shr_register_password_restore_hint";
  hint.className = "flex items-center gap-1.5 text-[11px] font-semibold leading-5 text-amber-700";
  hint.append(
    createIcon("info", { className: "block h-3.5 w-3.5 shrink-0 leading-none" }),
    document.createTextNode("Demi keamanan, password tidak ikut disimpan. Ketik ulang password Anda."),
  );
  passwordRow.addEventListener("input", () => {
    if (passwordRow.querySelector("input")?.value) {
      hint.remove();
    }
  });
  return [hint];
}

function readPendingPlan() {
  try {
    const saved = JSON.parse(window.localStorage?.getItem(PENDING_PLAN_KEY) ?? "null");
    if (!saved || typeof saved.name !== "string" || Date.now() - Number(saved.saved_at) > PENDING_PLAN_MAX_AGE_MS) {
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

function forgetPendingPlan() {
  try {
    window.localStorage?.removeItem(PENDING_PLAN_KEY);
  } catch {
    // Tidak ada yang perlu dibersihkan.
  }
}

const LIVE_CHECK_DELAY_MS = 600;
// Sengaja longgar: sama seperti filter "email" di server, hanya bentuk dasarnya.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_CHECK_UNAVAILABLE = "Email belum dapat diperiksa sekarang.";
const EMAIL_IDLE_OUTCOME = { ok: null, kind: "idle", message: "" };
const EMAIL_VERIFIED_OUTCOME = { ok: true, kind: "ok", message: "Email terverifikasi." };
const EMAIL_CODE_SENT_OUTCOME = { ok: true, kind: "ok", message: "Kode terkirim ke email." };

/**
 * Sisa detik berlakunya kode terakhir yang berhasil terkirim ke email di
 * kolom; 0 bila tidak ada, belum terkirim, sudah lewat, atau untuk email lain.
 */
function sentCodeSecondsLeft(state, value) {
  const code = state.emailCode;
  if (!code?.sent || code.email !== normalizeEmail(value)) {
    return 0;
  }
  return Math.max(0, Math.ceil((Number(code.expiresAt) - Date.now()) / 1000));
}

/** 1785 detik -> "29:45". */
function clockLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
const EMAIL_VERIFY_FIRST_OUTCOME = { ok: true, kind: "error", message: "Verifikasi email dulu: tekan \"Verifikasi\", lalu masukkan kode yang dikirim ke email Anda." };

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

/** Token dari tombol "Verifikasi" yang masih berlaku untuk email di kolom. */
function emailVerifiedFor(state, value) {
  const verification = state.emailVerification;
  return Boolean(verification?.token)
    && verification.email === normalizeEmail(value)
    && verification.expiresAt > Date.now();
}

/**
 * Memeriksa satu kolom ke server saat diketik (setelah jeda) dan saat
 * kolomnya ditinggalkan. check() dipakai sebelum formulir dikirim dan
 * menghasilkan true (lolos), false (pasti ditolak), atau null (belum bisa
 * diperiksa; server tetap memeriksanya saat menyimpan).
 */
function createLiveCheck({ input, cache, normalize, validate, request, interpret, interpretError, paint, pendingMessage = "Memeriksa..." }) {
  let timer = null;
  let sequence = 0;
  let pending = null;

  const ask = (value) => {
    if (pending?.value === value) {
      return pending.promise;
    }
    const promise = Promise.resolve()
      .then(() => request(value))
      .then((result) => {
        const outcome = interpret(result, value);
        if (outcome.ok !== null) {
          cache.set(value, outcome);
        }
        return outcome;
      })
      .catch((error) => interpretError(error, value))
      .finally(() => {
        if (pending?.value === value) {
          pending = null;
        }
      });
    pending = { value, promise };
    return promise;
  };

  const evaluate = async ({ typing }) => {
    window.clearTimeout(timer);
    const value = normalize(input?.value);
    const ticket = ++sequence;

    const local = validate(value, { typing });
    if (local) {
      paint(local);
      return local.ok;
    }

    if (cache.has(value)) {
      const outcome = cache.get(value);
      paint(outcome);
      return outcome.ok;
    }

    paint({ ok: null, kind: "pending", message: pendingMessage });
    const outcome = await ask(value);
    if (ticket === sequence && normalize(input?.value) === value) {
      paint(outcome);
    }
    return outcome.ok;
  };

  input?.addEventListener("input", () => {
    window.clearTimeout(timer);
    sequence += 1;
    const value = normalize(input.value);
    if (cache.has(value) && !validate(value, { typing: true })) {
      paint(cache.get(value));
      return;
    }
    paint({ ok: null, kind: "idle", message: "" });
    timer = window.setTimeout(() => {
      void evaluate({ typing: true });
    }, LIVE_CHECK_DELAY_MS);
  });
  input?.addEventListener("blur", () => {
    if (normalize(input.value)) {
      void evaluate({ typing: false });
    }
  });

  return {
    check: () => evaluate({ typing: false }),
    // Seperti saat diketik: isian yang belum lengkap tidak diberi pesan salah.
    recheck: () => evaluate({ typing: true }),
    /** Menggambar hasil yang sudah ada; false bila belum pernah diperiksa. */
    restore() {
      const value = normalize(input?.value);
      if (value && cache.has(value) && !validate(value, { typing: false })) {
        paint(cache.get(value));
        return true;
      }
      return false;
    },
  };
}

function statusNode(id) {
  const node = document.createElement("p");
  node.id = id;
  node.className = "hidden";
  node.setAttribute("role", "status");
  node.setAttribute("aria-live", "polite");
  return node;
}

/**
 * Kolom dengan tombol di sebelah kanannya, dan di bawahnya satu baris:
 * hasil pemeriksaan di bawah kolom, keterangan kecil di bawah tombol (lebar
 * keduanya mengikuti kolom dan tombol di atasnya). Tombolnya di luar
 * <label>, supaya nama kolomnya tetap "Email" dan klik tombol tidak
 * memindahkan fokus. Sel di baris bawah disembunyikan pemanggilnya (atribut
 * hidden) selama kosong, supaya barisnya tidak memakan tempat.
 */
function withSideButton(fieldNode, button, status, belowButton) {
  const input = fieldNode.querySelector("input");
  const wrap = document.createElement("div");
  wrap.className = fieldNode.className;
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-[minmax(0,1fr)_auto] gap-x-2";
  const rest = Array.from(fieldNode.children).filter((child) => child !== input);
  fieldNode.className = "justify-self-start";
  fieldNode.htmlFor = input.id;
  input.setAttribute("aria-describedby", status.id);
  const statusCell = document.createElement("div");
  statusCell.className = "col-start-1 row-start-2 min-w-0 pt-1";
  statusCell.hidden = true;
  statusCell.append(status);
  const belowCell = document.createElement("div");
  belowCell.className = "col-start-2 row-start-2 pt-1";
  belowCell.hidden = true;
  belowCell.append(belowButton);
  grid.append(input, button, statusCell, belowCell);
  wrap.append(fieldNode, grid, ...rest);
  return wrap;
}

/** Kolom formulir + baris hasil pemeriksaan di bawahnya (di luar <label>, supaya nama kolomnya tetap pendek). */
function withStatus(fieldNode, status) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-1";
  const input = fieldNode.querySelector("input");
  input?.setAttribute("aria-describedby", status.id);
  wrap.append(fieldNode, status);
  return wrap;
}

const STATUS_TONES = {
  ok: { className: "text-[var(--pb-success)]", icon: "circleCheck" },
  error: { className: "text-[var(--pb-danger)]", icon: "circleXmark" },
  info: { className: "text-amber-700", icon: "info" },
  pending: { className: "text-[var(--pb-text-muted)]", icon: "clock" },
};

function paintStatus(node, outcome, extras = []) {
  // Hasil yang sama tidak digambar ulang: blur saat tombol "Masuk di sini"
  // ditekan akan memeriksa ulang, dan menggambar ulang di tengah klik
  // membuang tombolnya sebelum kliknya selesai.
  if (node.paintedOutcome === outcome) {
    return;
  }
  node.paintedOutcome = outcome;
  const tone = STATUS_TONES[outcome?.kind];
  if (!tone || !outcome.message) {
    node.className = "hidden";
    node.replaceChildren();
    return;
  }
  node.className = `flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-semibold leading-5 ${tone.className}`;
  node.replaceChildren(
    createIcon(tone.icon, { className: "block h-3.5 w-3.5 shrink-0 leading-none" }),
    document.createTextNode(outcome.message),
    ...extras.filter(Boolean),
  );
}

function inlineAction(label, onClick, suffix = "") {
  const wrap = document.createElement("span");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "font-black text-[var(--pb-brand-secondary)] underline underline-offset-2 hover:text-[var(--pb-brand-primary)]";
  button.textContent = label;
  button.addEventListener("click", onClick);
  wrap.append(button);
  if (suffix) {
    wrap.append(document.createTextNode(suffix));
  }
  return wrap;
}

const COMMON_EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "yahoo.co.id", "hotmail.com", "outlook.com", "icloud.com", "live.com", "ymail.com"];
// Domain sungguhan yang ejaannya dekat dengan domain di atas: tidak dikoreksi.
const OTHER_VALID_EMAIL_DOMAINS = new Set(["mail.com", "email.com", "gmx.com", "me.com", "mac.com", "aol.com", "msn.com", "zoho.com", "proton.me", "protonmail.com", "rocketmail.com", "outlook.co.id", "hotmail.co.id", "live.co.uk", "yahoo.co.uk"]);

/** "budi@gmial.com" -> "budi@gmail.com"; "" bila tidak ada saran. */
function suggestEmail(email) {
  const at = email.lastIndexOf("@");
  if (at < 1) {
    return "";
  }
  const domain = email.slice(at + 1).toLowerCase();
  if (!domain || COMMON_EMAIL_DOMAINS.includes(domain) || OTHER_VALID_EMAIL_DOMAINS.has(domain)) {
    return "";
  }

  let best = "";
  let bestDistance = Infinity;
  COMMON_EMAIL_DOMAINS.forEach((candidate) => {
    const distance = editDistance(domain, candidate);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  });

  const allowed = domain.length >= 8 ? 2 : 1;
  return best && bestDistance <= allowed ? `${email.slice(0, at)}@${best}` : "";
}

/** Jarak edit dengan tukar dua huruf bersebelahan dihitung satu langkah ("gmial" -> "gmail"). */
function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) {
    rows[0][j] = j;
  }
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

/** Kolom password dengan tombol tampilkan/sembunyikan. */
function passwordField({ id, name, label, placeholder = "", value = "", error = "" }) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-1.5 text-xs font-semibold text-gray-700";

  const labelNode = document.createElement("label");
  labelNode.htmlFor = id;
  labelNode.textContent = label;

  const box = document.createElement("div");
  box.className = "relative";

  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "password";
  input.autocomplete = "new-password";
  input.required = true;
  input.placeholder = placeholder;
  input.value = value ?? "";
  input.className = `${inputClassName(Boolean(error))} pr-12`;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = `${id}_toggle_button`;
  toggle.className = "absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-2xl text-gray-500 transition hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--pb-brand-primary)]";
  toggle.setAttribute("aria-controls", id);
  const paintToggle = () => {
    const shown = input.type === "text";
    toggle.replaceChildren(createIcon(shown ? "eyeSlash" : "eye", { className: "block h-4 w-4 leading-none" }));
    toggle.setAttribute("aria-label", shown ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`);
    toggle.setAttribute("aria-pressed", String(shown));
  };
  toggle.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    paintToggle();
    input.focus();
  });
  paintToggle();

  box.append(input, toggle);
  wrap.append(labelNode, box);
  if (error) {
    wrap.append(errorNode(error));
  }
  return wrap;
}

/** Persetujuan Syarat & Ketentuan dan Kebijakan Privasi (dibuka di tab baru supaya isian tidak hilang). */
function termsField(state) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-1";

  const row = document.createElement("div");
  row.className = "flex items-start gap-2.5 rounded-2xl border border-[var(--pb-card-border)] bg-white/70 p-3";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = "shr_register_terms_input";
  input.name = "terms";
  input.value = "1";
  input.required = true;
  input.checked = Boolean(state.draft.terms);
  input.className = "mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--pb-brand-primary)]";
  if (state.fieldErrors.terms) {
    input.setAttribute("aria-invalid", "true");
  }

  const text = document.createElement("label");
  text.htmlFor = input.id;
  text.className = "cursor-pointer text-xs leading-5 text-gray-700";
  text.append(
    document.createTextNode("Saya sudah membaca dan menyetujui "),
    legalLink("/syarat-ketentuan", "Syarat & Ketentuan"),
    document.createTextNode(" serta "),
    legalLink("/kebijakan-privasi", "Kebijakan Privasi"),
    document.createTextNode(` ${brandConfig.appName}.`),
  );

  row.append(input, text);
  wrap.append(row);
  if (state.fieldErrors.terms) {
    wrap.append(errorNode(state.fieldErrors.terms));
  }
  return wrap;
}

function legalLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "font-bold text-[var(--pb-brand-secondary)] underline underline-offset-2 hover:text-[var(--pb-brand-primary)]";
  link.textContent = label;
  return link;
}

/**
 * Kolom jebakan untuk bot pengisi formulir otomatis: tidak terlihat dan tidak
 * bisa difokus, jadi orang tidak pernah mengisinya. Server menolak
 * pendaftaran yang kolom ini terisi (RegisterRequest).
 */
function honeypotField() {
  const wrap = document.createElement("div");
  wrap.className = "pointer-events-none absolute -left-[10000px] top-0 h-px w-px overflow-hidden opacity-0";
  wrap.setAttribute("aria-hidden", "true");

  const label = document.createElement("label");
  label.htmlFor = "shr_register_website_input";
  label.textContent = "Website (kosongkan)";

  const input = document.createElement("input");
  input.type = "text";
  input.id = "shr_register_website_input";
  input.name = "website";
  input.tabIndex = -1;
  input.autocomplete = "off";
  input.value = "";

  wrap.append(label, input);
  return wrap;
}

/**
 * Kode link Mitra Carlynk yang tersimpan di browser ini (carlynk.id/?sub=),
 * tersembunyi dan kosong bila pendaftar tidak datang dari link Mitra
 * (keputusan A3). Server mengunci Mitra ke showroom saat formulir dikirim
 * dan mengabaikan kode yang tidak berlaku.
 */
function partnerCodeField() {
  const input = document.createElement("input");
  input.type = "hidden";
  input.id = "shr_register_partner_code_input";
  input.name = "partner_code";
  input.value = storedPartnerCode();
  return input;
}

/** Link Mitra yang dibuka setelah halaman ini tampil tetap ikut terkirim. */
function refreshPartnerCode(form) {
  const input = form.elements.namedItem("partner_code");
  const code = storedPartnerCode();
  if (input) {
    input.value = code;
  }
  return code;
}

function readRegisterForm(form) {
  const data = Object.fromEntries(new FormData(form));
  delete data.website;
  delete data.partner_code;
  data.terms = form.elements.namedItem("terms")?.checked ? "1" : "";
  return data;
}

// Urutan kolom di formulir, untuk memfokuskan kesalahan pertama.
const REGISTER_FIELD_IDS = [
  ["name", "shr_register_name_input"],
  ["email", "shr_register_email_input"],
  ["password", "shr_register_password_input"],
  ["password_confirmation", "shr_register_password_confirmation_input"],
  ["showroom.name", "shr_register_showroom_name_input"],
  ["showroom.slug", "shr_register_showroom_slug_input"],
  ["showroom.city_name", "shr_register_city_input"],
  ["showroom.address", "shr_register_showroom_address_input"],
  ["showroom.phone_number", "shr_register_showroom_phone_input"],
  ["terms", "shr_register_terms_input"],
];

const FORM_ERROR_MESSAGE = "Periksa kembali isian yang ditandai.";
const INPUT_ERROR_CLASSES = classDifference(inputClassName(true), inputClassName(false));
const INPUT_OK_CLASSES = classDifference(inputClassName(false), inputClassName(true));

function classDifference(a, b) {
  const other = new Set(b.split(/\s+/));
  return a.split(/\s+/).filter((name) => name && !other.has(name));
}

function clearFieldError(form, state, target) {
  const entry = REGISTER_FIELD_IDS.find(([, id]) => id === target?.id);
  if (!entry || !state.fieldErrors[entry[0]]) {
    return;
  }
  delete state.fieldErrors[entry[0]];

  // Pesan kesalahan ada di pembungkus kolomnya (label, atau div untuk
  // password, kota, dan persetujuan).
  let node = target.parentElement;
  for (let depth = 0; node && node !== form && depth < 4; depth += 1, node = node.parentElement) {
    const message = Array.from(node.children).find((child) => child.dataset?.fieldError !== undefined);
    if (message) {
      message.remove();
      break;
    }
  }
  target.removeAttribute("aria-invalid");
  if (target.type !== "checkbox" && target.classList.contains(INPUT_ERROR_CLASSES[0])) {
    target.classList.remove(...INPUT_ERROR_CLASSES);
    target.classList.add(...INPUT_OK_CLASSES);
  }

  if (!Object.keys(state.fieldErrors).length && state.error === FORM_ERROR_MESSAGE) {
    state.error = "";
    form.querySelector("#shr_register_error_message")?.remove();
  }
}

function focusFirstError(container, fieldErrors = {}) {
  const match = REGISTER_FIELD_IDS.find(([key]) => fieldErrors[key]);
  const target = match ? container?.querySelector(`#${match[1]}`) : container?.querySelector("#shr_register_error_message");
  focusField(target);
}

function focusField(target) {
  if (!target) {
    return;
  }
  target.scrollIntoView?.({ block: "center" });
  target.focus?.({ preventScroll: true });
}
