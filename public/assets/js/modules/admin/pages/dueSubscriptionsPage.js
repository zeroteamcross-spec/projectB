import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { parseServerDateTime, subscriptionBillAddons, subscriptionMidtransMethod } from "../../../utils/subscriptionPaymentState.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { AdminList, AdminPage, AdminPageHeader, AdminStats, adminAction, adminActions, adminInitials, adminMain, adminMessage, adminPagerFor, adminPill, adminPills, adminStack } from "../components/adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

// Sama dengan ShowroomService::AUTO_SUSPEND_GRACE_DAYS (cron suspendOverdue).
const AUTO_SUSPEND_DAYS = 14;

const STATUS_LABEL = {
  unpaid: "Belum bayar",
  pending_verification: "Menunggu verifikasi",
  rejected: "Bukti ditolak",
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
    // Halaman daftar (di sisi browser; daftarnya sudah dimuat utuh).
    page: 1,
    pageSize: 10,
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    selectTab(tab) {
      state.activeTab = tab;
      state.page = 1;
      rerender();
    },
    changePage(page) {
      state.page = page;
      rerender();
    },
    changePageSize(size) {
      state.pageSize = Number(size) || 10;
      state.page = 1;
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
      // Tautan dari Dashboard (?tab=pending) langsung membuka "Butuh konfirmasi".
      if (context?.query?.tab === "pending") {
        state.activeTab = "pending";
      }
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

  const loading = !hydratedAt && showrooms === null;
  const layout = AdminPage({ id: "admdue_page_section", ds: "admin.dueSubscriptions" });

  layout.append(hero({
    loading,
    due: dueShowrooms.length,
    pending: pendingShowrooms.length + (addonPayments ?? []).length,
    inactive: [...dueShowrooms, ...pendingShowrooms].filter((item) => item.is_active === false).length,
  }));

  if (state.error) {
    layout.append(adminMessage({ id: "admdue_error_section", text: state.error }));
  }

  layout.append(...subscriptionTabs(dueShowrooms, pendingShowrooms, addonPayments ?? [], state, actions, loading));

  root.replaceChildren(layout);
}

function hero({ loading = false, due = 0, pending = 0, inactive = 0 } = {}) {
  const fragment = document.createDocumentFragment();
  fragment.append(
    AdminPageHeader({
      id: "admdue_hero_section",
      title: "Tagihan Berulang",
      subtitle: "Tagihan paket showroom yang jatuh tempo, dan bukti transfer yang menunggu konfirmasi.",
    }),
    AdminStats({
      id: "admdue_hero_stats_section",
      loading,
      items: [
        { id: "admdue_hero_stat_due_section", label: "Jatuh tempo", value: due, icon: "clock", tone: "amber" },
        { id: "admdue_hero_stat_pending_section", label: "Butuh konfirmasi", value: pending, icon: "clipboard", tone: "violet" },
        { id: "admdue_hero_stat_inactive_section", label: "Showroom nonaktif", value: inactive, icon: "lock", tone: "rose" },
      ],
    }),
  );
  return fragment;
}

function subscriptionTabs(dueShowrooms, pendingShowrooms, addonPayments, state, actions, loading = false) {
  const tabList = document.createElement("div");
  tabList.id = "admdue_tabs";
  tabList.className = "adu-tabs";
  tabList.setAttribute("role", "tablist");
  tabList.setAttribute("aria-label", "Kategori tagihan showroom");
  tabList.append(
    subscriptionTab("due", "Tagihan berulang", dueShowrooms.length, state, actions),
    subscriptionTab("pending", "Butuh konfirmasi", pendingShowrooms.length + addonPayments.length, state, actions),
  );

  const pendingTab = state.activeTab === "pending";
  const allRows = [
    ...(pendingTab ? pendingShowrooms : dueShowrooms).map((data) => ({ kind: "showroom", data })),
    ...(pendingTab ? addonPayments : []).map((data) => ({ kind: "addon", data })),
  ];
  const pageSize = Math.max(1, Number(state.pageSize) || 10);
  const totalPages = Math.max(1, Math.ceil(allRows.length / pageSize));
  const page = Math.min(Math.max(1, Number(state.page) || 1), totalPages);
  const rows = allRows.slice((page - 1) * pageSize, page * pageSize);

  const panel = AdminList({
    id: "admdue_tab_panel",
    title: pendingTab ? "Butuh konfirmasi" : "Tagihan jatuh tempo",
    // Aturan nonaktif otomatis ditulis sekali di sini, bukan di setiap baris.
    subtitle: pendingTab
      ? "Periksa bukti transfer, lalu konfirmasi atau tolak."
      : `Showroom yang menunggak lebih dari ${AUTO_SUSPEND_DAYS} hari dinonaktifkan otomatis. Aktifkan lagi lewat User Management setelah lunas.`,
    count: `${allRows.length} tagihan`,
    loading,
    rows,
    rowId: (row) => (row.kind === "addon" ? `admdue_addon_card_${row.data.id}` : `admdue_card_${row.data.id}`),
    rowClassName: (row) => (row.kind === "showroom" && row.data.is_active === false ? "admdue-row is-inactive" : "admdue-row"),
    template: pendingTab ? "minmax(0, 1.5fr) minmax(0, 1.4fr) 10rem 18rem" : "minmax(0, 1.6fr) minmax(0, 1.3fr) 10rem 7rem",
    columns: [
      { label: "Showroom", render: (row) => (row.kind === "addon" ? addonIdentity(row.data) : showroomIdentity(row.data, pendingTab)) },
      { label: "Tagihan", render: (row) => (row.kind === "addon" ? addonBill(row.data) : showroomBill(row.data, pendingTab)) },
      { label: pendingTab ? "Dikirim" : "Jatuh tempo", render: (row) => (row.kind === "addon" ? addonTiming(row.data) : showroomTiming(row.data, pendingTab)) },
      { label: "Aksi", actions: true, render: (row) => (row.kind === "addon" ? addonActions(row.data, state, actions) : showroomActions(row.data, state, actions)) },
    ],
    emptyTitle: pendingTab ? "Tidak ada showroom yang butuh konfirmasi" : "Tidak ada tagihan berulang yang jatuh tempo",
    emptyText: pendingTab
      ? "Belum ada bukti pembayaran paket yang menunggu verifikasi."
      : "Semua showroom aktif sedang lunas untuk siklus tagihan saat ini.",
    emptyIcon: "creditCard",
    pager: allRows.length > 10 ? adminPagerFor("admdue", { page, perPage: pageSize, totalItems: allRows.length, itemLabel: "tagihan", onPageChange: actions.changePage, onPerPageChange: actions.changePageSize }) : null,
  });
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", pendingTab ? "admdue_tab_pending" : "admdue_tab_due");
  const list = panel.querySelector(".adu-rows");
  if (list) {
    list.id = "admdue_list_section";
  }

  // Alasan nonaktif / alasan ditolak bisa panjang: ditaruh selebar baris di
  // bawahnya supaya kolom Waktu tidak memanjang ke bawah.
  rows.filter((row) => row.kind === "showroom").forEach((row) => {
    const notes = showroomNotes(row.data);
    const item = notes && panel.querySelector(`#admdue_card_${row.data.id}`);
    if (item) {
      item.append(notes);
    }
  });

  rows.filter((row) => row.kind === "showroom" && state.expandedHistoryByShowroomId[row.data.id] !== undefined).forEach((row) => {
    const item = panel.querySelector(`#admdue_card_${row.data.id}`);
    if (!item) return;
    const historyPanel = document.createElement("div");
    historyPanel.id = `admdue_history_panel_${row.data.id}`;
    historyPanel.className = "admdue-history-panel";
    historyPanel.append(historySection(state.expandedHistoryByShowroomId[row.data.id]));
    item.append(historyPanel);
  });

  return [tabList, panel];
}

function subscriptionTab(key, label, count, state, actions) {
  const active = state.activeTab === key;
  const button = document.createElement("button");
  button.id = `admdue_tab_${key}`;
  button.type = "button";
  button.className = active ? "adu-tab is-active" : "adu-tab";
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", active ? "true" : "false");
  button.tabIndex = active ? 0 : -1;
  button.append(document.createTextNode(label), textNode("span", "adu-tab-count", String(count)));
  button.addEventListener("click", () => actions.selectTab(key));
  return button;
}

/**
 * Satu label status per baris. Di tab jatuh tempo status "paid" berarti
 * periode LALU sudah lunas, periode ini belum dibayar -- jadi tampil
 * "Belum bayar", bukan "Lunas" di samping "Jatuh tempo".
 */
function billStatusPill(showroom, pendingTab) {
  const status = showroom.subscription_payment_status || "unpaid";
  if (pendingTab || status === "pending_verification") {
    return adminPill(STATUS_LABEL.pending_verification, "warning");
  }
  if (status === "rejected") {
    return adminPill(STATUS_LABEL.rejected, "danger");
  }
  return adminPill(STATUS_LABEL.unpaid, "warning");
}

function showroomIdentity(showroom, pendingTab = false) {
  const pills = [];
  if (pendingTab) {
    pills.push(adminPill("Paket", "info"));
  }
  pills.push(billStatusPill(showroom, pendingTab));
  // Fitur multi-cabang: satu akun (seller_email yang sama) bisa punya
  // beberapa baris di daftar ini -- label ini mencegah admin mengira dua
  // baris beda akun.
  if ((showroom.branch_count ?? 1) > 1) {
    pills.push(adminPill(`${showroom.branch_count} cabang`, "info"));
  }
  // Showroom yang menunggak >14 hari disuspend otomatis lewat cron (lihat
  // ShowroomService::suspendOverdue()); aturannya ditulis sekali di judul
  // daftar, alasan lain (dari admin) tampil di catatan baris.
  if (showroom.is_active === false) {
    pills.push(adminPill(isAutoSuspended(showroom) ? "Nonaktif otomatis" : "Nonaktif", "danger"));
  }
  return adminMain({
    lead: { initials: adminInitials(showroom.name) },
    title: showroom.name,
    subtitle: [showroom.seller_name, showroom.seller_email].filter(Boolean).join(" · ") || "-",
    extra: adminPills(pills),
  });
}

function showroomBill(showroom, pendingTab = false) {
  const status = showroom.subscription_payment_status || "unpaid";
  const stack = adminStack(showroom.selected_plan_name ? `Paket ${showroom.selected_plan_name}` : "Paket -", "", { strong: true });
  stack.append(textNode("span", "adu-stack-sub", `${formatCurrency(showroom.selected_plan_price || 0)}${showroom.selected_plan_billing_period ? ` ${showroom.selected_plan_billing_period}` : ""}`));
  // Add-on yang ikut ditagih bersama paket di siklus ini.
  const addonLines = subscriptionBillAddons(showroom);
  addonLines.forEach((line) => {
    stack.append(textNode("span", "adu-stack-sub", `+ ${line.type_label} ${line.label}: ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
  });
  if (addonLines.length) {
    stack.append(textNode("span", "admdue-total", `Total ${formatCurrency(showroom.subscription_bill?.total_amount || 0)}`));
  }
  if (pendingTab && showroom.subscription_proof_note) {
    stack.append(textNode("span", "admdue-quote", `Catatan: ${showroom.subscription_proof_note}`));
  }
  // Bukti yang masih tersimpan saat status "paid" adalah bukti periode lalu
  // (sudah ada di Riwayat), jadi hanya bukti yang sedang ditinjau atau yang
  // ditolak yang ditampilkan di sini.
  if (showroom.subscription_proof_path && (pendingTab || status === "pending_verification")) {
    stack.append(proofButton(showroom.subscription_proof_path, "Lihat bukti transfer", `admdue_proof_button_${showroom.id}`));
  } else if (showroom.subscription_proof_path && status === "rejected") {
    stack.append(proofButton(showroom.subscription_proof_path, "Lihat bukti yang ditolak", `admdue_proof_button_${showroom.id}`));
  }
  return stack;
}

function showroomTiming(showroom, pendingTab = false) {
  const dueAt = parseServerDateTime(showroom.subscription_next_due_at);
  if (pendingTab) {
    const submitted = parseServerDateTime(showroom.subscription_proof_submitted_at);
    return linesStack(submitted ? formatDate(submitted.toISOString()) : "-", dueAt ? [`Jatuh tempo ${dateOnly(dueAt)}`] : []);
  }
  const stack = adminStack(dueAt ? dateOnly(dueAt) : "-", "");
  const days = overdueDays(dueAt);
  if (days !== null) {
    stack.append(textNode("span", days >= AUTO_SUSPEND_DAYS ? "admdue-late is-bad" : "admdue-late", days === 0 ? "Jatuh tempo hari ini" : `Lewat ${days} hari`));
  }
  return stack;
}

function showroomNotes(showroom) {
  const status = showroom.subscription_payment_status || "unpaid";
  const notes = [];
  if (status === "rejected" && showroom.subscription_rejected_reason) {
    notes.push({ label: "Alasan ditolak", text: showroom.subscription_rejected_reason });
  }
  // Alasan nonaktif otomatis sudah dijelaskan di judul daftar; alasan yang
  // ditulis admin tetap ditampilkan karena isinya berbeda-beda.
  if (showroom.is_active === false && showroom.deactivated_reason && !isAutoSuspended(showroom)) {
    notes.push({ label: "Alasan nonaktif", text: showroom.deactivated_reason });
  }
  if (!notes.length) {
    return null;
  }
  const box = document.createElement("div");
  box.id = `admdue_notes_${showroom.id}`;
  box.className = "admdue-notes";
  notes.forEach((note) => {
    const line = document.createElement("p");
    line.append(textNode("strong", "", `${note.label}: `), document.createTextNode(note.text));
    box.append(line);
  });
  return box;
}

function isAutoSuspended(showroom) {
  return /^otomatis\b/i.test(String(showroom?.deactivated_reason ?? "").trim());
}

/** Hari sejak jatuh tempo (0 = hari ini), null kalau belum lewat / tidak ada. */
function overdueDays(dueAt) {
  if (!dueAt) {
    return null;
  }
  const diff = Date.now() - dueAt.getTime();
  return diff < 0 ? null : Math.floor(diff / 86400000);
}

function dateOnly(date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function showroomActions(showroom, state, actions) {
  const status = showroom.subscription_payment_status || "unpaid";
  const buttons = [];
  if (status === "pending_verification") {
    const isBusy = state.processingShowroomId === showroom.id;
    buttons.push(
      adminAction({ id: `admdue_confirm_button_${showroom.id}`, label: isBusy ? "Memproses..." : "Konfirmasi", icon: "circleCheck", variant: "ya", disabled: isBusy, onClick: () => actions.confirm(showroom) }),
      adminAction({ id: `admdue_reject_button_${showroom.id}`, label: "Tolak", icon: "circleXmark", variant: "tidak", disabled: isBusy, onClick: () => actions.reject(showroom) }),
    );
  }
  const isHistoryOpen = state.expandedHistoryByShowroomId[showroom.id] !== undefined;
  buttons.push(adminAction({
    id: `admdue_history_toggle_${showroom.id}`,
    label: isHistoryOpen ? "Tutup riwayat" : "Riwayat",
    icon: "history",
    variant: "netral",
    onClick: () => actions.toggleHistory(showroom),
  }));
  return adminActions(buttons);
}

function addonIdentity(payment) {
  return adminMain({
    lead: { initials: adminInitials(payment.showroom_name) },
    title: payment.showroom_name || "-",
    subtitle: [payment.seller_name, payment.seller_email].filter(Boolean).join(" · ") || "-",
    extra: adminPills([adminPill("Add-on", "info"), adminPill(STATUS_LABEL.pending_verification, "warning")]),
  });
}

function addonBill(payment) {
  const upgrade = payment.kind === "upgrade" && payment.previous_label ? ` (naik dari ${payment.previous_label})` : "";
  const stack = adminStack(`${payment.type_label} ${payment.label}${upgrade}`, "", { strong: true });
  stack.append(textNode("span", "adu-stack-sub", `${formatCurrency(payment.amount || 0)} untuk ${payment.months} bulan${payment.plan_name ? ` · Paket ${payment.plan_name}` : ""}`));
  if (payment.proof_note) {
    stack.append(textNode("span", "admdue-quote", `Catatan: ${payment.proof_note}`));
  }
  if (payment.proof_url) {
    stack.append(proofButton(payment.proof_url, "Lihat bukti transfer", `admdue_addon_proof_button_${payment.id}`));
  }
  return stack;
}

function addonTiming(payment) {
  const endsAt = parseServerDateTime(payment.period_ends_at);
  return linesStack(formatDate(serverDate(payment.proof_submitted_at || payment.created_at)), endsAt ? [`Aktif sampai ${dateOnly(endsAt)}`] : []);
}

function addonActions(payment, state, actions) {
  const isBusy = state.processingAddonPaymentId === payment.id;
  return adminActions([
    adminAction({ id: `admdue_addon_confirm_button_${payment.id}`, label: isBusy ? "Memproses..." : "Konfirmasi", icon: "circleCheck", variant: "ya", disabled: isBusy, onClick: () => actions.confirmAddon(payment) }),
    adminAction({ id: `admdue_addon_reject_button_${payment.id}`, label: "Tolak", icon: "circleXmark", variant: "tidak", disabled: isBusy, onClick: () => actions.rejectAddon(payment) }),
  ]);
}

function linesStack(primary, lines = []) {
  const stack = adminStack(primary, "");
  lines.filter(Boolean).forEach((line) => stack.append(textNode("span", "adu-stack-sub", line)));
  return stack;
}

/**
 * Riwayat siklus-siklus SEBELUMNYA untuk satu showroom -- terpisah dari
 * status siklus BERJALAN yang sudah ditampilkan di baris utama. Sama seperti
 * bagian riwayat di halaman Langganan showroom (billingPage.js), cuma dilihat
 * dari sisi Admin dan bisa untuk showroom mana pun.
 */
function historySection(history) {
  const wrap = document.createElement("div");
  wrap.className = "admdue-history";

  if (history === null) {
    wrap.append(textNode("p", "admdue-history-empty", "Memuat riwayat..."));
    return wrap;
  }

  if (!history.length) {
    wrap.append(textNode("p", "admdue-history-empty", "Belum ada siklus pembayaran yang selesai ditinjau."));
    return wrap;
  }

  wrap.append(...history.map(historyRow));
  return wrap;
}

function historyRow(entry) {
  const row = document.createElement("div");
  row.className = "admdue-history-row";
  row.dataset.tone = entry.status === "paid" ? "ok" : entry.status === "rejected" ? "bad" : "";

  const top = document.createElement("div");
  top.className = "admdue-history-top";
  const statusPill = () => adminPill(HISTORY_STATUS_LABEL[entry.status] || entry.status, TONE[HISTORY_STATUS_VARIANT[entry.status]] ?? "neutral");
  top.append(textNode("p", "admdue-history-title", entry.plan_name || "-"), statusPill());
  row.append(top);

  if (entry.record_type === "addon") {
    top.replaceChildren(
      textNode("p", "admdue-history-title", `${entry.type_label} ${entry.label}`),
      adminPill("Add-on", "info"),
      statusPill(),
    );
    const method = entry.payment_method === "free" ? "Gratis" : entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual";
    row.append(textNode("p", "", `${formatCurrency(entry.amount || 0)} untuk ${entry.months} bulan · ${method}`));
  } else {
    row.append(textNode("p", "", `${formatCurrency(entry.plan_price || 0)}${entry.plan_billing_period ? ` ${entry.plan_billing_period}` : ""} · ${entry.payment_method === "midtrans" ? subscriptionMidtransMethod(entry.midtrans_payment_data).name : "Transfer manual"}`));
    (Array.isArray(entry.addons) ? entry.addons : []).forEach((line) => {
      row.append(textNode("p", "", `+ ${line.type_label} ${line.label}: ${formatCurrency(line.amount || 0)} (${line.months} bulan)`));
    });
    if (Array.isArray(entry.addons) && entry.addons.length) {
      row.append(textNode("p", "is-strong", `Total tagihan: ${formatCurrency(entry.total_amount || 0)}`));
    }
  }
  row.append(textNode("p", "", `Diputuskan: ${formatDate(serverDate(entry.decided_at))}${entry.decided_by_name ? ` oleh ${entry.decided_by_name}` : ""}`));

  if (entry.status === "rejected" && entry.rejected_reason) {
    row.append(textNode("p", "admdue-warn", `Alasan ditolak: ${entry.rejected_reason}`));
  }

  if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.va_number) {
    row.append(textNode("p", "is-soft", `VA ${String(entry.midtrans_payment_data.bank || "").toUpperCase()} ${entry.midtrans_payment_data.va_number}`));
  } else if (entry.payment_method === "midtrans" && entry.midtrans_payment_data?.bill_key) {
    row.append(textNode("p", "is-soft", `Mandiri kode ${entry.midtrans_payment_data.biller_code || "-"} / ${entry.midtrans_payment_data.bill_key}`));
  }

  const proofPath = entry.proof_path || entry.proof_url;
  if (proofPath) {
    row.append(proofButton(proofPath, "Lihat bukti transfer", `admdue_history_proof_button_${entry.record_type === "addon" ? "addon_" : ""}${entry.id ?? "item"}`));
  }

  return row;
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
  link.className = "adu-linkbtn";
  link.append(createIcon("eye"), textNode("span", "", label));
  return link;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
