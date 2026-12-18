import { apiErrorMessage } from "../../../core/apiClient.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { openModal, closeModal } from "../../../ui/primitives/modal.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { PaymentMethodSwitch, automaticPaymentLockedReason } from "../../../ui/composites/paymentMethodSwitch.js";
import { showPaymentSuccessDialog } from "../../../ui/composites/paymentSuccessDialog.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { proofFileError } from "../../../utils/proofFile.js";
import { parseServerDateTime, subscriptionMidtransMethod, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { limitDropSentence } from "../../../utils/planAddons.js";
import { addonManualTransferKey, requestManualTransferEmailOnce } from "../../../utils/manualTransferEmail.js";

const TYPE_ICON = { listing: "car", marketing: "users" };
const TYPE_UNIT = { listing: "listing", marketing: "marketing" };

/**
 * Bagian "Add-on" di halaman Langganan (docs/TUGAS_ADDON_MASTER_HARGA.md):
 * beli Add-on Listing/Marketing, naikkan jumlahnya, dan atur apa yang
 * terjadi saat paket diperpanjang. Data dan harga dihitung server
 * (GET /showrooms/me/addons); halaman ini hanya menampilkan dan mengirim
 * pilihan.
 *
 * Dibuat sekali per halaman supaya panel VA/QRIS tidak mulai dari awal
 * setiap render ulang. `requestRender` menggambar ulang halaman,
 * `onPurchased` dipanggil setelah add-on aktif (batas paket berubah),
 * `onRenewalChanged` setelah rencana perpanjangan disimpan (rincian tagihan
 * perpanjangan di kartu paket ikut berubah).
 */
export function createBillingAddons({ requestRender, onPurchased = null, onRenewalChanged = null } = {}) {
  const state = {
    overview: null,
    loading: false,
    loaded: false,
    error: "",
    // Pilihan yang sedang dibeli: { optionId, type }.
    checkout: null,
    method: "midtrans",
    proofFile: null,
    note: "",
    submitting: false,
    formError: "",
    // Order VA/QRIS yang sedang ditunggu panel; dipakai untuk mengenali
    // pembayaran itu setelah lunas (tidak lagi "terbuka").
    watchOrderId: null,
    panel: null,
    panelKey: "",
    disposed: false,
  };

  return {
    element: (showroom, destinationMaster) => render(showroom, destinationMaster),
    reload: () => load(),
    /** Data GET /showrooms/me/addons terakhir (null sebelum dimuat), untuk peringatan ganti paket. */
    overview: () => (state.loaded ? state.overview : null),
    dispose() {
      state.disposed = true;
      releasePanel();
    },
  };

  async function load() {
    state.loading = true;
    state.error = "";
    try {
      state.overview = await showroomsResource.addons();
    } catch (error) {
      state.error = apiErrorMessage(error, "Add-on belum bisa dimuat.");
    } finally {
      state.loading = false;
      state.loaded = true;
      if (!state.disposed) {
        requestRender?.();
      }
    }
  }

  function render(showroom, destinationMaster) {
    if (!state.loaded && !state.loading) {
      void load();
    }
    if (!state.loaded) {
      return null;
    }

    const overview = state.overview;
    if (state.error || !overview) {
      return errorSection();
    }
    // Add-on milik showroom pertama akun (jalur /me). Cabang lain tidak
    // menampilkannya supaya tidak terlihat seperti add-on cabang itu.
    if (showroom?.id && overview.showroom_id && Number(overview.showroom_id) !== Number(showroom.id)) {
      releasePanel();
      return null;
    }

    const types = (overview.types ?? []).filter((type) => type.current || (type.available && type.options?.length));
    const limitWarning = limitDropNote(overview);
    if (!types.length) {
      releasePanel();
      // Tanpa add-on yang bisa dibeli, peringatan batas turun tetap tampil.
      return limitWarning;
    }

    const section = document.createElement("section");
    section.id = "slrbil_addon_section";
    section.className = "grid gap-4 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-4 shadow-sm sm:p-5";

    const head = document.createElement("header");
    head.className = "grid gap-1";
    head.append(
      textNode("h2", "text-base font-black text-gray-950", "Add-on"),
      textNode("p", "text-xs leading-5 text-gray-600", "Tambah batas listing atau marketing tanpa ganti paket. Add-on aktif sampai masa aktif paket berakhir, lalu ikut ditagih saat paket diperpanjang."),
    );
    section.append(head);

    if (limitWarning) {
      section.append(limitWarning);
    }

    if (!overview.can_purchase && overview.purchase_blocked_reason) {
      section.append(note("slrbil_addon_blocked_note", "info", overview.purchase_blocked_reason, "amber"));
    }

    const status = statusNote(overview);
    if (status) {
      section.append(status);
    }

    const checkout = checkoutBox(showroom, destinationMaster);
    if (checkout) {
      section.append(checkout);
    } else {
      releasePanel();
    }

    const grid = document.createElement("div");
    grid.id = "slrbil_addon_types";
    grid.className = `grid gap-3 ${types.length > 1 ? "md:grid-cols-2" : ""}`;
    types.forEach((type) => grid.append(typeCard(type)));
    section.append(grid);
    return section;
  }

  /**
   * Tagihan paket berikutnya membawa batas yang lebih kecil dari yang
   * terpakai: kelebihannya dinonaktifkan saat tagihan itu lunas
   * (ShowroomLimitEnforcer).
   */
  function limitDropNote(overview) {
    const sentences = (overview.types ?? [])
      .map((type) => limitDropSentence(type.type, type.limit_after_payment, type.in_use))
      .filter(Boolean);
    if (!sentences.length) {
      return null;
    }
    return note(
      "slrbil_addon_limit_warning",
      "triangleWarning",
      `Setelah tagihan paket berikutnya dibayar, ${sentences.join("; ")}. Kurangi sendiri lebih dulu kalau ingin memilih mana yang tetap aktif.`,
      "amber",
    );
  }

  function errorSection() {
    const section = document.createElement("section");
    section.id = "slrbil_addon_section";
    section.className = "flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-4 text-xs text-gray-600 shadow-sm";
    section.append(textNode("p", "min-w-0 flex-1 font-semibold", state.error || "Add-on belum bisa dimuat."));
    const retry = Button({ label: "Muat ulang add-on", variant: "secondary", onClick: () => void load() });
    retry.id = "slrbil_addon_retry_button";
    section.append(retry);
    return section;
  }

  /** Bukti transfer yang sedang diperiksa, atau yang terakhir ditolak. */
  function statusNote(overview) {
    const open = overview.open_payment;
    if (open?.status === "pending_verification") {
      return note(
        "slrbil_addon_pending_note",
        "clock",
        `Bukti transfer ${open.type_label} ${open.label} (${formatCurrency(open.amount)}) sedang diperiksa Admin. Add-on aktif setelah pembayaran dikonfirmasi.`,
        "sky",
      );
    }
    const latest = overview.latest_payment;
    if (!open && latest?.status === "rejected") {
      return note(
        "slrbil_addon_rejected_note",
        "triangleWarning",
        `Bukti transfer ${latest.type_label} ${latest.label} ditolak${latest.rejected_reason ? `: ${latest.rejected_reason}` : ""}. Silakan beli ulang dengan bukti yang benar.`,
        "danger",
      );
    }
    return null;
  }

  function typeCard(type) {
    const overview = state.overview;
    const open = overview.open_payment;
    const proofPending = open?.status === "pending_verification";
    const current = type.current;

    const card = document.createElement("article");
    card.id = `slrbil_addon_type_${type.type}`;
    card.className = "grid min-w-0 content-start gap-3 rounded-[1.25rem] border border-[var(--pb-card-border)] bg-white p-4";

    const top = document.createElement("div");
    top.className = "flex min-w-0 items-start gap-2.5";
    const chip = document.createElement("span");
    chip.className = "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--pb-brand-primary)_10%,white)] text-[var(--pb-brand-secondary)]";
    chip.append(createIcon(TYPE_ICON[type.type] ?? "plus", { className: "text-xs" }));
    const copy = document.createElement("div");
    copy.className = "grid min-w-0 gap-0.5";
    copy.append(textNode("h3", "text-sm font-black text-gray-950", type.label));
    if (type.plan_limit !== null && type.plan_limit !== undefined) {
      const unit = TYPE_UNIT[type.type] ?? "";
      const total = Number(type.plan_limit) + Number(current?.quantity ?? 0);
      copy.append(textNode("p", "text-[11px] leading-5 text-gray-500", current
        ? `Batas paket ${type.plan_limit} + add-on ${current.quantity} = ${total} ${unit}`
        : `Batas paket Anda ${type.plan_limit} ${unit}`));
    }
    top.append(chip, copy);
    card.append(top);

    if (!type.available && type.unavailable_reason) {
      card.append(textNode("p", "rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900", type.unavailable_reason));
    }

    if (current) {
      card.append(currentBox(type, current));
    }

    // Pilihan yang sedang dipakai sudah tampil di kotak "Aktif"; pilihan yang
    // lebih kecil dipilih lewat "Atur perpanjangan".
    const options = (type.options ?? []).filter((option) => option.action !== "downgrade" && option.action !== "current");
    if (options.length) {
      const list = document.createElement("ul");
      list.id = `slrbil_addon_options_${type.type}`;
      list.className = "grid gap-2";
      options.forEach((option) => list.append(optionRow(type, option, { proofPending })));
      card.append(list);
    }

    return card;
  }

  function currentBox(type, current) {
    const box = document.createElement("div");
    box.id = `slrbil_addon_current_${type.type}`;
    box.className = "grid gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5";
    const line = document.createElement("p");
    line.className = "flex flex-wrap items-center gap-2";
    line.append(
      textNode("span", "rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white", "Aktif"),
      textNode("span", "text-sm font-black text-gray-950", current.label),
    );
    if (current.period_ends_at) {
      line.append(textNode("span", "text-[11px] font-semibold text-gray-600", `sampai ${dateLabel(current.period_ends_at)}`));
    }
    box.append(line);

    // renewal_months 0: masa add-on sudah dibayar melewati perpanjangan berikutnya.
    const renewalCharge = Number(current.renewal_months) > 0
      ? `${formatCurrency(current.renewal_amount)} untuk ${current.renewal_months} bulan`
      : null;
    const renewal = current.renewal_note
      ? current.renewal_note
      : !renewalCharge
      ? `Perpanjangan berikutnya belum menagih add-on ini, karena masanya sudah dibayar sampai ${dateLabel(current.period_ends_at)}.`
      : current.renewal_action === "change"
      ? `Saat perpanjangan turun ke ${current.renewal_label}: ${renewalCharge}.`
      : `Saat perpanjangan ikut ditagih ${renewalCharge}.`;
    box.append(textNode("p", "text-[11px] leading-5 text-gray-700", renewal));

    const locked = state.overview.renewal_locked_reason;
    const manage = Button({
      label: "Atur perpanjangan",
      variant: "secondary",
      disabled: Boolean(locked),
      onClick: () => openRenewalModal(type, current),
    });
    manage.id = `slrbil_addon_renewal_button_${type.type}`;
    manage.classList.add("!min-h-8", "w-fit", "!px-3", "!text-[11px]");
    box.append(manage);
    if (locked) {
      box.append(textNode("p", "text-[11px] leading-5 text-gray-500", locked));
    }
    return box;
  }

  function optionRow(type, option, { proofPending }) {
    const row = document.createElement("li");
    row.id = `slrbil_addon_option_${option.id}`;
    const picked = state.checkout?.optionId === option.id;
    row.className = [
      "flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border px-3 py-2.5",
      picked ? "border-[var(--pb-brand-primary)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)]" : "border-[var(--pb-card-border)] bg-white",
    ].join(" ");

    const info = document.createElement("div");
    info.className = "grid min-w-0 gap-0.5";
    const price = document.createElement("p");
    price.className = "flex flex-wrap items-baseline gap-x-1.5";
    price.append(
      textNode("span", "text-sm font-black text-gray-950", option.label),
      textNode("span", "text-[11px] font-semibold text-gray-500", `${formatCurrency(option.monthly_price)} /bulan`),
    );
    info.append(price);
    if (option.pay_amount !== null && option.pay_amount !== undefined) {
      info.append(textNode("p", "text-[11px] leading-5 text-gray-600", option.pay_amount === 0
        ? "Gratis, langsung aktif"
        : option.action === "upgrade"
        ? `Bayar selisih ${formatCurrency(option.pay_amount)} untuk ${option.pay_months} bulan`
        : `Bayar ${formatCurrency(option.pay_amount)} untuk ${option.pay_months} bulan`));
    }
    row.append(info);

    if (option.action === "current") {
      const badge = document.createElement("span");
      badge.className = "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700";
      badge.append(createIcon("circleCheck", { className: "text-[10px]" }), document.createTextNode("Dipakai"));
      row.append(badge);
      return row;
    }

    if (option.pay_amount === null || option.pay_amount === undefined) {
      return row;
    }

    const button = Button({
      label: picked ? "Dipilih" : option.action === "upgrade" ? "Naikkan" : "Beli",
      variant: "primary",
      disabled: picked || proofPending || state.submitting,
      onClick: () => startCheckout(type, option),
    });
    button.id = `slrbil_addon_buy_button_${option.id}`;
    button.setAttribute("aria-label", `${option.action === "upgrade" ? "Naikkan ke" : "Beli"} ${type.label} ${option.label}`);
    button.classList.add("shrink-0", "!min-h-8", "!px-4", "!text-[11px]");
    row.append(button);
    return row;
  }

  function startCheckout(type, option) {
    state.checkout = { optionId: option.id, type: type.type };
    state.proofFile = null;
    state.note = "";
    state.formError = "";
    const mode = state.overview?.payment_mode ?? "both";
    state.method = mode === "manual" ? "manual" : "midtrans";
    requestRender?.();
    requestAnimationFrame(() => {
      document.getElementById("slrbil_addon_checkout")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function closeCheckout() {
    state.checkout = null;
    state.proofFile = null;
    state.note = "";
    state.formError = "";
    releasePanel();
    requestRender?.();
  }

  /** Pilihan yang sedang dibeli, dari daftar terbaru di overview. */
  function findOption(optionId, typeName = null) {
    for (const type of state.overview?.types ?? []) {
      if (typeName && type.type !== typeName) {
        continue;
      }
      const option = (type.options ?? []).find((item) => item.id === optionId);
      if (option) {
        return { type, option };
      }
    }
    return null;
  }

  /** VA/QRIS add-on yang masih menunggu dibayar (bisa dibayar atau kedaluwarsa). */
  function waitingPayment() {
    const open = state.overview?.open_payment;
    return open && open.payment_method === "midtrans" && open.status === "pending_payment" ? open : null;
  }

  function checkoutBox(showroom, destinationMaster) {
    const overview = state.overview;
    const waiting = waitingPayment();
    // VA/QRIS yang terbuka tampil sampai dibayar atau Pemilik memilih add-on lain.
    if (!state.checkout && waiting) {
      state.checkout = { optionId: waiting.addon_option_id, type: waiting.addon_type };
    }
    const checkout = state.checkout;
    if (!checkout) {
      return null;
    }

    const found = findOption(checkout.optionId, checkout.type);
    const paysWaiting = Boolean(waiting) && waiting.addon_option_id === checkout.optionId;
    const watched = watchedPayment();
    if (!found && !paysWaiting && !watched) {
      state.checkout = null;
      return null;
    }

    const typeLabel = found?.type.label ?? waiting?.type_label ?? watched?.type_label ?? "Add-on";
    const label = found?.option.label ?? waiting?.label ?? watched?.label ?? "";
    const isUpgrade = paysWaiting ? waiting.kind === "upgrade" : found?.option.action === "upgrade";

    const box = document.createElement("section");
    box.id = "slrbil_addon_checkout";
    box.className = "grid gap-3 rounded-[1.25rem] border-2 border-[color-mix(in_srgb,var(--pb-brand-primary)_40%,white)] bg-white p-3 sm:p-4";

    const head = document.createElement("div");
    head.className = "flex min-w-0 flex-wrap items-start justify-between gap-2";
    head.append(textNode("h3", "text-sm font-black text-gray-950", isUpgrade ? `Naikkan ${typeLabel} ke ${label}` : `Beli ${typeLabel} ${label}`));
    const canClose = !paysWaiting;
    if (canClose) {
      const cancel = Button({ label: "Batal", variant: "secondary", disabled: state.submitting, onClick: () => closeCheckout() });
      cancel.id = "slrbil_addon_checkout_cancel_button";
      cancel.classList.add("!min-h-8", "!px-3", "!text-[11px]");
      head.append(cancel);
    }
    box.append(head);

    const months = paysWaiting ? waiting.months : found?.option.pay_months;
    const amount = paysWaiting ? waiting.amount : found?.option.pay_amount;
    const endsAt = paysWaiting ? waiting.period_ends_at : addonPeriodEnd(found?.type);
    const perMonth = paysWaiting
      ? (isUpgrade ? waiting.monthly_price - Number(waiting.previous_monthly_price ?? 0) : waiting.monthly_price)
      : isUpgrade ? Number(found?.option.monthly_price ?? 0) - Number(found?.type.current?.monthly_price ?? 0) : found?.option.monthly_price;

    const rows = document.createElement("dl");
    rows.id = "slrbil_addon_checkout_summary";
    rows.className = "grid gap-1.5 rounded-xl bg-gray-50 px-3 py-2.5 text-xs";
    rows.append(
      summaryRow(isUpgrade ? "Selisih harga" : "Harga", `${formatCurrency(perMonth ?? 0)} /bulan`),
      summaryRow("Dibayar untuk", `${months ?? "-"} bulan, sisa masa aktif paket`),
    );
    if (endsAt) {
      rows.append(summaryRow("Aktif sampai", dateLabel(endsAt)));
    }
    rows.append(summaryRow("Total bayar", formatCurrency(amount ?? 0), "slrbil_addon_checkout_total", true));
    box.append(rows);

    if (waiting && !paysWaiting) {
      box.append(textNode("p", "rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900", `Pembayaran ${waiting.type_label} ${waiting.label} yang belum dibayar dibatalkan otomatis begitu Anda membuat pembayaran baru di sini.`));
    }

    if (!paysWaiting && Number(amount) === 0) {
      const activate = Button({
        label: state.submitting ? "Mengaktifkan..." : "Aktifkan add-on",
        variant: "primary",
        disabled: state.submitting,
        onClick: () => void activateFree(checkout.optionId),
      });
      activate.id = "slrbil_addon_activate_button";
      box.append(activate);
      appendFormError(box);
      return box;
    }

    const paymentMode = overview.payment_mode ?? "both";
    // Selama VA/QRIS add-on bisa dibayar, bukti transfer ditolak server
    // (ShowroomAddonService::purchaseWithProof), jadi metodenya dikunci.
    const waitingRecord = waiting ? paymentRecord(waiting) : null;
    const lockedReason = waiting && paymentMode !== "manual" && subscriptionVaState(waitingRecord) === "waiting"
      ? automaticPaymentLockedReason(waitingRecord, "waiting")
      : "";
    const method = lockedReason ? "midtrans" : paymentMode === "manual" ? "manual" : paymentMode === "midtrans" ? "midtrans" : state.method;
    state.method = method;
    box.append(PaymentMethodSwitch({
      idPrefix: "slrbil_addon",
      method,
      paymentMode,
      lockedReason,
      onSwitch: (next) => {
        state.method = next;
        state.formError = "";
        requestRender?.();
      },
    }));

    if (method === "midtrans") {
      box.append(midtransPanel(checkout.optionId).element);
      return box;
    }

    releasePanel();
    box.append(...manualForm(destinationMaster, checkout.optionId));
    return box;
  }

  function addonPeriodEnd(type) {
    const planEnd = parseServerDateTime(state.overview?.period_ends_at);
    const current = parseServerDateTime(type?.current?.period_ends_at);
    if (current && (!planEnd || current > planEnd)) {
      return type.current.period_ends_at;
    }
    return state.overview?.period_ends_at ?? null;
  }

  function midtransPanel(optionId) {
    if (state.panel && state.panelKey === optionId) {
      state.panel.refresh();
      return state.panel;
    }
    releasePanel();
    state.panelKey = optionId;
    state.panel = SubscriptionMidtransPanel({
      purpose: "addon",
      getShowroom: () => panelRecord(),
      totalLabel: () => {
        const found = findOption(state.checkout?.optionId);
        return found ? `Total bayar ${found.type.label} ${found.option.label}` : "Total bayar add-on";
      },
      charge: async (bank) => {
        const overview = await showroomsResource.purchaseAddonWithMidtrans(state.checkout?.optionId, bank);
        state.overview = overview;
        state.watchOrderId = overview?.open_payment?.midtrans_order_id ?? null;
        return panelRecord();
      },
      reload: async () => {
        const overview = await showroomsResource.addons();
        if (overview) {
          state.overview = overview;
        }
        return panelRecord();
      },
      onPaid: () => requestRender?.(),
      onPaymentSuccess: () => handlePaid(),
    });
    return state.panel;
  }

  /** Pembayaran yang ditunggu panel, juga setelah tidak lagi "terbuka". */
  function watchedPayment() {
    const latest = state.overview?.latest_payment;
    return state.watchOrderId && latest?.midtrans_order_id === state.watchOrderId ? latest : null;
  }

  /**
   * Data pembayaran add-on dalam bentuk kolom subscription_* yang dibaca
   * panel VA/QRIS. Tanpa pembayaran: hanya jumlah yang akan dibayar.
   */
  function panelRecord() {
    const checkout = state.checkout;
    const waiting = waitingPayment();
    let payment = waiting && waiting.addon_option_id === checkout?.optionId ? waiting : null;
    if (payment) {
      state.watchOrderId = payment.midtrans_order_id;
    } else {
      // Hanya pembayaran pilihan ini yang sudah selesai (lunas/kedaluwarsa).
      // VA pilihan lain yang masih menunggu tidak ditampilkan di sini.
      const watched = watchedPayment();
      payment = watched && watched.status !== "pending_payment" && watched.addon_option_id === checkout?.optionId ? watched : null;
    }
    if (!payment || payment.status === "cancelled") {
      const found = checkout ? findOption(checkout.optionId, checkout.type) : null;
      return { selected_plan_price: Number(found?.option.pay_amount ?? 0), subscription_payment_status: "unpaid" };
    }
    return paymentRecord(payment);
  }

  async function handlePaid() {
    const paid = watchedPayment();
    state.watchOrderId = null;
    state.checkout = null;
    releasePanel();
    requestRender?.();
    onPurchased?.();
    const method = subscriptionMidtransMethod(paid?.midtrans_payment_data);
    const found = paid ? (state.overview?.types ?? []).find((type) => type.type === paid.addon_type) : null;
    await showPaymentSuccessDialog({
      message: paid
        ? `Pembayaran ${method.name} sudah kami terima. ${paid.type_label} ${paid.label} sudah aktif.`
        : "Pembayaran sudah kami terima. Add-on Anda sudah aktif.",
      details: paid ? [
        ["Add-on", `${paid.type_label} ${paid.label}`],
        ["Dibayar", `${formatCurrency(paid.amount)}${method.kind === "qris" ? " · QRIS" : method.bank ? ` · VA ${method.bank}` : ""}`],
        ["Aktif sampai", dateLabel(found?.current?.period_ends_at ?? paid.period_ends_at)],
      ] : [],
    });
  }

  function manualForm(destinationMaster, optionId) {
    const nodes = [];
    const destination = destinationMaster?.data;
    if (destination?.account_number) {
      const recap = document.createElement("div");
      recap.id = "slrbil_addon_destination";
      recap.className = "grid gap-1 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50 p-3 text-xs";
      recap.append(
        textNode("p", "text-gray-600", `Bank: ${destination.bank_name || "-"}`),
        textNode("p", "text-gray-600", `Nomor rekening: ${destination.account_number}`),
        textNode("p", "text-gray-600", `Atas nama: ${destination.account_holder || "-"}`),
      );
      nodes.push(recap);
      // Rekening tujuan tampil: arahan transfernya juga dikirim ke email
      // pemilik, sekali per pilihan add-on dan jumlah.
      const found = findOption(optionId);
      requestManualTransferEmailOnce(
        addonManualTransferKey(state.overview?.showroom_id, found?.option),
        () => showroomsResource.sendAddonManualInstructions(optionId),
      );
    }

    nodes.push(ProofFilePicker({
      id: "slrbil_addon_proof_file_input",
      file: state.proofFile,
      disabled: state.submitting,
      onFile: (file, error) => {
        state.proofFile = file;
        state.formError = error || "";
        requestRender?.();
      },
    }));

    const noteLabel = document.createElement("label");
    noteLabel.className = "grid gap-1 text-xs font-semibold text-gray-700";
    noteLabel.textContent = "Catatan (opsional)";
    const noteInput = document.createElement("textarea");
    noteInput.id = "slrbil_addon_proof_note_input";
    noteInput.rows = 2;
    noteInput.className = "min-h-10 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
    noteInput.value = state.note;
    noteInput.addEventListener("input", (event) => {
      state.note = event.target.value;
    });
    noteLabel.append(noteInput);
    nodes.push(noteLabel);

    const holder = document.createElement("div");
    holder.className = "grid gap-2";
    appendFormError(holder);
    const submit = Button({
      label: state.submitting ? "Mengunggah..." : "Kirim bukti transfer",
      variant: "primary",
      disabled: state.submitting || !state.proofFile,
      onClick: () => void submitProof(optionId),
    });
    submit.id = "slrbil_addon_submit_button";
    holder.append(submit);
    nodes.push(holder);
    return nodes;
  }

  function appendFormError(container) {
    if (!state.formError) {
      return;
    }
    const message = document.createElement("p");
    message.id = "slrbil_addon_form_error";
    message.setAttribute("role", "alert");
    message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    message.textContent = state.formError;
    container.append(message);
  }

  async function submitProof(optionId) {
    const fileError = proofFileError(state.proofFile);
    if (fileError) {
      state.formError = fileError;
      requestRender?.();
      return;
    }
    state.submitting = true;
    state.formError = "";
    requestRender?.();
    try {
      state.overview = await showroomsResource.purchaseAddonWithProof(optionId, state.proofFile, state.note);
      state.checkout = null;
      state.proofFile = null;
      state.note = "";
      showToast("Bukti transfer add-on terkirim. Add-on aktif setelah Admin mengonfirmasi.", { type: "success" });
    } catch (error) {
      state.formError = apiErrorMessage(error, "Gagal mengunggah bukti transfer.");
    } finally {
      state.submitting = false;
      requestRender?.();
    }
  }

  async function activateFree(optionId) {
    state.submitting = true;
    state.formError = "";
    requestRender?.();
    try {
      // Pilihan Rp 0: server langsung mengaktifkannya tanpa membuat VA/QRIS.
      state.overview = await showroomsResource.purchaseAddonWithMidtrans(optionId, "qris");
      state.checkout = null;
      onPurchased?.();
      showToast("Add-on sudah aktif.", { type: "success" });
    } catch (error) {
      state.formError = apiErrorMessage(error, "Add-on gagal diaktifkan.");
    } finally {
      state.submitting = false;
      requestRender?.();
    }
  }

  function openRenewalModal(type, current) {
    const smaller = (type.options ?? []).filter((option) => option.action === "downgrade");
    const initial = current.renewal_action === "change" ? `change:${current.renewal_option_id}` : current.renewal_action;
    const choices = [];
    if (!current.renewal_note || current.renewal_action === "stop") {
      choices.push(["keep", `Lanjutkan ${current.label}`, `Ikut ditagih ${formatCurrency(current.monthly_price)} /bulan (harga terbaru) saat paket diperpanjang.`]);
    }
    smaller.forEach((option) => {
      choices.push([`change:${option.id}`, `Turun ke ${option.label}`, `${formatCurrency(option.monthly_price)} /bulan mulai perpanjangan berikutnya.`]);
    });
    choices.push(["stop", "Berhenti saat perpanjangan", "Add-on tidak ikut ditagih dan berhenti di akhir masa aktif paket ini."]);

    const form = document.createElement("form");
    form.id = "slrbil_addon_renewal_form";
    form.className = "grid gap-3";
    const intro = textNode("p", "text-xs leading-5 text-gray-600", `Berlaku saat paket diperpanjang${state.overview?.period_ends_at ? ` (${dateLabel(state.overview.period_ends_at)})` : ""}. Sampai saat itu ${current.label} tetap aktif. Pembayaran yang sudah masuk tidak dikembalikan.`);
    form.append(intro);

    const list = document.createElement("div");
    list.className = "grid gap-2";
    choices.forEach(([value, title, description], index) => {
      const label = document.createElement("label");
      label.className = "flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--pb-card-border)] bg-white px-3 py-2.5 has-[:checked]:border-[var(--pb-brand-primary)] has-[:checked]:bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)]";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "addon_renewal";
      input.value = value;
      input.id = `slrbil_addon_renewal_choice_${index}`;
      input.checked = value === initial || (index === 0 && !choices.some(([choice]) => choice === initial));
      input.className = "mt-0.5 h-4 w-4 shrink-0";
      const copy = document.createElement("span");
      copy.className = "grid gap-0.5";
      copy.append(textNode("span", "text-xs font-bold text-gray-900", title), textNode("span", "text-[11px] leading-5 text-gray-500", description));
      label.append(input, copy);
      list.append(label);
    });
    form.append(list);

    // Batas setelah perpanjangan = batas paket + jumlah pilihan (0 kalau berhenti).
    const quantities = new Map([["keep", Number(current.quantity) || 0], ["stop", 0]]);
    smaller.forEach((option) => quantities.set(`change:${option.id}`, Number(option.quantity) || 0));
    const limitWarning = document.createElement("p");
    limitWarning.id = "slrbil_addon_renewal_limit_warning";
    limitWarning.className = "hidden rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900";
    const updateLimitWarning = () => {
      const value = String(new FormData(form).get("addon_renewal") ?? "keep");
      const planLimit = type.plan_limit;
      const sentence = planLimit === null || planLimit === undefined
        ? null
        : limitDropSentence(type.type, Number(planLimit) + (quantities.get(value) ?? 0), type.in_use);
      limitWarning.textContent = sentence ? `Saat perpanjangan dibayar, ${sentence}.` : "";
      limitWarning.classList.toggle("hidden", !sentence);
    };
    form.addEventListener("change", updateLimitWarning);
    form.append(limitWarning);
    updateLimitWarning();

    const error = document.createElement("p");
    error.id = "slrbil_addon_renewal_error";
    error.setAttribute("role", "alert");
    error.className = "hidden rounded-xl bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    form.append(error);

    const actions = document.createElement("div");
    actions.className = "flex shrink-0 items-center gap-2";
    const cancel = Button({ label: "Batal", variant: "secondary", onClick: () => closeModal() });
    cancel.id = "slrbil_addon_renewal_cancel_button";
    cancel.type = "button";
    const save = Button({ label: "Simpan" });
    save.id = "slrbil_addon_renewal_save_button";
    save.type = "submit";
    save.setAttribute("form", form.id);
    actions.append(cancel, save);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = String(new FormData(form).get("addon_renewal") ?? "keep");
      const [action, optionId] = value.split(":");
      save.disabled = true;
      cancel.disabled = true;
      save.textContent = "Menyimpan...";
      error.classList.add("hidden");
      try {
        state.overview = await showroomsResource.setAddonRenewal(type.type, action === "change" ? { action, addon_option_id: optionId } : { action });
        closeModal({ notify: false });
        showToast("Rencana perpanjangan add-on disimpan.", { type: "success" });
        requestRender?.();
        onRenewalChanged?.();
      } catch (saveError) {
        error.textContent = apiErrorMessage(saveError, "Rencana perpanjangan gagal disimpan.");
        error.classList.remove("hidden");
        save.disabled = false;
        cancel.disabled = false;
        save.textContent = "Simpan";
      }
    });

    openModal(form, {
      key: `slrbil-addon-renewal-${type.type}`,
      title: `Perpanjangan ${type.label}`,
      description: "Pilih yang terjadi pada add-on ini saat paket Anda diperpanjang.",
      size: "md",
      panelId: "slrbil_addon_renewal_modal",
      footerNode: () => actions,
    });
  }

  function releasePanel() {
    state.panel?.dispose?.();
    state.panel = null;
    state.panelKey = "";
  }
}

/** Pembayaran add-on Midtrans dalam bentuk kolom subscription_* (lihat subscriptionVaState). */
export function paymentRecord(payment) {
  const paid = payment.status === "paid";
  return {
    subscription_payment_method: "midtrans",
    subscription_payment_status: paid ? "paid" : "unpaid",
    subscription_is_due: false,
    subscription_midtrans_order_id: payment.midtrans_order_id,
    subscription_midtrans_paid_at: paid ? (payment.midtrans_paid_at || payment.decided_at || payment.created_at || "paid") : null,
    subscription_midtrans_expires_at: payment.midtrans_expires_at,
    subscription_midtrans_payment_data: payment.midtrans_payment_data ?? {},
    selected_plan_price: Number(payment.amount ?? 0),
  };
}

function summaryRow(label, value, valueId = "", strong = false) {
  const row = document.createElement("div");
  row.className = "flex flex-wrap items-baseline justify-between gap-x-3";
  const term = textNode("dt", "text-gray-500", label);
  const detail = textNode("dd", strong ? "text-sm font-black text-gray-950" : "font-bold text-gray-900", value);
  if (valueId) {
    detail.id = valueId;
  }
  row.append(term, detail);
  return row;
}

function note(id, icon, text, tone) {
  const tones = {
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    sky: "border-sky-200 bg-sky-50 text-sky-900",
    danger: "border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
  };
  const node = document.createElement("p");
  node.id = id;
  node.className = `flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium leading-5 ${tones[tone] ?? tones.amber}`;
  node.append(createIcon(icon, { className: "mt-0.5 block h-3.5 w-3.5 shrink-0 leading-none" }), textNode("span", "min-w-0", text));
  return node;
}

function dateLabel(value) {
  const date = parseServerDateTime(value);
  if (!date) {
    return "-";
  }
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
