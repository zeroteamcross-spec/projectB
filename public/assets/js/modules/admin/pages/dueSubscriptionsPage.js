import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { Button } from "../../../ui/primitives/button.js";
import { Badge } from "../../../ui/primitives/badge.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { parseServerDateTime, subscriptionBillAddons, subscriptionMidtransMethod } from "../../../utils/subscriptionPaymentState.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";

const STATUS_LABEL = {
  unpaid: "Belum bayar",
  pending_verification: "Menunggu verifikasi",
  paid: "Lunas",
  rejected: "Bukti ditolak",
};

const STATUS_VARIANT = {
  unpaid: "default",
  pending_verification: "warning",
  paid: "success",
  rejected: "danger",
};

const HISTORY_STATUS_LABEL = {
  paid: "Lunas",
  rejected: "Ditolak",
};

const HISTORY_STATUS_VARIANT = {
  paid: "success",
  rejected: "danger",
};

export function AdminDueSubscriptionsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = {
    processingShowroomId: null,
    // Id pembayaran add-on yang sedang dikonfirmasi/ditolak.
    processingAddonPaymentId: null,
    error: "",
    activeTab: "due",
    // Showroom id -> array riwayat (atau null selagi dimuat). Dipisah dari
    // daftar tagihan due utama -- kebanyakan admin tidak perlu buka riwayat
    // tiap showroom, jadi baru diambil begitu tombolnya diklik.
    expandedHistoryByShowroomId: {},
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    selectTab(tab) {
      state.activeTab = tab;
      rerender();
    },
    async confirm(showroom) {
      state.processingShowroomId = showroom.id;
      state.error = "";
      rerender();
      try {
        await showroomsResource.confirmSubscriptionPayment(showroom.id);
        showToast(`Pembayaran ${showroom.name} berhasil dikonfirmasi.`, { type: "success" });
        await refresh();
      } catch (error) {
        state.error = error.message || "Gagal mengonfirmasi pembayaran.";
        showToast(state.error, { type: "error" });
      } finally {
        state.processingShowroomId = null;
        rerender();
      }
    },
    async reject(showroom) {
      const reason = window.prompt("Alasan penolakan bukti transfer (minimal 5 karakter)", "");
      if (reason === null) {
        return;
      }
      state.processingShowroomId = showroom.id;
      state.error = "";
      rerender();
      try {
        await showroomsResource.rejectSubscriptionPayment(showroom.id, reason);
        showToast("Bukti transfer ditolak.", { type: "success" });
        await refresh();
      } catch (error) {
        state.error = error.message || "Gagal menolak bukti transfer.";
        showToast(state.error, { type: "error" });
      } finally {
        state.processingShowroomId = null;
        rerender();
      }
    },
    async confirmAddon(payment) {
      state.processingAddonPaymentId = payment.id;
      state.error = "";
      rerender();
      try {
        await showroomsResource.confirmAddonPayment(payment.id);
        showToast(`${payment.type_label} ${payment.label} untuk ${payment.showroom_name || "showroom"} berhasil dikonfirmasi.`, { type: "success" });
        await refreshAddonPayments();
      } catch (error) {
        state.error = error.message || "Gagal mengonfirmasi pembayaran add-on.";
        showToast(state.error, { type: "error" });
      } finally {
        state.processingAddonPaymentId = null;
        rerender();
      }
    },
    async rejectAddon(payment) {
      const reason = window.prompt("Alasan penolakan bukti transfer add-on (minimal 5 karakter)", "");
      if (reason === null) {
        return;
      }
      state.processingAddonPaymentId = payment.id;
      state.error = "";
      rerender();
      try {
        await showroomsResource.rejectAddonPayment(payment.id, reason);
        showToast("Bukti transfer add-on ditolak.", { type: "success" });
        await refreshAddonPayments();
      } catch (error) {
        state.error = error.message || "Gagal menolak bukti transfer add-on.";
        showToast(state.error, { type: "error" });
      } finally {
        state.processingAddonPaymentId = null;
        rerender();
      }
    },
    async toggleHistory(showroom) {
      if (state.expandedHistoryByShowroomId[showroom.id] !== undefined) {
        const next = { ...state.expandedHistoryByShowroomId };
        delete next[showroom.id];
        state.expandedHistoryByShowroomId = next;
        rerender();
        return;
      }

      state.expandedHistoryByShowroomId = { ...state.expandedHistoryByShowroomId, [showroom.id]: null };
      rerender();

      try {
        const history = await showroomsResource.subscriptionHistoryFor(showroom.id);
        state.expandedHistoryByShowroomId = { ...state.expandedHistoryByShowroomId, [showroom.id]: history };
      } catch (error) {
        showToast(error.message || "Gagal memuat riwayat pembayaran.", { type: "error" });
        const next = { ...state.expandedHistoryByShowroomId };
        delete next[showroom.id];
        state.expandedHistoryByShowroomId = next;
      } finally {
        rerender();
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.processingShowroomId = null;
      state.error = "";
    },
    mount(context) {
      currentContext = context;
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
    },
  });

  async function refresh() {
    const showrooms = await showroomsResource.dueSubscriptions().catch(() => []);
    appStore.patchState("working.adminDueSubscriptions.list", {
      data: showrooms,
      hydratedAt: Date.now(),
    }, "admin-due-subscriptions:refresh");
  }

  async function refreshAddonPayments() {
    const payments = await showroomsResource.pendingAddonPayments().catch(() => []);
    appStore.patchState("working.adminDueSubscriptions.addonPayments", {
      data: payments,
      hydratedAt: Date.now(),
    }, "admin-due-subscriptions:addon-refresh");
  }
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const showrooms = appStore.get("working.adminDueSubscriptions.list.data", null);
  const hydratedAt = appStore.get("working.adminDueSubscriptions.list.hydratedAt", 0) ?? 0;
  const dueShowrooms = (showrooms ?? []).filter((item) => item.subscription_is_due && item.subscription_payment_status !== "pending_verification");
  const pendingShowrooms = (showrooms ?? []).filter((item) => item.subscription_payment_status === "pending_verification");
  // Bukti transfer add-on (ShowroomAddonService::pendingPayments), ikut tab "Butuh konfirmasi".
  const addonPayments = appStore.get("working.adminDueSubscriptions.addonPayments.data", null);
  const addonHydratedAt = appStore.get("working.adminDueSubscriptions.addonPayments.hydratedAt", 0) ?? 0;
  if (!addonHydratedAt && addonPayments === null) {
    showroomsResource.pendingAddonPayments().catch(() => []).then((data) => {
      appStore.patchState("working.adminDueSubscriptions.addonPayments", {
        data,
        hydratedAt: Date.now(),
      }, "admin-due-subscriptions:addon-initial-load");
    });
  }

  if (!hydratedAt && showrooms === null) {
    // First render: kick off the fetch, show a loading state meanwhile.
    showroomsResource.dueSubscriptions().then((data) => {
      appStore.patchState("working.adminDueSubscriptions.list", {
        data,
        hydratedAt: Date.now(),
      }, "admin-due-subscriptions:initial-load");
    }).catch((error) => {
      appStore.patchState("working.adminDueSubscriptions.list", {
        data: [],
        hydratedAt: Date.now(),
      }, "admin-due-subscriptions:initial-load-failed");
      showToast(error.message || "Gagal memuat tagihan berulang.", { type: "error" });
    });
  }

  const layout = document.createElement("section");
  layout.id = "admdue_page_section";
  layout.className = "grid gap-6";

  layout.append(hero());

  if (state.error) {
    const error = document.createElement("div");
    error.className = "rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-4 py-3 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    error.textContent = state.error;
    layout.append(error);
  }

  if (!hydratedAt && showrooms === null) {
    layout.append(EmptyState({
      title: "Memuat tagihan berulang",
      description: "Daftar showroom yang siklus tagihannya perlu ditinjau sedang dimuat.",
    }));
  } else {
    layout.append(subscriptionTabs(dueShowrooms, pendingShowrooms, addonPayments ?? [], state, actions));
  }

  root.replaceChildren(layout);
}

function hero() {
  const section = document.createElement("section");
  section.id = "admdue_hero_section";
  section.className = "relative overflow-hidden rounded-[2rem] border border-[var(--pb-border)] bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(250,244,237,0.86),rgba(234,244,249,0.72))] p-5 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:p-6 lg:p-7";

  const icon = document.createElement("div");
  icon.className = "grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--pb-brand-secondary),var(--pb-brand-accent))] text-white shadow-[0_16px_40px_rgba(30,129,176,0.24)]";
  icon.append(createIcon("creditCard", { className: "h-5 w-5" }));

  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-2";
  copy.append(
    icon,
    textNode("h1", "text-2xl font-black leading-tight tracking-normal text-gray-950 sm:text-3xl", "Tagihan Berulang"),
    textNode("p", "max-w-xl text-xs leading-6 text-gray-600", "Tinjau siklus tagihan showroom yang jatuh tempo atau bukti pembayaran yang menunggu konfirmasi."),
  );

  section.append(copy);
  return section;
}

function subscriptionTabs(dueShowrooms, pendingShowrooms, addonPayments, state, actions) {
  const section = document.createElement("section");
  section.className = "grid gap-4";

  const tabList = document.createElement("div");
  tabList.id = "admdue_tabs";
  tabList.className = "flex flex-wrap gap-2";
  tabList.setAttribute("role", "tablist");
  tabList.setAttribute("aria-label", "Kategori tagihan showroom");
  tabList.append(
    subscriptionTab("due", "Tagihan berulang", dueShowrooms.length, state, actions),
    subscriptionTab("pending", "Butuh konfirmasi", pendingShowrooms.length + addonPayments.length, state, actions),
  );

  const panel = document.createElement("div");
  panel.id = "admdue_tab_panel";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", state.activeTab === "pending" ? "admdue_tab_pending" : "admdue_tab_due");

  const activeShowrooms = state.activeTab === "pending" ? pendingShowrooms : dueShowrooms;
  const activeAddonPayments = state.activeTab === "pending" ? addonPayments : [];
  if (!activeShowrooms.length && !activeAddonPayments.length) {
    panel.append(EmptyState({
      title: state.activeTab === "pending" ? "Tidak ada showroom yang butuh konfirmasi" : "Tidak ada tagihan berulang yang jatuh tempo",
      description: state.activeTab === "pending"
        ? "Belum ada bukti pembayaran paket yang menunggu verifikasi."
        : "Semua showroom aktif sedang lunas untuk siklus tagihan saat ini.",
    }));
  } else {
    const list = document.createElement("div");
    list.id = "admdue_list_section";
    list.className = "grid gap-3";
    list.append(
      ...activeShowrooms.map((showroom) => subscriptionCard(showroom, state, actions)),
      ...activeAddonPayments.map((payment) => addonPaymentCard(payment, state, actions)),
    );
    panel.append(list);
  }

  section.append(tabList, panel);
  return section;
}

function subscriptionTab(key, label, count, state, actions) {
  const active = state.activeTab === key;
  const button = document.createElement("button");
  button.id = `admdue_tab_${key}`;
  button.type = "button";
  button.className = `inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-bold transition ${active ? "border-[var(--pb-brand-secondary)] bg-white text-gray-950 shadow-sm" : "border-[var(--pb-border)] bg-white/70 text-gray-600 hover:bg-white"}`;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", active ? "true" : "false");
  button.tabIndex = active ? 0 : -1;
  button.append(document.createTextNode(label));

  const badge = document.createElement("span");
  badge.className = "grid h-7 place-items-center rounded-full bg-[var(--pb-danger)] px-2 text-xs font-black leading-none text-white";
  badge.style.minWidth = "1.75rem";
  badge.textContent = String(count);
  button.append(badge);
  button.addEventListener("click", () => actions.selectTab(key));
  return button;
}

function subscriptionCard(showroom, state, actions) {
  const card = document.createElement("div");
  card.id = `admdue_card_${showroom.id}`;
  card.className = "grid min-w-0 gap-4 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_minmax(240px,auto)] sm:items-start sm:gap-x-6";

  const info = document.createElement("div");
  info.className = "grid gap-1 min-w-0";

  const status = showroom.subscription_payment_status || "unpaid";
  const isOverdue = showroom.subscription_is_due && status !== "pending_verification";

  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  nameRow.append(
    textNode("p", "text-sm font-black text-gray-950", showroom.name),
    Badge({ label: STATUS_LABEL[status] || status, variant: STATUS_VARIANT[status] || "default" }),
  );
  if (isOverdue) {
    nameRow.append(Badge({ label: "Jatuh tempo", variant: "danger" }));
  }
  // Fitur multi-cabang: satu akun (seller_email yang sama) bisa punya
  // beberapa baris di daftar ini -- badge ini mencegah admin mengira dua
  // baris beda akun.
  if ((showroom.branch_count ?? 1) > 1) {
    nameRow.append(Badge({ label: `${showroom.branch_count} cabang`, variant: "info" }));
  }
  // Backlog #6: showroom yang menunggak >14 hari disuspend otomatis lewat
  // cron (lihat ShowroomService::suspendOverdue()) -- is_active dipakai
  // bersama dengan penonaktifan manual admin, jadi alasannya (yang selalu
  // diawali "Otomatis: ..." untuk suspend cron) ditampilkan apa adanya
  // di bawah, bukan ditebak dari label saja.
  if (showroom.is_active === false) {
    nameRow.append(Badge({ label: "Nonaktif", variant: "danger" }));
  }

  info.append(
    nameRow,
    textNode("p", "text-xs text-gray-600", `${showroom.seller_name || "-"} · ${showroom.seller_email || "-"}`),
    textNode("p", "text-xs text-gray-600", `${showroom.selected_plan_name || "-"} · ${formatCurrency(showroom.selected_plan_price || 0)}${showroom.selected_plan_billing_period ? ` ${showroom.selected_plan_billing_period}` : ""}`),
  );
  // Add-on yang ikut ditagih bersama paket di siklus ini.
  const addonLines = subscriptionBillAddons(showroom);
  if (addonLines.length) {
    addonLines.forEach((line) => {
      info.append(textNode("p", "text-xs text-gray-600", `+ ${line.type_label} ${line.label} · ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
    });
    info.append(textNode("p", "text-xs font-bold text-gray-900", `Total tagihan: ${formatCurrency(showroom.subscription_bill?.total_amount || 0)}`));
  }
  info.append(textNode("p", "text-xs text-gray-500", `Jatuh tempo: ${formatDate(showroom.subscription_next_due_at)}`));

  if (showroom.is_active === false && showroom.deactivated_reason) {
    info.append(textNode(
      "p",
      "text-xs font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
      `${showroom.deactivated_reason} Aktifkan lewat User Management setelah tagihan lunas.`
    ));
  }

  if (showroom.subscription_proof_path) {
    const link = proofButton(showroom.subscription_proof_path, "Lihat bukti transfer", `admdue_proof_button_${showroom.id}`);
    info.append(link);
  }

  if (status === "rejected" && showroom.subscription_rejected_reason) {
    info.append(textNode("p", "text-xs text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]", `Alasan ditolak: ${showroom.subscription_rejected_reason}`));
  }

  const actionsWrap = document.createElement("div");
  actionsWrap.className = "flex min-w-0 flex-wrap items-center gap-2 sm:justify-end";

  if (status === "pending_verification") {
    const isBusy = state.processingShowroomId === showroom.id;
    const confirm = Button({
      label: isBusy ? "Memproses..." : "Konfirmasi",
      variant: "primary",
      disabled: isBusy,
      onClick: () => actions.confirm(showroom),
    });
    confirm.id = `admdue_confirm_button_${showroom.id}`;
    const reject = Button({
      label: "Tolak",
      variant: "secondary",
      disabled: isBusy,
      onClick: () => actions.reject(showroom),
    });
    reject.id = `admdue_reject_button_${showroom.id}`;
    actionsWrap.append(confirm, reject);
  } else {
    actionsWrap.append(textNode("p", "max-w-sm break-words text-xs text-gray-500 sm:text-right", "Menunggu showroom mengunggah bukti transfer perpanjangan."));
  }

  const isHistoryOpen = state.expandedHistoryByShowroomId[showroom.id] !== undefined;
  const historyToggle = document.createElement("button");
  historyToggle.type = "button";
  historyToggle.id = `admdue_history_toggle_${showroom.id}`;
  historyToggle.className = "inline-flex min-h-9 w-fit items-center justify-center gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-brand-primary)] bg-white px-3 py-2 text-xs font-semibold text-[var(--pb-brand-secondary)] shadow-sm transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  historyToggle.append(createIcon("clock", { className: "h-3.5 w-3.5" }), textNode("span", "break-words", isHistoryOpen ? "Sembunyikan riwayat" : "Lihat riwayat"));
  historyToggle.addEventListener("click", () => actions.toggleHistory(showroom));
  actionsWrap.append(historyToggle);

  card.append(info, actionsWrap);

  if (isHistoryOpen) {
    const historyPanel = document.createElement("div");
    historyPanel.id = `admdue_history_panel_${showroom.id}`;
    historyPanel.className = "grid gap-2 sm:col-span-2";
    historyPanel.append(historySection(state.expandedHistoryByShowroomId[showroom.id]));
    card.append(historyPanel);
  }

  return card;
}

/**
 * Riwayat siklus-siklus SEBELUMNYA untuk satu showroom -- terpisah dari
 * status siklus BERJALAN yang sudah ditampilkan di kartu utama. Sama seperti
 * bagian riwayat di halaman Langganan showroom (billingPage.js), cuma dilihat
 * dari sisi Admin dan bisa untuk showroom mana pun.
 */
function historySection(history) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-2 rounded-2xl border border-[var(--pb-card-border)] bg-gray-50/70 p-3";

  if (history === null) {
    wrap.append(textNode("p", "text-xs text-gray-500", "Memuat riwayat..."));
    return wrap;
  }

  if (!history.length) {
    wrap.append(textNode("p", "text-xs text-gray-500", "Belum ada siklus pembayaran yang selesai ditinjau."));
    return wrap;
  }

  wrap.append(...history.map(historyRow));
  return wrap;
}

function historyRow(entry) {
  const row = document.createElement("div");
  row.className = "grid gap-1 rounded-xl border border-[var(--pb-card-border)] bg-white p-3 text-xs";

  const top = document.createElement("div");
  top.className = "flex flex-wrap items-center gap-2";
  top.append(
    textNode("p", "font-black text-gray-900", entry.plan_name || "-"),
    Badge({ label: HISTORY_STATUS_LABEL[entry.status] || entry.status, variant: HISTORY_STATUS_VARIANT[entry.status] || "default" }),
  );
  row.append(top);

  if (entry.record_type === "addon") {
    top.replaceChildren(
      textNode("p", "font-black text-gray-900", `${entry.type_label} ${entry.label}`),
      Badge({ label: "Add-on", variant: "info" }),
      Badge({ label: HISTORY_STATUS_LABEL[entry.status] || entry.status, variant: HISTORY_STATUS_VARIANT[entry.status] || "default" }),
    );
    const method = entry.payment_method === "free" ? "Gratis" : entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual";
    row.append(textNode("p", "text-gray-600", `${formatCurrency(entry.amount || 0)} untuk ${entry.months} bulan · ${method}`));
  } else {
    row.append(textNode("p", "text-gray-600", `${formatCurrency(entry.plan_price || 0)}${entry.plan_billing_period ? ` ${entry.plan_billing_period}` : ""} · ${entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual"}`));
    (Array.isArray(entry.addons) ? entry.addons : []).forEach((line) => {
      row.append(textNode("p", "text-gray-600", `+ ${line.type_label} ${line.label}: ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
    });
    if (Array.isArray(entry.addons) && entry.addons.length) {
      row.append(textNode("p", "font-bold text-gray-900", `Total tagihan: ${formatCurrency(entry.total_amount || 0)}`));
    }
  }
  row.append(textNode("p", "text-gray-600", `Diputuskan: ${formatDate(serverDate(entry.decided_at))}${entry.decided_by_name ? ` oleh ${entry.decided_by_name}` : ""}`));

  if (entry.status === "rejected" && entry.rejected_reason) {
    row.append(textNode("p", "text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]", `Alasan ditolak: ${entry.rejected_reason}`));
  }

  if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.va_number) {
    row.append(textNode("p", "text-gray-500", `VA ${String(entry.midtrans_payment_data.bank || "").toUpperCase()} ${entry.midtrans_payment_data.va_number}`));
  } else if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.bill_key) {
    row.append(textNode("p", "text-gray-500", `Mandiri kode ${entry.midtrans_payment_data.biller_code || "-"} / ${entry.midtrans_payment_data.bill_key}`));
  }

  const proofPath = entry.proof_path || entry.proof_url;
  if (proofPath) {
    const link = proofButton(proofPath, "Lihat bukti transfer", `admdue_history_proof_button_${entry.record_type === "addon" ? "addon_" : ""}${entry.id ?? "item"}`);
    row.append(link);
  }

  return row;
}

/** Bukti transfer add-on yang menunggu konfirmasi Admin. */
function addonPaymentCard(payment, state, actions) {
  const card = document.createElement("div");
  card.id = `admdue_addon_card_${payment.id}`;
  card.className = "grid min-w-0 gap-4 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/85 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_minmax(240px,auto)] sm:items-start sm:gap-x-6";

  const info = document.createElement("div");
  info.className = "grid min-w-0 gap-1";
  const nameRow = document.createElement("div");
  nameRow.className = "flex flex-wrap items-center gap-2";
  nameRow.append(
    textNode("p", "text-sm font-black text-gray-950", payment.showroom_name || "-"),
    Badge({ label: "Add-on", variant: "info" }),
    Badge({ label: STATUS_LABEL.pending_verification, variant: STATUS_VARIANT.pending_verification }),
  );
  const upgrade = payment.kind === "upgrade" && payment.previous_label ? ` (naik dari ${payment.previous_label})` : "";
  info.append(
    nameRow,
    textNode("p", "text-xs text-gray-600", `${payment.seller_name || "-"} · ${payment.seller_email || "-"}`),
    textNode("p", "text-xs font-bold text-gray-900", `${payment.type_label} ${payment.label}${upgrade}`),
    textNode("p", "text-xs text-gray-600", `${formatCurrency(payment.amount || 0)} untuk ${payment.months} bulan${payment.plan_name ? ` · Paket ${payment.plan_name}` : ""}`),
    textNode("p", "text-xs text-gray-500", `Aktif sampai: ${formatDate(serverDate(payment.period_ends_at))} · Dikirim: ${formatDate(serverDate(payment.proof_submitted_at || payment.created_at))}`),
  );
  if (payment.proof_note) {
    info.append(textNode("p", "text-xs text-gray-600", `Catatan: ${payment.proof_note}`));
  }
  if (payment.proof_url) {
    info.append(proofButton(payment.proof_url, "Lihat bukti transfer", `admdue_addon_proof_button_${payment.id}`));
  }

  const actionsWrap = document.createElement("div");
  actionsWrap.className = "flex min-w-0 flex-wrap items-center gap-2 sm:justify-end";
  const isBusy = state.processingAddonPaymentId === payment.id;
  const confirm = Button({
    label: isBusy ? "Memproses..." : "Konfirmasi",
    variant: "primary",
    disabled: isBusy,
    onClick: () => actions.confirmAddon(payment),
  });
  confirm.id = `admdue_addon_confirm_button_${payment.id}`;
  const reject = Button({
    label: "Tolak",
    variant: "secondary",
    disabled: isBusy,
    onClick: () => actions.rejectAddon(payment),
  });
  reject.id = `admdue_addon_reject_button_${payment.id}`;
  actionsWrap.append(confirm, reject);

  card.append(info, actionsWrap);
  return card;
}

/** Waktu server "2027-01-07 17:10:52" untuk formatDate (Safari menolak spasi). */
function serverDate(value) {
  return parseServerDateTime(value)?.toISOString() ?? value;
}

function proofButton(path, label, id) {
  const link = document.createElement("a");
  link.id = id;
  link.href = path;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "inline-flex min-h-9 w-fit max-w-full items-center justify-center gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-brand-primary)] bg-white px-3 py-2 text-xs font-semibold text-[var(--pb-brand-secondary)] no-underline shadow-sm transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  // Link tetap membuka bukti di tab baru, tetapi wajib tampil sebagai kontrol
  // tombol compact walaupun ada style global yang mengubah display anchor.
  link.style.display = "inline-flex";
  link.append(createIcon("eye", { className: "h-3.5 w-3.5" }), textNode("span", "break-words", label));
  return link;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
