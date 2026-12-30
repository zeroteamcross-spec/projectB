import { apiErrorMessage } from "../../../core/apiClient.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { proofFileError } from "../../../utils/proofFile.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { PlanFirstPaymentNote, PlanOriginalPrice } from "../../../ui/primitives/planOriginalPrice.js";
import { optionBadgeForShowroom, planPriceForShowroom } from "../../../utils/planPrice.js";
import { marketingLimitLine } from "../../../utils/marketingLimit.js";
import { ADDON_TYPES, limitAfterPlanSwitch, limitDropSentence } from "../../../utils/planAddons.js";
import {
  billingOptionLabel,
  featuredBillingOption,
  featuredRenewalOption,
  findPlanBillingOption,
  findPlanRenewalOption,
  planBillingOptions,
  planRenewalOptions,
  planWithBillingOption,
  renewalAsBillingOption,
} from "../../../utils/planBillingOptions.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { activeSubscriptionPlans } from "../../public/services/subscriptionPricing.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { PaymentMethodSwitch, automaticPaymentLockedReason } from "../../../ui/composites/paymentMethodSwitch.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { BillingActivePlanCard } from "../components/billingActivePlanCard.js";
import { createBillingAddons } from "../components/billingAddons.js";
import { showPaymentSuccessDialog } from "../../../ui/composites/paymentSuccessDialog.js";
import { parseServerDateTime, subscriptionBillTotal, subscriptionMidtransMethod, subscriptionNeedsPayment, subscriptionVaPaidAmount, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { recommendedLabel } from "../../../utils/planRecommendedLabel.js";
import { customDomainLine } from "../../../utils/planCustomDomain.js";
import { sliderPlanLine } from "../../../utils/showroomSliderLimit.js";
import { requestManualTransferEmailOnce, subscriptionManualTransferKey } from "../../../utils/manualTransferEmail.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureBillingPageStyle } from "../components/billingPageStyle.js";
import { BillingTransferDestination } from "../components/billingTransferDestination.js";
import { loadOnce } from "../../../utils/loadOnce.js";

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
    // Data halaman yang sedang dimuat (kunci -> penanda), lihat loadOnce().
    loading: new Map(),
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
      // Yang masih dimuat (dimulai sebelum pembayaran) tidak dipakai lagi.
      state.loading.delete("history");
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
      const hasDurationChoice = durationChoices(plan, Boolean(option?.is_renewal)).length > 1;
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
      state.loading.delete("history");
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
        const options = { fresh: true };
        const showroom = showroomId ? await showroomsResource.mineById(showroomId, options) : await showroomsResource.mine(options);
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

  ensureShowroomPageStyle();
  ensureBillingPageStyle();

  // Kerangka sama dengan Showroom Saya dan Transaksi (.slrs-*).
  const layout = document.createElement("section");
  layout.id = "slrbil_page_section";
  layout.className = "slrs slrbil";

  layout.append(pageHeader(() => context.router?.navigate("/seller")));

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

  // Tiap data dimuat sekali. Sebelumnya setiap gambar ulang selagi data belum
  // datang memintanya lagi, sehingga satu kali buka Langganan mengirim data
  // showroom 11 kali dan riwayat 8 kali (A2 audit kecepatan 2026-12-18).
  if (!appStore.get("working.sellerBilling.showroom.hydratedAt", 0)) {
    loadOnce(state, "showroom", () => activeShowroom.resolveMine(), (data) => {
      appStore.patchState("working.sellerBilling.showroom", { data, hydratedAt: Date.now() }, "seller-billing:initial-load");
    });
  }
  if (!appStore.get("working.sellerBilling.destination.hydratedAt", 0)) {
    loadOnce(state, "destination", () => adminMasterService.getSubscriptionDestinationMaster()
      .catch(() => adminMasterService.normalizeSubscriptionDestinationMaster(null)), (master) => {
      appStore.patchState("working.sellerBilling.destination", { data: master, hydratedAt: Date.now() }, "seller-billing:destination-loaded");
    });
  }
  if (!appStore.get("working.sellerBilling.pricing.hydratedAt", 0)) {
    loadOnce(state, "pricing", () => adminMasterService.getPricingMaster()
      .catch(() => adminMasterService.normalizePricingMaster(null)), (master) => {
      appStore.patchState("working.sellerBilling.pricing", { data: master, hydratedAt: Date.now() }, "seller-billing:pricing-loaded");
    });
  }
  if (!appStore.get("working.sellerBilling.history.hydratedAt", 0)) {
    const showroomId = showroom?.id ?? null;
    loadOnce(state, "history", () => (showroomId ? showroomsResource.subscriptionHistoryForOwned(showroomId) : showroomsResource.subscriptionHistory())
      .catch(() => []), (data) => {
      appStore.patchState("working.sellerBilling.history", { data, hydratedAt: Date.now() }, "seller-billing:history-loaded");
    });
  }
}

/** Judul halaman. "Home" membawa kembali ke dasbor seller. */
function pageHeader(onHome) {
  const header = document.createElement("header");
  header.id = "slrbil_page_header";
  header.className = "slrs-head";

  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrbil_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => onHome?.());
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.billing", "Langganan"));

  header.append(crumb, menuTitleNode(appStore, "h1", "slrs-title", "seller.billing", "Langganan"));
  return header;
}

function paymentForm(showroom, state, actions, destinationMaster) {
  const { card: section, body } = ShowroomSectionCard({ id: "slrbil_payment_section", icon: "wallet", title: "Bayar paket showroom" });

  // Server menolak pembayaran sebelum paket dipilih
  // (ShowroomService::applySubscriptionMidtransPayment), jadi jangan tawarkan
  // tombol bayar yang pasti gagal.
  if (!showroom.selected_plan_name) {
    releaseMidtransPanel(state);
    body.append(
      textNode("p", "slrbil-empty", "Pilih paket dulu di bagian \"Ganti Paket\" di bawah. Setelah paket dipilih, cara pembayaran muncul di sini."),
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

  body.append(
    PaymentMethodSwitch({
      idPrefix: "slrbil",
      method: activePaymentTab,
      paymentMode,
      lockedReason: vaStarted ? automaticPaymentLockedReason(showroom, vaState) : "",
      descriptions: { midtrans: "" },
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
    body.append(state.midtransPanelWidget.element);
    return section;
  }

  releaseMidtransPanel(state);

  const destination = destinationMaster?.data;
  if (destination?.account_number) {
    // Jumlahnya sama dengan "Bayar Rp ..." di kartu paket di atas.
    body.append(BillingTransferDestination({
      id: "slrbil_transfer_destination",
      destination,
      amount: subscriptionBillTotal(showroom),
    }));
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
  // Huruf 16px di HP: iPhone tidak memperbesar halaman saat kolom diketuk.
  noteInput.className = "min-h-10 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-base text-[var(--pb-text)] outline-none transition sm:text-xs focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  noteInput.value = state.note;
  noteInput.addEventListener("input", (event) => actions.updateNote(event.target.value));
  noteLabel.append(noteInput);

  body.append(fileLabel, noteLabel);

  if (state.error) {
    const message = document.createElement("p");
    message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    message.textContent = state.error;
    body.append(message);
  }

  const submit = Button({
    label: state.isSubmitting ? "Mengunggah..." : "Kirim bukti transfer",
    variant: "primary",
    disabled: state.isSubmitting || !state.proofFile,
    onClick: () => actions.submitProof(),
  });
  submit.id = "slrbil_submit_button";
  body.append(submit);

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
  // Urutan sama dengan landing dan Daftar Showroom: urutan tampil, lalu harga.
  const plans = activeSubscriptionPlans(pricingMaster?.data?.plans);

  const { card: section, body } = ShowroomSectionCard({
    id: "slrbil_plans_section",
    icon: "swap",
    title: "Ganti Paket",
    aside: plans.length ? textNode("span", "slrs-count", `${plans.length} paket`) : null,
  });

  // Satu catatan saja (dulu dua kotak bertumpuk): peringatan ganti paket,
  // lalu -- kalau paket yang dipakai sudah tidak dijual sehingga tidak ada
  // di daftar -- satu kalimat tentang paket itu di kotak yang sama.
  const note = document.createElement("div");
  note.id = "slrbil_plans_note";
  note.className = "slrbil-warn";
  const noteCopy = document.createElement("div");
  noteCopy.className = "slrbil-warn-copy";
  noteCopy.append(textNode("p", "", "Mengganti paket atau durasinya mengembalikan status pembayaran siklus ini ke \"Belum bayar\". Anda perlu membayar ulang sesuai harga paket baru."));
  const currentName = showroom.selected_plan_name || "";
  if (currentName && !plans.some((plan) => plan.name === currentName)) {
    const current = textNode("p", "slrbil-warn-sub", `Paket Anda saat ini, ${currentName}, sudah tidak ditawarkan untuk pilihan baru, jadi tidak ada di daftar.`);
    current.id = "slrbil_current_plan_note";
    noteCopy.append(current);
  }
  note.append(createIcon("info"), noteCopy);
  body.append(note);

  if (!plans.length) {
    body.append(textNode("p", "slrbil-empty", "Belum ada paket aktif yang bisa dipilih."));
    return section;
  }

  const grid = document.createElement("div");
  grid.id = "slrbil_plan_cards_section";
  // .slrbil-plans memberi ruang untuk pita "Rekomendasi" yang menonjol di
  // atas kartu. auto-rows-fr
  // membuat semua kartu sama tinggi; selama ada daftar harga yang terbuka,
  // tingginya dibekukan lewat min-height (lihat togglePlanOptions).
  const frozen = Boolean(state.planCardHeight) && plans.some((plan) => state.openPlanOptions.has(plan.id));
  grid.className = `slrbil-plans grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${frozen ? "items-start" : "auto-rows-fr"}`;
  const cards = plans.map((plan) => planChangeCard(plan, showroom, state, actions));
  if (frozen) {
    cards.forEach((card, index) => {
      card.style.minHeight = `${state.planCardHeight + (state.openPlanOptions.get(plans[index].id) ?? 0)}px`;
    });
  }
  grid.append(...cards);
  body.append(grid);
  if (plans.length > 1) {
    body.append(planCarouselDots(grid, plans));
  }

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
  // Promo "Pembayaran pertama" tidak berlaku untuk showroom yang sudah
  // pernah membayar: kartunya menampilkan harga yang akan ditagihkan, dan
  // durasinya dipilih dari opsi harga perpanjangan.
  const hasPaidBefore = hasPaidSubscriptionBefore(showroom);
  const options = durationChoices(plan, hasPaidBefore);
  const currentPeriod = String(showroom.selected_plan_billing_period || "").trim();
  // Showroom lama tanpa periode tersimpan memakai durasi utama paket.
  const currentOption = isCurrentPlan
    ? (durationChoiceFor(plan, currentPeriod, hasPaidBefore) ?? (currentPeriod ? null : options[0] ?? null))
    : null;

  const card = document.createElement("article");
  card.id = `slrbil_plan_card_${plan.id}`;
  card.className = ["slrbil-pc", plan.is_recommended ? "is-rec" : "", isCurrentPlan ? "is-current" : ""].filter(Boolean).join(" ");

  if (plan.is_recommended) {
    const ribbon = document.createElement("span");
    ribbon.className = "slrbil-pc-ribbon";
    // Teks label diatur Admin di Master Harga; bawaan Langganan "Rekomendasi".
    ribbon.textContent = recommendedLabel(plan, "Rekomendasi");
    card.append(ribbon);
  }

  const nameRow = document.createElement("div");
  nameRow.className = "slrbil-pc-head";
  nameRow.append(textNode("h3", "slrbil-pc-name", plan.name));
  // Badge paket Master Harga, di samping nama.
  if (plan.badge) {
    nameRow.append(textNode("span", "slrbil-pc-badge", plan.badge));
  }
  if (isCurrentPlan) {
    const tag = document.createElement("span");
    tag.className = "slrbil-current-tag";
    tag.append(createIcon("circleCheck"), document.createTextNode("Paket Anda sekarang"));
    nameRow.append(tag);
  }
  card.append(nameRow);
  if (plan.description) {
    card.append(textNode("p", "slrbil-pc-desc", plan.description));
  }

  const price = document.createElement("div");
  price.className = "slrbil-pc-price";
  // Harga besar: durasi yang sedang dipakai, atau durasi unggulan paket
  // (bawaan: durasi utama). Paket multi-durasi menaruh catatan promo di
  // baris durasinya, tidak dua kali.
  const featured = hasPaidBefore ? renewalAsBillingOption(featuredRenewalOption(plan)) : featuredBillingOption(plan);
  price.append(...planChoicePrice(plan, currentOption ?? featured, hasPaidBefore, { besar: true, catatan: options.length <= 1 }));
  card.append(price);

  const limits = document.createElement("ul");
  limits.className = "slrbil-pc-list is-limits";
  limits.append(featureLine("car", plan.listing_limit ? `Maks ${plan.listing_limit} listing mobil` : "Listing mobil tanpa batas"));
  const marketingLine = marketingLimitLine(plan.marketing_limit);
  if (marketingLine) {
    limits.append(featureLine("users", marketingLine));
  }
  limits.append(featureLine("globe", customDomainLine(plan)));
  limits.append(featureLine("image", sliderPlanLine()));
  card.append(limits);

  const features = (plan.features ?? []).filter(Boolean);
  if (features.length) {
    const list = document.createElement("ul");
    list.className = "slrbil-pc-list is-features";
    features.forEach((feature) => list.append(featureLine("circleCheck", feature, "is-ok")));
    card.append(list);
  }

  // Pilihan selalu di dasar kartu, jadi tombol kartu sebaris sejajar.
  const choose = document.createElement("div");
  choose.className = "slrbil-pc-choose";

  if (options.length <= 1) {
    const only = options[0] ?? null;
    // Durasi yang sedang dipakai sudah tidak ditawarkan: pilihan lainnya tetap bisa dipilih.
    const onOther = isCurrentPlan && Boolean(only) && Boolean(currentPeriod) && currentOption?.months !== only.months;
    if (onOther) {
      choose.append(textNode("p", "slrbil-option-note", `Durasi Anda saat ini (${currentPeriod}) sudah tidak ditawarkan. Pilih durasi lain untuk siklus berikutnya.`));
    }
    choose.append(!only && !isCurrentPlan
      ? textNode("p", "slrbil-option-note", "Paket ini belum bisa dipilih untuk perpanjangan.")
      : planChoiceAction(plan, only, showroom, state, actions, isCurrentPlan && !onOther));
    card.append(choose);
    return card;
  }

  if (isCurrentPlan && !currentOption && currentPeriod) {
    choose.append(textNode("p", "slrbil-option-note", `Durasi Anda saat ini (${currentPeriod}) sudah tidak ditawarkan. Pilih durasi lain untuk siklus berikutnya.`));
  }

  const isOpen = state.openPlanOptions.has(plan.id);
  const list = document.createElement("div");
  list.id = `slrbil_plan_options_${plan.id}`;
  // Kelas "hidden" ikut dipasang: atribut hidden saja kalah oleh kelas grid.
  list.className = `slrbil-options${isOpen ? "" : " hidden"}`;
  list.hidden = !isOpen;
  list.append(textNode("p", "slrbil-options-title", "Pilih durasi"));
  options.forEach((option) => {
    const isCurrent = Boolean(currentOption) && currentOption.months === option.months;
    const row = document.createElement("div");
    row.className = isCurrent ? "slrbil-option is-current" : "slrbil-option";
    const copy = document.createElement("div");
    copy.className = "slrbil-option-copy";
    const optionLabel = textNode("p", "slrbil-option-label", billingOptionLabel(option));
    const badge = optionBadgeForShowroom(planWithBillingOption(plan, option), option.badge, { hasPaidBefore });
    if (badge) {
      optionLabel.append(textNode("span", "slrbil-option-badge", badge));
    }
    copy.append(optionLabel, ...planChoicePrice(plan, option, hasPaidBefore, { besar: false }));
    row.append(copy, planChoiceAction(plan, option, showroom, state, actions, isCurrent, { ringkas: true }));
    list.append(row);
  });

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = `slrbil_plan_options_toggle_${plan.id}`;
  toggle.dataset.planOptionsToggle = "";
  toggle.className = "slrbil-toggle";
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
    createIcon("chevron-down"),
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

/**
 * Titik posisi di bawah kartu paket. Hanya tampil di HP, saat kartu paket
 * berjajar ke samping (lihat .slrbil-plans di billingPageStyle.js): titik
 * yang menyala mengikuti kartu yang sedang terlihat, dan menekan titik
 * menggeser daftar ke paket itu.
 */
function planCarouselDots(grid, plans) {
  const nav = document.createElement("div");
  nav.id = "slrbil_plan_dots_section";
  nav.className = "slrbil-cdots";
  nav.setAttribute("role", "group");
  nav.setAttribute("aria-label", "Pilih paket yang dilihat");
  const scrollStart = () => {
    const first = grid.firstElementChild;
    return first ? first.getBoundingClientRect().left - grid.getBoundingClientRect().left + grid.scrollLeft : 0;
  };
  const dots = plans.map((plan, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.id = `slrbil_plan_dot_${plan.id}`;
    dot.className = "slrbil-cdot";
    dot.setAttribute("aria-label", `Lihat paket ${plan.name}`);
    dot.addEventListener("click", () => {
      const card = grid.children[index];
      if (!card) {
        return;
      }
      const left = card.getBoundingClientRect().left - grid.getBoundingClientRect().left + grid.scrollLeft - scrollStart();
      grid.scrollTo({ left, behavior: "smooth" });
    });
    return dot;
  });
  const mark = () => {
    // Tempat kartu pertama berada saat daftar belum digeser.
    const startLeft = grid.getBoundingClientRect().left + scrollStart();
    let current = 0;
    let best = Infinity;
    [...grid.children].forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - startLeft);
      if (distance < best) {
        best = distance;
        current = index;
      }
    });
    // Di ujung kanan kartu terakhir tidak bisa sampai ke kiri; tetap dia.
    if (grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 2 && grid.scrollLeft > 0) {
      current = grid.children.length - 1;
    }
    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === current);
      if (index === current) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };
  let frame = 0;
  grid.addEventListener("scroll", () => {
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        mark();
      });
    }
  }, { passive: true });
  dots[0]?.classList.add("is-active");
  dots[0]?.setAttribute("aria-current", "true");
  nav.append(...dots);
  return nav;
}

/** Satu baris batas atau fasilitas paket. tone "is-ok": centang hijau. */
function featureLine(icon, text, tone = "") {
  const item = document.createElement("li");
  item.className = "slrbil-line";
  const tile = document.createElement("span");
  tile.className = tone ? `slrbil-line-icon ${tone}` : "slrbil-line-icon";
  tile.setAttribute("aria-hidden", "true");
  tile.append(createIcon(icon));
  item.append(tile, textNode("span", "", text));
  return item;
}

/**
 * Durasi yang bisa dipilih di kartu paket: opsi harga untuk pembayaran
 * pertama, atau opsi harga perpanjangan aktif (dalam bentuk opsi harga)
 * untuk showroom yang sudah pernah membayar -- server memakai aturan yang
 * sama (ShowroomService::selectedRenewalOption()).
 */
function durationChoices(plan, hasPaidBefore) {
  return hasPaidBefore
    ? planRenewalOptions(plan).map((renewal) => renewalAsBillingOption(renewal))
    : planBillingOptions(plan);
}

function durationChoiceFor(plan, period, hasPaidBefore) {
  return hasPaidBefore
    ? renewalAsBillingOption(findPlanRenewalOption(plan, period))
    : findPlanBillingOption(plan, period);
}

function planChoiceKey(plan, option) {
  return `${plan?.name ?? ""}|${option?.months ?? ""}`;
}

function planChoicePrice(plan, option, hasPaidBefore, { besar = false, catatan = true } = {}) {
  const optionPlan = option ? planWithBillingOption(plan, option) : plan;
  const pricing = planPriceForShowroom(optionPlan, { hasPaidBefore });
  const nodes = [];
  // Harga besar di atas kartu: badge opsi tidak tampil di sana (hanya di daftar
  // durasi yang tertutup), jadi label hemat bawaannya tetap tampil.
  const originalPrice = pricing.promoApplies ? PlanOriginalPrice(optionPlan, { badge: besar ? "" : option?.badge }) : null;
  if (originalPrice) {
    nodes.push(originalPrice);
  }
  const line = document.createElement("p");
  line.className = "slrbil-price-line";
  line.append(textNode("span", besar ? "slrbil-price-big" : "slrbil-price-small", formatCurrency(pricing.payNow)));
  if (optionPlan.billing_period) {
    line.append(textNode("span", "slrbil-price-period", optionPlan.billing_period));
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
    current.className = ringkas ? "slrbil-in-use is-small" : "slrbil-in-use";
    current.append(createIcon("circleCheck"), document.createTextNode(ringkas ? "Dipakai" : "Paket Anda saat ini"));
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
  if (option && durationChoices(plan, Boolean(option.is_renewal)).length > 1) {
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

const HISTORY_STATUS_TONE = {
  paid: "ok",
  rejected: "bad",
};

/**
 * Siklus-siklus SEBELUMNYA -- terpisah dari status siklus BERJALAN di atas
 * (card "slrbil_status_card"). Ditulis oleh Admin tiap kali konfirmasi/tolak
 * (lihat ShowroomService::recordSubscriptionPaymentHistory()), jadi daftar
 * ini tidak berubah walau siklus berjalan sudah ditimpa perpanjangan baru.
 */
function historySection(history) {
  const { card: section, body } = ShowroomSectionCard({
    id: "slrbil_history_section",
    icon: "history",
    title: "Riwayat Pembayaran",
    aside: Array.isArray(history) && history.length ? textNode("span", "slrs-count", `${history.length} pembayaran`) : null,
  });

  if (history === null) {
    body.append(textNode("p", "slrbil-empty", "Memuat riwayat..."));
    return section;
  }

  if (!history.length) {
    body.append(textNode("p", "slrbil-empty", "Belum ada siklus pembayaran yang selesai ditinjau Admin."));
    return section;
  }

  const list = document.createElement("div");
  list.id = "slrbil_history_list";
  list.className = "slrbil-hist";
  list.append(...history.map(historyRow));
  body.append(list);

  return section;
}

/**
 * Kerangka satu baris riwayat: ikon status, nama dan status, jumlah di
 * kanan, lalu keterangan di bawahnya (diisi pemanggil lewat body).
 */
function historyFrame({ status, title, amount, amountHint = "" }) {
  const row = document.createElement("article");
  row.className = "slrbil-hist-row";
  const tone = HISTORY_STATUS_TONE[status] || "info";
  row.dataset.tone = tone;

  const icon = document.createElement("span");
  icon.className = "slrbil-hist-icon";
  icon.dataset.tone = tone;
  icon.setAttribute("aria-hidden", "true");
  icon.append(createIcon(status === "paid" ? "circleCheck" : status === "rejected" ? "circleXmark" : "clock"));

  const top = document.createElement("div");
  top.className = "slrbil-hist-top";
  const name = document.createElement("div");
  name.className = "slrbil-hist-name";
  name.append(textNode("p", "slrbil-hist-title", title), ShowroomPill(HISTORY_STATUS_LABEL[status] || status || "-", tone));
  const money = document.createElement("div");
  money.className = "slrbil-hist-amount";
  money.append(textNode("p", "slrbil-hist-total", formatCurrency(amount || 0)));
  if (amountHint) {
    money.append(textNode("p", "slrbil-hist-total-hint", amountHint));
  }
  top.append(name, money);

  const body = document.createElement("div");
  body.className = "slrbil-hist-body";
  row.append(icon, top, body);
  return { row, body };
}

function historyRow(entry) {
  if (entry?.record_type === "addon") {
    return addonHistoryRow(entry);
  }
  // Add-on yang ikut ditagih bersama paket di siklus ini: jumlah di kanan
  // menjadi total tagihan, harga paketnya disebut di keterangan.
  const addonLines = Array.isArray(entry.addons) ? entry.addons : [];
  const method = entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual";
  const period = entry.plan_billing_period ? ` ${entry.plan_billing_period}` : "";
  const { row, body } = historyFrame({
    status: entry.status,
    title: entry.plan_name || "-",
    amount: addonLines.length ? entry.total_amount : entry.plan_price,
    amountHint: addonLines.length ? "Total tagihan" : entry.plan_billing_period || "",
  });

  const methodIcon = entry.payment_method === "midtrans" ? "bolt" : "bank";
  body.append(historyLine(methodIcon, addonLines.length ? `Paket ${formatCurrency(entry.plan_price || 0)}${period} · ${method}` : method));
  addonLines.forEach((line) => {
    body.append(historyLine("plus", `${line.type_label} ${line.label}: ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
  });
  body.append(historyLine("calendar", `Diputuskan: ${formatDate(entry.decided_at)}${entry.decided_by_name ? ` oleh ${entry.decided_by_name}` : ""}`));

  if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.va_number) {
    body.append(historyLine("creditCard", `VA ${String(entry.midtrans_payment_data.bank || "").toUpperCase()} ${entry.midtrans_payment_data.va_number}`));
  } else if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.bill_key) {
    body.append(historyLine("creditCard", `Mandiri kode ${entry.midtrans_payment_data.biller_code || "-"} / ${entry.midtrans_payment_data.bill_key}`));
  }

  if (entry.status === "rejected" && entry.rejected_reason) {
    body.append(textNode("p", "slrbil-hist-reason", `Alasan ditolak: ${entry.rejected_reason}`));
  }

  if (entry.proof_path) {
    body.append(proofLink(entry.proof_path));
  }

  return row;
}

/** Pembelian add-on di luar tagihan paket (lihat ShowroomAddonService::decidedPayments). */
function addonHistoryRow(entry) {
  const what = entry.kind === "upgrade" && entry.previous_label ? `Naik dari ${entry.previous_label}` : "Beli add-on";
  const method = entry.payment_method === "free"
    ? "Gratis"
    : entry.payment_method === "midtrans"
    ? subscriptionMidtransMethod(entry.midtrans_payment_data).name
    : "Transfer manual";
  const { row, body } = historyFrame({
    status: entry.status,
    title: `${entry.type_label} ${entry.label}`,
    amount: entry.amount,
    amountHint: `untuk ${entry.months} bulan`,
  });

  body.append(historyLine(entry.payment_method === "free" ? "tag" : entry.payment_method === "midtrans" ? "bolt" : "bank", `${what} · ${method}`));
  if (entry.decided_at) {
    body.append(historyLine("calendar", `Diputuskan: ${formatDate(String(entry.decided_at).replace(" ", "T"))}`));
  }
  if (entry.status === "rejected" && entry.rejected_reason) {
    body.append(textNode("p", "slrbil-hist-reason", `Alasan ditolak: ${entry.rejected_reason}`));
  }
  if (entry.proof_url) {
    body.append(proofLink(entry.proof_url));
  }
  return row;
}

/** Satu baris keterangan riwayat dengan ikon kecil di depannya. */
function historyLine(icon, value) {
  const line = document.createElement("p");
  line.className = "slrbil-hist-line";
  line.append(createIcon(icon), textNode("span", "", value));
  return line;
}

function proofLink(href) {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "slrbil-hist-link";
  link.append(createIcon("file"), document.createTextNode("Lihat bukti transfer"));
  return link;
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
