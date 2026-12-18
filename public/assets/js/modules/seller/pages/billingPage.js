import { apiErrorMessage } from "../../../core/apiClient.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { proofFileError } from "../../../utils/proofFile.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { Button } from "../../../ui/primitives/button.js";
import { Badge } from "../../../ui/primitives/badge.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { PlanFirstPaymentNote, PlanOriginalPrice } from "../../../ui/primitives/planOriginalPrice.js";
import { planPriceForShowroom } from "../../../utils/planPrice.js";
import { marketingLimitLine } from "../../../utils/marketingLimit.js";
import { ADDON_TYPES, limitAfterPlanSwitch, limitDropSentence } from "../../../utils/planAddons.js";
import { billingOptionLabel, findPlanBillingOption, planBillingOptions, planWithBillingOption } from "../../../utils/planBillingOptions.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { PaymentMethodSwitch, automaticPaymentLockedReason } from "../../../ui/composites/paymentMethodSwitch.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { BillingActivePlanCard } from "../components/billingActivePlanCard.js";
import { createBillingAddons } from "../components/billingAddons.js";
import { showPaymentSuccessDialog } from "../../../ui/composites/paymentSuccessDialog.js";
import { parseServerDateTime, subscriptionMidtransMethod, subscriptionNeedsPayment, subscriptionVaPaidAmount, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { recommendedLabel } from "../../../utils/planRecommendedLabel.js";
import { customDomainLine } from "../../../utils/planCustomDomain.js";
import { requestManualTransferEmailOnce, subscriptionManualTransferKey } from "../../../utils/manualTransferEmail.js";

/**
 * Dibaca persis sama seperti render() menghitung `showroom` -- diekstrak
 * supaya actions (submitProof, changePlan, dst) tidak perlu menunggu
 * re-render untuk tahu cabang mana yang sedang ditampilkan.
 */
function currentShowroom() {
  const working = appStore.get("working.sellerBilling.showroom.data", null);
  const snapshot = appStore.get("snapshot.seller.showroom.data", null);
  return working ?? snapshot;
}

function currentShowroomId() {
  return currentShowroom()?.id ?? null;
}

export function SellerBillingPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = {
    proofFile: null,
    note: "",
    isSubmitting: false,
    error: "",
    // "midtrans" (Virtual Account, instan -- ditampilkan lebih dulu) atau
    // "manual" (transfer + upload bukti, alur lama, tetap tersedia).
    paymentMethodTab: "midtrans",
    // Satu panel VA dipakai selama form bayar tampil (lihat paymentForm), supaya
    // jadwal pemeriksaan otomatisnya tidak mulai dari awal tiap render ulang.
    midtransPanelWidget: null,
    midtransPanelShowroomId: null,
    changingPlanName: null,
    // "<nama paket>|<jumlah bulan>": durasi yang sedang disimpan.
    changingPlanKey: null,
    // Paket yang daftar pilihan harganya sedang dibuka di "Ganti Paket"
    // (id paket -> tambahan tinggi kartunya), dan tinggi kartu yang dibekukan
    // selama ada yang terbuka. Disimpan di sini supaya tidak tertutup sendiri
    // saat halaman digambar ulang.
    openPlanOptions: new Map(),
    planCardHeight: null,
    // Bagian Add-on (components/billingAddons.js), dibuat saat halaman dipasang.
    addons: null,
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    switchPaymentMethodTab(tab) {
      state.paymentMethodTab = tab;
      rerender();
    },
    handleMidtransPaid(showroom) {
      if (showroom) {
        appStore.patchState("working.sellerBilling.showroom", {
          data: showroom,
          hydratedAt: Date.now(),
        }, "seller-billing:midtrans-updated");
        appStore.patchState("snapshot.seller.showroom", {
          ...(appStore.get("snapshot.seller.showroom", {}) ?? {}),
          data: showroom,
        }, "seller-billing:snapshot-synced");
      }
      rerender();
    },
    handlePaymentSuccess(showroom) {
      // Riwayat dimuat ulang supaya pembayaran barusan langsung tercatat di sana.
      appStore.patchState("working.sellerBilling.history", {
        data: appStore.get("working.sellerBilling.history.data", null),
        hydratedAt: 0,
      }, "seller-billing:payment-success");

      // Tagihan paket lunas: add-on boleh dibeli lagi dan masa aktifnya ikut maju.
      state.addons?.reload();

      const planName = showroom?.selected_plan_name || "";
      const method = subscriptionMidtransMethod(showroom);
      const paidWith = method.kind === "qris" ? "QRIS" : method.bank ? `VA ${method.bank}` : "";
      const activeUntil = activeUntilLabel(showroom?.subscription_next_due_at);
      void showPaymentSuccessDialog({
        message: planName
          ? `Pembayaran ${method.name} sudah kami terima. Paket ${planName} sudah aktif.`
          : `Pembayaran ${method.name} sudah kami terima. Paket Anda sudah aktif.`,
        details: [
          ["Paket", planName],
          ["Dibayar", subscriptionVaPaidAmount(showroom) > 0 ? `${formatCurrency(subscriptionVaPaidAmount(showroom))}${paidWith ? ` · ${paidWith}` : ""}` : ""],
          ["Aktif sampai", activeUntil],
        ],
      });
    },
    updateProofFile(file, error = "") {
      state.proofFile = file;
      state.error = error;
      rerender();
    },
    updateNote(note) {
      state.note = note;
    },
    async submitProof() {
      const fileError = proofFileError(state.proofFile);
      if (fileError) {
        state.error = fileError;
        rerender();
        return;
      }

      state.isSubmitting = true;
      state.error = "";
      rerender();

      try {
        const showroomId = currentShowroomId();
        const showroom = showroomId
          ? await showroomsResource.submitSubscriptionProofFor(showroomId, state.proofFile, state.note)
          : await showroomsResource.submitSubscriptionProof(state.proofFile, state.note);
        appStore.patchState("working.sellerBilling.showroom", {
          data: showroom,
          hydratedAt: Date.now(),
        }, "seller-billing:proof-submitted");
        appStore.patchState("snapshot.seller.showroom", {
          ...(appStore.get("snapshot.seller.showroom", {}) ?? {}),
          data: showroom,
        }, "seller-billing:snapshot-synced");
        state.proofFile = null;
        state.note = "";
        state.addons?.reload();
        showToast("Bukti transfer berhasil diunggah.", { type: "success" });
      } catch (error) {
        state.error = apiErrorMessage(error, "Gagal mengunggah bukti transfer.");
        showToast(state.error, { type: "error" });
      } finally {
        state.isSubmitting = false;
        rerender();
      }
    },
    async changePlan(plan, currentPlanName, option = null) {
      const isFirstPlan = !currentPlanName;
      const hasDurationChoice = planBillingOptions(plan).length > 1;
      const choiceName = hasDurationChoice && option ? `${plan.name} (${billingOptionLabel(option)})` : plan.name;
      const confirmed = isFirstPlan || await confirmDialog({
        title: `Ganti ke paket ${choiceName}?`,
        message: "Pembayaran siklus saat ini akan dianggap tidak berlaku untuk paket baru -- status langganan kembali ke \"Belum bayar\" dan Anda perlu membayar ulang sesuai harga paket baru.",
        confirmLabel: "Ya, ganti paket",
        cancelLabel: "Batal",
        tone: "danger",
        warning: planSwitchLimitWarning(plan, state.addons?.overview?.() ?? null),
        key: "seller-billing-change-plan-confirm",
      });

      if (!confirmed) {
        return;
      }

      state.changingPlanName = plan.name;
      state.changingPlanKey = planChoiceKey(plan, option);
      rerender();

      try {
        // Durasi dikirim sebagai teks periode Master Harga; harganya tetap
        // ditentukan server (ShowroomService::resolveSelectedPlan()).
        const payload = { selected_plan_name: plan.name };
        if (option?.billing_period) {
          payload.selected_plan_billing_period = option.billing_period;
        }
        const showroomId = currentShowroomId();
        const showroom = showroomId
          ? await showroomsResource.updateBranch(showroomId, payload)
          : await showroomsResource.updateMine(payload);
        appStore.patchState("working.sellerBilling.showroom", {
          data: showroom,
          hydratedAt: Date.now(),
        }, "seller-billing:plan-changed");
        appStore.patchState("snapshot.seller.showroom", {
          ...(appStore.get("snapshot.seller.showroom", {}) ?? {}),
          data: showroom,
        }, "seller-billing:snapshot-synced");
        state.addons?.reload();
        showToast(`Paket berhasil diganti ke ${choiceName}. Silakan lanjutkan pembayaran.`, { type: "success" });
      } catch (error) {
        showToast(error.message || "Gagal mengganti paket.", { type: "error" });
      } finally {
        state.changingPlanName = null;
        state.changingPlanKey = null;
        rerender();
      }
    },
    /** Add-on baru aktif: batas paket dan riwayat pembayaran ikut berubah. */
    async handleAddonPurchased() {
      appStore.patchState("working.sellerBilling.history", {
        data: appStore.get("working.sellerBilling.history.data", null),
        hydratedAt: 0,
      }, "seller-billing:addon-purchased");
      await actions.refreshShowroom();
    },
    /** Data paket dari server lagi: batas dan rincian tagihan perpanjangan. */
    async refreshShowroom() {
      try {
        const showroomId = currentShowroomId();
        const showroom = showroomId ? await showroomsResource.mineById(showroomId) : await showroomsResource.mine();
        if (showroom) {
          actions.handleMidtransPaid(showroom);
        }
      } catch {
        // Data di server sudah benar; halaman menyusul saat dibuka lagi.
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.proofFile = null;
      state.note = "";
      state.error = "";
      state.isSubmitting = false;
    },
    mount(context) {
      currentContext = context;
      state.addons?.dispose();
      state.addons = createBillingAddons({
        requestRender: () => rerender(),
        onPurchased: () => void actions.handleAddonPurchased(),
        onRenewalChanged: () => void actions.refreshShowroom(),
      });
      root = document.createElement("div");
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => rerender());
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      state.midtransPanelWidget?.dispose?.();
      state.midtransPanelWidget = null;
      state.addons?.dispose();
      state.addons = null;
      root = null;
    },
  });
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const snapshotShowroom = appStore.get("snapshot.seller.showroom.data", null);
  const workingShowroom = appStore.get("working.sellerBilling.showroom.data", null);
  const showroom = workingShowroom ?? snapshotShowroom;
  const destinationMaster = appStore.get("working.sellerBilling.destination.data", null);
  const pricingMaster = appStore.get("working.sellerBilling.pricing.data", null);

  const layout = document.createElement("section");
  layout.id = "slrbil_page_section";
  layout.className = "grid gap-6";

  layout.append(hero());

  if (!showroom) {
    root.replaceChildren(layout);
    return;
  }

  const needsAction = subscriptionNeedsPayment(showroom);

  layout.append(BillingActivePlanCard({ showroom, pricingMaster }));

  if (needsAction) {
    layout.append(paymentForm(showroom, state, actions, destinationMaster));
  } else {
    releaseMidtransPanel(state);
  }

  const addonSection = state.addons?.element(showroom, destinationMaster);
  if (addonSection) {
    layout.append(addonSection);
  }

  layout.append(plansSection(showroom, pricingMaster, state, actions));

  const history = appStore.get("working.sellerBilling.history.data", null);
  layout.append(historySection(history));

  root.replaceChildren(layout);

  if (!appStore.get("working.sellerBilling.showroom.hydratedAt", 0)) {
    activeShowroom.resolveMine().then((data) => {
      appStore.patchState("working.sellerBilling.showroom", { data, hydratedAt: Date.now() }, "seller-billing:initial-load");
    }).catch(() => {});
  }
  if (!appStore.get("working.sellerBilling.destination.hydratedAt", 0)) {
    adminMasterService.getSubscriptionDestinationMaster()
      .catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null))
      .then((master) => {
        appStore.patchState("working.sellerBilling.destination", { data: master, hydratedAt: Date.now() }, "seller-billing:destination-loaded");
      });
  }
  if (!appStore.get("working.sellerBilling.pricing.hydratedAt", 0)) {
    adminMasterService.getPricingMaster()
      .catch(() => adminMasterService.normalizePricingMaster(null))
      .then((master) => {
        appStore.patchState("working.sellerBilling.pricing", { data: master, hydratedAt: Date.now() }, "seller-billing:pricing-loaded");
      });
  }
  if (!appStore.get("working.sellerBilling.history.hydratedAt", 0)) {
    const showroomId = showroom?.id ?? null;
    (showroomId ? showroomsResource.subscriptionHistoryForOwned(showroomId) : showroomsResource.subscriptionHistory())
      .catch(() => [])
      .then((data) => {
        appStore.patchState("working.sellerBilling.history", { data, hydratedAt: Date.now() }, "seller-billing:history-loaded");
      });
  }
}

function hero() {
  const section = document.createElement("section");
  section.id = "slrbil_hero_section";
  section.className = "relative overflow-hidden rounded-[2rem] border border-[var(--pb-border)] bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(250,244,237,0.86),rgba(234,244,249,0.72))] p-5 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:p-6";

  const icon = document.createElement("div");
  icon.className = "grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--pb-brand-secondary),var(--pb-brand-accent))] text-white shadow-[0_16px_40px_rgba(30,129,176,0.24)]";
  icon.append(createIcon("creditCard", { className: "h-5 w-5" }));

  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-2";
  copy.append(
    icon,
    textNode("h1", "text-2xl font-black leading-tight tracking-normal text-gray-950 sm:text-3xl", "Langganan"),
    textNode("p", "max-w-xl text-xs leading-6 text-gray-600", "Status pembayaran paket showroom Anda dan tagihan siklus berikutnya."),
  );

  section.append(copy);
  return section;
}

function paymentForm(showroom, state, actions, destinationMaster) {
  const section = document.createElement("section");
  section.id = "slrbil_payment_section";
  section.className = "grid gap-3 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-5 shadow-sm";

  // Server menolak pembayaran sebelum paket dipilih
  // (ShowroomService::applySubscriptionMidtransPayment), jadi jangan tawarkan
  // tombol bayar yang pasti gagal.
  if (!showroom.selected_plan_name) {
    releaseMidtransPanel(state);
    section.append(
      textNode("h2", "text-sm font-black text-gray-950", "Bayar paket showroom"),
      textNode("p", "text-xs leading-6 text-gray-600", "Pilih paket dulu di bagian \"Ganti Paket\" di bawah. Setelah paket dipilih, cara pembayaran muncul di sini."),
    );
    section.id = "slrbil_payment_choose_plan_first";
    return section;
  }

  const paymentMode = adminMasterService.normalizeSubscriptionPaymentMode(destinationMaster?.data?.payment_mode);
  // Metode hanya bisa diganti sebelum mulai bayar: selama Virtual Account
  // tagihan ini masih bisa dibayar (atau sedang dikonfirmasi), tetap di VA.
  const vaState = subscriptionVaState(showroom);
  const vaStarted = paymentMode !== "manual" && (vaState === "waiting" || vaState === "confirming");
  const activePaymentTab = vaStarted ? "midtrans" : paymentMode === "manual" ? "manual" : paymentMode === "midtrans" ? "midtrans" : state.paymentMethodTab;
  if (state.paymentMethodTab !== activePaymentTab) {
    state.paymentMethodTab = activePaymentTab;
  }

  section.append(
    textNode("h2", "text-sm font-black text-gray-950", "Bayar paket showroom"),
    PaymentMethodSwitch({
      idPrefix: "slrbil",
      method: activePaymentTab,
      paymentMode,
      lockedReason: vaStarted ? automaticPaymentLockedReason(showroom, vaState) : "",
      onSwitch: (method) => actions.switchPaymentMethodTab(method),
    }),
  );

  if (activePaymentTab === "midtrans") {
    const showroomId = showroom.id ?? null;
    if (state.midtransPanelWidget && state.midtransPanelShowroomId !== showroomId) {
      releaseMidtransPanel(state);
    }
    if (state.midtransPanelWidget) {
      state.midtransPanelWidget.refresh();
    } else {
      state.midtransPanelWidget = SubscriptionMidtransPanel({
        getShowroom: () => currentShowroom(),
        getShowroomId: () => currentShowroomId(),
        onPaid: (updated) => actions.handleMidtransPaid(updated),
        onPaymentSuccess: (updated) => actions.handlePaymentSuccess(updated),
      });
      state.midtransPanelShowroomId = showroomId;
    }
    section.append(state.midtransPanelWidget.element);
    return section;
  }

  releaseMidtransPanel(state);

  const destination = destinationMaster?.data;
  if (destination?.account_number) {
    const recap = document.createElement("div");
    recap.className = "grid gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";
    recap.append(
      textNode("p", "text-gray-600", `Bank: ${destination.bank_name || "-"}`),
      textNode("p", "text-gray-600", `Nomor rekening: ${destination.account_number}`),
      textNode("p", "text-gray-600", `Atas nama: ${destination.account_holder || "-"}`),
    );
    section.append(recap);
    // Rekening tujuan tampil: arahan transfernya juga dikirim ke email
    // pemilik, sekali per tagihan.
    requestManualTransferEmailOnce(subscriptionManualTransferKey(showroom), () => {
      const showroomId = currentShowroomId();
      return showroomId
        ? showroomsResource.sendSubscriptionManualInstructionsFor(showroomId)
        : showroomsResource.sendSubscriptionManualInstructions();
    });
  }

  const fileLabel = ProofFilePicker({
    id: "slrbil_proof_file_input",
    file: state.proofFile,
    disabled: state.isSubmitting,
    onFile: (file, error) => actions.updateProofFile(file, error),
  });

  const noteLabel = document.createElement("label");
  noteLabel.className = "grid gap-1 text-xs font-semibold text-gray-700";
  noteLabel.textContent = "Catatan (opsional)";
  const noteInput = document.createElement("textarea");
  noteInput.id = "slrbil_proof_note_input";
  noteInput.rows = 2;
  noteInput.className = "min-h-10 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  noteInput.value = state.note;
  noteInput.addEventListener("input", (event) => actions.updateNote(event.target.value));
  noteLabel.append(noteInput);

  section.append(fileLabel, noteLabel);

  if (state.error) {
    const message = document.createElement("p");
    message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    message.textContent = state.error;
    section.append(message);
  }

  const submit = Button({
    label: state.isSubmitting ? "Mengunggah..." : "Kirim bukti transfer",
    variant: "primary",
    disabled: state.isSubmitting || !state.proofFile,
    onClick: () => actions.submitProof(),
  });
  submit.id = "slrbil_submit_button";
  section.append(submit);

  return section;
}

/**
 * Sebelumnya kartu pilih paket cuma tampil sekali di alur registrasi
 * (showroomRegisterPage.js) -- showroom yang sudah aktif tidak punya cara
 * upgrade/downgrade sendiri, harus minta Admin ubah manual di database.
 * Memakai endpoint yang sama (PATCH /showrooms/me dengan selected_plan_name)
 * -- harga & periode tetap diambil ulang di server dari Master Harga
 * (ShowroomService::resolveSelectedPlan()), bukan dipercaya dari sini.
 */
function plansSection(showroom, pricingMaster, state, actions) {
  const section = document.createElement("section");
  section.id = "slrbil_plans_section";
  section.className = "grid gap-4 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-4 shadow-sm sm:p-5";

  const head = document.createElement("header");
  head.className = "grid gap-3";
  head.append(textNode("h2", "text-base font-black text-gray-950", "Ganti Paket"));
  const note = document.createElement("p");
  note.id = "slrbil_plans_note";
  note.className = "flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900";
  note.append(
    createIcon("info", { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none" }),
    textNode("span", "min-w-0", "Mengganti paket atau durasinya mengembalikan status pembayaran siklus ini ke \"Belum bayar\". Anda perlu membayar ulang sesuai harga paket baru."),
  );
  head.append(note);
  section.append(head);

  const plans = (pricingMaster?.data?.plans ?? [])
    .filter((plan) => (plan?.status ?? "active") === "active")
    .sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0));

  // Paket yang sudah tidak dijual tidak masuk daftar di bawah, jadi
  // sebutkan paket yang sedang dipakai supaya tidak membingungkan.
  const currentName = showroom.selected_plan_name || "";
  if (currentName && !plans.some((plan) => plan.name === currentName)) {
    section.append(textNode("p", "rounded-2xl bg-gray-50 px-3 py-2.5 text-xs font-bold text-gray-800", `Paket Anda saat ini: ${currentName}. Paket ini tidak ada di daftar karena sudah tidak ditawarkan untuk pilihan baru.`));
  }

  if (!plans.length) {
    section.append(textNode("p", "text-xs text-gray-500", "Belum ada paket aktif yang bisa dipilih."));
    return section;
  }

  const grid = document.createElement("div");
  grid.id = "slrbil_plan_cards_section";
  // pt-2: pita "Rekomendasi" menonjol sedikit di atas kartu. auto-rows-fr
  // membuat semua kartu sama tinggi; selama ada daftar harga yang terbuka,
  // tingginya dibekukan lewat min-height (lihat togglePlanOptions).
  const frozen = Boolean(state.planCardHeight) && plans.some((plan) => state.openPlanOptions.has(plan.id));
  grid.className = `grid gap-4 pt-2 sm:grid-cols-2 xl:grid-cols-3 ${frozen ? "items-start" : "auto-rows-fr"}`;
  const cards = plans.map((plan) => planChangeCard(plan, showroom, state, actions));
  if (frozen) {
    cards.forEach((card, index) => {
      card.style.minHeight = `${state.planCardHeight + (state.openPlanOptions.get(plans[index].id) ?? 0)}px`;
    });
  }
  grid.append(...cards);
  section.append(grid);

  return section;
}

/**
 * Satu kartu per paket, sama susunannya dengan kartu di Daftar Showroom:
 * nama, harga, batas, isi paket, lalu pilihan di dasar kartu. Paket dengan
 * beberapa durasi (Bulanan, 6 bulan, ...) menyimpan tiap durasi sebagai
 * baris dengan tombolnya sendiri di balik tombol "Tampilkan pilihan harga",
 * jadi kartunya tetap seukuran kartu lain; "Paket Anda saat ini" berarti
 * nama paket dan durasinya sama dengan yang dipakai showroom.
 */
function planChangeCard(plan, showroom, state, actions) {
  const isCurrentPlan = (showroom.selected_plan_name || "") === plan.name;
  const options = planBillingOptions(plan);
  const currentPeriod = String(showroom.selected_plan_billing_period || "").trim();
  // Showroom lama tanpa periode tersimpan memakai durasi utama paket.
  const currentOption = isCurrentPlan
    ? (findPlanBillingOption(plan, currentPeriod) ?? (currentPeriod ? null : options[0] ?? null))
    : null;
  // Promo "Pembayaran pertama" tidak berlaku untuk showroom yang sudah
  // pernah membayar: kartunya menampilkan harga yang akan ditagihkan.
  const hasPaidBefore = hasPaidSubscriptionBefore(showroom);

  const card = document.createElement("article");
  card.id = `slrbil_plan_card_${plan.id}`;
  card.className = [
    "relative flex min-w-0 flex-col gap-4 rounded-[1.5rem] border p-4 sm:p-5",
    plan.is_recommended
      ? "border-2 border-[#dbbb81] bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)] shadow-[0_16px_34px_rgba(0,63,70,0.16)]"
      : "border-[var(--pb-card-border)] bg-white",
    isCurrentPlan ? "ring-2 ring-[var(--pb-brand-primary)]" : "",
  ].filter(Boolean).join(" ");

  if (plan.is_recommended) {
    const ribbon = document.createElement("span");
    ribbon.className = "absolute -top-2.5 left-4 rounded-full bg-[#c1a372] px-3 py-1 text-[11px] font-extrabold text-[#092d32] shadow-sm";
    // Teks label diatur Admin di Master Harga; bawaan Langganan "Rekomendasi".
    ribbon.textContent = recommendedLabel(plan, "Rekomendasi");
    card.append(ribbon);
  }

  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  nameRow.append(textNode("h3", "text-base font-black text-gray-950", plan.name));
  if (isCurrentPlan) {
    nameRow.append(textNode("span", "rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--pb-brand-secondary)]", "Paket Anda sekarang"));
  }

  const price = document.createElement("div");
  price.className = "grid gap-1";
  // Harga besar: durasi yang sedang dipakai, atau durasi utama paket. Paket
  // multi-durasi menaruh catatan promo di baris durasinya, tidak dua kali.
  price.append(...planChoicePrice(plan, currentOption ?? options[0] ?? null, hasPaidBefore, { besar: true, catatan: options.length <= 1 }));
  card.append(nameRow, price);

  const limits = document.createElement("ul");
  limits.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  limits.append(featureLine("car", plan.listing_limit ? `Maks ${plan.listing_limit} listing mobil` : "Listing mobil tanpa batas", "text-[var(--pb-brand-secondary)]"));
  const marketingLine = marketingLimitLine(plan.marketing_limit);
  if (marketingLine) {
    limits.append(featureLine("users", marketingLine, "text-[var(--pb-brand-secondary)]"));
  }
  limits.append(featureLine("globe", customDomainLine(plan), "text-[var(--pb-brand-secondary)]"));
  card.append(limits);

  const features = (plan.features ?? []).filter(Boolean);
  if (features.length) {
    const list = document.createElement("ul");
    list.className = "grid gap-1.5 border-t border-[var(--pb-border)] pt-3 text-xs leading-5 text-gray-600";
    features.forEach((feature) => list.append(featureLine("circleCheck", feature, "text-[var(--pb-success)]")));
    card.append(list);
  }

  // Pilihan selalu di dasar kartu, jadi tombol kartu sebaris sejajar.
  const choose = document.createElement("div");
  choose.className = "mt-auto grid gap-2";

  if (options.length <= 1) {
    choose.append(planChoiceAction(plan, options[0] ?? null, showroom, state, actions, isCurrentPlan));
    card.append(choose);
    return card;
  }

  if (isCurrentPlan && !currentOption && currentPeriod) {
    choose.append(textNode("p", "rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900", `Durasi Anda saat ini (${currentPeriod}) sudah tidak ditawarkan. Pilih durasi lain untuk siklus berikutnya.`));
  }

  const isOpen = state.openPlanOptions.has(plan.id);
  const list = document.createElement("div");
  list.id = `slrbil_plan_options_${plan.id}`;
  // Kelas "hidden" ikut dipasang: atribut hidden saja kalah oleh kelas grid.
  list.className = `grid gap-1.5 rounded-2xl bg-gray-50 p-2${isOpen ? "" : " hidden"}`;
  list.hidden = !isOpen;
  list.append(textNode("p", "px-1 pt-1 text-[10px] font-black uppercase tracking-wide text-gray-500", "Pilih durasi"));
  options.forEach((option) => {
    const isCurrent = Boolean(currentOption) && currentOption.months === option.months;
    const row = document.createElement("div");
    row.className = [
      "flex min-w-0 items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2",
      isCurrent ? "border-[var(--pb-brand-primary)]" : "border-[var(--pb-card-border)]",
    ].join(" ");
    const copy = document.createElement("div");
    copy.className = "grid min-w-0 gap-0.5";
    copy.append(
      textNode("p", "text-[11px] font-bold text-gray-500", billingOptionLabel(option)),
      ...planChoicePrice(plan, option, hasPaidBefore, { besar: false }),
    );
    row.append(copy, planChoiceAction(plan, option, showroom, state, actions, isCurrent, { ringkas: true }));
    list.append(row);
  });

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = `slrbil_plan_options_toggle_${plan.id}`;
  toggle.dataset.planOptionsToggle = "";
  toggle.className = "inline-flex w-full items-center justify-center gap-2 rounded-[var(--pb-radius-xl)] border border-[color-mix(in_srgb,var(--pb-brand-primary)_45%,white)] bg-white px-4 py-2 text-xs font-bold text-[var(--pb-brand-secondary)] transition hover:bg-[color-mix(in_srgb,var(--pb-brand-primary)_6%,white)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)]";
  toggle.setAttribute("aria-controls", list.id);
  setPlanOptionsToggle(toggle, isOpen, options.length);
  toggle.addEventListener("click", () => togglePlanOptions(plan, card, toggle, list, options.length, state));

  choose.append(toggle, list);
  card.append(choose);
  return card;
}

function setPlanOptionsToggle(toggle, isOpen, count) {
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.replaceChildren(
    document.createTextNode(isOpen ? "Sembunyikan pilihan harga" : `Tampilkan ${count} pilihan harga`),
    createIcon("chevron-down", { className: `block h-3 w-3 leading-none transition ${isOpen ? "rotate-180" : ""}` }),
  );
}

/**
 * Buka/tutup daftar pilihan harga satu kartu tanpa menggambar ulang halaman.
 *
 * Saat daftar pertama dibuka, tinggi kartu yang sama rata dibekukan sebagai
 * min-height, auto-rows-fr dilepas, dan kartu tidak lagi ditarik setinggi
 * barisnya (items-start): kartu lain tetap ukurannya. Kartu yang dibuka
 * memanjang persis setinggi daftarnya, jadi tombol buka/tutup tetap di
 * tempatnya dan daftar muncul di bawahnya.
 */
function togglePlanOptions(plan, card, toggle, list, count, state) {
  const grid = card.parentElement;
  const cards = grid ? [...grid.children] : [card];
  const isOpen = !state.openPlanOptions.has(plan.id);
  const anyOtherOpen = () => Boolean(grid?.querySelector('[data-plan-options-toggle][aria-expanded="true"]'));

  if (isOpen) {
    if (!anyOtherOpen() || !state.planCardHeight) {
      const height = Math.ceil(Math.max(...cards.map((item) => item.getBoundingClientRect().height)));
      state.planCardHeight = height;
      cards.forEach((item) => { item.style.minHeight = `${height}px`; });
      grid?.classList.replace("auto-rows-fr", "items-start");
    }
    const holder = list.parentElement;
    const before = holder.getBoundingClientRect().height;
    list.hidden = false;
    list.classList.remove("hidden");
    const extra = Math.ceil(holder.getBoundingClientRect().height - before);
    state.openPlanOptions.set(plan.id, extra);
    card.style.minHeight = `${state.planCardHeight + extra}px`;
  } else {
    state.openPlanOptions.delete(plan.id);
    list.hidden = true;
    list.classList.add("hidden");
    card.style.minHeight = `${state.planCardHeight}px`;
  }
  setPlanOptionsToggle(toggle, isOpen, count);

  if (!isOpen && !anyOtherOpen()) {
    state.planCardHeight = null;
    cards.forEach((item) => { item.style.minHeight = ""; });
    grid?.classList.replace("items-start", "auto-rows-fr");
  }
}

function featureLine(icon, text, iconClassName) {
  const item = document.createElement("li");
  item.className = "flex min-w-0 items-start gap-1.5";
  item.append(
    createIcon(icon, { className: `mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none ${iconClassName}` }),
    textNode("span", "min-w-0 break-words", text),
  );
  return item;
}

function planChoiceKey(plan, option) {
  return `${plan?.name ?? ""}|${option?.months ?? ""}`;
}

function planChoicePrice(plan, option, hasPaidBefore, { besar = false, catatan = true } = {}) {
  const optionPlan = option ? planWithBillingOption(plan, option) : plan;
  const pricing = planPriceForShowroom(optionPlan, { hasPaidBefore });
  const nodes = [];
  const originalPrice = pricing.promoApplies ? PlanOriginalPrice(optionPlan) : null;
  if (originalPrice) {
    nodes.push(originalPrice);
  }
  const line = document.createElement("p");
  line.className = "flex min-w-0 flex-wrap items-baseline gap-x-1";
  line.append(textNode("span", besar ? "text-2xl font-black text-[var(--pb-brand-secondary)]" : "text-sm font-black text-gray-900", formatCurrency(pricing.payNow)));
  if (optionPlan.billing_period) {
    line.append(textNode("span", besar ? "text-xs font-bold text-gray-500" : "text-[11px] font-semibold text-gray-500", optionPlan.billing_period));
  }
  nodes.push(line);
  const firstPayment = catatan ? PlanFirstPaymentNote(optionPlan, { hasPaidBefore }) : null;
  if (firstPayment) {
    nodes.push(firstPayment);
  }
  return nodes;
}

function planChoiceAction(plan, option, showroom, state, actions, isCurrent, { ringkas = false } = {}) {
  const suffix = option && !option.is_main ? `_${option.months}` : "";
  if (isCurrent) {
    const current = document.createElement("span");
    current.id = `slrbil_plan_current_badge_${plan.id}${suffix}`;
    current.className = ringkas
      ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700"
      : "flex min-h-10 items-center justify-center gap-2 rounded-[var(--pb-radius-xl)] bg-emerald-50 px-4 text-xs font-bold text-emerald-700";
    current.append(createIcon("circleCheck", { className: "block h-3.5 w-3.5 leading-none" }), document.createTextNode(ringkas ? "Dipakai" : "Paket Anda saat ini"));
    return current;
  }

  const isBusy = state.changingPlanKey === planChoiceKey(plan, option);
  const button = Button({
    label: isBusy ? "Mengganti..." : ringkas ? "Pilih" : "Pilih paket ini",
    variant: "secondary",
    disabled: isBusy || Boolean(state.changingPlanName),
    onClick: () => actions.changePlan(plan, showroom.selected_plan_name, option),
  });
  button.id = `slrbil_plan_select_button_${plan.id}${suffix}`;
  if (ringkas) {
    button.classList.add("shrink-0", "!min-h-8", "!px-4", "!text-[11px]");
  } else {
    button.classList.add("w-full");
  }
  if (option && planBillingOptions(plan).length > 1) {
    button.setAttribute("aria-label", `Pilih paket ${plan.name} ${billingOptionLabel(option)}`);
  }
  return button;
}

/**
 * Showroom ini sudah pernah membayar paket, jadi promo "Pembayaran pertama"
 * tidak berlaku lagi -- server memeriksa riwayat yang sama
 * (ShowroomService::planPricesFor()). Setiap konfirmasi menulis riwayat lunas,
 * jadi subscription_confirmed_at yang terisi juga berarti sudah pernah bayar.
 */
function hasPaidSubscriptionBefore(showroom) {
  const history = appStore.get("working.sellerBilling.history.data", null);
  return Boolean(showroom?.subscription_confirmed_at)
    || (Array.isArray(history) && history.some((row) => row?.record_type !== "addon" && row?.status === "paid"));
}

/**
 * Peringatan di konfirmasi ganti paket: batas paket baru (+ add-on yang
 * ikut) lebih kecil dari yang terpakai, jadi kelebihannya dinonaktifkan
 * saat tagihan paket baru lunas (ShowroomLimitEnforcer).
 */
function planSwitchLimitWarning(plan, overview) {
  const sentences = ADDON_TYPES.map((type) => {
    const addonType = (overview?.types ?? []).find((item) => item.type === type);
    return addonType ? limitDropSentence(type, limitAfterPlanSwitch(plan, type, addonType), addonType.in_use) : null;
  }).filter(Boolean);
  return sentences.length ? `Setelah tagihan paket baru dibayar, ${sentences.join("; ")}.` : "";
}

const HISTORY_STATUS_LABEL = {
  paid: "Lunas",
  rejected: "Ditolak",
};

const HISTORY_STATUS_VARIANT = {
  paid: "success",
  rejected: "danger",
};

/**
 * Siklus-siklus SEBELUMNYA -- terpisah dari status siklus BERJALAN di atas
 * (card "slrbil_status_card"). Ditulis oleh Admin tiap kali konfirmasi/tolak
 * (lihat ShowroomService::recordSubscriptionPaymentHistory()), jadi daftar
 * ini tidak berubah walau siklus berjalan sudah ditimpa perpanjangan baru.
 */
function historySection(history) {
  const section = document.createElement("section");
  section.id = "slrbil_history_section";
  section.className = "grid gap-3 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-5 shadow-sm";

  section.append(textNode("h2", "text-sm font-black text-gray-950", "Riwayat Pembayaran"));

  if (history === null) {
    section.append(textNode("p", "text-xs text-gray-500", "Memuat riwayat..."));
    return section;
  }

  if (!history.length) {
    section.append(textNode("p", "text-xs text-gray-500", "Belum ada siklus pembayaran yang selesai ditinjau Admin."));
    return section;
  }

  const list = document.createElement("div");
  list.id = "slrbil_history_list";
  list.className = "grid gap-2";
  list.append(...history.map(historyRow));
  section.append(list);

  return section;
}

function historyRow(entry) {
  if (entry?.record_type === "addon") {
    return addonHistoryRow(entry);
  }
  const row = document.createElement("div");
  row.className = "grid gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";

  const top = document.createElement("div");
  top.className = "flex flex-wrap items-center gap-2";
  top.append(
    textNode("p", "font-black text-gray-900", entry.plan_name || "-"),
    Badge({ label: HISTORY_STATUS_LABEL[entry.status] || entry.status, variant: HISTORY_STATUS_VARIANT[entry.status] || "default" }),
  );
  row.append(top);

  row.append(textNode("p", "text-gray-600", `${formatCurrency(entry.plan_price || 0)}${entry.plan_billing_period ? ` ${entry.plan_billing_period}` : ""} · ${entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual"}`));
  // Add-on yang ikut ditagih bersama paket di siklus ini.
  const addonLines = Array.isArray(entry.addons) ? entry.addons : [];
  if (addonLines.length) {
    addonLines.forEach((line) => {
      row.append(textNode("p", "text-gray-600", `+ ${line.type_label} ${line.label}: ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
    });
    row.append(textNode("p", "font-bold text-gray-900", `Total tagihan: ${formatCurrency(entry.total_amount || 0)}`));
  }
  row.append(textNode("p", "text-gray-600", `Diputuskan: ${formatDate(entry.decided_at)}${entry.decided_by_name ? ` oleh ${entry.decided_by_name}` : ""}`));

  if (entry.status === "rejected" && entry.rejected_reason) {
    row.append(textNode("p", "text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]", `Alasan ditolak: ${entry.rejected_reason}`));
  }

  if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.va_number) {
    row.append(textNode("p", "text-gray-500", `VA ${String(entry.midtrans_payment_data.bank || "").toUpperCase()} ${entry.midtrans_payment_data.va_number}`));
  }

  if (entry.proof_path) {
    const link = document.createElement("a");
    link.href = entry.proof_path;
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "w-fit text-xs font-semibold text-[var(--pb-brand-secondary)] underline underline-offset-2";
    link.textContent = "Lihat bukti transfer";
    row.append(link);
  }

  return row;
}

/** Pembelian add-on di luar tagihan paket (lihat ShowroomAddonService::decidedPayments). */
function addonHistoryRow(entry) {
  const row = document.createElement("div");
  row.className = "grid gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";

  const top = document.createElement("div");
  top.className = "flex flex-wrap items-center gap-2";
  top.append(
    textNode("p", "font-black text-gray-900", `${entry.type_label} ${entry.label}`),
    Badge({ label: HISTORY_STATUS_LABEL[entry.status] || entry.status, variant: HISTORY_STATUS_VARIANT[entry.status] || "default" }),
  );
  row.append(top);

  const what = entry.kind === "upgrade" && entry.previous_label ? `Naik dari ${entry.previous_label}` : "Beli add-on";
  const method = entry.payment_method === "free"
    ? "Gratis"
    : entry.payment_method === "midtrans"
    ? subscriptionMidtransMethod(entry.midtrans_payment_data).name
    : "Transfer manual";
  row.append(textNode("p", "text-gray-600", `${what} · ${formatCurrency(entry.amount || 0)} untuk ${entry.months} bulan · ${method}`));
  if (entry.decided_at) {
    row.append(textNode("p", "text-gray-600", `Diputuskan: ${formatDate(String(entry.decided_at).replace(" ", "T"))}`));
  }
  if (entry.status === "rejected" && entry.rejected_reason) {
    row.append(textNode("p", "text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]", `Alasan ditolak: ${entry.rejected_reason}`));
  }
  if (entry.proof_url) {
    const link = document.createElement("a");
    link.href = entry.proof_url;
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "w-fit text-xs font-semibold text-[var(--pb-brand-secondary)] underline underline-offset-2";
    link.textContent = "Lihat bukti transfer";
    row.append(link);
  }
  return row;
}

function releaseMidtransPanel(state) {
  state.midtransPanelWidget?.dispose?.();
  state.midtransPanelWidget = null;
  state.midtransPanelShowroomId = null;
}

function activeUntilLabel(value) {
  const date = parseServerDateTime(value);
  if (!date) {
    return "";
  }
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date);
  return `${day} pukul ${time}`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
